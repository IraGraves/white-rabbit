#!/usr/bin/env python3
"""
build_deep_gaia_stars.py
Downloads genuine 3D Gaia DR3 stars (G = 10.40 .. 12.68, parallax > 0.04 mas)
via the official ESA Gaia Archive TAP /async API, deduplicates 100% by Gaia source_id
against the existing AT-HYG v4.0 catalog, converts (G, BP-RP) -> (Johnson V, B-V)
calibrated seamlessly to AT-HYG, and packs 4 progressive WRST-v2 binary chunks
(stars_data_5..8.bin, 16 bytes/star, strictly sorted by magnitude) for Cloudflare R2.
"""

import argparse
import concurrent.futures
import csv
import gzip
import json
import math
import os
import struct
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np

# Paths
ATHYG_GZ = Path(r"E:\Stars\athyg_40_reduced_m11.csv.gz")
WORK_DIR = Path(r"E:\WhiteRabbit\data\stars")
SLICE_DIR = WORK_DIR / "gaia_slices"
CHUNK_OUT_DIR = WORK_DIR / "chunks"
REPO_MANIFEST = Path(r"E:\WhiteRabbit\repo\public\assets\stars_manifest.json")

TAP_ASYNC_URL = "https://gea.esac.esa.int/tap-server/tap/async"
USER_AGENT = "WhiteRabbit-SolarSystem/1.0 (https://whiterabbit.vision)"

# WRST-v2 binary constants (exact match to src/core/starPhysics.ts)
WRST_MAGIC = 0x54535257  # 'WRST'
WRST_VERSION = 2
WRST_STRIDE_BASE = 16
CI_UNKNOWN = -32768

# 12 magnitude slices covering G in [10.40, 12.68) with parallax > 0.04 mas (<= 25,000 pc)
# Each slice has ~250k - 650k rows, safely below ESA's 3,000,000 anonymous async limit.
GAIA_SLICES = [
    (10.40, 10.80),
    (10.80, 11.10),
    (11.10, 11.35),
    (11.35, 11.55),
    (11.55, 11.75),
    (11.75, 11.90),
    (11.90, 12.05),
    (12.05, 12.20),
    (12.20, 12.33),
    (12.33, 12.45),
    (12.45, 12.57),
    (12.57, 12.68),
]

# Output R2 chunk magnitude bands (Johnson V, strictly above AT-HYG's 11.0 boundary)
DEEP_CHUNKS = [
    {"id": 5, "minV": 11.00, "maxV": 11.60, "trigger": 11.00, "desc": "Deep Gaia DR3 (11.0 - 11.6 mag)"},
    {"id": 6, "minV": 11.60, "maxV": 12.10, "trigger": 11.60, "desc": "Deep Gaia DR3 (11.6 - 12.1 mag)"},
    {"id": 7, "minV": 12.10, "maxV": 12.50, "trigger": 12.10, "desc": "Deep Gaia DR3 (12.1 - 12.5 mag)"},
    {"id": 8, "minV": 12.50, "maxV": 12.80, "trigger": 12.50, "desc": "Deep Gaia DR3 (12.5 - 12.8 mag)"},
]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def download_gaia_slice(lo: float, hi: float, dr4: bool = False) -> Path:
    slice_dir = WORK_DIR / ("dr4_chunks_slices" if dr4 else "gaia_slices")
    slice_dir.mkdir(parents=True, exist_ok=True)
    prefix = "gaia_dr4_g" if dr4 else "gaia_g"
    out_path = slice_dir / f"{prefix}_{lo:.2f}_{hi:.2f}.csv.gz"
    if out_path.exists() and out_path.stat().st_size > 100_000:
        print(f"[CACHE] {out_path.name} ({out_path.stat().st_size / 1e6:.2f} MB)", flush=True)
        return out_path

    table = "gaiadr4.gaia_source" if dr4 else "gaiadr3.gaia_source"
    query = (
        "SELECT source_id, ra, dec, parallax, phot_g_mean_mag, bp_rp "
        f"FROM {table} "
        f"WHERE phot_g_mean_mag >= {lo:.2f} AND phot_g_mean_mag < {hi:.2f} "
        "AND parallax > 0.04"
    )
    params = urllib.parse.urlencode(
        {
            "REQUEST": "doQuery",
            "LANG": "ADQL",
            "FORMAT": "csv",
            "MAXREC": "3000000",
            "PHASE": "RUN",
            "QUERY": query,
        }
    ).encode("utf-8")

    opener = urllib.request.build_opener(NoRedirect)

    for attempt in range(1, 5):
        t0 = time.time()
        try:
            req = urllib.request.Request(
                TAP_ASYNC_URL, data=params, headers={"User-Agent": USER_AGENT}
            )
            try:
                resp = opener.open(req, timeout=45)
                job_url = resp.geturl()
            except urllib.error.HTTPError as e:
                if e.code in (301, 302, 303) and "Location" in e.headers:
                    job_url = e.headers["Location"]
                else:
                    raise

            # Poll phase until completion
            phase = "PENDING"
            while True:
                with urllib.request.urlopen(job_url + "/phase", timeout=30) as pr:
                    phase = pr.read().decode("utf-8").strip()
                if phase in ("COMPLETED", "ERROR", "ABORTED"):
                    break
                time.sleep(3.0)

            if phase != "COMPLETED":
                raise RuntimeError(f"Gaia TAP job ended with phase={phase}")

            # Stream CSV directly into gzip on disk (low RAM)
            tmp_path = out_path.with_suffix(".tmp.gz")
            row_count = 0
            res_req = urllib.request.Request(
                job_url + "/results/result", headers={"User-Agent": USER_AGENT}
            )
            with urllib.request.urlopen(res_req, timeout=300) as rr, gzip.open(
                tmp_path, "wb", compresslevel=5
            ) as gz:
                while True:
                    chunk = rr.read(262144)
                    if not chunk:
                        break
                    row_count += chunk.count(b"\n")
                    gz.write(chunk)

            # Best-effort delete remote job to be polite to ESA servers
            try:
                del_req = urllib.request.Request(
                    job_url, method="DELETE", headers={"User-Agent": USER_AGENT}
                )
                urllib.request.urlopen(del_req, timeout=10).close()
            except Exception:
                pass

            os.replace(tmp_path, out_path)
            dt = time.time() - t0
            print(
                f"[OK] {out_path.name}: ~{max(0, row_count - 1):,} rows in {dt:.1f}s "
                f"({out_path.stat().st_size / 1e6:.2f} MB gz)",
                flush=True,
            )
            return out_path
        except Exception as exc:
            print(
                f"[WARN] Slice [{lo:.2f}, {hi:.2f}) attempt {attempt}/4 failed: {exc}",
                flush=True,
            )
            time.sleep(5 * attempt)

    raise RuntimeError(f"Failed to download Gaia slice [{lo:.2f}, {hi:.2f}) after 4 attempts")


def load_existing_athyg_ids_and_ci() -> tuple[set[int], dict[int, float]]:
    """
    Loads all existing Gaia source_ids (and their AT-HYG B-V color index `ci`)
    from E:\\Stars\\athyg_40_reduced_m11.csv.gz for 100% exact deduplication and
    empirical BP-RP -> B-V color calibration.
    """
    t0 = time.time()
    existing_ids: set[int] = set()
    id_to_ci: dict[int, float] = {}
    if not ATHYG_GZ.exists():
        raise FileNotFoundError(f"AT-HYG file not found: {ATHYG_GZ}")

    with gzip.open(ATHYG_GZ, "rt", encoding="utf-8") as f:
        reader = csv.reader(f)
        headers = next(reader)
        gaia_idx = headers.index("gaia")
        ci_idx = headers.index("ci")
        for row in reader:
            gid_str = row[gaia_idx].strip()
            if not gid_str:
                continue
            try:
                gid = int(gid_str)
            except ValueError:
                continue
            existing_ids.add(gid)
            ci_str = row[ci_idx].strip()
            if ci_str:
                try:
                    id_to_ci[gid] = float(ci_str)
                except ValueError:
                    pass

    print(
        f"Loaded {len(existing_ids):,} existing AT-HYG Gaia IDs "
        f"({len(id_to_ci):,} with B-V ci) in {time.time() - t0:.1f}s",
        flush=True,
    )
    return existing_ids, id_to_ci


def fit_bprp_to_bv(slice_paths: list[Path], id_to_ci: dict[int, float]) -> np.ndarray:
    """
    Fits an exact cubic polynomial BP-RP -> Johnson B-V against overlapping
    AT-HYG stars so color temperatures match Chunks 0..4 seamlessly.
    """
    xs = []
    ys = []
    for p in slice_paths[:3]:  # Brightest slices have massive overlap with AT-HYG
        with gzip.open(p, "rt", encoding="utf-8") as f:
            reader = csv.reader(f)
            next(reader, None)
            for row in reader:
                if len(row) < 6 or not row[5]:
                    continue
                gid = int(row[0])
                ci = id_to_ci.get(gid)
                if ci is None or not (-0.4 <= ci <= 2.5):
                    continue
                bprp = float(row[5])
                if -0.5 <= bprp <= 4.0:
                    xs.append(bprp)
                    ys.append(ci)
                if len(xs) >= 80000:
                    break
        if len(xs) >= 80000:
            break

    if len(xs) >= 500:
        x_arr = np.asarray(xs, dtype=np.float64)
        y_arr = np.asarray(ys, dtype=np.float64)
        coeffs = np.polyfit(x_arr, y_arr, 3)
        pred = np.polyval(coeffs, x_arr)
        rms = float(np.sqrt(np.mean((pred - y_arr) ** 2)))
        print(
            f"Calibrated BP-RP -> B-V cubic on {len(xs):,} overlapping AT-HYG stars "
            f"(RMS={rms:.4f} mag): coeffs={coeffs.round(5).tolist()}",
            flush=True,
        )
        return coeffs

    # Fallback analytical Gaia DR3 polynomial if overlap is somehow small
    fallback = np.array([0.0082, -0.0562, 0.8090, -0.0480], dtype=np.float64)
    print("Using fallback BP-RP -> B-V cubic:", fallback.tolist(), flush=True)
    return fallback


def write_wrst_v2_chunk(
    out_path: Path,
    xs: np.ndarray,
    ys: np.ndarray,
    zs: np.ndarray,
    mags: np.ndarray,
    cis: np.ndarray,
) -> dict:
    """
    Sorts stars strictly ascending by Johnson V magnitude and writes a WRST-v2
    binary chunk (16-byte header + 16 bytes/star).
    """
    order = np.argsort(mags, kind="mergesort")
    xs = xs[order]
    ys = ys[order]
    zs = zs[order]
    mags = mags[order]
    cis = cis[order]

    count = len(mags)
    rec_dtype = np.dtype(
        [
            ("x", "<f4"),
            ("y", "<f4"),
            ("z", "<f4"),
            ("mag", "<i2"),
            ("ci", "<i2"),
        ]
    )
    arr = np.empty(count, dtype=rec_dtype)
    arr["x"] = xs.astype(np.float32)
    arr["y"] = ys.astype(np.float32)
    arr["z"] = zs.astype(np.float32)
    arr["mag"] = np.clip(np.rint(mags * 1000.0), -32767, 32767).astype(np.int16)

    ci_valid = np.isfinite(cis)
    ci_i16 = np.full(count, CI_UNKNOWN, dtype=np.int16)
    ci_i16[ci_valid] = np.clip(np.rint(cis[ci_valid] * 1000.0), -32767, 32767).astype(np.int16)
    arr["ci"] = ci_i16

    header = struct.pack("<IHHII", WRST_MAGIC, WRST_VERSION, WRST_STRIDE_BASE, count, 0)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "wb") as f:
        f.write(header)
        arr.tofile(f)

    size_bytes = out_path.stat().st_size
    return {
        "count": int(count),
        "minMag": round(float(mags[0]), 3) if count > 0 else 0.0,
        "maxMag": round(float(mags[-1]), 3) if count > 0 else 0.0,
        "binBytes": int(size_bytes),
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dr4", action="store_true", help="Build from ESA Gaia DR4 into E:\\WhiteRabbit\\data\\stars\\dr4_chunks")
    args = parser.parse_args()
    use_dr4 = bool(args.dr4)
    rel_label = "Gaia DR4" if use_dr4 else "Gaia DR3"
    out_dir = WORK_DIR / ("dr4_chunks" if use_dr4 else "chunks")

    t_start = time.time()
    WORK_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Load existing AT-HYG Gaia IDs for exact deduplication
    existing_ids, id_to_ci = load_existing_athyg_ids_and_ci()

    # 2. Download all 12 Gaia slices with 3 polite concurrent workers
    print(f"\nDownloading {len(GAIA_SLICES)} ESA {rel_label} slices (3 concurrent jobs)...", flush=True)
    slice_paths: list[Path] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        futs = {pool.submit(download_gaia_slice, lo, hi, use_dr4): (lo, hi) for lo, hi in GAIA_SLICES}
        for fut in concurrent.futures.as_completed(futs):
            slice_paths.append(fut.result())
    slice_paths.sort()

    # 3. Calibrate BP-RP -> Johnson B-V empirically against AT-HYG
    bv_coeffs = fit_bprp_to_bv(slice_paths, id_to_ci)
    c3, c2, c1, c0 = [float(v) for v in bv_coeffs]

    # 4. Parse all slices, deduplicate, transform photometry & 3D coordinates, bucket into chunks 5..8
    print("\nProcessing, deduplicating, and bucketing Gaia DR3 stars into chunks 5..8...", flush=True)
    buckets = {
        c["id"]: {"x": [], "y": [], "z": [], "mag": [], "ci": []}
        for c in DEEP_CHUNKS
    }

    seen_new_ids: set[int] = set()
    total_raw = 0
    skipped_dup = 0
    skipped_range = 0
    skipped_bad = 0
    kept_total = 0
    beyond_1000pc = 0

    deg2rad = math.pi / 180.0
    cos = math.cos
    sin = math.sin

    for p in slice_paths:
        t_s = time.time()
        s_kept = 0
        with gzip.open(p, "rt", encoding="utf-8") as f:
            reader = csv.reader(f)
            next(reader, None)  # skip header
            for row in reader:
                if len(row) < 6:
                    skipped_bad += 1
                    continue
                total_raw += 1
                try:
                    gid = int(row[0])
                except ValueError:
                    skipped_bad += 1
                    continue

                if gid in existing_ids or gid in seen_new_ids:
                    skipped_dup += 1
                    continue

                try:
                    ra_deg = float(row[1])
                    dec_deg = float(row[2])
                    plx = float(row[3])
                    g_mag = float(row[4])
                except ValueError:
                    skipped_bad += 1
                    continue

                if plx <= 0.04:
                    skipped_bad += 1
                    continue

                bprp_str = row[5]
                if bprp_str:
                    try:
                        bprp = float(bprp_str)
                        x_c = max(-0.5, min(4.5, bprp))
                        # Official ESA Gaia DR3 G - V transformation (Riello et al. 2021)
                        g_minus_v = -0.02704 + 0.01424 * x_c - 0.2156 * x_c * x_c + 0.01426 * x_c * x_c * x_c
                        v_mag = g_mag - g_minus_v
                        ci = ((c3 * x_c + c2) * x_c + c1) * x_c + c0
                        ci = max(-0.45, min(2.60, ci))
                    except ValueError:
                        v_mag = g_mag + 0.14
                        ci = float("nan")
                else:
                    v_mag = g_mag + 0.14
                    ci = float("nan")

                # Find target chunk (11.00 < V <= 12.80)
                target_id = -1
                for cfg in DEEP_CHUNKS:
                    if cfg["minV"] < v_mag <= cfg["maxV"]:
                        target_id = cfg["id"]
                        break
                if target_id == -1:
                    skipped_range += 1
                    continue

                dist_pc = 1000.0 / plx
                if dist_pc > 25000.0 or dist_pc < 0.5:
                    skipped_bad += 1
                    continue

                ra_r = ra_deg * deg2rad
                dec_r = dec_deg * deg2rad
                cos_dec = cos(dec_r)
                x_pc = dist_pc * cos_dec * cos(ra_r)
                y_pc = dist_pc * cos_dec * sin(ra_r)
                z_pc = dist_pc * sin(dec_r)

                seen_new_ids.add(gid)
                b = buckets[target_id]
                b["x"].append(x_pc)
                b["y"].append(y_pc)
                b["z"].append(z_pc)
                b["mag"].append(v_mag)
                b["ci"].append(ci)
                kept_total += 1
                s_kept += 1
                if dist_pc > 1000.0:
                    beyond_1000pc += 1

        print(f"  Parsed {p.name}: +{s_kept:,} new stars ({time.time() - t_s:.1f}s)", flush=True)

    print(
        f"\nSummary: raw={total_raw:,} | kept={kept_total:,} | dup_skipped={skipped_dup:,} | "
        f"out_of_V_range={skipped_range:,} | bad={skipped_bad:,} | >1000pc={beyond_1000pc:,}",
        flush=True,
    )

    # 5. Write WRST-v2 binary chunks
    deep_manifest_chunks = []
    for cfg in DEEP_CHUNKS:
        cid = cfg["id"]
        b = buckets[cid]
        out_file = out_dir / f"stars_data_{cid}.bin"
        meta = write_wrst_v2_chunk(
            out_file,
            np.asarray(b["x"], dtype=np.float32),
            np.asarray(b["y"], dtype=np.float32),
            np.asarray(b["z"], dtype=np.float32),
            np.asarray(b["mag"], dtype=np.float32),
            np.asarray(b["ci"], dtype=np.float32),
        )
        entry = {
            "id": cid,
            "file": f"stars_data_{cid}.bin",
            "remote": True,
            "minMagTrigger": cfg["trigger"],
            **meta,
        }
        deep_manifest_chunks.append(entry)
        print(
            f"[WRITTEN] {out_file.name}: {entry['count']:,} stars "
            f"(V={entry['minMag']}..{entry['maxMag']}, {entry['binBytes'] / 1e6:.2f} MB)",
            flush=True,
        )

    # 6. Update repo/public/assets/stars_manifest.json with deep Gaia R2 chunks
    if REPO_MANIFEST.exists():
        manifest = json.loads(REPO_MANIFEST.read_text(encoding="utf-8"))
    else:
        manifest = {"version": 2, "format": "WRST-v2", "chunks": []}

    base_chunks = [c for c in manifest.get("chunks", []) if c["id"] < 5]
    base_total = sum(c["count"] for c in base_chunks)
    all_chunks = base_chunks + deep_manifest_chunks
    grand_total = base_total + kept_total

    sources = [s for s in manifest.get("sources", []) if "Deep Extension" not in s]
    gaia_deep_src = f"ESA {rel_label} Deep Extension (Mag 11.0 - 12.8 via Cloudflare R2)"
    sources.append(gaia_deep_src)

    manifest["catalogVersion"] = rel_label
    if use_dr4:
        manifest["deepRemotePrefix"] = "stars/dr4/chunks"
    manifest["sources"] = sources
    manifest["baseStars"] = base_total
    manifest["deepGaiaStars"] = kept_total
    manifest["totalStars"] = grand_total
    manifest["chunks"] = all_chunks

    REPO_MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    (WORK_DIR / "deep_gaia_manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
    )
    print(
        f"\nALL DONE in {time.time() - t_start:.1f}s! "
        f"Base AT-HYG: {base_total:,} + Deep Gaia DR3: {kept_total:,} = {grand_total:,} total 3D stars!",
        flush=True,
    )


if __name__ == "__main__":
    main()
