"""
Build 500 m (86400x43200) cleaned NASA Black Marble 2016 S2 cube-face VRTs (Z6 = 32768x32768/face)
ready for baking directly into earth_z6 S2 3D Tiles!

Channel layout (linear color space):
  Band 1 (R): Crisp 500 m city, village, harbor & highway radiance (pow(rad, 0.72))
  Band 2 (G): Seamless global atmospheric urban skyglow dome (computed globally -> 0 tile seams)
  Band 3 (B): Blazing 500 m megacity downtown core intensity (pow(rad, 2.2))

Input:  E:/WhiteRabbit/data/raw/Earth/BlackMarble_2016/BlackMarble_2016_{A1..D2}.jpg
Output: E:/WhiteRabbit/data/work/Earth/night_s2/earth_night_face{0..5}.vrt
"""
from __future__ import annotations

import concurrent.futures
import subprocess
import sys
import time
from pathlib import Path
from typing import Tuple

import numpy as np
from osgeo import gdal
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
gdal.UseExceptions()

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))
from enhance_planets import gauss_blur_2d  # noqa: E402
from paths import PIPELINE_DIR, RAW_DIR, WORK_DIR  # noqa: E402

PREPROC_EXE = PIPELINE_DIR / "preprocessor" / "s2_preprocessor.exe"

TILE_GRID = [
    ("A1", 0, 0),
    ("B1", 1, 0),
    ("C1", 2, 0),
    ("D1", 3, 0),
    ("A2", 0, 1),
    ("B2", 1, 1),
    ("C2", 2, 1),
    ("D2", 3, 1),
]
TILE_SZ = 21600
GLOW_SUB = 2160  # 1/10 scale -> 8640x4320 global skyglow grid (0.04 deg/px, seamless across all borders)


def extract_clean_radiance(rgb_f32: np.ndarray) -> np.ndarray:
    """Subtract NASA Black Marble 2016's cool blue land/ocean/snow backdrop -> pure [0..1] radiance."""
    r = rgb_f32[:, :, 0]
    g = rgb_f32[:, :, 1]
    b = rgb_f32[:, :, 2]
    bg_b = np.minimum(b, 96.0)
    warm_rg = 0.58 * r + 0.42 * g
    raw_excess = np.maximum(0.0, warm_rg - 0.68 * bg_b)
    return np.clip((raw_excess - 3.5) / 188.0, 0.0, 1.0)


def build_global_skyglow(raw_dir: Path, glow_path: Path) -> None:
    """Pass 1: Build seamless global 8640x4320 atmospheric urban skyglow dome (saved as uint8 PNG)."""
    if glow_path.exists():
        print(f"[night500m] Reusing existing global skyglow: {glow_path.name}", flush=True)
        return
    t0 = time.time()
    gw, gh = GLOW_SUB * 4, GLOW_SUB * 2
    rad_global = np.zeros((gh, gw), dtype=np.float32)

    for tid, gx, gy in TILE_GRID:
        jpg = raw_dir / f"BlackMarble_2016_{tid}.jpg"
        ds = gdal.Open(str(jpg))
        if ds is None:
            raise RuntimeError(f"Cannot open {jpg}")
        # Read 1/10 overview directly via GDAL (fast & low memory)
        r = ds.GetRasterBand(1).ReadAsArray(0, 0, TILE_SZ, TILE_SZ, GLOW_SUB, GLOW_SUB, resample_alg=gdal.GRA_Average).astype(np.float32)
        g = ds.GetRasterBand(2).ReadAsArray(0, 0, TILE_SZ, TILE_SZ, GLOW_SUB, GLOW_SUB, resample_alg=gdal.GRA_Average).astype(np.float32)
        b = ds.GetRasterBand(3).ReadAsArray(0, 0, TILE_SZ, TILE_SZ, GLOW_SUB, GLOW_SUB, resample_alg=gdal.GRA_Average).astype(np.float32)
        ds = None
        sub = np.stack([r, g, b], axis=-1)
        rad_global[gy * GLOW_SUB : (gy + 1) * GLOW_SUB, gx * GLOW_SUB : (gx + 1) * GLOW_SUB] = extract_clean_radiance(sub)
        del r, g, b, sub

    glow_src = np.power(rad_global, 1.25)
    del rad_global
    glow_tight = gauss_blur_2d(glow_src, 3.2)
    glow_wide = gauss_blur_2d(glow_src, 11.5)
    del glow_src
    glow = np.clip(glow_tight * 0.72 + glow_wide * 0.55, 0.0, 1.0)
    del glow_tight, glow_wide
    glow = np.clip((glow - 0.004) / 0.996, 0.0, 1.0)
    ch_g = np.clip(np.power(glow, 0.78) * 255.0 + 0.5, 0, 255).astype(np.uint8)
    del glow
    Image.fromarray(ch_g, mode="L").save(glow_path)
    print(f"[night500m] Built seamless global skyglow ({gw}x{gh}) in {time.time() - t0:.1f}s", flush=True)


def process_single_tile(args: Tuple[str, int, int, str, str, str]) -> str:
    """Pass 2 worker: Clean one 21600x21600 tile in 4 memory-safe horizontal chunks -> tiled GeoTIFF."""
    tid, gx, gy, raw_dir_s, out_dir_s, glow_path_s = args
    out_tif = Path(out_dir_s) / f"night_500m_{tid}.tif"
    if out_tif.exists() and out_tif.stat().st_size > 100000:
        return f"{tid} cached"

    t0 = time.time()
    src_jpg = Path(raw_dir_s) / f"BlackMarble_2016_{tid}.jpg"
    ds_in = gdal.Open(str(src_jpg))
    if ds_in is None:
        raise RuntimeError(f"Cannot open {src_jpg}")

    # Load this tile's 2160x2160 slice from the seamless global skyglow
    glow_im = Image.open(glow_path_s)
    glow_crop = glow_im.crop((gx * GLOW_SUB, gy * GLOW_SUB, (gx + 1) * GLOW_SUB, (gy + 1) * GLOW_SUB))
    glow_im.close()

    drv = gdal.GetDriverByName("GTiff")
    tmp_tif = out_tif.with_suffix(".tmp.tif")
    ds_out = drv.Create(
        str(tmp_tif),
        TILE_SZ,
        TILE_SZ,
        3,
        gdal.GDT_Byte,
        options=[
            "TILED=YES",
            "BLOCKXSIZE=512",
            "BLOCKYSIZE=512",
            "COMPRESS=DEFLATE",
            "ZLEVEL=4",
            "INTERLEAVE=PIXEL",
            "BIGTIFF=IF_SAFER",
        ],
    )
    lon0 = -180.0 + gx * 90.0
    lat0 = 90.0 - gy * 90.0
    px_deg = 90.0 / TILE_SZ
    ds_out.SetGeoTransform((lon0, px_deg, 0.0, lat0, 0.0, -px_deg))
    ds_out.SetProjection(
        'GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],'
        'PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433]]'
    )

    chunk_h = 5400  # 4 chunks of 5400x21600 -> peak ~350 MB RAM per worker
    b_in1, b_in2, b_in3 = ds_in.GetRasterBand(1), ds_in.GetRasterBand(2), ds_in.GetRasterBand(3)
    b_out1, b_out2, b_out3 = ds_out.GetRasterBand(1), ds_out.GetRasterBand(2), ds_out.GetRasterBand(3)

    for cy in range(0, TILE_SZ, chunk_h):
        ch = min(chunk_h, TILE_SZ - cy)
        r = b_in1.ReadAsArray(0, cy, TILE_SZ, ch).astype(np.float32)
        g = b_in2.ReadAsArray(0, cy, TILE_SZ, ch).astype(np.float32)
        b = b_in3.ReadAsArray(0, cy, TILE_SZ, ch).astype(np.float32)

        bg_b = np.minimum(b, 96.0)
        raw_excess = np.maximum(0.0, (0.58 * r + 0.42 * g) - 0.68 * bg_b)
        rad = np.clip((raw_excess - 3.5) / 188.0, 0.0, 1.0)
        del r, g, b, bg_b, raw_excess

        out_r = np.clip(np.power(rad, 0.72) * 255.0 + 0.5, 0, 255).astype(np.uint8)
        out_b = np.clip(np.power(rad, 2.2) * 255.0 + 0.5, 0, 255).astype(np.uint8)
        del rad

        # Upsample matching horizontal slice of seamless global skyglow
        gy0 = int(round(cy / TILE_SZ * GLOW_SUB))
        gy1 = int(round((cy + ch) / TILE_SZ * GLOW_SUB))
        g_slice = glow_crop.crop((0, gy0, GLOW_SUB, gy1)).resize((TILE_SZ, ch), Image.Resampling.BILINEAR)
        out_g = np.asarray(g_slice, dtype=np.uint8)

        b_out1.WriteArray(out_r, 0, cy)
        b_out2.WriteArray(out_g, 0, cy)
        b_out3.WriteArray(out_b, 0, cy)
        del out_r, out_g, out_b

    ds_out.FlushCache()
    ds_out = None
    ds_in = None
    tmp_tif.replace(out_tif)
    sz_mb = out_tif.stat().st_size / (1024 * 1024)
    return f"{tid} ok ({sz_mb:.1f} MB in {time.time() - t0:.1f}s)"


def write_global_vrt(night_dir: Path, vrt_path: Path) -> None:
    """Pass 3: Assemble the 8 cleaned 21600x21600 GeoTIFFs into an 86400x43200 WGS84 VRT."""
    tifs = [str(night_dir / f"night_500m_{tid}.tif") for tid, _, _ in TILE_GRID]
    gdal.BuildVRT(str(vrt_path), tifs)
    print(f"[night500m] Built global 86400x43200 VRT -> {vrt_path}", flush=True)


def run_s2_preprocessor(vrt_path: Path, out_prefix: Path) -> None:
    """Pass 4: Run C++ s2_preprocessor.exe at Z6 (32768x32768/face, BILINEAR/AVERAGE)."""
    out_prefix.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        str(PREPROC_EXE),
        str(vrt_path),
        str(out_prefix),
        "6",               # max_zoom = Z6 (32768x32768 per S2 face)
        "512",             # tile_size
        "LZW",             # compression (huge savings on black oceans)
        "2",               # padding
        "BILINEAR",        # sampling (zero negative ringing on pinpoint city lights!)
        "PIXEL",           # pixel-centered
        "4096",            # block size
        "0",               # min_zoom
        "PLANETOCENTRIC",
        "BYTE",
        "6378137",         # Earth semi-major
        "6356752",         # Earth semi-minor
        "AVERAGE",         # energy-preserving overview downsampling (keeps faint highways visible at Z0-Z5!)
        "6",               # max_zoom_pole
        "0",
        "1",
        "1",
        "1",
        "",
        "",
        "1.0",
        "0",
    ]
    print(f"[night500m] Running s2_preprocessor.exe (Z6, 6 faces)...", flush=True)
    res = subprocess.run(cmd, cwd=str(PIPELINE_DIR), check=False)
    if res.returncode != 0:
        raise RuntimeError(f"s2_preprocessor.exe failed with code {res.returncode}")
    print("[night500m] S2 preprocessing COMPLETE!", flush=True)


def main() -> int:
    raw_dir = RAW_DIR / "Earth" / "BlackMarble_2016"
    work_earth = WORK_DIR / "Earth"
    night_dir = work_earth / "night_500m"
    night_dir.mkdir(parents=True, exist_ok=True)

    glow_path = night_dir / "global_skyglow_8640.png"
    vrt_path = work_earth / "earth_night_500m.vrt"
    s2_prefix = work_earth / "night_s2" / "earth_night"

    t_all = time.time()
    build_global_skyglow(raw_dir, glow_path)

    print("[night500m] Cleaning 8x 21600x21600 Black Marble tiles (4 workers)...", flush=True)
    tasks = [(tid, gx, gy, str(raw_dir), str(night_dir), str(glow_path)) for tid, gx, gy in TILE_GRID]
    with concurrent.futures.ProcessPoolExecutor(max_workers=4) as ex:
        for res in ex.map(process_single_tile, tasks):
            print(f"  [tile] {res}", flush=True)

    write_global_vrt(night_dir, vrt_path)
    run_s2_preprocessor(vrt_path, s2_prefix)
    print(f"[night500m] ALL DONE in {time.time() - t_all:.1f}s!", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
