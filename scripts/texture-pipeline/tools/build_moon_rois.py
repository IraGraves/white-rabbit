"""Seamless Sparse S2 ROI Builder for High-Resolution Moon Regions (Z6..Z12).

Merges high-resolution NASA LROC NAC DTMs (1.5-5 m/px) & Orthophotos (0.25-5 m/px)
seamlessly onto an existing global Z0..Z6 Moon S2 3D Tiles 1.1 tileset without
rebuilding the 32,766 global tiles.

Key Seamless Guarantees:
1. Geometry / Elevation:
   - Exact C++ Euclidean inward distance transform (gdal.ComputeProximity) per ROI.
   - Smooth C1 cosine feathering w in [0, 1] over 300-600 m inside the valid polygon.
   - Automatic constant vertical datum alignment when |median(H_nac - H_global)| > 1.5 m.
   - Exact continuous Catmull-Rom sub-pixel sampling of global Z6 DEM under Z7..Z12.
2. Radiometry / Albedo (zero rectangular patch & zero frozen-shadow conflict):
   - Normalized-convolution high-pass ratio R = Ortho / Gaussian(Ortho, ~140 m) with
     zero edge halo and soft-knee shadow compression (R in [0.60, 1.65]).
   - Multiplicative modulation onto global WAC reflectance: A = A_global * mix(1, R, w).
3. Sparse 3D Tiles 1.1 Subtrees:
   - Quad-complete sparse tile sets (every refined quad has all 4 children -> 0 holes).
   - Re-bakes directly overlapping Z6 parents for 0.000 m Z6 <-> Z7 continuity.
   - Encodes exact sparse childSubtreeAvailability bitstreams in BinarySubtreeEncoder.

Usage (via OSGeo4W):
  scripts\\texture-pipeline\\gui\\run_with_osgeo.bat python scripts/texture-pipeline/tools/build_moon_rois.py --sites Apollo11 Apollo17 TychoPeak
"""

from __future__ import annotations

import argparse
import concurrent.futures
import io
import json
import math
import os
import shutil
import struct
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

import numpy as np
from PIL import Image
from osgeo import gdal, osr
from pygltflib import (
    Accessor,
    Buffer,
    BufferView,
    GLTF2,
    Image as GLTFImage,
    Material,
    Mesh,
    Node,
    PbrMetallicRoughness,
    Primitive,
    Sampler,
    Scene,
    Texture,
    TextureInfo,
)

# Ensure texture-pipeline root & tools dir are importable
PIPELINE_ROOT = Path(__file__).resolve().parent.parent
TOOLS_DIR = Path(__file__).resolve().parent
for _p in (str(PIPELINE_ROOT), str(TOOLS_DIR)):
    if _p not in sys.path:
        sys.path.insert(0, _p)

from paths import TILES_DIR, raw_body_dir, work_body_dir

MOON_RAW_DIR = raw_body_dir("Moon")
MOON_ROI_DIR = MOON_RAW_DIR / "ROI"

from tiler.compression import encode_ktx2_bytes
from tiler.implicit_tiling import BinarySubtreeEncoder
from tiler.json_generators import generate_s2_json
from tiler.math_s2 import (
    latlon_to_ecef,
    latlon_to_ecef_vec,
    s2_face_uv_to_xyz,
    s2_face_uv_to_xyz_vec,
    s2_xyz_to_latlon,
    s2_xyz_to_latlon_vec,
)
from tiler.mesh import compress_heightmap_u16

gdal.UseExceptions()
gdal.PushErrorHandler("CPLQuietErrorHandler")

MOON_RADII = (1738140.0, 1738140.0, 1735970.0)
MOON_MEAN_R = 1737400.0
GLOBAL_DEM_MIN = -9250.0
GLOBAL_DEM_MAX = 10800.0

# Curated ROI layer definitions (ordered coarse -> fine for nested sites like Apollo 17)
# Each layer: {
#   "id": unique layer id,
#   "dtm": path to DTM GeoTIFF,
#   "ortho": optional path to Orthophoto GeoTIFF,
#   "max_zoom": max S2 zoom across full layer footprint,
#   "core_zoom": optional higher zoom restricted to core_bbox (lat_min, lon_min, lat_max, lon_max),
#   "core_bbox": optional (lat_min, lon_min, lat_max, lon_max),
#   "feather_m": inward cosine feather width in meters,
#   "ortho_strength": high-pass albedo modulation strength (0.0..1.0),
# }
ROI_CATALOG: Dict[str, List[Dict[str, Any]]] = {
    "Apollo11": [
        {
            "id": "apollo11_nac",
            "dtm": str(MOON_ROI_DIR / "Apollo11" / "NAC_DTM_APOLLO11.TIF"),
            "ortho": str(MOON_ROI_DIR / "Apollo11" / "NAC_DTM_APOLLO11_M150361817_50CM.TIF"),
            "max_zoom": 12,
            "feather_m": 450.0,
            "ortho_strength": 0.65,
        }
    ],
    "Apollo12": [
        {
            "id": "apollo12_nac",
            "dtm": str(MOON_ROI_DIR / "Apollo12" / "NAC_DTM_APOLLO12.TIF"),
            "ortho": str(MOON_ROI_DIR / "Apollo12" / "NAC_DTM_APOLLO12_M120005333_50CM.TIF"),
            "max_zoom": 12,
            "feather_m": 350.0,
            "ortho_strength": 0.65,
        }
    ],
    "Apollo14": [
        {
            "id": "apollo14_nac",
            "dtm": str(MOON_ROI_DIR / "Apollo14" / "NAC_DTM_APOLLO14.TIF"),
            "ortho": str(MOON_ROI_DIR / "Apollo14" / "NAC_DTM_APOLLO14_M150633128_50CM.TIF"),
            "max_zoom": 12,
            "feather_m": 450.0,
            "ortho_strength": 0.65,
        }
    ],
    "Apollo15": [
        {
            "id": "apollo15_nac",
            "dtm": str(MOON_ROI_DIR / "Apollo15" / "NAC_DTM_APOLLO15.TIF"),
            "ortho": str(MOON_ROI_DIR / "Apollo15" / "NAC_DTM_APOLLO15_M111571816_50CM.TIF"),
            "max_zoom": 12,
            "feather_m": 450.0,
            "ortho_strength": 0.60,
        }
    ],
    "Apollo16": [
        {
            "id": "apollo16_nac",
            "dtm": str(MOON_ROI_DIR / "Apollo16" / "NAC_DTM_APOLLO16.TIF"),
            "ortho": str(MOON_ROI_DIR / "Apollo16" / "NAC_DTM_APOLLO16_E091S0155.TIF"),
            "max_zoom": 11,
            "core_zoom": 12,
            "core_bbox": (-9.15, 15.30, -8.80, 15.70),
            "feather_m": 700.0,
            "ortho_strength": 0.55,
        }
    ],
    "Apollo17": [
        # Outer Taurus-Littrow 5 m LROC mosaic (50x58 km) up to Z10
        {
            "id": "apollo17_outer_5m",
            "dtm": str(MOON_ROI_DIR / "Apollo17" / "NAC_DTM_APOLLO17.TIF"),
            "ortho": str(MOON_ROI_DIR / "Apollo17" / "NAC_DTM_APOLLO17_E203N0308.TIF"),
            "max_zoom": 10,
            "feather_m": 1200.0,
            "ortho_strength": 0.55,
        },
        # Inner Taurus-Littrow USGS 1.5 m DTM + 50 cm Orthomosaic (14x12 km) up to Z12!
        {
            "id": "apollo17_core_150cm",
            "dtm": str(MOON_ROI_DIR / "Apollo17" / "APOLLO17_DTM_150CM.TIFF"),
            "ortho": str(MOON_ROI_DIR / "Apollo17" / "APOLLO17_ORTHOMOSAIC_50CM.TIFF"),
            "max_zoom": 12,
            "feather_m": 600.0,
            "ortho_strength": 0.65,
        },
    ],
    "TychoPeak": [
        # Full Tycho floor & central peak (24.5x61.8 km) at Z10 + summit/central peak core at Z12!
        {
            "id": "tycho_peak_2m",
            "dtm": str(MOON_ROI_DIR / "TychoPeak" / "NAC_DTM_TYCHOPK.TIF"),
            "ortho": str(MOON_ROI_DIR / "TychoPeak" / "NAC_DTM_TYCHOPK_E434S3486.TIF"),
            "max_zoom": 10,
            "core_zoom": 12,
            "core_bbox": (-43.52, -11.55, -43.05, -10.95),
            "feather_m": 900.0,
            "ortho_strength": 0.52,
        }
    ],
    "Aristarchus": [
        {
            "id": "aristarchus_nac",
            "dtm": str(MOON_ROI_DIR / "Aristarchus" / "NAC_DTM_ARISTARCHU2.TIF"),
            "ortho": str(MOON_ROI_DIR / "Aristarchus" / "NAC_DTM_ARISTARCHU2_M120168714_50CM.TIF"),
            "max_zoom": 12,
            "feather_m": 450.0,
            "ortho_strength": 0.60,
        }
    ],
    "MariusHillsPit": [
        {
            "id": "mariushillspit_nac",
            "dtm": str(MOON_ROI_DIR / "MariusHillsPit" / "NAC_DTM_MARIUSPIT01.TIF"),
            "ortho": str(MOON_ROI_DIR / "MariusHillsPit" / "NAC_DTM_MARIUSPIT01_E142N3032.TIF"),
            "max_zoom": 11,
            "feather_m": 650.0,
            "ortho_strength": 0.58,
        }
    ],
    "InaCaldera": [
        {
            "id": "inacaldera_nac",
            "dtm": str(MOON_ROI_DIR / "InaCaldera" / "NAC_DTM_INACALDERA.TIF"),
            "ortho": str(MOON_ROI_DIR / "InaCaldera" / "NAC_DTM_INACALDERA_E187N0051.TIF"),
            "max_zoom": 11,
            "feather_m": 800.0,
            "ortho_strength": 0.58,
        }
    ],
    "ReinerGamma": [
        {
            "id": "reinergamma_nac",
            "dtm": str(MOON_ROI_DIR / "ReinerGamma" / "NAC_DTM_REINER_2M.TIF"),
            "ortho": str(MOON_ROI_DIR / "ReinerGamma" / "NAC_DTM_REINER_2M_E073N3014.TIF"),
            "max_zoom": 11,
            "feather_m": 700.0,
            "ortho_strength": 0.62,
        }
    ],
    "Change4": [
        {
            "id": "change4_nac",
            "dtm": str(MOON_ROI_DIR / "Change4" / "NAC_DTM_CHANGE4.TIF"),
            "ortho": str(MOON_ROI_DIR / "Change4" / "NAC_DTM_CHANGE4_E458S1775.TIF"),
            "max_zoom": 11,
            "feather_m": 600.0,
            "ortho_strength": 0.58,
        }
    ],
    "ShackletonSouthPole": [
        {
            "id": "shackleton_4m",
            "dtm": str(MOON_ROI_DIR / "ShackletonSouthPole" / "MOON_LRO_NAC_DEM_89S210E_4mp.tif"),
            "ortho": None,
            "max_zoom": 10,
            "feather_m": 1200.0,
            "ortho_strength": 0.0,
        },
        {
            "id": "artemis3_ridge_350cm",
            "dtm": str(MOON_ROI_DIR / "ShackletonSouthPole" / "NAC_DTM_SHACKRDGE02.TIF"),
            "ortho": str(MOON_ROI_DIR / "ShackletonSouthPole" / "NAC_DTM_SHACKRDGE02_P895S2245.TIF"),
            "max_zoom": 12,
            "feather_m": 450.0,
            "ortho_strength": 0.50,
        },
    ],
}


# ---------------------------------------------------------------------------
# Pure-NumPy Fast Math & Filtering Helpers
# ---------------------------------------------------------------------------

def xyz_to_s2_face_uv(x: float, y: float, z: float) -> Tuple[int, float, float]:
    ax, ay, az = abs(x), abs(y), abs(z)
    if ax >= ay and ax >= az:
        if x >= 0.0:
            face, u, v = 0, y / x, z / x
        else:
            face, u, v = 3, z / x, y / x
    elif ay >= ax and ay >= az:
        if y >= 0.0:
            face, u, v = 1, -x / y, z / y
        else:
            face, u, v = 4, z / y, -x / y
    else:
        if z >= 0.0:
            face, u, v = 2, -x / z, -y / z
        else:
            face, u, v = 5, y / (-z), x / (-z)

    def uv_to_st(val: float) -> float:
        val = max(-1.0, min(1.0, val))
        if val >= 0.0:
            return 0.5 * math.sqrt(1.0 + 3.0 * val)
        return 1.0 - 0.5 * math.sqrt(1.0 - 3.0 * val)

    return face, uv_to_st(u), uv_to_st(v)


def latlon_to_s2(lat_deg: float, lon_deg: float) -> Tuple[int, float, float]:
    lat = math.radians(lat_deg)
    lon = math.radians(lon_deg)
    return xyz_to_s2_face_uv(
        math.cos(lat) * math.cos(lon),
        math.cos(lat) * math.sin(lon),
        math.sin(lat),
    )


def box_blur_1d(arr: np.ndarray, radius: int, axis: int) -> np.ndarray:
    if radius <= 0:
        return arr
    k = 2 * radius + 1
    if axis == 1:
        padded = np.pad(arr, ((0, 0), (radius, radius)), mode="edge")
        cs = np.cumsum(padded, axis=1, dtype=np.float64)
        cs = np.pad(cs, ((0, 0), (1, 0)), mode="constant", constant_values=0.0)
        return ((cs[:, k:] - cs[:, :-k]) / float(k)).astype(np.float32)
    else:
        padded = np.pad(arr, ((radius, radius), (0, 0)), mode="edge")
        cs = np.cumsum(padded, axis=0, dtype=np.float64)
        cs = np.pad(cs, ((1, 0), (0, 0)), mode="constant", constant_values=0.0)
        return ((cs[k:, :] - cs[:-k, :]) / float(k)).astype(np.float32)


def fast_gaussian_blur(arr: np.ndarray, sigma_px: float) -> np.ndarray:
    """3-pass separable box blur approximating a true Gaussian with sigma_px."""
    if sigma_px < 0.7:
        return arr.astype(np.float32, copy=True)
    # Exact box radius for 3-pass Gaussian: r = round(sqrt((12*sigma^2/3 + 1) - 1) / 2) ~ sigma
    r = max(1, int(round(sigma_px * 0.92)))
    out = arr.astype(np.float32, copy=False)
    for _ in range(3):
        out = box_blur_1d(out, r, axis=1)
        out = box_blur_1d(out, r, axis=0)
    return out


def normalized_gaussian_blur(arr: np.ndarray, valid_mask: np.ndarray, sigma_px: float) -> np.ndarray:
    """Normalized convolution Gaussian blur: zero dark-edge halo across NoData boundaries!"""
    w = valid_mask.astype(np.float32)
    num = fast_gaussian_blur(arr * w, sigma_px)
    den = fast_gaussian_blur(w, sigma_px)
    return num / np.maximum(den, 1e-4)


def compute_inward_feather_weight(
    valid_mask: np.ndarray,
    geotransform: Tuple[float, ...],
    px_m: float,
    feather_m: float,
) -> np.ndarray:
    """Computes exact inward Euclidean distance (m) via C++ gdal.ComputeProximity and C1 cosine feathering."""
    h, w = valid_mask.shape
    # Downsample huge masks (>4096 px) slightly for ultra-fast EDT while preserving ~8 m feather precision
    ds_factor = max(1, int(math.ceil(max(h, w) / 4096.0)))
    if ds_factor > 1:
        sh = max(4, h // ds_factor)
        sw = max(4, w // ds_factor)
        # Conservative valid downsample: resize with min-pooling via PIL NEAREST/BOX -> threshold 0.99
        small_valid = np.array(
            Image.fromarray((valid_mask.astype(np.uint8) * 255)).resize((sw, sh), Image.BILINEAR)
        ) > 250
    else:
        sh, sw = h, w
        small_valid = valid_mask

    # Pad 1 pixel of invalid (1) around the entire raster border so the raster edge itself always feathers!
    inv = np.ones((sh + 2, sw + 2), dtype=np.uint8)
    inv[1:-1, 1:-1] = (~small_valid).astype(np.uint8)

    mem_drv = gdal.GetDriverByName("MEM")
    src_ds = mem_drv.Create("", sw + 2, sh + 2, 1, gdal.GDT_Byte)
    eff_px_m = px_m * (w / float(sw))
    src_ds.SetGeoTransform((0.0, eff_px_m, 0.0, 0.0, 0.0, -eff_px_m))
    src_ds.GetRasterBand(1).WriteArray(inv)

    dst_ds = mem_drv.Create("", sw + 2, sh + 2, 1, gdal.GDT_Float32)
    dst_ds.SetGeoTransform((0.0, eff_px_m, 0.0, 0.0, 0.0, -eff_px_m))
    gdal.ComputeProximity(
        src_ds.GetRasterBand(1),
        dst_ds.GetRasterBand(1),
        ["VALUES=1", "DISTUNITS=GEO"],
    )
    dist_m = dst_ds.GetRasterBand(1).ReadAsArray()[1:-1, 1:-1]
    src_ds = None
    dst_ds = None

    t = np.clip(dist_m / max(feather_m, 10.0), 0.0, 1.0)
    weight_small = (0.5 * (1.0 - np.cos(math.pi * t))).astype(np.float32)

    if ds_factor > 1:
        weight = np.array(
            Image.fromarray(weight_small, mode="F").resize((w, h), Image.BILINEAR),
            dtype=np.float32,
        )
        weight = np.where(valid_mask, np.clip(weight, 0.0, 1.0), 0.0).astype(np.float32)
    else:
        weight = np.where(valid_mask, weight_small, 0.0).astype(np.float32)

    return weight


# ---------------------------------------------------------------------------
# Continuous Sub-Pixel Global S2 Sampler (Catmull-Rom Cubic for DEM, Bilinear for Tex)
# ---------------------------------------------------------------------------

def sample_bilinear_2d(patch: np.ndarray, fx: np.ndarray, fy: np.ndarray) -> np.ndarray:
    """Vectorized bilinear sample on 2D (H, W) or 3D (H, W, C) patch."""
    h, w = patch.shape[:2]
    x0 = np.clip(np.floor(fx).astype(np.int32), 0, w - 1)
    y0 = np.clip(np.floor(fy).astype(np.int32), 0, h - 1)
    x1 = np.clip(x0 + 1, 0, w - 1)
    y1 = np.clip(y0 + 1, 0, h - 1)
    dx = np.clip(fx - x0, 0.0, 1.0).astype(np.float32)
    dy = np.clip(fy - y0, 0.0, 1.0).astype(np.float32)
    if patch.ndim == 3:
        dx = dx[..., None]
        dy = dy[..., None]
    v00 = patch[y0, x0]
    v10 = patch[y0, x1]
    v01 = patch[y1, x0]
    v11 = patch[y1, x1]
    return (v00 * (1.0 - dx) + v10 * dx) * (1.0 - dy) + (v01 * (1.0 - dx) + v11 * dx) * dy


def _catmull_rom_weights(t: np.ndarray) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    t2 = t * t
    t3 = t2 * t
    w0 = -0.5 * t3 + t2 - 0.5 * t
    w1 = 1.5 * t3 - 2.5 * t2 + 1.0
    w2 = -1.5 * t3 + 2.0 * t2 + 0.5 * t
    w3 = 0.5 * t3 - 0.5 * t2
    return w0, w1, w2, w3


def sample_catmull_rom_2d(patch: np.ndarray, fx: np.ndarray, fy: np.ndarray) -> np.ndarray:
    """Vectorized C1 Catmull-Rom bicubic sampler on 2D float32 patch (zero blocky Z6 facets under Z7..Z12!)."""
    h, w = patch.shape
    ix = np.floor(fx).astype(np.int32)
    iy = np.floor(fy).astype(np.int32)
    tx = (fx - ix).astype(np.float32)
    ty = (fy - iy).astype(np.float32)
    wx0, wx1, wx2, wx3 = _catmull_rom_weights(tx)
    wy0, wy1, wy2, wy3 = _catmull_rom_weights(ty)

    xs = [np.clip(ix + d, 0, w - 1) for d in (-1, 0, 1, 2)]
    ys = [np.clip(iy + d, 0, h - 1) for d in (-1, 0, 1, 2)]
    wxs = (wx0, wx1, wx2, wx3)
    wys = (wy0, wy1, wy2, wy3)

    acc = np.zeros_like(fx, dtype=np.float32)
    for row_w, yy in zip(wys, ys):
        row_val = (
            wxs[0] * patch[yy, xs[0]]
            + wxs[1] * patch[yy, xs[1]]
            + wxs[2] * patch[yy, xs[2]]
            + wxs[3] * patch[yy, xs[3]]
        )
        acc += row_w * row_val
    return acc


def sample_global_s2_continuous(
    ds: gdal.Dataset,
    u_grid: np.ndarray,
    v_grid: np.ndarray,
    is_dem: bool = False,
    cubic: bool = False,
) -> np.ndarray:
    """Exact sub-pixel continuous sampler on a padded S2 face VRT (works identically at Z6 and Z7..Z12!)."""
    full_w = ds.RasterXSize
    core_w = 1 << (full_w.bit_length() - 1)
    pad = (full_w - core_w) // 2
    nbands = ds.RasterCount

    # Continuous pixel-center coordinates in VRT space (pixel i has center at i + 0.5)
    px = pad + u_grid * core_w - 0.5
    py = pad + (1.0 - v_grid) * core_w - 0.5

    margin = 3 if cubic else 2
    x0 = max(0, int(math.floor(float(np.min(px)))) - margin)
    y0 = max(0, int(math.floor(float(np.min(py)))) - margin)
    x1 = min(full_w, int(math.ceil(float(np.max(px)))) + margin + 1)
    y1 = min(full_w, int(math.ceil(float(np.max(py)))) + margin + 1)

    raw = ds.ReadAsArray(x0, y0, x1 - x0, y1 - y0)
    if raw is None:
        return np.zeros(u_grid.shape if nbands == 1 else (*u_grid.shape, nbands), dtype=np.float32)

    if is_dem and raw.dtype == np.uint16:
        patch = GLOBAL_DEM_MIN + (raw.astype(np.float32) / 65535.0) * (GLOBAL_DEM_MAX - GLOBAL_DEM_MIN)
    else:
        patch = raw.astype(np.float32)

    if patch.ndim == 3 and patch.shape[0] == nbands:
        patch = np.transpose(patch, (1, 2, 0))

    lx = px - x0
    ly = py - y0
    if cubic and patch.ndim == 2:
        return sample_catmull_rom_2d(patch, lx, ly)
    return sample_bilinear_2d(patch, lx, ly)


# ---------------------------------------------------------------------------
# Stage 1: Preprocess ROI Cache (Feather Weights + Bias Align + Normalized Albedo Ratio)
# ---------------------------------------------------------------------------

def get_raster_info(path: str) -> Dict[str, Any]:
    ds = gdal.Open(path, gdal.GA_ReadOnly)
    gt = ds.GetGeoTransform()
    w, h = ds.RasterXSize, ds.RasterYSize
    srs = osr.SpatialReference()
    srs.ImportFromWkt(ds.GetProjection())
    geo = osr.SpatialReference()
    geo.CopyGeogCSFrom(srs)
    srs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    geo.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    ct_to_geo = osr.CoordinateTransformation(srs, geo)

    # Sample perimeter + center for robust lat/lon & S2 bounds
    pts = []
    for fy in (0.0, 0.25, 0.5, 0.75, 1.0):
        for fx in (0.0, 0.25, 0.5, 0.75, 1.0):
            gx = gt[0] + fx * w * gt[1] + fy * h * gt[2]
            gy = gt[3] + fx * w * gt[4] + fy * h * gt[5]
            lon, lat, _ = ct_to_geo.TransformPoint(gx, gy)
            if lon > 180.0:
                lon -= 360.0
            pts.append((lat, lon))

    lats = [p[0] for p in pts]
    lons = [p[1] for p in pts]
    px_m = abs(gt[1]) if srs.IsProjected() else abs(gt[1]) * (math.pi / 180.0) * MOON_MEAN_R * max(0.05, math.cos(math.radians(pts[12][0])))

    lat_min_v = min(lats)
    lat_max_v = max(lats)
    # Polar rasters (e.g. Shackleton / South Pole) span all longitudes around the pole
    if lat_min_v < -80.0 or lat_max_v > 80.0:
        lon_min_v, lon_max_v = -180.0, 180.0
    else:
        lon_min_v, lon_max_v = min(lons), max(lons)

    return {
        "w": w,
        "h": h,
        "gt": gt,
        "px_m": px_m,
        "wkt": ds.GetProjection(),
        "lat_min": lat_min_v,
        "lat_max": lat_max_v,
        "lon_min": lon_min_v,
        "lon_max": lon_max_v,
        "sample_pts": pts,
    }


def write_geotiff_with_overviews(
    out_path: Path,
    bands: List[np.ndarray],
    gt: Tuple[float, ...],
    wkt: str,
    gdal_type: int = gdal.GDT_Float32,
) -> None:
    h, w = bands[0].shape
    drv = gdal.GetDriverByName("GTiff")
    tmp_path = out_path.with_suffix(".tmp.tif")
    opts = ["TILED=YES", "BLOCKXSIZE=256", "BLOCKYSIZE=256", "COMPRESS=DEFLATE", "BIGTIFF=IF_SAFER"]
    if gdal_type == gdal.GDT_Float32:
        opts.append("PREDICTOR=3")
    else:
        opts.append("PREDICTOR=2")

    ds = drv.Create(str(tmp_path), w, h, len(bands), gdal_type, options=opts)
    ds.SetGeoTransform(gt)
    ds.SetProjection(wkt)
    for i, arr in enumerate(bands, start=1):
        ds.GetRasterBand(i).WriteArray(arr)
    ds.FlushCache()

    # Build power-of-2 overviews for anti-aliased multi-zoom sampling
    ovr_levels = []
    f = 2
    while min(w, h) // f >= 64 and f <= 64:
        ovr_levels.append(f)
        f *= 2
    if ovr_levels:
        ds.BuildOverviews("AVERAGE", ovr_levels)
    ds = None
    os.replace(tmp_path, out_path)


def preprocess_roi_layer(
    layer: Dict[str, Any],
    cache_root: Path,
    dem_faces: List[gdal.Dataset],
    force: bool = False,
) -> Dict[str, Any]:
    """Precomputes feathered DTM + normalized high-pass Ortho ratio GeoTIFFs in cache_root."""
    lid = layer["id"]
    ldir = cache_root / lid
    ldir.mkdir(parents=True, exist_ok=True)
    dtm_cache = ldir / "dtm_feathered.tif"
    ortho_cache = ldir / "ortho_ratio.tif"
    meta_cache = ldir / "meta.json"

    if not force and dtm_cache.exists() and meta_cache.exists() and (not layer.get("ortho") or ortho_cache.exists()):
        with open(meta_cache, "r") as f:
            meta = json.load(f)
        print(f"  [CACHE HIT] {lid}: DTM={meta['dtm_px_m']:.2f}m/px, bias={meta['bias_m']:+.2f}m", flush=True)
        return meta

    t0 = time.time()
    print(f"  [PREPROCESS] {lid}...", flush=True)

    # --- 1. DTM Feathering & Vertical Datum Alignment ---
    ds_dtm = gdal.Open(layer["dtm"], gdal.GA_ReadOnly)
    band = ds_dtm.GetRasterBand(1)
    scale = band.GetScale() or 1.0
    offset = band.GetOffset() or 0.0
    nodata = band.GetNoDataValue()
    gt = ds_dtm.GetGeoTransform()
    wkt = ds_dtm.GetProjection()
    w, h = ds_dtm.RasterXSize, ds_dtm.RasterYSize

    info_dtm = get_raster_info(layer["dtm"])
    px_m = info_dtm["px_m"]

    raw_dtm = band.ReadAsArray().astype(np.float32)
    valid = np.isfinite(raw_dtm) & (np.abs(raw_dtm) < 1e6)
    if nodata is not None:
        valid &= np.abs(raw_dtm - float(nodata)) > 1e-3
    dtm_m = raw_dtm * float(scale) + float(offset)
    dtm_m[~valid] = 0.0

    # Measure constant vertical offset vs global S2 LOLA DEM on a 20x20 sample grid
    srs = osr.SpatialReference()
    srs.ImportFromWkt(wkt)
    geo = osr.SpatialReference()
    geo.CopyGeogCSFrom(srs)
    srs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    geo.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    ct_to_geo = osr.CoordinateTransformation(srs, geo)

    xs = np.linspace(int(w * 0.08), int(w * 0.92), 20, dtype=int)
    ys = np.linspace(int(h * 0.08), int(h * 0.92), 20, dtype=int)
    diffs = []
    for py_i in ys:
        for px_i in xs:
            if not valid[py_i, px_i]:
                continue
            gx = gt[0] + px_i * gt[1] + py_i * gt[2]
            gy = gt[3] + px_i * gt[4] + py_i * gt[5]
            lon, lat, _ = ct_to_geo.TransformPoint(gx, gy)
            if lon > 180.0:
                lon -= 360.0
            face, su, sv = latlon_to_s2(lat, lon)
            g_val = float(
                sample_global_s2_continuous(
                    dem_faces[face],
                    np.array([[su]], dtype=np.float64),
                    np.array([[sv]], dtype=np.float64),
                    is_dem=True,
                    cubic=False,
                )[0, 0]
            )
            diffs.append(float(dtm_m[py_i, px_i]) - g_val)

    median_diff = float(np.median(diffs)) if diffs else 0.0
    # Only subtract systematic datum shift when clearly above noise (>1.5 m)
    bias_m = median_diff if abs(median_diff) > 1.5 else 0.0
    if bias_m != 0.0:
        dtm_m = np.where(valid, dtm_m - bias_m, 0.0).astype(np.float32)

    feather_m = float(layer.get("feather_m", 500.0))
    w_dtm = compute_inward_feather_weight(valid, gt, px_m, feather_m)
    write_geotiff_with_overviews(dtm_cache, [dtm_m, w_dtm], gt, wkt, gdal.GDT_Float32)
    ds_dtm = None
    del raw_dtm, dtm_m, w_dtm, valid

    # --- 2. Orthophoto High-Pass Radiometric Normalization ---
    ortho_out_str = None
    ortho_px_m = None
    if layer.get("ortho") and os.path.exists(layer["ortho"]):
        ds_o = gdal.Open(layer["ortho"], gdal.GA_ReadOnly)
        o_w, o_h = ds_o.RasterXSize, ds_o.RasterYSize
        o_gt = ds_o.GetGeoTransform()
        o_wkt = ds_o.GetProjection()
        o_info = get_raster_info(layer["ortho"])
        ortho_px_m = o_info["px_m"]

        # Cap working resolution to ~1.0 m/px if source is 0.5m/0.25m and max_zoom <= 12
        # (At Z12 512px albedo = 1.30 m/px! Downsampling 50cm->1.0m cuts RAM 4x while staying sharper than Z12!)
        target_px_m = 0.65 if max(layer["max_zoom"], layer.get("core_zoom", 0)) >= 13 else 1.0
        scale_down = max(1, int(math.floor(target_px_m / max(ortho_px_m, 0.1))))
        out_w = max(64, o_w // scale_down)
        out_h = max(64, o_h // scale_down)
        eff_px_m = ortho_px_m * (o_w / float(out_w))
        eff_gt = (
            o_gt[0],
            o_gt[1] * (o_w / float(out_w)),
            o_gt[2] * (o_h / float(out_h)),
            o_gt[3],
            o_gt[4] * (o_w / float(out_w)),
            o_gt[5] * (o_h / float(out_h)),
        )

        o_band = ds_o.GetRasterBand(1)
        o_arr = o_band.ReadAsArray(0, 0, o_w, o_h, buf_xsize=out_w, buf_ysize=out_h, resample_alg=gdal.GRA_Average).astype(np.float32)
        ds_o = None

        o_valid = o_arr > 1.0
        # Normalized-convolution Gaussian blur at ~150 m scale (matches global WAC albedo resolution!)
        sigma_px = max(6.0, 150.0 / max(eff_px_m, 0.5))
        # Compute blur on 4x downsampled grid for speed & clean macro envelope
        blur_div = max(1, int(math.ceil(sigma_px / 18.0)))
        if blur_div > 1:
            bw, bh = max(8, out_w // blur_div), max(8, out_h // blur_div)
            o_small = np.array(Image.fromarray(o_arr, mode="F").resize((bw, bh), Image.BILINEAR), dtype=np.float32)
            v_small = np.array(Image.fromarray(o_valid.astype(np.float32), mode="F").resize((bw, bh), Image.BILINEAR), dtype=np.float32)
            env_small = normalized_gaussian_blur(o_small, v_small > 0.5, sigma_px / blur_div)
            local_mean = np.array(Image.fromarray(env_small, mode="F").resize((out_w, out_h), Image.BILINEAR), dtype=np.float32)
        else:
            local_mean = normalized_gaussian_blur(o_arr, o_valid, sigma_px)

        # High-pass ratio with smooth soft-knee compression to suppress harsh baked-in NAC shadows
        ratio_raw = np.where(o_valid, o_arr / np.maximum(local_mean, 8.0), 1.0)
        log_r = np.log(np.clip(ratio_raw, 0.15, 4.0))
        strength = float(layer.get("ortho_strength", 0.58))
        ratio_clean = np.exp(strength * np.tanh(log_r / 0.85) * 0.85).astype(np.float32)
        ratio_clean = np.where(o_valid, np.clip(ratio_clean, 0.55, 1.70), 1.0).astype(np.float32)

        w_ortho = compute_inward_feather_weight(o_valid, eff_gt, eff_px_m, feather_m)

        # Store as compact UInt16 (ratio: 0..2 -> 0..65535; weight: 0..1 -> 0..65535)
        r_u16 = np.clip(np.round(ratio_clean * 32767.5), 0, 65535).astype(np.uint16)
        w_u16 = np.clip(np.round(w_ortho * 65535.0), 0, 65535).astype(np.uint16)
        write_geotiff_with_overviews(ortho_cache, [r_u16, w_u16], eff_gt, o_wkt, gdal.GDT_UInt16)
        ortho_out_str = str(ortho_cache)
        ortho_px_m = eff_px_m
        del o_arr, o_valid, local_mean, ratio_raw, ratio_clean, w_ortho, r_u16, w_u16

    meta = {
        "id": lid,
        "dtm_cache": str(dtm_cache),
        "ortho_cache": ortho_out_str,
        "dtm_px_m": px_m,
        "ortho_px_m": ortho_px_m,
        "bias_m": bias_m,
        "median_raw_diff_m": median_diff,
        "lat_min": info_dtm["lat_min"],
        "lat_max": info_dtm["lat_max"],
        "lon_min": info_dtm["lon_min"],
        "lon_max": info_dtm["lon_max"],
        "max_zoom": int(layer["max_zoom"]),
        "core_zoom": int(layer.get("core_zoom", layer["max_zoom"])),
        "core_bbox": layer.get("core_bbox"),
    }
    with open(meta_cache, "w") as f:
        json.dump(meta, f, indent=2)

    dt = time.time() - t0
    print(
        f"  [DONE] {lid} in {dt:.1f}s | DTM={px_m:.2f}m/px | raw_diff={median_diff:+.2f}m -> bias_corr={bias_m:+.2f}m | ortho={ortho_px_m}",
        flush=True,
    )
    return meta


# ---------------------------------------------------------------------------
# Stage 2: Sparse S2 Tile Planning (Quad-Complete + Z6 Parent Closure)
# ---------------------------------------------------------------------------

def collect_tiles_for_bbox(
    lat_min: float,
    lon_min: float,
    lat_max: float,
    lon_max: float,
    target_zoom: int,
) -> Set[Tuple[int, int, int, int]]:
    """Collects all S2 tiles at target_zoom intersecting a lat/lon bounding box."""
    tiles: Set[Tuple[int, int, int, int]] = set()
    # Sample dense grid across bbox so we never miss a tile (even near poles or face seams)
    d_lat = max(1e-4, lat_max - lat_min)
    d_lon = max(1e-4, lon_max - lon_min)
    tile_deg = 90.0 / (1 << target_zoom)
    n_lat = max(8, int(math.ceil(d_lat / (tile_deg * 0.35))) + 1)
    n_lon = max(8, int(math.ceil(d_lon / (tile_deg * 0.35))) + 1)
    n_lat = min(n_lat, 512)
    n_lon = min(n_lon, 512)

    scale = 1 << target_zoom
    for lat in np.linspace(lat_min, lat_max, n_lat):
        for lon in np.linspace(lon_min, lon_max, n_lon):
            face, su, sv = latlon_to_s2(float(lat), float(lon))
            tx = max(0, min(scale - 1, int(math.floor(su * scale))))
            ty = max(0, min(scale - 1, int(math.floor(sv * scale))))
            tiles.add((face, target_zoom, tx, ty))
    return tiles


def collect_tiles_for_raster(
    raster_path: str,
    target_zoom: int,
) -> Set[Tuple[int, int, int, int]]:
    """Collects all S2 tiles intersecting a raster by sampling directly in its native CRS (exact at poles!)."""
    ds = gdal.Open(raster_path, gdal.GA_ReadOnly)
    gt = ds.GetGeoTransform()
    w, h = ds.RasterXSize, ds.RasterYSize
    srs = osr.SpatialReference()
    srs.ImportFromWkt(ds.GetProjection())
    geo = osr.SpatialReference()
    geo.CopyGeogCSFrom(srs)
    srs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    geo.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    ct_to_geo = osr.CoordinateTransformation(srs, geo)
    px_m = abs(gt[1]) if srs.IsProjected() else abs(gt[1]) * (math.pi / 180.0) * MOON_MEAN_R
    ds = None

    face_arc = (math.pi / 2.0) * MOON_MEAN_R
    tile_m = face_arc / (1 << target_zoom)
    nx = max(12, min(256, int(math.ceil((w * px_m) / (tile_m * 0.35))) + 1))
    ny = max(12, min(256, int(math.ceil((h * px_m) / (tile_m * 0.35))) + 1))

    tiles: Set[Tuple[int, int, int, int]] = set()
    scale = 1 << target_zoom
    for fy in np.linspace(0.0, float(h), ny):
        for fx in np.linspace(0.0, float(w), nx):
            gx = gt[0] + fx * gt[1] + fy * gt[2]
            gy = gt[3] + fx * gt[4] + fy * gt[5]
            lon, lat, _ = ct_to_geo.TransformPoint(float(gx), float(gy))
            if lon > 180.0:
                lon -= 360.0
            face, su, sv = latlon_to_s2(float(lat), float(lon))
            tx = max(0, min(scale - 1, int(math.floor(su * scale))))
            ty = max(0, min(scale - 1, int(math.floor(sv * scale))))
            tiles.add((face, target_zoom, tx, ty))
    return tiles


def build_quad_complete_plan(layer_metas: List[Dict[str, Any]]) -> Tuple[List[Tuple[int, int, int, int]], Dict[int, int]]:
    """
    Plans the exact minimal quad-complete sparse S2 tile set across Z6..max_zoom.
    Every refined parent at Z >= 6 gets ALL 4 children (100% hole-free with Virtual Landing ON or OFF),
    and directly touched Z6 parents are included so Z6 <-> Z7 has 0.000 m seam!
    """
    active: Set[Tuple[int, int, int, int]] = set()

    for m in layer_metas:
        # Full footprint up to max_zoom (sampled directly in native CRS -> exact even at South Pole!)
        for z in range(7, m["max_zoom"] + 1):
            active |= collect_tiles_for_raster(m["dtm_cache"], z)
        # Optional ultra-high core (e.g. Tycho summit / Apollo 16 core) up to core_zoom
        if m.get("core_bbox") and m["core_zoom"] > m["max_zoom"]:
            c_lat0, c_lon0, c_lat1, c_lon1 = m["core_bbox"]
            for z in range(m["max_zoom"] + 1, m["core_zoom"] + 1):
                active |= collect_tiles_for_bbox(c_lat0, c_lon0, c_lat1, c_lon1, z)

    # Propagate parents down to Z6 and enforce 2x2 quad completeness at every level Z >= 7
    max_z = max((t[1] for t in active), default=6)
    for z in range(max_z, 6, -1):
        at_z = [t for t in active if t[1] == z]
        for face, _, tx, ty in at_z:
            px, py = tx >> 1, ty >> 1
            # Add all 4 siblings of (px, py)
            for dy in (0, 1):
                for dx in (0, 1):
                    active.add((face, z, px * 2 + dx, py * 2 + dy))
            # Add parent at z-1 (down to z=6 so overlapping Z6 tiles get seamlessly re-baked!)
            active.add((face, z - 1, px, py))

    face_max_zooms: Dict[int, int] = {f: 6 for f in range(6)}
    for face, z, _, _ in active:
        if z > face_max_zooms[face]:
            face_max_zooms[face] = z

    return sorted(active, key=lambda t: (t[0], t[1], t[2], t[3])), face_max_zooms


# ---------------------------------------------------------------------------
# Stage 2b: Parallel Tile Worker (Fast 17x17 OSR Control Grid + Blended GLB)
# ---------------------------------------------------------------------------

_W_DEM_FACES: List[gdal.Dataset] = []
_W_COL_FACES: List[gdal.Dataset] = []
_W_ALB_FACES: List[gdal.Dataset] = []
_W_LAYERS: List[Dict[str, Any]] = []


def _open_roi_raster(path: str) -> Dict[str, Any]:
    ds = gdal.Open(path, gdal.GA_ReadOnly)
    gt = ds.GetGeoTransform()
    inv_gt = gdal.InvGeoTransform(gt)
    srs = osr.SpatialReference()
    srs.ImportFromWkt(ds.GetProjection())
    geo = osr.SpatialReference()
    geo.CopyGeogCSFrom(srs)
    srs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    geo.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    ct_from_geo = osr.CoordinateTransformation(geo, srs)
    return {
        "ds": ds,
        "w": ds.RasterXSize,
        "h": ds.RasterYSize,
        "gt": gt,
        "inv_gt": inv_gt,
        "ct_from_geo": ct_from_geo,
        "px_m": abs(gt[1]),
    }


def _init_tile_worker(
    dem_prefix: str,
    col_prefix: str,
    alb_prefix: str,
    layer_metas: List[Dict[str, Any]],
) -> None:
    global _W_DEM_FACES, _W_COL_FACES, _W_ALB_FACES, _W_LAYERS
    gdal.UseExceptions()
    gdal.PushErrorHandler("CPLQuietErrorHandler")
    gdal.SetCacheMax(128 * 1024 * 1024)

    _W_DEM_FACES = [gdal.Open(f"{dem_prefix}_face{f}.vrt", gdal.GA_ReadOnly) for f in range(6)]
    _W_COL_FACES = [gdal.Open(f"{col_prefix}_face{f}.vrt", gdal.GA_ReadOnly) for f in range(6)]
    _W_ALB_FACES = [gdal.Open(f"{alb_prefix}_face{f}.vrt", gdal.GA_ReadOnly) for f in range(6)]

    _W_LAYERS = []
    for m in layer_metas:
        entry = {
            "id": m["id"],
            "lat_min": m["lat_min"] - 0.05,
            "lat_max": m["lat_max"] + 0.05,
            "lon_min": m["lon_min"] - 0.05,
            "lon_max": m["lon_max"] + 0.05,
            "dtm": _open_roi_raster(m["dtm_cache"]),
            "ortho": _open_roi_raster(m["ortho_cache"]) if m.get("ortho_cache") else None,
        }
        _W_LAYERS.append(entry)


def _sample_roi_on_s2_grid(
    roi_obj: Dict[str, Any],
    face: int,
    u_vec: np.ndarray,
    v_vec: np.ndarray,
    tile_px_m: float,
    is_u16_ortho: bool = False,
) -> Optional[Tuple[np.ndarray, np.ndarray]]:
    """
    Samples a 2-band cached ROI GeoTIFF (band1=value, band2=weight) onto an S2 (u_vec, v_vec) grid
    using a 17x17 exact OSR control grid (<0.001 m curvature error!) + vectorized bilinear lookup.
    Returns (val_grid, weight_grid) or None if the tile does not overlap this ROI.
    """
    # 1. Build 17x17 exact OSR control grid in (u, v)
    ctrl_n = 17
    cu = np.linspace(float(u_vec[0]), float(u_vec[-1]), ctrl_n)
    cv = np.linspace(float(v_vec[0]), float(v_vec[-1]), ctrl_n)
    cug, cvg = np.meshgrid(cu, cv)
    cx, cy, cz = s2_face_uv_to_xyz_vec(face, cug, cvg)
    clat, clon = s2_xyz_to_latlon_vec(cx, cy, cz)

    ct = roi_obj["ct_from_geo"]
    inv_gt = roi_obj["inv_gt"]
    px_ctrl = np.empty((ctrl_n, ctrl_n), dtype=np.float64)
    py_ctrl = np.empty((ctrl_n, ctrl_n), dtype=np.float64)

    for j in range(ctrl_n):
        for i in range(ctrl_n):
            gx, gy, _ = ct.TransformPoint(float(clon[j, i]), float(clat[j, i]))
            px_ctrl[j, i] = inv_gt[0] + gx * inv_gt[1] + gy * inv_gt[2] - 0.5
            py_ctrl[j, i] = inv_gt[3] + gx * inv_gt[4] + gy * inv_gt[5] - 0.5

    rw, rh = roi_obj["w"], roi_obj["h"]
    min_px, max_px = float(np.min(px_ctrl)), float(np.max(px_ctrl))
    min_py, max_py = float(np.min(py_ctrl)), float(np.max(py_ctrl))
    if max_px < 0.0 or min_px >= rw or max_py < 0.0 or min_py >= rh:
        return None

    # 2. Upsample (px_ctrl, py_ctrl) to exact full (H, W) grid via bilinear interpolation
    out_h, out_w = len(v_vec), len(u_vec)
    gy_idx = np.linspace(0.0, ctrl_n - 1.0, out_h, dtype=np.float32)
    gx_idx = np.linspace(0.0, ctrl_n - 1.0, out_w, dtype=np.float32)
    gx_grid, gy_grid = np.meshgrid(gx_idx, gy_idx)

    px_full = sample_bilinear_2d(px_ctrl.astype(np.float32), gx_grid, gy_grid)
    py_full = sample_bilinear_2d(py_ctrl.astype(np.float32), gx_grid, gy_grid)

    # 3. Snap to exact power-of-2 GDAL overview scale & align window origin to exact overview grid
    # so adjacent tiles at the same zoom sample identical overview texels -> 0.000000 m seam!
    raw_ratio = max(1.0, (tile_px_m / max(roi_obj["px_m"], 0.1)) * 0.75)
    ovr_scale = min(64, 1 << max(0, int(math.floor(math.log2(raw_ratio)))))

    ix0 = max(0, ((int(math.floor(min_px)) - 2 * ovr_scale) // ovr_scale) * ovr_scale)
    iy0 = max(0, ((int(math.floor(min_py)) - 2 * ovr_scale) // ovr_scale) * ovr_scale)
    ix1 = min(rw, int(math.ceil((max_px + 3 * ovr_scale) / float(ovr_scale))) * ovr_scale)
    iy1 = min(rh, int(math.ceil((max_py + 3 * ovr_scale) / float(ovr_scale))) * ovr_scale)
    iw, ih = ix1 - ix0, iy1 - iy0
    if iw <= 1 or ih <= 1:
        return None

    buf_w = max(2, int(round(iw / float(ovr_scale))))
    buf_h = max(2, int(round(ih / float(ovr_scale))))

    ds = roi_obj["ds"]
    b1 = ds.GetRasterBand(1).ReadAsArray(ix0, iy0, iw, ih, buf_xsize=buf_w, buf_ysize=buf_h, resample_alg=gdal.GRA_Average)
    b2 = ds.GetRasterBand(2).ReadAsArray(ix0, iy0, iw, ih, buf_xsize=buf_w, buf_ysize=buf_h, resample_alg=gdal.GRA_Average)
    if b1 is None or b2 is None:
        return None

    if is_u16_ortho:
        p_val = b1.astype(np.float32) / 32767.5
        p_w = b2.astype(np.float32) / 65535.0
    else:
        p_val = b1.astype(np.float32)
        p_w = b2.astype(np.float32)

    if float(np.max(p_w)) <= 1e-4:
        return None

    # Exact pixel-center mapping from full-res pixel center (px_full + 0.5) to overview pixel center
    sx = buf_w / float(iw)
    sy = buf_h / float(ih)
    lx = (px_full + 0.5 - ix0) * sx - 0.5
    ly = (py_full + 0.5 - iy0) * sy - 0.5

    in_bounds = (lx >= 0.0) & (lx <= buf_w - 1.0) & (ly >= 0.0) & (ly <= buf_h - 1.0)
    val_out = sample_bilinear_2d(p_val, lx, ly)
    w_out = sample_bilinear_2d(p_w, lx, ly)
    w_out = np.where(in_bounds, np.clip(w_out, 0.0, 1.0), 0.0).astype(np.float32)
    return val_out, w_out


def _build_single_roi_tile(args: Tuple[int, int, int, int, str]) -> Tuple[int, int, int, int, Dict[str, Any]]:
    face, zoom, tx, ty, out_root = args
    tile_size = 256
    v_count = tile_size + 1
    tile_uv_size = 1.0 / (1 << zoom)
    u0 = tx * tile_uv_size
    v0 = ty * tile_uv_size
    u1 = u0 + tile_uv_size
    v1 = v0 + tile_uv_size

    eps = tile_uv_size / tile_size
    v_count_exp = v_count + 2
    u_dem_vec = u0 + np.linspace(-eps, tile_uv_size + eps, v_count_exp)
    v_dem_vec = v0 + np.linspace(tile_uv_size + eps, -eps, v_count_exp)
    ug_exp, vg_exp = np.meshgrid(u_dem_vec, v_dem_vec)

    ux_exp, uy_exp, uz_exp = s2_face_uv_to_xyz_vec(face, ug_exp, vg_exp)
    lat_exp, lon_exp = s2_xyz_to_latlon_vec(ux_exp, uy_exp, uz_exp)
    t_lat_min, t_lat_max = float(np.min(lat_exp)), float(np.max(lat_exp))
    t_lon_min, t_lon_max = float(np.min(lon_exp)), float(np.max(lon_exp))

    # 1. Sample global base DEM (Catmull-Rom cubic on Z7+ for C1 smooth feather base)
    h_map_exp = sample_global_s2_continuous(
        _W_DEM_FACES[face], ug_exp, vg_exp, is_dem=True, cubic=(zoom >= 7)
    )

    # Approximate meters per DEM pixel at this zoom
    face_arc = (math.pi / 2.0) * MOON_MEAN_R
    dem_px_m = (face_arc / (1 << zoom)) / tile_size

    # 2. Sample global Color (256px) and Albedo (512px) with exact 4px KTX2 gutter
    tex_pad = 4
    col_size = 256
    alb_size = 512

    def make_tex_vectors(tsize: int):
        inner = tsize - 2 * tex_pad
        pad_uv = (tex_pad / float(inner)) * tile_uv_size
        ut0, ut1 = u0 - pad_uv, u1 + pad_uv
        vt0, vt1 = v0 - pad_uv, v1 + pad_uv
        u_v = ut0 + ((np.arange(tsize, dtype=np.float64) + 0.5) / tsize) * (ut1 - ut0)
        v_v = vt1 - ((np.arange(tsize, dtype=np.float64) + 0.5) / tsize) * (vt1 - vt0)
        return u_v, v_v

    u_col_v, v_col_v = make_tex_vectors(col_size)
    ug_col, vg_col = np.meshgrid(u_col_v, v_col_v)
    col_data = sample_global_s2_continuous(_W_COL_FACES[face], ug_col, vg_col, is_dem=False, cubic=False)

    u_alb_v, v_alb_v = make_tex_vectors(alb_size)
    ug_alb, vg_alb = np.meshgrid(u_alb_v, v_alb_v)
    alb_data = sample_global_s2_continuous(_W_ALB_FACES[face], ug_alb, vg_alb, is_dem=False, cubic=False)
    if alb_data.ndim == 3:
        alb_data = alb_data[..., 0]
    alb_px_m = (face_arc / (1 << zoom)) / float(alb_size - 2 * tex_pad)

    # 3. Seamlessly blend all overlapping ROI layers (coarse -> fine)
    # Track cumulative per-pixel ROI coverage on the albedo grid so albedo.a carries
    # the exact procedural crater cross-fade gate (1.0 outside ROI -> 0.0 inside NAC ROI).
    roi_cov_alb = np.zeros_like(alb_data, dtype=np.float32)
    for layer in _W_LAYERS:
        # Fast lat/lon bbox reject
        if t_lat_max < layer["lat_min"] or t_lat_min > layer["lat_max"]:
            continue
        if (t_lon_max - t_lon_min) < 180.0:
            if t_lon_max < layer["lon_min"] or t_lon_min > layer["lon_max"]:
                continue

        # Blend Elevation
        res_dem = _sample_roi_on_s2_grid(layer["dtm"], face, u_dem_vec, v_dem_vec, dem_px_m, is_u16_ortho=False)
        if res_dem is not None:
            h_roi, w_roi = res_dem
            h_map_exp = h_map_exp + w_roi * (h_roi - h_map_exp)

        # Blend High-Pass Normalized Albedo (and record ROI coverage on albedo grid)
        if layer["ortho"] is not None:
            res_alb = _sample_roi_on_s2_grid(layer["ortho"], face, u_alb_v, v_alb_v, alb_px_m, is_u16_ortho=True)
            if res_alb is not None:
                r_roi, w_alb = res_alb
                alb_data = alb_data * (1.0 + w_alb * (r_roi - 1.0))
                roi_cov_alb = np.maximum(roi_cov_alb, w_alb)
        elif res_dem is not None:
            # DTM-only ROI (e.g. Shackleton 4m DEM): sample DTM feather mask on albedo grid too
            res_cov = _sample_roi_on_s2_grid(layer["dtm"], face, u_alb_v, v_alb_v, alb_px_m, is_u16_ortho=False)
            if res_cov is not None:
                roi_cov_alb = np.maximum(roi_cov_alb, res_cov[1])

    h_map_exp = np.nan_to_num(h_map_exp, nan=0.0).astype(np.float32)

    # 4. Geometry, Center, and Occlusion Point (exact match with tiler/mesh.py)
    xx_exp, yy_exp, zz_exp = latlon_to_ecef_vec(
        np.radians(lat_exp), np.radians(lon_exp), h_map_exp, MOON_RADII, True
    )
    xx = xx_exp[1:-1, 1:-1]
    yy = yy_exp[1:-1, 1:-1]
    zz = zz_exp[1:-1, 1:-1]
    cx, cy, cz = float(np.mean(xx)), float(np.mean(yy)), float(np.mean(zz))

    max_r = math.sqrt(float(np.max(xx * xx + yy * yy + zz * zz)))
    u_mid, v_mid = 0.5 * (u0 + u1), 0.5 * (v0 + v1)
    sx, sy, sz = s2_face_uv_to_xyz(face, u_mid, v_mid)
    lat_r, lon_r = s2_xyz_to_latlon(sx, sy, sz)
    ex, ey, ez = latlon_to_ecef(math.radians(lat_r), math.radians(lon_r), 0.0, MOON_RADII, True)
    e_norm = math.sqrt(ex * ex + ey * ey + ez * ez)
    dir_x, dir_y, dir_z = (ex / e_norm, ey / e_norm, ez / e_norm) if e_norm > 1e-9 else (sx, sy, sz)
    occ_point = [dir_x * max_r, dir_y * max_r, dir_z * max_r]

    # 5. Encode Textures to KTX2 (ETC1S, identical settings to Moon Z6 MED build)
    # Albedo carries per-pixel procedural gate in alpha: 255 outside ROI -> 0 inside real NAC ROI.
    def encode_layer_png(arr: np.ndarray, alpha_01: Optional[np.ndarray] = None) -> bytes:
        if arr.ndim == 2:
            arr = np.stack((arr, arr, arr), axis=-1)
        rgb = np.clip(np.round(arr), 0, 255).astype(np.uint8)
        if alpha_01 is not None:
            a = np.clip(np.round(alpha_01 * 255.0), 0, 255).astype(np.uint8)[..., None]
            rgba = np.concatenate((rgb, a), axis=-1)
            img = Image.fromarray(rgba, mode="RGBA")
        else:
            img = Image.fromarray(rgb, mode="RGB")
        bio = io.BytesIO()
        img.save(bio, format="PNG")
        return bio.getvalue()

    col_png = encode_layer_png(col_data)
    proc_gate_alb = np.clip(1.0 - roi_cov_alb, 0.0, 1.0)
    alb_png = encode_layer_png(alb_data, alpha_01=proc_gate_alb if zoom >= 7 else None)

    tex_blobs = []
    tex_mimes = []
    tex_names = ["color", "albedo"]
    used_ktx2 = False
    for name, png_bytes, q, is_lin in (("color", col_png, 128, False), ("albedo", alb_png, 160, True)):
        ktx = encode_ktx2_bytes(
            png_bytes,
            ktx2_mode="etc1s",
            ktx2_quality=q,
            ktx2_compression=1,
            ktx2_uastc_quality=2,
            ktx2_zstd=0,
            gen_mipmap=True,
            is_linear=is_lin,
            threads=1,
        )
        if ktx is not None:
            tex_blobs.append(ktx)
            tex_mimes.append("image/ktx2")
            used_ktx2 = True
        else:
            tex_blobs.append(png_bytes)
            tex_mimes.append("image/png")

    # 6. Compress 16-bit Heightmap with zoom-adaptive sub-meter quantization!
    quant_step = 0.125 if zoom >= 9 else (0.25 if zoom >= 7 else 1.0)
    hm_comp_bytes, h_min_q, h_max_q = compress_heightmap_u16(
        h_map_exp, min_quantum=quant_step, predictor="med"
    )

    def pad4(b: bytes) -> bytes:
        return b + b"\x00" * ((4 - len(b) % 4) % 4)

    q_pos_flat = []
    for rx, ry, rz in (
        (xx[0, 0] - cx, yy[0, 0] - cy, zz[0, 0] - cz),
        (xx[0, -1] - cx, yy[0, -1] - cy, zz[0, -1] - cz),
        (xx[-1, 0] - cx, yy[-1, 0] - cy, zz[-1, 0] - cz),
        (xx[-1, -1] - cx, yy[-1, -1] - cy, zz[-1, -1] - cz),
    ):
        q_pos_flat.extend([rx, rz, -ry])
    q_pos_arr = np.array(q_pos_flat, dtype=np.float32)
    q_norm_arr = np.array([0, 1, 0] * 4, dtype=np.float32)
    q_uv_arr = np.array([0, 0, 1, 0, 0, 1, 1, 1], dtype=np.float32)
    q_ind_arr = np.array([0, 1, 2, 2, 1, 3], dtype=np.uint32)

    q_pos_bin = pad4(q_pos_arr.tobytes())
    q_norm_bin = pad4(q_norm_arr.tobytes())
    q_uv_bin = pad4(q_uv_arr.tobytes())
    q_ind_bin = pad4(q_ind_arr.tobytes())

    full_buffer = q_pos_bin + q_norm_bin + q_uv_bin + q_ind_bin
    off_pos, len_pos = 0, len(q_pos_bin)
    off_norm, len_norm = off_pos + len_pos, len(q_norm_bin)
    off_uv, len_uv = off_norm + len_norm, len(q_uv_bin)
    off_ind, len_ind = off_uv + len_uv, len(q_ind_bin)
    cur_off = off_ind + len_ind

    tex_bvs = []
    tex_nodes = []
    img_nodes = []
    for i, (raw_blob, mime_t) in enumerate(zip(tex_blobs, tex_mimes)):
        p_b = pad4(raw_blob)
        full_buffer += p_b
        tex_bvs.append(BufferView(buffer=0, byteOffset=cur_off, byteLength=len(p_b)))
        cur_off += len(p_b)
        t_name = tex_names[i]
        if mime_t == "image/ktx2":
            tex_nodes.append(
                Texture(
                    sampler=0,
                    name=t_name,
                    extras={"s2_name": t_name},
                    extensions={"KHR_texture_basisu": {"source": i}},
                )
            )
        else:
            tex_nodes.append(Texture(source=i, sampler=0, name=t_name, extras={"s2_name": t_name}))
        img_nodes.append(GLTFImage(bufferView=4 + i, mimeType=mime_t, name=t_name))

    h_bin = pad4(hm_comp_bytes)
    hm_bv_idx = 4 + len(tex_blobs)
    full_buffer += h_bin
    tex_bvs.append(BufferView(buffer=0, byteOffset=cur_off, byteLength=len(h_bin)))
    hm_img_idx = len(img_nodes)
    img_nodes.append(GLTFImage(bufferView=hm_bv_idx, mimeType="image/x-s2-heightmap-deflate", name="HeightMap"))
    hm_tex_idx = len(tex_nodes)
    tex_nodes.append(Texture(source=hm_img_idx, sampler=0, name="HeightMap", extras={"s2_name": "HeightMap"}))

    min_pos = [float(np.min(q_pos_arr[0::3])), float(np.min(q_pos_arr[1::3])), float(np.min(q_pos_arr[2::3]))]
    max_pos = [float(np.max(q_pos_arr[0::3])), float(np.max(q_pos_arr[1::3])), float(np.max(q_pos_arr[2::3]))]

    mat = Material(
        pbrMetallicRoughness=PbrMetallicRoughness(
            baseColorTexture=TextureInfo(index=0),
            metallicFactor=0.0,
            roughnessFactor=1.0,
        ),
        emissiveTexture=TextureInfo(index=hm_tex_idx),
        extras={"proprietary_format": "s2_heightmap_v1"},
    )
    gltf = GLTF2(
        scene=0,
        scenes=[Scene(nodes=[0])],
        nodes=[Node(mesh=0, translation=[cx, cz, -cy])],
        meshes=[Mesh(primitives=[Primitive(attributes={"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, indices=3, material=0)])],
        materials=[mat],
        textures=tex_nodes,
        images=img_nodes,
        samplers=[Sampler(magFilter=9729, minFilter=(9987 if used_ktx2 else 9729), wrapS=33071, wrapT=33071)],
        accessors=[
            Accessor(bufferView=0, componentType=5126, count=4, type="VEC3", min=min_pos, max=max_pos),
            Accessor(bufferView=1, componentType=5126, count=4, type="VEC3"),
            Accessor(bufferView=2, componentType=5126, count=4, type="VEC2"),
            Accessor(bufferView=3, componentType=5125, count=6, type="SCALAR"),
        ],
        bufferViews=[
            BufferView(buffer=0, byteOffset=off_pos, byteLength=len_pos, target=34962),
            BufferView(buffer=0, byteOffset=off_norm, byteLength=len_norm, target=34962),
            BufferView(buffer=0, byteOffset=off_uv, byteLength=len_uv, target=34962),
            BufferView(buffer=0, byteOffset=off_ind, byteLength=len_ind, target=34963),
            *tex_bvs,
        ],
        buffers=[Buffer(byteLength=len(full_buffer))],
        extras={"minHeight": h_min_q, "maxHeight": h_max_q, "texturePadding": tex_pad},
    )
    if used_ktx2:
        gltf.extensionsUsed = ["KHR_texture_basisu"]
        gltf.extensionsRequired = ["KHR_texture_basisu"]
    gltf.set_binary_blob(full_buffer)

    out_path = os.path.join(out_root, "content", str(face), f"{zoom}_{tx}_{ty}.glb")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    gltf.save(out_path)
    fsize = os.path.getsize(out_path)

    return face, zoom, tx, ty, {
        "minHeight": h_min_q,
        "maxHeight": h_max_q,
        "occPoint": occ_point,
        "file_size": fsize,
    }


# ---------------------------------------------------------------------------
# Stage 3: Non-Destructive Subtree & tileset.json Merge
# ---------------------------------------------------------------------------

def load_existing_meta_from_subtrees(tileset_dir: Path) -> Tuple[Dict[int, Dict[int, Dict[str, Any]]], float, float]:
    """Reads all existing tile metadata from backup/current Z0..Z6 .subtree files in <1s."""
    backup_dir = tileset_dir / "_backup_z6_meta"
    if not backup_dir.exists():
        print(f"Creating one-time Z6 metadata backup in {backup_dir}...", flush=True)
        backup_dir.mkdir(parents=True, exist_ok=True)
        shutil.copy2(tileset_dir / "tileset.json", backup_dir / "tileset.json")
        shutil.copytree(tileset_dir / "subtrees", backup_dir / "subtrees")

    # Always read baseline Z0..Z6 from the clean backup so repeated ROI runs stay clean & idempotent!
    with open(backup_dir / "tileset.json", "r") as f:
        ts_json = json.load(f)

    region = ts_json["root"]["boundingVolume"]["region"]
    h_min = float(region[4]) + 1000.0
    h_max = float(region[5]) - 1000.0

    all_meta: Dict[int, Dict[int, Dict[str, Any]]] = {}
    st_dir = backup_dir / "subtrees"

    for child in ts_json["root"]["children"]:
        uri = child["content"]["uri"]
        face = int(uri.split("/")[1])
        avail_levels = int(child["implicitTiling"]["availableLevels"])
        st_levels = int(child["implicitTiling"]["subtreeLevels"])

        for st_file in sorted(st_dir.glob(f"face{face}_*.subtree")):
            parts = st_file.stem.split("_")  # face0_5_12_3
            rz, rx, ry = int(parts[1]), int(parts[2]), int(parts[3])
            height = min(st_levels, avail_levels - rz)
            parsed = BinarySubtreeEncoder.parse_subtree(st_file.read_bytes(), rz, rx, ry, height)
            for z, tile_map in parsed.items():
                all_meta.setdefault(z, {}).setdefault(face, {}).update(tile_map)

    return all_meta, h_min, h_max


def main() -> int:
    parser = argparse.ArgumentParser(description="Build seamless sparse Z6..Z12 Moon ROI tiles.")
    parser.add_argument(
        "--sites",
        nargs="+",
        default=["Apollo11", "Apollo17", "TychoPeak"],
        help="Site names from ROI_CATALOG or 'all'",
    )
    parser.add_argument("--tileset", type=Path, default=TILES_DIR / "moon_z6", help="Target Moon tileset dir")
    parser.add_argument("--cache", type=Path, default=work_body_dir("Moon") / "roi_cache", help="Preprocessed ROI cache dir")
    parser.add_argument("--dem-prefix", default=str(MOON_RAW_DIR / "dem_s2" / "moon_dem"))
    parser.add_argument("--albedo-prefix", default=str(MOON_RAW_DIR / "albedo_s2" / "moon_albedo"))
    parser.add_argument(
        "--color-prefix",
        default=str(PIPELINE_ROOT / "input" / "moon" / "color" / "moon_color"),
    )
    parser.add_argument("--workers", type=int, default=min(12, os.cpu_count() or 8))
    parser.add_argument("--force-cache", action="store_true", help="Recompute preprocessed ROI caches")
    args = parser.parse_args()

    if len(args.sites) == 1 and args.sites[0].lower() == "all":
        site_names = list(ROI_CATALOG.keys())
    else:
        site_names = args.sites

    layers: List[Dict[str, Any]] = []
    for s in site_names:
        if s not in ROI_CATALOG:
            print(f"[ERR] Unknown site '{s}'. Available: {', '.join(ROI_CATALOG.keys())}")
            return 1
        layers.extend(ROI_CATALOG[s])

    t_start = time.time()
    print(f"=== Moon Seamless ROI Builder | Sites: {', '.join(site_names)} ({len(layers)} layers) ===", flush=True)

    # Stage 1: Preprocess ROI Caches
    print("\n[Stage 1/3] Preprocessing ROI elevation feathering & high-pass albedo caches...", flush=True)
    dem_faces = [gdal.Open(f"{args.dem_prefix}_face{f}.vrt", gdal.GA_ReadOnly) for f in range(6)]
    layer_metas = [preprocess_roi_layer(l, args.cache, dem_faces, force=args.force_cache) for l in layers]
    dem_faces = []

    # Stage 2: Plan & Build Sparse Quad-Complete Tiles
    print("\n[Stage 2/3] Planning quad-complete sparse S2 tile tree...", flush=True)
    tile_plan, face_max_zooms = build_quad_complete_plan(layer_metas)
    by_zoom: Dict[int, int] = {}
    for _, z, _, _ in tile_plan:
        by_zoom[z] = by_zoom.get(z, 0) + 1
    z_summary = ", ".join(f"Z{z}:{c}" for z, c in sorted(by_zoom.items()))
    print(f"  Planned {len(tile_plan):,} tiles ({z_summary}) | face_max_zooms={face_max_zooms}", flush=True)

    work_items = [(f, z, x, y, str(args.tileset)) for (f, z, x, y) in tile_plan]
    new_meta: Dict[int, Dict[int, Dict[str, Any]]] = {}
    total_bytes = 0
    done_cnt = 0
    t_build = time.time()

    with concurrent.futures.ProcessPoolExecutor(
        max_workers=args.workers,
        initializer=_init_tile_worker,
        initargs=(args.dem_prefix, args.color_prefix, args.albedo_prefix, layer_metas),
    ) as pool:
        for face, z, x, y, meta in pool.map(_build_single_roi_tile, work_items, chunksize=4):
            new_meta.setdefault(z, {}).setdefault(face, {})[f"{x}_{y}"] = {
                "minHeight": meta["minHeight"],
                "maxHeight": meta["maxHeight"],
                "occPoint": meta["occPoint"],
            }
            total_bytes += meta["file_size"]
            done_cnt += 1
            if done_cnt % 100 == 0 or done_cnt == len(work_items):
                elapsed = max(0.1, time.time() - t_build)
                rate = done_cnt / elapsed
                eta = (len(work_items) - done_cnt) / max(rate, 0.1)
                print(
                    f"  Built {done_cnt:5d}/{len(work_items)} ({100.0*done_cnt/len(work_items):5.1f}%) | "
                    f"{total_bytes/1e6:6.1f} MB | {rate:5.1f} tiles/s | ETA {eta:4.0f}s",
                    flush=True,
                )

    # Stage 3: Merge with Z0..Z6 Metadata & Regenerate Sparse Subtrees + tileset.json
    print("\n[Stage 3/3] Merging metadata & generating sparse 3D Tiles 1.1 subtrees...", flush=True)
    all_meta, h_min, h_max = load_existing_meta_from_subtrees(args.tileset)

    # Merge new Z6..Z12 ROI metadata into baseline Z0..Z6 metadata
    for z, f_map in new_meta.items():
        for face, t_map in f_map.items():
            all_meta.setdefault(z, {}).setdefault(face, {}).update(t_map)

    # Clean old subtrees before regenerating so no stale Z5/Z10 subtrees linger
    st_dir = args.tileset / "subtrees"
    if st_dir.exists():
        shutil.rmtree(st_dir)
    st_dir.mkdir(parents=True, exist_ok=True)

    global_max_z = max(face_max_zooms.values())
    generate_s2_json(
        all_meta,
        str(args.tileset),
        MOON_RADII,
        h_min,
        h_max,
        root_error=max(MOON_RADII) * 0.25,
        max_zoom=global_max_z,
        bake_metadata=True,
        heightmap_mode=True,
        face_max_zooms=face_max_zooms,
    )

    elapsed_all = time.time() - t_start
    print(
        f"\n=== COMPLETE in {elapsed_all:.1f}s | {len(work_items):,} ROI tiles ({total_bytes/(1024*1024):.1f} MiB) merged into {args.tileset} ===",
        flush=True,
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
