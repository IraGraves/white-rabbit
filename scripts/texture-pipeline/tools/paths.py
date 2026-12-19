"""Centralized path resolution for the WhiteRabbit S2 texture & tiling pipeline.

All pipeline tools read their data root from (in order of precedence):
1. Environment variable ``WHITE_RABBIT_DATA_DIR``
2. Repo-root ``.env.local`` (``WHITE_RABBIT_DATA_DIR=...``)
3. Sibling ``../data`` directory next to the repo (the standard consolidated layout,
   e.g. ``E:\\WhiteRabbit\\repo`` -> ``E:\\WhiteRabbit\\data``)
4. Default fallback ``E:\\WhiteRabbit\\data``

Consolidated directory layout:
  <DATA_ROOT>/
    tiles/   -- Final S2 3D Tilesets (<body_id>_z<N>), linked via single junction
                from scripts/texture-pipeline/output -> <DATA_ROOT>/tiles
    raw/     -- Original NASA / USGS / NOAA source GeoTIFFs & VRTs per body
    work/    -- Intermediate S2 preprocessor VRTs & enhancement caches per body
"""

from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Dict, Optional, Tuple

REPO_ROOT: Path = Path(__file__).resolve().parents[3]
PIPELINE_DIR: Path = REPO_ROOT / "scripts" / "texture-pipeline"
OUTPUT_DIR: Path = PIPELINE_DIR / "output"


def _read_env_local(key: str) -> Optional[str]:
    env_file = REPO_ROOT / ".env.local"
    if not env_file.is_file():
        return None
    for raw_line in env_file.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        if k.strip() == key:
            val = v.strip().strip('"').strip("'")
            if val:
                return val
    return None


def resolve_data_root() -> Path:
    env_val = os.environ.get("WHITE_RABBIT_DATA_DIR") or _read_env_local("WHITE_RABBIT_DATA_DIR")
    if env_val:
        return Path(env_val)
    sibling_data = REPO_ROOT.parent / "data"
    if sibling_data.is_dir():
        return sibling_data
    return Path(r"E:\WhiteRabbit\data")


DATA_ROOT: Path = resolve_data_root()
TILES_DIR: Path = DATA_ROOT / "tiles"
RAW_DIR: Path = DATA_ROOT / "raw"
WORK_DIR: Path = DATA_ROOT / "work"


def raw_body_dir(folder_name: str, root_override: Optional[Path] = None) -> Path:
    """Return raw source directory for a planetary body (e.g. ``Earth``, ``Moon``)."""
    base = root_override if root_override is not None else RAW_DIR
    return base / folder_name


def work_body_dir(folder_name: str, root_override: Optional[Path] = None) -> Path:
    """Return intermediate work/cache directory for a planetary body."""
    if root_override is not None and root_override.resolve() != RAW_DIR.resolve():
        # Legacy custom --root layouts store work inside <root>/<Body>/_s2_work
        return root_override / folder_name / "_s2_work"
    return WORK_DIR / folder_name


def tiles_dir_for(body_id: str, max_zoom: int) -> Path:
    """Return final S2 tileset directory for ``<body_id>_z<max_zoom>``."""
    return TILES_DIR / f"{body_id}_z{max_zoom}"


def output_is_tiles_junction() -> bool:
    """Return True when ``scripts/texture-pipeline/output`` resolves directly to ``TILES_DIR``."""
    try:
        return OUTPUT_DIR.exists() and TILES_DIR.exists() and OUTPUT_DIR.resolve() == TILES_DIR.resolve()
    except OSError:
        return False


def discover_tilesets() -> Dict[str, Tuple[Path, str]]:
    """Discover all built ``<body_id>_z<N>`` S2 tilesets inside ``TILES_DIR``.

    When multiple zoom levels exist for the same body (e.g. ``mercury_z5`` and
    ``mercury_z6``), maps ``<body_id>`` to the highest zoom level while also
    exposing exact folder names.
    """
    best: Dict[str, Tuple[int, Path, str]] = {}
    pattern = re.compile(r"^([a-z0-9_]+)_z(\d+)$", re.IGNORECASE)
    if TILES_DIR.is_dir():
        for entry in sorted(TILES_DIR.iterdir()):
            if not entry.is_dir() or not (entry / "tileset.json").is_file():
                continue
            m = pattern.match(entry.name)
            if not m:
                continue
            body_id = m.group(1).lower()
            zoom = int(m.group(2))
            prev = best.get(body_id)
            if prev is None or zoom > prev[0]:
                best[body_id] = (zoom, entry, entry.name)
    result: Dict[str, Tuple[Path, str]] = {
        body_id: (path, folder_name) for body_id, (_, path, folder_name) in sorted(best.items())
    }
    # Ensure moon/mars defaults exist even if TILES_DIR is empty on a fresh checkout
    result.setdefault("moon", (TILES_DIR / "moon_z6", "moon_z6"))
    result.setdefault("mars", (TILES_DIR / "mars_z6", "mars_z6"))
    return result
