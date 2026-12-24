"""Blender 5.0 -b -P scripts/variants/build_alice_cockpit_a5_3a.py -- --bake"""

import json
import math
from pathlib import Path
import runpy
import struct
import sys

import bmesh
import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / ".cache/asset-qa/a5-3a"
OUT.mkdir(parents=True, exist_ok=True)
TARGET = OUT / "alice_cockpit_a5_3a_r2.glb"
SHIP = ROOT / "public/assets/models/alice_spaceship.glb"
sys.path.insert(0, str(HERE))
import build_alice_cockpit_a5_2 as base


def document(path):
    with path.open("rb") as f:
        f.seek(12)
        length, kind = struct.unpack("<I4s", f.read(8))
        assert kind == b"JSON"
        return json.loads(f.read(length))


def fit(name, p):
    # Rotate port to -X and nose to +Y. Work only on imported copies.
    x, y, z = -1.58 * p.x, -1.32 * p.y - 0.015, 1.20 * p.z - 0.78
    if name.startswith("Wing_"):
        # Ease out of the shoulder into a shallow trough, retaining the
        # original rolled tip and airfoil thickness. Advance the inner chord
        # into the side window, tapering the displacement towards the tip.
        span = abs(x) - 1.04
        y += 0.21 * math.exp(-((span - 0.52) / 0.94) ** 2)
        z = (1.20 * (p.z + 0.21) - 0.24
             + 0.11 * math.exp(-(span / 0.46) ** 2)
             + 0.025 * span
             - 0.26 * math.exp(-((span + 0.40) / 0.32) ** 2)
             * min(1, max(0, -y / 1.5)) ** 2)
    if name in ("ALICE_Fuselage", "Canopy_Frame"):
        # Raise the curved deck locally into the rear hoop sockets.
        z += (
            0.139
            * math.exp(-(((abs(x) - 0.72) / 0.35) ** 2) - ((y + 0.55) / 0.49) ** 2)
            * max(0, min(1, p.z / 0.32))
        )
    return Vector((x, y, z))


def trim(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    # Trim at the outer edge of the tub, leaving overlap inside the wall.
    for normal, point, clear in [
        ((0, 1, 0), (0, 0.65, 0), True),
        ((0, 1, 0), (0, -0.54, 0), False),
        ((1, 0, 0), (0.757, 0, 0), False),
        ((1, 0, 0), (-0.757, 0, 0), False),
    ]:
        bmesh.ops.bisect_plane(
            bm, geom=[*bm.verts, *bm.edges, *bm.faces], plane_co=point, plane_no=normal, clear_outer=clear
        )

    def inside(f):
        p = f.calc_center_median()
        return abs(p.x) < 0.757 and p.y > -0.54

    bmesh.ops.delete(bm, geom=[f for f in bm.faces if inside(f)], context="FACES")
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def exterior(col, root):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(SHIP))
    imported = set(bpy.data.objects) - before
    white = base.create_pbr_mat("Mat_ExteriorHullWhite", (0.82, 0.80, 0.76),
                                roughness=0.24, coat=0.55, coat_rough=0.14)
    parts = {}
    for obj in imported:
        name = obj.name
        if not name.startswith(("Wing_", "TailFin_", "SideAccent_", "Canopy_Frame", "ALICE_Fuselage")):
            continue
        parts[name] = obj
        for slot in obj.material_slots:
            if slot.material.name.startswith("ALICE_HullWhite"):
                slot.material = white
        world = obj.matrix_world.copy()
        obj.parent = root
        obj.matrix_basis.identity()
        obj.matrix_parent_inverse.identity()
        for v in obj.data.vertices:
            v.co = fit(name, world @ v.co)
        if name.startswith(("Wing_", "Canopy_Frame", "ALICE_Fuselage")):
            trim(obj)
        for c in list(obj.users_collection):
            c.objects.unlink(obj)
        col.objects.link(obj)
        obj.name = "EXT_" + name
    assert len(parts) == 8
    for obj in imported - set(parts.values()):
        bpy.data.objects.remove(obj, do_unlink=True)
    for side, rgb in [("L", (1, 0.008, 0.003)), ("R", (0.003, 1, 0.12))]:
        wing = parts["Wing_" + side]
        top = max(v.co.z for v in wing.data.vertices)
        tip = [v.co for v in wing.data.vertices if v.co.z > top - 0.006]
        center = sum(tip, Vector()) / len(tip)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=0.033, location=center)
        lamp = bpy.context.object
        lamp.name = "EXT_Position_" + side
        lamp.parent = root
        for c in list(lamp.users_collection):
            c.objects.unlink(lamp)
        col.objects.link(lamp)
        lamp.data.materials.append(
            base.create_pbr_mat("Position_" + side, rgb, roughness=0.23, emission=rgb, emission_strength=2.5)
        )


def merge_static(col, root):
    # DEC-ALICE-AO-COLOR0-GUARD in the shared A5.3 merge_static immediately
    # before join(). Keep the named study parts separate for BVH attribution.
    argv = sys.argv
    try:
        sys.argv = [argv[0], "--", "--preset", "p1"]
        import build_alice_cockpit_a5_3 as guarded
    finally:
        sys.argv = argv
    guarded.KEEP_PREFIX += ("EXT_",)
    guarded.merge_static(col, root)


def main():
    # The promoted display wrapper imports build_alice_cockpit under its own
    # name. Bind that name to the A5.2 generator and defer its final build.
    sys.modules["build_alice_cockpit"] = base
    build = base.build_all
    base.build_all = lambda: None
    runpy.run_path(str(ROOT / "scripts/build_alice_cockpit.py"))
    base.build_all = build
    base.OUT_GLB = str(TARGET)
    base.BLEND_OUT = str(TARGET.with_suffix(".blend"))
    base.OUT_PREVIEW = ""
    base.merge_static = merge_static
    interior = base.build_rabbit

    def complete(col, root, mats):
        interior(col, root, mats)
        exterior(col, root)

    base.build_rabbit = complete
    bpy.context.preferences.filepaths.save_version = 0
    build()
    doc = document(TARGET)
    names = [n["name"] for n in doc["nodes"]]
    assert [sum(n.startswith(k) for n in names) for k in ("SCREEN_", "PIVOT_", "EXT_")] == [8, 119, 10]
    assert names.count("HOLO_EMITTER_CENTER") == 1
    prims = [p for m in doc["meshes"] for p in m["primitives"]]
    assert all("COLOR_0" in p["attributes"] for p in prims)
    print(
        "Verified",
        len(prims),
        "primitives",
        sum(doc["accessors"][p["indices"]]["count"] // 3 for p in prims),
        "triangles",
    )


if __name__ == "__main__":
    main()

