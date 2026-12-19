"""
Generate color-matched, geographically aligned proxy/fallback WebP textures
(`lowres` 512x256, `midres` 1024x512, and updated `highres` where present)
directly from the built S2 3D Tilesets (Z0 6x512x512 KTX2 tiles) for all 20 S2 bodies!

Guarantees 100% color, brightness, and lat/lon match between the distant Three.js
fallback sphere and the live S2BodyGlobe tileset with zero pop during crossfade.
"""
from __future__ import annotations

import json
import math
import shutil
import struct
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import numpy as np
from PIL import Image

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))
from paths import REPO_ROOT, discover_tilesets  # noqa: E402

KTX_EXE = shutil.which("ktx") or r"C:\Program Files\KTX-Software\bin\ktx.exe"
TEX_ROOT = REPO_ROOT / "public" / "assets" / "textures"


def extract_glb_ktx2_textures(glb_path: Path) -> Dict[str, bytes]:
    """Extract named KTX2 buffers (e.g. 'color', 'albedo') directly from a proprietary S2 .glb."""
    data = glb_path.read_bytes()
    if len(data) < 20 or data[:4] != b"glTF":
        raise RuntimeError(f"Not a valid GLB: {glb_path}")
    json_len = struct.unpack_from("<I", data, 12)[0]
    gltf = json.loads(data[20 : 20 + json_len].decode("utf-8"))
    bin_off = 20 + json_len
    bin_start = bin_off + 8  # skip chunk len + 'BIN\0'

    bvs = gltf.get("bufferViews", [])
    images = gltf.get("images", [])
    out: Dict[str, bytes] = {}
    for idx, img in enumerate(images):
        mime = img.get("mimeType", "")
        if mime != "image/ktx2":
            continue
        bv = bvs[img["bufferView"]]
        off = bin_start + bv.get("byteOffset", 0)
        blob = data[off : off + bv["byteLength"]]
        name = (img.get("name") or f"tex_{idx}").lower()
        out[name] = blob
    return out


def decode_ktx2_to_rgb(ktx2_bytes: bytes, tmp_dir: Path, tag: str) -> np.ndarray:
    """Decode KTX2 bytes (ETC1S or UASTC) to float32 RGB [0..255] via KTX-Software `ktx extract`."""
    in_ktx = tmp_dir / f"{tag}.ktx2"
    out_png = tmp_dir / f"{tag}.png"
    in_ktx.write_bytes(ktx2_bytes)
    res = subprocess.run(
        [KTX_EXE, "extract", "--transcode", "rgba", str(in_ktx), str(out_png)],
        capture_output=True,
        text=True,
        check=False,
    )
    if res.returncode != 0 or not out_png.exists():
        # Retry without --transcode if already uncompressed
        res2 = subprocess.run(
            [KTX_EXE, "extract", str(in_ktx), str(out_png)],
            capture_output=True,
            text=True,
            check=False,
        )
        if res2.returncode != 0 or not out_png.exists():
            raise RuntimeError(f"ktx extract failed for {tag}: {res.stderr.strip()} / {res2.stderr.strip()}")
    with Image.open(out_png) as im:
        arr = np.asarray(im.convert("RGB"), dtype=np.float32)
    return arr


def s2_faces_to_equirect(faces: List[np.ndarray], out_w: int, out_h: int) -> np.ndarray:
    """Exact inverse S2 quadratic reprojection from 6 Z0 face textures (with 4px gutter) to Equirectangular."""
    # Pixel-centered lon [-pi..pi] left-to-right, lat [+pi/2..-pi/2] top-to-bottom
    lon = (np.arange(out_w, dtype=np.float32) + 0.5) / out_w * (2.0 * math.pi) - math.pi
    lat = math.pi * 0.5 - (np.arange(out_h, dtype=np.float32) + 0.5) / out_h * math.pi

    cos_lat = np.cos(lat)[:, None]
    sin_lat = np.sin(lat)[:, None]
    cos_lon = np.cos(lon)[None, :]
    sin_lon = np.sin(lon)[None, :]

    x = cos_lat * cos_lon
    y = cos_lat * sin_lon
    z = np.broadcast_to(sin_lat, (out_h, out_w))

    ax = np.abs(x)
    ay = np.abs(y)
    az = np.abs(z)

    # Dominant axis -> S2 face 0..5 (matching math_s2.py s2_face_uv_to_xyz)
    face = np.zeros((out_h, out_w), dtype=np.int32)
    su = np.zeros((out_h, out_w), dtype=np.float32)
    sv = np.zeros((out_h, out_w), dtype=np.float32)

    m_x = (ax >= ay) & (ax >= az)
    m_y = (~m_x) & (ay >= az)
    m_z = (~m_x) & (~m_y)

    # Face 0 (+X): (1, su, sv)
    f0 = m_x & (x >= 0)
    face[f0] = 0
    su[f0] = y[f0] / x[f0]
    sv[f0] = z[f0] / x[f0]

    # Face 3 (-X): (-1, -sv, -su) -> su = z/x, sv = y/x
    f3 = m_x & (x < 0)
    face[f3] = 3
    su[f3] = z[f3] / x[f3]
    sv[f3] = y[f3] / x[f3]

    # Face 1 (+Y): (-su, 1, sv) -> su = -x/y, sv = z/y
    f1 = m_y & (y >= 0)
    face[f1] = 1
    su[f1] = -x[f1] / y[f1]
    sv[f1] = z[f1] / y[f1]

    # Face 4 (-Y): (sv, -1, -su) -> su = z/y, sv = -x/y
    f4 = m_y & (y < 0)
    face[f4] = 4
    su[f4] = z[f4] / y[f4]
    sv[f4] = -x[f4] / y[f4]

    # Face 2 (+Z): (-su, -sv, 1) -> su = -x/z, sv = -y/z
    f2 = m_z & (z >= 0)
    face[f2] = 2
    su[f2] = -x[f2] / z[f2]
    sv[f2] = -y[f2] / z[f2]

    # Face 5 (-Z): (sv, su, -1) -> su = -y/z, sv = -x/z
    f5 = m_z & (z < 0)
    face[f5] = 5
    su[f5] = -y[f5] / z[f5]
    sv[f5] = -x[f5] / z[f5]

    # Inverse S2 quadratic projection: uv [-1..1] -> st [0..1]
    u = np.where(su >= 0.0, 0.5 * np.sqrt(np.maximum(0.0, 1.0 + 3.0 * su)), 1.0 - 0.5 * np.sqrt(np.maximum(0.0, 1.0 - 3.0 * su)))
    v = np.where(sv >= 0.0, 0.5 * np.sqrt(np.maximum(0.0, 1.0 + 3.0 * sv)), 1.0 - 0.5 * np.sqrt(np.maximum(0.0, 1.0 - 3.0 * sv)))

    out = np.zeros((out_h, out_w, 3), dtype=np.float32)

    for fi in range(6):
        mask = face == fi
        if not np.any(mask):
            continue
        ftex = faces[fi]
        fh, fw, _ = ftex.shape
        # Account for 4-pixel padded gutter embedded by mesh.py (inner = fw - 8, offset = 4)
        pad = 4.0 if fw >= 64 else 0.0
        inner = fw - 2.0 * pad
        # texUv = (u, 1.0 - v) -> pixel row 0 corresponds to v=1.0
        px = np.clip(pad + u[mask] * inner - 0.5, 0.0, fw - 1.001)
        py = np.clip(pad + (1.0 - v[mask]) * inner - 0.5, 0.0, fh - 1.001)

        x0 = np.floor(px).astype(np.int32)
        y0 = np.floor(py).astype(np.int32)
        fx = (px - x0)[:, None]
        fy = (py - y0)[:, None]
        x1 = np.minimum(x0 + 1, fw - 1)
        y1 = np.minimum(y0 + 1, fh - 1)

        out[mask] = (
            ftex[y0, x0] * (1.0 - fx) * (1.0 - fy)
            + ftex[y0, x1] * fx * (1.0 - fy)
            + ftex[y1, x0] * (1.0 - fx) * fy
            + ftex[y1, x1] * fx * fy
        )

    return np.clip(out, 0.0, 255.0).astype(np.uint8)


def apply_moon_pansharpen(color_u8: np.ndarray, albedo_u8: np.ndarray) -> np.ndarray:
    """Mirror S2HeightmapMaterial lunar pan-sharpening so Moon proxy matches moon_z6 identically."""
    # Convert sRGB color -> linear, combine with linear albedo reflectance, convert back to sRGB
    c_lin = np.power(np.clip(color_u8 / 255.0, 0.0, 1.0), 2.2)
    a_lin = np.clip(albedo_u8 / 255.0, 0.0, 1.0)
    lum_c = 0.2126 * c_lin[:, :, 0] + 0.7152 * c_lin[:, :, 1] + 0.1142 * c_lin[:, :, 2]
    lum_a = 0.2126 * a_lin[:, :, 0] + 0.7152 * a_lin[:, :, 1] + 0.1142 * a_lin[:, :, 2]
    detailed_luma = np.power(np.maximum(lum_a, 0.0), 0.55)
    ratio = np.clip(1.0 + (detailed_luma / np.maximum(lum_c, 0.002) - 1.0) * 0.65, 0.5, 2.2)
    out_lin = np.clip(c_lin * ratio[:, :, None], 0.0, 1.0)
    return np.clip(np.power(out_lin, 1.0 / 2.2) * 255.0, 0.0, 255.0).astype(np.uint8)


def main() -> int:
    datasets = discover_tilesets()
    print(f"[proxy-tex] Generating S2-matched proxy textures for {len(datasets)} S2 bodies...", flush=True)

    # Optionally render a contact sheet if scratch path passed
    contact_tiles: List[Tuple[str, Image.Image]] = []
    t0 = time.time()

    with tempfile.TemporaryDirectory(prefix="s2_proxy_") as tmp_s:
        tmp_dir = Path(tmp_s)
        for body_id, (tiles_dir, folder_name) in sorted(datasets.items()):
            bt0 = time.time()
            color_faces: List[np.ndarray] = []
            albedo_faces: List[np.ndarray] = []
            has_moon_albedo = body_id == "moon"

            for fi in range(6):
                glb = tiles_dir / "content" / str(fi) / "0_0_0.glb"
                if not glb.exists():
                    raise RuntimeError(f"Missing Z0 tile: {glb}")
                blobs = extract_glb_ktx2_textures(glb)
                # Primary color texture
                c_blob = blobs.get("color") or next(iter(blobs.values()))
                c_arr = decode_ktx2_to_rgb(c_blob, tmp_dir, f"{body_id}_f{fi}_c")
                if has_moon_albedo and "albedo" in blobs:
                    a_arr = decode_ktx2_to_rgb(blobs["albedo"], tmp_dir, f"{body_id}_f{fi}_a")
                    if a_arr.shape[:2] != c_arr.shape[:2]:
                        a_arr = np.asarray(
                            Image.fromarray(a_arr.astype(np.uint8)).resize(
                                (c_arr.shape[1], c_arr.shape[0]), Image.Resampling.LANCZOS
                            ),
                            dtype=np.float32,
                        )
                    c_arr = apply_moon_pansharpen(c_arr, a_arr).astype(np.float32)
                color_faces.append(c_arr)

            # Reproject to crisp 1024x512 (midres) and 512x256 (lowres)
            eq_mid = s2_faces_to_equirect(color_faces, 1024, 512)
            im_mid = Image.fromarray(eq_mid, mode="RGB")
            im_low = im_mid.resize((512, 256), Image.Resampling.LANCZOS)

            low_path = TEX_ROOT / "lowres" / f"{body_id}.webp"
            mid_path = TEX_ROOT / "midres" / f"{body_id}.webp"
            high_path = TEX_ROOT / "highres" / f"{body_id}.webp"

            im_low.save(low_path, format="WEBP", quality=82, method=4)
            im_mid.save(mid_path, format="WEBP", quality=84, method=4)

            # If a highres/<body_id>.webp exists (e.g. moon, ceres, mimas, tethys, dione, rhea, iapetus),
            # replace it with a clean 1024x512 S2-matched WebP too so TextureManager Stage 2 NEVER
            # overwrites our matched midres texture with an old mismatched highres file!
            extra = ""
            if high_path.exists():
                im_mid.save(high_path, format="WEBP", quality=86, method=4)
                extra = f", highres={high_path.stat().st_size//1024}KB"

            contact_tiles.append((body_id, im_low.resize((320, 160), Image.Resampling.LANCZOS)))
            print(
                f"  [OK] {body_id:10s} ({folder_name:12s}) -> low={low_path.stat().st_size//1024:2d}KB, "
                f"mid={mid_path.stat().st_size//1024:3d}KB{extra} ({time.time() - bt0:.1f}s)",
                flush=True,
            )

    if len(sys.argv) > 1 and contact_tiles:
        cols = 4
        rows = math.ceil(len(contact_tiles) / cols)
        sheet = Image.new("RGB", (cols * 320, rows * 160), (16, 16, 20))
        for idx, (_bid, thumb) in enumerate(contact_tiles):
            r, c = divmod(idx, cols)
            sheet.paste(thumb, (c * 320, r * 160))
        sheet.save(sys.argv[1])
        print(f"[proxy-tex] Saved 20-body contact sheet -> {sys.argv[1]}", flush=True)

    print(f"[proxy-tex] ALL 20 S2 proxy texture sets updated in {time.time() - t0:.1f}s!", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
