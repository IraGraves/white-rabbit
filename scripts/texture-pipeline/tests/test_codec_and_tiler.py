"""Core unit tests for White Rabbit S2 Texture Pipeline codecs, subtrees & R2 uploader."""

from __future__ import annotations

import struct
import sys
import tempfile
import unittest
import zlib
from pathlib import Path

import numpy as np

PIPELINE_DIR = Path(__file__).resolve().parents[1]
if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))

from tiler.implicit_tiling import BinarySubtreeEncoder
from tiler.mesh import compress_heightmap_u16
from tools.upload_r2 import collect_local_files


def decode_heightmap_reference(blob: bytes) -> tuple[int, int, np.ndarray]:
    """Reference decoder mirroring TypeScript S2Tile.decodeHeightmapBuffer."""
    magic, version, method, dim, max_code, comp_len = struct.unpack_from("<HBBHHI", blob, 0)
    assert magic == 0x3253, f"Bad magic: 0x{magic:x}"
    assert version == 1
    assert method in (1, 2)
    raw = zlib.decompress(blob[12 : 12 + comp_len])
    n = dim * dim
    hi = np.frombuffer(raw[:n], dtype=np.uint8)
    lo = np.frombuffer(raw[n : 2 * n], dtype=np.uint8)
    zz = (hi.astype(np.uint16) << 8) | lo.astype(np.uint16)
    diff = (zz.astype(np.int32) >> 1) ^ -(zz.astype(np.int32) & 1)

    grid = np.zeros((dim, dim), dtype=np.int32)
    diff2d = diff.reshape((dim, dim))
    for r in range(dim):
        for c in range(dim):
            if r == 0:
                pred = grid[0, c - 1] if c > 0 else 0
            elif c == 0:
                pred = grid[r - 1, 0]
            elif method == 2:
                left = grid[r, c - 1]
                up = grid[r - 1, c]
                ul = grid[r - 1, c - 1]
                mx = left if left > up else up
                mn = left if left < up else up
                pred = mn if ul >= mx else (mx if ul <= mn else left + up - ul)
            else:
                pred = (grid[r, c - 1] + grid[r - 1, c]) >> 1
            grid[r, c] = (pred + int(diff2d[r, c])) & 0xFFFF
    return method, max_code, grid.astype(np.float32) / float(max(1, max_code))


class TestHeightmapCodec(unittest.TestCase):
    def _synthetic_crater_dem(self, dim: int = 131) -> np.ndarray:
        y, x = np.mgrid[0:dim, 0:dim].astype(np.float32)
        cx, cy = dim * 0.48, dim * 0.52
        r = np.hypot(x - cx, y - cy) / (dim * 0.22)
        bowl = np.where(r < 1.0, -420.0 * (1.0 - r * r), 0.0)
        rim = 85.0 * np.exp(-((r - 1.05) / 0.18) ** 2)
        slope = 12.5 * x - 8.0 * y + 1200.0
        return (slope + bowl + rim).astype(np.float32)

    def test_avg_and_med_roundtrip_accuracy_and_seam_zero_error(self):
        dem = self._synthetic_crater_dem(131)

        sizes = {}
        for predictor in ("avg", "med"):
            for quant_step in (0.25, 1.0):
                blob, q_min, q_max = compress_heightmap_u16(
                    dem, min_quantum=quant_step, predictor=predictor
                )
                method, _max_code, norm = decode_heightmap_reference(blob)
                self.assertEqual(method, 2 if predictor == "med" else 1)
                recon = q_min + norm * (q_max - q_min)
                max_err = float(np.max(np.abs(recon - dem)))
                self.assertLessEqual(max_err, quant_step * 0.505)
                sizes[(predictor, quant_step)] = len(blob)

        # MED + 1.0m must be strictly smaller than avg + 0.25m
        self.assertLess(sizes[("med", 1.0)], sizes[("avg", 0.25)])

        # Shared tile edge quantized with identical global quant_step must reconstruct with 0.000 m seam error
        left_tile = dem[:67, :67].copy()
        right_tile = dem[:67, 64:131].copy()
        b_l, min_l, max_l = compress_heightmap_u16(left_tile, min_quantum=1.0, predictor="med")
        b_r, min_r, max_r = compress_heightmap_u16(right_tile, min_quantum=1.0, predictor="med")
        _, _, n_l = decode_heightmap_reference(b_l)
        _, _, n_r = decode_heightmap_reference(b_r)
        r_l = min_l + n_l * (max_l - min_l)
        r_r = min_r + n_r * (max_r - min_r)
        seam_err = float(np.max(np.abs(r_l[:, -3:] - r_r[:, :3])))
        self.assertLess(seam_err, 1e-4)

    def test_flat_dem_handles_zero_range(self):
        flat = np.full((67, 67), 42.0, dtype=np.float32)
        blob, q_min, q_max = compress_heightmap_u16(flat, min_quantum=1.0, predictor="med")
        _, _, norm = decode_heightmap_reference(blob)
        recon = q_min + norm * (q_max - q_min)
        self.assertLess(float(np.max(np.abs(recon - flat))), 1e-4)


class TestSubtreeAndUploader(unittest.TestCase):
    def test_binary_subtree_header_and_alignment(self):
        enc = BinarySubtreeEncoder()
        all_meta = {
            0: {"0_0": {"minHeight": -500.0, "maxHeight": 1200.0, "occPoint": [1.0, 2.0, 3.0]}},
            1: {"0_0": {"minHeight": -250.0, "maxHeight": 800.0, "occPoint": [1.0, 2.0, 3.0]}},
        }
        data = enc.generate_subtree(0, 0, 0, 2, all_meta, bake_metadata=True)
        magic, version, json_len, bin_len = struct.unpack_from("<4sIQQ", data, 0)
        self.assertEqual(magic, b"subt")
        self.assertEqual(version, 1)
        self.assertEqual(json_len % 8, 0)
        self.assertEqual(bin_len % 8, 0)
        self.assertEqual(len(data), 24 + json_len + bin_len)

    def test_upload_r2_places_tileset_json_last_with_and_without_prefix(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "tileset.json").write_text("{}", encoding="utf-8")
            (root / "content" / "0").mkdir(parents=True)
            (root / "content" / "0" / "0_0_0.glb").write_bytes(b"glb")

            for prefix in ("moon_z6", ""):
                items = collect_local_files(root, prefix)
                self.assertEqual(len(items), 2)
                last_key = items[-1][1]
                self.assertTrue(last_key == "tileset.json" or last_key.endswith("/tileset.json"))


if __name__ == "__main__":
    unittest.main()
