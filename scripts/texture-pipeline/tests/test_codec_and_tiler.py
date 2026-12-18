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

    def test_sparse_child_subtree_bitstream_and_parse_roundtrip(self):
        import json as _json
        enc = BinarySubtreeEncoder()
        all_meta = {
            5: {"1_2": {"minHeight": -1900.0, "maxHeight": -1400.0, "occPoint": [10.0, 20.0, 30.0]}},
            6: {"2_4": {"minHeight": -1850.0, "maxHeight": -1500.0, "occPoint": [11.0, 21.0, 31.0]}},
        }
        # Sparse childSubtreeAvailability: 16 slots (height=2 -> 4^2=16), only indices 3 and 11 available
        cs_bits = [1 if i in (3, 11) else 0 for i in range(16)]
        data = enc.generate_subtree(5, 1, 2, 2, all_meta, bake_metadata=True, child_subtree_bits=cs_bits)
        magic, version, json_len, bin_len = struct.unpack_from("<4sIQQ", data, 0)
        self.assertEqual(magic, b"subt")
        hdr = _json.loads(data[24 : 24 + json_len].decode("utf-8"))
        self.assertIn("bitstream", hdr["childSubtreeAvailability"])
        self.assertEqual(hdr["childSubtreeAvailability"]["availableCount"], 2)
        bv = hdr["bufferViews"][hdr["childSubtreeAvailability"]["bitstream"]]
        bin_chunk = data[24 + json_len : 24 + json_len + bin_len]
        unpacked = BinarySubtreeEncoder.unpack_bits(
            bin_chunk[bv["byteOffset"] : bv["byteOffset"] + bv["byteLength"]], 16
        )
        self.assertEqual(unpacked, cs_bits)

        # Round-trip parse_subtree
        parsed = BinarySubtreeEncoder.parse_subtree(data, 5, 1, 2, 2)
        self.assertIn("1_2", parsed[5])
        self.assertIn("2_4", parsed[6])
        self.assertAlmostEqual(parsed[6]["2_4"]["minHeight"], -1850.0, places=3)
        self.assertAlmostEqual(parsed[6]["2_4"]["occPoint"][2], 31.0, places=3)

    def test_roi_normalized_gaussian_has_zero_edge_halo_and_overview_snapping_is_seamless(self):
        from tools.build_moon_rois import normalized_gaussian_blur, sample_bilinear_2d

        # 1. Constant 100.0 inside valid mask, 0.0 outside -> normalized Gaussian must stay 100.0 right up to mask edge!
        valid = np.zeros((64, 64), dtype=bool)
        valid[10:54, 10:54] = True
        arr = np.where(valid, 100.0, 0.0).astype(np.float32)
        blurred = normalized_gaussian_blur(arr, valid, sigma_px=6.0)
        max_edge_err = float(np.max(np.abs(blurred[valid] - 100.0)))
        self.assertLess(max_edge_err, 1e-2)

        # 2. Power-of-2 overview grid snapping must produce 0.0000 seam error across two adjacent tiles
        # Create a 64x64 linear slope raster and its 2x averaged overview (32x32)
        full_y, full_x = np.mgrid[0:64, 0:64].astype(np.float32)
        full_raster = 3.5 * full_x - 2.25 * full_y + 500.0
        ovr2 = full_raster.reshape(32, 2, 32, 2).mean(axis=(1, 3))

        # Two adjacent tiles share the exact continuous coordinate px = 31.5 (between tile A and tile B)
        # Tile A window: [0..40] snapped to mult of 2 -> overview [0..20]
        # Tile B window: [24..64] snapped to mult of 2 -> overview [12..32]
        shared_px = np.array([[31.5, 31.5, 31.5]], dtype=np.float32)
        shared_py = np.array([[10.25, 25.5, 42.75]], dtype=np.float32)

        def sample_snapped(ix0, iy0, ovr_slice):
            sx = 0.5
            sy = 0.5
            lx = (shared_px + 0.5 - ix0) * sx - 0.5
            ly = (shared_py + 0.5 - iy0) * sy - 0.5
            return sample_bilinear_2d(ovr_slice, lx, ly)

        val_a = sample_snapped(0, 0, ovr2[0:28, 0:20])
        val_b = sample_snapped(24, 4, ovr2[2:30, 12:32])
        self.assertLess(float(np.max(np.abs(val_a - val_b))), 1e-4)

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

    def test_sample_s2_atlas_dem_subpixel_has_exact_stride_256(self):
        try:
            from osgeo import gdal
        except ImportError:
            self.skipTest("osgeo.gdal not available in plain Python CI")
        from tiler.io import sample_s2_atlas

        # Create an in-memory padded S2 VRT-equivalent raster (inner=1024, pad=16 -> full=1056)
        # with a steep linear ramp so any 0.5-px rounding bug produces a massive error!
        inner = 1024
        pad = 16
        full = inner + 2 * pad  # 1056 = 1024 * 33 / 32
        yy, xx = np.mgrid[0:full, 0:full].astype(np.float32)
        ramp = 10.0 * xx - 7.5 * yy + 2000.0

        drv = gdal.GetDriverByName("MEM")
        ds = drv.Create("", full, full, 1, gdal.GDT_Float32)
        ds.GetRasterBand(1).WriteArray(ramp)

        # At Z2 (4 tiles per face), each tile is 256 px -> eps = 1.0 px -> u_min = u0 - 1.5*eps (half-integer!)
        tile_uv = 1.0 / 4.0
        eps = tile_uv / 256.0
        half_step = 0.5 * eps
        face_datasets = {0: ds}

        # Two horizontally adjacent tiles (tx=1 and tx=2, ty=1)
        u0_a, v0_a = 1 * tile_uv, 1 * tile_uv
        u0_b, v0_b = 2 * tile_uv, 1 * tile_uv
        a, _ = sample_s2_atlas(
            face_datasets, 0,
            u0_a - eps - half_step, v0_a - eps - half_step,
            u0_a + tile_uv + eps + half_step, v0_a + tile_uv + eps + half_step,
            259, 259, alg=gdal.GRA_Bilinear
        )
        b, _ = sample_s2_atlas(
            face_datasets, 0,
            u0_b - eps - half_step, v0_b - eps - half_step,
            u0_b + tile_uv + eps + half_step, v0_b + tile_uv + eps + half_step,
            259, 259, alg=gdal.GRA_Bilinear
        )

        # Exact stride=256: A[:, 256] == B[:, 0], A[:, 257] == B[:, 1] (exact seam), A[:, 258] == B[:, 2]!
        self.assertLess(float(np.max(np.abs(a[:, 256] - b[:, 0]))), 1e-3)
        self.assertLess(float(np.max(np.abs(a[:, 257] - b[:, 1]))), 1e-3)
        self.assertLess(float(np.max(np.abs(a[:, 258] - b[:, 2]))), 1e-3)


if __name__ == "__main__":
    unittest.main()
