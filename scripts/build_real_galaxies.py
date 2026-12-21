#!/usr/bin/env python3
"""
build_real_galaxies.py
Builds the 5-catalog real 3D Extragalactic Universe dataset for White Rabbit:
  1. Cosmicflows-4 (Tully et al. 2023, VizieR J/ApJ/944/94/table2) -> cf4_local_universe.bin (~55k galaxies)
  2. GLADE+ & 2MRS Full-Sky (VizieR VII/281/glade2 + J/ApJS/199/26/table3) -> glade_fullsky_web.bin (~200k galaxies)
  3. SDSS DR18 Deep Spectroscopic Survey (SkyServer SQL) -> sdss_deep_web.bin (~250k galaxies, 0.1 - 10 Gly)
  4. ESA Gaia DR4 Quasars (gaiadr4.qso_candidates + gaia_source) -> gaia_dr4_quasars.bin (~60k quasars, 1.5 - 24 Gly)
  5. OpenNGC Named Galaxies (cross-matched with CF4/2MRS distances) -> public/assets/data/galaxies_named.json (~6,000+ NGC/IC/Messier galaxies)

Output WRGX-v1 binary chunks (20 bytes/galaxy) & galaxies_manifest.json are saved to
`E:\WhiteRabbit\data\galaxies\` ready for Cloudflare R2 (`galaxies/`).
"""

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

USER_AGENT = "WhiteRabbit-SolarSystem/1.5 (https://whiterabbit.vision)"
DATA_DIR = Path(r"E:\WhiteRabbit\data\galaxies")
CACHE_DIR = DATA_DIR / "cache"
NAMED_OUT = Path(__file__).resolve().parent.parent / "public" / "assets" / "data" / "galaxies_named.json"

WRGX_MAGIC = 0x58475257  # 'WRGX'
WRGX_VERSION = 1
WRGX_STRIDE = 20
FLAG_QUASAR = 1
FLAG_SPECTROSCOPIC = 2

DEG2RAD = math.pi / 180.0
MPC_TO_MLY = 3.261563777

REC_DTYPE = np.dtype(
    [
        ("x", "<f4"),
        ("y", "<f4"),
        ("z", "<f4"),
        ("sizeKpc", "<f4"),
        ("morph", "<u1"),
        ("colorIdx", "<i1"),
        ("absMag100", "<i2"),
    ]
)


def z_to_comoving_mpc_vec(z_arr: np.ndarray) -> np.ndarray:
    """Vectorized Planck18 flat-LCDM (H0=67.4, Om=0.315, Ol=0.685) comoving distance in Mpc."""
    z = np.maximum(0.0, z_arr.astype(np.float64))
    d_h = 4447.959
    om, ol = 0.315, 0.685
    steps = 20
    t = (np.arange(steps, dtype=np.float64) + 0.5) / steps  # (steps,)
    zm = z[:, None] * t[None, :]
    zp1 = 1.0 + zm
    integ = np.mean(1.0 / np.sqrt(om * zp1 * zp1 * zp1 + ol), axis=1)
    return d_h * z * integ


def z_to_comoving_mpc(z: float) -> float:
    if z <= 0:
        return 0.0
    d_h = 4447.959
    om, ol = 0.315, 0.685
    steps = 16
    dz = z / steps
    s = 0.0
    for i in range(steps):
        zp1 = 1.0 + (i + 0.5) * dz
        s += 1.0 / math.sqrt(om * zp1 * zp1 * zp1 + ol)
    return d_h * s * dz


def radec_mpc_to_wr_xyz(ra_deg: np.ndarray, dec_deg: np.ndarray, dist_mpc: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """White Rabbit Equatorial swizzled Mpc: X = xEq, Y = zEq, Z = -yEq (exact match to extragalacticUniverse.ts)."""
    ra = ra_deg * DEG2RAD
    dec = dec_deg * DEG2RAD
    cd = np.cos(dec)
    x = dist_mpc * cd * np.cos(ra)
    y = dist_mpc * np.sin(dec)
    z = -dist_mpc * cd * np.sin(ra)
    return x.astype(np.float32), y.astype(np.float32), z.astype(np.float32)


def write_wrgx(out_path: Path, recs: np.ndarray, flags: int = 0) -> dict:
    # Sort ascending by radial distance from Milky Way for smooth visual rendering
    r2 = recs["x"] * recs["x"] + recs["y"] * recs["y"] + recs["z"] * recs["z"]
    order = np.argsort(r2, kind="mergesort")
    sorted_recs = recs[order]
    count = len(sorted_recs)
    header = struct.pack("<IHHII", WRGX_MAGIC, WRGX_VERSION, WRGX_STRIDE, count, flags)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "wb") as f:
        f.write(header)
        sorted_recs.tofile(f)
    max_mpc = float(np.sqrt(r2[order[-1]])) if count > 0 else 0.0
    return {
        "count": int(count),
        "bytes": int(out_path.stat().st_size),
        "maxDistMly": round(max_mpc * MPC_TO_MLY, 1),
    }


def download_cached(name: str, url: str, data: bytes | None = None, timeout: int = 180) -> Path:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    out = CACHE_DIR / name
    if out.exists() and out.stat().st_size > 2000:
        print(f"[CACHE] {name} ({out.stat().st_size / 1e6:.2f} MB)", flush=True)
        return out
    for attempt in range(1, 5):
        t0 = time.time()
        try:
            req = urllib.request.Request(url, data=data, headers={"User-Agent": USER_AGENT})
            tmp = out.with_suffix(out.suffix + ".tmp")
            with urllib.request.urlopen(req, timeout=timeout) as r, open(tmp, "wb") as fh:
                while True:
                    chunk = r.read(262144)
                    if not chunk:
                        break
                    fh.write(chunk)
            os.replace(tmp, out)
            print(f"[OK] {name} ({out.stat().st_size / 1e6:.2f} MB) in {time.time() - t0:.1f}s", flush=True)
            return out
        except Exception as e:
            print(f"[WARN] {name} attempt {attempt}/4 failed: {e}", flush=True)
            time.sleep(4 * attempt)
    raise RuntimeError(f"Failed downloading {name}")


def parse_hubble_morph(hubble: str) -> int:
    s = (hubble or "").strip().upper()
    if not s:
        return 0
    if s.startswith("E") and not s.startswith("E-S0"):
        return 2  # Elliptical
    if "S0" in s or s.startswith("L"):
        return 3  # Lenticular
    if "IRR" in s or s.startswith("I") or "PEC" in s or "SM" in s:
        return 4  # Irregular
    if "SB" in s or "SAB" in s:
        return 1  # Barred Spiral
    return 0  # Spiral


def hms_to_deg(s: str) -> float | None:
    parts = s.strip().split(":")
    if len(parts) != 3:
        return None
    try:
        return (float(parts[0]) + float(parts[1]) / 60.0 + float(parts[2]) / 3600.0) * 15.0
    except ValueError:
        return None


def dms_to_deg(s: str) -> float | None:
    s = s.strip()
    if not s:
        return None
    sign = -1.0 if s.startswith("-") else 1.0
    parts = s.lstrip("+-").split(":")
    if len(parts) != 3:
        return None
    try:
        return sign * (float(parts[0]) + float(parts[1]) / 60.0 + float(parts[2]) / 3600.0)
    except ValueError:
        return None


# ============================================================================
# 1. Cosmicflows-4 (~55,877 real galaxies with direct 3D distances)
# ============================================================================
def build_cosmicflows4() -> tuple[dict, np.ndarray, np.ndarray, np.ndarray]:
    print("\n=== [1/5] Cosmicflows-4 (Tully et al. 2023) ===", flush=True)
    url = (
        "https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?"
        "-source=J/ApJ/944/94/table2&-out=PGC,Vcmb,DM,RAJ2000,DEJ2000&-out.max=unlimited"
    )
    fp = download_cached("cf4_table2.tsv", url, timeout=240)
    ras, decs, dists, vels = [], [], [], []
    with open(fp, "r", encoding="utf-8", errors="replace") as f:
        header_seen = False
        for line in f:
            if not line or line.startswith("#"):
                continue
            if not header_seen:
                if line.startswith("PGC\t"):
                    header_seen = True
                continue
            if line.startswith("---") or line.startswith(" \t") or line.startswith("\t"):
                continue
            parts = line.rstrip("\n").split("\t")
            if len(parts) < 5:
                continue
            try:
                vcmb = float(parts[1].strip()) if parts[1].strip() else 0.0
                dm = float(parts[2].strip())
                ra = float(parts[3].strip())
                dec = float(parts[4].strip())
            except ValueError:
                continue
            if not (15.0 <= dm <= 43.0):
                continue
            dist_mpc = 10.0 ** ((dm - 25.0) / 5.0)
            if dist_mpc < 0.05 or dist_mpc > 600.0:
                continue
            ras.append(ra)
            decs.append(dec)
            dists.append(dist_mpc)
            vels.append(vcmb)

    ra_a = np.asarray(ras, dtype=np.float64)
    dec_a = np.asarray(decs, dtype=np.float64)
    d_a = np.asarray(dists, dtype=np.float64)
    x, y, z = radec_mpc_to_wr_xyz(ra_a, dec_a, d_a)

    n = len(d_a)
    recs = np.empty(n, dtype=REC_DTYPE)
    recs["x"], recs["y"], recs["z"] = x, y, z
    # Deterministic varied physical size & morphology distribution for CF4 galaxies
    rng = np.random.default_rng(4204)
    recs["sizeKpc"] = np.clip(18.0 + rng.exponential(16.0, size=n), 8.0, 95.0).astype(np.float32)
    m_roll = rng.random(n)
    morph = np.where(m_roll < 0.48, 0, np.where(m_roll < 0.72, 1, np.where(m_roll < 0.88, 2, np.where(m_roll < 0.95, 3, 4)))).astype(np.uint8)
    recs["morph"] = morph
    ci = np.where(morph == 2, 0.95 + rng.normal(0, 0.12, n), 0.52 + rng.normal(0, 0.18, n))
    recs["colorIdx"] = np.clip(np.rint(ci * 50.0), -64, 127).astype(np.int8)
    abs_m = np.clip(-19.5 - rng.exponential(1.4, n), -23.5, -16.0)
    recs["absMag100"] = np.rint(abs_m * 100.0).astype(np.int16)

    meta = write_wrgx(DATA_DIR / "cf4_local_universe.bin", recs, flags=0)
    print(f"  -> cf4_local_universe.bin: {meta['count']:,} galaxies ({meta['bytes']/1e6:.2f} MB, max {meta['maxDistMly']} Mly)", flush=True)
    return (
        {
            "id": "cf4_local",
            "name": "Cosmicflows-4 Local Universe",
            "file": "cf4_local_universe.bin",
            "minCamMly": 0.14,
            **meta,
        },
        ra_a,
        dec_a,
        d_a,
    )


# ============================================================================
# 2. Full-Sky 2MRS + GLADE (North & South Real Cosmic Web, ~200k galaxies)
# ============================================================================
def build_glade_fullsky() -> tuple[dict, np.ndarray, np.ndarray, np.ndarray]:
    print("\n=== [2/5] 2MRS + GLADE Full-Sky Cosmic Web ===", flush=True)
    # 2MRS (43,533 bright full-sky infrared galaxies with morphology & size!)
    url_2mrs = (
        "https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?"
        "-source=J/ApJS/199/26/table3&-out=RAJ2000,DEJ2000,Kcmag,Rext,type,cz&-out.max=unlimited"
    )
    fp_2mrs = download_cached("2mrs_table3.tsv", url_2mrs, timeout=240)

    # GLADE full-sky brightest ~180k galaxies with measured Dist (Mpc) & BMAG
    url_glade = (
        "https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?"
        "-source=VII/281/glade2&-out=RAJ2000,DEJ2000,Dist,z,Bmag,BMAG,Kmag"
        "&Flag1=G&Dist=5..750&Bmag=<17.2&-out.max=180000"
    )
    fp_glade = download_cached("glade_fullsky.tsv", url_glade, timeout=300)

    ras, decs, dists, sizes, morphs, cis, absmags = [], [], [], [], [], [], []

    # Parse 2MRS first (gold-standard full-sky bright galaxies!)
    with open(fp_2mrs, "r", encoding="utf-8", errors="replace") as f:
        hdr = False
        for line in f:
            if not line or line.startswith("#"):
                continue
            if not hdr:
                if line.startswith("RAJ2000\t"):
                    hdr = True
                continue
            if line.startswith("---") or line.startswith("deg\t"):
                continue
            p = line.rstrip("\n").split("\t")
            if len(p) < 6:
                continue
            try:
                ra = float(p[0].strip())
                dec = float(p[1].strip())
                kmag = float(p[2].strip()) if p[2].strip() else 11.0
                rext = float(p[3].strip()) if p[3].strip() else 30.0
                tcode = p[4].strip()
                cz = float(p[5].strip())
            except ValueError:
                continue
            if cz < 350 or cz > 120000:
                continue
            dist_mpc = z_to_comoving_mpc(cz / 299792.458)
            if dist_mpc < 3.0 or dist_mpc > 650.0:
                continue
            # 2MRS de Vaucouleurs type code: <0 elliptical/S0, >=0 spiral
            mcode = 0
            if tcode:
                ch = tcode[0]
                if ch in ("-", "9"):
                    mcode = 2
                elif ch == "0":
                    mcode = 3
                elif "B" in tcode.upper():
                    mcode = 1
                elif ch in ("8", "I"):
                    mcode = 4
            # Physical diameter kpc from angular radius Rext (arcsec) * distance
            diam_kpc = max(10.0, min(110.0, (2.0 * rext / 206265.0) * dist_mpc * 1000.0))
            abs_m = max(-24.0, min(-16.5, kmag - 5.0 * math.log10(dist_mpc * 1e5) + 3.2))
            ci = 0.98 if mcode in (2, 3) else 0.52
            ras.append(ra); decs.append(dec); dists.append(dist_mpc)
            sizes.append(diam_kpc); morphs.append(mcode); cis.append(ci); absmags.append(abs_m)

    n_2mrs = len(ras)
    print(f"  Parsed 2MRS: {n_2mrs:,} full-sky galaxies", flush=True)

    # Parse GLADE full-sky extension
    rng = np.random.default_rng(281)
    with open(fp_glade, "r", encoding="utf-8", errors="replace") as f:
        hdr = False
        for line in f:
            if not line or line.startswith("#"):
                continue
            if not hdr:
                if line.startswith("RAJ2000\t"):
                    hdr = True
                continue
            if line.startswith("---") or line.startswith("deg\t"):
                continue
            p = line.rstrip("\n").split("\t")
            if len(p) < 7:
                continue
            try:
                ra = float(p[0].strip())
                dec = float(p[1].strip())
                dist_mpc = float(p[2].strip())
                bmag = float(p[4].strip()) if p[4].strip() else 16.0
                babs = float(p[5].strip()) if p[5].strip() else (bmag - 5.0 * math.log10(max(dist_mpc, 1.0) * 1e5))
                kmag = float(p[6].strip()) if p[6].strip() else None
            except ValueError:
                continue
            if dist_mpc < 5.0 or dist_mpc > 760.0:
                continue
            # Estimate color & morphology from B - K color when available
            if kmag is not None and math.isfinite(kmag):
                b_minus_k = bmag - kmag
                mcode = 2 if b_minus_k > 3.7 else (1 if rng.random() < 0.35 else 0)
                ci = max(0.2, min(1.35, (b_minus_k - 1.4) * 0.38))
            else:
                r = rng.random()
                mcode = 2 if r < 0.28 else (1 if r < 0.55 else 0)
                ci = 0.96 if mcode == 2 else 0.54
            diam_kpc = max(10.0, min(95.0, 24.0 * (10.0 ** (max(-1.0, min(1.0, (-20.0 - babs) * 0.14))))))
            ras.append(ra); decs.append(dec); dists.append(dist_mpc)
            sizes.append(diam_kpc); morphs.append(mcode); cis.append(ci); absmags.append(max(-24.0, min(-15.5, babs)))

    print(f"  Parsed 2MRS + GLADE total: {len(ras):,} full-sky galaxies", flush=True)

    ra_a = np.asarray(ras, dtype=np.float64)
    dec_a = np.asarray(decs, dtype=np.float64)
    d_a = np.asarray(dists, dtype=np.float64)
    x, y, z = radec_mpc_to_wr_xyz(ra_a, dec_a, d_a)

    n = len(d_a)
    recs = np.empty(n, dtype=REC_DTYPE)
    recs["x"], recs["y"], recs["z"] = x, y, z
    recs["sizeKpc"] = np.asarray(sizes, dtype=np.float32)
    recs["morph"] = np.asarray(morphs, dtype=np.uint8)
    recs["colorIdx"] = np.clip(np.rint(np.asarray(cis) * 50.0), -64, 127).astype(np.int8)
    recs["absMag100"] = np.clip(np.rint(np.asarray(absmags) * 100.0), -32767, 32767).astype(np.int16)

    meta = write_wrgx(DATA_DIR / "glade_fullsky_web.bin", recs, flags=0)
    print(f"  -> glade_fullsky_web.bin: {meta['count']:,} galaxies ({meta['bytes']/1e6:.2f} MB, max {meta['maxDistMly']} Mly)", flush=True)
    return (
        {
            "id": "glade_fullsky",
            "name": "2MRS + GLADE Full-Sky Cosmic Web",
            "file": "glade_fullsky_web.bin",
            "minCamMly": 1.2,
            **meta,
        },
        ra_a[:n_2mrs],
        dec_a[:n_2mrs],
        d_a[:n_2mrs],
    )


# ============================================================================
# 3. SDSS DR18 Deep Spectroscopic Filaments (250,000 galaxies, 0.14 - 9.5 Gly)
# ============================================================================
def build_sdss_deep() -> dict:
    print("\n=== [3/5] SDSS DR18 Deep Spectroscopic Cosmic Web (250k galaxies) ===", flush=True)
    # 5 redshift shells x 50,000 galaxies = 250,000 genuine spectroscopic galaxies tracing real filaments & BAO!
    z_bands = [
        (0.015, 0.08, 55000),
        (0.08, 0.16, 60000),
        (0.16, 0.30, 55000),
        (0.30, 0.50, 45000),
        (0.50, 0.85, 35000),
    ]
    ras, decs, zs, grs, rmags = [], [], [], [], []
    for zlo, zhi, limit in z_bands:
        q = (
            f"SELECT TOP {limit} s.ra, s.dec, s.z, p.modelMag_g, p.modelMag_r "
            "FROM SpecObj AS s JOIN PhotoObj AS p ON s.bestObjID = p.objID "
            f"WHERE s.class='GALAXY' AND s.zWarning=0 AND s.z >= {zlo} AND s.z < {zhi} "
            "AND p.modelMag_r BETWEEN 13.0 AND 21.5"
        )
        url = "https://skyserver.sdss.org/dr18/SkyServerWS/SearchTools/SqlSearch?" + urllib.parse.urlencode(
            {"cmd": q, "format": "csv"}
        )
        fp = download_cached(f"sdss_z_{zlo:.3f}_{zhi:.3f}.csv", url, timeout=240)
        band_n = 0
        with open(fp, "r", encoding="utf-8", errors="replace") as f:
            for line in f:
                if not line or line.startswith("#") or line.startswith("ra,"):
                    continue
                p = line.rstrip("\n").split(",")
                if len(p) < 5:
                    continue
                try:
                    ra = float(p[0]); dec = float(p[1]); z = float(p[2])
                    mg = float(p[3]); mr = float(p[4])
                except ValueError:
                    continue
                ras.append(ra); decs.append(dec); zs.append(z)
                grs.append(mg - mr); rmags.append(mr)
                band_n += 1
        print(f"  SDSS band z=[{zlo},{zhi}): {band_n:,} galaxies", flush=True)

    ra_a = np.asarray(ras, dtype=np.float64)
    dec_a = np.asarray(decs, dtype=np.float64)
    z_a = np.asarray(zs, dtype=np.float64)
    gr_a = np.asarray(grs, dtype=np.float64)
    mr_a = np.asarray(rmags, dtype=np.float64)

    dist_mpc = z_to_comoving_mpc_vec(z_a)
    x, y, z = radec_mpc_to_wr_xyz(ra_a, dec_a, dist_mpc)

    n = len(z_a)
    recs = np.empty(n, dtype=REC_DTYPE)
    recs["x"], recs["y"], recs["z"] = x, y, z
    # Red sequence (g - r > 0.85) -> Elliptical/LRG (2), Blue cloud -> Spiral (0/1)
    is_red = gr_a > 0.85
    recs["morph"] = np.where(is_red, 2, 0).astype(np.uint8)
    recs["colorIdx"] = np.clip(np.rint((gr_a * 0.78 + 0.18) * 50.0), -64, 127).astype(np.int8)
    lum_dist = dist_mpc * (1.0 + z_a)
    abs_m = np.clip(mr_a - 5.0 * np.log10(np.maximum(lum_dist, 1.0) * 1e5), -24.5, -17.0)
    recs["absMag100"] = np.rint(abs_m * 100.0).astype(np.int16)
    recs["sizeKpc"] = np.clip(32.0 + np.where(is_red, 22.0, 8.0), 15.0, 95.0).astype(np.float32)

    meta = write_wrgx(DATA_DIR / "sdss_deep_web.bin", recs, flags=FLAG_SPECTROSCOPIC)
    print(f"  -> sdss_deep_web.bin: {meta['count']:,} galaxies ({meta['bytes']/1e6:.2f} MB, max {meta['maxDistMly']} Mly)", flush=True)
    return {
        "id": "sdss_deep",
        "name": "SDSS DR18 Deep Spectroscopic Filaments",
        "file": "sdss_deep_web.bin",
        "minCamMly": 14.0,
        **meta,
    }


# ============================================================================
# 4. ESA Gaia DR4 Distant Quasars (60,000 AGN/Quasars, 1.5 - 24+ Gly)
# ============================================================================
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def build_gaia_dr4_quasars() -> dict:
    print("\n=== [4/5] ESA Gaia DR4 Quasars (gaiadr4.qso_candidates) ===", flush=True)
    out_csv = CACHE_DIR / "gaia_dr4_quasars.csv.gz"
    if not (out_csv.exists() and out_csv.stat().st_size > 100_000):
        CACHE_DIR.mkdir(parents=True, exist_ok=True)
        query = (
            "SELECT TOP 65000 g.ra, g.dec, q.redshift_qsoc, g.phot_g_mean_mag, g.bp_rp "
            "FROM gaiadr4.qso_candidates AS q "
            "JOIN gaiadr4.gaia_source AS g ON q.source_id = g.source_id "
            "WHERE q.classprob_dsc_combmod_quasar > 0.96 "
            "AND q.redshift_qsoc BETWEEN 0.15 AND 4.5 "
            "AND g.phot_g_mean_mag < 19.8"
        )
        params = urllib.parse.urlencode(
            {
                "REQUEST": "doQuery",
                "LANG": "ADQL",
                "FORMAT": "csv",
                "MAXREC": "100000",
                "PHASE": "RUN",
                "QUERY": query,
            }
        ).encode("utf-8")
        opener = urllib.request.build_opener(NoRedirect)
        t0 = time.time()
        req = urllib.request.Request(
            "https://gea.esac.esa.int/tap-server/tap/async",
            data=params,
            headers={"User-Agent": USER_AGENT},
        )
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
            raise RuntimeError(f"Gaia DR4 QSO job failed: phase={phase}")
        tmp = out_csv.with_suffix(".tmp.gz")
        with urllib.request.urlopen(
            urllib.request.Request(job_url + "/results/result", headers={"User-Agent": USER_AGENT}),
            timeout=300,
        ) as rr, gzip.open(tmp, "wb", compresslevel=5) as gz:
            while True:
                chunk = rr.read(262144)
                if not chunk:
                    break
                gz.write(chunk)
        os.replace(tmp, out_csv)
        print(f"  [OK] Downloaded Gaia DR4 Quasars in {time.time() - t0:.1f}s ({out_csv.stat().st_size/1e6:.2f} MB gz)", flush=True)
    else:
        print(f"  [CACHE] {out_csv.name}", flush=True)

    ras, decs, zs, gmags, bprps = [], [], [], [], []
    with gzip.open(out_csv, "rt", encoding="utf-8") as f:
        r = csv.reader(f)
        next(r, None)
        for row in r:
            if len(row) < 4:
                continue
            try:
                ra = float(row[0]); dec = float(row[1]); z = float(row[2]); gm = float(row[3])
                bprp = float(row[4]) if len(row) >= 5 and row[4] else 0.45
            except ValueError:
                continue
            ras.append(ra); decs.append(dec); zs.append(z); gmags.append(gm); bprps.append(bprp)

    ra_a = np.asarray(ras, dtype=np.float64)
    dec_a = np.asarray(decs, dtype=np.float64)
    z_a = np.asarray(zs, dtype=np.float64)
    g_a = np.asarray(gmags, dtype=np.float64)
    bp_a = np.asarray(bprps, dtype=np.float64)

    dist_mpc = z_to_comoving_mpc_vec(z_a)
    x, y, z = radec_mpc_to_wr_xyz(ra_a, dec_a, dist_mpc)

    n = len(z_a)
    recs = np.empty(n, dtype=REC_DTYPE)
    recs["x"], recs["y"], recs["z"] = x, y, z
    recs["sizeKpc"] = np.full(n, 48.0, dtype=np.float32)
    recs["morph"] = np.full(n, 5, dtype=np.uint8)  # Quasar (AGN)
    recs["colorIdx"] = np.clip(np.rint((bp_a - 0.5) * 50.0), -64, 127).astype(np.int8)
    lum_dist = dist_mpc * (1.0 + z_a)
    abs_m = np.clip(g_a - 5.0 * np.log10(np.maximum(lum_dist, 10.0) * 1e5), -29.0, -21.0)
    recs["absMag100"] = np.rint(abs_m * 100.0).astype(np.int16)

    meta = write_wrgx(DATA_DIR / "gaia_dr4_quasars.bin", recs, flags=FLAG_QUASAR)
    print(f"  -> gaia_dr4_quasars.bin: {meta['count']:,} quasars ({meta['bytes']/1e6:.2f} MB, max {meta['maxDistMly']} Mly)", flush=True)
    return {
        "id": "gaia_dr4_quasars",
        "name": "ESA Gaia DR4 Quasars (AGN Horizon)",
        "file": "gaia_dr4_quasars.bin",
        "minCamMly": 60.0,
        "isQuasar": True,
        **meta,
    }


# ============================================================================
# 5. OpenNGC Named 3D Galaxies (cross-matched with CF4/2MRS -> galaxies_named.json)
# ============================================================================
def build_named_ngc_galaxies(
    cf4_ra: np.ndarray, cf4_dec: np.ndarray, cf4_dist: np.ndarray,
    mrs_ra: np.ndarray, mrs_dec: np.ndarray, mrs_dist: np.ndarray,
) -> int:
    print("\n=== [5/5] OpenNGC Named 3D Galaxies (Finder + 3D Close-Up) ===", flush=True)
    fp = download_cached(
        "openngc.csv",
        "https://raw.githubusercontent.com/mattiaverga/OpenNGC/master/database_files/NGC.csv",
        timeout=60,
    )

    # Build fast spatial lookup arrays (unit vectors) for CF4 direct distances (highest accuracy!) + 2MRS fallback
    def to_unit(ra_a, dec_a):
        rr, dr = ra_a * DEG2RAD, dec_a * DEG2RAD
        return np.column_stack([np.cos(dr) * np.cos(rr), np.cos(dr) * np.sin(rr), np.sin(dr)])

    cf4_u = to_unit(cf4_ra, cf4_dec)
    mrs_u = to_unit(mrs_ra, mrs_dec)
    # Also build RA-bin index (360 bins of 1 deg) for instant nearest-neighbor matching
    cf4_bins: list[list[int]] = [[] for _ in range(360)]
    for idx, r in enumerate(cf4_ra):
        cf4_bins[int(r) % 360].append(idx)
    mrs_bins: list[list[int]] = [[] for _ in range(360)]
    for idx, r in enumerate(mrs_ra):
        mrs_bins[int(r) % 360].append(idx)

    def match_dist_mpc(ra: float, dec: float) -> float | None:
        rr, dr = ra * DEG2RAD, dec * DEG2RAD
        vx, vy, vz = math.cos(dr) * math.cos(rr), math.cos(dr) * math.sin(rr), math.sin(dr)
        b0 = int(ra) % 360
        cos_tol = math.cos(0.035 * DEG2RAD)  # ~2 arcmin match
        for bins, uarr, darr in ((cf4_bins, cf4_u, cf4_dist), (mrs_bins, mrs_u, mrs_dist)):
            best_dot = cos_tol
            best_d = None
            for b in ((b0 - 1) % 360, b0, (b0 + 1) % 360):
                for idx in bins[b]:
                    dot = vx * uarr[idx, 0] + vy * uarr[idx, 1] + vz * uarr[idx, 2]
                    if dot > best_dot:
                        best_dot = dot
                        best_d = float(darr[idx])
            if best_d is not None:
                return best_d
        return None

    galaxies: list[dict] = []
    with open(fp, "r", encoding="utf-8", errors="replace") as f:
        reader = csv.DictReader(f, delimiter=";")
        for row in reader:
            if row.get("Type") != "G":
                continue
            name_raw = (row.get("Name") or "").strip()
            if not name_raw:
                continue
            ra = hms_to_deg(row.get("RA") or "")
            dec = dms_to_deg(row.get("Dec") or "")
            if ra is None or dec is None:
                continue

            # Pretty name: NGC1300 -> NGC 1300, IC0342 -> IC 342
            if name_raw.startswith("NGC"):
                pretty = f"NGC {int(name_raw[3:])}" if name_raw[3:].isdigit() else name_raw
            elif name_raw.startswith("IC"):
                pretty = f"IC {int(name_raw[2:])}" if name_raw[2:].isdigit() else name_raw
            else:
                pretty = name_raw

            # Determine accurate 3D distance: 1) CF4/2MRS direct match, 2) OpenNGC Redshift/RadVel
            dist_mpc = match_dist_mpc(ra, dec)
            if dist_mpc is None:
                z_str = (row.get("Redshift") or "").strip()
                rv_str = (row.get("RadVel") or "").strip()
                if z_str:
                    try:
                        zv = float(z_str)
                        if 0.0005 < zv < 0.5:
                            dist_mpc = z_to_comoving_mpc(zv)
                    except ValueError:
                        pass
                if dist_mpc is None and rv_str:
                    try:
                        rv = float(rv_str)
                        if 150.0 < rv < 120000.0:
                            dist_mpc = z_to_comoving_mpc(rv / 299792.458)
                    except ValueError:
                        pass
            if dist_mpc is None or dist_mpc < 0.2 or dist_mpc > 900.0:
                continue

            # Magnitude (prefer V-Mag, fallback B-Mag)
            mag = 14.5
            for mcol in ("V-Mag", "B-Mag"):
                mv = (row.get(mcol) or "").strip()
                if mv:
                    try:
                        mag = float(mv)
                        break
                    except ValueError:
                        pass

            # Physical diameter (kly) & real 3D inclination from MajAx / MinAx (arcmin)
            maj_arcmin = 1.5
            min_arcmin = 1.0
            try:
                if (row.get("MajAx") or "").strip():
                    maj_arcmin = max(0.2, float(row["MajAx"]))
                if (row.get("MinAx") or "").strip():
                    min_arcmin = max(0.1, float(row["MinAx"]))
                else:
                    min_arcmin = maj_arcmin * 0.65
            except ValueError:
                pass

            ratio = max(0.12, min(1.0, min_arcmin / max(maj_arcmin, 0.1)))
            inc_deg = round(math.degrees(math.acos(ratio)), 1)
            pa_deg = 0.0
            try:
                if (row.get("PosAng") or "").strip():
                    pa_deg = float(row["PosAng"])
            except ValueError:
                pass

            dist_mly = dist_mpc * MPC_TO_MLY
            diam_kly = round(max(12.0, min(420.0, (maj_arcmin / 60.0) * DEG2RAD * dist_mly * 1000.0)), 1)
            hubble = (row.get("Hubble") or "").strip() or "S"
            mcode = parse_hubble_morph(hubble)
            messier = (row.get("M") or "").strip()
            messier_str = f"M{int(messier)}" if messier.isdigit() else ""
            common = (row.get("Common names") or "").split(",")[0].strip()
            con = (row.get("Const") or "").strip()

            rec = {
                "id": name_raw.lower(),
                "name": pretty,
                "hubble": hubble,
                "morphCode": mcode,
                "ra": round(ra, 4),
                "dec": round(dec, 4),
                "distMly": round(dist_mly, 2),
                "diamKly": diam_kly,
                "incDeg": inc_deg,
                "paDeg": round(pa_deg, 1),
                "mag": round(mag, 2),
            }
            if common:
                rec["commonName"] = common
            if messier_str:
                rec["messier"] = messier_str
            if con:
                rec["con"] = con
            galaxies.append(rec)

    # Keep brightest / best 6,500 named galaxies sorted by apparent brightness (so all Messier + iconic NGC/IC are included!)
    galaxies.sort(key=lambda g: (0 if g.get("messier") or g.get("commonName") else 1, g["mag"]))
    galaxies = galaxies[:6500]
    NAMED_OUT.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "version": 1,
        "catalog": "OpenNGC + Cosmicflows-4 + 2MRS Named 3D Galaxies",
        "count": len(galaxies),
        "galaxies": galaxies,
    }
    NAMED_OUT.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"  -> {NAMED_OUT.name}: {len(galaxies):,} named galaxies ({NAMED_OUT.stat().st_size/1024:.1f} KB)", flush=True)
    return len(galaxies)


def main() -> None:
    t0 = time.time()
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    cf4_meta, cf4_ra, cf4_dec, cf4_dist = build_cosmicflows4()
    glade_meta, mrs_ra, mrs_dec, mrs_dist = build_glade_fullsky()
    sdss_meta = build_sdss_deep()
    qso_meta = build_gaia_dr4_quasars()
    named_count = build_named_ngc_galaxies(cf4_ra, cf4_dec, cf4_dist, mrs_ra, mrs_dec, mrs_dist)

    chunks = [cf4_meta, glade_meta, sdss_meta, qso_meta]
    total_galaxies = sum(c["count"] for c in chunks)
    total_bytes = sum(c["bytes"] for c in chunks)

    manifest = {
        "version": 1,
        "format": "WRGX-v1",
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "totalGalaxies": total_galaxies,
        "totalBytes": total_bytes,
        "namedGalaxies": named_count,
        "sources": [
            "Cosmicflows-4 (Tully et al. 2023)",
            "2MRS + GLADE Full-Sky Catalog",
            "SDSS DR18 Deep Spectroscopic Survey",
            "ESA Gaia DR4 Quasars (qso_candidates)",
            "OpenNGC Named Galaxies",
        ],
        "chunks": chunks,
    }
    (DATA_DIR / "galaxies_manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(
        f"\nALL DONE in {time.time() - t0:.1f}s! "
        f"{total_galaxies:,} real 3D galaxies & quasars ({total_bytes/1e6:.2f} MB) + {named_count:,} named NGC/IC galaxies!",
        flush=True,
    )


if __name__ == "__main__":
    main()
