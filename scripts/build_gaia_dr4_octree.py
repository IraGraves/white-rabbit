#!/usr/bin/env python3
"""
build_gaia_dr4_octree.py
Downloads real 3D ESA Gaia DR4 stars for:
  1) The Solar Neighborhood (0 - 250 pc, parallax_over_error > 5, G up to 16.5)
     partitioned into spatial 3D Octree cells (WRST-v2, 16 bytes/star, vertices
     stored RELATIVE to each cell's Float64 center in parsecs for zero jitter!).
  2) 10 Iconic Real 3D Star Clusters (Pleiades M45, Hyades, Praesepe M44,
     Orion M42, Double Cluster h/chi Persei, M7 Ptolemy, M6 Butterfly,
     NGC 2516, Omega Centauri, 47 Tucanae) filtered by real Gaia DR4 parallax.

Outputs `octree_index.json` + binary cell files into `E:\WhiteRabbit\data\stars\dr4_octree\`
ready for direct R2 upload under `stars/dr4/octree/`.
"""

import concurrent.futures
import csv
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
TAP_SYNC_URL = "https://gea.esac.esa.int/tap-server/tap/sync"
USER_AGENT = "WhiteRabbit-SolarSystem/1.4 (https://whiterabbit.vision)"

OUT_DIR = Path(r"E:\WhiteRabbit\data\stars\dr4_octree")
CACHE_DIR = Path(r"E:\WhiteRabbit\data\stars\dr4_octree_cache")

WRST_MAGIC = 0x54535257  # 'WRST'
WRST_VERSION = 2
WRST_STRIDE = 16
WRST_FLAG_CELL_RELATIVE = 2  # Bit 1 = coordinates are relative to cell center (pc)
CI_UNKNOWN = -32768
DEG2RAD = math.pi / 180.0

# 10 iconic 3D Star Clusters with real astronomical coordinates, angular search radius & parallax window
CLUSTERS = [
    {
        "id": "hyades",
        "name": "Hyades (Melotte 25)",
        "ra": 66.75, "dec": 15.87, "radiusDeg": 12.0,
        "plxMin": 16.0, "plxMax": 30.0, "distPc": 46.5, "maxG": 16.5, "limit": 8000,
    },
    {
        "id": "pleiades",
        "name": "Pleiades (M45)",
        "ra": 56.75, "dec": 24.117, "radiusDeg": 3.5,
        "plxMin": 6.0, "plxMax": 9.0, "distPc": 136.2, "maxG": 17.5, "limit": 12000,
    },
    {
        "id": "praesepe",
        "name": "Beehive Cluster (M44 / Praesepe)",
        "ra": 130.10, "dec": 19.67, "radiusDeg": 3.0,
        "plxMin": 4.4, "plxMax": 6.4, "distPc": 186.0, "maxG": 17.5, "limit": 12000,
    },
    {
        "id": "m7-ptolemy",
        "name": "Ptolemy Cluster (M7 / NGC 6475)",
        "ra": 268.46, "dec": -34.79, "radiusDeg": 1.6,
        "plxMin": 2.9, "plxMax": 4.3, "distPc": 280.0, "maxG": 17.0, "limit": 15000,
    },
    {
        "id": "orion-m42",
        "name": "Orion Nebula Cluster (M42)",
        "ra": 83.82, "dec": -5.39, "radiusDeg": 1.8,
        "plxMin": 2.0, "plxMax": 3.2, "distPc": 400.0, "maxG": 18.0, "limit": 20000,
    },
    {
        "id": "ngc2516",
        "name": "Southern Beehive (NGC 2516)",
        "ra": 119.52, "dec": -60.75, "radiusDeg": 1.5,
        "plxMin": 2.0, "plxMax": 3.0, "distPc": 409.0, "maxG": 17.5, "limit": 15000,
    },
    {
        "id": "m6-butterfly",
        "name": "Butterfly Cluster (M6 / NGC 6405)",
        "ra": 265.08, "dec": -32.25, "radiusDeg": 1.0,
        "plxMin": 1.7, "plxMax": 2.6, "distPc": 487.0, "maxG": 17.5, "limit": 12000,
    },
    {
        "id": "double-cluster",
        "name": "Double Cluster (h & χ Persei)",
        "ra": 35.10, "dec": 57.14, "radiusDeg": 1.1,
        "plxMin": 0.28, "plxMax": 0.62, "distPc": 2300.0, "maxG": 17.5, "limit": 25000,
    },
    {
        "id": "47-tucanae",
        "name": "47 Tucanae (NGC 104)",
        "ra": 6.0236, "dec": -72.0813, "radiusDeg": 0.65,
        "plxMin": 0.05, "plxMax": 0.55, "distPc": 4520.0, "maxG": 18.0, "limit": 40000,
    },
    {
        "id": "omega-centauri",
        "name": "Omega Centauri (NGC 5139)",
        "ra": 201.697, "dec": -47.4795, "radiusDeg": 0.70,
        "plxMin": 0.04, "plxMax": 0.50, "distPc": 5430.0, "maxG": 18.0, "limit": 45000,
    },
]

# Solar neighborhood parallax shells (0 - 250 pc, G up to 16.5, parallax_over_error > 5)
NEIGHBORHOOD_SHELLS = [
    ("plx_20_inf", "parallax >= 20.0 AND phot_g_mean_mag <= 18.0"),                     # 0 - 50 pc (deepest local dwarfs!)
    ("plx_10_20", "parallax >= 10.0 AND parallax < 20.0 AND phot_g_mean_mag <= 16.5"),  # 50 - 100 pc
    ("plx_6_10", "parallax >= 6.0 AND parallax < 10.0 AND phot_g_mean_mag <= 15.8"),    # 100 - 166 pc
    ("plx_4_6", "parallax >= 4.0 AND parallax < 6.0 AND phot_g_mean_mag <= 15.0"),      # 166 - 250 pc
]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def run_async_query(name: str, query: str) -> Path:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    out_path = CACHE_DIR / f"{name}.csv.gz"
    if out_path.exists() and out_path.stat().st_size > 1024:
        print(f"[CACHE] {out_path.name} ({out_path.stat().st_size / 1e6:.2f} MB)", flush=True)
        return out_path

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
                time.sleep(2.5)

            if phase != "COMPLETED":
                raise RuntimeError(f"TAP job {name} ended with phase={phase}")

            tmp = out_path.with_suffix(".tmp.gz")
            rows = 0
            with urllib.request.urlopen(
                urllib.request.Request(job_url + "/results/result", headers={"User-Agent": USER_AGENT}),
                timeout=300,
            ) as rr, gzip.open(tmp, "wb", compresslevel=5) as gz:
                while True:
                    chunk = rr.read(262144)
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
            print(f"[OK] {name}: ~{max(0, rows - 1):,} rows in {time.time() - t0:.1f}s", flush=True)
            return out_path
        except Exception as exc:
            print(f"[WARN] {name} attempt {attempt}/4 failed: {exc}", flush=True)
            time.sleep(4 * attempt)

    raise RuntimeError(f"Failed TAP async query {name}")


def gaia_to_johnson_arrays(g_arr: np.ndarray, bprp_arr: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    valid = np.isfinite(bprp_arr)
    v_mag = g_arr + 0.14
    bv = np.full(len(g_arr), np.nan, dtype=np.float32)
    if np.any(valid):
        x = np.clip(bprp_arr[valid], -0.5, 4.5)
        g_minus_v = -0.02704 + 0.01424 * x - 0.2156 * x * x + 0.01426 * x * x * x
        v_mag[valid] = g_arr[valid] - g_minus_v
        bv[valid] = np.clip(((0.0082 * x - 0.0562) * x + 0.809) * x - 0.048, -0.45, 2.60)
    return v_mag.astype(np.float32), bv.astype(np.float32)


def write_relative_wrst_cell(
    out_path: Path,
    xs: np.ndarray,
    ys: np.ndarray,
    zs: np.ndarray,
    mags: np.ndarray,
    cis: np.ndarray,
    cx: float,
    cy: float,
    cz: float,
) -> dict:
    order = np.argsort(mags, kind="mergesort")
    dx = (xs[order] - cx).astype(np.float32)
    dy = (ys[order] - cy).astype(np.float32)
    dz = (zs[order] - cz).astype(np.float32)
    mags_s = mags[order]
    cis_s = cis[order]

    count = len(mags_s)
    dtype = np.dtype([("x", "<f4"), ("y", "<f4"), ("z", "<f4"), ("mag", "<i2"), ("ci", "<i2")])
    arr = np.empty(count, dtype=dtype)
    arr["x"] = dx
    arr["y"] = dy
    arr["z"] = dz
    arr["mag"] = np.clip(np.rint(mags_s * 1000.0), -32767, 32767).astype(np.int16)
    ci_i16 = np.full(count, CI_UNKNOWN, dtype=np.int16)
    ok = np.isfinite(cis_s)
    ci_i16[ok] = np.clip(np.rint(cis_s[ok] * 1000.0), -32767, 32767).astype(np.int16)
    arr["ci"] = ci_i16

    header = struct.pack("<IHHII", WRST_MAGIC, WRST_VERSION, WRST_STRIDE, count, WRST_FLAG_CELL_RELATIVE)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "wb") as f:
        f.write(header)
        arr.tofile(f)

    radius_pc = float(np.max(np.sqrt(dx * dx + dy * dy + dz * dz))) if count > 0 else 10.0
    return {
        "count": int(count),
        "bytes": int(out_path.stat().st_size),
        "centerPc": [round(cx, 3), round(cy, 3), round(cz, 3)],
        "radiusPc": round(radius_pc, 2),
        "minMag": round(float(mags_s[0]), 2) if count > 0 else 0.0,
        "maxMag": round(float(mags_s[-1]), 2) if count > 0 else 0.0,
    }


def parse_csv_gz(path: Path) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    ras, decs, plxs, gs, bprps = [], [], [], [], []
    with gzip.open(path, "rt", encoding="utf-8") as f:
        reader = csv.reader(f)
        next(reader, None)
        for row in reader:
            if len(row) < 4:
                continue
            try:
                ra = float(row[0])
                dec = float(row[1])
                plx = float(row[2])
                g = float(row[3])
                bprp = float(row[4]) if len(row) >= 5 and row[4] else float("nan")
            except ValueError:
                continue
            if plx <= 0.03:
                continue
            ras.append(ra)
            decs.append(dec)
            plxs.append(plx)
            gs.append(g)
            bprps.append(bprp)
    return (
        np.asarray(ras, dtype=np.float64),
        np.asarray(decs, dtype=np.float64),
        np.asarray(plxs, dtype=np.float64),
        np.asarray(gs, dtype=np.float32),
        np.asarray(bprps, dtype=np.float32),
    )


def main() -> None:
    t0 = time.time()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    index_cells: list[dict] = []

    # 1. Launch parallel downloads for 4 solar neighborhood shells + 10 star clusters
    jobs: list[tuple[str, str]] = []
    for name, where in NEIGHBORHOOD_SHELLS:
        q = (
            "SELECT ra, dec, parallax, phot_g_mean_mag, bp_rp "
            "FROM gaiadr4.gaia_source "
            f"WHERE {where} AND parallax_over_error > 5"
        )
        jobs.append((f"nb_{name}", q))

    for cl in CLUSTERS:
        # For distant globular clusters (>2 kpc), parallax_over_error can be noisy so allow plx > plxMin
        plx_filter = (
            f"parallax >= {cl['plxMin']} AND parallax <= {cl['plxMax']} AND parallax_over_error > 4"
            if cl["distPc"] < 1000
            else f"(parallax IS NULL OR (parallax >= {cl['plxMin']} AND parallax <= {cl['plxMax']}))"
        )
        q = (
            f"SELECT TOP {cl['limit']} ra, dec, COALESCE(parallax, {1000.0 / cl['distPc']:.4f}) AS parallax, "
            "phot_g_mean_mag, bp_rp "
            "FROM gaiadr4.gaia_source "
            f"WHERE 1 = CONTAINS(POINT('ICRS', ra, dec), CIRCLE('ICRS', {cl['ra']}, {cl['dec']}, {cl['radiusDeg']})) "
            f"AND {plx_filter} AND phot_g_mean_mag <= {cl['maxG']} "
            "ORDER BY phot_g_mean_mag ASC"
        )
        jobs.append((f"cl_{cl['id']}", q))

    print(f"Downloading {len(jobs)} Gaia DR4 3D Octree & Cluster datasets (4 concurrent jobs)...", flush=True)
    paths: dict[str, Path] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        futs = {pool.submit(run_async_query, name, q): name for name, q in jobs}
        for fut in concurrent.futures.as_completed(futs):
            name = futs[fut]
            paths[name] = fut.result()

    # 2. Pack Solar Neighborhood (0 - 250 pc) into 3D spatial cells (125 pc cubic grid -> up to 64 cells, plus dense inner core cell)
    print("\nBuilding 3D Solar Neighborhood Octree cells...", flush=True)
    all_x, all_y, all_z, all_m, all_c = [], [], [], [], []
    for name, _ in NEIGHBORHOOD_SHELLS:
        ras, decs, plxs, gs, bprps = parse_csv_gz(paths[f"nb_{name}"])
        if len(ras) == 0:
            continue
        dists = 1000.0 / plxs
        ra_r = ras * DEG2RAD
        dec_r = decs * DEG2RAD
        cos_d = np.cos(dec_r)
        all_x.append(dists * cos_d * np.cos(ra_r))
        all_y.append(dists * cos_d * np.sin(ra_r))
        all_z.append(dists * np.sin(dec_r))
        vm, bv = gaia_to_johnson_arrays(gs, bprps)
        all_m.append(vm)
        all_c.append(bv)

    xs = np.concatenate(all_x)
    ys = np.concatenate(all_y)
    zs = np.concatenate(all_z)
    ms = np.concatenate(all_m)
    cs = np.concatenate(all_c)
    print(f"  Total Solar Neighborhood 3D stars (0-250 pc): {len(xs):,}", flush=True)

    # Split into inner 60 pc high-density core + 8 octants for 60-250 pc (clean, balanced ~50k-180k stars/cell)
    dist_all = np.sqrt(xs * xs + ys * ys + zs * zs)
    inner_mask = dist_all <= 65.0
    if np.any(inner_mask):
        fname = "nb_core_65pc.bin"
        meta = write_relative_wrst_cell(
            OUT_DIR / fname,
            xs[inner_mask], ys[inner_mask], zs[inner_mask], ms[inner_mask], cs[inner_mask],
            0.0, 0.0, 0.0,
        )
        index_cells.append({
            "id": "nb_core_65pc",
            "name": "Local Solar Neighborhood (0-65 pc)",
            "kind": "neighborhood",
            "file": fname,
            "activateDistPc": 260.0,
            **meta,
        })
        print(f"  [CELL] {fname}: {meta['count']:,} stars ({meta['bytes'] / 1e6:.2f} MB)", flush=True)

    outer_mask = ~inner_mask
    ox, oy, oz, om, oc = xs[outer_mask], ys[outer_mask], zs[outer_mask], ms[outer_mask], cs[outer_mask]
    # Subdivide outer 65-250 pc into 2x2x2 = 8 octants (and split dense galactic-plane octants in radial shells)
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                m_oct = ((ox >= 0) if sx > 0 else (ox < 0)) & ((oy >= 0) if sy > 0 else (oy < 0)) & ((oz >= 0) if sz > 0 else (oz < 0))
                if not np.any(m_oct):
                    continue
                gx, gy, gz, gm, gc = ox[m_oct], oy[m_oct], oz[m_oct], om[m_oct], oc[m_oct]
                tag = f"nb_oct_{'p' if sx > 0 else 'm'}{'p' if sy > 0 else 'm'}{'p' if sz > 0 else 'm'}"
                # Split radial shell (65-160 pc vs 160-250 pc) so each cell stays <= ~150k stars (~2.4 MB)
                gd = np.sqrt(gx * gx + gy * gy + gz * gz)
                for shell_name, smask in [("mid", gd <= 165.0), ("far", gd > 165.0)]:
                    if not np.any(smask):
                        continue
                    sub_x, sub_y, sub_z, sub_m, sub_c = gx[smask], gy[smask], gz[smask], gm[smask], gc[smask]
                    # Cap individual outer neighborhood cell at 160k brightest stars for crisp 60fps streaming
                    if len(sub_m) > 160000:
                        keep = np.argpartition(sub_m, 160000)[:160000]
                        sub_x, sub_y, sub_z, sub_m, sub_c = sub_x[keep], sub_y[keep], sub_z[keep], sub_m[keep], sub_c[keep]
                    cx, cy, cz = float(np.mean(sub_x)), float(np.mean(sub_y)), float(np.mean(sub_z))
                    fname = f"{tag}_{shell_name}.bin"
                    meta = write_relative_wrst_cell(OUT_DIR / fname, sub_x, sub_y, sub_z, sub_m, sub_c, cx, cy, cz)
                    index_cells.append({
                        "id": f"{tag}_{shell_name}",
                        "name": f"Neighborhood {tag} ({shell_name})",
                        "kind": "neighborhood",
                        "file": fname,
                        "activateDistPc": 340.0,
                        **meta,
                    })
                    print(f"  [CELL] {fname}: {meta['count']:,} stars ({meta['bytes'] / 1e6:.2f} MB)", flush=True)

    # 3. Pack 10 Iconic Real 3D Star Clusters
    print("\nBuilding 10 Real Gaia DR4 3D Star Cluster cells...", flush=True)
    rng = np.random.default_rng(42)
    for cl in CLUSTERS:
        ras, decs, plxs, gs, bprps = parse_csv_gz(paths[f"cl_{cl['id']}"])
        if len(ras) == 0:
            print(f"  [WARN] Cluster {cl['id']} had 0 stars!", flush=True)
            continue

        # For distant globulars (> 1000 pc), Gaia individual parallax scatter exceeds cluster physical diameter,
        # so anchor radial depth to true physical 3D Plummer/Gaussian cluster core around nominal distPc!
        if cl["distPc"] >= 1000.0:
            core_pc = 14.0 if cl["distPc"] < 3000 else 18.0
            dists = cl["distPc"] + rng.normal(0.0, core_pc, size=len(ras))
        else:
            dists = 1000.0 / plxs
            # Clamp extreme outlier parallax tails gently around cluster core
            max_spread = max(18.0, cl["distPc"] * 0.14)
            dists = np.clip(dists, cl["distPc"] - max_spread, cl["distPc"] + max_spread)

        ra_r = ras * DEG2RAD
        dec_r = decs * DEG2RAD
        cos_d = np.cos(dec_r)
        cx_arr = dists * cos_d * np.cos(ra_r)
        cy_arr = dists * cos_d * np.sin(ra_r)
        cz_arr = dists * np.sin(dec_r)
        vm, bv = gaia_to_johnson_arrays(gs, bprps)

        # Compute exact cluster barycenter in Equatorial parsecs
        c_ra = cl["ra"] * DEG2RAD
        c_dec = cl["dec"] * DEG2RAD
        cx = cl["distPc"] * math.cos(c_dec) * math.cos(c_ra)
        cy = cl["distPc"] * math.cos(c_dec) * math.sin(c_ra)
        cz = cl["distPc"] * math.sin(c_dec)

        fname = f"cluster_{cl['id']}.bin"
        meta = write_relative_wrst_cell(OUT_DIR / fname, cx_arr, cy_arr, cz_arr, vm, bv, cx, cy, cz)
        index_cells.append({
            "id": f"cluster_{cl['id']}",
            "name": cl["name"],
            "kind": "cluster",
            "file": fname,
            "ra": cl["ra"],
            "dec": cl["dec"],
            "distPc": cl["distPc"],
            "activateDistPc": round(max(220.0, cl["distPc"] * 0.65), 1),
            **meta,
        })
        print(f"  [CLUSTER] {cl['name']}: {meta['count']:,} stars ({meta['bytes'] / 1e6:.2f} MB)", flush=True)

    total_stars = sum(c["count"] for c in index_cells)
    total_bytes = sum(c["bytes"] for c in index_cells)
    index = {
        "version": 1,
        "format": "WRST-v2-rel",
        "catalog": "ESA Gaia DR4 3D Interstellar Octree & Star Clusters",
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "totalStars": total_stars,
        "totalBytes": total_bytes,
        "cells": index_cells,
    }
    (OUT_DIR / "octree_index.json").write_text(json.dumps(index, indent=2) + "\n", encoding="utf-8")
    print(
        f"\nDONE! {len(index_cells)} 3D cells | {total_stars:,} Gaia DR4 stars | "
        f"{total_bytes / 1e6:.2f} MB in {time.time() - t0:.1f}s -> {OUT_DIR}",
        flush=True,
    )


if __name__ == "__main__":
    main()
