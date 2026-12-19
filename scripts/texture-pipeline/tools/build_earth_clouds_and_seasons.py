"""
Build Earth's photorealistic 8K 3D Clouds & 12-Month Seasonal Atlas (UASTC KTX2).

Outputs:
  1. public/assets/textures/highres/earth_clouds_8k.ktx2 (8192x4096, linear, UASTC + Zstd + mipmaps)
     Channel layout:
       R: Crisp 8K optical cloud thickness (cleaned noise floor, full wispy cirrus fidelity)
       G: Softened cloud shadow density (periodic Gaussian sigma=3.2px for 1-tap soft surface shadows)
       B: Smooth cloud-top relief heightfield (multi-scale smoothed height for 3D directional self-shading)

  2. public/assets/textures/highres/earth_seasons_12m.ktx2 (4096x2048, sRGB, UASTC + Zstd, no mipmaps)
     Atlas layout: 4 cols x 3 rows of 1024x512 cells in y=[0..1536), bottom row y=[1536..2048) black.
     Cell index m in 0..11 (Jan=0 .. Dec=11): col = m % 4, row = m // 4.
     Each 1024x512 cell has a 4-pixel gutter on all sides (active map 1016x504 at [4..1020, 4..508]):
       - Left/right 4px gutters periodically wrap across lon = +/-180 deg.
       - Top/bottom 4px gutters clamp the polar rows.
     UV mapping in GLSL (flipY=false, +90N at v=0):
       cellOrigin = vec2(col * 1024.0, row * 512.0)
       px = cellOrigin + vec2(4.5 + eqU * 1015.0, 4.5 + eqV * 503.0)
       atlasUV = px / vec2(4096.0, 2048.0)

Inputs:
  - E:/WhiteRabbit/data/raw/Earth/Clouds/8k_earth_clouds.jpg
  - E:/WhiteRabbit/data/raw/Earth/Seasons/world.200401..12.3x5400x2700.jpg
"""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))
from enhance_planets import gauss_blur_2d  # noqa: E402
from paths import RAW_DIR, REPO_ROOT, WORK_DIR  # noqa: E402


def find_toktx() -> str:
    found = shutil.which("toktx")
    if found:
        return found
    default = Path(r"C:\Program Files\KTX-Software\bin\toktx.exe")
    if default.exists():
        return str(default)
    raise FileNotFoundError("toktx.exe not found on PATH or in C:\\Program Files\\KTX-Software\\bin")


def build_clouds_8k(toktx_bin: str, work_dir: Path, out_dir: Path) -> None:
    src = RAW_DIR / "Earth" / "Clouds" / "8k_earth_clouds.jpg"
    if not src.exists():
        raise FileNotFoundError(f"Missing 8K cloud source: {src}")

    print(f"[clouds_8k] Loading {src.name} ...", flush=True)
    im = Image.open(src).convert("L")
    w0, h0 = im.size
    print(f"[clouds_8k] Source resolution: {w0}x{h0}", flush=True)
    if (w0, h0) != (8192, 4096):
        im = im.resize((8192, 4096), Image.Resampling.LANCZOS)

    raw = np.asarray(im, dtype=np.float32) / 255.0
    del im

    # Check antimeridian seam discontinuity and apply gentle 6px periodic blend if needed
    seam_diff = float(np.mean(np.abs(raw[:, 0] - raw[:, -1])))
    print(f"[clouds_8k] Antimeridian mean abs diff: {seam_diff:.4f}", flush=True)
    if seam_diff > 0.015:
        blend_w = 8
        for k in range(blend_w):
            t = 0.5 * (1.0 - (k + 0.5) / blend_w)
            left = raw[:, k].copy()
            right = raw[:, -(k + 1)].copy()
            raw[:, k] = (1.0 - t) * left + t * right
            raw[:, -(k + 1)] = (1.0 - t) * right + t * left

    # Clean tiny JPEG quantization floor (< 0.018) so clear ocean skies stay pure 0.0
    # while keeping delicate wispy cirrus strands smooth and intact.
    ch_r = np.clip((raw - 0.018) / (1.0 - 0.018), 0.0, 1.0)
    del raw

    coverage = float(np.mean(ch_r > 0.05) * 100.0)
    mean_alpha = float(np.mean(ch_r))
    print(f"[clouds_8k] Coverage (>5%): {coverage:.1f}%, mean opacity: {mean_alpha:.3f}", flush=True)

    # Pure grayscale (R=G=B) avoids RGB endpoint crosstalk in ETC1S so 100% of block precision goes to
    # silky-smooth wispy cirrus gradients! Soft surface shadows & 3D relief height use the crisp built-in
    # Lanczos4 mipmap pyramid (LOD bias +2.2 / +1.4) at zero extra bandwidth or file size.
    u8 = np.clip(ch_r * 255.0 + 0.5, 0, 255).astype(np.uint8)
    del ch_r
    packed = np.stack([u8, u8, u8], axis=-1)
    del u8

    tmp_png = work_dir / "earth_clouds_8k_packed.png"
    print(f"[clouds_8k] Saving intermediate PNG -> {tmp_png}", flush=True)
    Image.fromarray(packed, mode="RGB").save(tmp_png, compress_level=1)
    del packed

    out_ktx2 = out_dir / "earth_clouds_8k.ktx2"
    tmp_ktx2 = work_dir / "earth_clouds_8k.ktx2"
    print(f"[clouds_8k] Encoding clean grayscale ETC1S KTX2 with Lanczos4 mipmaps -> {out_ktx2}", flush=True)
    cmd = [
        toktx_bin,
        "--t2",
        "--encode",
        "etc1s",
        "--qlevel",
        "255",
        "--clevel",
        "3",
        "--genmipmap",
        "--filter",
        "lanczos4",
        "--assign_oetf",
        "linear",
        "--threads",
        "8",
        str(tmp_ktx2),
        str(tmp_png),
    ]
    res = subprocess.run(cmd, check=False)
    if res.returncode != 0:
        raise RuntimeError(f"toktx failed for clouds_8k with exit code {res.returncode}")
    shutil.move(str(tmp_ktx2), str(out_ktx2))

    sz_mb = out_ktx2.stat().st_size / (1024 * 1024)
    print(f"[clouds_8k] SUCCESS: {out_ktx2} ({sz_mb:.2f} MB)", flush=True)


def build_seasons_12m(toktx_bin: str, work_dir: Path, out_dir: Path) -> None:
    seasons_dir = RAW_DIR / "Earth" / "Seasons"
    atlas_w, atlas_h = 4096, 2048
    cell_w, cell_h = 1024, 512
    pad = 4
    inner_w, inner_h = cell_w - 2 * pad, cell_h - 2 * pad  # 1016 x 504

    atlas = np.zeros((atlas_h, atlas_w, 3), dtype=np.uint8)

    # Probe diagnostic locations for Jan vs Jul calibration
    probes = [
        ("Germany", (10.5, 51.0)),
        ("Siberia", (95.0, 62.0)),
        ("HudsonBay", (-85.0, 59.0)),
        ("Greenland", (-42.0, 72.0)),
        ("CanadaLand", (-100.0, 56.0)),
        ("Sahara", (12.0, 23.0)),
        ("Amazon", (-62.0, -4.0)),
        ("ArcticSea", (160.0, 78.0)),
    ]

    for m in range(12):
        mm = f"{m + 1:02d}"
        src = seasons_dir / f"world.2004{mm}.3x5400x2700.jpg"
        if not src.exists():
            raise FileNotFoundError(f"Missing monthly BMNG source: {src}")

        im = Image.open(src).convert("RGB")
        resized = im.resize((inner_w, inner_h), Image.Resampling.LANCZOS)
        arr = np.asarray(resized, dtype=np.uint8)
        del im, resized

        if m in (0, 6):
            tag = "JAN" if m == 0 else "JUL"
            stats = []
            for pname, (lon, lat) in probes:
                px = int(np.clip((lon + 180.0) / 360.0 * inner_w, 0, inner_w - 1))
                py = int(np.clip((90.0 - lat) / 180.0 * inner_h, 0, inner_h - 1))
                rgb = arr[py, px]
                stats.append(f"{pname}=({rgb[0]},{rgb[1]},{rgb[2]})")
            print(f"[seasons_12m] {tag} probes: " + ", ".join(stats), flush=True)

        # Build padded cell (horizontal periodic wrap + vertical polar clamp)
        cell = np.empty((cell_h, cell_w, 3), dtype=np.uint8)
        cell[pad : pad + inner_h, pad : pad + inner_w] = arr
        # Horizontal wrap gutters
        cell[pad : pad + inner_h, :pad] = arr[:, -pad:]
        cell[pad : pad + inner_h, pad + inner_w :] = arr[:, :pad]
        # Vertical clamp gutters (including corners)
        cell[:pad, :] = cell[pad : pad + 1, :]
        cell[pad + inner_h :, :] = cell[pad + inner_h - 1 : pad + inner_h, :]

        col = m % 4
        row = m // 4
        x0 = col * cell_w
        y0 = row * cell_h
        atlas[y0 : y0 + cell_h, x0 : x0 + cell_w] = cell
        print(f"[seasons_12m] Packed month {mm} -> cell ({col},{row}) [{x0}:{x0+cell_w}, {y0}:{y0+cell_h}]", flush=True)

    tmp_png = work_dir / "earth_seasons_12m_atlas.png"
    print(f"[seasons_12m] Saving intermediate atlas PNG -> {tmp_png}", flush=True)
    Image.fromarray(atlas, mode="RGB").save(tmp_png, compress_level=1)
    del atlas

    out_ktx2 = out_dir / "earth_seasons_12m.ktx2"
    print(f"[seasons_12m] Encoding UASTC KTX2 (no mipmaps, sRGB) -> {out_ktx2}", flush=True)
    cmd = [
        toktx_bin,
        "--t2",
        "--encode",
        "uastc",
        "--uastc_quality",
        "2",
        "--uastc_rdo_l",
        "1.2",
        "--zcmp",
        "18",
        "--assign_oetf",
        "srgb",
        "--threads",
        "8",
        str(out_ktx2),
        str(tmp_png),
    ]
    res = subprocess.run(cmd, check=False)
    if res.returncode != 0:
        raise RuntimeError(f"toktx failed for seasons_12m with exit code {res.returncode}")

    sz_mb = out_ktx2.stat().st_size / (1024 * 1024)
    print(f"[seasons_12m] SUCCESS: {out_ktx2} ({sz_mb:.2f} MB)", flush=True)


def main() -> int:
    toktx_bin = find_toktx()
    work_dir = WORK_DIR / "Earth"
    work_dir.mkdir(parents=True, exist_ok=True)
    out_dir = REPO_ROOT / "public" / "assets" / "textures" / "highres"
    out_dir.mkdir(parents=True, exist_ok=True)

    build_clouds_8k(toktx_bin, work_dir, out_dir)
    build_seasons_12m(toktx_bin, work_dir, out_dir)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
