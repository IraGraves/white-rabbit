"""Resumable parallel downloader for verified NASA LROC PDS4 & USGS Astropedia
high-resolution Moon Region-of-Interest (ROI) datasets into <DATA_ROOT>/raw/Moon/ROI/<Site>/.

Covers all 6 Apollo landing sites (Apollo 11, 12, 14, 15, 16, 17 — down to 25-50 cm/px
orthophotos and 1.5-2 m/px NAC DTMs) plus iconic lunar landmarks (Tycho Central Peak,
Shackleton / Artemis III South Pole, Aristarchus, Marius Hills Lava Tube Pit, Ina
Irregular Mare Patch, Reiner Gamma Swirl, and Chang'e 4 Far Side).

Features:
- Skips files that already exist with matching Content-Length.
- Atomic `.part` downloads with HTTP Range resume, retries, and HTML/error-page rejection.
- Verifies TIFF/BigTIFF magic headers on every downloaded raster.

Usage:
  python scripts/texture-pipeline/tools/download_moon_rois.py
  python scripts/texture-pipeline/tools/download_moon_rois.py --root E:\\Moon\\ROI --workers 6
  python scripts/texture-pipeline/tools/download_moon_rois.py --sites Apollo11 Apollo17 TychoPeak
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
from paths import raw_body_dir

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) WhiteRabbitMoonROIDownloader/1.0"}

LROC_BASE = "https://pds.lroc.im-ldi.com/data/LRO-L-LROC-5-RDR-V1.0/LROLRC_2001"
USGS_BASE = "https://asc-astropedia.s3.us-west-2.amazonaws.com"

# (site_folder, filename, url, role)
MANIFEST: List[Tuple[str, str, str, str]] = [
    # --- All 6 Apollo Landing Sites ---
    ("Apollo11", "NAC_DTM_APOLLO11.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/APOLLO11/NAC_DTM_APOLLO11.TIF", "DTM 2m"),
    ("Apollo11", "NAC_DTM_APOLLO11_E008N0234.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/APOLLO11/NAC_DTM_APOLLO11_E008N0234.TIF", "Ortho 2m"),
    ("Apollo11", "NAC_DTM_APOLLO11_M150361817_50CM.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/APOLLO11/NAC_DTM_APOLLO11_M150361817_50CM.TIF", "Ortho 50cm"),

    ("Apollo12", "NAC_DTM_APOLLO12.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/APOLLO12/NAC_DTM_APOLLO12.TIF", "DTM 2m"),
    ("Apollo12", "NAC_DTM_APOLLO12_E030S3365.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/APOLLO12/NAC_DTM_APOLLO12_E030S3365.TIF", "Ortho 2m"),
    ("Apollo12", "NAC_DTM_APOLLO12_M120005333_50CM.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/APOLLO12/NAC_DTM_APOLLO12_M120005333_50CM.TIF", "Ortho 50cm"),

    ("Apollo14", "NAC_DTM_APOLLO14.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/APOLLO14/NAC_DTM_APOLLO14.TIF", "DTM 2m"),
    ("Apollo14", "NAC_DTM_APOLLO14_E034S3425.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/APOLLO14/NAC_DTM_APOLLO14_E034S3425.TIF", "Ortho 2m"),
    ("Apollo14", "NAC_DTM_APOLLO14_M150633128_50CM.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/APOLLO14/NAC_DTM_APOLLO14_M150633128_50CM.TIF", "Ortho 50cm"),

    ("Apollo15", "NAC_DTM_APOLLO15.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/APOLLO15/NAC_DTM_APOLLO15.TIF", "DTM 2m"),
    ("Apollo15", "NAC_DTM_APOLLO15_E261N0036.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/APOLLO15/NAC_DTM_APOLLO15_E261N0036.TIF", "Ortho 2m"),
    ("Apollo15", "NAC_DTM_APOLLO15_M111571816_50CM.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/APOLLO15/NAC_DTM_APOLLO15_M111571816_50CM.TIF", "Ortho 50cm"),

    ("Apollo16", "NAC_DTM_APOLLO16.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/APOLLO16/NAC_DTM_APOLLO16.TIF", "DTM 2m Mosaic"),
    ("Apollo16", "NAC_DTM_APOLLO16_E091S0155.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/APOLLO16/NAC_DTM_APOLLO16_E091S0155.TIF", "Ortho 2m Mosaic"),

    ("Apollo17", "NAC_DTM_APOLLO17.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/APOLLO17/NAC_DTM_APOLLO17.TIF", "DTM 2m Mosaic"),
    ("Apollo17", "NAC_DTM_APOLLO17_E203N0308.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/APOLLO17/NAC_DTM_APOLLO17_E203N0308.TIF", "Ortho 2m Mosaic"),
    ("Apollo17", "APOLLO17_DTM_150CM.TIFF",
     f"{USGS_BASE}/Moon/Apollo/Traverse/Apollo17/ancillary/APOLLO17_DTM_150CM.TIFF", "USGS DTM 1.5m"),
    ("Apollo17", "APOLLO17_ORTHOMOSAIC_50CM.TIFF",
     f"{USGS_BASE}/Moon/Apollo/Traverse/Apollo17/ancillary/APOLLO17_ORTHOMOSAIC_50CM.TIFF", "USGS Ortho 50cm"),
    ("Apollo17", "APOLLO17_M168000580RE_25CM.TIFF",
     f"{USGS_BASE}/Moon/Apollo/Traverse/Apollo17/ancillary/APOLLO17_M168000580RE_25CM.TIFF", "USGS NAC 25cm"),

    # --- Iconic Lunar Landmarks & Artemis / Robotic Sites ---
    ("TychoPeak", "NAC_DTM_TYCHOPK.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/TYCHOPK/NAC_DTM_TYCHOPK.TIF", "DTM 2m Mosaic"),
    ("TychoPeak", "NAC_DTM_TYCHOPK_E434S3486.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/TYCHOPK/NAC_DTM_TYCHOPK_E434S3486.TIF", "Ortho 2m Mosaic"),

    ("ShackletonSouthPole", "MOON_LRO_NAC_DEM_89S210E_4mp.tif",
     f"{USGS_BASE}/Moon/LRO/MOON_LRO_NAC_DEM_89S210E_4mp.tif", "USGS NAC DEM 4m"),
    ("ShackletonSouthPole", "LRO_LOLA_DEM_SPolar875_10m.tif",
     f"{USGS_BASE}/Moon/LRO/LOLA/ancillary/LRO_LOLA_DEM_SPolar875_10m.tif", "USGS South Pole LOLA 10m"),
    ("ShackletonSouthPole", "NAC_DTM_SHACKRDGE02.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/SHACKRDGE02/NAC_DTM_SHACKRDGE02.TIF", "Artemis III Ridge DTM 2m"),
    ("ShackletonSouthPole", "NAC_DTM_SHACKRDGE02_P895S2245.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/SHACKRDGE02/NAC_DTM_SHACKRDGE02_P895S2245.TIF", "Artemis III Ridge Ortho 2m"),

    ("Aristarchus", "NAC_DTM_ARISTARCHU2.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/ARISTARCHU2/NAC_DTM_ARISTARCHU2.TIF", "DTM 2m"),
    ("Aristarchus", "NAC_DTM_ARISTARCHU2_E246N3112.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/ARISTARCHU2/NAC_DTM_ARISTARCHU2_E246N3112.TIF", "Ortho 2m"),
    ("Aristarchus", "NAC_DTM_ARISTARCHU2_M120168714_50CM.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/ARISTARCHU2/NAC_DTM_ARISTARCHU2_M120168714_50CM.TIF", "Ortho 50cm"),

    ("MariusHillsPit", "NAC_DTM_MARIUSPIT01.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/MARIUSPIT01/NAC_DTM_MARIUSPIT01.TIF", "Lava Tube Skylight DTM 2m"),
    ("MariusHillsPit", "NAC_DTM_MARIUSPIT01_E142N3032.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/MARIUSPIT01/NAC_DTM_MARIUSPIT01_E142N3032.TIF", "Lava Tube Skylight Ortho 2m"),

    ("InaCaldera", "NAC_DTM_INACALDERA.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/INACALDERA/NAC_DTM_INACALDERA.TIF", "Irregular Mare Patch DTM 2m"),
    ("InaCaldera", "NAC_DTM_INACALDERA_E187N0051.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/INACALDERA/NAC_DTM_INACALDERA_E187N0051.TIF", "Irregular Mare Patch Ortho 2m"),

    ("ReinerGamma", "NAC_DTM_REINER_2M.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/REINER_2M/NAC_DTM_REINER_2M.TIF", "Magnetic Swirl DTM 2m"),
    ("ReinerGamma", "NAC_DTM_REINER_2M_E073N3014.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/REINER_2M/NAC_DTM_REINER_2M_E073N3014.TIF", "Magnetic Swirl Ortho 2m"),

    ("Change4", "NAC_DTM_CHANGE4.TIF",
     f"{LROC_BASE}/DATA/SDP/NAC_DTM/CHANGE4/NAC_DTM_CHANGE4.TIF", "Far Side Von Karman DTM 2m"),
    ("Change4", "NAC_DTM_CHANGE4_E458S1775.TIF",
     f"{LROC_BASE}/EXTRAS/BROWSE/NAC_DTM/CHANGE4/NAC_DTM_CHANGE4_E458S1775.TIF", "Far Side Von Karman Ortho 2m"),
]


def is_valid_tiff(path: Path) -> bool:
    try:
        with open(path, "rb") as f:
            hdr = f.read(4)
        return hdr in (b"II*\x00", b"MM\x00*", b"II+\x00", b"MM\x00+")
    except OSError:
        return False


def get_remote_size(url: str) -> int | None:
    try:
        req = urllib.request.Request(url, method="HEAD", headers=HEADERS)
        with urllib.request.urlopen(req, timeout=20) as resp:
            cl = resp.headers.get("Content-Length")
            return int(cl) if cl and cl.isdigit() else None
    except Exception:
        return None


def download_one(
    root: Path, site: str, filename: str, url: str, role: str, max_retries: int = 4
) -> Dict:
    out_dir = root / site
    out_dir.mkdir(parents=True, exist_ok=True)
    dest = out_dir / filename
    part = out_dir / (filename + ".part")

    expected_size = get_remote_size(url)

    if dest.exists() and is_valid_tiff(dest):
        cur_size = dest.stat().st_size
        if expected_size is None or cur_size == expected_size:
            return {
                "site": site,
                "file": filename,
                "role": role,
                "status": "SKIPPED",
                "bytes": cur_size,
                "sec": 0.0,
            }

    t0 = time.time()
    last_err = None

    for attempt in range(1, max_retries + 1):
        try:
            resume_pos = part.stat().st_size if part.exists() else 0
            if expected_size is not None and resume_pos > expected_size:
                resume_pos = 0
                part.unlink(missing_ok=True)

            req_headers = dict(HEADERS)
            if resume_pos > 0:
                req_headers["Range"] = f"bytes={resume_pos}-"

            req = urllib.request.Request(url, headers=req_headers)
            with urllib.request.urlopen(req, timeout=60) as resp:
                ctype = (resp.headers.get("Content-Type") or "").lower()
                if "text/html" in ctype:
                    raise RuntimeError(f"Unexpected HTML response ({ctype}) from {resp.geturl()}")

                status_code = getattr(resp, "status", 200)
                mode = "ab" if (resume_pos > 0 and status_code == 206) else "wb"
                if mode == "wb":
                    resume_pos = 0

                with open(part, mode) as f:
                    while True:
                        chunk = resp.read(1024 * 1024)
                        if not chunk:
                            break
                        f.write(chunk)

            final_size = part.stat().st_size
            if expected_size is not None and final_size != expected_size:
                raise RuntimeError(f"Size mismatch: got {final_size}, expected {expected_size}")
            if not is_valid_tiff(part):
                part.unlink(missing_ok=True)
                raise RuntimeError("Invalid TIFF/BigTIFF magic header")

            os.replace(part, dest)
            dt = time.time() - t0
            return {
                "site": site,
                "file": filename,
                "role": role,
                "status": "OK",
                "bytes": final_size,
                "sec": dt,
            }
        except Exception as exc:
            last_err = str(exc)
            if attempt < max_retries:
                time.sleep(2 * attempt)

    return {
        "site": site,
        "file": filename,
        "role": role,
        "status": f"FAIL: {last_err}",
        "bytes": 0,
        "sec": time.time() - t0,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Download verified high-res Moon ROI GeoTIFFs.")
    parser.add_argument("--root", type=Path, default=raw_body_dir("Moon") / "ROI", help="Output root directory")
    parser.add_argument("--workers", type=int, default=6, help="Parallel download workers")
    parser.add_argument("--sites", nargs="*", help="Optional subset of site folders to download")
    args = parser.parse_args()

    items = MANIFEST
    if args.sites:
        wanted = {s.lower() for s in args.sites}
        items = [m for m in MANIFEST if m[0].lower() in wanted]

    if not items:
        print("No matching sites in manifest.")
        return 1

    print(f"Downloading {len(items)} Moon ROI GeoTIFFs into {args.root} ({args.workers} workers)...", flush=True)
    t_all = time.time()
    results: List[Dict] = []

    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = {
            pool.submit(download_one, args.root, site, fname, url, role): (site, fname)
            for site, fname, url, role in items
        }
        for fut in as_completed(futs):
            res = fut.result()
            results.append(res)
            mb = res["bytes"] / (1024 * 1024)
            speed = (mb / res["sec"]) if res["sec"] > 0.1 and res["status"] == "OK" else 0.0
            extra = f" ({speed:.1f} MB/s)" if speed > 0 else ""
            print(f"[{res['status']:7s}] {res['site']:20s} | {res['file']:44s} | {mb:7.1f} MB | {res['role']}{extra}", flush=True)

    failed = [r for r in results if not r["status"].startswith(("OK", "SKIPPED"))]
    total_gb = sum(r["bytes"] for r in results) / (1024 ** 3)
    elapsed = time.time() - t_all
    print(f"\nDone in {elapsed:.1f}s | Total verified on disk: {total_gb:.2f} GiB | Failed: {len(failed)}", flush=True)
    if failed:
        for r in failed:
            print(f"  FAILED: {r['site']}/{r['file']} -> {r['status']}", flush=True)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
