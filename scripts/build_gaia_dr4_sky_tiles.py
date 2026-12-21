#!/usr/bin/env python3
"""
build_gaia_dr4_sky_tiles.py
Builds pre-packed S2 Sky Tiles (`WRST-SKY-v1`, 12 bytes/star: ra f32, dec f32,
mag*1000 i16, ci*1000 i16, sorted ascending by Johnson V magnitude) from live
ESA Gaia DR4 (`gaiadr4.gaia_source`) in **Deep** mode (V = 12.60 .. 15.20, ~45M stars)
or **Compact** mode (`--compact`, V = 12.60 .. 14.50).

Strategy for maximum speed, low RAM, and 100% resumability:
- Downloads fine magnitude slices via 4 concurrent ESA TAP /async jobs into
  `E:\WhiteRabbit\data\stars\dr4_sky_slices\` (each slice < 2.6M rows, safely under ESA's 3M limit).
- Streams each slice directly into 96 S2 Level-2 tile staging buffers (`face 0..5`, `4x4` per face).
- Adaptively splits any dense Galactic-Plane Level-2 tile (> 500k stars) into 4 Level-3
  sub-tiles so every individual R2 tile is crisp (~1.5 - 6 MB) and streams in < 50 ms!
- Writes `sky_index.json` + `.bin` tiles into `E:\WhiteRabbit\data\stars\dr4_sky\`.
"""

import argparse
import concurrent.futures
import gzip
import json
import math
import os
import struct
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np

TAP_ASYNC_URL = "https://gea.esac.esa.int/tap-server/tap/async"
USER_AGENT = "WhiteRabbit-SolarSystem/1.4 (https://whiterabbit.vision)"

WORK_DIR = Path(r"E:\WhiteRabbit\data\stars")
SLICE_DIR = WORK_DIR / "dr4_sky_slices"
STAGE_DIR = WORK_DIR / "dr4_sky_stage"
OUT_DIR = WORK_DIR / "dr4_sky"

WSKY_MAGIC = 0x594B5357  # 'WSKY'
WSKY_VERSION = 1
WSKY_STRIDE = 12
CI_UNKNOWN = -32768
DEG2RAD = math.pi / 180.0
RAD2DEG = 180.0 / math.pi

# Fine magnitude slices from G = 12.40 to 15.20 (each safely < 2.5M rows on ESA Gaia DR4!)
# Cumulative Gaia DR4 stars: ~6M at G=13, ~16M at G=14, ~38M at G=15, ~47M at G=15.2
DEEP_SLICES = [
    (12.40, 12.65),
    (12.65, 12.90),
    (12.90, 13.10),
    (13.10, 13.30),
    (13.30, 13.48),
    (13.48, 13.65),
    (13.65, 13.80),
    (13.80, 13.94),
    (13.94, 14.07),
    (14.07, 14.19),
    (14.19, 14.30),
    (14.30, 14.40),
    (14.40, 14.50),
    (14.50, 14.59),
    (14.59, 14.68),
    (14.68, 14.76),
    (14.76, 14.84),
    (14.84, 14.91),
    (14.91, 14.98),
    (14.98, 15.05),
    (15.05, 15.12),
    (15.12, 15.20),
]

COMPACT_MAX_G = 14.50

REC_DTYPE = np.dtype([("ra", "<f4"), ("dec", "<f4"), ("mag", "<i2"), ("ci", "<i2")])


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def download_slice(lo: float, hi: float) -> Path:
    SLICE_DIR.mkdir(parents=True, exist_ok=True)
    out_path = SLICE_DIR / f"dr4_g_{lo:.2f}_{hi:.2f}.csv.gz"
    if out_path.exists() and out_path.stat().st_size > 100_000:
        print(f"[CACHE] {out_path.name} ({out_path.stat().st_size / 1e6:.1f} MB)", flush=True)
        return out_path

    query = (
        "SELECT ra, dec, phot_g_mean_mag, bp_rp "
        "FROM gaiadr4.gaia_source "
        f"WHERE phot_g_mean_mag >= {lo:.2f} AND phot_g_mean_mag < {hi:.2f}"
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

    for attempt in range(1, 6):
        t0 = time.time()
        try:
            req = urllib.request.Request(TAP_ASYNC_URL, data=params, headers={"User-Agent": USER_AGENT})
            try:
                resp = opener.open(req, timeout=45)
                job_url = resp.geturl()
            except urllib.error.HTTPError as e:
                if e.code in (301, 302, 303) and "Location" in e.headers:
                    job_url = e.headers["Location"]
                else:
                    raise

            while True:
                with urllib.request.urlopen(job_url + "/phase", timeout=30) as pr:
                    phase = pr.read().decode("utf-8").strip()
                if phase in ("COMPLETED", "ERROR", "ABORTED"):
                    break
                time.sleep(3.0)

            if phase != "COMPLETED":
                raise RuntimeError(f"TAP slice [{lo:.2f},{hi:.2f}) ended with phase={phase}")

            tmp = out_path.with_suffix(".tmp.gz")
            rows = 0
            with urllib.request.urlopen(
                urllib.request.Request(job_url + "/results/result", headers={"User-Agent": USER_AGENT}),
                timeout=600,
            ) as rr, gzip.open(tmp, "wb", compresslevel=4) as gz:
                while True:
                    chunk = rr.read(524288)
                    if not chunk:
                        break
                    rows += chunk.count(b"\n")
                    gz.write(chunk)

            try:
                urllib.request.urlopen(
                    urllib.request.Request(job_url, method="DELETE", headers={"User-Agent": USER_AGENT}),
                    timeout=10,
                ).close()
            except Exception:
                pass

            os.replace(tmp, out_path)
            dt = time.time() - t0
            print(
                f"[OK] {out_path.name}: ~{max(0, rows - 1):,} rows in {dt:.1f}s "
                f"({out_path.stat().st_size / 1e6:.1f} MB gz)",
                flush=True,
            )
            return out_path
        except Exception as exc:
            print(f"[WARN] Slice [{lo:.2f},{hi:.2f}) attempt {attempt}/5 failed: {exc}", flush=True)
            time.sleep(6 * attempt)

    raise RuntimeError(f"Failed slice [{lo:.2f},{hi:.2f}) after 5 attempts")


def s2_radec_to_cell_vec(ra_deg: np.ndarray, dec_deg: np.ndarray, level: int) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Vectorized exact Google S2 quadratic projection matching Worker & TypeScript 1:1."""
    ra = ra_deg * DEG2RAD
    dec = dec_deg * DEG2RAD
    cos_d = np.cos(dec)
    x = cos_d * np.cos(ra)
    y = cos_d * np.sin(ra)
    z = np.sin(dec)
    ax, ay, az = np.abs(x), np.abs(y), np.abs(z)

    face = np.empty(len(x), dtype=np.uint8)
    u = np.empty(len(x), dtype=np.float64)
    v = np.empty(len(x), dtype=np.float64)

    mx = (ax >= ay) & (ax >= az)
    my = (~mx) & (ay >= az)
    mz = (~mx) & (~my)

    m0 = mx & (x >= 0)
    m3 = mx & (x < 0)
    m1 = my & (y >= 0)
    m4 = my & (y < 0)
    m2 = mz & (z >= 0)
    m5 = mz & (z < 0)

    face[m0] = 0; u[m0] = y[m0] / x[m0]; v[m0] = z[m0] / x[m0]
    face[m3] = 3; u[m3] = z[m3] / x[m3]; v[m3] = y[m3] / x[m3]
    face[m1] = 1; u[m1] = -x[m1] / y[m1]; v[m1] = z[m1] / y[m1]
    face[m4] = 4; u[m4] = z[m4] / y[m4]; v[m4] = -x[m4] / y[m4]
    face[m2] = 2; u[m2] = -x[m2] / z[m2]; v[m2] = -y[m2] / z[m2]
    face[m5] = 5; u[m5] = -y[m5] / z[m5]; v[m5] = -x[m5] / z[m5]

    s = np.where(u >= 0.0, 0.5 * np.sqrt(np.maximum(0.0, 1.0 + 3.0 * u)), 1.0 - 0.5 * np.sqrt(np.maximum(0.0, 1.0 - 3.0 * u)))
    t = np.where(v >= 0.0, 0.5 * np.sqrt(np.maximum(0.0, 1.0 + 3.0 * v)), 1.0 - 0.5 * np.sqrt(np.maximum(0.0, 1.0 - 3.0 * v)))
    n = 1 << level
    ix = np.clip(np.floor(s * n).astype(np.int32), 0, n - 1)
    iy = np.clip(np.floor(t * n).astype(np.int32), 0, n - 1)
    return face, ix, iy


def write_wsky_file(out_path: Path, recs: np.ndarray) -> dict:
    order = np.argsort(recs["mag"], kind="mergesort")
    sorted_recs = recs[order]
    count = len(sorted_recs)
    header = struct.pack("<IHHII", WSKY_MAGIC, WSKY_VERSION, WSKY_STRIDE, count, 0)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "wb") as f:
        f.write(header)
        sorted_recs.tofile(f)
    return {
        "count": int(count),
        "bytes": int(out_path.stat().st_size),
        "minMag": round(float(sorted_recs["mag"][0]) * 0.001, 2) if count > 0 else 0.0,
        "maxMag": round(float(sorted_recs["mag"][-1]) * 0.001, 2) if count > 0 else 0.0,
    }


def parse_slice_to_recs(path: Path, min_v: float, max_v: float) -> np.ndarray:
    """Fast chunked NumPy parser for Gaia CSV.gz -> packed REC_DTYPE."""
    ra_list, dec_list, g_list, bprp_list = [], [], [], []
    with gzip.open(path, "rt", encoding="utf-8") as f:
        header = f.readline()
        if not header:
            return np.empty(0, dtype=REC_DTYPE)
        for line in f:
            parts = line.rstrip("\n").split(",")
            if len(parts) < 3:
                continue
            try:
                ra = float(parts[0])
                dec = float(parts[1])
                g = float(parts[2])
                bprp = float(parts[3]) if len(parts) >= 4 and parts[3] else float("nan")
            except ValueError:
                continue
            ra_list.append(ra)
            dec_list.append(dec)
            g_list.append(g)
            bprp_list.append(bprp)

    if not ra_list:
        return np.empty(0, dtype=REC_DTYPE)

    ra_arr = np.asarray(ra_list, dtype=np.float32)
    dec_arr = np.asarray(dec_list, dtype=np.float32)
    g_arr = np.asarray(g_list, dtype=np.float32)
    bprp_arr = np.asarray(bprp_list, dtype=np.float32)

    valid = np.isfinite(bprp_arr)
    v_mag = g_arr + 0.14
    bv = np.full(len(g_arr), np.nan, dtype=np.float32)
    if np.any(valid):
        x = np.clip(bprp_arr[valid], -0.5, 4.5)
        g_minus_v = -0.02704 + 0.01424 * x - 0.2156 * x * x + 0.01426 * x * x * x
        v_mag[valid] = g_arr[valid] - g_minus_v
        bv[valid] = np.clip(((0.0082 * x - 0.0562) * x + 0.809) * x - 0.048, -0.45, 2.60)

    keep = (v_mag > min_v) & (v_mag <= max_v)
    if not np.any(keep):
        return np.empty(0, dtype=REC_DTYPE)

    ra_k = ra_arr[keep]
    dec_k = dec_arr[keep]
    v_k = v_mag[keep]
    bv_k = bv[keep]

    recs = np.empty(len(ra_k), dtype=REC_DTYPE)
    recs["ra"] = ra_k
    recs["dec"] = dec_k
    recs["mag"] = np.clip(np.rint(v_k * 1000.0), -32767, 32767).astype(np.int16)
    ci_i16 = np.full(len(ra_k), CI_UNKNOWN, dtype=np.int16)
    ok = np.isfinite(bv_k)
    ci_i16[ok] = np.clip(np.rint(bv_k[ok] * 1000.0), -32767, 32767).astype(np.int16)
    recs["ci"] = ci_i16
    return recs


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--compact", action="store_true", help="Build up to Mag 14.5 instead of Deep Mag 15.2")
    parser.add_argument("--min-v", type=float, default=12.60, help="Minimum Johnson V magnitude (default 12.60)")
    parser.add_argument("--max-v", type=float, default=None, help="Maximum Johnson V magnitude")
    parser.add_argument("--workers", type=int, default=4, help="Concurrent ESA TAP async jobs")
    args = parser.parse_args()

    t_start = time.time()
    max_v = args.max_v if args.max_v is not None else (COMPACT_MAX_G if args.compact else 15.20)
    slices = [(lo, hi) for lo, hi in DEEP_SLICES if lo < max_v]

    print(
        f"=== Gaia DR4 S2 Sky Tiles Pipeline ({'COMPACT' if args.compact else 'DEEP'} V={args.min_v:.2f}..{max_v:.2f}) ===",
        flush=True,
    )
    print(f"Downloading {len(slices)} ESA Gaia DR4 slices ({args.workers} concurrent TAP async jobs)...", flush=True)

    slice_paths: list[Path] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = {pool.submit(download_slice, lo, hi): (lo, hi) for lo, hi in slices}
        for fut in concurrent.futures.as_completed(futs):
            slice_paths.append(fut.result())
    slice_paths.sort()

    # Clear & rebuild Level-2 staging buckets (96 files -> very low RAM even for 55M stars!)
    STAGE_DIR.mkdir(parents=True, exist_ok=True)
    for old in STAGE_DIR.glob("*.stage"):
        old.unlink()

    print("\nBucketing stars into 96 S2 Level-2 sky tiles...", flush=True)
    stage_files = {
        (f, ix, iy): open(STAGE_DIR / f"z2_f{f}_x{ix}_y{iy}.stage", "wb")
        for f in range(6)
        for ix in range(4)
        for iy in range(4)
    }

    total_bucketed = 0
    try:
        for p in slice_paths:
            ts = time.time()
            recs = parse_slice_to_recs(p, args.min_v, max_v)
            if len(recs) == 0:
                continue
            faces, ixs, iys = s2_radec_to_cell_vec(recs["ra"].astype(np.float64), recs["dec"].astype(np.float64), 2)
            cell_ids = faces.astype(np.int32) * 16 + ixs * 4 + iys
            order = np.argsort(cell_ids, kind="mergesort")
            sorted_ids = cell_ids[order]
            sorted_recs = recs[order]
            uniq_ids, start_idx = np.unique(sorted_ids, return_index=True)
            end_idx = np.append(start_idx[1:], len(sorted_ids))
            for cid, s0, s1 in zip(uniq_ids, start_idx, end_idx):
                f = int(cid // 16)
                rem = int(cid % 16)
                ix, iy = rem // 4, rem % 4
                sorted_recs[s0:s1].tofile(stage_files[(f, ix, iy)])
            total_bucketed += len(recs)
            print(f"  Bucketed {p.name}: +{len(recs):,} stars (total {total_bucketed:,}) in {time.time() - ts:.1f}s", flush=True)
    finally:
        for fh in stage_files.values():
            fh.close()

    # Finalize: sort each Level-2 tile by V mag, adaptively split dense Galactic tiles (> 480k stars) into 4 Level-3 tiles
    print("\nSorting & packing WRST-SKY-v1 tiles (adaptive L2/L3 split for dense Milky Way tiles)...", flush=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for old in OUT_DIR.glob("*.bin"):
        old.unlink()

    SPLIT_THRESHOLD = 480_000
    tiles_meta: list[dict] = []
    for f in range(6):
        for ix in range(4):
            for iy in range(4):
                sp = STAGE_DIR / f"z2_f{f}_x{ix}_y{iy}.stage"
                recs = np.fromfile(sp, dtype=REC_DTYPE)
                sp.unlink(missing_ok=True)
                if len(recs) == 0:
                    continue

                if len(recs) <= SPLIT_THRESHOLD:
                    fname = f"z2_f{f}_x{ix}_y{iy}.bin"
                    meta = write_wsky_file(OUT_DIR / fname, recs)
                    tiles_meta.append({"z": 2, "f": f, "x": ix, "y": iy, "file": fname, **meta})
                else:
                    # Adaptive Level-3 split (4 children per dense galactic tile)
                    _, ix3, iy3 = s2_radec_to_cell_vec(recs["ra"].astype(np.float64), recs["dec"].astype(np.float64), 3)
                    for dx in (0, 1):
                        for dy in (0, 1):
                            cx3, cy3 = ix * 2 + dx, iy * 2 + dy
                            sub = recs[(ix3 == cx3) & (iy3 == cy3)]
                            if len(sub) == 0:
                                continue
                            fname = f"z3_f{f}_x{cx3}_y{cy3}.bin"
                            meta = write_wsky_file(OUT_DIR / fname, sub)
                            tiles_meta.append({"z": 3, "f": f, "x": cx3, "y": cy3, "file": fname, **meta})

    total_stars = sum(t["count"] for t in tiles_meta)
    total_bytes = sum(t["bytes"] for t in tiles_meta)
    index = {
        "version": 1,
        "format": "WRST-SKY-v1",
        "catalog": "ESA Gaia DR4 S2 Sky Tiles",
        "mode": "compact" if args.compact else "deep",
        "minMag": args.min_v,
        "maxMag": max_v,
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "tileCount": len(tiles_meta),
        "totalStars": total_stars,
        "totalBytes": total_bytes,
        "tiles": tiles_meta,
    }
    (OUT_DIR / "sky_index.json").write_text(json.dumps(index, separators=(",", ":")), encoding="utf-8")
    print(
        f"\nALL DONE in {time.time() - t_start:.1f}s! "
        f"{len(tiles_meta)} tiles | {total_stars:,} Gaia DR4 stars | {total_bytes / 1e6:.1f} MB -> {OUT_DIR}",
        flush=True,
    )


if __name__ == "__main__":
    main()
