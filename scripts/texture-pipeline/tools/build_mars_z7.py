"""End-to-end global Mars Z7 (~81 m/px) S2 3D Tiles pipeline.

Stages (all 100% resumable):
  1. download   : Downloads 64x32 = 2,048 lossless 4096x4096 PNG tiles (262,144 x 131,072 px)
                  from CDS/P/Mars/Tianwen1-MoRIC via hips2fits (min_cut=0, max_cut=255, linear ->
                  exact unmodified sRGB bytes, zero tile seams) and writes mars_262k.vrt.
  2. preprocess : Runs C++ s2_preprocessor.exe for Z7 Color (512 px/tile, MITCHELL, BYTE) and
                  Z7 DEM from Mars_HRSC_MOLA_BlendDEM_Global_200mp_v2.tif (256 px/tile, FLOAT32).
  3. tile       : Runs planet_tiler.py (proprietary heightmap + ETC1S KTX2 Q160 + MED DEM) to
                  produce E:/WhiteRabbit/data/tiles/mars_z7 (~131k tiles, ~9.3 GB).

Run via OSGeo4W:
  scripts\\texture-pipeline\\gui\\run_with_osgeo.bat scripts\\texture-pipeline\\tools\\build_mars_z7.py
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import os
import subprocess
import sys
import threading
import time
import urllib.parse
from io import BytesIO
from pathlib import Path
from typing import List, Tuple

import requests
from PIL import Image
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

PIPELINE_DIR = Path(__file__).resolve().parent.parent
TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from paths import DATA_ROOT, OUTPUT_DIR, RAW_DIR, output_is_tiles_junction, tiles_dir_for

PREPROC_EXE = PIPELINE_DIR / "preprocessor" / "s2_preprocessor.exe"
TILER_PY = PIPELINE_DIR / "planet_tiler.py"

HIPS_URL = "https://alasky.cds.unistra.fr/hips-image-services/hips2fits"
HIPS_ID = "CDS/P/Mars/Tianwen1-MoRIC"

TILES_X = 64
TILES_Y = 32
TILE_PX = 4096
FULL_W = TILES_X * TILE_PX  # 262,144
FULL_H = TILES_Y * TILE_PX  # 131,072

MARS_262K_DIR = RAW_DIR / "Mars_262k"
MARS_262K_TILES_DIR = MARS_262K_DIR / "tiles"
MARS_262K_VRT = MARS_262K_DIR / "mars_262k.vrt"
MARS_DEM_VRT = RAW_DIR / "Mars_DEM" / "mars_dem_200m.vrt"

WORK_Z7_DIR = DATA_ROOT / "work" / "Mars_z7"
COLOR_S2_DIR = WORK_Z7_DIR / "color_s2"
DEM_S2_DIR = WORK_Z7_DIR / "dem_s2"
OUT_TILES_DIR = tiles_dir_for("mars", 7)

PNG_MAGIC = b"\x89PNG\r\n\x1a\n"


def is_valid_png(path: Path) -> bool:
    if not path.exists():
        return False
    try:
        if path.stat().st_size < 4096:
            return False
        with open(path, "rb") as f:
            if f.read(8) != PNG_MAGIC:
                return False
        with Image.open(path) as im:
            if im.size != (TILE_PX, TILE_PX):
                return False
        return True
    except Exception:
        return False


def make_session() -> requests.Session:
    s = requests.Session()
    retry = Retry(
        total=6,
        connect=6,
        read=6,
        backoff_factor=1.5,
        status_forcelist=[429, 500, 502, 503, 504],
    )
    adapter = HTTPAdapter(max_retries=retry, pool_connections=32, pool_maxsize=32)
    s.mount("https://", adapter)
    s.mount("http://", adapter)
    s.headers.update({"User-Agent": "WhiteRabbit-MarsZ7/1.0"})
    return s


def download_stage(workers: int = 12) -> None:
    MARS_262K_TILES_DIR.mkdir(parents=True, exist_ok=True)
    total = TILES_X * TILES_Y

    pending: List[Tuple[int, int]] = []
    for y in range(TILES_Y):
        for x in range(TILES_X):
            p = MARS_262K_TILES_DIR / f"mars262k_X{x:02d}_Y{y:02d}.png"
            if not is_valid_png(p):
                pending.append((x, y))

    done_init = total - len(pending)
    print(f"\n=== STAGE 1: DOWNLOAD 262K MARS ({done_init}/{total} already valid, {len(pending)} remaining) ===", flush=True)

    if pending:
        step_x = 360.0 / TILES_X
        step_y = 180.0 / TILES_Y
        res_x = step_x / TILE_PX
        res_y = step_y / TILE_PX

        tls = threading.local()
        lock = threading.Lock()
        completed = done_init
        dl_bytes = 0
        errors: List[str] = []
        t_start = time.time()

        def fetch_tile(coord: Tuple[int, int]) -> None:
            nonlocal completed, dl_bytes
            x, y = coord
            lon_start = -180.0 + x * step_x
            lat_top = 90.0 - y * step_y
            lat_bottom = lat_top - step_y

            wcs = {
                "NAXIS": 2,
                "NAXIS1": TILE_PX,
                "NAXIS2": TILE_PX,
                "CTYPE1": "RA---CAR",
                "CTYPE2": "DEC--CAR",
                "CRVAL1": 0.0,
                "CRVAL2": 0.0,
                "CRPIX1": 0.5 - (lon_start / res_x),
                "CRPIX2": 0.5 - (lat_bottom / res_y),
                "CDELT1": res_x,
                "CDELT2": res_y,
            }
            params = {
                "hips": HIPS_ID,
                "wcs": json.dumps(wcs),
                "format": "png",
                "min_cut": "0",
                "max_cut": "255",
                "stretch": "linear",
            }
            out_path = MARS_262K_TILES_DIR / f"mars262k_X{x:02d}_Y{y:02d}.png"
            tmp_path = out_path.with_suffix(".png.tmp")

            if not hasattr(tls, "session"):
                tls.session = make_session()

            last_err = None
            for attempt in range(5):
                try:
                    resp = tls.session.get(HIPS_URL, params=params, timeout=120)
                    resp.raise_for_status()
                    data = resp.content
                    if len(data) < 4096 or data[:8] != PNG_MAGIC:
                        raise ValueError(f"Invalid PNG payload ({len(data)} bytes)")
                    # Quick dimension check before committing
                    with Image.open(BytesIO(data)) as im:
                        if im.size != (TILE_PX, TILE_PX):
                            raise ValueError(f"Unexpected PNG size {im.size}")
                    with open(tmp_path, "wb") as f:
                        f.write(data)
                    tmp_path.replace(out_path)
                    with lock:
                        completed += 1
                        dl_bytes += len(data)
                        if completed % 25 == 0 or completed == total:
                            elapsed = max(time.time() - t_start, 0.1)
                            done_now = completed - done_init
                            rate = done_now / elapsed
                            rem = total - completed
                            eta_m = (rem / rate) / 60.0 if rate > 0 else 0.0
                            print(
                                f"[DL] {completed:4d}/{total} ({completed/total*100:5.1f}%) | "
                                f"{rate:.2f} tiles/s | {dl_bytes/1e9:.2f} GB | ETA {eta_m:.1f} min",
                                flush=True,
                            )
                    return
                except Exception as exc:
                    last_err = exc
                    if tmp_path.exists():
                        tmp_path.unlink(missing_ok=True)
                    time.sleep(2.0 * (attempt + 1))

            with lock:
                errors.append(f"X{x:02d}_Y{y:02d}: {last_err}")
                print(f"[DL-ERR] X{x:02d}_Y{y:02d}: {last_err}", flush=True)

        with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
            list(ex.map(fetch_tile, pending))

        if errors:
            raise RuntimeError(f"Download finished with {len(errors)} failed tiles (re-run to resume): {errors[:5]}")

    # Write clean 3-band Byte EPSG:4326 VRT directly referencing all 2,048 lossless PNGs
    print(f"[VRT] Writing {MARS_262K_VRT} ({FULL_W}x{FULL_H}, RGB Byte EPSG:4326)...", flush=True)
    res_x = 360.0 / FULL_W
    res_y = 180.0 / FULL_H
    srs_wkt = (
        'GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563,'
        'AUTHORITY["EPSG","7030"]],AUTHORITY["EPSG","6326"]],PRIMEM["Greenwich",0,'
        'AUTHORITY["EPSG","8901"]],UNIT["degree",0.0174532925199433,AUTHORITY["EPSG","9122"]],'
        'AXIS["Latitude",NORTH],AXIS["Longitude",EAST],AUTHORITY["EPSG","4326"]]'
    )
    band_names = [(1, "Red"), (2, "Green"), (3, "Blue")]

    lines: List[str] = [
        f'<VRTDataset rasterXSize="{FULL_W}" rasterYSize="{FULL_H}">',
        f'  <SRS dataAxisToSRSAxisMapping="2,1">{srs_wkt}</SRS>',
        f'  <GeoTransform>-180.0, {res_x:.18f}, 0.0, 90.0, 0.0, {-res_y:.18f}</GeoTransform>',
    ]
    for band_idx, interp in band_names:
        lines.append(f'  <VRTRasterBand dataType="Byte" band="{band_idx}">')
        lines.append(f'    <ColorInterp>{interp}</ColorInterp>')
        for y in range(TILES_Y):
            y_off = y * TILE_PX
            for x in range(TILES_X):
                x_off = x * TILE_PX
                rel = f"tiles/mars262k_X{x:02d}_Y{y:02d}.png"
                lines.append("    <SimpleSource>")
                lines.append(f'      <SourceFilename relativeToVRT="1">{rel}</SourceFilename>')
                lines.append(f"      <SourceBand>{band_idx}</SourceBand>")
                lines.append(f'      <SourceProperties RasterXSize="{TILE_PX}" RasterYSize="{TILE_PX}" DataType="Byte" BlockXSize="{TILE_PX}" BlockYSize="1" />')
                lines.append(f'      <SrcRect xOff="0" yOff="0" xSize="{TILE_PX}" ySize="{TILE_PX}" />')
                lines.append(f'      <DstRect xOff="{x_off}" yOff="{y_off}" xSize="{TILE_PX}" ySize="{TILE_PX}" />')
                lines.append("    </SimpleSource>")
        lines.append("  </VRTRasterBand>")
    lines.append("</VRTDataset>")

    MARS_262K_VRT.write_text("\n".join(lines), encoding="utf-8")

    # Sanity-check VRT via GDAL
    from osgeo import gdal
    gdal.UseExceptions()
    ds = gdal.Open(str(MARS_262K_VRT))
    if ds is None or ds.RasterXSize != FULL_W or ds.RasterYSize != FULL_H:
        raise RuntimeError(f"GDAL validation failed for {MARS_262K_VRT}")
    sample = ds.ReadAsArray(FULL_W // 2, FULL_H // 2, 64, 64)
    print(f"[VRT] Verified OK: {ds.RasterXSize}x{ds.RasterYSize}x{ds.RasterCount}, center RGB mean={[round(float(sample[i].mean()),1) for i in range(3)]}", flush=True)
    ds = None


def run_cmd(cmd: List[str], cwd: Path, label: str) -> None:
    print(f"\n> [{label}] {' '.join(str(c) for c in cmd[:8])} ...", flush=True)
    t0 = time.time()
    res = subprocess.run(cmd, cwd=str(cwd))
    if res.returncode != 0:
        raise RuntimeError(f"{label} failed with exit code {res.returncode}")
    print(f"[OK] {label} finished in {(time.time() - t0)/60:.1f} min", flush=True)


def preprocess_stage(force: bool = False) -> None:
    print("\n=== STAGE 2: S2 PREPROCESSOR (COLOR Z7 + DEM Z7) ===", flush=True)
    COLOR_S2_DIR.mkdir(parents=True, exist_ok=True)
    DEM_S2_DIR.mkdir(parents=True, exist_ok=True)

    color_prefix = COLOR_S2_DIR / "mars_color"
    dem_prefix = DEM_S2_DIR / "mars_dem"

    if force or not (COLOR_S2_DIR / "mars_color_face5.vrt").exists():
        for stale in list(COLOR_S2_DIR.glob("*.vrt.ovr")) + list(COLOR_S2_DIR.glob("*_ovr*.vrt")):
            stale.unlink(missing_ok=True)
        run_cmd(
            [
                str(PREPROC_EXE),
                str(MARS_262K_VRT),
                str(color_prefix),
                "7",            # max_zoom
                "512",          # tile_size
                "LZW",
                "2",            # predictor
                "MITCHELL",     # warp_resampling
                "PIXEL",
                "4096",         # memory MB
                "0",
                "PLANETOCENTRIC",
                "BYTE",
                "3396190",      # semi_major
                "3376200",      # semi_minor
                "MITCHELL",     # overview_resampling
                "7",            # max_zoom_pole
                "0",
                "1",            # ssaa
                "1",            # ssaa_pole
                "1",            # clean_output
                "",
                "",
                "1.0",
                "0",
            ],
            cwd=PIPELINE_DIR,
            label="mars_z7:preproc-color",
        )
    else:
        print(f"[SKIP] Color S2 faces already exist in {COLOR_S2_DIR}", flush=True)

    if force or not (DEM_S2_DIR / "mars_dem_face5.vrt").exists():
        for stale in list(DEM_S2_DIR.glob("*.vrt.ovr")) + list(DEM_S2_DIR.glob("*_ovr*.vrt")):
            stale.unlink(missing_ok=True)
        run_cmd(
            [
                str(PREPROC_EXE),
                str(MARS_DEM_VRT),
                str(dem_prefix),
                "7",            # max_zoom
                "256",          # tile_size
                "LZW",
                "3",            # float predictor
                "BILINEAR",
                "VERTEX",
                "4096",
                "0",
                "PLANETOCENTRIC",
                "FLOAT32",
                "3396190",
                "3376200",
                "BILINEAR",
                "7",
                "0",
                "1",
                "1",
                "1",
                "",
                "",
                "1.0",
                "0",
            ],
            cwd=PIPELINE_DIR,
            label="mars_z7:preproc-dem",
        )
    else:
        print(f"[SKIP] DEM S2 faces already exist in {DEM_S2_DIR}", flush=True)


def tile_stage(threads: int = 16, force: bool = False) -> None:
    print(f"\n=== STAGE 3: PLANET TILER -> {OUT_TILES_DIR} (Z0..Z7, {threads} threads) ===", flush=True)
    if not force and (OUT_TILES_DIR / "tileset.json").exists():
        print(f"[SKIP] {OUT_TILES_DIR / 'tileset.json'} already exists.", flush=True)
        return

    cfg_path = WORK_Z7_DIR / "mars_tiler_z7.json"
    cfg = {
        "dem_file": str(DEM_S2_DIR / "mars_dem_face0.vrt"),
        "color_file": str(COLOR_S2_DIR / "mars_color_face0.vrt"),
        "body": "mars",
        "tile_size": 256,
        "texture_size": 512,
        "height_scale": 1.0,
        "min_zoom": 0,
        "max_zoom": 7,
        "max_zoom_pole": 7,
        "bake_metadata": True,
        "compress": True,
        "draco_quant_pos": 12,
        "draco_compression_level": 7,
        "ktx2_mode": "etc1s",
        "ktx2_quality": 160,
        "ktx2_compression": 1,
        "ktx2_uastc_quality": 2,
        "ktx2_zstd": 0,
        "dem_predictor": "med",
        "dem_quant_step": 1.0,
        "output": str(OUT_TILES_DIR),
        "tile_format": "proprietary",
    }
    cfg_path.write_text(json.dumps(cfg, indent=2), encoding="utf-8")

    run_cmd(
        [sys.executable, "-u", str(TILER_PY), "--config", str(cfg_path), "--threads", str(threads)],
        cwd=PIPELINE_DIR,
        label="mars_z7:planet-tiler",
    )

    if not output_is_tiles_junction():
        link = OUTPUT_DIR / "mars_z7"
        if not link.exists():
            subprocess.run(["cmd", "/c", "mklink", "/J", str(link), str(OUT_TILES_DIR)], check=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--stage", choices=["all", "download", "preprocess", "tile"], default="all")
    parser.add_argument("--workers", type=int, default=12)
    parser.add_argument("--threads", type=int, default=16)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    t_all = time.time()
    if args.stage in ("all", "download"):
        download_stage(workers=args.workers)
    if args.stage in ("all", "preprocess"):
        preprocess_stage(force=args.force)
    if args.stage in ("all", "tile"):
        tile_stage(threads=args.threads, force=args.force)

    print(f"\n=== MARS Z7 PIPELINE COMPLETE in {(time.time() - t_all)/60:.1f} min ===", flush=True)


if __name__ == "__main__":
    main()
