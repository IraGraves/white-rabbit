"""Batch S2 3D Tiles builder for NASA/USGS raw datasets (configured via tools/paths.py).

For each body:
1. Ensures valid EPSG:4326 georeferenced VRTs (synthesizing a clean 0m DEM when a moon
   only has color imagery, and applying nodata / RGB normalization when needed).
2. Runs C++ `s2_preprocessor.exe` (both DEM in VERTEX/FLOAT32 mode and Color in PIXEL/BYTE mode).
3. Runs `planet_tiler.py` to generate an `exact_259` proprietary S2 3D tileset into
   `<DATA_ROOT>/tiles/<id>_z<N>`.
4. Ensures `scripts/texture-pipeline/output/<id>_z<N>` resolves cleanly (either via the
   top-level `output -> <DATA_ROOT>/tiles` junction or a per-planet junction).

Run via OSGeo4W environment:
  scripts\\texture-pipeline\\gui\\run_with_osgeo.bat scripts\\texture-pipeline\\tools\\build_all_planets_s2.py
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time
from pathlib import Path
from typing import Dict, List, Optional

from osgeo import gdal

gdal.UseExceptions()
gdal.SetConfigOption("GDAL_PAM_ENABLED", "NO")

PIPELINE_DIR = Path(__file__).resolve().parent.parent
TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from paths import (
    OUTPUT_DIR,
    RAW_DIR,
    output_is_tiles_junction,
    raw_body_dir,
    tiles_dir_for,
    work_body_dir,
)

PREPROC_EXE = PIPELINE_DIR / "preprocessor" / "s2_preprocessor.exe"
TILER_PY = PIPELINE_DIR / "planet_tiler.py"
BODIES_JSON = PIPELINE_DIR / "bodies.json"

with open(BODIES_JSON, "r", encoding="utf-8") as f:
    BODIES_META = json.load(f)["solar_system_bodies"]


# Ordered for quick visual wins first (compact & iconic bodies -> large multi-GB bodies)
PLANET_SPECS: List[Dict[str, object]] = [
    {
        "id": "ceres",
        "folder": "Ceres",
        "color": "Ceres_Dawn_FC_DLR_clean.tif",
        "dem": "Ceres_Dawn_FC_HAMO_DTM_DLR_Global_60ppd_Oct2016.tif",
        "max_zoom": 5,
    },
    {
        "id": "vesta",
        "folder": "Vesta",
        "color": "Vesta_Dawn_FC_HAMO_Mosaic_Global_74ppd.tif",
        "dem": "Vesta_Dawn_HAMO_DTM_DLR_Global_48ppd.tif",
        "max_zoom": 5,
    },
    {
        "id": "pluto",
        "folder": "Pluto",
        "color": "Pluto_NewHorizons_Global_ClrShade_300m_Jul2017.tif",
        "dem": "Pluto_NewHorizons_Global_DEM_300m_Jul2017_16bit.tif",
        "max_zoom": 4,
    },
    {
        "id": "charon",
        "folder": "Charon",
        "color": "Charon_NewHorizons_Global_ClrShade_300m_Jul2017.tif",
        "dem": "Charon_NewHorizons_Global_DEM_300m_Jul2017_16bit.tif",
        "max_zoom": 4,
    },
    {
        "id": "enceladus",
        "folder": "Enceladus",
        "color": "Enceladus_Cassini_mosaic_global_100m_schenk2024.tif",
        "dem": "Enceladus_Cassini_DEM_global_200m_schenk2024.tif",
        "max_zoom": 5,
    },
    {
        "id": "io",
        "folder": "Io",
        "color": "Io_GalileoSSI-Voyager_Global_Mosaic_ClrMerge_1km.tif",
        "dem": None,
        "max_zoom": 4,
    },
    {
        "id": "europa",
        "folder": "Europa",
        "color": "Europa_Voyager_GalileoSSI_global_mosaic_500m.tif",
        "dem": None,
        "max_zoom": 4,
    },
    {
        "id": "ganymede",
        "folder": "Ganymede",
        "color": "Ganymede_Voyager_GalileoSSI_Global_ClrMosaic_1435m.tif",
        "dem": None,
        "max_zoom": 4,
    },
    {
        "id": "callisto",
        "folder": "Callisto",
        "color": "Callisto_Voyager_GalileoSSI_global_mosaic_1km.tif",
        "dem": None,
        "max_zoom": 4,
    },
    {
        "id": "dione",
        "folder": "Dione",
        "color": "Dione_Cassini_Global_Color_PIA18434.tif",
        "dem": None,
        "max_zoom": 4,
    },
    {
        "id": "rhea",
        "folder": "Rhea",
        "color": "Rhea_Cassini_Global_Color_PIA18438.tif",
        "dem": None,
        "max_zoom": 4,
    },
    {
        "id": "mimas",
        "folder": "Mimas",
        "color": "Mimas_Cassini_Global_Color_PIA18437.tif",
        "dem": None,
        "max_zoom": 3,
    },
    {
        "id": "tethys",
        "folder": "Tethys",
        "color": "Tethys_Cassini_mosaic_global_293m.tif",
        "dem": None,
        "max_zoom": 3,
    },
    {
        "id": "iapetus",
        "folder": "Iapetus",
        "color": "Iapetus_Cassini_Global_Color_PIA18436.jpg",
        "dem": None,
        "max_zoom": 3,
    },
    {
        "id": "phobos",
        "folder": "Phobos",
        "color": "Phobos_ME_SRC_Mosaic_Global_16ppd.tif",
        "dem": None,
        "max_zoom": 3,
    },
    {
        "id": "mercury",
        "folder": "Mercury",
        "color": "Mercury_MESSENGER_MDIS_Basemap_EnhancedColor_Mosaic_Global_665m.tif",
        "dem": "Mercury_Messenger_USGS_DEM_Global_665m_v2.tif",
        "max_zoom": 6,
    },
    {
        "id": "venus",
        "folder": "Venus",
        "color": "Venus_Magellan_C3-MDIR_Colorized_Global_Mosaic_4641m.tif",
        "dem": "Venus_Magellan_Topography_Global_4641m_gapfilled_v02.tif",
        "max_zoom": 6,
    },
    {
        "id": "earth",
        "folder": "Earth",
        "color": "earth_bluemarble_500m.vrt",
        "dem": "ETOPO_2022_v1_60s_N90W180_surface.tif",
        "max_zoom": 6,
    },
    # --- Paket A: 8 New Mapped Worlds (Titan, Triton, 5 Uranus Moons, Deimos) ---
    {
        "id": "titan",
        "folder": "Titan",
        "color": "titan_surface_rgb.tif",
        "dem": None,
        "max_zoom": 4,
    },
    {
        "id": "triton",
        "folder": "Triton",
        "color": "triton_global_rgb.tif",
        "dem": None,
        "max_zoom": 4,
    },
    {
        "id": "miranda",
        "folder": "Miranda",
        "color": "miranda_global_rgb.tif",
        "dem": None,
        "max_zoom": 4,
    },
    {
        "id": "ariel",
        "folder": "Ariel",
        "color": "ariel_global_rgb.tif",
        "dem": None,
        "max_zoom": 4,
    },
    {
        "id": "umbriel",
        "folder": "Umbriel",
        "color": "umbriel_global_rgb.tif",
        "dem": None,
        "max_zoom": 3,
    },
    {
        "id": "titania",
        "folder": "Titania",
        "color": "titania_global_rgb.tif",
        "dem": None,
        "max_zoom": 3,
    },
    {
        "id": "oberon",
        "folder": "Oberon",
        "color": "oberon_global_rgb.tif",
        "dem": None,
        "max_zoom": 3,
    },
    {
        "id": "deimos",
        "folder": "Deimos",
        "color": "deimos_global_rgb.tif",
        "dem": None,
        "max_zoom": 4,
    },
]


def ensure_georef_color_vrt(src_path: Path, dst_vrt: Path) -> Path:
    """Create a clean 3-band Byte EPSG:4326 VRT (expands grayscale to RGB if needed).
    All USGS/NASA global planetary mosaics are already global Equirectangular [-180..180, 90..-90];
    using gdal.Translate directly avoids PROJ refusing datum transforms from planetary spheres to WGS84.
    """
    ds = gdal.Open(str(src_path))
    if ds is None:
        raise RuntimeError(f"Cannot open color source: {src_path}")

    band_count = ds.RasterCount
    b1 = ds.GetRasterBand(1)
    dtype = b1.DataType
    ds = None

    # Expand 1-band grayscale imagery (e.g. Dawn Ceres/Vesta, Enceladus, Tethys, Phobos) to 3-band RGB
    band_list = [1, 1, 1] if band_count == 1 else [1, 2, 3]
    opts_kwargs: Dict[str, object] = {
        "format": "VRT",
        "bandList": band_list,
        "outputSRS": "EPSG:4326",
        "outputBounds": [-180.0, 90.0, 180.0, -90.0],
    }
    if dtype != gdal.GDT_Byte:
        opts_kwargs["outputType"] = gdal.GDT_Byte
        opts_kwargs["scaleParams"] = [[]]

    gdal.Translate(str(dst_vrt), str(src_path), options=gdal.TranslateOptions(**opts_kwargs))
    return dst_vrt


def ensure_georef_dem_vrt(src_path: Optional[Path], dst_path: Path, body_id: str) -> Path:
    """Ensure a clean Float32 EPSG:4326 DEM (or synthesize a flat 0m DEM if none exists)."""
    if src_path is None:
        # Synthesize compact flat 0m Float32 global GeoTIFF (256x128)
        drv = gdal.GetDriverByName("GTiff")
        ds = drv.Create(str(dst_path), 256, 128, 1, gdal.GDT_Float32, options=["COMPRESS=LZW"])
        ds.SetGeoTransform((-180.0, 360.0 / 256.0, 0.0, 90.0, 0.0, -180.0 / 128.0))
        ds.SetProjection(
            'GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],'
            'PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433]]'
        )
        band = ds.GetRasterBand(1)
        band.Fill(0.0)
        band.FlushCache()
        ds = None
        return dst_path

    ds = gdal.Open(str(src_path))
    if ds is None:
        raise RuntimeError(f"Cannot open DEM source: {src_path}")

    xsize, ysize = ds.RasterXSize, ds.RasterYSize
    band = ds.GetRasterBand(1)
    nodata = band.GetNoDataValue()
    scale = band.GetScale() or 1.0
    offset = band.GetOffset() or 0.0

    # Check if raw values are absolute radii (e.g. Dawn Ceres/Vesta DTM in meters from center)
    stats = band.GetStatistics(True, True)
    mean_val = stats[2] * scale + offset if stats else 0.0
    radii = BODIES_META[body_id]["radii"]
    mean_r = (radii["x"] + radii["y"] + radii["z"]) / 3.0

    is_abs_radius = abs(mean_val - mean_r) < mean_r * 0.35 and abs(mean_val) > 50000.0
    ds = None

    # Directly translate global equirectangular DEM to EPSG:4326 Float32 (capped cleanly at 16384x8192)
    out_w = min(xsize, 16384)
    out_h = min(ysize, 8192)
    tmp_warp = dst_path.with_name(dst_path.stem + "_warp.tif")

    gdal.Translate(
        str(tmp_warp),
        str(src_path),
        options=gdal.TranslateOptions(
            format="GTiff",
            width=out_w,
            height=out_h,
            outputSRS="EPSG:4326",
            outputBounds=[-180.0, 90.0, 180.0, -90.0],
            outputType=gdal.GDT_Float32,
            unscale=True,
            resampleAlg=gdal.GRA_Bilinear,
            creationOptions=["TILED=YES", "COMPRESS=LZW", "BIGTIFF=IF_SAFER"],
        ),
    )

    # Replace any nodata / extreme sentinel pixels with 0.0m & convert absolute radius -> relative height
    import numpy as np

    in_ds = gdal.Open(str(tmp_warp), gdal.GA_Update)
    in_band = in_ds.GetRasterBand(1)
    arr = in_band.ReadAsArray().astype(np.float32)

    bad_mask = ~np.isfinite(arr) | (arr < -500000.0) | (arr > 1e7)
    if nodata is not None and np.isfinite(nodata):
        bad_mask |= np.isclose(arr, float(nodata), rtol=1e-4, atol=1.0)
    # Catch 16-bit signed min sentinel (-32768) in New Horizons Pluto/Charon DEMs
    if body_id in ("pluto", "charon"):
        bad_mask |= (arr <= -32000.0) | (arr >= 32000.0)

    if is_abs_radius:
        print(f"  [{body_id}] Converting absolute radius DEM (mean={mean_val:.0f}m) -> elevation relative to R={mean_r:.0f}m")
        arr = arr - float(mean_r)
    arr[bad_mask] = 0.0

    # Clamp wild outliers to physically sane ±0.12*R bounds
    max_elev = max(35000.0, mean_r * 0.12)
    arr = np.clip(arr, -max_elev, max_elev)

    in_band.WriteArray(arr)
    in_band.DeleteNoDataValue()
    in_band.FlushCache()
    in_ds = None

    if dst_path.exists():
        dst_path.unlink()
    tmp_warp.rename(dst_path)
    return dst_path


def run_cmd(cmd: List[str], cwd: Path, label: str) -> None:
    print(f"  > [{label}] {' '.join(str(c) for c in cmd[:6])} ...", flush=True)
    res = subprocess.run(cmd, cwd=str(cwd))
    if res.returncode != 0:
        raise RuntimeError(f"{label} failed with exit code {res.returncode}")


def ensure_junction(link_path: Path, target_path: Path) -> None:
    if link_path.exists() or link_path.is_symlink():
        return
    link_path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["cmd", "/c", "mklink", "/J", str(link_path), str(target_path)],
        check=True,
        stdout=subprocess.DEVNULL,
    )
    print(f"  [JUNCTION] {link_path.name} -> {target_path}", flush=True)


def build_body(
    spec: Dict[str, object],
    root_dir: Path,
    force: bool = False,
    enhance: bool = False,
    reuse_enhanced: bool = False,
    threads: Optional[int] = None,
) -> None:
    body_id = str(spec["id"])
    folder_name = str(spec["folder"])
    folder = raw_body_dir(folder_name, root_override=root_dir)
    max_zoom = int(spec["max_zoom"])
    out_tiles = tiles_dir_for(body_id, max_zoom)
    junction_path = OUTPUT_DIR / f"{body_id}_z{max_zoom}"

    if not force and (out_tiles / "tileset.json").exists():
        if not output_is_tiles_junction():
            ensure_junction(junction_path, out_tiles)
        print(f"[SKIP] {body_id} already built at {out_tiles}", flush=True)
        return

    t0 = time.time()
    print(f"\n==================== {body_id.upper()} (z{max_zoom}) ====================", flush=True)

    color_src = folder / str(spec["color"])
    dem_src = (folder / str(spec["dem"])) if spec["dem"] else None

    if reuse_enhanced:
        work_check = work_body_dir(folder_name, root_override=root_dir)
        ec = work_check / f"{body_id}_enhanced_color.tif"
        ed = work_check / f"{body_id}_enhanced_dem.tif"
        if ec.exists():
            color_src = ec
            print(f"  [{body_id}] Reusing pre-built enhanced color: {ec}", flush=True)
        if ed.exists():
            dem_src = ed
            print(f"  [{body_id}] Reusing pre-built enhanced DEM: {ed}", flush=True)
    elif enhance:
        from enhance_planets import ENHANCERS
        if body_id in ENHANCERS:
            enh_color, enh_dem = ENHANCERS[body_id]()
            color_src = enh_color
            if enh_dem is not None:
                dem_src = enh_dem

    if not color_src.exists():
        raise FileNotFoundError(f"Missing color source: {color_src}")

    work_dir = work_body_dir(folder_name, root_override=root_dir)
    work_dir.mkdir(parents=True, exist_ok=True)
    color_s2_dir = work_dir / "color_s2"
    dem_s2_dir = work_dir / "dem_s2"
    color_s2_dir.mkdir(exist_ok=True)
    dem_s2_dir.mkdir(exist_ok=True)

    # 1. Prepare clean EPSG:4326 inputs
    color_vrt = ensure_georef_color_vrt(color_src, work_dir / f"{body_id}_color_norm.vrt")
    dem_tif = ensure_georef_dem_vrt(dem_src, work_dir / f"{body_id}_dem_norm.tif", body_id)

    radii = BODIES_META[body_id]["radii"]
    semi_major = str(int(round(radii["x"])))
    semi_minor = str(int(round(radii["z"])))

    color_prefix = color_s2_dir / f"{body_id}_color"
    dem_prefix = dem_s2_dir / f"{body_id}_dem"

    # Remove stale overview pyramids before preprocessing so upgrading max_zoom (e.g. Z5 -> Z6)
    # never lets GDAL append a finer overview onto an older .vrt.ovr (which upscales the coarsest level!).
    for s2_dir in (color_s2_dir, dem_s2_dir):
        for stale in list(s2_dir.glob("*.vrt.ovr")) + list(s2_dir.glob("*_ovr*.vrt")):
            stale.unlink(missing_ok=True)

    # 2. Run C++ S2 Preprocessor for Color (PIXEL / BYTE / MITCHELL)
    run_cmd(
        [
            str(PREPROC_EXE),
            str(color_vrt),
            str(color_prefix),
            str(max_zoom),
            "512",
            "LZW",
            "2",
            "MITCHELL",
            "PIXEL",
            "4096",
            "0",
            "PLANETOCENTRIC",
            "BYTE",
            semi_major,
            semi_minor,
            "MITCHELL",
            str(max_zoom),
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
        label=f"{body_id}:preproc-color",
    )

    # 3. Run C++ S2 Preprocessor for DEM (VERTEX / FLOAT32 / BILINEAR)
    run_cmd(
        [
            str(PREPROC_EXE),
            str(dem_tif),
            str(dem_prefix),
            str(max_zoom),
            "256",
            "LZW",
            "3",
            "BILINEAR",
            "VERTEX",
            "4096",
            "0",
            "PLANETOCENTRIC",
            "FLOAT32",
            semi_major,
            semi_minor,
            "BILINEAR",
            str(max_zoom),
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
        label=f"{body_id}:preproc-dem",
    )

    # 4. Run planet_tiler.py (proprietary heightmap + ETC1S KTX2)
    tiler_cfg_path = work_dir / f"{body_id}_tiler_z{max_zoom}.json"
    tiler_cfg = {
        "dem_file": str(dem_s2_dir / f"{body_id}_dem_face0.vrt"),
        "color_file": str(color_s2_dir / f"{body_id}_color_face0.vrt"),
        "body": body_id,
        "tile_size": 256,
        "texture_size": 512,
        "height_scale": 1.0,
        "min_zoom": 0,
        "max_zoom": max_zoom,
        "max_zoom_pole": max_zoom,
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
        "output": str(out_tiles),
        "tile_format": "proprietary",
    }
    with open(tiler_cfg_path, "w", encoding="utf-8") as f:
        json.dump(tiler_cfg, f, indent=2)

    tiler_cmd = [sys.executable, "-u", str(TILER_PY), "--config", str(tiler_cfg_path)]
    if threads and threads > 0:
        tiler_cmd.extend(["--threads", str(threads)])

    run_cmd(
        tiler_cmd,
        cwd=PIPELINE_DIR,
        label=f"{body_id}:planet-tiler",
    )

    # 5. Wire directory junction into Vite output folder (no-op when output -> TILES_DIR)
    if not output_is_tiles_junction():
        ensure_junction(junction_path, out_tiles)
    dt = time.time() - t0
    print(f"[DONE] {body_id} tiled to z{max_zoom} in {dt:.1f}s -> {out_tiles}", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", default=str(RAW_DIR), help="Raw datasets root folder")
    parser.add_argument("--only", nargs="*", help="Optional subset of body IDs to build")
    parser.add_argument("--force", action="store_true", help="Rebuild even if tileset.json exists")
    parser.add_argument("--enhance", action="store_true", help="Run smart texture/DEM enhancement before tiling")
    parser.add_argument("--reuse-enhanced", action="store_true", help="Reuse pre-built <work>/<Body>/<id>_enhanced_*.tif")
    parser.add_argument("--threads", type=int, default=None, help="Limit planet_tiler worker processes (e.g. 8-10)")
    args = parser.parse_args()

    root_dir = Path(args.root)
    targets = PLANET_SPECS
    if args.only:
        allow = {b.lower() for b in args.only}
        targets = [s for s in PLANET_SPECS if str(s["id"]).lower() in allow]

    ok, failed = [], []
    t_all = time.time()
    for spec in targets:
        try:
            build_body(
                spec,
                root_dir,
                force=args.force,
                enhance=args.enhance,
                reuse_enhanced=args.reuse_enhanced,
                threads=args.threads,
            )
            ok.append(str(spec["id"]))
        except Exception as exc:
            print(f"[ERROR] {spec['id']} failed: {exc}", flush=True)
            failed.append((str(spec["id"]), str(exc)))

    print(
        f"\n=== BATCH COMPLETE ({time.time() - t_all:.1f}s): {len(ok)} succeeded, {len(failed)} failed ===",
        flush=True,
    )
    if failed:
        for bid, err in failed:
            print(f"  FAILED {bid}: {err}", flush=True)


if __name__ == "__main__":
    main()
