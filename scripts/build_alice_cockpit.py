"""Blender -b -P scripts/variants/build_alice_cockpit_a5_3c.py -- --bake"""
from pathlib import Path
import sys
import bmesh

scripts = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(scripts))
import build_alice_cockpit as base

base.VARIANT = "v2"
base.OUT_GLB = str(scripts.parent / ".cache/asset-qa/a5-3-optical/alice_cockpit_a5_3c.glb")
base.OUT_PREVIEW = base.BLEND_OUT = ""
original = base.make_uv_screen_quad


def grid_screen(*args, **kwargs):
    obj = original(*args, **kwargs)
    if len(obj.data.vertices) == 4:
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        # Interpolate the existing corner UVs over a regular bilinear patch.
        bmesh.ops.subdivide_edges(bm, edges=list(bm.edges), cuts=15, use_grid_fill=True)
        assert len(bm.faces) == 256
        bm.to_mesh(obj.data)
        bm.free()
        obj.data.update()
    return obj


base.make_uv_screen_quad = grid_screen
base.build_all()
