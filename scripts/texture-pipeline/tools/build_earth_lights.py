"""
Build clean 8K HDR NASA Black Marble night-lights texture (UASTC KTX2 with mipmaps).

Channel layout (linear color space):
  R: Crisp 8K city & highway radiance (gamma-compressed pow(rad, 0.72) for full 8-bit dim-town precision)
  G: Soft atmospheric urban skyglow / light-pollution dome (zero-cost in-shader bloom halo)
  B: Blazing megacity core intensity (pow(rad, 2.2) for incandescent white-gold downtown cores)

Input:  E:/WhiteRabbit/data/raw/Earth/BlackMarble_2016_3km.jpg (13500x6750 NASA Suomi NPP VIIRS)
Output: E:/WhiteRabbit/repo/public/assets/textures/highres/earth_lights_8k.ktx2
"""
from __future__ import annotations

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


def main() -> int:
    src = RAW_DIR / "Earth" / "BlackMarble_2016_3km.jpg"
    if not src.exists():
        print(f"ERROR: Missing source file: {src}", file=sys.stderr)
        return 1

    work_dir = WORK_DIR / "Earth"
    work_dir.mkdir(parents=True, exist_ok=True)
    tmp_png = work_dir / "earth_lights_8k_packed.png"

    out_dir = REPO_ROOT / "public" / "assets" / "textures" / "highres"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_ktx2 = out_dir / "earth_lights_8k.ktx2"

    print(f"[earth_lights] Loading {src.name} ...", flush=True)
    im = Image.open(src).convert("RGB")
    arr = np.asarray(im, dtype=np.float32)
    h0, w0, _ = arr.shape
    print(f"[earth_lights] Raw resolution: {w0}x{h0}", flush=True)

    r = arr[:, :, 0]
    g = arr[:, :, 1]
    b = arr[:, :, 2]
    del arr

    # NASA Black Marble 2016 renders unlit land/ice/ocean with a cool blue backdrop
    # (Ocean ~5,5,15; Sahara ~37,34,63; Greenland/Alps snow ~46,52,88 -> R,G <= 0.64 * B).
    # Subtracting the capped blue-backdrop baseline isolates 100% pure city & flare radiance
    # while leaving oceans, deserts, ice caps, and mountain snow strictly at 0.0!
    bg_b = np.minimum(b, 96.0)
    warm_rg = 0.58 * r + 0.42 * g
    raw_excess = np.maximum(0.0, warm_rg - 0.68 * bg_b)

    # Tiny noise-floor gate (removes faint JPEG quantization ripples in dark ocean/land)
    rad_full = np.clip((raw_excess - 3.5) / 188.0, 0.0, 1.0)
    del r, g, b, bg_b, warm_rg, raw_excess

    # Check noise floor over dark regions before resizing
    for name, (lon, lat) in [
        ("Pacific", (-140, 0)),
        ("Sahara", (10, 23)),
        ("Greenland", (-42, 72)),
        ("NorwaySnow", (7.5, 61.5)),
        ("Paris", (2.35, 48.85)),
        ("Ruhr", (7.0, 51.45)),
        ("Tokyo", (139.7, 35.68)),
    ]:
        cx = int((lon + 180.0) / 360.0 * w0)
        cy = int((90.0 - lat) / 180.0 * h0)
        p = rad_full[max(0, cy - 8) : min(h0, cy + 8), max(0, cx - 8) : min(w0, cx + 8)]
        print(f"  check {name:11s}: median={np.median(p):.4f}, max={p.max():.4f}", flush=True)

    # Supersampled 13.5K -> 8K (8192x4096) downsampling with gentle peak preservation
    # so 1-pixel highway chains & small towns stay razor crisp
    w, h = 8192, 4096
    print(f"[earth_lights] Resampling to {w}x{h} (Lanczos + subtle peak preservation)...", flush=True)
    im_rad = Image.fromarray((rad_full * 255.0).astype(np.uint8), mode="L")
    del rad_full
    rad_lanczos = np.asarray(im_rad.resize((w, h), Image.Resampling.LANCZOS), dtype=np.float32) / 255.0
    rad_box = np.asarray(im_rad.resize((w, h), Image.Resampling.BILINEAR), dtype=np.float32) / 255.0
    del im_rad
    rad_8k = np.clip(np.maximum(rad_lanczos, rad_box * 0.92), 0.0, 1.0)
    del rad_lanczos, rad_box

    # Channel R: Perceptual gamma-compressed crisp radiance (preserves dim highways & towns cleanly in 8-bit)
    ch_r = np.power(rad_8k, 0.72)

    # Channel G: Multi-scale atmospheric urban skyglow dome (tight suburban aura + wide metro skyglow)
    print("[earth_lights] Computing multi-scale atmospheric urban skyglow halo...", flush=True)
    glow_src = np.power(rad_8k, 1.25)
    glow_tight = gauss_blur_2d(glow_src, 3.2)
    glow_wide = gauss_blur_2d(glow_src, 11.5)
    del glow_src
    glow = np.clip(glow_tight * 0.72 + glow_wide * 0.55, 0.0, 1.0)
    del glow_tight, glow_wide
    # Suppress microscopic glow tail far from cities so dark oceans stay pure 0 for tiny KTX2 size
    glow = np.clip((glow - 0.004) / 0.996, 0.0, 1.0)
    ch_g = np.power(glow, 0.78)
    del glow

    # Channel B: High-radiance megacity downtown core intensity
    ch_b = np.power(rad_8k, 2.2)
    del rad_8k

    packed = np.stack(
        [
            np.clip(ch_r * 255.0 + 0.5, 0, 255).astype(np.uint8),
            np.clip(ch_g * 255.0 + 0.5, 0, 255).astype(np.uint8),
            np.clip(ch_b * 255.0 + 0.5, 0, 255).astype(np.uint8),
        ],
        axis=-1,
    )
    del ch_r, ch_g, ch_b

    print(f"[earth_lights] Saving intermediate packed PNG -> {tmp_png}", flush=True)
    Image.fromarray(packed, mode="RGB").save(tmp_png, compress_level=1)

    # Save Europe preview crop (simulated shader ramp) if scratch dir requested
    if len(sys.argv) > 1:
        preview_path = Path(sys.argv[1])
        x0, x1 = int((-12 + 180) / 360 * w), int((30 + 180) / 360 * w)
        y0, y1 = int((90 - 62) / 180 * h), int((90 - 34) / 180 * h)
        sub = packed[y0:y1, x0:x1].astype(np.float32) / 255.0
        pr = np.power(sub[:, :, 0], 1.38)
        pg = np.power(sub[:, :, 1], 1.28)
        pb = sub[:, :, 2]
        # Warm sodium -> golden amber -> hot incandescent white
        c_city = (
            pr[:, :, None] * np.array([1.0, 0.58, 0.20], dtype=np.float32)
            + pb[:, :, None] * np.array([0.85, 0.80, 0.72], dtype=np.float32)
            + pg[:, :, None] * np.array([0.55, 0.28, 0.09], dtype=np.float32)
        )
        # Simple filmic preview tonemap
        c_tm = c_city / (1.0 + c_city)
        c_u8 = np.clip(np.power(np.clip(c_tm, 0, 1), 1.0 / 2.2) * 255.0, 0, 255).astype(np.uint8)
        Image.fromarray(c_u8, mode="RGB").save(preview_path)
        print(f"[earth_lights] Saved Europe shader preview -> {preview_path}", flush=True)
    del packed

    # Encode to GPU-compressed UASTC KTX2 with full mipmap chain & Zstd supercompression
    # VRAM footprint: ~44 MB (4x smaller than RGBA8 WebP) with crisp 4x4 pinpoint fidelity!
    import shutil

    toktx_bin = shutil.which("toktx") or r"C:\Program Files\KTX-Software\bin\toktx.exe"
    print(f"[earth_lights] Encoding UASTC KTX2 with mipmaps -> {out_ktx2}", flush=True)
    cmd = [
        toktx_bin,
        "--t2",
        "--encode",
        "uastc",
        "--uastc_quality",
        "2",
        "--uastc_rdo_l",
        "0.6",
        "--zcmp",
        "16",
        "--genmipmap",
        "--filter",
        "lanczos4",
        "--assign_oetf",
        "linear",
        "--threads",
        "8",
        str(out_ktx2),
        str(tmp_png),
    ]
    res = subprocess.run(cmd, check=False)
    if res.returncode != 0:
        print(f"ERROR: toktx failed with exit code {res.returncode}", file=sys.stderr)
        return res.returncode

    sz_mb = out_ktx2.stat().st_size / (1024 * 1024)
    print(f"[earth_lights] SUCCESS: {out_ktx2} ({sz_mb:.2f} MB)", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
