#!/usr/bin/env python3
"""
Fetch & process authentic NASA/ESA/Hubble/JWST/ESO Deep-Sky Object photographs from Wikimedia Commons
into clean 1024x1024 RGBA WebP textures (radial feathering + deep-space black floor removal) in
`public/assets/dso/` for lazy-loaded 3D volumetric rendering in White Rabbit.
"""
import io
import json
import math
import os
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / ".cache" / "dso_raw"
OUT_DIR = ROOT / "public" / "assets" / "dso"
SHEET_DIR = Path("C:/Users/Bernhard/.gemini/antigravity/brain/cda05385-dc04-41e9-9357-d5529d6c1b6b/scratch")

RAW_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)
SHEET_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": "WhiteRabbitSolarSystemSim/1.0 (https://whiterabbit.vision/; educational astronomy app)",
    "Accept": "application/json, image/*",
}

# (id, preferred_commons_titles, search_fallback, fit_mode)
# fit_mode: 'crop' = center square crop, 'pad' = black-space pad so outer tendrils/wings stay intact
TARGETS = [
    # --- Paket 1: Photo upgrades for 12 existing 3D Galactic DSOs ---
    ("ngc3372", ["Carina Nebula by Harel Boren (151851961, modified).jpg", "Carina Nebula - GPN-2000-000885.jpg", "Carina Nebula.jpg"], "Carina Nebula ESO Hubble", "crop"),
    ("eta_carinae", ["EtaCarinae.jpg", "Eta Carinae Nebula - Hubble.jpg"], "Eta Carinae Homunculus Hubble", "crop"),
    ("horsehead", ["Barnard 33.jpg", "Horsehead Nebula in infrared light (Hubble).jpg", "Horsehead-Hubble.jpg"], "Horsehead Nebula Hubble Barnard 33", "crop"),
    ("m8", ["Lagoon Nebula (ESO).jpg", "M8 Lagoon Nebula.jpg", "Lagoon Nebula Hubble.jpg"], "Lagoon Nebula M8 ESO", "crop"),
    ("rosette", ["NGC2244-HOO-LViatour-Hamois-16-12-2022.jpg", "Rosette Nebula.jpg"], "Rosette Nebula NGC 2237", "crop"),
    ("tarantula", ["Tarantula Nebula by JWST.jpg", "A New View of the Tarantula Nebula.jpg"], "Tarantula Nebula JWST ESO", "crop"),
    ("m57", ["Ring Nebula (JWST NIRCam).png", "Ring Nebula NIRCam (weic2320a).jpg", "M57 The Ring Nebula.JPG"], "Ring Nebula JWST NIRCam M57", "crop"),
    ("ngc7293", ["NGC7293 (2004).jpg", "Comets Kick up Dust in Helix Nebula (PIA09178).jpg"], "Helix Nebula NGC 7293 Hubble", "crop"),
    ("m27", ["M27 - Noao-m27.jpg", "Messier 27 (ESO).jpg"], "Dumbbell Nebula M27 ESO", "crop"),
    ("cats_eye", ["NGC6543.jpg", "Cat's Eye Nebula (NGC 6543).jpg"], "Cat's Eye Nebula NGC 6543 Hubble", "crop"),
    ("veil", ["Veil Nebula - NGC6960.jpg", "Cygnus Loop (Veil Nebula).jpg", "NGC 6992 Eastern Veil Nebula.jpg"], "Veil Nebula NGC 6992 Hubble", "pad"),
    ("m45", ["Pleiades large.jpg", "M45map.jpg"], "Pleiades M45 NASA", "crop"),

    # --- Paket 2: 12 brand-new iconic Galactic 3D DSOs ---
    ("ngc2024", ["Flame Nebula (NGC 2024).jpg", "NGC 2024.jpg", "Flame Nebula (ESO).jpg"], "Flame Nebula NGC 2024", "crop"),
    ("ngc1977", ["NGC 1977 Running Man Nebula.jpg", "NGC 1977.jpg"], "NGC 1977 Running Man Nebula", "crop"),
    ("m20", ["Trifid Nebula by Deddy Dayag.jpg", "Trifid.nebula.arp.750pix.jpg", "M20 Trifid Nebula.jpg"], "Trifid Nebula M20", "crop"),
    ("m17", ["Messier 17 (ESO).jpg", "Omega Nebula (ESO).jpg", "M17 Omega Nebula.jpg"], "Omega Nebula M17 ESO", "crop"),
    ("ngc7000", ["North America Nebula (NGC 7000).jpg", "NGC 7000.jpg"], "North America Nebula NGC 7000", "crop"),
    ("ngc1499", ["NCG1499CalNeb.jpg", "California Nebula (NGC 1499).jpg"], "California Nebula NGC 1499", "pad"),
    ("ic1805", ["Heart Nebula (2020-08-11).jpg", "IC 1805 Heart Nebula.jpg"], "Heart Nebula IC 1805", "crop"),
    ("ngc7635", ["The Bubble Nebula - NGC 7635 - Heic1608a.jpg", "Bubble Nebula (NGC 7635).jpg"], "Bubble Nebula NGC 7635 Hubble", "crop"),
    ("ngc6302", ["NGC 6302 Hubble 2009.full.jpg", "Butterfly Nebula (NGC 6302).jpg"], "NGC 6302 Butterfly Nebula Hubble", "pad"),
    ("ngc3132", ["Southern Ring Nebula (JWST NIRCam).png", "STScI-01G709QXZPFH83NZFAFP66WVCZ.png", "NGC 3132.jpg"], "Southern Ring Nebula JWST NGC 3132", "crop"),
    ("ngc104", ["Heic1510a.tif", "47 Tucanae (ESO).jpg"], "47 Tucanae NGC 104 ESO", "crop"),
    ("m78", ["Messier 78.jpg", "Messier 78 reflection nebula in Orion.jpg"], "Messier 78 ESO", "crop"),

    # --- Paket 3: 8 brand-new iconic Extragalactic 3D Landmarks ---
    ("cartwheel", ["Cartwheel Galaxy (JWST).png", "Cartwheel Galaxy (NIRCam and MIRI Composite Image).png", "Cartwheel Galaxy.jpg"], "Cartwheel Galaxy JWST", "crop"),
    ("antennae", ["Antennae galaxies xl.jpg", "Antennae Galaxies (Hubble).jpg"], "Antennae Galaxies Hubble NGC 4038", "pad"),
    ("stephans_quintet", ["Stephan's Quintet (JWST).jpg", "Stephan's Quintet (NIRCam and MIRI Composite Image).png", "Stephan's Quintet Hubble 2009.full.jpg"], "Stephan's Quintet JWST", "crop"),
    ("m74", ["Messier 74 by JWST.jpg", "Messier 74 (JWST MIRI).png", "Messier 74 by HST.jpg"], "Messier 74 Phantom Galaxy JWST Hubble", "crop"),
    ("ngc1300", ["Hubble2005-01-barred-spiral-galaxy-NGC1300.jpg", "NGC 1300.jpg"], "NGC 1300 Hubble barred spiral", "pad"),
    ("m64", ["Blackeyegalaxy.jpg", "M64 Black Eye Galaxy.jpg"], "Black Eye Galaxy M64 Hubble", "crop"),
    ("m63", ["Messier 63 Hubble.jpg", "Sunflower Galaxy (M63).jpg", "M63 (NGC 5055).jpg"], "Messier 63 Sunflower Galaxy Hubble", "crop"),
    ("hoags_object", ["Hoag's object.jpg", "Hoags object.jpg"], "Hoag's Object Hubble", "crop"),
]


def http_get_json(url: str) -> dict:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        return json.loads(resp.read().decode("utf-8"))


def get_thumb_url_for_title(file_title: str, thumb_w: int = 1280) -> tuple[str | None, str | None]:
    norm = file_title if file_title.startswith("File:") else f"File:{file_title}"
    q = urllib.parse.urlencode({
        "action": "query",
        "titles": norm,
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": str(thumb_w),
        "format": "json",
    })
    data = http_get_json(f"https://commons.wikimedia.org/w/api.php?{q}")
    pages = data.get("query", {}).get("pages", {})
    for pid, page in pages.items():
        if str(pid) == "-1":
            continue
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        ii = infos[0]
        mime = ii.get("mime", "")
        if not mime.startswith("image/") or "svg" in mime or "tiff" in mime and not ii.get("thumburl"):
            continue
        if ii.get("width", 0) < 400 or ii.get("height", 0) < 400:
            continue
        return ii.get("thumburl") or ii.get("url"), page.get("title")
    return None, None


def search_commons_image(query_str: str, thumb_w: int = 1280) -> tuple[str | None, str | None]:
    q = urllib.parse.urlencode({
        "action": "query",
        "generator": "search",
        "gsrsearch": query_str,
        "gsrnamespace": "6",
        "gsrlimit": "8",
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": str(thumb_w),
        "format": "json",
    })
    data = http_get_json(f"https://commons.wikimedia.org/w/api.php?{q}")
    pages = list((data.get("query", {}).get("pages") or {}).values())
    # Rank good astro photos: prefer jpg/png, >= 700px, avoid diagrams/maps/annotated/comparison/chart/locator
    bad_words = ("map", "chart", "locator", "annotated", "label", "diagram", "comparison", "spectrum", "crop", "compass", "finder", "icon", "logo", "svg", "gif")
    best = None
    best_score = -1e9
    for page in pages:
        title = page.get("title", "")
        tl = title.lower()
        if any(bw in tl for bw in bad_words):
            continue
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        ii = infos[0]
        mime = ii.get("mime", "")
        if not (mime in ("image/jpeg", "image/png", "image/webp") or (ii.get("thumburl") and mime.startswith("image/"))):
            continue
        w, h = ii.get("width", 0), ii.get("height", 0)
        if w < 500 or h < 500:
            continue
        aspect = max(w, h) / max(1, min(w, h))
        if aspect > 2.4:
            continue
        score = min(w, h) / 100.0 - (aspect - 1.0) * 15.0
        for kw in ("hubble", "jwst", "webb", "eso", "hst", "nasa", "nircam"):
            if kw in tl:
                score += 25.0
        if score > best_score:
            best_score = score
            best = (ii.get("thumburl") or ii.get("url"), title)
    return best if best else (None, None)


def download_bytes(url: str) -> bytes:
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=40) as resp:
                return resp.read()
        except Exception as e:
            if attempt == 2:
                raise
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError("unreachable")


def process_astro_texture(img: Image.Image, fit_mode: str, out_size: int = 1024) -> Image.Image:
    im = img.convert("RGB")
    w, h = im.size
    aspect = max(w, h) / max(1, min(w, h))

    # Estimate deep-space sky floor from image border pixels before padding
    arr_orig = np.asarray(im, dtype=np.float32)
    border = np.concatenate([
        arr_orig[0:12, :, :].reshape(-1, 3),
        arr_orig[-12:, :, :].reshape(-1, 3),
        arr_orig[:, 0:12, :].reshape(-1, 3),
        arr_orig[:, -12:, :].reshape(-1, 3),
    ], axis=0)
    sky_floor = np.percentile(border, 15, axis=0)
    sky_floor = np.clip(sky_floor, 0.0, 38.0)

    if fit_mode == "pad" or aspect > 1.42:
        # Pad onto pure deep-space background preserving full tendrils/wings, with soft elliptical border feathering
        side = max(w, h)
        pad_side = int(side * 1.08)
        canvas = Image.new("RGB", (pad_side, pad_side), tuple(int(c) for c in sky_floor))
        canvas.paste(im, ((pad_side - w) // 2, (pad_side - h) // 2))
        sq = canvas.resize((out_size, out_size), Image.Resampling.LANCZOS)
        # Normalized half-extents of actual pasted photo inside [0, 1] radius so we feather smoothly INSIDE the box!
        hx = (w / pad_side)
        hy = (h / pad_side)
    else:
        # Clean centered square crop
        side = min(w, h)
        x0 = (w - side) // 2
        y0 = (h - side) // 2
        sq = im.crop((x0, y0, x0 + side, y0 + side)).resize((out_size, out_size), Image.Resampling.LANCZOS)
        hx = 1.0
        hy = 1.0

    arr = np.asarray(sq, dtype=np.float32)
    # Subtract sky floor smoothly + slight S-curve black crush so additive blending has ZERO grey square box!
    rgb = np.clip(arr - sky_floor[None, None, :] * 0.92, 0.0, 255.0)
    # Gentle contrast lift for faint outer filaments
    rgb_norm = rgb / 255.0
    rgb_norm = np.clip((rgb_norm - 0.012) / 0.988, 0.0, 1.0)

    # Smooth elliptical radial edge feathering (0.68 -> 0.96 of actual photo extents) -> ZERO straight box edges!
    yy, xx = np.mgrid[0:out_size, 0:out_size].astype(np.float32)
    nx = ((xx / (out_size - 1.0)) * 2.0 - 1.0) / max(hx, 0.25)
    ny = ((yy / (out_size - 1.0)) * 2.0 - 1.0) / max(hy, 0.25)
    r = np.sqrt(nx * nx + ny * ny)
    t_rad = np.clip((0.96 - r) / (0.96 - 0.66), 0.0, 1.0)
    radial_mask = t_rad * t_rad * (3.0 - 2.0 * t_rad)

    # Luminance-aware alpha so empty background sky is fully transparent (matching m42.webp / m31.webp)
    lum = 0.299 * rgb_norm[..., 0] + 0.587 * rgb_norm[..., 1] + 0.114 * rgb_norm[..., 2]
    max_ch = np.max(rgb_norm, axis=2)
    signal = np.maximum(lum, max_ch * 0.85)
    lum_alpha = np.clip((signal - 0.015) / 0.16, 0.0, 1.0)
    lum_alpha = np.power(lum_alpha, 0.72)

    alpha = np.clip(radial_mask * lum_alpha, 0.0, 1.0)
    rgb_out = np.clip(rgb_norm * radial_mask[..., None] * 255.0, 0.0, 255.0).astype(np.uint8)
    a_out = np.clip(alpha * 255.0, 0.0, 255.0).astype(np.uint8)

    rgba = np.dstack([rgb_out, a_out])
    return Image.fromarray(rgba, mode="RGBA")


def main():
    only = set(sys.argv[1:]) if len(sys.argv) > 1 else None
    manifest = {}
    failed = []

    for obj_id, titles, fallback, fit_mode in TARGETS:
        if only and obj_id not in only:
            continue
        out_path = OUT_DIR / f"{obj_id}.webp"
        raw_path = RAW_DIR / f"{obj_id}.img"
        url = None
        resolved_title = None

        if raw_path.exists() and not only:
            raw_bytes = raw_path.read_bytes()
            resolved_title = "(cached)"
        else:
            for t in titles:
                try:
                    url, resolved_title = get_thumb_url_for_title(t)
                    if url:
                        break
                except Exception:
                    pass
                time.sleep(0.15)
            if not url:
                try:
                    url, resolved_title = search_commons_image(fallback)
                except Exception as e:
                    print(f"[ERR] {obj_id}: search failed: {e}")
            if not url:
                print(f"[FAIL] {obj_id}: no image found")
                failed.append(obj_id)
                continue
            try:
                raw_bytes = download_bytes(url)
                raw_path.write_bytes(raw_bytes)
            except Exception as e:
                print(f"[FAIL] {obj_id}: download failed ({url}): {e}")
                failed.append(obj_id)
                continue
            time.sleep(0.25)

        try:
            im = Image.open(io.BytesIO(raw_bytes))
            processed = process_astro_texture(im, fit_mode, 1024)
            processed.save(out_path, format="WEBP", quality=85, method=4)
            kb = out_path.stat().st_size / 1024.0
            manifest[obj_id] = {"title": resolved_title, "sizeKB": round(kb, 1), "srcSize": list(im.size)}
            print(f"[OK] {obj_id:18s} -> {kb:5.1f} KB  ({im.size[0]}x{im.size[1]})  {resolved_title}")
        except Exception as e:
            print(f"[FAIL] {obj_id}: process failed: {e}")
            failed.append(obj_id)

    # Render 2 contact sheets (16 tiles each, 4x4 of 280x280) on pure black background for visual audit
    all_ids = [t[0] for t in TARGETS]
    for s_idx in range(2):
        chunk = all_ids[s_idx * 16 : (s_idx + 1) * 16]
        tile = 280
        sheet = Image.new("RGB", (tile * 4, tile * 4), (4, 6, 10))
        dr = ImageDraw.Draw(sheet)
        for i, oid in enumerate(chunk):
            p = OUT_DIR / f"{oid}.webp"
            gx, gy = (i % 4) * tile, (i // 4) * tile
            if p.exists():
                im = Image.open(p).convert("RGBA").resize((tile - 8, tile - 24), Image.Resampling.LANCZOS)
                bg = Image.new("RGB", im.size, (4, 6, 10))
                bg.paste(im, (0, 0), im)
                sheet.paste(bg, (gx + 4, gy + 20))
            dr.rectangle((gx, gy, gx + tile - 1, gy + tile - 1), outline=(40, 55, 75), width=1)
            dr.text((gx + 8, gy + 4), oid, fill=(130, 225, 255))
        sheet_path = SHEET_DIR / f"dso_sheet_{s_idx + 1}.png"
        sheet.save(sheet_path)
        print(f"Saved contact sheet: {sheet_path}")

    print(f"\nDone! Succeeded: {len(manifest)}, Failed: {len(failed)} -> {failed}")


if __name__ == "__main__":
    main()
