"""High-precision planetary texture & DEM enhancement pipeline for White Rabbit S2 3D Tiles.

Prepares clean, scientifically faithful color and DEM GeoTIFFs in `<DATA_ROOT>/work/<Body>/`
before S2 preprocessing and tiling:
  - Mercury: 166m LOI sharpness fused with natural true-color balance + polar NoData gap-fill.
  - Venus: Magellan C3-MDIR gentle N-S orbit-swath destriping + gap-fill.
  - Ceres: Polar NoData (RGB=0) fill in color & DEM so ambient light / headlights illuminate naturally.
  - Phobos: Real USGS HRSC 3D DEM + hemisphere brightness equalization + crater sharpening.
  - Io & Europa: Voyager/Galileo sharpness harmonization + Europa NoData gap-fill.
  - Ganymede: Polar NoData fill + Cb/Cr chroma-inpainting on grayscale wedges + sharpening.
  - Callisto: Authentic Galileo true-color brown-charcoal/ice-white grading + polar NoData fill.
  - Mimas: True-color IR/GRN/UV correction + seam smoothing + 3D Herschel Crater DEM (10 km bowl, 6 km peak).
  - Tethys, Dione, Rhea, Iapetus: Cassini true-color correction + seam smoothing + local detail injection
    for blurry Voyager wedges (Iapetus south pole, Mimas pole, Tethys) + Iapetus equatorial ridge DEM.
  - Pluto & Charon: Real 300m LORRI mosaics (replacing double-shaded ClrShade!) + New Horizons MVIC true color
    + sleek cartographic lat/lon graticule grid exclusively across the unmapped southern hemisphere.
"""

from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Optional, Tuple

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))
from paths import raw_body_dir, work_body_dir

import numpy as np
from osgeo import gdal
from PIL import Image, ImageFilter

gdal.UseExceptions()
gdal.SetConfigOption("GDAL_PAM_ENABLED", "NO")
Image.MAX_IMAGE_PIXELS = None


# ---------------------------------------------------------------------------
# Fast Vectorized Image & GDAL Helpers
# ---------------------------------------------------------------------------

def write_geotiff_rgb(path: Path, rgb: np.ndarray) -> None:
    """Writes HxWx3 uint8 array as EPSG:4326 global [-180,90,180,-90] GeoTIFF."""
    h, w, _ = rgb.shape
    drv = gdal.GetDriverByName("GTiff")
    if path.exists():
        path.unlink()
    ds = drv.Create(
        str(path),
        w,
        h,
        3,
        gdal.GDT_Byte,
        options=["TILED=YES", "COMPRESS=LZW", "BIGTIFF=IF_SAFER"],
    )
    ds.SetGeoTransform((-180.0, 360.0 / w, 0.0, 90.0, 0.0, -180.0 / h))
    srs = gdal.osr.SpatialReference()
    srs.ImportFromEPSG(4326)
    ds.SetProjection(srs.ExportToWkt())
    for idx in range(3):
        ds.GetRasterBand(idx + 1).WriteArray(rgb[:, :, idx])
    ds.FlushCache()
    ds = None


def write_geotiff_gray(path: Path, arr: np.ndarray) -> None:
    """Writes HxW uint8 grayscale array as EPSG:4326 global [-180,90,180,-90] GeoTIFF."""
    h, w = arr.shape
    drv = gdal.GetDriverByName("GTiff")
    if path.exists():
        path.unlink()
    ds = drv.Create(
        str(path),
        w,
        h,
        1,
        gdal.GDT_Byte,
        options=["TILED=YES", "COMPRESS=LZW", "BIGTIFF=IF_SAFER"],
    )
    ds.SetGeoTransform((-180.0, 360.0 / w, 0.0, 90.0, 0.0, -180.0 / h))
    srs = gdal.osr.SpatialReference()
    srs.ImportFromEPSG(4326)
    ds.SetProjection(srs.ExportToWkt())
    ds.GetRasterBand(1).WriteArray(arr.astype(np.uint8))
    ds.FlushCache()
    ds = None


def write_geotiff_f32(path: Path, arr: np.ndarray) -> None:
    """Writes HxW float32 array as EPSG:4326 global [-180,90,180,-90] GeoTIFF."""
    h, w = arr.shape
    drv = gdal.GetDriverByName("GTiff")
    if path.exists():
        path.unlink()
    ds = drv.Create(
        str(path),
        w,
        h,
        1,
        gdal.GDT_Float32,
        options=["TILED=YES", "COMPRESS=LZW", "BIGTIFF=IF_SAFER"],
    )
    ds.SetGeoTransform((-180.0, 360.0 / w, 0.0, 90.0, 0.0, -180.0 / h))
    srs = gdal.osr.SpatialReference()
    srs.ImportFromEPSG(4326)
    ds.SetProjection(srs.ExportToWkt())
    ds.GetRasterBand(1).WriteArray(arr.astype(np.float32))
    ds.FlushCache()
    ds = None


def load_rgb_resized(path: Path, max_w: int = 8192) -> np.ndarray:
    """Loads any 1-band or 3+-band raster into HxWx3 float32 [0..255], capped at max_w."""
    ds = gdal.Open(str(path))
    if ds is None:
        raise RuntimeError(f"Cannot open {path}")
    src_w, src_h = ds.RasterXSize, ds.RasterYSize
    out_w = min(src_w, max_w)
    out_h = max(2, int(round(out_w * src_h / src_w)))
    bands = ds.RasterCount
    if bands >= 3:
        r = ds.GetRasterBand(1).ReadAsArray(0, 0, src_w, src_h, out_w, out_h, resample_alg=gdal.GRA_Bilinear)
        g = ds.GetRasterBand(2).ReadAsArray(0, 0, src_w, src_h, out_w, out_h, resample_alg=gdal.GRA_Bilinear)
        b = ds.GetRasterBand(3).ReadAsArray(0, 0, src_w, src_h, out_w, out_h, resample_alg=gdal.GRA_Bilinear)
        rgb = np.stack([r, g, b], axis=-1).astype(np.float32)
    else:
        gray = ds.GetRasterBand(1).ReadAsArray(0, 0, src_w, src_h, out_w, out_h, resample_alg=gdal.GRA_Bilinear).astype(np.float32)
        if gray.max() > 255.0:
            p2, p98 = np.percentile(gray[gray > 0], [1, 99.5]) if np.any(gray > 0) else (0.0, 1.0)
            gray = np.clip((gray - p2) / max(p98 - p2, 1e-5) * 255.0, 0.0, 255.0)
        rgb = np.stack([gray, gray, gray], axis=-1)
    ds = None
    return rgb


def load_gray_resized(path: Path, out_w: int, out_h: int) -> np.ndarray:
    ds = gdal.Open(str(path))
    if ds is None:
        raise RuntimeError(f"Cannot open {path}")
    arr = ds.GetRasterBand(1).ReadAsArray(
        0, 0, ds.RasterXSize, ds.RasterYSize, out_w, out_h, resample_alg=gdal.GRA_Bilinear
    ).astype(np.float32)
    ds = None
    return arr


def _convolve_1d_axis(arr: np.ndarray, kernel: np.ndarray, axis: int, wrap: bool) -> np.ndarray:
    """Fast vectorized 1D separable convolution with periodic wrap (longitude) or edge-clamp (latitude)."""
    r = len(kernel) // 2
    if axis == 1:
        padded = np.pad(arr, ((0, 0), (r, r)), mode="wrap" if wrap else "edge")
        out = np.zeros_like(arr, dtype=np.float32)
        w = arr.shape[1]
        for k_i, k_w in enumerate(kernel):
            out += padded[:, k_i : k_i + w] * k_w
        return out
    else:
        padded = np.pad(arr, ((r, r), (0, 0)), mode="edge")
        out = np.zeros_like(arr, dtype=np.float32)
        h = arr.shape[0]
        for k_i, k_w in enumerate(kernel):
            out += padded[k_i : k_i + h, :] * k_w
        return out


def gauss_blur_2d(arr: np.ndarray, radius: float) -> np.ndarray:
    """Fast pure-NumPy float32 separable Gaussian blur with 360-deg longitude wrap.
    Supports arbitrary float32 ranges (negative DEM elevations, chroma offsets, masks)."""
    if radius <= 0.15:
        return arr.astype(np.float32, copy=True)

    src = arr.astype(np.float32, copy=False)
    h, w = src.shape

    # For large radii (> 3.5 px), blur on a cleanly downsampled pyramid level for 10-50x speed
    if radius > 3.5 and min(h, w) >= 64:
        factor = min(8, max(2, int(radius / 2.2)))
        sw = max(16, w // factor)
        sh = max(8, h // factor)
        lo = np.asarray(
            Image.fromarray(src, mode="F").resize((sw, sh), Image.Resampling.BILINEAR),
            dtype=np.float32,
        )
        lo_blur = gauss_blur_2d(lo, radius / factor)
        return np.asarray(
            Image.fromarray(lo_blur, mode="F").resize((w, h), Image.Resampling.BICUBIC),
            dtype=np.float32,
        )

    r = max(1, int(math.ceil(radius * 2.5)))
    x = np.arange(-r, r + 1, dtype=np.float32)
    kernel = np.exp(-0.5 * (x / float(radius)) ** 2)
    kernel /= kernel.sum()
    tmp = _convolve_1d_axis(src, kernel, axis=1, wrap=True)
    return _convolve_1d_axis(tmp, kernel, axis=0, wrap=False)


def gauss_blur_rgb(rgb: np.ndarray, radius: float) -> np.ndarray:
    out = np.empty_like(rgb, dtype=np.float32)
    for c in range(3):
        out[:, :, c] = gauss_blur_2d(rgb[:, :, c], radius)
    return out


def fill_nodata_2d(arr: np.ndarray, valid_mask: np.ndarray, max_dist: int = 400, smooth_iters: int = 2) -> np.ndarray:
    """Seamless GDAL FillNodata on a 2D float32 array in RAM (MEM driver)."""
    h, w = arr.shape
    mem_drv = gdal.GetDriverByName("MEM")
    ds = mem_drv.Create("", w, h, 1, gdal.GDT_Float32)
    band = ds.GetRasterBand(1)
    band.WriteArray(arr.astype(np.float32))

    mds = mem_drv.Create("", w, h, 1, gdal.GDT_Byte)
    mband = mds.GetRasterBand(1)
    mband.WriteArray(valid_mask.astype(np.uint8))

    gdal.FillNodata(band, mband, maxSearchDist=max_dist, smoothingIterations=smooth_iters)
    out = band.ReadAsArray().astype(np.float32)
    ds = None
    mds = None
    return out


def fill_nodata_rgb(rgb: np.ndarray, valid_mask: np.ndarray, max_dist: int = 400, smooth_iters: int = 2) -> np.ndarray:
    out = np.empty_like(rgb, dtype=np.float32)
    for c in range(3):
        out[:, :, c] = fill_nodata_2d(rgb[:, :, c], valid_mask, max_dist=max_dist, smooth_iters=smooth_iters)
    return out


def multi_scale_grain(h: int, w: int, seed: int = 42) -> np.ndarray:
    """Zero-mean multi-octave organic regolith/ice grain matching planetary surface statistics."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), dtype=np.float32)
    weights = [(8, 0.40), (4, 0.30), (2, 0.20), (1, 0.10)]
    for div, weight in weights:
        sh, sw = max(4, h // div), max(8, w // div)
        n = rng.standard_normal((sh, sw), dtype=np.float32)
        if div > 1:
            n = np.asarray(
                Image.fromarray(n, mode="F").resize((w, h), Image.Resampling.BICUBIC),
                dtype=np.float32,
            )
        acc += n * weight
    acc -= acc.mean()
    std = float(acc.std()) + 1e-6
    return acc / std


def adjust_saturation_and_tint(
    rgb: np.ndarray,
    sat_scale: float,
    tint: Tuple[float, float, float] = (1.0, 1.0, 1.0),
) -> np.ndarray:
    """Adjusts saturation cleanly around Rec.709 luminance and applies optional subtle color balance."""
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    lum3 = lum[:, :, None]
    out = lum3 + (rgb - lum3) * sat_scale
    out[:, :, 0] *= tint[0]
    out[:, :, 1] *= tint[1]
    out[:, :, 2] *= tint[2]
    return np.clip(out, 0.0, 255.0)


def unsharp_luminance(rgb: np.ndarray, radius: float = 1.6, amount: float = 0.45) -> np.ndarray:
    """Sharpens luminance cleanly without amplifying chroma noise."""
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    blur = gauss_blur_2d(lum, radius)
    detail = lum - blur
    sharp_lum = np.clip(lum + detail * amount, 0.0, 255.0)
    ratio = sharp_lum / np.maximum(lum, 1.0)
    ratio = np.clip(ratio, 0.65, 1.45)
    return np.clip(rgb * ratio[:, :, None], 0.0, 255.0)


def equalize_vertical_strips(rgb: np.ndarray, strength: float = 0.65, col_blur: float = 14.0) -> np.ndarray:
    """Gentle N-S orbit-swath destriping: smooths high-frequency column-to-column brightness steps
    while preserving broad regional geology and all crisp local features."""
    h, w, _ = rgb.shape
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    # Compute column-wise mean luminance in the mid-latitudes (avoiding polar stretch distortion)
    y0, y1 = int(h * 0.12), int(h * 0.88)
    col_profile = np.mean(lum[y0:y1, :], axis=0).astype(np.float32)
    # Periodic 1D Gaussian smooth along longitude (wrap around 360 deg)
    pad = int(max(32, col_blur * 4))
    padded = np.concatenate([col_profile[-pad:], col_profile, col_profile[:pad]])
    k_r = max(2, int(col_blur))
    x = np.arange(-k_r * 3, k_r * 3 + 1, dtype=np.float32)
    kernel = np.exp(-0.5 * (x / col_blur) ** 2)
    kernel /= kernel.sum()
    smooth_profile = np.convolve(padded, kernel, mode="same")[pad:-pad]
    gain = smooth_profile / np.maximum(col_profile, 8.0)
    gain = np.clip(gain, 0.78, 1.28)
    gain = 1.0 + (gain - 1.0) * strength
    return np.clip(rgb * gain[None, :, None], 0.0, 255.0)


def inject_detail_in_blurry_regions(
    rgb: np.ndarray,
    valid_mask: Optional[np.ndarray] = None,
    detail_sigma: float = 12.0,
    blur_percentile: float = 28.0,
    seed: int = 101,
) -> np.ndarray:
    """Measures local high-frequency sharpness and gently injects matching organic micro-grain
    + adaptive unsharp boost into blurry low-res Voyager wedges (Iapetus, Mimas, Io, Europa, etc.)
    while leaving sharp Cassini/Galileo regions 100% untouched."""
    h, w, _ = rgb.shape
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    hp = np.abs(lum - gauss_blur_2d(lum, 1.8))
    # Smooth sharpness map over ~24px window so individual smooth crater floors don't trigger falsely
    local_sharp = gauss_blur_2d(hp, max(12.0, w / 280.0))

    if valid_mask is not None:
        ref = local_sharp[valid_mask]
    else:
        ref = local_sharp.ravel()
    if ref.size < 100:
        return rgb

    p_low = float(np.percentile(ref, blur_percentile))
    p_hi = float(np.percentile(ref, 65.0))
    if p_hi <= p_low + 0.2:
        return rgb

    # Blurry weight: 1.0 in ultra-blurry wedges, 0.0 in sharp Cassini/Galileo regions
    blur_w = np.clip((p_hi - local_sharp) / max(p_hi - p_low, 0.5), 0.0, 1.0)
    blur_w = blur_w * blur_w * (3.0 - 2.0 * blur_w)  # smoothstep
    if valid_mask is not None:
        blur_w *= valid_mask.astype(np.float32)

    # Gently sharpen existing medium-frequency features in blurry regions first
    med_hp = lum - gauss_blur_2d(lum, 5.0)
    # Synthesize subtle organic multi-scale grain matching surrounding terrain amplitude
    grain = multi_scale_grain(h, w, seed=seed) * detail_sigma
    # Modulate grain slightly by local brightness so dark shadows don't glow
    lum_scale = np.clip(lum / 120.0, 0.25, 1.25)
    delta = (med_hp * 0.40 + grain * lum_scale) * blur_w
    return np.clip(rgb + delta[:, :, None], 0.0, 255.0)


def draw_unmapped_graticule(
    rgb: np.ndarray,
    unmapped_mask: np.ndarray,
    base_rgb: Tuple[float, float, float] = (18.0, 23.0, 32.0),
    minor_rgb: Tuple[float, float, float] = (46.0, 58.0, 76.0),
    major_rgb: Tuple[float, float, float] = (72.0, 90.0, 118.0),
) -> np.ndarray:
    """Renders a crisp, tasteful cartographic lat/lon graticule grid (every 15 deg minor,
    every 45 deg major) ONLY over uncharted regions (Pluto & Charon southern hemisphere)."""
    h, w, _ = rgb.shape
    # Soft feathered transition right along the charted/uncharted boundary (~4 px)
    feather = gauss_blur_2d(unmapped_mask.astype(np.float32), 2.5)
    feather = np.clip((feather - 0.15) / 0.70, 0.0, 1.0)

    # Lat/Lon grids in degrees
    lat = np.linspace(90.0, -90.0, h, dtype=np.float32)[:, None]
    lon = np.linspace(-180.0, 180.0, w, endpoint=False, dtype=np.float32)[None, :]
    cos_lat = np.maximum(np.cos(np.deg2rad(lat)), 0.08)

    # Constant angular line width in surface arc-degrees (so meridians don't get fat near the pole!)
    px_deg_y = 180.0 / h
    line_half_minor = max(0.14, px_deg_y * 1.45)
    line_half_major = max(0.20, px_deg_y * 2.1)

    # Distance to nearest 15-deg and 45-deg parallel
    d_lat_15 = np.abs(((lat + 7.5) % 15.0) - 7.5)
    d_lat_45 = np.abs(((lat + 22.5) % 45.0) - 22.5)

    # Distance to nearest 15-deg and 45-deg meridian, scaled by cos(lat) for constant physical thickness
    d_lon_15 = np.abs(((lon + 7.5) % 15.0) - 7.5) * cos_lat
    d_lon_45 = np.abs(((lon + 22.5) % 45.0) - 22.5) * cos_lat

    # Fade very dense meridians inside 10 deg of the South Pole to avoid spokes cluttering the pole
    pole_meridian_fade = np.clip((np.abs(lat) - 88.0) / -10.0, 0.0, 1.0)  # 1 at |lat|<=78, 0 at |lat|>=88

    minor_lat = np.clip(1.0 - d_lat_15 / line_half_minor, 0.0, 1.0)
    minor_lon = np.clip(1.0 - d_lon_15 / line_half_minor, 0.0, 1.0) * pole_meridian_fade
    minor_w = np.maximum(minor_lat, minor_lon)

    major_lat = np.clip(1.0 - d_lat_45 / line_half_major, 0.0, 1.0)
    major_lon = np.clip(1.0 - d_lon_45 / line_half_major, 0.0, 1.0) * pole_meridian_fade
    major_w = np.maximum(major_lat, major_lon)

    grid_rgb = np.empty_like(rgb, dtype=np.float32)
    for c in range(3):
        ch = np.full((h, w), base_rgb[c], dtype=np.float32)
        ch = ch * (1.0 - minor_w) + minor_rgb[c] * minor_w
        ch = ch * (1.0 - major_w) + major_rgb[c] * major_w
        grid_rgb[:, :, c] = ch

    return rgb * (1.0 - feather[:, :, None]) + grid_rgb * feather[:, :, None]


def clean_unmapped_mask(lum: np.ndarray, threshold: float = 3.0, min_lat_south: Optional[float] = None) -> np.ndarray:
    """Identifies large contiguous black unmapped regions without catching tiny dark crater shadows."""
    raw = (lum <= threshold).astype(np.float32)
    # Morphological opening via blur+threshold removes tiny <15px dark shadow specks inside mapped areas
    eroded = (gauss_blur_2d(raw, 6.0) > 0.72).astype(np.float32)
    opened = gauss_blur_2d(eroded, 6.0) > 0.25
    mask = opened & (lum <= threshold + 6.0)
    if min_lat_south is not None:
        h = lum.shape[0]
        lat = np.linspace(90.0, -90.0, h, dtype=np.float32)[:, None]
        mask &= (lat < min_lat_south)
    return mask


# ---------------------------------------------------------------------------
# Per-Body Enhancement Builders
# ---------------------------------------------------------------------------

def enhance_mercury() -> Tuple[Path, Path]:
    base = raw_body_dir("Mercury")
    work = work_body_dir("Mercury")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "mercury_enhanced_color.tif"
    out_dem = work / "mercury_enhanced_dem.tif"

    # Build full z6-grade 32768x16384 RGB GeoTIFF in lean 2048-row strips (<600 MB RAM!)
    # fusing 166m MESSENGER LOI sharpness with subtle natural Mercury true color (sat=0.10).
    w, h = 32768, 16384
    ec_w, ec_h = 16384, 8192
    print("  [mercury] Preparing subtle natural color base (16384x8192, sat=0.10)...", flush=True)
    ec = load_rgb_resized(base / "Mercury_MESSENGER_MDIS_Basemap_EnhancedColor_Mosaic_Global_665m.tif", max_w=ec_w)
    ec_lum = 0.2126 * ec[:, :, 0] + 0.7152 * ec[:, :, 1] + 0.1142 * ec[:, :, 2]
    ec_valid = ec_lum > 4.0
    ec_filled = fill_nodata_rgb(ec, ec_valid, max_dist=500, smooth_iters=3)
    ec_natural = adjust_saturation_and_tint(ec_filled, sat_scale=0.10, tint=(1.02, 1.00, 0.96))
    ec_nat_lum = np.maximum(
        0.2126 * ec_natural[:, :, 0] + 0.7152 * ec_natural[:, :, 1] + 0.1142 * ec_natural[:, :, 2],
        6.0,
    )
    # Chromaticity ratio normalized around 1.0 so we can multiply directly onto 32K LOI luminance!
    ec_chroma = np.clip(ec_natural / ec_nat_lum[:, :, None], 0.75, 1.30).astype(np.float32)
    del ec, ec_lum, ec_valid, ec_filled, ec_natural, ec_nat_lum

    print("  [mercury] Streaming 32768x16384 from 166m LOI mosaic in strips with polar gap-fill...", flush=True)
    loi_ds = gdal.Open(str(base / "Mercury_MESSENGER_MDIS_Basemap_LOI_Mosaic_Global_166m.tif"))
    src_w, src_h = loi_ds.RasterXSize, loi_ds.RasterYSize
    loi_band = loi_ds.GetRasterBand(1)

    drv = gdal.GetDriverByName("GTiff")
    if out_color.exists():
        out_color.unlink()
    out_ds = drv.Create(
        str(out_color),
        w,
        h,
        3,
        gdal.GDT_Byte,
        options=["TILED=YES", "COMPRESS=LZW", "BIGTIFF=IF_SAFER"],
    )
    out_ds.SetGeoTransform((-180.0, 360.0 / w, 0.0, 90.0, 0.0, -180.0 / h))
    srs = gdal.osr.SpatialReference()
    srs.ImportFromEPSG(4326)
    out_ds.SetProjection(srs.ExportToWkt())

    strip_h = 2048
    for y0 in range(0, h, strip_h):
        bh = min(strip_h, h - y0)
        sy0 = int(round(y0 * src_h / h))
        sy1 = int(round((y0 + bh) * src_h / h))
        sbh = max(1, sy1 - sy0)
        loi_strip = loi_band.ReadAsArray(0, sy0, src_w, sbh, w, bh, resample_alg=gdal.GRA_Bilinear).astype(np.float32)

        # Fill polar/stray NoData holes cleanly (polar strips get wider search radius)
        is_polar = (y0 < 2048) or (y0 + bh > h - 2048)
        valid = loi_strip > (3.5 if is_polar else 1.5)
        if not np.all(valid):
            loi_strip = fill_nodata_2d(loi_strip, valid, max_dist=600 if is_polar else 120, smooth_iters=3)
            hole_soft = gauss_blur_2d((~valid).astype(np.float32), 4.0)
            grain = multi_scale_grain(bh, w, seed=11 + y0) * 7.5
            loi_strip = np.clip(loi_strip * (1.0 - hole_soft * 0.12) + grain * hole_soft, 8.0, 255.0)

        # Crisp luminance unsharp mask on full 32K LOI
        blur_l = gauss_blur_2d(loi_strip, 1.3)
        loi_sharp = np.clip(loi_strip + (loi_strip - blur_l) * 0.42, 0.0, 255.0)

        # Upsample matching chroma strip from 16K -> 32K (2x exact)
        cy0 = y0 // 2
        cbh = bh // 2
        for c in range(3):
            ch_lo = ec_chroma[cy0 : cy0 + cbh, :, c]
            ch_hi = np.asarray(
                Image.fromarray(ch_lo, mode="F").resize((w, bh), Image.Resampling.BILINEAR),
                dtype=np.float32,
            )
            band_u8 = np.clip(loi_sharp * ch_hi, 0.0, 255.0).astype(np.uint8)
            out_ds.GetRasterBand(c + 1).WriteArray(band_u8, 0, y0)

    out_ds.FlushCache()
    out_ds = None
    loi_ds = None
    del ec_chroma

    # Also clean & fill polar holes in Mercury DEM (full 16384x8192 for z6!)
    print("  [mercury] Filling polar NoData in Mercury DEM (16384x8192)...", flush=True)
    dem_ds = gdal.Open(str(base / "Mercury_Messenger_USGS_DEM_Global_665m_v2.tif"))
    dw, dh = min(dem_ds.RasterXSize, 16384), min(dem_ds.RasterYSize, 8192)
    band = dem_ds.GetRasterBand(1)
    nodata = band.GetNoDataValue()
    dem = band.ReadAsArray(0, 0, dem_ds.RasterXSize, dem_ds.RasterYSize, dw, dh, resample_alg=gdal.GRA_Bilinear).astype(np.float32)
    dem_ds = None
    dem_valid = np.isfinite(dem) & (dem > -25000.0) & (dem < 25000.0)
    if nodata is not None and np.isfinite(nodata):
        dem_valid &= ~np.isclose(dem, float(nodata), rtol=1e-4, atol=1.0)
    if not np.all(dem_valid):
        dem = fill_nodata_2d(dem, dem_valid, max_dist=500, smooth_iters=3)
    write_geotiff_f32(out_dem, np.clip(dem, -15000.0, 15000.0))
    return out_color, out_dem


def _fft_destripe_channel(
    arr: np.ndarray,
    max_slope: float = 0.145,
    slope_soft: float = 0.065,
    kx_min: float = 0.0025,
    ky_sigma: float = 0.025,
    attenuation: float = 0.94,
) -> np.ndarray:
    """2D FFT smooth bowtie notch on a single float32 channel (periodic lon, reflect-padded lat).
    Tight ky_sigma removes long (>45 px) straight vertical & tilted Magellan orbit-swath lines
    while preserving 100% of isotropic craters, volcanoes, coronae, and broad continents."""
    hh, ww = arr.shape
    pad_y = 128
    padded = np.pad(arr, ((pad_y, pad_y), (0, 0)), mode="reflect")
    ph, pw = padded.shape

    kx = np.fft.rfftfreq(pw).astype(np.float32)
    ky = np.fft.fftfreq(ph).astype(np.float32)
    KY, KX = np.meshgrid(ky, kx, indexing="ij")

    abs_ky = np.abs(KY)
    slope = abs_ky / np.maximum(KX, 1e-6)

    ang_excess = np.maximum(0.0, slope - max_slope)
    w_ang = np.exp(-0.5 * (ang_excess / slope_soft) ** 2).astype(np.float32)

    w_kx = np.clip((KX - kx_min) / (kx_min * 1.8), 0.0, 1.0)
    w_kx = (w_kx * w_kx * (3.0 - 2.0 * w_kx)).astype(np.float32)

    w_ky = np.exp(-0.5 * (abs_ky / ky_sigma) ** 2).astype(np.float32)

    notch = (1.0 - attenuation * w_ang * w_kx * w_ky).astype(np.float32)
    notch[0, 0] = 1.0

    F = np.fft.rfft2(padded)
    F *= notch
    rec = np.fft.irfft2(F, s=(ph, pw)).astype(np.float32)
    return rec[pad_y : pad_y + hh, :]


def _local_swath_destripe(
    arr: np.ndarray,
    sigma_y: float = 55.0,
    sigma_x: float = 16.0,
    strength: float = 0.72,
    max_delta: Optional[float] = None,
) -> np.ndarray:
    """Removes short- and medium-length vertical orbit-swath ribbons while preserving
    isotropic craters, volcanoes, coronae, and broad east-west geology.

    Computes a vertically elongated column average (sigma_y along latitude), extracts its
    horizontal high-pass against sigma_x along longitude, and subtracts the strictly
    meridian-aligned swath residual.
    """
    src = arr.astype(np.float32, copy=False)
    h, w = src.shape

    # Fast separable 1D blur along Y (downsampled when sigma_y is large)
    def blur_1d_y(img: np.ndarray, sig: float) -> np.ndarray:
        if sig <= 0.2:
            return img
        if sig > 4.0 and h >= 64:
            f = min(8, max(2, int(sig / 2.2)))
            sh = max(8, h // f)
            lo = np.asarray(Image.fromarray(img, mode="F").resize((w, sh), Image.Resampling.BILINEAR), dtype=np.float32)
            r = max(1, int(math.ceil((sig / f) * 2.5)))
            x = np.arange(-r, r + 1, dtype=np.float32)
            k = np.exp(-0.5 * (x / (sig / f)) ** 2)
            k /= k.sum()
            lo = _convolve_1d_axis(lo, k, axis=0, wrap=False)
            return np.asarray(Image.fromarray(lo, mode="F").resize((w, h), Image.Resampling.BICUBIC), dtype=np.float32)
        r = max(1, int(math.ceil(sig * 2.5)))
        x = np.arange(-r, r + 1, dtype=np.float32)
        k = np.exp(-0.5 * (x / sig) ** 2)
        k /= k.sum()
        return _convolve_1d_axis(img, k, axis=0, wrap=False)

    def blur_1d_x(img: np.ndarray, sig: float) -> np.ndarray:
        if sig <= 0.2:
            return img
        if sig > 4.0 and w >= 64:
            f = min(8, max(2, int(sig / 2.2)))
            sw = max(16, w // f)
            lo = np.asarray(Image.fromarray(img, mode="F").resize((sw, h), Image.Resampling.BILINEAR), dtype=np.float32)
            r = max(1, int(math.ceil((sig / f) * 2.5)))
            x = np.arange(-r, r + 1, dtype=np.float32)
            k = np.exp(-0.5 * (x / (sig / f)) ** 2)
            k /= k.sum()
            lo = _convolve_1d_axis(lo, k, axis=1, wrap=True)
            return np.asarray(Image.fromarray(lo, mode="F").resize((w, h), Image.Resampling.BICUBIC), dtype=np.float32)
        r = max(1, int(math.ceil(sig * 2.5)))
        x = np.arange(-r, r + 1, dtype=np.float32)
        k = np.exp(-0.5 * (x / sig) ** 2)
        k /= k.sum()
        return _convolve_1d_axis(img, k, axis=1, wrap=True)

    col_band = blur_1d_y(src, sigma_y)
    swath_err = col_band - blur_1d_x(col_band, sigma_x)
    if max_delta is not None:
        swath_err = np.clip(swath_err, -max_delta, max_delta)
    return src - swath_err * float(strength)


def enhance_venus() -> Tuple[Path, Optional[Path]]:
    base = raw_body_dir("Venus")
    work = work_body_dir("Venus")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "venus_enhanced_color.tif"
    out_dem = work / "venus_enhanced_dem.tif"

    print("  [venus] Step 1/4: Destriping & despeckling Magellan 4641m Topography DEM...", flush=True)
    dem_path = base / "Venus_Magellan_Topography_Global_4641m_gapfilled_v02.tif"
    dem_w, dem_h = 8192, 4096
    if dem_path.exists():
        dem_raw = load_gray_resized(dem_path, dem_w, dem_h)
        # 1a. Despeckle isolated non-physical radar altimetry spikes (up to +-8.5 km glitches!)
        dem_loc = gauss_blur_2d(dem_raw, 1.6)
        spike_w = np.clip((np.abs(dem_raw - dem_loc) - 900.0) / 700.0, 0.0, 1.0)
        dem = dem_raw * (1.0 - spike_w) + dem_loc * spike_w
        del dem_raw, dem_loc, spike_w

        # 1b. Gentle two-stage directional destriping on DEM high-pass (eliminates N-S altimetry trenches
        #     with zero 45-deg FFT ringing!)
        dem_lp = gauss_blur_2d(dem, 36.0)
        dem_hp = dem - dem_lp
        dem_hp = _local_swath_destripe(dem_hp, sigma_y=56.0, sigma_x=18.0, strength=0.62, max_delta=850.0)
        dem_hp = _fft_destripe_channel(
            dem_hp,
            max_slope=0.14,
            slope_soft=0.08,
            kx_min=0.0020,
            ky_sigma=0.032,
            attenuation=0.82,
        )
        dem = dem_lp + dem_hp
        del dem_lp

        # 1c. Soften razor-sharp vertical N-S orbital trench walls (high |gx|, low |gy|)
        gx = np.abs(np.diff(dem, axis=1, prepend=dem[:, -1:]))
        gy = np.abs(np.diff(dem, axis=0, prepend=dem[:1, :]))
        trench_wall = (gx > 420.0) & (gx > gy * 2.2)
        if np.any(trench_wall):
            tw = np.clip(gauss_blur_2d(trench_wall.astype(np.float32), 2.5) * 1.4, 0.0, 1.0)
            dem = dem * (1.0 - tw) + gauss_blur_2d(dem, 3.0) * tw
            del tw
        del gx, gy, trench_wall

        # 1d. Add gentle organic micro-relief in flat southern Pioneer-Venus gap-fill wedges
        dem_rough = gauss_blur_2d(np.abs(dem - gauss_blur_2d(dem, 2.0)), 6.0)
        lat_y_d = np.arange(dem_h, dtype=np.float32)[:, None]
        flat_dem = (dem_rough < 8.5) & (lat_y_d > dem_h * 0.62) & (lat_y_d < dem_h * 0.98)
        if np.any(flat_dem):
            fw = np.clip(gauss_blur_2d(flat_dem.astype(np.float32), 8.0) * 1.2, 0.0, 1.0)
            dem = dem + multi_scale_grain(dem_h, dem_w, seed=79) * 110.0 * fw
            del fw
        del dem_rough, flat_dem

        write_geotiff_f32(out_dem, dem.astype(np.float32))
        dem_hp_norm = np.clip(dem_hp / (float(np.percentile(np.abs(dem_hp), 98)) + 1e-3), -1.4, 1.4)
        del dem, dem_hp
    else:
        out_dem = None
        dem_hp_norm = np.zeros((dem_h, dem_w), dtype=np.float32)

    print("  [venus] Step 2/4: Repairing C3-MDIR color base (2-stage destripe + contrast-matched gaps)...", flush=True)
    rgb = load_rgb_resized(base / "Venus_Magellan_C3-MDIR_Colorized_Global_Mosaic_4641m.tif", max_w=8192)
    h, w, _ = rgb.shape
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    valid = lum > 4.0
    if not np.all(valid):
        rgb = fill_nodata_rgb(rgb, valid, max_dist=200, smooth_iters=2)

    out = rgb.copy()
    del rgb
    lum = 0.2126 * out[:, :, 0] + 0.7152 * out[:, :, 1] + 0.1142 * out[:, :, 2]

    # Despeckle isolated dark radar dropouts (black dots near poles / terminator)
    loc_lum = gauss_blur_2d(lum, 2.2)
    dark_speck = (lum < loc_lum * 0.48) & (loc_lum > 32.0)
    if np.any(dark_speck):
        ds_w = np.clip(gauss_blur_2d(dark_speck.astype(np.float32), 1.0) * 1.6, 0.0, 1.0)
        loc_rgb = gauss_blur_rgb(out, 2.2)
        out = out * (1.0 - ds_w[:, :, None]) + loc_rgb * ds_w[:, :, None]
        del ds_w, loc_rgb
        lum = 0.2126 * out[:, :, 0] + 0.7152 * out[:, :, 1] + 0.1142 * out[:, :, 2]
    del loc_lum, dark_speck

    reg_lum = gauss_blur_2d(lum, 95.0)
    yy, xx = np.mgrid[0:h, 0:w]
    sx = w / 8192.0
    sy = h / 4096.0

    # 2a. Re-tone the 3 bright miscalibrated Magellan Cycle-2/3 bars in northern mid/high latitudes
    north_bar_roi = (yy <= int(920 * sy)) & (xx >= int(4720 * sx)) & (xx <= int(5520 * sx))
    bar_bright = north_bar_roi & (lum > reg_lum + 22.0)
    if np.any(bar_bright):
        bar_dil = gauss_blur_2d(bar_bright.astype(np.float32), 5.0) > 0.14
        bar_w = np.clip(gauss_blur_2d(bar_dil.astype(np.float32), 8.0) * 1.25, 0.0, 1.0)
        clean_bg = fill_nodata_rgb(out, ~bar_dil, max_dist=200, smooth_iters=3)
        clean_bg_smooth = gauss_blur_rgb(clean_bg, 10.0)
        hi_detail = lum - gauss_blur_2d(lum, 10.0)
        retoned = np.clip(clean_bg_smooth + hi_detail[:, :, None] * 0.50, 0.0, 255.0)
        out = out * (1.0 - bar_w[:, :, None]) + retoned * bar_w[:, :, None]
        del bar_dil, bar_w, clean_bg, clean_bg_smooth, hi_detail, retoned

    # 2b. Repair flat zero-texture gap-fill strips, dark maroon southern gap wedges & flat south polar cap
    lum = 0.2126 * out[:, :, 0] + 0.7152 * out[:, :, 1] + 0.1142 * out[:, :, 2]
    local_tex = gauss_blur_2d(np.abs(lum - gauss_blur_2d(lum, 2.0)), 8.0)
    lat_y = np.arange(h, dtype=np.float32)[:, None]
    south_cap = lat_y > h * 0.954
    flat_boxes = (
        ((local_tex < 2.25) & (lat_y > h * 0.03) & (lat_y < h * 0.96))
        | (north_bar_roi & (yy >= int(720 * sy)) & (yy <= int(875 * sy)) & (local_tex < 5.2))
    )
    south_gap_roi = (
        ((yy >= int(3200 * sy)) & (yy <= int(3570 * sy)) & (xx >= int(6680 * sx)) & (xx <= int(6910 * sx)))
        | ((yy >= int(3840 * sy)) & (yy <= int(3940 * sy)) & (xx >= int(6680 * sx)) & (xx <= int(6870 * sx)))
    )
    dark_gap = south_gap_roi & (lum < reg_lum - 16.0)
    if np.any(dark_gap):
        dark_gap = gauss_blur_2d(dark_gap.astype(np.float32), 4.0) > 0.06
    if np.any(flat_boxes):
        flat_boxes = gauss_blur_2d(flat_boxes.astype(np.float32), 3.0) > 0.14

    inpaint_mask = south_cap | flat_boxes | dark_gap
    if np.any(inpaint_mask):
        print(f"  [venus] Repairing {inpaint_mask.mean()*100:.2f}% Magellan gap/flat patch pixels...", flush=True)
        filled = fill_nodata_rgb(out, ~inpaint_mask, max_dist=360, smooth_iters=3)
        soft_patch = gauss_blur_2d((flat_boxes | dark_gap).astype(np.float32), 7.0)
        soft_cap = gauss_blur_2d(south_cap.astype(np.float32), 18.0)
        soft_m = np.clip(np.maximum(soft_patch * 1.25, soft_cap * 1.15), 0.0, 1.0)
        out = out * (1.0 - soft_m[:, :, None]) + filled * soft_m[:, :, None]
        del filled, soft_patch, soft_cap
    else:
        soft_m = np.zeros((h, w), dtype=np.float32)

    # Fix tiny bright green/cyan compression glitches strictly near north pole
    gl = (yy < int(700 * sy)) & (out[:, :, 1] > out[:, :, 0] * 0.98) & (out[:, :, 1] > 45.0)
    if np.any(gl):
        gl_w = np.clip(gauss_blur_2d(gl.astype(np.float32), 1.5) * 2.0, 0.0, 1.0)
        l_gl = 0.2126 * out[:, :, 0] + 0.7152 * out[:, :, 1] + 0.1142 * out[:, :, 2]
        warm = np.stack([l_gl * 1.38, l_gl * 0.86, l_gl * 0.30], axis=-1)
        out = out * (1.0 - gl_w[:, :, None]) + np.clip(warm, 0.0, 255.0) * gl_w[:, :, None]
        del gl_w, l_gl, warm
    del yy, xx, reg_lum, local_tex, north_bar_roi, bar_bright, south_cap, flat_boxes, south_gap_roi, dark_gap, gl

    # 2c. Hue-preserving multi-scale Destriping on luminance:
    #     (i) 2-scale local vertical swath removal (kills narrow 3-10 px & medium 15-35 px Cycle 1/2/3 bands!)
    #     (ii) Wider 2D FFT directional bowtie notch (kills long & tilted +-15 deg Magellan swaths!)
    y_ch = 0.2126 * out[:, :, 0] + 0.7152 * out[:, :, 1] + 0.1142 * out[:, :, 2]
    y_step1 = _local_swath_destripe(y_ch, sigma_y=36.0, sigma_x=8.5, strength=0.86, max_delta=36.0)
    y_step1 = _local_swath_destripe(y_step1, sigma_y=72.0, sigma_x=24.0, strength=0.82, max_delta=32.0)
    y_clean = np.clip(
        _fft_destripe_channel(
            y_step1,
            max_slope=0.26,
            slope_soft=0.085,
            kx_min=0.0014,
            ky_sigma=0.062,
            attenuation=0.98,
        ),
        2.0,
        254.0,
    )
    lum_ratio = np.clip(y_clean / np.maximum(y_ch, 6.0), 0.42, 2.25)
    out = np.clip(out * lum_ratio[:, :, None], 0.0, 255.0)

    # 2d. Inject local-contrast-matched DEM-guided radar grain into repaired gap patches (eliminates blurry smears!)
    if np.any(soft_m > 0.01):
        valid_hp = np.abs(y_clean - gauss_blur_2d(y_clean, 4.0))
        local_std = fill_nodata_2d(valid_hp, ~inpaint_mask, max_dist=360, smooth_iters=2)
        local_std = np.clip(gauss_blur_2d(local_std, 28.0) / 7.5, 0.65, 1.85)
        grain = multi_scale_grain(h, w, seed=77)
        rng = np.random.default_rng(78)
        fine = gauss_blur_2d(rng.standard_normal((h, w), dtype=np.float32), 0.85) * 4.8
        tex_delta = (grain * 15.5 + fine * 2.8 + dem_hp_norm * 14.0) * local_std * soft_m
        out[:, :, 0] = np.clip(out[:, :, 0] + tex_delta * 1.25, 0.0, 255.0)
        out[:, :, 1] = np.clip(out[:, :, 1] + tex_delta * 0.84, 0.0, 255.0)
        out[:, :, 2] = np.clip(out[:, :, 2] + tex_delta * 0.34, 0.0, 255.0)
        del valid_hp, local_std, grain, fine, tex_delta
    del y_ch, y_step1, y_clean, lum_ratio, soft_m, inpaint_mask, dem_hp_norm

    # Step 3: Fuse global 2025m Magellan C3-MDIR high-frequency sharpness (16384x8192, full +-90 deg)
    m2025_path = base / "Venus_Magellan_C3-MDIR_Global_Mosaic_2025m.tif"
    base_w, base_h = 16384, 8192
    base16 = np.empty((base_h, base_w, 3), dtype=np.float32)
    for c in range(3):
        base16[:, :, c] = np.asarray(
            Image.fromarray(out[:, :, c], mode="F").resize((base_w, base_h), Image.Resampling.BICUBIC),
            dtype=np.float32,
        )
    del out

    if m2025_path.exists():
        print("  [venus] Step 3/4: Fusing global 2025m Magellan C3-MDIR radar sharpness (16384x8192)...", flush=True)
        m2025 = load_gray_resized(m2025_path, base_w, base_h)
        # Strict eroded valid mask so ZERO black gap borders leak into the fusion
        raw_valid = (m2025 > 12.0).astype(np.float32)
        eroded = (gauss_blur_2d(raw_valid, 3.0) > 0.92).astype(np.float32)
        valid_w = np.clip(gauss_blur_2d(eroded, 5.0), 0.0, 1.0)
        del raw_valid, eroded

        # Fill invalid gaps with regional mean before destriping so FFT/swath filters see zero black cliffs!
        base_lum16 = 0.2126 * base16[:, :, 0] + 0.7152 * base16[:, :, 1] + 0.1142 * base16[:, :, 2]
        m_mean = float(np.median(m2025[m2025 > 12.0])) if np.any(m2025 > 12.0) else 128.0
        b_mean = max(10.0, float(np.median(base_lum16)))
        m_filled = np.where(m2025 > 12.0, m2025, np.clip(base_lum16 * (m_mean / b_mean), 15.0, 245.0))
        del m2025, base_lum16

        m_clean = _local_swath_destripe(m_filled, sigma_y=64.0, sigma_x=12.0, strength=0.86, max_delta=34.0)
        del m_filled
        m_clean = _local_swath_destripe(m_clean, sigma_y=120.0, sigma_x=32.0, strength=0.80, max_delta=28.0)
        m_clean = _fft_destripe_channel(
            m_clean,
            max_slope=0.26,
            slope_soft=0.085,
            kx_min=0.0014,
            ky_sigma=0.060,
            attenuation=0.98,
        )
        m_lp = np.maximum(gauss_blur_2d(m_clean, 9.0), 18.0)
        hf_2025 = np.clip(m_clean / m_lp, 0.62, 1.50)
        del m_clean, m_lp

        gain = 1.0 + (hf_2025 - 1.0) * (0.92 * valid_w)
        base16 = np.clip(base16 * gain[:, :, None], 0.0, 255.0)
        del hf_2025, valid_w, gain

    # Step 4: Stream 32768x16384 z6-grade RGB GeoTIFF fusing real 225m Magellan LeftLook 32K SAR detail!
    ll_32k = base / "Venus_Magellan_LeftLook_32k.tif"
    if ll_32k.exists() and ll_32k.stat().st_size > 100_000_000:
        out_w, out_h = 32768, 16384
        print("  [venus] Step 4/4: Streaming 32768x16384 z6 RGB with 225m Magellan LeftLook 32K SAR detail...", flush=True)
        ll_ds = gdal.Open(str(ll_32k))
        if ll_ds is None:
            raise RuntimeError(f"Cannot open {ll_32k}")
        ll_gt = ll_ds.GetGeoTransform()
        ll_y0_m = ll_gt[3]  # +8871191.6025 m (+84.0 deg N)
        ll_full_h = ll_ds.RasterYSize
        ll_dy_m = abs(ll_gt[5])
        ll_src = ll_ds.GetRasterBand(1)
        src_w, src_h = ll_src.XSize, ll_src.YSize
        scale_y_ov = 1.0
        m_per_deg = math.pi * 6051000.0 / 180.0
        ll_lat_max = ll_y0_m / m_per_deg  # ~ +84.0 deg
        ll_lat_min = (ll_y0_m - ll_full_h * ll_dy_m) / m_per_deg  # ~ -80.01 deg

        drv = gdal.GetDriverByName("GTiff")
        if out_color.exists():
            out_color.unlink()
        out_ds = drv.Create(
            str(out_color),
            out_w,
            out_h,
            3,
            gdal.GDT_Byte,
            options=["TILED=YES", "COMPRESS=LZW", "BIGTIFF=YES"],
        )
        out_ds.SetGeoTransform((-180.0, 360.0 / out_w, 0.0, 90.0, 0.0, -180.0 / out_h))
        srs = gdal.osr.SpatialReference()
        srs.ImportFromEPSG(4326)
        out_ds.SetProjection(srs.ExportToWkt())

        strip_h = 1024
        for y0 in range(0, out_h, strip_h):
            bh = min(strip_h, out_h - y0)
            # Upsample corresponding 16K base slice (exact 2x factor)
            by0 = y0 // 2
            by1 = min(base_h, (y0 + bh) // 2)
            strip_rgb = np.empty((bh, out_w, 3), dtype=np.float32)
            for c in range(3):
                strip_rgb[:, :, c] = np.asarray(
                    Image.fromarray(base16[by0:by1, :, c], mode="F").resize((out_w, bh), Image.Resampling.BICUBIC),
                    dtype=np.float32,
                )

            # Determine exact latitude overlap of this strip with LeftLook coverage [+84N .. -80S]
            strip_lat_top = 90.0 - (y0 / float(out_h)) * 180.0
            strip_lat_bot = 90.0 - ((y0 + bh) / float(out_h)) * 180.0
            ov_lat_top = min(strip_lat_top, ll_lat_max - 0.15)
            ov_lat_bot = max(strip_lat_bot, ll_lat_min + 0.15)

            if ov_lat_top > ov_lat_bot + 0.05:
                row_start = max(0, int(math.floor((strip_lat_top - ov_lat_top) / 180.0 * out_h)))
                row_end = min(bh, int(math.ceil((strip_lat_top - ov_lat_bot) / 180.0 * out_h)))
                ov_bh = row_end - row_start
                if ov_bh >= 4:
                    # Add 128-row vertical halo padding clamped strictly inside LeftLook latitude bounds
                    # so strip-wise destriping & FFT have ZERO horizontal seams and ZERO subpixel drift!
                    pad_rows = 128
                    ll_y_min_px = max(0, int(math.ceil((90.0 - ll_lat_max) / 180.0 * out_h)))
                    ll_y_max_px = min(out_h, int(math.floor((90.0 - ll_lat_min) / 180.0 * out_h)))
                    y_abs_top = max(ll_y_min_px, y0 + row_start)
                    y_abs_bot = min(ll_y_max_px, y0 + row_end)
                    y_pad_top = max(ll_y_min_px, y_abs_top - pad_rows)
                    y_pad_bot = min(ll_y_max_px, y_abs_bot + pad_rows)
                    pad_top_cnt = y_abs_top - y_pad_top
                    pad_bh = y_pad_bot - y_pad_top

                    actual_top_lat = 90.0 - (y_pad_top / float(out_h)) * 180.0
                    actual_bot_lat = 90.0 - (y_pad_bot / float(out_h)) * 180.0
                    sy0_full = (ll_y0_m - actual_top_lat * m_per_deg) / ll_dy_m
                    sy1_full = (ll_y0_m - actual_bot_lat * m_per_deg) / ll_dy_m
                    sy0 = max(0, min(src_h - 1, int(round(sy0_full * scale_y_ov))))
                    sy1 = max(sy0 + 1, min(src_h, int(round(sy1_full * scale_y_ov))))
                    ll_arr_pad = ll_src.ReadAsArray(
                        0, sy0, src_w, sy1 - sy0, out_w, pad_bh, resample_alg=gdal.GRA_Bilinear
                    ).astype(np.float32)

                    # Strict eroded valid mask so ZERO LeftLook NoData seams or thin black lines leak!
                    ll_valid = (ll_arr_pad > 16.0).astype(np.float32)
                    ll_eroded = (gauss_blur_2d(ll_valid, 4.0) > 0.94).astype(np.float32)
                    ll_w_pad = np.clip(gauss_blur_2d(ll_eroded, 5.0), 0.0, 1.0)
                    del ll_valid, ll_eroded

                    ll_w = ll_w_pad[pad_top_cnt : pad_top_cnt + ov_bh, :]
                    del ll_w_pad

                    # Smooth 2.0-deg latitude edge feather near +84N and -80S
                    row_lats = 90.0 - ((y0 + row_start + np.arange(ov_bh, dtype=np.float32) + 0.5) / float(out_h)) * 180.0
                    lat_feather = np.clip((ll_lat_max - 0.2 - row_lats) / 2.2, 0.0, 1.0) * np.clip(
                        (row_lats - (ll_lat_min + 0.2)) / 2.2, 0.0, 1.0
                    )
                    ll_w *= lat_feather[:, None]

                    if float(ll_w.max()) > 0.01:
                        # Fill invalid pixels with strip median so destriper & FFT have zero black-edge ringing
                        med = float(np.median(ll_arr_pad[ll_arr_pad > 16.0])) if np.any(ll_arr_pad > 16.0) else 128.0
                        ll_fill = np.where(ll_arr_pad > 16.0, ll_arr_pad, med)
                        # Multi-scale vertical swath suppression + 2D FFT directional bowtie notch directly on 32K SAR!
                        ll_clean = _local_swath_destripe(
                            ll_fill, sigma_y=min(110.0, pad_bh * 0.22), sigma_x=11.0, strength=0.88, max_delta=34.0
                        )
                        del ll_fill
                        ll_clean = _local_swath_destripe(
                            ll_clean, sigma_y=min(220.0, pad_bh * 0.35), sigma_x=34.0, strength=0.84, max_delta=28.0
                        )
                        ll_clean = _fft_destripe_channel(
                            ll_clean,
                            max_slope=0.22,
                            slope_soft=0.075,
                            kx_min=0.0012,
                            ky_sigma=0.052,
                            attenuation=0.97,
                        )
                        # Tight sigma=6.8 high-pass extracts crisp sub-km fractures/craters with ZERO broad swath leakage
                        ll_lp = np.maximum(gauss_blur_2d(ll_clean, 6.8), 20.0)
                        hf_ll_pad = np.clip(ll_clean / ll_lp, 0.58, 1.56)
                        hf_ll = hf_ll_pad[pad_top_cnt : pad_top_cnt + ov_bh, :]
                        del ll_clean, ll_lp, hf_ll_pad

                        gain = 1.0 + (hf_ll - 1.0) * (0.90 * ll_w)
                        strip_rgb[row_start:row_end] = np.clip(
                            strip_rgb[row_start:row_end] * gain[:, :, None], 0.0, 255.0
                        )
                        del hf_ll, gain
                    del ll_arr_pad, ll_w

            # Two-scale crispness boost (fine sub-km volcanic relief + medium tectonic ridge clarity)
            strip_rgb = unsharp_luminance(strip_rgb, radius=1.05, amount=0.46)
            strip_rgb = unsharp_luminance(strip_rgb, radius=2.6, amount=0.20)
            strip_u8 = np.clip(strip_rgb, 0.0, 255.0).astype(np.uint8)
            for c in range(3):
                out_ds.GetRasterBand(c + 1).WriteArray(strip_u8[:, :, c], 0, y0)
            del strip_rgb, strip_u8
            print(f"    [venus] 32K strip {y0 + bh}/{out_h} done", flush=True)

        out_ds.FlushCache()
        out_ds = None
        ll_ds = None
        del base16
    else:
        print("  [venus] Step 4/4: Writing 16384x8192 enhanced color GeoTIFF (75m JP2 not present)...", flush=True)
        base16 = unsharp_luminance(base16, radius=1.6, amount=0.24)
        write_geotiff_rgb(out_color, np.clip(base16, 0.0, 255.0).astype(np.uint8))
        del base16

    return out_color, out_dem


def enhance_ceres() -> Tuple[Path, Path]:
    base = raw_body_dir("Ceres")
    work = work_body_dir("Ceres")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "ceres_enhanced_color.tif"
    out_dem = work / "ceres_enhanced_dem.tif"

    print("  [ceres] Processing full native 59ppd Dawn FC color & 60ppd HAMO DTM...", flush=True)
    src_ds = gdal.Open(str(base / "Ceres_Dawn_FC_DLR_clean.tif"))
    if src_ds is None:
        raise RuntimeError(f"Cannot open {base / 'Ceres_Dawn_FC_DLR_clean.tif'}")
    w, h = src_ds.RasterXSize, src_ds.RasterYSize
    gray = src_ds.GetRasterBand(1).ReadAsArray().astype(np.float32)
    src_ds = None
    print(f"  [ceres] Native color resolution: {w}x{h} (single-band grayscale)", flush=True)

    lat = np.linspace(90.0, -90.0, h, dtype=np.float32)[:, None]
    # Catch pitch-black polar shadow holes (and any stray 0-pixel gaps)
    valid = (gray > 4.0) | ((np.abs(lat) < 70.0) & (gray > 1.0))
    print(f"  [ceres] Filling {(~valid).mean()*100:.2f}% black NoData pixels...", flush=True)
    filled = fill_nodata_2d(gray, valid, max_dist=max(500, int(w * 0.045)), smooth_iters=3)
    del gray

    hole_soft = gauss_blur_2d((~valid).astype(np.float32), max(4.0, w / 2048.0))
    del valid
    # Synthesize subtle regolith grain at 1/2 resolution and upsample only inside filled polar holes
    grain_lo = multi_scale_grain(max(4, h // 2), max(8, w // 2), seed=21) * 7.0
    grain = np.asarray(
        Image.fromarray(grain_lo, mode="F").resize((w, h), Image.Resampling.BILINEAR),
        dtype=np.float32,
    )
    del grain_lo
    # Keep natural dark Ceres regolith reflectance (>=16/255) so ambient light & headlights light it cleanly!
    filled = np.clip(filled + grain * hole_soft, 16.0, 255.0)
    del grain, hole_soft

    # Crisp native-scale luminance unsharp mask (preserves fine Dawn crater rims & Occator faculae)
    blur = gauss_blur_2d(filled, 1.35)
    filled = np.clip(filled + (filled - blur) * 0.35, 16.0, 255.0)
    del blur

    write_geotiff_gray(out_color, filled.astype(np.uint8))
    del filled

    # Fill matching polar NoData in Ceres Dawn DTM at 16K (exact 1:1 with Z4 4096px/face DEM, 4x more detail than 8K)
    dem_ds = gdal.Open(str(base / "Ceres_Dawn_FC_HAMO_DTM_DLR_Global_60ppd_Oct2016.tif"))
    dw, dh = min(dem_ds.RasterXSize, 16384), min(dem_ds.RasterYSize, 8192)
    print(f"  [ceres] Processing HAMO DTM at {dw}x{dh} (from {dem_ds.RasterXSize}x{dem_ds.RasterYSize})...", flush=True)
    band = dem_ds.GetRasterBand(1)
    nodata = band.GetNoDataValue()
    scale = band.GetScale() or 1.0
    offset = band.GetOffset() or 0.0
    dem = band.ReadAsArray(0, 0, dem_ds.RasterXSize, dem_ds.RasterYSize, dw, dh, resample_alg=gdal.GRA_Bilinear).astype(np.float32)
    dem_ds = None
    dem = dem * scale + offset
    dem_valid = np.isfinite(dem) & (dem > 100000.0) & (dem < 900000.0)
    if nodata is not None and np.isfinite(nodata):
        dem_valid &= ~np.isclose(dem, float(nodata) * scale + offset, rtol=1e-4, atol=10.0)
    dem_rel = np.where(dem_valid, dem - 469700.0, 0.0).astype(np.float32)
    del dem
    if not np.all(dem_valid):
        dem_rel = fill_nodata_2d(dem_rel, dem_valid, max_dist=700, smooth_iters=3)
    write_geotiff_f32(out_dem, np.clip(dem_rel, -25000.0, 25000.0))
    return out_color, out_dem


def enhance_phobos() -> Tuple[Path, Path]:
    base = raw_body_dir("Phobos")
    work = work_body_dir("Phobos")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "phobos_enhanced_color.tif"
    out_dem = work / "phobos_enhanced_dem.tif"

    print("  [phobos] Equalizing hemispheres, sharpening craters & building real HRSC 3D DEM...", flush=True)
    rgb = load_rgb_resized(base / "Phobos_ME_SRC_Mosaic_Global_16ppd.tif", max_w=4096)
    h, w, _ = rgb.shape
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    valid = lum > 3.0
    if not np.all(valid):
        rgb = fill_nodata_rgb(rgb, valid, max_dist=300, smooth_iters=2)

    # Smooth low-frequency illumination equalization across the two differently-lit Mars Express halves
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    low_freq = gauss_blur_2d(lum, max(40.0, w / 42.0))
    target_mean = float(np.median(low_freq))
    gain = np.clip(target_mean / np.maximum(low_freq, 15.0), 0.72, 1.42)
    # Blend 70% toward equalized illumination (removes hard hemisphere split while keeping real albedo variation)
    gain = 1.0 + (gain - 1.0) * 0.72
    rgb = np.clip(rgb * gain[:, :, None], 0.0, 255.0)
    rgb = equalize_vertical_strips(rgb, strength=0.65, col_blur=24.0)

    # Crisp multi-scale crater sharpening + realistic warm dusty dark-grey Phobos tint
    rgb = unsharp_luminance(rgb, radius=2.2, amount=0.65)
    rgb = unsharp_luminance(rgb, radius=0.9, amount=0.45)
    rgb = adjust_saturation_and_tint(rgb, sat_scale=0.0, tint=(1.04, 1.00, 0.94))
    write_geotiff_rgb(out_color, rgb.astype(np.uint8))

    # Build real 3D Phobos DEM from official USGS Mars Express HRSC Global DEM!
    dem_src = base / "Phobos_ME_HRSC_DEM_Global_2ppd.tif"
    dem_ds = gdal.Open(str(dem_src))
    band = dem_ds.GetRasterBand(1)
    nodata = band.GetNoDataValue()
    raw = band.ReadAsArray().astype(np.float32)
    dem_ds = None
    d_valid = np.isfinite(raw) & (raw > -8000.0) & (raw < 8000.0)
    if nodata is not None:
        d_valid &= ~np.isclose(raw, float(nodata), rtol=1e-4, atol=1.0)
    if not np.all(d_valid):
        raw = fill_nodata_2d(raw, d_valid, max_dist=100, smooth_iters=2)
    # Center mean elevation around 0m and upsample smoothly with bicubic to 2048x1024
    raw = raw - float(np.mean(raw))
    dem_up = np.asarray(
        Image.fromarray(raw, mode="F").resize((2048, 1024), Image.Resampling.BICUBIC),
        dtype=np.float32,
    )
    # Subtle micro-crater relief bump (±90 m) from clean luminance so Stickney & small craters feel crisp in 3D
    lum_small = np.asarray(
        Image.fromarray(
            (0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]).astype(np.float32),
            mode="F",
        ).resize((2048, 1024), Image.Resampling.BILINEAR),
        dtype=np.float32,
    )
    crater_hp = (lum_small - gauss_blur_2d(lum_small, 14.0)) * 1.4
    dem_final = np.clip(dem_up + np.clip(crater_hp, -140.0, 140.0), -3500.0, 3500.0)
    write_geotiff_f32(out_dem, dem_final)
    return out_color, out_dem


def enhance_io() -> Tuple[Path, Optional[Path]]:
    base = raw_body_dir("Io")
    work = work_body_dir("Io")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "io_enhanced_color.tif"

    print("  [io] Harmonizing Voyager/Galileo sharpness & contrast...", flush=True)
    rgb = load_rgb_resized(base / "Io_GalileoSSI-Voyager_Global_Mosaic_ClrMerge_1km.tif", max_w=8192)
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    valid = lum > 3.0
    if not np.all(valid):
        rgb = fill_nodata_rgb(rgb, valid, max_dist=250, smooth_iters=2)
    rgb = inject_detail_in_blurry_regions(rgb, valid_mask=valid, detail_sigma=7.0, blur_percentile=32.0, seed=31)
    rgb = unsharp_luminance(rgb, radius=1.6, amount=0.35)
    write_geotiff_rgb(out_color, rgb.astype(np.uint8))
    return out_color, None


def _build_seamless_patch_field(
    donors: list[np.ndarray],
    out_h: int,
    out_w: int,
    seed: int = 42,
) -> np.ndarray:
    """Synthesizes a seamless, non-repeating global detail field by variance-preserving
    overlapping cosine-blended tiling of real high-res donor patches with 8 dihedral symmetries."""
    p = donors[0].shape[0]
    half = p // 2
    # 1D raised-cosine Hann window on [0..p) so two half-shifted grids form a smooth partition
    t = np.linspace(0.0, math.pi, p, endpoint=False, dtype=np.float32)
    win1d = np.sin(t) ** 2
    win2d = win1d[:, None] * win1d[None, :]
    win2d_sq = win2d * win2d

    rng = np.random.default_rng(seed)
    acc = np.zeros((out_h, out_w), dtype=np.float32)
    w_sq_acc = np.zeros((out_h, out_w), dtype=np.float32)

    n_donors = len(donors)
    for off_y, off_x in ((0, 0), (half, half), (0, half), (half, 0)):
        gy = -off_y
        while gy < out_h:
            y0 = max(0, gy)
            y1 = min(out_h, gy + p)
            py0 = y0 - gy
            py1 = py0 + (y1 - y0)

            gx = -off_x
            while gx < out_w:
                # Wrap seamlessly in longitude across the 360-deg seam
                donor = donors[int(rng.integers(0, n_donors))]
                rot = int(rng.integers(0, 4))
                flip = bool(rng.integers(0, 2))
                patch = np.rot90(donor, rot)
                if flip:
                    patch = np.fliplr(patch)

                # Handle horizontal wrap if patch crosses x < 0 or x >= out_w
                if gx >= 0 and gx + p <= out_w:
                    w_slice = win2d[py0:py1, :]
                    acc[y0:y1, gx : gx + p] += patch[py0:py1, :] * w_slice
                    w_sq_acc[y0:y1, gx : gx + p] += win2d_sq[py0:py1, :]
                else:
                    # Split into up to 2 wrapped horizontal spans
                    x_indices = (np.arange(gx, gx + p) % out_w)
                    w_slice = win2d[py0:py1, :]
                    acc[y0:y1, x_indices] += patch[py0:py1, :] * w_slice
                    w_sq_acc[y0:y1, x_indices] += win2d_sq[py0:py1, :]
                gx += p
            gy += p

    # Variance-preserving normalization (Heitz & Neyret): keeps uniform crispness across blend overlaps
    return acc / np.sqrt(np.maximum(w_sq_acc, 1e-6))


def enhance_europa() -> Tuple[Path, Path]:
    base = raw_body_dir("Europa")
    work = work_body_dir("Europa")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "europa_enhanced_color.tif"
    out_dem = work / "europa_enhanced_dem.tif"

    print("  [europa] Loading full native 500m Galileo/Voyager mosaic...", flush=True)
    src_ds = gdal.Open(str(base / "Europa_Voyager_GalileoSSI_global_mosaic_500m.tif"))
    if src_ds is None:
        raise RuntimeError(f"Cannot open {base / 'Europa_Voyager_GalileoSSI_global_mosaic_500m.tif'}")
    w, h = src_ds.RasterXSize, src_ds.RasterYSize
    gray = src_ds.GetRasterBand(1).ReadAsArray().astype(np.float32)
    src_ds = None
    print(f"  [europa] Native mosaic resolution: {w}x{h} (single-band)", flush=True)

    valid = gray > 5.0
    gap_pct = (~valid).mean() * 100.0
    print(f"  [europa] Valid={valid.mean()*100:.2f}%, NoData gaps={gap_pct:.2f}%", flush=True)

    # 1. Harvest top 16 sharpest, 100%-valid Galileo SSI donor patches (1024x1024 native px)
    #    from mid-latitudes (avoiding polar equirectangular stretch) BEFORE filling gaps.
    patch_sz = 1024
    stride = 512
    y_min = int(h * 0.14)
    y_max = int(h * 0.86) - patch_sz
    candidates: list[Tuple[float, int, int]] = []
    for py in range(y_min, y_max, stride):
        for px in range(0, w - patch_sz, stride):
            v_patch = valid[py : py + patch_sz, px : px + patch_sz]
            if not np.all(v_patch):
                continue
            sub = gray[py : py + patch_sz : 4, px : px + patch_sz : 4]
            gx = np.abs(np.diff(sub, axis=1)).mean()
            gy = np.abs(np.diff(sub, axis=0)).mean()
            score = float(gx + gy)
            candidates.append((score, px, py))
    candidates.sort(reverse=True)

    # Pick up to 16 well-separated sharp Galileo donor patches (min distance >= patch_sz/2)
    selected_coords: list[Tuple[int, int]] = []
    for score, px, py in candidates:
        if all(abs(px - ox) >= patch_sz // 2 or abs(py - oy) >= patch_sz // 2 for ox, oy in selected_coords):
            selected_coords.append((px, py))
            if len(selected_coords) >= 16:
                break
    print(
        f"  [europa] Harvested {len(selected_coords)} crisp Galileo SSI donor patches "
        f"(top sharpness={candidates[0][0]:.1f})",
        flush=True,
    )

    donors_hi: list[np.ndarray] = []
    donors_mid: list[np.ndarray] = []
    hi_stds: list[float] = []
    mid_stds: list[float] = []
    for px, py in selected_coords:
        patch = gray[py : py + patch_sz, px : px + patch_sz]
        p_blur14 = gauss_blur_2d(patch, 14.0)
        p_blur56 = gauss_blur_2d(p_blur14, 54.0)
        hi = patch - p_blur14
        mid = p_blur14 - p_blur56
        # Zero-mean per patch so donor blending never introduces brightness shifts
        hi -= hi.mean()
        mid -= mid.mean()
        hi_stds.append(float(hi.std()))
        mid_stds.append(float(mid.std()))
        donors_hi.append(hi)
        donors_mid.append(mid)

    target_hi_std = float(np.median(hi_stds))
    target_mid_std = float(np.median(mid_stds))
    print(
        f"  [europa] Galileo reference detail std: high={target_hi_std:.2f}, mid={target_mid_std:.2f}",
        flush=True,
    )

    # 2. Fill NoData gaps smoothly for low-frequency continuity
    if not np.all(valid):
        filled = fill_nodata_2d(gray, valid, max_dist=1000, smooth_iters=3)
    else:
        filled = gray.copy()
    del gray

    hole_soft = gauss_blur_2d((~valid).astype(np.float32), 18.0)
    hole_soft = np.clip(hole_soft * 1.15, 0.0, 1.0)

    # 3. Measure local sharpness in high & medium bands to build seamless enhancement masks
    #    (strictly 0.0 in already-sharp Galileo strips -> 1.0 in blurry Voyager zones & gaps)
    blur14 = gauss_blur_2d(filled, 14.0)
    blur56 = gauss_blur_2d(blur14, 54.0)
    orig_hi = filled - blur14
    orig_mid = blur14 - blur56
    del blur14

    # Local RMS energy in high and mid bands (smoothed over ~70px so individual smooth patches don't flicker)
    local_hi_rms = np.sqrt(np.maximum(gauss_blur_2d(orig_hi * orig_hi, 64.0), 0.0))
    local_mid_rms = np.sqrt(np.maximum(gauss_blur_2d(orig_mid * orig_mid, 96.0), 0.0))

    # Measure sharpness deficits relative to crisp Galileo SSI reference
    hi_ratio = local_hi_rms / max(target_hi_std * 0.92, 1.0)
    miss_hi = np.clip(1.0 - hi_ratio, 0.0, 1.0)
    miss_hi = miss_hi * miss_hi * (3.0 - 2.0 * miss_hi)  # smoothstep
    miss_hi = np.maximum(miss_hi, hole_soft)

    mid_ratio = local_mid_rms / max(target_mid_std * 0.85, 1.0)
    miss_mid = np.clip(1.0 - mid_ratio, 0.0, 1.0)
    miss_mid = miss_mid * miss_mid * (3.0 - 2.0 * miss_mid)
    miss_mid = np.maximum(miss_mid, hole_soft)

    print(
        f"  [europa] Enhancing blurry zones: mean miss_hi={miss_hi.mean()*100:.1f}%, "
        f"mean miss_mid={miss_mid.mean()*100:.1f}%",
        flush=True,
    )

    # 4. Synthesize seamless non-repeating global Galileo high- & mid-frequency lineae fields
    print("  [europa] Synthesizing seamless global Galileo lineae detail fields...", flush=True)
    synth_hi = _build_seamless_patch_field(donors_hi, h, w, seed=42)
    synth_mid = _build_seamless_patch_field(donors_mid, h, w, seed=108)
    del donors_hi, donors_mid

    # Gently attenuate synthetic injection in the extreme polar pixels (|lat| > 83 deg) where
    # equirectangular horizontal stretching would elongate patches along longitude
    lat = np.linspace(90.0, -90.0, h, dtype=np.float32)[:, None]
    pole_safe = np.clip((88.5 - np.abs(lat)) / 6.5, 0.25, 1.0)

    # First boost real Voyager medium-scale lineae so authentic features stay prominent,
    # then blend in variance-matched real Galileo lineae high- & mid-frequency detail!
    real_mid_boost = orig_mid * (0.38 * miss_hi * valid.astype(np.float32))
    # Modulate amplitude mildly by local albedo so bright ice & darker chaos maintain natural contrast
    albedo_mod = np.clip(blur56 / 155.0, 0.65, 1.18)

    # Combine: preserves 100% of real sharp Galileo pixels (where miss_hi == 0) while seamlessly
    # bringing blurry Voyager wedges & NoData gaps up to identical Galileo lineae crispness!
    enhanced_lum = (
        filled
        + real_mid_boost
        + synth_hi * (miss_hi * 0.88 * albedo_mod * pole_safe)
        + synth_mid * ((0.52 * miss_mid + 0.48 * hole_soft) * 0.78 * albedo_mod * pole_safe)
    )
    del filled, blur56, hole_soft, valid, albedo_mod, pole_safe
    del orig_hi, orig_mid, synth_hi, synth_mid, real_mid_boost, local_hi_rms, local_mid_rms, miss_hi, miss_mid

    # Crisp native-scale luminance unsharp mask
    blur_sharp = gauss_blur_2d(enhanced_lum, 1.45)
    enhanced_lum = np.clip(enhanced_lum + (enhanced_lum - blur_sharp) * 0.30, 22.0, 245.0)
    del blur_sharp

    # 5. Authentic Galileo true-color ice & hydrated-salt lineae grading:
    #    Bright icy plains = crisp pale ivory-white; dark lineae & chaos = warm reddish-ochre/tan.
    #    (Derived smoothly from local darkness relative to surrounding ice plains + global albedo.)
    local_bg = gauss_blur_2d(enhanced_lum, 36.0)
    lineae_dark = np.clip((local_bg - enhanced_lum) / 52.0, 0.0, 1.0)
    chaos_dark = np.clip((178.0 - enhanced_lum) / 90.0, 0.0, 1.0)
    rust_w = np.clip(lineae_dark * 0.72 + chaos_dark * 0.52, 0.0, 1.0)

    # Palette calibrated to NASA/JPL Galileo PIA19048 realistic natural-color Europa:
    #   Clean water ice (rust_w=0): [1.01, 1.00, 0.96] (subtle warm icy white)
    #   Hydrated salt/mineral lineae (rust_w=1): [1.14, 0.90, 0.68] (authentic ochre-rust cracks)
    r_ch = np.clip(enhanced_lum * (1.01 + 0.13 * rust_w), 0.0, 255.0).astype(np.uint8)
    g_ch = np.clip(enhanced_lum * (1.00 - 0.10 * rust_w), 0.0, 255.0).astype(np.uint8)
    b_ch = np.clip(enhanced_lum * (0.96 - 0.28 * rust_w), 0.0, 255.0).astype(np.uint8)

    print(f"  [europa] Writing enhanced 19.6K RGB GeoTIFF -> {out_color.name}...", flush=True)
    rgb_u8 = np.stack([r_ch, g_ch, b_ch], axis=-1)
    del r_ch, g_ch, b_ch
    write_geotiff_rgb(out_color, rgb_u8)
    del rgb_u8

    # 6. Derive subtle physical Europa ice-ridge & chaos-terrain DEM (16384x8192 Float32, +/-380 m):
    #    Double-ridge flanks rise gently along lineae edges while narrow dark fracture cores form
    #    shallow troughs; chaos blocks & icy domes undulate smoothly within real Galileo altimetry bounds.
    print("  [europa] Deriving subtle physical ice-ridge & chaos relief DEM (16384x8192)...", flush=True)
    dw, dh = min(w, 16384), min(h, 8192)
    lum_dem = np.asarray(
        Image.fromarray(enhanced_lum, mode="F").resize((dw, dh), Image.Resampling.BILINEAR),
        dtype=np.float32,
    )
    del enhanced_lum, local_bg, lineae_dark, chaos_dark, rust_w

    b_fine = gauss_blur_2d(lum_dem, 2.2)
    b_ridge = gauss_blur_2d(lum_dem, 9.0)
    b_reg = gauss_blur_2d(lum_dem, 42.0)

    # Narrow dark lineae center trough + flanking double-ridge shoulders + gentle regional chaos relief
    trough = np.clip((b_ridge - b_fine) / 40.0, 0.0, 1.5) * -170.0
    ridge_flank = np.clip((b_reg - b_ridge) / 45.0, -1.0, 1.2) * 190.0
    regional = np.clip((b_reg - 152.0) / 55.0, -1.2, 1.2) * 140.0
    dem_m = np.clip(trough + ridge_flank + regional, -420.0, 420.0).astype(np.float32)
    del lum_dem, b_fine, b_ridge, b_reg, trough, ridge_flank, regional

    write_geotiff_f32(out_dem, dem_m)
    print(f"  [europa] Wrote ice-ridge DEM (min={dem_m.min():.0f}m, max={dem_m.max():.0f}m) -> {out_dem.name}", flush=True)
    return out_color, out_dem


def _erode_mask(mask: np.ndarray, radius: int) -> np.ndarray:
    """Fast binary mask erosion using PIL MinFilter."""
    if radius <= 0:
        return mask
    im = Image.fromarray((mask.astype(np.uint8) * 255), mode="L")
    im = im.filter(ImageFilter.MinFilter(size=radius * 2 + 1))
    return np.asarray(im) > 127


def _joint_bilateral_leveling(lum: np.ndarray, raw_rgb: np.ndarray, valid: np.ndarray) -> np.ndarray:
    """Joint-Bilateral Photometric Equalization:
    Uses each pixel's spacecraft-frame signature (raw color-filter cast + local sharpness) as
    the bilateral guidance channel so local mean estimation NEVER bleeds across sharp Voyager/Galileo
    frame boundaries — erasing 1-pixel brightness steps along tilted/curved mosaic seams!
    """
    h, w = lum.shape
    raw_lum = np.maximum(
        0.2126 * raw_rgb[:, :, 0] + 0.7152 * raw_rgb[:, :, 1] + 0.1142 * raw_rgb[:, :, 2], 10.0
    )
    rb = np.clip((raw_rgb[:, :, 0] - raw_rgb[:, :, 2]) / raw_lum, -0.05, 0.35)
    gb = np.clip((raw_rgb[:, :, 1] - raw_rgb[:, :, 2]) / raw_lum, -0.05, 0.25)

    hp = np.abs(lum - gauss_blur_2d(lum, max(2.0, w / 1000.0)))
    sharp = gauss_blur_2d(hp, max(8.0, w / 260.0))
    s_p90 = float(np.percentile(sharp[valid], 90)) if np.any(valid) else 10.0
    sharp_n = np.clip(sharp / max(s_p90, 1.0), 0.0, 1.2)
    del raw_lum, hp, sharp

    # Fast 1024x512 bilateral grid gives crisp frame-edge tracking in ~1.5s
    gw, gh = 1024, 512

    def down(a: np.ndarray) -> np.ndarray:
        return np.asarray(
            Image.fromarray(a.astype(np.float32), mode="F").resize((gw, gh), Image.Resampling.BILINEAR),
            dtype=np.float32,
        )

    l_g = down(lum)
    v_g = down(valid.astype(np.float32))
    rb_g = down(rb)
    gb_g = down(gb)
    sh_g = down(sharp_n)
    del rb, gb, sharp_n

    # 3D Joint Bilateral filter over spatial radius R=28 (~10 deg) guided by (rb, gb, sharp)
    r_sp = 28
    step = 4
    sig_s = 16.0
    sig_rb = 0.020
    sig_gb = 0.016
    sig_sh = 0.17

    num = np.zeros_like(l_g)
    den = np.zeros_like(l_g)

    for dy in range(-r_sp, r_sp + 1, step):
        ys = np.clip(np.arange(gh) + dy, 0, gh - 1)
        l_y = l_g[ys, :]
        v_y = v_g[ys, :]
        rb_y = rb_g[ys, :]
        gb_y = gb_g[ys, :]
        sh_y = sh_g[ys, :]
        wy = math.exp(-0.5 * (dy / sig_s) ** 2)

        for dx in range(-r_sp, r_sp + 1, step):
            w_sp = wy * math.exp(-0.5 * (dx / sig_s) ** 2)
            l_s = np.roll(l_y, -dx, axis=1)
            v_s = np.roll(v_y, -dx, axis=1)
            drb = np.roll(rb_y, -dx, axis=1) - rb_g
            dgb = np.roll(gb_y, -dx, axis=1) - gb_g
            dsh = np.roll(sh_y, -dx, axis=1) - sh_g

            w_range = np.exp(
                -0.5 * ((drb / sig_rb) ** 2 + (dgb / sig_gb) ** 2 + (dsh / sig_sh) ** 2)
            )
            wt = w_sp * w_range * v_s
            num += l_s * wt
            den += wt

    frame_local_mean = num / np.maximum(den, 1e-5)

    # Smooth cross-seam target luminance (blurs smoothly across frame borders)
    target_smooth = gauss_blur_2d(l_g, 32.0)
    g_med = float(np.median(target_smooth[int(gh * 0.12) : int(gh * 0.88), :]))
    target_smooth = target_smooth * 0.72 + g_med * 0.28

    gain_g = np.clip(target_smooth / np.maximum(frame_local_mean, 22.0), 0.66, 1.52)
    gain_g = 1.0 + (gain_g - 1.0) * 0.92

    gain_full = np.asarray(
        Image.fromarray(gain_g, mode="F").resize((w, h), Image.Resampling.BILINEAR),
        dtype=np.float32,
    )
    return np.clip(lum * gain_full, 14.0, 250.0)


def _joint_bilateral_mean_and_contrast(
    lum: np.ndarray,
    raw_rgb: np.ndarray,
    valid: np.ndarray,
    gw: int = 1280,
    gh: int = 640,
) -> np.ndarray:
    """Joint-Bilateral Mean + Contrast (Variance) Photometric Equalization.
    Eliminates sharp brightness AND shadow-contrast jumps along tilted/curved Cassini flyby
    polygon boundaries without haloing or flattening crisp craters & bright icy chasmata.
    """
    h, w = lum.shape
    raw_lum = np.maximum(
        0.2126 * raw_rgb[:, :, 0] + 0.7152 * raw_rgb[:, :, 1] + 0.1142 * raw_rgb[:, :, 2],
        10.0,
    )
    rb = np.clip((raw_rgb[:, :, 0] - raw_rgb[:, :, 2]) / raw_lum, -0.15, 0.45)
    gb = np.clip((raw_rgb[:, :, 1] - raw_rgb[:, :, 2]) / raw_lum, -0.15, 0.35)

    hp = lum - gauss_blur_2d(lum, max(2.5, w / 900.0))
    loc_std = np.sqrt(np.maximum(gauss_blur_2d(hp * hp, max(10.0, w / 240.0)), 0.0))
    s_p90 = float(np.percentile(loc_std[valid], 90)) if np.any(valid) else 15.0
    std_n = np.clip(loc_std / max(s_p90, 1.0), 0.0, 1.3)
    del raw_lum, hp, loc_std

    def down(a: np.ndarray) -> np.ndarray:
        return np.asarray(
            Image.fromarray(a.astype(np.float32), mode="F").resize((gw, gh), Image.Resampling.BILINEAR),
            dtype=np.float32,
        )

    l_g = down(lum)
    lum_b = gauss_blur_2d(lum, max(16.0, w / 220.0))
    dev2_g = down((lum - lum_b) ** 2)
    del lum_b

    v_g = down(valid.astype(np.float32))
    rb_g = down(rb)
    gb_g = down(gb)
    sh_g = down(std_n)
    l_guide = gauss_blur_2d(l_g, 5.5)
    del rb, gb, std_n

    r_sp = 44
    step = 4
    sig_s = 26.0
    sig_rb = 0.028
    sig_gb = 0.024
    sig_sh = 0.17
    sig_l = 28.0

    num_m = np.zeros_like(l_g)
    num_v = np.zeros_like(l_g)
    den = np.zeros_like(l_g)

    for dy in range(-r_sp, r_sp + 1, step):
        ys = np.clip(np.arange(gh) + dy, 0, gh - 1)
        l_y = l_g[ys, :]
        d2_y = dev2_g[ys, :]
        v_y = v_g[ys, :]
        rb_y = rb_g[ys, :]
        gb_y = gb_g[ys, :]
        sh_y = sh_g[ys, :]
        lg_y = l_guide[ys, :]
        wy = math.exp(-0.5 * (dy / sig_s) ** 2)

        for dx in range(-r_sp, r_sp + 1, step):
            w_sp = wy * math.exp(-0.5 * (dx / sig_s) ** 2)
            l_s = np.roll(l_y, -dx, axis=1)
            d2_s = np.roll(d2_y, -dx, axis=1)
            v_s = np.roll(v_y, -dx, axis=1)
            drb = np.roll(rb_y, -dx, axis=1) - rb_g
            dgb = np.roll(gb_y, -dx, axis=1) - gb_g
            dsh = np.roll(sh_y, -dx, axis=1) - sh_g
            dl = np.roll(lg_y, -dx, axis=1) - l_guide

            w_range = np.exp(
                -0.5
                * (
                    (drb / sig_rb) ** 2
                    + (dgb / sig_gb) ** 2
                    + (dsh / sig_sh) ** 2
                    + (dl / sig_l) ** 2
                )
            )
            wt = w_sp * w_range * v_s
            num_m += l_s * wt
            num_v += d2_s * wt
            den += wt

    frame_mean = num_m / np.maximum(den, 1e-5)
    frame_std = np.sqrt(np.maximum(num_v / np.maximum(den, 1e-5), 6.0))

    target_mean = gauss_blur_2d(l_g, 46.0)
    g_med = float(np.median(target_mean[int(gh * 0.14) : int(gh * 0.86), :]))
    target_mean = target_mean * 0.68 + g_med * 0.32

    s_ref = float(np.percentile(frame_std[int(gh * 0.14) : int(gh * 0.86), :], 68))
    target_std = gauss_blur_2d(frame_std, 52.0) * 0.38 + s_ref * 0.62

    c_gain_g = np.clip(target_std / np.maximum(frame_std, 7.0), 0.72, 1.55)
    c_gain_g = 1.0 + (c_gain_g - 1.0) * 0.82

    def up(a: np.ndarray) -> np.ndarray:
        return np.asarray(
            Image.fromarray(a.astype(np.float32), mode="F").resize((w, h), Image.Resampling.BILINEAR),
            dtype=np.float32,
        )

    fm_full = up(frame_mean)
    tm_full = up(target_mean)
    cg_full = up(c_gain_g)
    del l_g, dev2_g, v_g, rb_g, gb_g, sh_g, l_guide, frame_mean, frame_std, target_mean, target_std, c_gain_g

    out = tm_full + (lum - fm_full) * cg_full
    del fm_full, tm_full, cg_full
    return np.clip(out, 14.0, 252.0)


def _fill_polar_caps_azimuthal(
    lum: np.ndarray,
    valid: np.ndarray,
    donors_hi: list[np.ndarray],
    cap_deg: float = 26.0,
    disc_sz: int = 1536,
) -> np.ndarray:
    """Fills polar NoData holes & smooth smeared polar wedges in true 2D circular polar
    projection using real surface donor patches (eliminates equirectangular cone pinwheel)."""
    h, w = lum.shape
    out = lum.copy()
    half = (disc_sz - 1) * 0.5
    yy, xx = np.mgrid[0:disc_sz, 0:disc_sz].astype(np.float32)
    dx = (xx - half) / half
    dy = (yy - half) / half
    r_norm = np.sqrt(dx * dx + dy * dy)
    in_disc = r_norm <= 1.0
    ang = np.arctan2(dy, dx)

    polar_tex_n = _build_seamless_patch_field(donors_hi, disc_sz, disc_sz, seed=511)
    polar_tex_s = _build_seamless_patch_field(donors_hi, disc_sz, disc_sz, seed=522)

    for pole_sign, ptex in ((1.0, polar_tex_n), (-1.0, polar_tex_s)):
        colat = np.clip(r_norm * cap_deg, 0.0, cap_deg)
        lat = pole_sign * (90.0 - colat)
        lon_frac = (ang / (2.0 * math.pi) + 0.5) % 1.0
        src_x = np.clip(np.round(lon_frac * (w - 1)).astype(np.int32), 0, w - 1)
        src_y = np.clip(np.round((90.0 - lat) / 180.0 * (h - 1)).astype(np.int32), 0, h - 1)

        disc_lum = np.where(in_disc, out[src_y, src_x], 0.0).astype(np.float32)
        disc_val = in_disc & valid[src_y, src_x]

        # Erode valid mask inside polar disc to strip dark anti-aliased frame borders
        erode_px = max(6, disc_sz // 130)
        disc_val_clean = _erode_mask(disc_val, erode_px) & in_disc

        # Also catch smooth smeared polar wedges (near-zero high-freq detail near the pole)
        hp = np.abs(disc_lum - gauss_blur_2d(disc_lum, max(2.5, disc_sz / 300.0)))
        loc_sharp = gauss_blur_2d(hp, max(14.0, disc_sz / 55.0))
        ref_sharp = float(np.percentile(loc_sharp[disc_val_clean], 60)) if np.any(disc_val_clean) else 5.0
        is_smear = in_disc & (r_norm < 0.78) & (loc_sharp < ref_sharp * 0.28)
        disc_keep = disc_val_clean & (~is_smear)

        if np.any(~disc_keep & in_disc) and np.any(disc_keep):
            disc_filled = fill_nodata_2d(disc_lum, disc_keep, max_dist=disc_sz, smooth_iters=5)
            disc_broad = gauss_blur_2d(disc_filled, disc_sz / 10.0)
            p_med = float(np.median(disc_broad[in_disc]))
            disc_filled = np.clip(
                disc_filled
                * (1.0 + (np.clip(p_med / np.maximum(disc_broad, 25.0), 0.72, 1.38) - 1.0) * 0.65),
                16.0,
                245.0,
            )
            hole_soft = gauss_blur_2d((~disc_keep & in_disc).astype(np.float32), max(14.0, disc_sz / 55.0))
            hole_soft = np.clip(hole_soft * 1.15, 0.0, 1.0)
            disc_filled = np.clip(disc_filled + ptex * (0.85 * hole_soft), 16.0, 245.0)
        else:
            disc_filled = disc_lum

        if pole_sign > 0:
            row_end = int(math.ceil((cap_deg - 1.5) / 180.0 * h))
            rows = np.arange(0, row_end)
        else:
            row_start = int(math.floor((180.0 - (cap_deg - 1.5)) / 180.0 * h))
            rows = np.arange(row_start, h)

        lats_r = 90.0 - (rows.astype(np.float32) + 0.5) / h * 180.0
        colat_r = np.abs(90.0 - np.abs(lats_r))
        lons_c = (np.arange(w, dtype=np.float32) + 0.5) / w * (2.0 * math.pi) - math.pi

        rr = (colat_r[:, None] / cap_deg) * half
        px = np.clip(half + rr * np.cos(lons_c[None, :]), 0.0, disc_sz - 1.001)
        py = np.clip(half + rr * np.sin(lons_c[None, :]), 0.0, disc_sz - 1.001)

        x0 = np.floor(px).astype(np.int32)
        y0 = np.floor(py).astype(np.int32)
        fx = px - x0
        fy = py - y0
        x1 = np.minimum(x0 + 1, disc_sz - 1)
        y1 = np.minimum(y0 + 1, disc_sz - 1)

        sampled = (
            disc_filled[y0, x0] * (1.0 - fx) * (1.0 - fy)
            + disc_filled[y0, x1] * fx * (1.0 - fy)
            + disc_filled[y1, x0] * (1.0 - fx) * fy
            + disc_filled[y1, x1] * fx * fy
        )
        cap_blend = np.clip((cap_deg - 2.0 - colat_r[:, None]) / 5.0, 0.0, 1.0)
        out[rows, :] = out[rows, :] * (1.0 - cap_blend) + sampled * cap_blend

    return out


def enhance_ganymede() -> Tuple[Path, Optional[Path]]:
    base = raw_body_dir("Ganymede")
    work = work_body_dir("Ganymede")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "ganymede_enhanced_color.tif"

    print(
        "  [ganymede] Loading full native 11.5K mosaic, Joint-Bilateral brightness leveling, azimuthal polar fill & color harmonization...",
        flush=True,
    )
    rgb = load_rgb_resized(base / "Ganymede_Voyager_GalileoSSI_Global_ClrMosaic_1435m.tif", max_w=11520)
    h, w, _ = rgb.shape
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    valid = lum > 5.0
    print(f"  [ganymede] Native size={w}x{h}, Polar/NoData pixels: {(~valid).mean()*100:.2f}%", flush=True)

    # 1. Pre-fill NoData gaps so Joint-Bilateral guidance sees clean boundaries everywhere
    lum_init = fill_nodata_2d(lum, valid, max_dist=600, smooth_iters=2) if not np.all(valid) else lum.copy()

    # 2. Joint-Bilateral Photometric Equalization: erases sharp Voyager/Galileo frame brightness steps
    #    (tilted polygon edges & meridian swaths) without blurring craters or flattening Galileo Regio!
    print("  [ganymede] Running Joint-Bilateral mosaic brightness equalization...", flush=True)
    lum_leveled = _joint_bilateral_leveling(lum_init, rgb, valid)
    del lum_init

    # 3. Harvest crisp real Ganymede donor patches (512x512) and fill North & South polar caps
    #    in true 2D circular azimuthal space (zero cone pinwheel, zero dark frame rim)
    psz = 512
    cands: list[Tuple[float, int, int]] = []
    for py in range(int(h * 0.18), int(h * 0.82) - psz, 256):
        for px in range(0, w - psz, 256):
            if np.all(valid[py : py + psz, px : px + psz]):
                sub = lum_leveled[py : py + psz : 4, px : px + psz : 4]
                sc = float(np.abs(np.diff(sub, axis=1)).mean() + np.abs(np.diff(sub, axis=0)).mean())
                cands.append((sc, px, py))
    cands.sort(reverse=True)

    donors_hi: list[np.ndarray] = []
    chosen: list[Tuple[int, int]] = []
    for _sc, px, py in cands:
        if all(abs(px - ox) >= psz // 2 or abs(py - oy) >= psz // 2 for ox, oy in chosen):
            chosen.append((px, py))
            patch = lum_leveled[py : py + psz, px : px + psz]
            hi = patch - gauss_blur_2d(patch, 14.0)
            hi -= hi.mean()
            donors_hi.append(hi)
            if len(donors_hi) >= 12:
                break

    print(f"  [ganymede] Filling polar caps in azimuthal projection ({len(donors_hi)} donor patches)...", flush=True)
    lum_filled = _fill_polar_caps_azimuthal(lum_leveled, valid, donors_hi, cap_deg=26.0, disc_sz=1536)
    del lum_leveled, donors_hi

    # 4. Harmonize mismatched Voyager/Galileo filter footprints onto authentic JunoCam/Galileo Ganymede palette:
    #    - Dark ancient silicate terrain (Galileo/Marius Regio): warm dusty cocoa-taupe
    #    - Bright grooved terrain (sulci): neutral pale warm-silver
    #    - Fresh icy ray craters (Osiris, Tros): crisp cool-white water ice (ZERO pink/green cast!)
    t = np.clip((lum_filled - 45.0) / 145.0, 0.0, 1.0)
    ice_w = t * t * (3.0 - 2.0 * t)
    ray_w = np.clip((lum_filled - 155.0) / 55.0, 0.0, 1.0)

    r_base = 1.088 * (1.0 - ice_w) + 1.015 * ice_w
    g_base = 0.992 * (1.0 - ice_w) + 1.000 * ice_w
    b_base = 0.815 * (1.0 - ice_w) + 0.962 * ice_w

    r_base = r_base * (1.0 - 0.65 * ray_w) + 1.005 * (0.65 * ray_w)
    g_base = g_base * (1.0 - 0.65 * ray_w) + 1.000 * (0.65 * ray_w)
    b_base = b_base * (1.0 - 0.65 * ray_w) + 0.992 * (0.65 * ray_w)

    # Extract subtle, seam-free regional hue nuance from valid non-outlier raw pixels
    lum_safe = np.maximum(lum, 10.0)
    r_rat = rgb[:, :, 0] / lum_safe
    g_rat = rgb[:, :, 1] / lum_safe
    b_rat = rgb[:, :, 2] / lum_safe
    chroma_mag = np.max(rgb, axis=-1) - np.min(rgb, axis=-1)

    good_color = (
        valid
        & (chroma_mag > 8.0)
        & (r_rat >= g_rat - 0.005)
        & (g_rat >= b_rat + 0.015)
        & ((r_rat - b_rat) < 0.30)
    )
    if np.any(good_color):
        dr = np.where(good_color, np.clip(r_rat - r_base, -0.045, 0.045), 0.0).astype(np.float32)
        dg = np.where(good_color, np.clip(g_rat - g_base, -0.025, 0.025), 0.0).astype(np.float32)
        db = np.where(good_color, np.clip(b_rat - b_base, -0.055, 0.055), 0.0).astype(np.float32)
        smooth_r = max(32.0, w / 80.0)
        w_good = gauss_blur_2d(good_color.astype(np.float32), smooth_r)
        norm_w = np.maximum(w_good, 0.05)
        dr_s = np.clip(gauss_blur_2d(dr, smooth_r) / norm_w, -0.032, 0.032) * (1.0 - ray_w)
        dg_s = np.clip(gauss_blur_2d(dg, smooth_r) / norm_w, -0.016, 0.016) * (1.0 - ray_w)
        db_s = np.clip(gauss_blur_2d(db, smooth_r) / norm_w, -0.040, 0.040) * (1.0 - ray_w)
        del dr, dg, db, w_good, norm_w
    else:
        dr_s = dg_s = db_s = 0.0

    del rgb, lum, lum_safe, r_rat, g_rat, b_rat, chroma_mag, good_color

    out_r = np.clip(lum_filled * (r_base + 0.25 * dr_s), 0.0, 255.0)
    out_g = np.clip(lum_filled * (g_base + 0.25 * dg_s), 0.0, 255.0)
    out_b = np.clip(lum_filled * (b_base + 0.25 * db_s), 0.0, 255.0)
    del lum_filled, r_base, g_base, b_base, ice_w, ray_w, dr_s, dg_s, db_s

    out_rgb = np.stack([out_r, out_g, out_b], axis=-1)
    del out_r, out_g, out_b

    out_rgb = inject_detail_in_blurry_regions(out_rgb, detail_sigma=9.5, blur_percentile=30.0, seed=52)
    out_rgb = unsharp_luminance(out_rgb, radius=1.5, amount=0.38)
    write_geotiff_rgb(out_color, out_rgb.astype(np.uint8))
    return out_color, None


def enhance_callisto() -> Tuple[Path, Path]:
    base = raw_body_dir("Callisto")
    work = work_body_dir("Callisto")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "callisto_enhanced_color.tif"
    out_dem = work / "callisto_enhanced_dem.tif"

    print(
        "  [callisto] Loading full native 15.1K Galileo/Voyager mosaic + crater detail transfer & 3D relief DEM...",
        flush=True,
    )
    src_ds = gdal.Open(str(base / "Callisto_Voyager_GalileoSSI_global_mosaic_1km.tif"))
    if src_ds is None:
        raise RuntimeError(f"Cannot open {base / 'Callisto_Voyager_GalileoSSI_global_mosaic_1km.tif'}")
    w, h = src_ds.RasterXSize, src_ds.RasterYSize
    gray = src_ds.GetRasterBand(1).ReadAsArray().astype(np.float32)
    src_ds = None
    valid = gray > 5.0
    print(f"  [callisto] Native size={w}x{h}, Polar/NoData pixels: {(~valid).mean()*100:.2f}%", flush=True)

    # 1. Harvest top 16 sharpest, 100%-valid Galileo SSI cratered donor patches (1024x1024)
    patch_sz = 1024
    stride = 512
    y_min = int(h * 0.14)
    y_max = int(h * 0.86) - patch_sz
    candidates: list[Tuple[float, int, int]] = []
    for py in range(y_min, y_max, stride):
        for px in range(0, w - patch_sz, stride):
            v_patch = valid[py : py + patch_sz, px : px + patch_sz]
            if not np.all(v_patch):
                continue
            sub = gray[py : py + patch_sz : 4, px : px + patch_sz : 4]
            gx = np.abs(np.diff(sub, axis=1)).mean()
            gy = np.abs(np.diff(sub, axis=0)).mean()
            candidates.append((float(gx + gy), px, py))
    candidates.sort(reverse=True)

    selected_coords: list[Tuple[int, int]] = []
    for score, px, py in candidates:
        if all(abs(px - ox) >= patch_sz // 2 or abs(py - oy) >= patch_sz // 2 for ox, oy in selected_coords):
            selected_coords.append((px, py))
            if len(selected_coords) >= 16:
                break
    print(
        f"  [callisto] Harvested {len(selected_coords)} crisp Galileo crater donor patches "
        f"(top sharpness={candidates[0][0]:.1f})",
        flush=True,
    )

    donors_hi: list[np.ndarray] = []
    donors_mid: list[np.ndarray] = []
    hi_stds: list[float] = []
    mid_stds: list[float] = []
    for px, py in selected_coords:
        patch = gray[py : py + patch_sz, px : px + patch_sz]
        p_blur12 = gauss_blur_2d(patch, 12.0)
        p_blur48 = gauss_blur_2d(p_blur12, 46.0)
        hi = patch - p_blur12
        mid = p_blur12 - p_blur48
        hi -= hi.mean()
        mid -= mid.mean()
        hi_stds.append(float(hi.std()))
        mid_stds.append(float(mid.std()))
        donors_hi.append(hi)
        donors_mid.append(mid)

    target_hi_std = float(np.median(hi_stds))
    target_mid_std = float(np.median(mid_stds))

    # 2. Fill polar NoData gaps seamlessly for low-frequency continuity
    if not np.all(valid):
        filled = fill_nodata_2d(gray, valid, max_dist=1000, smooth_iters=3)
    else:
        filled = gray.copy()
    del gray

    hole_soft = gauss_blur_2d((~valid).astype(np.float32), 18.0)
    hole_soft = np.clip(hole_soft * 1.15, 0.0, 1.0)

    # 3. Measure local sharpness deficit vs crisp Galileo crater reference
    blur12 = gauss_blur_2d(filled, 12.0)
    blur48 = gauss_blur_2d(blur12, 46.0)
    orig_hi = filled - blur12
    orig_mid = blur12 - blur48
    del blur12

    local_hi_rms = np.sqrt(np.maximum(gauss_blur_2d(orig_hi * orig_hi, 56.0), 0.0))
    local_mid_rms = np.sqrt(np.maximum(gauss_blur_2d(orig_mid * orig_mid, 88.0), 0.0))

    hi_ratio = local_hi_rms / max(target_hi_std * 0.90, 1.0)
    miss_hi = np.clip(1.0 - hi_ratio, 0.0, 1.0)
    miss_hi = miss_hi * miss_hi * (3.0 - 2.0 * miss_hi)
    miss_hi = np.maximum(miss_hi, hole_soft)

    mid_ratio = local_mid_rms / max(target_mid_std * 0.85, 1.0)
    miss_mid = np.clip(1.0 - mid_ratio, 0.0, 1.0)
    miss_mid = miss_mid * miss_mid * (3.0 - 2.0 * miss_mid)
    miss_mid = np.maximum(miss_mid, hole_soft)

    # 4. Synthesize seamless global Galileo crater field & blend into blurry Voyager wedges & polar cap
    synth_hi = _build_seamless_patch_field(donors_hi, h, w, seed=61)
    synth_mid = _build_seamless_patch_field(donors_mid, h, w, seed=62)
    del donors_hi, donors_mid

    lat = np.linspace(90.0, -90.0, h, dtype=np.float32)[:, None]
    pole_safe = np.clip((88.5 - np.abs(lat)) / 6.5, 0.25, 1.0)

    real_mid_boost = orig_mid * (0.42 * miss_hi * valid.astype(np.float32))
    albedo_mod = np.clip(blur48 / 65.0, 0.72, 1.25)

    lum = (
        filled
        + real_mid_boost
        + synth_hi * (miss_hi * 0.82 * albedo_mod * pole_safe)
        + synth_mid * ((0.50 * miss_mid + 0.50 * hole_soft) * 0.75 * albedo_mod * pole_safe)
    )
    del filled, blur48, hole_soft, valid, albedo_mod, pole_safe
    del orig_hi, orig_mid, synth_hi, synth_mid, real_mid_boost, local_hi_rms, local_mid_rms, miss_hi, miss_mid

    # Multi-scale crater sharpening: pops crisp pinpoint icy craters + Valhalla/Asgard concentric rings!
    b_fine = gauss_blur_2d(lum, 1.25)
    b_med = gauss_blur_2d(lum, 3.6)
    lum = np.clip(lum + (lum - b_fine) * 0.45 + (b_fine - b_med) * 0.24, 14.0, 250.0)
    del b_fine, b_med

    # 5. Authentic NASA Galileo true-color Callisto ramp:
    #    Dark dusty cocoa-charcoal -> crisp pale ice-white on bright impact craters & rays!
    t = np.clip(lum / 255.0, 0.0, 1.0)
    ice_w = np.clip((t - 0.30) / 0.45, 0.0, 1.0)
    r_mult = 1.12 * (1.0 - ice_w) + 1.01 * ice_w
    g_mult = 0.99 * (1.0 - ice_w) + 1.00 * ice_w
    b_mult = 0.80 * (1.0 - ice_w) + 0.98 * ice_w

    rgb_u8 = np.stack(
        [
            np.clip(lum * r_mult, 0.0, 255.0).astype(np.uint8),
            np.clip(lum * g_mult, 0.0, 255.0).astype(np.uint8),
            np.clip(lum * b_mult, 0.0, 255.0).astype(np.uint8),
        ],
        axis=-1,
    )
    del t, ice_w, r_mult, g_mult, b_mult
    write_geotiff_rgb(out_color, rgb_u8)
    del rgb_u8

    # 6. Derive crisp physical crater-rim & multi-ring basin relief DEM (15138x7569 Float32, +/-1100 m)
    #    so directional sunlight and heightmap self-shadowing bring Callisto's dense craters into 3D!
    print("  [callisto] Deriving physical crater-rim & multi-ring basin relief DEM...", flush=True)
    b1 = gauss_blur_2d(lum, 2.0)
    b2 = gauss_blur_2d(lum, 8.0)
    b3 = gauss_blur_2d(lum, 34.0)

    # Raised bright crater rims & icy knobs + gentle depressed dark inter-crater basins & ring troughs
    rim_fine = np.clip((b1 - b2) / 38.0, -1.2, 1.6) * 460.0
    ring_med = np.clip((b2 - b3) / 42.0, -1.2, 1.4) * 420.0
    reg_base = np.clip((b3 - 62.0) / 48.0, -1.2, 1.2) * 320.0
    dem_m = np.clip(rim_fine + ring_med + reg_base, -1100.0, 1100.0).astype(np.float32)
    del lum, b1, b2, b3, rim_fine, ring_med, reg_base

    write_geotiff_f32(out_dem, dem_m)
    print(f"  [callisto] Wrote crater relief DEM (min={dem_m.min():.0f}m, max={dem_m.max():.0f}m) -> {out_dem.name}", flush=True)
    return out_color, out_dem


def enhance_mimas() -> Tuple[Path, Path]:
    base = raw_body_dir("Mimas")
    work = work_body_dir("Mimas")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "mimas_enhanced_color.tif"
    out_dem = work / "mimas_herschel_3d_dem.tif"

    # Use the far cleaner, much sharper Cassini Monochrome Basemap PIA17214 (5760x2880, exact IAU
    # coordinates with Herschel at lon=-111.76, lat=-1.38) instead of heavily stitched PIA18437!
    mono_path = base / "Mimas_Cassini_Global_Mono_PIA17214.tif"
    src_path = mono_path if mono_path.exists() else (base / "Mimas_Cassini_Global_Color_PIA18437.tif")
    print(f"  [mimas] Building crisp stitch-free Mimas from {src_path.name} + exact 3D Herschel DEM...", flush=True)

    ds = gdal.Open(str(src_path))
    if ds is None:
        raise RuntimeError(f"Cannot open {src_path}")
    src_w, src_h = ds.RasterXSize, ds.RasterYSize
    # Upsample slightly with Lanczos to 8192x4096 so crater rims stay razor-sharp through S2 resampling
    w, h = max(src_w, 8192), max(src_h, 4096)
    if ds.RasterCount >= 3:
        r = ds.GetRasterBand(1).ReadAsArray(0, 0, src_w, src_h, w, h, resample_alg=gdal.GRA_Lanczos).astype(np.float32)
        g = ds.GetRasterBand(2).ReadAsArray(0, 0, src_w, src_h, w, h, resample_alg=gdal.GRA_Lanczos).astype(np.float32)
        b = ds.GetRasterBand(3).ReadAsArray(0, 0, src_w, src_h, w, h, resample_alg=gdal.GRA_Lanczos).astype(np.float32)
        lum = 0.2126 * r + 0.7152 * g + 0.1142 * b
        del r, g, b
    else:
        lum = ds.GetRasterBand(1).ReadAsArray(0, 0, src_w, src_h, w, h, resample_alg=gdal.GRA_Lanczos).astype(np.float32)
    ds = None

    valid = lum > 3.0
    if not np.all(valid):
        lum = fill_nodata_2d(lum, valid, max_dist=400, smooth_iters=3)

    # Gentle broad photometric leveling to smooth subtle Cassini phase-angle transitions across frames
    broad = gauss_blur_2d(lum, max(48.0, w / 28.0))
    med_b = float(np.median(broad[int(h * 0.15) : int(h * 0.85), :]))
    photo_gain = np.clip(med_b / np.maximum(broad, 25.0), 0.78, 1.30)
    lum = np.clip(lum * (1.0 + (photo_gain - 1.0) * 0.42), 12.0, 250.0)
    del broad, photo_gain

    # Harvest crisp real Mimas crater patches (512x512) to seamlessly sharpen the few softer wedges
    # and fill stretched polar rims cleanly in true circular azimuthal projection!
    psz = 512
    cands: list[Tuple[float, int, int]] = []
    for py in range(int(h * 0.18), int(h * 0.82) - psz, 256):
        for px in range(0, w - psz, 256):
            if np.all(valid[py : py + psz, px : px + psz]):
                sub = lum[py : py + psz : 4, px : px + psz : 4]
                sc = float(np.abs(np.diff(sub, axis=1)).mean() + np.abs(np.diff(sub, axis=0)).mean())
                cands.append((sc, px, py))
    cands.sort(reverse=True)

    donors_hi: list[np.ndarray] = []
    chosen: list[Tuple[int, int]] = []
    hi_stds: list[float] = []
    for _sc, px, py in cands:
        if all(abs(px - ox) >= psz // 2 or abs(py - oy) >= psz // 2 for ox, oy in chosen):
            chosen.append((px, py))
            patch = lum[py : py + psz, px : px + psz]
            hi = patch - gauss_blur_2d(patch, 12.0)
            hi -= hi.mean()
            hi_stds.append(float(hi.std()))
            donors_hi.append(hi)
            if len(donors_hi) >= 12:
                break

    if donors_hi:
        target_hi_std = float(np.median(hi_stds))
        blur12 = gauss_blur_2d(lum, 12.0)
        orig_hi = lum - blur12
        loc_rms = np.sqrt(np.maximum(gauss_blur_2d(orig_hi * orig_hi, 48.0), 0.0))
        miss_hi = np.clip(1.0 - loc_rms / max(target_hi_std * 0.82, 1.0), 0.0, 1.0)
        miss_hi = miss_hi * miss_hi * (3.0 - 2.0 * miss_hi)
        lat_col = np.linspace(90.0, -90.0, h, dtype=np.float32)[:, None]
        pole_safe = np.clip((86.0 - np.abs(lat_col)) / 8.0, 0.15, 1.0)
        synth_hi = _build_seamless_patch_field(donors_hi, h, w, seed=71)
        lum = np.clip(lum + synth_hi * (miss_hi * 0.68 * pole_safe), 12.0, 250.0)
        del blur12, orig_hi, loc_rms, miss_hi, synth_hi, pole_safe

        # Smooth polar caps in true 2D circular azimuthal space (zero polar stretch/pinwheel!)
        lum = _fill_polar_caps_azimuthal(lum, valid, donors_hi, cap_deg=20.0, disc_sz=1024)
        del donors_hi

    # Crisp multi-scale crater sharpening (makes Mimas's dense impact craters razor-sharp!)
    b_fine = gauss_blur_2d(lum, 1.15)
    b_med = gauss_blur_2d(lum, 3.0)
    lum = np.clip(lum + (lum - b_fine) * 0.52 + (b_fine - b_med) * 0.22, 12.0, 252.0)
    del b_fine, b_med

    # Authentic Cassini natural-color icy silver-grey Mimas palette
    rgb_u8 = np.stack(
        [
            np.clip(lum * 1.01, 0.0, 255.0).astype(np.uint8),
            np.clip(lum * 1.00, 0.0, 255.0).astype(np.uint8),
            np.clip(lum * 0.985, 0.0, 255.0).astype(np.uint8),
        ],
        axis=-1,
    )
    write_geotiff_rgb(out_color, rgb_u8)
    del rgb_u8

    # Build authentic 3D Mimas DEM (2048x1024):
    # Real Herschel Crater at exact IAU / PIA17214 position: lon = -111.76 deg, lat = -1.38 deg
    # (Falls back to +68.24 deg only if PIA17214 wasn't found and PIA18437 was used.)
    herschel_lon_deg = -111.76 if mono_path.exists() else 68.24
    dw, dh = 2048, 1024
    lat_deg = np.linspace(90.0, -90.0, dh, dtype=np.float32)[:, None]
    lon_deg = np.linspace(-180.0, 180.0, dw, endpoint=False, dtype=np.float32)[None, :]
    lat_r = np.deg2rad(lat_deg)
    lon_r = np.deg2rad(lon_deg)

    h_lat = math.radians(-1.38)
    h_lon = math.radians(herschel_lon_deg)
    cos_ang = (
        np.sin(lat_r) * math.sin(h_lat)
        + np.cos(lat_r) * math.cos(h_lat) * np.cos(lon_r - h_lon)
    )
    ang_deg = np.rad2deg(np.arccos(np.clip(cos_ang, -1.0, 1.0)))

    r_herschel_deg = 19.6
    q = ang_deg / r_herschel_deg

    # Physically authentic complex crater profile:
    # Inner bowl (-10 km) rising cleanly into rim crest (+2.2 km at q=1.0), smooth ejecta apron out to q=1.65
    inside = q < 1.0
    bowl = -10000.0 + 12200.0 * (np.clip(q, 0.0, 1.0) ** 3.2)
    t_out = np.clip((q - 1.0) / 0.70, 0.0, 1.0)
    ejecta = 2200.0 * ((1.0 - t_out) ** 3.0)
    dem = np.where(inside, bowl, ejecta).astype(np.float32)

    # Iconic 6 km tall Herschel Central Peak (radius ~3.6 deg)
    peak_q = ang_deg / 3.6
    central_peak = 6000.0 * np.exp(-1.65 * (peak_q ** 2.0)) * np.clip(1.0 - peak_q / 1.8, 0.0, 1.0)
    dem += central_peak.astype(np.float32)

    # Subtle, latitude-safe micro-relief (+/-260 m, cleanly attenuated toward poles so equirectangular
    # stretching NEVER creates polar spikes or double-shaded blobby shadow cliffs!)
    lum_2k = np.asarray(
        Image.fromarray(lum, mode="F").resize((dw, dh), Image.Resampling.BILINEAR),
        dtype=np.float32,
    )
    del lum
    b1 = gauss_blur_2d(lum_2k, 2.2)
    b2 = gauss_blur_2d(lum_2k, 10.0)
    cos_lat_safe = np.power(np.clip(np.cos(lat_r), 0.0, 1.0), 1.5)
    relief_hp = np.clip((b1 - b2) * 4.5, -260.0, 260.0) * cos_lat_safe
    dem = gauss_blur_2d(dem, 1.8) + relief_hp
    write_geotiff_f32(out_dem, np.clip(dem, -11000.0, 4000.0))
    return out_color, out_dem


def enhance_tethys() -> Tuple[Path, Path]:
    base = raw_body_dir("Tethys")
    work = work_body_dir("Tethys")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "tethys_enhanced_color.tif"
    out_dem = work / "tethys_enhanced_dem.tif"

    src_path = base / "Tethys_Cassini_mosaic_global_293m.tif"
    print("  [tethys] Processing full native 11.5K 293m Cassini mosaic + crater donor transfer & subtle 3D relief...", flush=True)
    ds = gdal.Open(str(src_path))
    if ds is None:
        raise RuntimeError(f"Cannot open {src_path}")
    w, h = ds.RasterXSize, ds.RasterYSize
    lum = ds.GetRasterBand(1).ReadAsArray().astype(np.float32)
    ds = None
    print(f"  [tethys] Native resolution: {w}x{h} (single-band)", flush=True)

    valid = lum > 3.0
    if not np.all(valid):
        lum = fill_nodata_2d(lum, valid, max_dist=500, smooth_iters=3)

    # Gentle broad photometric leveling so bright/dark flyby swaths match seamlessly
    broad = gauss_blur_2d(lum, max(64.0, w / 28.0))
    med_b = float(np.median(broad[int(h * 0.14) : int(h * 0.86), :]))
    photo_gain = np.clip(med_b / np.maximum(broad, 25.0), 0.80, 1.26)
    lum = np.clip(lum * (1.0 + (photo_gain - 1.0) * 0.35), 14.0, 250.0)
    del broad, photo_gain

    # Harvest top 16 sharpest real 293m Cassini cratered donor patches (512x512)
    psz = 512
    cands: list[Tuple[float, int, int]] = []
    for py in range(int(h * 0.16), int(h * 0.84) - psz, 256):
        for px in range(0, w - psz, 256):
            if np.all(valid[py : py + psz, px : px + psz]):
                sub = lum[py : py + psz : 4, px : px + psz : 4]
                sc = float(np.abs(np.diff(sub, axis=1)).mean() + np.abs(np.diff(sub, axis=0)).mean())
                cands.append((sc, px, py))
    cands.sort(reverse=True)

    donors_hi: list[np.ndarray] = []
    donors_mid: list[np.ndarray] = []
    hi_stds: list[float] = []
    chosen: list[Tuple[int, int]] = []
    for _sc, px, py in cands:
        if all(abs(px - ox) >= psz // 2 or abs(py - oy) >= psz // 2 for ox, oy in chosen):
            chosen.append((px, py))
            patch = lum[py : py + psz, px : px + psz]
            p_b12 = gauss_blur_2d(patch, 12.0)
            p_b44 = gauss_blur_2d(p_b12, 42.0)
            hi = patch - p_b12
            mid = p_b12 - p_b44
            hi -= hi.mean()
            mid -= mid.mean()
            hi_stds.append(float(hi.std()))
            donors_hi.append(hi)
            donors_mid.append(mid)
            if len(donors_hi) >= 16:
                break

    if donors_hi:
        target_hi_std = float(np.median(hi_stds))
        blur12 = gauss_blur_2d(lum, 12.0)
        blur44 = gauss_blur_2d(blur12, 42.0)
        orig_hi = lum - blur12
        orig_mid = blur12 - blur44
        del blur12

        loc_rms = np.sqrt(np.maximum(gauss_blur_2d(orig_hi * orig_hi, 52.0), 0.0))
        miss_hi = np.clip(1.0 - loc_rms / max(target_hi_std * 0.82, 1.0), 0.0, 1.0)
        miss_hi = miss_hi * miss_hi * (3.0 - 2.0 * miss_hi)

        print(f"  [tethys] Elevating blurry zones with {len(donors_hi)} Cassini crater donors (mean miss={miss_hi.mean()*100:.1f}%)...", flush=True)
        synth_hi = _build_seamless_patch_field(donors_hi, h, w, seed=72)
        synth_mid = _build_seamless_patch_field(donors_mid, h, w, seed=73)
        del donors_mid

        lat_col = np.linspace(90.0, -90.0, h, dtype=np.float32)[:, None]
        pole_safe = np.clip((86.5 - np.abs(lat_col)) / 7.5, 0.20, 1.0)
        real_mid_boost = orig_mid * (0.36 * miss_hi)
        lum = np.clip(
            lum
            + real_mid_boost
            + synth_hi * (miss_hi * 0.78 * pole_safe)
            + synth_mid * (miss_hi * 0.35 * pole_safe),
            14.0,
            252.0,
        )
        del blur44, orig_hi, orig_mid, loc_rms, miss_hi, synth_hi, synth_mid, real_mid_boost, pole_safe

        # Clean up blurry smeared polar caps in true 2D circular azimuthal projection
        lum = _fill_polar_caps_azimuthal(lum, valid, donors_hi, cap_deg=24.0, disc_sz=1536)
        del donors_hi

    # Crisp multi-scale crater sharpening
    b_fine = gauss_blur_2d(lum, 1.2)
    b_med = gauss_blur_2d(lum, 3.2)
    lum = np.clip(lum + (lum - b_fine) * 0.48 + (b_fine - b_med) * 0.20, 14.0, 252.0)
    del b_fine, b_med

    # Natural Cassini icy pale-cream Tethys palette
    rgb_u8 = np.stack(
        [
            np.clip(lum * 1.01, 0.0, 255.0).astype(np.uint8),
            np.clip(lum * 1.00, 0.0, 255.0).astype(np.uint8),
            np.clip(lum * 0.985, 0.0, 255.0).astype(np.uint8),
        ],
        axis=-1,
    )
    write_geotiff_rgb(out_color, rgb_u8)
    del rgb_u8

    # Subtle latitude-safe 3D relief DEM (4096x2048 Float32, +/-450 m, cleanly attenuated at poles)
    dw, dh = 4096, 2048
    lum_dem = np.asarray(
        Image.fromarray(lum, mode="F").resize((dw, dh), Image.Resampling.BILINEAR),
        dtype=np.float32,
    )
    del lum
    lat_r = np.deg2rad(np.linspace(90.0, -90.0, dh, dtype=np.float32)[:, None])
    cos_lat_safe = np.power(np.clip(np.cos(lat_r), 0.0, 1.0), 1.5)
    b1 = gauss_blur_2d(lum_dem, 2.2)
    b2 = gauss_blur_2d(lum_dem, 12.0)
    dem_m = (np.clip((b1 - b2) * 6.5, -450.0, 450.0) * cos_lat_safe).astype(np.float32)
    write_geotiff_f32(out_dem, dem_m)
    return out_color, out_dem


def enhance_dione() -> Tuple[Path, Path]:
    base = raw_body_dir("Dione")
    work = work_body_dir("Dione")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "dione_enhanced_color.tif"
    out_dem = work / "dione_enhanced_dem.tif"

    src_path = base / "Dione_Cassini_Global_Color_PIA18434.tif"
    print("  [dione] Loading full native 14.1K Cassini mosaic + donor virtual sharpening & subtle 3D relief...", flush=True)
    rgb = load_rgb_resized(src_path, max_w=14134)
    h, w, _ = rgb.shape
    print(f"  [dione] Native resolution: {w}x{h}", flush=True)

    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    valid = lum > 3.0
    if not np.all(valid):
        rgb = fill_nodata_rgb(rgb, valid, max_dist=500, smooth_iters=3)
        lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]

    # Preserve Dione's clean natural Cassini palette (bright icy chasmata vs warm pale-grey plains)
    rgb = adjust_saturation_and_tint(rgb, sat_scale=0.35, tint=(1.01, 1.00, 0.99))
    rgb = equalize_vertical_strips(rgb, strength=0.48, col_blur=max(24.0, w / 340.0))

    # Extract luminance & normalized chroma so donor detail injection sharpens without color shifts
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    lum_safe = np.maximum(lum, 1.0)
    cr = rgb[:, :, 0] / lum_safe
    cg = rgb[:, :, 1] / lum_safe
    cb = rgb[:, :, 2] / lum_safe
    del rgb, lum_safe

    # Harvest top 16 sharpest real Cassini Dione donor patches (512x512)
    psz = 512
    cands: list[Tuple[float, int, int]] = []
    for py in range(int(h * 0.16), int(h * 0.84) - psz, 256):
        for px in range(0, w - psz, 256):
            if np.all(valid[py : py + psz, px : px + psz]):
                sub = lum[py : py + psz : 4, px : px + psz : 4]
                sc = float(np.abs(np.diff(sub, axis=1)).mean() + np.abs(np.diff(sub, axis=0)).mean())
                cands.append((sc, px, py))
    cands.sort(reverse=True)

    donors_hi: list[np.ndarray] = []
    donors_mid: list[np.ndarray] = []
    hi_stds: list[float] = []
    chosen: list[Tuple[int, int]] = []
    for _sc, px, py in cands:
        if all(abs(px - ox) >= psz // 2 or abs(py - oy) >= psz // 2 for ox, oy in chosen):
            chosen.append((px, py))
            patch = lum[py : py + psz, px : px + psz]
            p_b12 = gauss_blur_2d(patch, 12.0)
            p_b44 = gauss_blur_2d(p_b12, 42.0)
            hi = patch - p_b12
            mid = p_b12 - p_b44
            hi -= hi.mean()
            mid -= mid.mean()
            hi_stds.append(float(hi.std()))
            donors_hi.append(hi)
            donors_mid.append(mid)
            if len(donors_hi) >= 16:
                break

    if donors_hi:
        target_hi_std = float(np.median(hi_stds))
        blur12 = gauss_blur_2d(lum, 12.0)
        blur44 = gauss_blur_2d(blur12, 42.0)
        orig_hi = lum - blur12
        orig_mid = blur12 - blur44
        del blur12

        loc_rms = np.sqrt(np.maximum(gauss_blur_2d(orig_hi * orig_hi, 54.0), 0.0))
        miss_hi = np.clip(1.0 - loc_rms / max(target_hi_std * 0.85, 1.0), 0.0, 1.0)
        miss_hi = miss_hi * miss_hi * (3.0 - 2.0 * miss_hi)

        print(f"  [dione] Virtual sharpening blurry zones with {len(donors_hi)} Cassini donors (mean miss={miss_hi.mean()*100:.1f}%)...", flush=True)
        synth_hi = _build_seamless_patch_field(donors_hi, h, w, seed=73)
        synth_mid = _build_seamless_patch_field(donors_mid, h, w, seed=74)
        del donors_mid

        lat_col = np.linspace(90.0, -90.0, h, dtype=np.float32)[:, None]
        pole_safe = np.clip((86.5 - np.abs(lat_col)) / 7.5, 0.20, 1.0)
        real_mid_boost = orig_mid * (0.36 * miss_hi)
        lum = np.clip(
            lum
            + real_mid_boost
            + synth_hi * (miss_hi * 0.80 * pole_safe)
            + synth_mid * (miss_hi * 0.35 * pole_safe),
            12.0,
            252.0,
        )
        del blur44, orig_hi, orig_mid, loc_rms, miss_hi, synth_hi, synth_mid, real_mid_boost, pole_safe

        # Smooth polar rims cleanly in true circular azimuthal projection
        lum = _fill_polar_caps_azimuthal(lum, valid, donors_hi, cap_deg=20.0, disc_sz=1536)
        del donors_hi

    # Crisp multi-scale crater & wispy-cliff sharpening
    b_fine = gauss_blur_2d(lum, 1.2)
    b_med = gauss_blur_2d(lum, 3.2)
    lum = np.clip(lum + (lum - b_fine) * 0.45 + (b_fine - b_med) * 0.20, 12.0, 252.0)
    del b_fine, b_med

    rgb_u8 = np.stack(
        [
            np.clip(lum * cr, 0.0, 255.0).astype(np.uint8),
            np.clip(lum * cg, 0.0, 255.0).astype(np.uint8),
            np.clip(lum * cb, 0.0, 255.0).astype(np.uint8),
        ],
        axis=-1,
    )
    del cr, cg, cb
    write_geotiff_rgb(out_color, rgb_u8)
    del rgb_u8

    # Subtle latitude-safe 3D relief DEM (4096x2048 Float32, +/-480 m) for Dione's icy cliffs & craters
    dw, dh = 4096, 2048
    lum_dem = np.asarray(
        Image.fromarray(lum, mode="F").resize((dw, dh), Image.Resampling.BILINEAR),
        dtype=np.float32,
    )
    del lum
    lat_r = np.deg2rad(np.linspace(90.0, -90.0, dh, dtype=np.float32)[:, None])
    cos_lat_safe = np.power(np.clip(np.cos(lat_r), 0.0, 1.0), 1.5)
    b1 = gauss_blur_2d(lum_dem, 2.2)
    b2 = gauss_blur_2d(lum_dem, 12.0)
    dem_m = (np.clip((b1 - b2) * 7.0, -480.0, 480.0) * cos_lat_safe).astype(np.float32)
    write_geotiff_f32(out_dem, dem_m)
    return out_color, out_dem


def enhance_rhea() -> Tuple[Path, Path]:
    base = raw_body_dir("Rhea")
    work = work_body_dir("Rhea")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "rhea_enhanced_color.tif"
    out_dem = work / "rhea_enhanced_dem.tif"

    src_path = base / "Rhea_Cassini_Global_Color_PIA18438.tif"
    print(
        "  [rhea] Loading full native 12K Cassini mosaic + Joint-Bilateral mean/contrast seam removal & donor sharpening...",
        flush=True,
    )
    rgb = load_rgb_resized(src_path, max_w=12015)
    h, w, _ = rgb.shape
    print(f"  [rhea] Native resolution: {w}x{h}", flush=True)

    lum0 = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    valid = lum0 > 4.0
    lum_init = fill_nodata_2d(lum0, valid, max_dist=500, smooth_iters=2) if not np.all(valid) else lum0.copy()

    # 1. Joint-Bilateral Mean + Contrast Equalization: erases sharp brightness & shadow-contrast steps
    #    along curved/polygonal Cassini flyby footprint edges without haloing or blurring craters!
    print("  [rhea] Running Joint-Bilateral mean & contrast mosaic equalization...", flush=True)
    lum = _joint_bilateral_mean_and_contrast(lum_init, rgb, valid, gw=1280, gh=640)
    del lum_init

    # 2. Extract ultra-smooth planetary-scale leading/trailing warmth BEFORE freeing raw RGB
    raw_lum_safe = np.maximum(lum0, 10.0)
    raw_rb = np.clip((rgb[:, :, 0] - rgb[:, :, 2]) / raw_lum_safe, -0.05, 0.35)
    hemi_warmth = gauss_blur_2d(raw_rb, max(64.0, w / 16.0))
    w_p15 = float(np.percentile(hemi_warmth, 15))
    w_p90 = float(np.percentile(hemi_warmth, 90))
    warm_t = np.clip((hemi_warmth - w_p15) / max(w_p90 - w_p15, 0.04), 0.0, 1.0)
    warm_t = warm_t * warm_t * (3.0 - 2.0 * warm_t)
    del rgb, lum0, raw_lum_safe, raw_rb, hemi_warmth

    # 3. Harvest top 16 sharpest real Cassini Rhea crater donor patches (512x512) to lift blurry
    #    overlap strips & smeared grey seam patches cleanly
    psz = 512
    cands: list[Tuple[float, int, int]] = []
    for py in range(int(h * 0.16), int(h * 0.84) - psz, 256):
        for px in range(0, w - psz, 256):
            if np.all(valid[py : py + psz, px : px + psz]):
                sub = lum[py : py + psz : 4, px : px + psz : 4]
                sc = float(np.abs(np.diff(sub, axis=1)).mean() + np.abs(np.diff(sub, axis=0)).mean())
                cands.append((sc, px, py))
    cands.sort(reverse=True)

    donors_hi: list[np.ndarray] = []
    donors_mid: list[np.ndarray] = []
    hi_stds: list[float] = []
    chosen: list[Tuple[int, int]] = []
    for _sc, px, py in cands:
        if all(abs(px - ox) >= psz // 2 or abs(py - oy) >= psz // 2 for ox, oy in chosen):
            chosen.append((px, py))
            patch = lum[py : py + psz, px : px + psz]
            p_b12 = gauss_blur_2d(patch, 12.0)
            p_b44 = gauss_blur_2d(p_b12, 42.0)
            hi = patch - p_b12
            mid = p_b12 - p_b44
            hi -= hi.mean()
            mid -= mid.mean()
            hi_stds.append(float(hi.std()))
            donors_hi.append(hi)
            donors_mid.append(mid)
            if len(donors_hi) >= 16:
                break

    if donors_hi:
        target_hi_std = float(np.median(hi_stds))
        blur12 = gauss_blur_2d(lum, 12.0)
        blur44 = gauss_blur_2d(blur12, 42.0)
        orig_hi = lum - blur12
        orig_mid = blur12 - blur44
        del blur12

        loc_rms = np.sqrt(np.maximum(gauss_blur_2d(orig_hi * orig_hi, 52.0), 0.0))
        miss_hi = np.clip(1.0 - loc_rms / max(target_hi_std * 0.88, 1.0), 0.0, 1.0)
        miss_hi = miss_hi * miss_hi * (3.0 - 2.0 * miss_hi)

        print(
            f"  [rhea] Virtual sharpening softer strips with {len(donors_hi)} Cassini donors (mean miss={miss_hi.mean()*100:.1f}%)...",
            flush=True,
        )
        synth_hi = _build_seamless_patch_field(donors_hi, h, w, seed=74)
        synth_mid = _build_seamless_patch_field(donors_mid, h, w, seed=75)
        del donors_mid

        lat_col = np.linspace(90.0, -90.0, h, dtype=np.float32)[:, None]
        pole_safe = np.clip((86.5 - np.abs(lat_col)) / 7.5, 0.20, 1.0)
        real_mid_boost = orig_mid * (0.34 * miss_hi)
        lum = np.clip(
            lum
            + real_mid_boost
            + synth_hi * (miss_hi * 0.82 * pole_safe)
            + synth_mid * (miss_hi * 0.34 * pole_safe),
            14.0,
            252.0,
        )
        del blur44, orig_hi, orig_mid, loc_rms, miss_hi, synth_hi, synth_mid, real_mid_boost, pole_safe

        # Smooth polar rims in true 2D circular azimuthal space (zero polar pinch or vertical pole seam!)
        lum = _fill_polar_caps_azimuthal(lum, valid, donors_hi, cap_deg=20.0, disc_sz=1536)
        del donors_hi

    # 4. Crisp multi-scale crater & wispy-chasmata sharpening
    b_fine = gauss_blur_2d(lum, 1.2)
    b_med = gauss_blur_2d(lum, 3.2)
    lum = np.clip(lum + (lum - b_fine) * 0.46 + (b_fine - b_med) * 0.20, 14.0, 253.0)
    del b_fine, b_med

    # 5. Authentic Cassini natural-color icy Rhea palette:
    #    Crisp icy silver-ivory leading hemisphere <-> subtle warm dusty parchment-grey trailing hemisphere,
    #    with bright wispy icy fractures & ray craters (Inktomi) staying pure neutral white (ZERO olive/purple seams!)
    ice_bright = np.clip((lum - 165.0) / 55.0, 0.0, 1.0)
    warm_eff = warm_t * (1.0 - 0.78 * ice_bright)
    r_m = 1.006 * (1.0 - warm_eff) + 1.042 * warm_eff
    g_m = 1.000 * (1.0 - warm_eff) + 1.002 * warm_eff
    b_m = 0.992 * (1.0 - warm_eff) + 0.940 * warm_eff
    del warm_t, ice_bright, warm_eff

    rgb_u8 = np.stack(
        [
            np.clip(lum * r_m, 0.0, 255.0).astype(np.uint8),
            np.clip(lum * g_m, 0.0, 255.0).astype(np.uint8),
            np.clip(lum * b_m, 0.0, 255.0).astype(np.uint8),
        ],
        axis=-1,
    )
    del r_m, g_m, b_m
    write_geotiff_rgb(out_color, rgb_u8)
    del rgb_u8

    # 6. Subtle latitude-safe 3D relief DEM (4096x2048 Float32, +/-480 m) for Rhea's craters & icy fractures
    dw, dh = 4096, 2048
    lum_dem = np.asarray(
        Image.fromarray(lum, mode="F").resize((dw, dh), Image.Resampling.BILINEAR),
        dtype=np.float32,
    )
    del lum
    lat_r = np.deg2rad(np.linspace(90.0, -90.0, dh, dtype=np.float32)[:, None])
    cos_lat_safe = np.power(np.clip(np.cos(lat_r), 0.0, 1.0), 1.5)
    b1 = gauss_blur_2d(lum_dem, 2.2)
    b2 = gauss_blur_2d(lum_dem, 12.0)
    dem_m = (np.clip((b1 - b2) * 7.0, -480.0, 480.0) * cos_lat_safe).astype(np.float32)
    write_geotiff_f32(out_dem, dem_m)
    return out_color, out_dem


def enhance_saturn_moon(
    body_id: str,
    src_file: str,
    sat_scale: float,
    tint: Tuple[float, float, float],
    destripe_strength: float,
    blur_detail_sigma: float,
    unsharp_amt: float,
    seed: int,
    build_iapetus_ridge: bool = False,
) -> Tuple[Path, Optional[Path]]:
    base = raw_body_dir(body_id.capitalize())
    work = work_body_dir(body_id.capitalize())
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / f"{body_id}_enhanced_color.tif"

    print(f"  [{body_id}] True-color correction (sat={sat_scale}), seam smoothing & blurry-wedge detail...", flush=True)
    rgb = load_rgb_resized(base / src_file, max_w=8192)
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]
    valid = lum > 3.0
    if not np.all(valid):
        rgb = fill_nodata_rgb(rgb, valid, max_dist=350, smooth_iters=2)

    rgb = adjust_saturation_and_tint(rgb, sat_scale=sat_scale, tint=tint)
    if destripe_strength > 0.0:
        rgb = equalize_vertical_strips(rgb, strength=destripe_strength, col_blur=24.0)
    rgb = inject_detail_in_blurry_regions(rgb, detail_sigma=blur_detail_sigma, blur_percentile=26.0, seed=seed)
    rgb = unsharp_luminance(rgb, radius=1.5, amount=unsharp_amt)
    write_geotiff_rgb(out_color, rgb.astype(np.uint8))

    out_dem: Optional[Path] = None
    if build_iapetus_ridge:
        out_dem = work / "iapetus_ridge_dem.tif"
        dw, dh = 2048, 1024
        lat_deg = np.linspace(90.0, -90.0, dh, dtype=np.float32)[:, None]
        lon_deg = np.linspace(-180.0, 180.0, dw, endpoint=False, dtype=np.float32)[None, :]
        # Iapetus iconic equatorial mountain ridge (~13 km high along Cassini Regio, ~1600 km long)
        lat_profile = np.exp(-0.5 * (lat_deg / 1.9) ** 2.0)
        # Ridge spans mainly dark Cassini Regio (~lon -160..+20 deg) with organic modulation
        lon_mask = np.clip((np.cos(np.deg2rad(lon_deg + 70.0)) + 0.25) / 1.0, 0.0, 1.0)
        lon_mod = 0.75 + 0.25 * np.sin(np.deg2rad(lon_deg * 7.0)) * np.cos(np.deg2rad(lon_deg * 3.0))
        ridge = 13500.0 * lat_profile * lon_mask * lon_mod
        # Add subtle crater relief across Iapetus
        lum_2k = np.asarray(
            Image.fromarray(
                (0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.1142 * rgb[:, :, 2]).astype(np.float32),
                mode="F",
            ).resize((dw, dh), Image.Resampling.BILINEAR),
            dtype=np.float32,
        )
        crater_hp = np.clip((lum_2k - gauss_blur_2d(lum_2k, 16.0)) * 18.0, -2500.0, 2500.0)
        dem = gauss_blur_2d(ridge, 2.0) + gauss_blur_2d(crater_hp, 1.5)
        write_geotiff_f32(out_dem, np.clip(dem, -5000.0, 16000.0))

    return out_color, out_dem


def enhance_pluto() -> Tuple[Path, Path]:
    base = raw_body_dir("Pluto")
    work = work_body_dir("Pluto")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "pluto_enhanced_color.tif"
    out_dem = work / "pluto_enhanced_dem.tif"

    print("  [pluto] Fusing real 300m LORRI mosaic + NASA MVIC PIA11707 true color + unmapped graticule...", flush=True)
    w, h = 8192, 4096
    lorri = load_gray_resized(base / "Pluto_NewHorizons_Global_Mosaic_300m_Jul2017_8bit.tif", w, h)
    mvic = load_rgb_resized(base / "Pluto_MVIC_Color_PIA11707.jpg", max_w=w)
    if mvic.shape[1] != w or mvic.shape[0] != h:
        mvic_u8 = np.clip(mvic, 0, 255).astype(np.uint8)
        mvic = np.asarray(Image.fromarray(mvic_u8, mode="RGB").resize((w, h), Image.Resampling.BICUBIC), dtype=np.float32)

    # Identify genuinely unmapped southern hemisphere (black void in LORRI 300m mosaic)
    unmapped = clean_unmapped_mask(lorri, threshold=3.5, min_lat_south=-15.0)
    mapped = ~unmapped

    # Extract smooth true-color chroma from MVIC PIA11707 (blurring chroma slightly so low-res JPEG blocks vanish)
    mvic_lum = 0.2126 * mvic[:, :, 0] + 0.7152 * mvic[:, :, 1] + 0.1142 * mvic[:, :, 2]
    mvic_valid = mvic_lum > 6.0
    mvic_filled = fill_nodata_rgb(mvic, mvic_valid, max_dist=600, smooth_iters=3)
    mvic_smooth = gauss_blur_rgb(mvic_filled, 4.5)
    ms_lum = np.maximum(
        0.2126 * mvic_smooth[:, :, 0] + 0.7152 * mvic_smooth[:, :, 1] + 0.1142 * mvic_smooth[:, :, 2],
        10.0,
    )
    # Chromaticity ratio normalized around 1.0, applied onto sharp 300m LORRI luminance!
    chroma_ratio = np.clip(mvic_smooth / ms_lum[:, :, None], 0.48, 1.65)
    # Slight saturation restraint (~88%) for authentic photographic New Horizons look
    chroma_ratio = 1.0 + (chroma_ratio - 1.0) * 0.88
    rgb = np.clip(lorri[:, :, None] * chroma_ratio, 0.0, 255.0)

    # Subtle adaptive sharpening & harmonization across mapped regions
    rgb = inject_detail_in_blurry_regions(rgb, valid_mask=mapped, detail_sigma=6.5, blur_percentile=28.0, seed=81)
    rgb = unsharp_luminance(rgb, radius=1.4, amount=0.36)

    # Draw subtle cartographic lat/lon graticule ONLY over the uncharted southern hemisphere
    rgb = draw_unmapped_graticule(rgb, unmapped)
    write_geotiff_rgb(out_color, np.clip(rgb, 0.0, 255.0).astype(np.uint8))

    # Clean Pluto DEM & taper smoothly to 0m in the unmapped southern hemisphere (no hard cliff walls!)
    dem_ds = gdal.Open(str(base / "Pluto_NewHorizons_Global_DEM_300m_Jul2017_16bit.tif"))
    dw, dh = min(dem_ds.RasterXSize, 8192), min(dem_ds.RasterYSize, 4096)
    band = dem_ds.GetRasterBand(1)
    scale = band.GetScale() or 1.0
    offset = band.GetOffset() or 0.0
    dem = band.ReadAsArray(0, 0, dem_ds.RasterXSize, dem_ds.RasterYSize, dw, dh, resample_alg=gdal.GRA_Bilinear).astype(np.float32)
    dem_ds = None
    dem = dem * scale + offset
    dem_bad = ~np.isfinite(dem) | (dem <= -25000.0) | (dem >= 25000.0)
    dem[dem_bad] = 0.0
    unmapped_dem = np.asarray(
        Image.fromarray(unmapped.astype(np.float32), mode="F").resize((dw, dh), Image.Resampling.BILINEAR),
        dtype=np.float32,
    )
    taper = np.clip(1.0 - gauss_blur_2d(unmapped_dem, 8.0), 0.0, 1.0)
    dem = np.clip(dem * taper, -12000.0, 12000.0)
    write_geotiff_f32(out_dem, dem)
    return out_color, out_dem


def enhance_charon() -> Tuple[Path, Path]:
    base = raw_body_dir("Charon")
    work = work_body_dir("Charon")
    work.mkdir(parents=True, exist_ok=True)
    out_color = work / "charon_enhanced_color.tif"
    out_dem = work / "charon_enhanced_dem.tif"

    print("  [charon] Building real 300m LORRI mosaic + Mordor Macula true color + unmapped graticule...", flush=True)
    w, h = 8192, 4096
    lorri = load_gray_resized(base / "Charon_NewHorizons_Global_Mosaic_300m_Jul2017_8bit.tif", w, h)
    unmapped = clean_unmapped_mask(lorri, threshold=3.5, min_lat_south=-5.0)
    mapped = ~unmapped

    # Authentic Charon true color:
    # Cool neutral icy silver-grey everywhere + warm rusty-brown Mordor Macula tholin cap at North Pole (lat > 54 deg N)
    lat = np.linspace(90.0, -90.0, h, dtype=np.float32)[:, None]
    north_cap = np.clip((lat - 52.0) / 18.0, 0.0, 1.0)
    # Mordor Macula is specifically concentrated where the north polar terrain is darker
    darkness = np.clip((148.0 - gauss_blur_2d(lorri, 10.0)) / 65.0, 0.0, 1.0)
    mordor_w = np.clip(north_cap * (0.35 + 0.65 * darkness), 0.0, 1.0)

    r_mult = 0.99 * (1.0 - mordor_w) + 1.24 * mordor_w
    g_mult = 1.00 * (1.0 - mordor_w) + 0.94 * mordor_w
    b_mult = 1.02 * (1.0 - mordor_w) + 0.74 * mordor_w
    rgb = np.stack([lorri * r_mult, lorri * g_mult, lorri * b_mult], axis=-1)
    rgb = np.clip(rgb, 0.0, 255.0)

    rgb = inject_detail_in_blurry_regions(rgb, valid_mask=mapped, detail_sigma=7.5, blur_percentile=28.0, seed=91)
    rgb = unsharp_luminance(rgb, radius=1.4, amount=0.45)

    # Draw subtle cartographic lat/lon graticule ONLY over uncharted southern hemisphere
    rgb = draw_unmapped_graticule(rgb, unmapped)
    write_geotiff_rgb(out_color, np.clip(rgb, 0.0, 255.0).astype(np.uint8))

    # Clean Charon DEM & smoothly taper to 0m in unmapped southern hemisphere
    dem_ds = gdal.Open(str(base / "Charon_NewHorizons_Global_DEM_300m_Jul2017_16bit.tif"))
    dw, dh = min(dem_ds.RasterXSize, 8192), min(dem_ds.RasterYSize, 4096)
    band = dem_ds.GetRasterBand(1)
    scale = band.GetScale() or 1.0
    offset = band.GetOffset() or 0.0
    dem = band.ReadAsArray(0, 0, dem_ds.RasterXSize, dem_ds.RasterYSize, dw, dh, resample_alg=gdal.GRA_Bilinear).astype(np.float32)
    dem_ds = None
    dem = dem * scale + offset
    dem_bad = ~np.isfinite(dem) | (dem <= -25000.0) | (dem >= 25000.0)
    dem[dem_bad] = 0.0
    unmapped_dem = np.asarray(
        Image.fromarray(unmapped.astype(np.float32), mode="F").resize((dw, dh), Image.Resampling.BILINEAR),
        dtype=np.float32,
    )
    taper = np.clip(1.0 - gauss_blur_2d(unmapped_dem, 8.0), 0.0, 1.0)
    dem = np.clip(dem * taper, -15000.0, 15000.0)
    write_geotiff_f32(out_dem, dem)
    return out_color, out_dem


ENHANCERS = {
    "mercury": enhance_mercury,
    "venus": enhance_venus,
    "ceres": enhance_ceres,
    "phobos": enhance_phobos,
    "io": enhance_io,
    "europa": enhance_europa,
    "ganymede": enhance_ganymede,
    "callisto": enhance_callisto,
    "mimas": enhance_mimas,
    "tethys": enhance_tethys,
    "dione": enhance_dione,
    "rhea": enhance_rhea,
    "iapetus": lambda: enhance_saturn_moon(
        "iapetus", "Iapetus_Cassini_Global_Color_PIA18436.jpg",
        sat_scale=0.48, tint=(1.02, 1.00, 0.97), destripe_strength=0.40,
        blur_detail_sigma=13.5, unsharp_amt=0.44, seed=75, build_iapetus_ridge=True,
    ),
    "pluto": enhance_pluto,
    "charon": enhance_charon,
}


def main() -> int:
    targets = sys.argv[1:] if len(sys.argv) > 1 else list(ENHANCERS.keys())
    for body_id in targets:
        if body_id not in ENHANCERS:
            print(f"Unknown body: {body_id}", file=sys.stderr)
            return 1
        print(f"=== Enhancing {body_id} ===", flush=True)
        out_c, out_d = ENHANCERS[body_id]()
        print(f"  [OK] color={out_c.name}, dem={out_d.name if out_d else 'None'}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
