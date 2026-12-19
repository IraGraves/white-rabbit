"""Resumable parallel downloader for verified NASA / USGS / NOAA global raw datasets
across all mapped solid Solar System bodies into <DATA_ROOT>/raw/<Body>/.

Features:
- Skips files that already exist with matching Content-Length.
- Atomic `.part` download with automatic retries and HTTP Range resume.
- Builds a georeferenced GDAL VRT for NASA Blue Marble 500m (8x 21600x21600 tiles) automatically.

Usage:
  python scripts/texture-pipeline/tools/download_solar_system_raw.py
  python scripts/texture-pipeline/tools/download_solar_system_raw.py --workers 6
"""

from __future__ import annotations

import argparse
import os
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Dict, List, Tuple

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))
from paths import RAW_DIR

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) WhiteRabbitDownloader/1.0"}

# Verified official USGS / NASA / NOAA direct download URLs
MANIFEST: List[Tuple[str, str, str]] = [
    # --- Tier 1: Global DEM + High-Res Imagery ---
    ("Mercury", "Mercury_Messenger_USGS_DEM_Global_665m_v2.tif",
     "https://planetarymaps.usgs.gov/mosaic/Mercury_Messenger_USGS_DEM_Global_665m_v2.tif"),
    ("Mercury", "Mercury_MESSENGER_MDIS_Basemap_EnhancedColor_Mosaic_Global_665m.tif",
     "https://planetarymaps.usgs.gov/mosaic/Mercury_MESSENGER_MDIS_Basemap_EnhancedColor_Mosaic_Global_665m.tif"),
    ("Mercury", "Mercury_MESSENGER_MDIS_Basemap_LOI_Mosaic_Global_166m.tif",
     "https://planetarymaps.usgs.gov/mosaic/Mercury_MESSENGER_MDIS_Basemap_LOI_Mosaic_Global_166m.tif"),

    ("Venus", "Venus_Magellan_Topography_Global_4641m_gapfilled_v02.tif",
     "https://asc-astropedia.s3.us-west-2.amazonaws.com/Venus/Magellan/RadarProperties/Ancillary/Venus_Magellan_Topography_Global_4641m_gapfilled_v02.tif"),
    ("Venus", "Venus_Magellan_LeftLook_mosaic_global_225m.tif",
     "https://asc-astropedia.s3.us-west-2.amazonaws.com/Venus/Magellan/ancillary/Venus_Magellan_LeftLook_mosaic_global_225m.tif"),
    ("Venus", "Venus_Magellan_C3-MDIR_Colorized_Global_Mosaic_4641m.tif",
     "https://planetarymaps.usgs.gov/mosaic/Venus_Magellan_C3-MDIR_Colorized_Global_Mosaic_4641m.tif"),

    ("Ceres", "Ceres_Dawn_FC_HAMO_DTM_DLR_Global_60ppd_Oct2016.tif",
     "https://asc-astropedia.s3.us-west-2.amazonaws.com/Ceres/Dawn/DLR/FramingCamera/Ceres_Dawn_FC_HAMO_DTM_DLR_Global_60ppd_Oct2016.tif"),
    ("Ceres", "Ceres_Dawn_FC_DLR_global_59ppd_Feb2016.tif",
     "https://asc-astropedia.s3.us-west-2.amazonaws.com/Ceres/Dawn/DLR/FramingCamera/ancillary/Ceres_Dawn_FC_DLR_global_59ppd_Feb2016.tif"),

    ("Vesta", "Vesta_Dawn_HAMO_DTM_DLR_Global_48ppd.tif",
     "https://planetarymaps.usgs.gov/mosaic/Vesta_Dawn_HAMO_DTM_DLR_Global_48ppd.tif"),
    ("Vesta", "Vesta_Dawn_FC_HAMO_Mosaic_Global_74ppd.tif",
     "https://planetarymaps.usgs.gov/mosaic/Vesta_Dawn_FC_HAMO_Mosaic_Global_74ppd.tif"),

    ("Earth", "ETOPO_2022_v1_60s_N90W180_surface.tif",
     "https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/60s/60s_surface_elev_gtif/ETOPO_2022_v1_60s_N90W180_surface.tif"),
    ("Earth", "world.200407.3x21600x21600.A1.jpg",
     "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x21600x21600.A1.jpg"),
    ("Earth", "world.200407.3x21600x21600.A2.jpg",
     "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x21600x21600.A2.jpg"),
    ("Earth", "world.200407.3x21600x21600.B1.jpg",
     "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x21600x21600.B1.jpg"),
    ("Earth", "world.200407.3x21600x21600.B2.jpg",
     "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x21600x21600.B2.jpg"),
    ("Earth", "world.200407.3x21600x21600.C1.jpg",
     "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x21600x21600.C1.jpg"),
    ("Earth", "world.200407.3x21600x21600.C2.jpg",
     "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x21600x21600.C2.jpg"),
    ("Earth", "world.200407.3x21600x21600.D1.jpg",
     "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x21600x21600.D1.jpg"),
    ("Earth", "world.200407.3x21600x21600.D2.jpg",
     "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x21600x21600.D2.jpg"),

    # --- Tier 2: Pluto / Charon / Saturnian & Jovian Moons / Phobos ---
    ("Pluto", "Pluto_NewHorizons_Global_DEM_300m_Jul2017_16bit.tif",
     "https://planetarymaps.usgs.gov/mosaic/Pluto_NewHorizons_Global_DEM_300m_Jul2017_16bit.tif"),
    ("Pluto", "Pluto_NewHorizons_Global_Mosaic_300m_Jul2017_8bit.tif",
     "https://planetarymaps.usgs.gov/mosaic/Pluto_NewHorizons_Global_Mosaic_300m_Jul2017_8bit.tif"),
    ("Pluto", "Pluto_NewHorizons_Global_ClrShade_300m_Jul2017.tif",
     "https://asc-astropedia.s3.us-west-2.amazonaws.com/Pluto/NewHorizons/ancillary/Pluto_NewHorizons_Global_ClrShade_300m_Jul2017.tif"),

    ("Charon", "Charon_NewHorizons_Global_DEM_300m_Jul2017_16bit.tif",
     "https://planetarymaps.usgs.gov/mosaic/Charon_NewHorizons_Global_DEM_300m_Jul2017_16bit.tif"),
    ("Charon", "Charon_NewHorizons_Global_Mosaic_300m_Jul2017_8bit.tif",
     "https://planetarymaps.usgs.gov/mosaic/Charon_NewHorizons_Global_Mosaic_300m_Jul2017_8bit.tif"),
    ("Charon", "Charon_NewHorizons_Global_ClrShade_300m_Jul2017.tif",
     "https://asc-astropedia.s3.us-west-2.amazonaws.com/Charon/NewHorizons/ancillary/Charon_NewHorizons_Global_ClrShade_300m_Jul2017.tif"),

    ("Enceladus", "Enceladus_Cassini_DEM_global_200m_schenk2024.tif",
     "https://asc-astropedia.s3.us-west-2.amazonaws.com/Enceladus/Cassini/Enceladus_Cassini_DEM_global_200m_schenk2024.tif"),
    ("Enceladus", "Enceladus_Cassini_mosaic_global_100m_schenk2024.tif",
     "https://asc-astropedia.s3.us-west-2.amazonaws.com/Enceladus/Cassini/Enceladus_Cassini_mosaic_global_100m_schenk2024.tif"),

    ("Dione", "Dione_Cassini_Global_Color_PIA18434.tif",
     "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia18/pia18434/PIA18434.tif"),
    ("Dione", "Dione_Cassini_Global_Mono_PIA12814.jpg",
     "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia12/pia12814/PIA12814.jpg"),

    ("Rhea", "Rhea_Cassini_Global_Color_PIA18438.tif",
     "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia18/pia18438/PIA18438.tif"),
    ("Rhea", "Rhea_Cassini_Global_Mono_PIA14928.tif",
     "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia14/pia14928/PIA14928.tif"),

    ("Tethys", "Tethys_Cassini_mosaic_global_293m.tif",
     "https://planetarymaps.usgs.gov/mosaic/Tethys_Cassini_mosaic_global_293m.tif"),

    ("Iapetus", "Iapetus_Cassini_Global_Color_PIA18436.jpg",
     "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia18/pia18436/PIA18436.jpg"),
    ("Iapetus", "Iapetus_Cassini_Global_Mono_PIA11116.jpg",
     "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia11/pia11116/PIA11116.jpg"),

    ("Mimas", "Mimas_Cassini_Global_Color_PIA18437.tif",
     "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia18/pia18437/PIA18437.tif"),
    ("Mimas", "Mimas_Cassini_Global_Mono_PIA17214.tif",
     "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia17/pia17214/PIA17214.tif"),

    ("Europa", "Europa_Voyager_GalileoSSI_global_mosaic_500m.tif",
     "https://planetarymaps.usgs.gov/mosaic/Europa_Voyager_GalileoSSI_global_mosaic_500m.tif"),
    ("Ganymede", "Ganymede_Voyager_GalileoSSI_Global_ClrMosaic_1435m.tif",
     "https://planetarymaps.usgs.gov/mosaic/Ganymede_Voyager_GalileoSSI_Global_ClrMosaic_1435m.tif"),
    ("Callisto", "Callisto_Voyager_GalileoSSI_global_mosaic_1km.tif",
     "https://planetarymaps.usgs.gov/mosaic/Callisto_Voyager_GalileoSSI_global_mosaic_1km.tif"),
    ("Io", "Io_GalileoSSI-Voyager_Global_Mosaic_ClrMerge_1km.tif",
     "https://planetarymaps.usgs.gov/mosaic/Io_GalileoSSI-Voyager_Global_Mosaic_ClrMerge_1km.tif"),
    ("Phobos", "Phobos_ME_SRC_Mosaic_Global_16ppd.tif",
     "https://planetarymaps.usgs.gov/mosaic/Phobos_ME_SRC_Mosaic_Global_16ppd.tif"),
]


def get_remote_size(url: str) -> int:
    try:
        req = urllib.request.Request(url, method="HEAD", headers=HEADERS)
        with urllib.request.urlopen(req, timeout=20) as resp:
            cl = resp.headers.get("Content-Length")
            return int(cl) if cl and cl.isdigit() else -1
    except Exception:
        return -1


def download_one(root: Path, entry: Tuple[str, str, str]) -> Tuple[str, str, int, str]:
    body, filename, url = entry
    dest_dir = root / body
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest = dest_dir / filename
    part = dest_dir / (filename + ".part")

    expected = get_remote_size(url)
    if dest.is_file():
        existing_sz = dest.stat().st_size
        if (expected > 0 and existing_sz == expected) or (expected < 0 and existing_sz > 100_000):
            return (body, filename, existing_sz, "SKIPPED")

    for attempt in range(1, 5):
        try:
            resume_pos = part.stat().st_size if part.is_file() else 0
            if expected > 0 and resume_pos >= expected:
                part.replace(dest)
                return (body, filename, dest.stat().st_size, "RESUMED_DONE")

            req_headers = dict(HEADERS)
            mode = "wb"
            if resume_pos > 0:
                req_headers["Range"] = f"bytes={resume_pos}-"
                mode = "ab"

            req = urllib.request.Request(url, headers=req_headers)
            with urllib.request.urlopen(req, timeout=60) as resp:
                ctype = (resp.headers.get("Content-Type") or "").lower()
                if "text/html" in ctype:
                    raise IOError(f"Server returned HTML instead of raster data ({ctype})")
                status = getattr(resp, "status", 200)
                if resume_pos > 0 and status != 206:
                    # Server ignored Range header -> restart cleanly
                    resume_pos = 0
                    mode = "wb"
                total_expected = expected
                if total_expected < 0:
                    cl = resp.headers.get("Content-Length")
                    if cl and cl.isdigit():
                        total_expected = resume_pos + int(cl)

                with open(part, mode) as out_f:
                    while True:
                        chunk = resp.read(1024 * 1024)
                        if not chunk:
                            break
                        out_f.write(chunk)

            final_sz = part.stat().st_size
            if total_expected > 0 and final_sz != total_expected:
                raise IOError(f"Incomplete download: got {final_sz}, expected {total_expected}")

            part.replace(dest)
            return (body, filename, final_sz, "OK")
        except Exception as exc:
            if attempt == 4:
                return (body, filename, 0, f"ERROR: {exc}")
            time.sleep(2 * attempt)

    return (body, filename, 0, "ERROR: retries exhausted")


def write_earth_bluemarble_vrt(earth_dir: Path) -> None:
    """Create a georeferenced WGS84 VRT stitching the 8x 21600x21600 NASA Blue Marble tiles."""
    tiles = [
        ("A1", 0, 0), ("B1", 21600, 0), ("C1", 43200, 0), ("D1", 64800, 0),
        ("A2", 0, 21600), ("B2", 21600, 21600), ("C2", 43200, 21600), ("D2", 64800, 21600),
    ]
    if not all((earth_dir / f"world.200407.3x21600x21600.{q}.jpg").is_file() for q, _, _ in tiles):
        return

    bands_xml = []
    for band_idx, interp in [(1, "Red"), (2, "Green"), (3, "Blue")]:
        sources = []
        for q, xoff, yoff in tiles:
            fn = f"world.200407.3x21600x21600.{q}.jpg"
            sources.append(
                f'    <SimpleSource>\n'
                f'      <SourceFilename relativeToVRT="1">{fn}</SourceFilename>\n'
                f'      <SourceBand>{band_idx}</SourceBand>\n'
                f'      <SourceProperties RasterXSize="21600" RasterYSize="21600" DataType="Byte" BlockXSize="21600" BlockYSize="1"/>\n'
                f'      <SrcRect xOff="0" yOff="0" xSize="21600" ySize="21600"/>\n'
                f'      <DstRect xOff="{xoff}" yOff="{yoff}" xSize="21600" ySize="21600"/>\n'
                f'    </SimpleSource>'
            )
        bands_xml.append(
            f'  <VRTRasterBand dataType="Byte" band="{band_idx}">\n'
            f'    <ColorInterp>{interp}</ColorInterp>\n'
            + "\n".join(sources)
            + "\n  </VRTRasterBand>"
        )

    px_deg = 360.0 / 86400.0
    vrt = (
        '<VRTDataset rasterXSize="86400" rasterYSize="43200">\n'
        '  <SRS dataAxisToSRSAxisMapping="2,1">GEOGCS["WGS 84",DATUM["WGS_1984",'
        'SPHEROID["WGS 84",6378137,298.257223563]],PRIMEM["Greenwich",0],'
        'UNIT["degree",0.0174532925199433]]</SRS>\n'
        f'  <GeoTransform>-180.0, {px_deg:.15f}, 0.0, 90.0, 0.0, {-px_deg:.15f}</GeoTransform>\n'
        + "\n".join(bands_xml)
        + "\n</VRTDataset>\n"
    )
    out_vrt = earth_dir / "earth_bluemarble_500m.vrt"
    out_vrt.write_text(vrt, encoding="utf-8")
    print(f"[VRT] Created georeferenced {out_vrt}", flush=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="Download raw NASA/USGS/NOAA planetary datasets")
    parser.add_argument("--root", type=Path, default=RAW_DIR, help="Target root directory")
    parser.add_argument("--workers", type=int, default=6, help="Concurrent downloads (default: 6)")
    parser.add_argument("--bodies", nargs="*", help="Optional subset of body names")
    args = parser.parse_args()

    entries = MANIFEST
    if args.bodies:
        want = {b.lower() for b in args.bodies}
        entries = [e for e in MANIFEST if e[0].lower() in want]

    print(f"Downloading {len(entries)} files into {args.root} ({args.workers} workers)...", flush=True)
    t0 = time.perf_counter()
    ok = 0
    skipped = 0
    failed = 0
    total_bytes = 0

    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = {pool.submit(download_one, args.root, e): e for e in entries}
        for fut in as_completed(futs):
            body, fn, sz, status = fut.result()
            total_bytes += sz
            if status == "OK" or status == "RESUMED_DONE":
                ok += 1
            elif status == "SKIPPED":
                skipped += 1
            else:
                failed += 1
            done = ok + skipped + failed
            print(
                f"  [{done:2d}/{len(entries)}] {status:12s} {sz/1e6:8.1f} MB | {body}/{fn}",
                flush=True,
            )

    write_earth_bluemarble_vrt(args.root / "Earth")

    elapsed = time.perf_counter() - t0
    print(
        f"\n=== DONE in {elapsed/60:.1f} min: {ok} downloaded, {skipped} skipped, {failed} failed | "
        f"Total on disk: {total_bytes/1e9:.2f} GB ===",
        flush=True,
    )
    return 1 if failed > 0 else 0


if __name__ == "__main__":
    raise SystemExit(main())
