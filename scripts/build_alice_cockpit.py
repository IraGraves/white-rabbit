"""
build_alice_cockpit_a5_1d.py - ALICE cockpit A5.1d (Option A + B2: Deep Ergonomic Tub -0.85m, Adjustable QA Pilot Seat, Lowered Pedals & Deep Footwell, Seat-Mounted HOTAS Armrests)
=====================================================================

Parametric Blender 5.0 generator. Rebuilt from scratch to match the ALICE cockpit design
(`scripts/reference_alice_cockpit.jpg`, 1603 x 608 px) as closely as possible.

Method
------
* The Blender camera sits at the origin looking along +Y (Blender Z-up). Its field of view is
  identical to the in-app Three.js cockpit camera: the HORIZONTAL half-tangent is fixed to
  tan(28°) * 16/9 (=> vertical FOV 56° at 16:9 and 39.46° at the design aspect 2.636).
* Every element is placed by BACK-PROJECTING its pixel position in the design image to a chosen
  depth (`bp(px, py, depth)`), so silhouettes line up with the design when rendered.
* Panels are oriented to face the pilot (`face_basis`) and get an extra tilt/roll; controls are
  placed exactly ON their panel planes via ray/plane intersection (`Panel.local`).
* Contact shadows (ambient occlusion) are baked with Cycles into a vertex colour attribute `AO`
  and exported as glTF COLOR_0, so the browser shows the soft, high-end look without runtime cost.
* Static meshes are merged per material before export (few draw calls); every node that the app
  animates or binds (PIVOT_*, SCREEN_*, LED_*, PROP_*, Station_*, HOLO_*, Overhead_LED_*) stays separate.

CLI
---
blender --background --python scripts/variants/build_alice_cockpit_a3.py -- \
    <out.glb> [preview.png] [--bake] [--blend <file.blend>]

The saved .blend contains the design as camera background image (Camera > Background Images),
so the cockpit can be compared/edited locally in Blender directly through the pilot camera.
"""
from copy import copy
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------
_argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
_flags = {a for a in _argv if a.startswith("--")}
_pos = []
_i = 0
BLEND_OUT = ""
VARIANT = "v1"
while _i < len(_argv):
    a = _argv[_i]
    if a == "--blend" and _i + 1 < len(_argv):
        BLEND_OUT = _argv[_i + 1]
        _i += 2
        continue
    if a == "--variant" and _i + 1 < len(_argv):
        VARIANT = _argv[_i + 1].lower()
        _i += 2
        continue
    if not a.startswith("--"):
        _pos.append(a)
    _i += 1

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_GLB = _pos[0] if _pos else os.path.join(
    HERE, "..", "..", ".cache", "asset-qa", "alice-cockpit-a3", "alice-cockpit_a3.glb")
OUT_PREVIEW = _pos[1] if len(_pos) >= 2 else ""
DO_BAKE = "--bake" in _flags
REF_IMG = os.path.join(HERE, "..", "reference_alice_cockpit.jpg")

# ---------------------------------------------------------------------------
# Camera model (shared with src/features/aliceCockpit3D.ts)
# ---------------------------------------------------------------------------
W, H = 1603, 608
HT_H = math.tan(math.radians(28.0)) * 16.0 / 9.0  # horizontal half-tangent (fixed)
HT_V = HT_H * H / W                                  # vertical half-tangent at design aspect
VFOV = 2.0 * math.atan(HT_V)
CX = 801.0


def ray(px: float, py: float) -> Vector:
    """Camera ray (y = 1) through design pixel (px, py)."""
    return Vector((((px / W) * 2.0 - 1.0) * HT_H, 1.0, (1.0 - (py / H) * 2.0) * HT_V))


def bp(px: float, py: float, d: float) -> Vector:
    """Back-projects a design pixel to a 3D point at depth d (distance along +Y)."""
    return ray(px, py) * d


def mpp(d: float) -> float:
    """Metres per design pixel at depth d."""
    return 2.0 * HT_H * d / W


def u_of(px: float) -> float:
    return (px - CX) / CX


def smoothstep(start, end, value):
    t = max(0.0, min(1.0, (value - start) / (end - start)))
    return t * t * (3.0 - 2.0 * t)


def d_wall(px: float) -> float:
    """Wrap-around depth of the instrument wall (centre farther, wings closer)."""
    u = u_of(px)
    return 1.0 - 0.29 * u * u / (1.0 + 0.12 * u * u)


# ---------------------------------------------------------------------------
# Generic helpers
# ---------------------------------------------------------------------------
def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def link_obj(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def set_smooth(obj):
    if obj.type == "MESH":
        for poly in obj.data.polygons:
            poly.use_smooth = True


def add_bevel(obj, width=0.003, segments=2):
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(30)
    mod.harden_normals = False
    return mod


def create_empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, col=None, scale=1.0):
    emp = bpy.data.objects.new(name, None)
    emp.empty_display_type = "PLAIN_AXES"
    emp.empty_display_size = 0.02
    emp.location = loc
    emp.rotation_euler = rot
    emp.scale = (scale, scale, scale)
    col.objects.link(emp)
    if parent:
        emp.parent = parent
    return emp


def create_pbr_mat(name, base=(0.8, 0.8, 0.8), metallic=0.0, roughness=0.4, coat=0.0,
                   coat_rough=0.15, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (base[0], base[1], base[2], 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = coat_rough
    if emission is not None and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = (emission[0], emission[1], emission[2], 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    mat["is_emissive"] = bool(emission is not None and emission_strength > 0)
    return mat


def _finish_mesh(name, bm, col, parent, mat, loc=(0, 0, 0), rot=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    link_obj(obj, col)
    if parent:
        obj.parent = parent
    if mat:
        obj.data.materials.append(mat)
    set_smooth(obj)
    return obj


def make_grid(name, grid, mat, col, parent=None):
    """Quad surface through a 2D array of world points; every face is turned toward the camera."""
    bm = bmesh.new()
    verts = [[bm.verts.new(p) for p in row] for row in grid]
    for i in range(len(grid) - 1):
        for j in range(len(grid[0]) - 1):
            try:
                bm.faces.new([verts[i][j], verts[i][j + 1], verts[i + 1][j + 1], verts[i + 1][j]])
            except ValueError:
                pass
    bm.normal_update()
    for f in bm.faces:
        if f.normal.dot(f.calc_center_median()) > 0:
            f.normal_flip()
    bm.normal_update()
    return _finish_mesh(name, bm, col, parent, mat)


def loft(name, sections, finishes, mats, col, parent, cyclic=False):
    """Sweep a closed section. Each finish covers the edge to the next vertex.

    A cyclic sweep makes a hollow bezel. Open paths get triangulated end caps
    so even a deeply concave channel stays closed when seen from the side.
    """
    bm = bmesh.new()
    rings = [[bm.verts.new(p) for p in section] for section in sections]
    # A finish can change along the path, e.g. where a rail meets the
    # overhead trim or the central fascia flows into a white wing.
    if isinstance(finishes[0], str):
        finishes = [finishes] * len(rings)
    slots = {}
    for i in range(len(rings) if cyclic else len(rings) - 1):
        a, b = rings[i], rings[(i + 1) % len(rings)]
        for j, key in enumerate(finishes[i]):
            k = (j + 1) % len(a)
            face = bm.faces.new((a[j], a[k], b[k], b[j]))
            face.material_index = slots.setdefault(key, len(slots))
    if not cyclic:
        caps = [bm.faces.new(rings[0]), bm.faces.new(rings[-1])]
        bm.normal_update()
        bmesh.ops.triangulate(bm, faces=caps)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.normal_update()
    for edge in bm.edges:
        if edge.calc_face_angle(0.0) > math.radians(42):
            edge.smooth = False
    obj = _finish_mesh(name, bm, col, parent, None)
    for key in slots:
        obj.data.materials.append(mats[key])
    return obj


def catmull(pts, steps=8):
    pts = [Vector(p) for p in pts]
    ext = [pts[0] + (pts[0] - pts[1])] + pts + [pts[-1] + (pts[-1] - pts[-2])]
    out = []
    for i in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[i - 1], ext[i], ext[i + 1], ext[i + 2]
        n = steps if i < len(ext) - 3 else steps + 1
        for s in range(n):
            t = s / steps
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2
                              + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    return out


def make_tube(name, points, radius, mat, col, parent=None, res=8):
    cd = bpy.data.curves.new(name + "_Curve", type="CURVE")
    cd.dimensions = "3D"
    cd.resolution_u = 16
    cd.bevel_depth = radius
    cd.bevel_resolution = max(2, res // 2)
    cd.use_fill_caps = True
    sp = cd.splines.new("NURBS")
    sp.points.add(len(points) - 1)
    for i, p in enumerate(points):
        sp.points[i].co = (p[0], p[1], p[2], 1.0)
    sp.use_endpoint_u = True
    sp.order_u = min(4, len(points))
    obj = bpy.data.objects.new(name, cd)
    link_obj(obj, col)
    if parent:
        obj.parent = parent
    if mat:
        obj.data.materials.append(mat)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj.select_set(False)
    set_smooth(obj)
    return obj


def make_rounded_plate(name, width, height, depth, corner_r=0.01, loc=(0, 0, 0), rot=(0, 0, 0),
                       mat=None, col=None, parent=None, bevel_w=0.002, top_taper=1.0, bevel_segments=2):
    """Rounded (trapezoid) plate centred in X/Z, front face at y=0 facing -Y, extruded along +Y."""
    bm = bmesh.new()
    hw_b, hw_t, hh = width * 0.5, width * 0.5 * top_taper, height * 0.5
    r = max(0.0005, min(corner_r, hw_t * 0.45, hh * 0.45))
    segs = 5
    pts = []
    for cx, cz, a0, a1 in (
        (hw_t - r, hh - r, 0.0, math.pi * 0.5),
        (-hw_t + r, hh - r, math.pi * 0.5, math.pi),
        (-hw_b + r, -hh + r, math.pi, math.pi * 1.5),
        (hw_b - r, -hh + r, math.pi * 1.5, math.pi * 2.0),
    ):
        for s in range(segs + 1):
            a = a0 + (a1 - a0) * (s / segs)
            pts.append((cx + math.cos(a) * r, cz + math.sin(a) * r))
    fv = [bm.verts.new((x, 0.0, z)) for x, z in pts]
    bv = [bm.verts.new((x, depth, z)) for x, z in pts]
    bm.faces.new(fv)
    bm.faces.new(list(reversed(bv)))
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([fv[i], bv[i], bv[j], fv[j]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = _finish_mesh(name, bm, col, parent, mat, loc, rot)
    if bevel_w > 0:
        add_bevel(obj, width=bevel_w, segments=bevel_segments)
    return obj


def make_uv_screen_quad(name, width, height, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, col=None,
                        parent=None, circle=False, segments=40, top_taper=1.0, face_points=None):
    """UV-mapped display surface facing -Y (U: left->right, V: bottom->top in Blender)."""
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new("UVMap")
    if circle:
        rx, rz = width * 0.5, height * 0.5
        c = bm.verts.new((0.0, 0.0, 0.0))
        ring = [bm.verts.new((math.cos(i / segments * math.tau) * rx, 0.0, math.sin(i / segments * math.tau) * rz))
                for i in range(segments)]
        for i in range(segments):
            f = bm.faces.new([c, ring[i], ring[(i + 1) % segments]])
            for lp in f.loops:
                vx, _, vz = lp.vert.co
                lp[uvl].uv = ((vx / width) + 0.5, (vz / height) + 0.5)
    else:
        hw_b, hw_t, hh = width * 0.5, width * 0.5 * top_taper, height * 0.5
        corners = face_points or [(-hw_b, 0, -hh), (hw_b, 0, -hh), (hw_t, 0, hh), (-hw_t, 0, hh)]
        vs = [bm.verts.new(p) for p in corners]
        f = bm.faces.new(vs)
        for lp, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
            lp[uvl].uv = uv
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        if f.normal.y > 0:
            f.normal_flip()
    return _finish_mesh(name, bm, col, parent, mat, loc, rot)


def make_box(name, size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, col=None, parent=None, bevel=0.0015):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    link_obj(obj, col)
    if parent:
        obj.parent = parent
    if mat:
        obj.data.materials.append(mat)
    if bevel > 0:
        add_bevel(obj, width=bevel)
    set_smooth(obj)
    return obj


def make_cyl(name, r, depth, verts=24, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, col=None, parent=None, bevel=0.0008):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    link_obj(obj, col)
    if parent:
        obj.parent = parent
    if mat:
        obj.data.materials.append(mat)
    if bevel > 0:
        add_bevel(obj, width=bevel)
    set_smooth(obj)
    return obj


def make_sphere(name, r, segs=20, rings=14, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), mat=None, col=None, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=r, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    link_obj(obj, col)
    if parent:
        obj.parent = parent
    if mat:
        obj.data.materials.append(mat)
    set_smooth(obj)
    return obj


def make_torus(name, major, minor, loc=(0, 0, 0), rot=(0, 0, 0), zscale=1.0, mat=None, col=None, parent=None,
               segs=56, minor_segs=14):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=segs,
                                     minor_segments=minor_segs, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (1.0, 1.0, zscale)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.location = loc
    obj.rotation_euler = rot
    link_obj(obj, col)
    if parent:
        obj.parent = parent
    if mat:
        obj.data.materials.append(mat)
    set_smooth(obj)
    return obj


# ---------------------------------------------------------------------------
# Panel placement (camera-facing frames + exact on-plane control placement)
# ---------------------------------------------------------------------------
RX90 = Matrix.Rotation(math.radians(90.0), 3, "X")


def face_basis(P: Vector, tilt=0.0, roll=0.0, yaw=0.0) -> Matrix:
    """Local -Y faces the camera; `tilt` leans the top away (deg), `roll` rotates about the view axis."""
    y = Vector(P).normalized()
    x = y.cross(Vector((0.0, 0.0, 1.0))).normalized()
    z = x.cross(y).normalized()
    M = Matrix((x, y, z)).transposed()
    M = M @ Matrix.Rotation(math.radians(yaw), 3, "Z")
    M = M @ Matrix.Rotation(math.radians(roll), 3, "Y")
    M = M @ Matrix.Rotation(math.radians(-tilt), 3, "X")
    return M


class Panel:
    """A planar panel defined by its design-pixel centre, depth and orientation."""

    def __init__(self, px, py, d, tilt=0.0, roll=0.0, yaw=0.0):
        self.px, self.py, self.d = px, py, d
        self.tilt, self.yaw = tilt, yaw
        self.P = bp(px, py, d)
        self.M = face_basis(self.P, tilt, roll, yaw)
        self.N = -(self.M @ Vector((0.0, 1.0, 0.0)))  # front normal (toward camera)
        self.Ms = self.M @ RX90                       # surface frame: +Z = normal, +Y = up

    def at(self, px, py, turn=0):
        """Move the local origin and turn controls within the same mounting plane."""
        result = copy(self)
        result.P = self.world(px, py)
        result.px, result.py, result.d = px, py, result.P.y
        result.M = self.M @ Matrix.Rotation(math.radians(turn), 3, "Y")
        result.Ms = result.M @ RX90
        return result

    def w(self, wpx):
        return wpx * mpp(self.d) / max(0.25, math.cos(math.radians(self.yaw)))

    def h(self, hpx):
        return hpx * mpp(self.d) / max(0.2, math.cos(math.radians(self.tilt)))

    def world(self, px, py, lift=0.0):
        r = ray(px, py)
        t = self.P.dot(self.N) / r.dot(self.N)
        return r * t + self.N * lift

    def local_face(self, px, py, lift=0.0):
        return self.M.inverted() @ (self.world(px, py, lift) - self.P)

    def local_surf(self, px, py, lift=0.0):
        return self.Ms.inverted() @ (self.world(px, py, lift) - self.P)

    def empty(self, name, col, parent, surface=False, scale=1.0):
        emp = bpy.data.objects.new(name, None)
        emp.empty_display_type = "PLAIN_AXES"
        emp.empty_display_size = 0.02
        col.objects.link(emp)
        emp.parent = parent
        R = (self.Ms if surface else self.M).to_4x4()
        emp.matrix_basis = Matrix.Translation(self.P) @ R @ Matrix.Scale(scale, 4)
        return emp


# ---------------------------------------------------------------------------
# Reusable control builders (surface frame: +Z = out of the panel)
# ---------------------------------------------------------------------------
def build_toggle(col, parent, mats, pivot_name, led_name, loc, s=1.0):
    mount = create_empty(f"{pivot_name}_Mount", loc=loc, parent=parent, col=col)
    make_cyl(f"{pivot_name}_Nut", 0.0085 * s, 0.005 * s, verts=6, loc=(0, 0, 0.0025 * s), mat=mats["chrome"], col=col, parent=mount)
    make_cyl(f"{pivot_name}_Collar", 0.0052 * s, 0.006 * s, verts=16, loc=(0, 0, 0.0065 * s), mat=mats["brushed"], col=col, parent=mount)
    piv = create_empty(pivot_name, loc=(0, 0, 0.009 * s), parent=mount, col=col)
    make_cyl(f"{pivot_name}_Bat", 0.0026 * s, 0.022 * s, verts=12, loc=(0, 0, 0.010 * s), mat=mats["chrome"], col=col, parent=piv)
    make_sphere(f"{pivot_name}_Tip", 0.0042 * s, segs=12, rings=8, loc=(0, 0, 0.021 * s), mat=mats["chrome"], col=col, parent=piv)
    if led_name:
        make_cyl(f"{led_name}_Ring", 0.0062 * s, 0.003 * s, verts=16, loc=(0, 0.017 * s, 0.0015 * s), mat=mats["brushed"], col=col, parent=mount)
        make_sphere(led_name, 0.0048 * s, segs=12, rings=8, loc=(0, 0.017 * s, 0.004 * s), mat=mats["amber_led"], col=col, parent=mount)
    return piv


def build_rocker(col, parent, mats, name, loc, led_key, master=False, s=1.0, rot_z=0.0):
    piv = create_empty(name, loc=loc, rot=(0, 0, rot_z), parent=parent, col=col)
    make_box(f"{name}_Bezel", (0.036 * s, 0.042 * s, 0.006 * s), loc=(0, 0, 0.001 * s), mat=mats["tech_plastic"], col=col, parent=piv, bevel=0.0008 * s)
    make_box(f"{name}_Cap", (0.029 * s, 0.034 * s, 0.011 * s), loc=(0, 0, 0.006 * s),
             rot=(math.radians(9 if master else -9), 0, 0),
             mat=mats["amber_rocker"] if master else mats["gunmetal_mid"], col=col, parent=piv, bevel=0.0018 * s)
    make_box(f"{name}_LED", (0.015 * s, 0.005 * s, 0.0024 * s), loc=(0, 0.010 * s, 0.0125 * s), mat=mats[led_key], col=col, parent=piv, bevel=0.0)
    return piv


def build_knob(col, parent, mats, name, loc, r, s_height=1.0, accent="cyan_cove"):
    piv = create_empty(name, loc=loc, parent=parent, col=col)
    make_cyl(f"{name}_Skirt", r * 1.32, 0.004 * s_height, verts=28, loc=(0, 0, 0.002 * s_height), mat=mats["tech_plastic"], col=col, parent=piv)
    make_cyl(f"{name}_Knurl", r, r * 1.05 * s_height, verts=28, loc=(0, 0, 0.004 * s_height + r * 0.52 * s_height), mat=mats["rubber_grip"], col=col, parent=piv, bevel=r * 0.12)
    make_cyl(f"{name}_Cap", r * 0.82, r * 0.22, verts=28, loc=(0, 0, 0.004 * s_height + r * 1.1 * s_height), mat=mats["brushed"], col=col, parent=piv, bevel=r * 0.08)
    make_box(f"{name}_Tick", (r * 0.16, r * 0.62, r * 0.10), loc=(0, r * 0.38, 0.004 * s_height + r * 1.22 * s_height), mat=mats[accent], col=col, parent=piv, bevel=0.0)
    return piv


# ---------------------------------------------------------------------------
# 1. Panoramic canopy frame (multi-layer: ice-blue strip | dark channel | broad white rib)
# ---------------------------------------------------------------------------
# Measured glass boundary in the JPEG, from the buried foot up to the crown.
# At y=300 the glass starts at x=160, well outside the coarse QA polyline.
FRAME_INNER_LEFT = [
    (45, 488), (72, 440), (105, 385), (143, 325),
    (185, 269), (233, 215), (286, 161), (346, 119), (411, 91),
    (483, 74), (560, 65.5), (639, 60.5), (720, 58.5), (CX, 58),
]


def frame_depth(py):
    return 1.198 - 0.35 * smoothstep(25, 488, py)


def _right_x(x, y):
    # The right jamb meets the sill at x=1528 (y=450). Both shoulders
    # are about 6 px left of a perfect reflection through the pod centre.
    return 2 * CX - x - 6.5 * smoothstep(58, 84, y)


def build_canopy(col, root, mats):
    right = [(_right_x(x, y), y) for x, y in reversed(FRAME_INNER_LEFT[:-1])]
    path = catmull(FRAME_INNER_LEFT + right, steps=10)
    # Distance along the projected normal, depth in mm, finish to next stop.
    # The last four stops turn around the extrusion and close its back.
    profile = [
        (0, 24, "rubber"), (0.8, 15, "rubber"), (3, 10, "liner"),
        (7, 6, "liner"), (24, 1, "liner"), (28, 1, "gunmetal_mid"),
        (30, 4, "rubber"), (31.5, 6, "cyan_cove"), (35, 6, "rubber"),
        (36.5, 3, "gunmetal_mid"), (38, 0, "gunmetal_mid"),
        (41, -1, "gunmetal"), (44, 1, "gunmetal_dark"),
        (47, 8, "gunmetal_dark"), (51, 15, "gunmetal_dark"),
        (58, 19, "gunmetal"), (69, 19, "gunmetal"), (75, 15, "gunmetal"),
        (79, 10, "seam"), (81, 5, "white_panel"), (84, -3, "white"),
        (88, -8, "white"), (93, -10, "white"), (102, -10, "white"),
        (106, -8, "white_panel"), (109, -3, "rubber"), (111, 1, "rubber"),
        (113, 1, "brushed"), (115, -2, "brushed"), (117, -2, "gunmetal"),
        (121, 3, "gunmetal"), (123, 13, "seam"), (122, 49, "seam"),
        (116, 56, "gunmetal_wall"), (6, 56, "rubber"), (1, 50, "rubber"),
    ]
    sections, finishes = [], []
    for i, p in enumerate(path):
        tangent = (path[min(len(path) - 1, i + 1)] - path[max(0, i - 1)]).normalized()
        normal = Vector((tangent.y, -tangent.x))
        width = 0.76 + 0.24 * smoothstep(56, 278, p.y) + 0.10 * smoothstep(288, 475, p.y)
        # Swage the flank reinforcement directly out of the channel. The
        # ridge fades into both shoulders without a separate tube or bracket.
        rib = smoothstep(81, 116, p.y)
        seat = smoothstep(380, 488, p.y)
        section, colors = [], []
        for off, depth, key in profile:
            crown = smoothstep(28, 39, off) * (1.0 - smoothstep(41, 52, off))
            x, y = p + normal * (off * width)
            # Miter the two feet into the curved coaming. Even the outer
            # seam ends below the sill, and the rear web is buried in it.
            y += seat * (p.y - y)
            d = frame_depth(p.y) * (1 - seat) + (d_wall(x) + 0.091) * seat
            section.append(bp(x, y, d + 0.001 * (depth - 16 * rib * crown)))
            if rib > 0.2 and 31 <= off < 47:
                key = "brushed" if 36 <= off < 44 else "gunmetal_mid"
            colors.append(key)
        sections.append(section)
        finishes.append(colors)
    loft("Canopy_Perimeter", sections, finishes, mats, col, root)

    # Integrated overhead status pod (white housing, live status strip, LED row, dark slot)
    pod = Panel(CX, 34, 1.14, tilt=-14)
    pe = pod.empty("Overhead_Pod", col, root)
    make_rounded_plate("Overhead_Pod_Back", pod.w(307), pod.h(58), 0.062, corner_r=pod.w(18),
                       loc=pod.local_face(CX, 22, -0.015), mat=mats["gunmetal_dark"], col=col, parent=pe,
                       bevel_w=0.003, top_taper=1.09)
    pod_outline = ((622, -14), (980, -14), (958, 22), (894, 22), (875, 68),
                   (727, 68), (708, 22), (644, 22))
    fitted_plate("Overhead_Pod_Housing", pod, pod_outline, 9, 0.071, "white", mats, col, pe)
    make_rounded_plate("Overhead_Pod_StatusBezel", pod.w(312), pod.h(20), 0.01, corner_r=pod.w(5),
                       loc=pod.local_face(CX, 10, 0.001), mat=mats["gunmetal_dark"], col=col, parent=pe, bevel_w=0.001)
    make_uv_screen_quad("SCREEN_OVERHEAD", pod.w(302), pod.h(16), loc=pod.local_face(CX, 10, 0.0028),
                        mat=mats["screen_dark"], col=col, parent=pe)
    make_rounded_plate("Overhead_Pod_LEDInset", pod.w(178), pod.h(22), 0.01, corner_r=pod.w(8),
                       loc=pod.local_face(CX + 2, 33, 0.001), mat=mats["gunmetal_dark"], col=col, parent=pe, bevel_w=0.001, top_taper=1.12)
    for i, x in enumerate((735, 768, 801, 834, 867)):
        lp = pod.local_face(x, 33, 0.004)
        key = "warm_led" if 1 <= i <= 3 else "dim_led"
        make_sphere(f"Overhead_LED_{i}", pod.w(4.2), segs=12, rings=8, loc=lp, mat=mats[key], col=col, parent=pe)
    make_rounded_plate("Overhead_Pod_Slot", pod.w(112), pod.h(14), 0.01, corner_r=pod.w(6),
                       loc=pod.local_face(CX, 56, 0.001), mat=mats["gunmetal_dark"], col=col, parent=pe, bevel_w=0.001)


# ---------------------------------------------------------------------------
# 2. Continuous dashboard shell and its mounting planes
# ---------------------------------------------------------------------------
# Half-width from centre, shelf, light guide, start of control surface,
# lower edge of the instrument fascia, lower edge of the satin return (px).
# The chin sweeps up under the PFD/radar, then down into both knee bolsters.
ROWS = [
    (0,   414, 440, 450, 558, 594),
    (40,  414, 440, 450, 558, 594),
    (55,  414, 440, 450, 558, 584),
    (86,  415, 441, 451, 558, 583),
    (101, 415, 441, 451, 553, 577),
    (118, 415, 441, 452, 531, 556),
    (132, 416, 442, 453, 526, 549),
    (208, 418, 445, 457, 526, 549),
    (285, 422, 450, 463, 526, 549),
    (332, 425, 454, 470, 532, 555),
    (375, 429, 458, 484, 542, 570),
    (414, 432, 461, 494, 555, 586),
    (462, 436, 466, 500, 582, 612),
    (525, 440, 471, 503, 607, 649),
    (615, 446, 480, 507, 628, 681),
    (720, 453, 491, 527, 641, 704),
    (801, 458, 499, 544, 660, 725),
    (990, 474, 520, 553, 702, 775),
]


def dash_rows(px):
    """Cubic Hermite interpolation with flat tangents at each local extremum."""
    x = abs(px - CX)
    i = next((i for i in range(len(ROWS) - 1) if x <= ROWS[i + 1][0]), len(ROWS) - 2)
    a, b = ROWS[i:i + 2]
    dx = b[0] - a[0]
    t = (x - a[0]) / dx

    def slope(k, j):
        if k == 0:
            return 0.0
        l, m = ROWS[k - 1:k + 1]
        left = (m[j] - l[j]) / (m[0] - l[0])
        if k == len(ROWS) - 1:
            return left
        r = ROWS[k + 1]
        right = (r[j] - m[j]) / (r[0] - m[0])
        return 2 * left * right / (left + right) if left * right > 0 else 0.0

    return [a[j] + (b[j] - a[j]) * t * t * (3 - 2 * t)
            + dx * t * (1 - t) * ((1 - t) * slope(i, j) - t * slope(i + 1, j))
            for j in range(1, len(a))]


# Outer corners of each cast surround, clockwise from upper left.
# The additional yaw is relative to the line from pilot to instrument.
INSTRUMENTS = [
    ("MFD_Mini_Left", "SCREEN_MINI_LEFT", Panel(437, 500, 0.921, tilt=22, yaw=17),
     ((355, 481), (506, 456), (505, 523), (396, 550)), 11, "screen_dark"),
    ("MFD_PFD_Left", "SCREEN_PFD", Panel(604, 474, 0.966, tilt=13, yaw=4),
     ((534, 422), (685, 422), (681, 526), (505, 526)), 15, "screen_dark"),
    ("MFD_Radar_Right", "SCREEN_RADAR", Panel(999, 474, 0.966, tilt=13, yaw=-4),
     ((916, 422), (1060, 422), (1099, 526), (923, 526)), 14, "screen_green"),
    ("MFD_ALICE_CRT", "SCREEN_CRT_ALICE", Panel(1264, 514, 0.885, tilt=23, yaw=-18),
     ((1204, 459), (1363, 500), (1334, 566), (1175, 523)), 12, "screen_green"),
]

# All controls and the supporting skin use these same planes. A small positive
# depth allowance on the skin lets the mounting flange bed into the casting.
CENTER_DECK = Panel(CX, 490, 0.890, tilt=65)
CHIN = Panel(CX, 580, 0.735, tilt=6)
WINGS = (Panel(227, 565, 0.735, tilt=48), Panel(1375, 565, 0.735, tilt=48))


def edge_distance(x, y, corners):
    """Signed distance to the nearest supporting line of a convex instrument."""
    return min(((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]))
               / math.dist(a, b) for a, b in zip(corners, corners[1:] + corners[:1]))


def dash_section(px):
    shelf, light, shoulder, belt, bottom = dash_rows(px)
    r = abs(px - CX)
    d = d_wall(px)
    wing = WINGS[int(px > CX)]
    side = smoothstep(318, 372, r)
    centre = 1 - smoothstep(112, 137, r)
    nearby = [(panel, quad) for _, _, panel, quad, _, _ in INSTRUMENTS
              if min(p[0] for p in quad) - 19 < px < max(p[0] for p in quad) + 19]

    def skin(y, depth):
        # Roll the wall forward into the wing trays and the central plinth.
        w = side * smoothstep(light + 1, shoulder, y)
        depth += w * (wing.world(px, y).y + 0.004 - depth)
        deck = CENTER_DECK.world(px, y).y + 0.004
        deck += smoothstep(556, 571, y) * (CHIN.world(px, y).y + 0.003 - deck)
        depth += centre * smoothstep(light, shoulder, y) * (deck - depth)
        # Depress the casting behind each glass, blending into its flange
        # on the outside. The bezel skirt sits inside this 24 mm pocket.
        for panel, quad in nearby:
            gap = edge_distance(px, y, quad)
            if gap > -19:
                seat = panel.world(px, y).y + 0.014 + 0.024 * smoothstep(1, 10, gap)
                depth += smoothstep(-19, 0, gap) * (seat - depth)
        return depth

    section, finishes = [], []

    def step(y, depth, finish, sculpt=True):
        section.append(bp(px, y, skin(y, depth) if sculpt else depth))
        finishes.append(finish)

    # Rolled glareshield with a shadow line, recessed diffuser and a
    # chamfered lower edge. Intermediate stops also sample the socket ramps.
    step(shelf + 3, d + 0.161, "rubber", False)
    step(shelf + 0.6, d + 0.153, "rubber", False)
    step(shelf, d + 0.144, "brushed", False)
    step(shelf + 1, d + 0.125, "white")
    lip = light - 13 - 7 * smoothstep(275, 801, r)
    for k in range(1, 6):
        step(shelf + 1 + (lip - shelf - 1) * k / 5, d + 0.125 - 0.011 * k, "white")
    step(lip + 1.6, d + 0.065, "white_panel")
    step(lip + 3, d + 0.064, "seam")
    step(lip + 4, d + 0.068, "gunmetal_dark")
    step((lip + light) / 2 + 1, d + 0.069, "gunmetal")
    step(light - 2.5, d + 0.065, "recess")
    step(light - 1.4, d + 0.067, "cyan_cove")
    step(light + 1.4, d + 0.067, "gunmetal_dark")
    step(light + 2.6, d + 0.061, "gunmetal_wall")
    for start, end, n, da, db, finish in (
        (light + 2.6, shoulder, 8, 0.061, 0.027, "gunmetal_wall"),
        (shoulder, belt, 30, 0.027, -0.031, "white" if r > 403 else "gunmetal_wall"),
        (belt, bottom - 4, 12, -0.031, -0.056, "white"),
    ):
        for k in range(n):
            t = k / n
            y = start + (end - start) * t
            if k == 0 and start == light + 2.6:
                continue
            key = "seam" if start == belt and k == 0 else finish
            step(y, d + da + (db - da) * t, key)
    step(bottom - 4, d - 0.056, "white")
    step(bottom - 2, d - 0.055, "white_panel")
    step(bottom, d - 0.052, "rubber")
    lip_depth = skin(bottom, d - 0.052)
    step(bottom + 2, lip_depth + 0.006, "gunmetal_dark", False)
    step(bottom + 12, lip_depth + 0.014, "gunmetal_dark", False)
    step(bottom + 16, lip_depth + 0.028, "foot", False)
    step(bottom + 16, d + 0.140, "foot", False)
    step(bottom + 9, d + 0.161, "foot", False)
    return section, finishes


def build_dashboard(col, root, mats):
    # One watertight shell including the deck, bolsters and undercut chin.
    columns = range(-189, 1792, 3)
    sections, finishes = zip(*(dash_section(px) for px in columns))
    loft("Dash_Shell", sections, finishes, mats, col, root)

    # Narrow expansion joints follow the casting, including its lower roll.
    for px in (636, 966):
        section, finishes = dash_section(px)
        start = finishes.index("seam", finishes.index("cyan_cove"))
        points = [p * 0.9996 for p in section[start:-4]]
        make_tube(f"Dash_Seam_{px}", points, 0.00055, mats["seam"], col, root, res=4)

    # Form each rail and both returns as one bent extrusion sunk into the shelf.
    for tag, xa, xb in (("L", 244, 528), ("R", 1075, 1354)):
        points = []
        for x, h in ((xa, -6), (xa, 1), (xa + 6, 9), (xa + 14, 11),
                     ((xa + xb) / 2, 11), (xb - 14, 11), (xb - 6, 9), (xb, 1), (xb, -6)):
            points.append(bp(x, dash_rows(x)[0] - h, d_wall(x) + 0.114))
        make_tube(f"Shelf_Rail_{tag}", points, 0.0033, mats["brushed"], col, root)

    # Recessed fastener and latch on the lower return.
    for x, y, name in ((622, 542, "Dash_Screw"), (993, 548, "Dash_Vent")):
        edge, _ = dash_section(x)
        panel = Panel(x, y, min(p.y for p in edge) - 0.001, tilt=10)
        e = panel.empty(name, col, root)
        if name == "Dash_Screw":
            make_cyl("Dash_Screw_Head", panel.w(3.2), 0.009, verts=24, loc=(0, 0.003, 0),
                     rot=(math.pi / 2, 0, 0), mat=mats["brushed"], col=col, parent=e)
        else:
            make_rounded_plate("Dash_Vent_Slot", panel.w(40), panel.h(12), 0.019, corner_r=panel.w(2),
                               mat=mats["recess"], col=col, parent=e, bevel_w=0.0008)
            make_rounded_plate("Dash_Vent_Lip", panel.w(36), panel.h(3), 0.004, corner_r=panel.w(1),
                               loc=(0, -0.0015, panel.h(1.5)), mat=mats["brushed"], col=col, parent=e)

    # Phase A5.1d (Option A + B2): Deep ergonomic floor tub (-0.850 m seat, -0.865 m pedal trough)
    # so 1.65 / 1.80 / 1.95 m seated pilots sit at the exact A5.1b (0,0,0) eye origin with > 33 cm headroom!
    floor_z = -0.850
    pedal_floor_z = -0.865

    # Existing 4 black floor-mount brackets repositioned ergonomically onto the deep pedal trough
    for i, x in enumerate((548, 650, 955, 1058)):
        pp = Panel(x, 604, 1.02, tilt=64)
        side = -1 if x < CX else 1
        pp.P.z = pedal_floor_z + 0.022
        if i in (1, 2):
            pp.P.x += side * 0.004
        pe = pp.empty(f"Foot_Pedal_{i}", col, root)
        make_rounded_plate(f"Foot_Pedal_{i}_Body", pp.w(36), pp.h(14), 0.018, corner_r=pp.w(5), mat=mats["gunmetal_mid"], col=col, parent=pe, bevel_w=0.002)

        # An outboard hinge pin joins the tilted bracket to the floor tub.
        pin = Vector((side * (pp.w(18) + 0.005), 0.010, 0))
        make_cyl(f"Foot_Pedal_{i}_Pin", 0.0042, 0.012, loc=pin, rot=(0, math.pi / 2, 0),
                 mat=mats["gunmetal"], col=col, parent=pe, bevel=0.0006)
        hub = pp.P + pp.M @ pin
        axis = pp.M @ Vector((1, 0, 0))
        rear = Vector((-axis.y, axis.x, 0))
        profile = [(-0.006, 0.003), (-0.003, 0.006), (0.005, 0.006),
                   (0.032, pedal_floor_z - hub.z), (0.010, pedal_floor_z - hub.z), (-0.006, -0.004)]
        sections = [[hub + axis * dx + rear * dy + Vector((0, 0, dz)) for dy, dz in profile]
                    for dx in (-0.0035, 0.0035)]
        arm = loft(f"Foot_Pedal_{i}_Arm", sections, ["gunmetal_dark"] * len(profile), mats, col, root)
        add_bevel(arm, 0.0008)

    build_a5_1_front_interior(col, root, mats, floor_z, pedal_floor_z)


def build_a5_1_front_interior(col, root, mats, floor_z=-0.850, pedal_floor_z=-0.865):
    """Phase A5.1d (Option A + B2): Ergonomic deep-tub cockpit with HOTAS armrests & QA pilot seat.

    - Parametric deep floor tub (z = -0.850 m seat -> -0.865 m pedal trough, y = -0.56..1.32 m)
    - Deep forward firewall at y = 1.30..1.34 m strictly BELOW dashboard sightline (z_top <= -0.205 m)
    - Curved side cabin walls + deep lower skirts connecting cleanly to -0.850 m floor
    - Narrow satin-matte center tunnel from console chin (-0.278 m) down to deep floor (-0.850 m)
    - Lowered, ergonomically angled pedal assemblies on longitudinal adjustment rails (zero toe collision!)
    - Seat-mounted ergonomic HOTAS armrest consoles (left throttle + right sidestick, full travel reachable)
    - Provisional adjustable ergonomic QA pilot seat (1.80 m reference pose: hip_y=0.22, pan_top=-0.766, 28 deg)
    """
    # 1. Closed sculpted deep floor tub (y = 1.32 forward firewall -> y = -0.56 behind seat)
    tub_stations = [
        (1.32, pedal_floor_z, 0.80),
        (1.14, pedal_floor_z, 0.88),
        (0.96, pedal_floor_z, 0.94),
        (0.76, pedal_floor_z, 0.98),
        (0.52, floor_z, 1.01),
        (0.24, floor_z, 1.02),
        (-0.08, floor_z, 1.01),
        (-0.34, floor_z, 0.99),
        (-0.56, floor_z, 0.96),
    ]
    tub_sections = []
    tub_finishes = []
    for yv, fz, w_scale in tub_stations:
        z_mid_wall = (fz + (-0.268)) * 0.50
        xs_prof = [
            (-0.730, -0.220, "gunmetal_wall"),
            (-0.722, -0.275, "foot"),
            (-0.708, z_mid_wall, "foot"),
            (-0.675, fz + 0.065, "foot"),
            (-0.595, fz + 0.010, "floor"),
            (-0.350, fz, "floor"),
            (0.000, fz, "floor"),
            (0.350, fz, "floor"),
            (0.595, fz + 0.010, "floor"),
            (0.675, fz + 0.065, "foot"),
            (0.708, z_mid_wall, "foot"),
            (0.722, -0.275, "foot"),
            (0.730, -0.220, "gunmetal_wall"),
            (0.754, -0.230, "gunmetal_dark"),
            (0.718, z_mid_wall, "gunmetal_dark"),
            (0.695, fz - 0.028, "gunmetal_dark"),
            (0.000, fz - 0.036, "gunmetal_dark"),
            (-0.695, fz - 0.028, "gunmetal_dark"),
            (-0.718, z_mid_wall, "gunmetal_dark"),
            (-0.754, -0.230, "gunmetal_dark"),
        ]
        sec = [Vector((px * w_scale, yv, pz)) for px, pz, _ in xs_prof]
        tub_sections.append(sec)
        tub_finishes.append([f for _, _, f in xs_prof])
    loft("A5_FloorTub_Shell", tub_sections, tub_finishes, mats, col, root, cyclic=False)

    # Integrated longitudinal seat & adjustment floor rails
    for k, xv in enumerate((-0.26, -0.17, 0.17, 0.26)):
        make_box(
            f"A5_FloorTub_Rail_{k}",
            (0.018, 0.84, 0.016),
            loc=(xv, 0.08, floor_z + 0.008),
            mat=mats["brushed"] if abs(xv) < 0.20 else mats["seam"],
            col=col,
            parent=root,
            bevel=0.0015,
        )

    # 2. Angled matte-dark forward firewall at y = 1.30..1.34 m strictly BELOW dashboard sightline (z_top <= -0.205 m)
    fw_sections = []
    fw_finishes = []
    fw_zs = [
        (pedal_floor_z - 0.005, 1.300, 0.58),
        (-0.660, 1.315, 0.62),
        (-0.440, 1.325, 0.67),
        (-0.205, 1.335, 0.72),
    ]
    for zv, yv, half_w in fw_zs:
        ring = [
            Vector((-half_w, yv, zv)),
            Vector((-half_w * 0.45, yv + 0.016, zv)),
            Vector((0.0, yv + 0.022, zv)),
            Vector((half_w * 0.45, yv + 0.016, zv)),
            Vector((half_w, yv, zv)),
            Vector((half_w, yv + 0.040, zv)),
            Vector((0.0, yv + 0.050, zv)),
            Vector((-half_w, yv + 0.040, zv)),
        ]
        fw_sections.append(ring)
        fw_finishes.append(["foot", "foot", "foot", "foot", "gunmetal_dark", "gunmetal_dark", "gunmetal_dark", "gunmetal_dark"])
    loft("A5_FloorTub_Firewall", fw_sections, fw_finishes, mats, col, root, cyclic=False)

    # 3. Closed console end-caps & organic curved side cabin walls (extended aft to y=-0.48)
    side_stations = [
        (0.720, 0.688, -0.146, -0.204, -0.258, True),
        (0.655, 0.716, -0.140, -0.202, -0.260, True),
        (0.575, 0.732, -0.136, -0.200, -0.264, True),
        (0.450, 0.744, -0.134, -0.202, -0.272, True),
        (0.280, 0.752, -0.134, -0.206, -0.280, False),
        (0.060, 0.750, -0.136, -0.210, -0.284, False),
        (-0.180, 0.740, -0.140, -0.212, -0.286, False),
        (-0.480, 0.722, -0.144, -0.214, -0.288, False),
    ]
    for side, tag in ((-1, "L"), (1, "R")):
        secs = []
        fins = []
        for yv, xi, zt, zm, zb, has_cyan in side_stations:
            accent = "cyan_cove" if has_cyan else "gunmetal_dark"
            pts_2d = [
                (0.030, zt + 0.010, "rubber"),
                (0.008, zt + 0.015, "gunmetal"),
                (-0.010, zt + 0.005, "gunmetal_mid"),
                (-0.013, zt - 0.007, accent),
                (-0.011, zt - 0.018, "seam"),
                (-0.004, zm + 0.016, "white_soft"),
                (0.003, zm - 0.016, "white_panel"),
                (0.000, zb + 0.020, "seam"),
                (-0.008, zb, "tech_plastic"),
                (-0.014, zb - 0.056, "tech_plastic"),
                (0.006, zb - 0.078, "foot"),
                (0.064, zb - 0.074, "gunmetal_dark"),
                (0.074, zm, "gunmetal_dark"),
                (0.060, zt + 0.006, "gunmetal_dark"),
            ]
            ring = [Vector((side * (xi + dx), yv, pz)) for dx, pz, _ in pts_2d]
            if side < 0:
                ring = list(reversed(ring))
                flist = list(reversed([f for _, _, f in pts_2d]))
            else:
                flist = [f for _, _, f in pts_2d]
            secs.append(ring)
            fins.append(flist)
        if VARIANT == "v2":
            # Carry the last wall section past the bulkhead face. The socket
            # overlaps the sill, hoop, lower tub and bulkhead on both sides.
            secs.append([Vector((v.x - side * 0.012, -0.548, v.z)) for v in secs[-1]])
            fins.append(fins[-1][:])
            make_box(f"A5_RearHoopSocket_{tag}", (0.084, 0.110, 0.266),
                     loc=(side * 0.728, -0.505, -0.240), mat=mats["gunmetal_wall"],
                     col=col, parent=root, bevel=0.009)
        loft(f"A5_SideWall_{tag}", secs, fins, mats, col, root, cyclic=False)

        make_box(
            f"A5_SupportRib_{tag}",
            (0.030, 0.16, 0.105),
            loc=(side * 0.64, 0.78, -0.328),
            rot=(math.radians(10), math.radians(side * 10), math.radians(side * 14)),
            mat=mats["gunmetal"],
            col=col,
            parent=root,
            bevel=0.004,
        )
        make_box(
            f"A5_UnderDash_{tag}",
            (0.40, 0.24, 0.022),
            loc=(side * 0.45, 0.96, -0.314),
            rot=(math.radians(8), math.radians(side * -6), math.radians(side * 18)),
            mat=mats["tech_plastic"],
            col=col,
            parent=root,
            bevel=0.003,
        )
        make_box(
            f"A5_UnderDash_Hatch_{tag}",
            (0.20, 0.12, 0.008),
            loc=(side * 0.45, 0.94, -0.326),
            rot=(math.radians(8), math.radians(side * -6), math.radians(side * 18)),
            mat=mats["recess"],
            col=col,
            parent=root,
            bevel=0.0015,
        )

    # 4. Narrow, satin-matte Center Tunnel connecting center console chin (-0.278) down to deep floor (-0.850)
    tunnel_stations = [
        (1.26, 0.070, 0.076, -0.580, pedal_floor_z),
        (1.06, 0.076, 0.078, -0.292, pedal_floor_z),
        (0.92, 0.074, 0.074, -0.310, pedal_floor_z),
        (0.76, 0.066, 0.068, -0.540, -0.858),
        (0.56, 0.058, 0.062, -0.710, floor_z),
        (0.32, 0.052, 0.058, -0.790, floor_z),
        (0.10, 0.048, 0.054, -0.820, floor_z),
    ]
    t_secs = []
    t_fins = []
    for yv, wt, wb, zt, zb in tunnel_stations:
        zm = (zt + zb) * 0.52
        ring = [
            Vector((-wt * 0.68, yv, zt)),
            Vector((wt * 0.68, yv, zt)),
            Vector((wt, yv, zt - 0.008)),
            Vector((wb * 0.95, yv, zm)),
            Vector((wb, yv, zb + 0.006)),
            Vector((wb * 0.88, yv, zb)),
            Vector((-wb * 0.88, yv, zb)),
            Vector((-wb, yv, zb + 0.006)),
            Vector((-wb * 0.95, yv, zm)),
            Vector((-wt, yv, zt - 0.008)),
        ]
        t_secs.append(ring)
        t_fins.append([
            "tech_plastic", "seam", "gunmetal", "tech_plastic", "seam",
            "foot", "seam", "tech_plastic", "gunmetal", "seam",
        ])
    if VARIANT == "v2":
        for finishes in t_fins:
            finishes[2] = finishes[8] = "gunmetal_wall"
    loft("A5_CenterTunnel", t_secs, t_fins, mats, col, root, cyclic=False)

    # 5. Ergonomic Lowered Pedal Assemblies on longitudinal adjustment rails (pad center y=1.045, z=-0.755)
    for tag, cx in (("L", -0.220), ("R", 0.222)):
        for sx in (-0.044, 0.044):
            make_box(
                f"A5_PedalRail_{tag}_{sx:+.2f}",
                (0.012, 0.26, 0.012),
                loc=(cx + sx, 1.03, pedal_floor_z + 0.006),
                mat=mats["brushed"],
                col=col,
                parent=root,
                bevel=0.001,
            )
        pe = create_empty(f"A5_PedalAssembly_{tag}", loc=(cx, 1.020, pedal_floor_z + 0.022), parent=root, col=col)
        make_cyl(
            f"A5_PedalAxle_{tag}",
            0.007,
            0.130,
            verts=20,
            loc=(0, -0.006, 0.0),
            rot=(0, math.pi / 2, 0),
            mat=mats["brushed"],
            col=col,
            parent=pe,
            bevel=0.0008,
        )
        for sx, s_tag in ((-1, "A"), (1, "B")):
            make_box(
                f"A5_PedalStrut_{tag}_{s_tag}",
                (0.010, 0.016, 0.095),
                loc=(sx * 0.036, 0.016, 0.048),
                rot=(math.radians(-22), 0, 0),
                mat=mats["gunmetal_mid"],
                col=col,
                parent=pe,
                bevel=0.0012,
            )
            make_cyl(
                f"A5_PedalRod_{tag}_{s_tag}",
                0.005,
                0.240,
                verts=14,
                loc=(sx * 0.036, 0.138, 0.048),
                rot=(math.radians(84), 0, 0),
                mat=mats["brushed"],
                col=col,
                parent=pe,
            )
        make_rounded_plate(
            f"A5_PedalPlate_{tag}",
            0.118,
            0.125,
            0.012,
            corner_r=0.012,
            loc=(0, 0.028, 0.088),
            rot=(math.radians(-26), 0, 0),
            mat=mats["brushed" if VARIANT == "v2" else "gunmetal"],
            col=col,
            parent=pe,
            bevel_w=0.0016,
        )
        make_rounded_plate(
            f"A5_PedalPad_{tag}",
            0.102,
            0.108,
            0.005,
            corner_r=0.008,
            loc=(0, 0.021, 0.090),
            rot=(math.radians(-26), 0, 0),
            mat=mats["gunmetal_mid" if VARIANT == "v2" else "rubber_grip"],
            col=col,
            parent=pe,
            bevel_w=0.001,
        )
        for ri in range(5):
            rz = -0.032 + ri * 0.016
            make_box(
                f"A5_PedalRib_{tag}_{ri}",
                (0.086, 0.004, 0.005),
                loc=(0, 0.018 + rz * math.sin(math.radians(26)), 0.091 + rz * math.cos(math.radians(26))),
                rot=(math.radians(-26), 0, 0),
                mat=mats["rubber"],
                col=col,
                parent=pe,
                bevel=0.0005,
            )

    # 6. Phase A5.2b/c: Ergonomically Lowered Armrests (z_top=-0.525 m -> tangent elbow contact!),
    #    Upgraded HOTAS Controls, Integrated Side Storage Cubbies & Subtle Indirect Footwell/Armrest Cove Lighting
    for side, tag in ((-1, "L"), (1, "R")):
        ax = side * 0.350
        # Sculpted pedestal rising from deep floor (-0.850) to lowered armrest deck (-0.540)
        make_box(
            f"A5_HOTAS_Pedestal_{tag}",
            (0.118, 0.54, 0.305),
            loc=(ax + side * 0.045, 0.21, -0.695),
            mat=mats["tech_plastic"],
            col=col,
            parent=root,
            bevel=0.008,
        )
        # Side bridge & compact integrated side storage cubby/tray beside armrest (x = +-0.56 m)
        make_box(
            f"A5_HOTAS_Bridge_{tag}",
            (0.25, 0.46, 0.048),
            loc=(ax + side * 0.20, 0.19, -0.578),
            mat=mats["gunmetal_dark"],
            col=col,
            parent=root,
            bevel=0.006,
        )
        # Recessed storage tray lip & matte rubber liner (small personal cubby, no clutter)
        make_box(
            f"A5_SideStorage_Tray_{tag}",
            (0.145, 0.28, 0.022),
            loc=(side * 0.565, 0.18, -0.546),
            mat=mats["recess"],
            col=col,
            parent=root,
            bevel=0.004,
        )
        make_box(
            f"A5_SideStorage_Lip_{tag}",
            (0.155, 0.014, 0.032),
            loc=(side * 0.565, 0.32, -0.540),
            mat=mats["interior_trim"],
            col=col,
            parent=root,
            bevel=0.003,
        )
        # Contoured padded forearm rest (lowered to z_top=-0.539 m -> ideal -0.8..-1.1 cm soft cushion support!)
        make_rounded_plate(
            f"A5_HOTAS_Armrest_{tag}",
            0.130,
            0.395,
            0.034,
            corner_r=0.024,
            loc=(ax, 0.150, -0.556),
            rot=(math.radians(90), 0, 0),
            mat=mats["armrest_pad"],
            col=col,
            parent=root,
            bevel_w=0.007 if VARIANT == "v2" else 0.005,
            bevel_segments=5 if VARIANT == "v2" else 2,
        )
        # Subtle trim bezel along armrest flank
        make_box(
            f"A5_HOTAS_ArmrestTrim_{tag}",
            (0.008, 0.36, 0.012),
            loc=(ax - side * 0.064, 0.155, -0.562),
            mat=mats["interior_trim"],
            col=col,
            parent=root,
            bevel=0.002,
        )
        # Forward control deck housing (y=0.34..0.55, z_top=-0.498)
        make_box(
            f"A5_HOTAS_Deck_{tag}",
            (0.142, 0.220, 0.046),
            loc=(ax, 0.445, -0.521),
            mat=mats["white_soft"],
            col=col,
            parent=root,
            bevel=0.006,
        )
        make_box(
            f"A5_HOTAS_DeckBezel_{tag}",
            (0.120, 0.190, 0.008),
            loc=(ax, 0.445, -0.496),
            mat=mats["gunmetal"],
            col=col,
            parent=root,
            bevel=0.002,
        )
        # Subtle indirect under-armrest, footwell & pedal-well cove light strips (legible even in planetary shadow!)
        make_box(
            f"A5_Armrest_Cove_{tag}",
            (0.012, 0.36, 0.010),
            loc=(ax - side * 0.020, 0.18, -0.574),
            mat=mats["cabin_cove"],
            col=col,
            parent=root,
            bevel=0.001,
        )
        make_box(
            f"A5_Footwell_Cove_{tag}",
            (0.28, 0.014, 0.012),
            loc=(side * 0.32, 0.94, -0.342),
            rot=(0, 0, math.radians(side * 12)),
            mat=mats["cabin_cove"],
            col=col,
            parent=root,
            bevel=0.001,
        )
        make_box(
            f"A5_PedalWell_Cove_{tag}",
            (0.010, 0.22, 0.010),
            loc=(side * 0.42, 1.02, -0.785),
            mat=mats["cabin_cove"],
            col=col,
            parent=root,
            bevel=0.001,
        )
        if VARIANT == "v2":
            make_box(f"A5_PedestalGuide_{tag}", (0.003, 0.27, 0.003),
                     loc=(side * 0.336, 0.30, -0.780),
                     mat=mats["cabin_cove"], col=col, parent=root, bevel=0.0006)
        # Recessed padded side-wall acoustic/textile panel for cozy enclosed feel
        make_box(
            f"A5_SideLiner_Panel_{tag}",
            (0.018, 0.72, 0.22),
            loc=(side * 0.715, 0.05, -0.42),
            mat=mats["seat_upholstery"],
            col=col,
            parent=root,
            bevel=0.006,
        )

    # Left HOTAS Split-Grip Throttle assembly (x=-0.35, y=0.44, z=-0.425)
    tx, ty, tz = -0.350, 0.440, -0.492
    for sx in (-0.038, 0.038):
        make_box(
            f"A5_HOTAS_ThrRail_{sx:+.2f}",
            (0.010, 0.150, 0.012),
            loc=(tx + sx, ty, tz + 0.006),
            mat=mats["interior_trim"],
            col=col,
            parent=root,
            bevel=0.001,
        )
    # Tactile detent ticks beside throttle rail
    for di in range(5):
        make_box(
            f"A5_HOTAS_ThrDetent_{di}",
            (0.010, 0.004, 0.003),
            loc=(tx + 0.050, ty - 0.056 + di * 0.028, tz + 0.004),
            mat=mats["interior_trim"],
            col=col,
            parent=root,
        )
    make_box(
        "A5_HOTAS_ThrArm",
        (0.024, 0.028, 0.068),
        loc=(tx, ty, tz + 0.034),
        rot=(math.radians(-12), 0, 0),
        mat=mats["gunmetal_mid"],
        col=col,
        parent=root,
        bevel=0.002,
    )
    make_cyl(
        "A5_HOTAS_Throttle_Grip",
        0.022,
        0.102,
        verts=24,
        loc=(tx, ty + 0.006, tz + 0.066),
        rot=(0, math.pi / 2, 0),
        mat=mats["armrest_pad"],
        col=col,
        parent=root,
        bevel=0.004,
    )
    make_cyl(
        "A5_HOTAS_ThrCap_L",
        0.023,
        0.008,
        verts=24,
        loc=(tx - 0.052, ty + 0.006, tz + 0.066),
        rot=(0, math.pi / 2, 0),
        mat=mats["gold" if VARIANT == "v2" else "interior_trim"],
        col=col,
        parent=root,
    )
    make_box(
        "A5_HOTAS_ThrCyanStrip",
        (0.072, 0.006, 0.006),
        loc=(tx, ty + 0.026, tz + 0.072),
        mat=mats["cabin_cove"],
        col=col,
        parent=root,
        bevel=0.001,
    )

    # Right HOTAS Contoured Sidestick assembly (x=+0.35, y=0.44, z=-0.405)
    sx0, sy0, sz0 = 0.350, 0.440, -0.492
    make_cyl(
        "A5_HOTAS_StickBase",
        0.046,
        0.026,
        verts=24,
        loc=(sx0, sy0, sz0 + 0.013),
        mat=mats["gunmetal_dark"],
        col=col,
        parent=root,
        bevel=0.003,
    )
    make_cyl(
        "A5_HOTAS_StickTrimRing",
        0.048,
        0.006,
        verts=28,
        loc=(sx0, sy0, sz0 + 0.005),
        mat=mats["gold" if VARIANT == "v2" else "interior_trim"],
        col=col,
        parent=root,
    )
    make_cyl(
        "A5_HOTAS_StickCollar",
        0.031,
        0.009,
        verts=24,
        loc=(sx0, sy0, sz0 + 0.027),
        mat=mats["cabin_cove"],
        col=col,
        parent=root,
    )
    make_cyl(
        "A5_HOTAS_Stick_Grip",
        0.019,
        0.130,
        verts=24,
        loc=(sx0, sy0 + 0.006, sz0 + 0.088),
        rot=(math.radians(-10), math.radians(5), 0),
        mat=mats["armrest_pad"],
        col=col,
        parent=root,
        bevel=0.003,
    )
    # Sculpted palm rest & hat switch head
    make_box(
        "A5_HOTAS_StickPalmRest",
        (0.044, 0.032, 0.010),
        loc=(sx0 + 0.012, sy0 - 0.004, sz0 + 0.056),
        rot=(math.radians(-10), math.radians(10), 0),
        mat=mats["gunmetal"],
        col=col,
        parent=root,
        bevel=0.003,
    )
    make_box(
        "A5_HOTAS_StickHead",
        (0.044, 0.046, 0.034),
        loc=(sx0 - 0.005, sy0 + 0.016, sz0 + 0.148),
        rot=(math.radians(-14), math.radians(6), 0),
        mat=mats["gunmetal"],
        col=col,
        parent=root,
        bevel=0.004,
    )
    make_cyl(
        "A5_HOTAS_StickHat",
        0.009,
        0.010,
        verts=16,
        loc=(sx0 - 0.010, sy0 + 0.014, sz0 + 0.168),
        mat=mats["interior_trim"],
        col=col,
        parent=root,
    )

    # 7. Phase A5.2b: Sculpted Ergonomic Adjustable Pilot Seat (1.80 m reference pose)
    hip_y_ref = 0.220
    pan_top_ref = -0.766
    rec_deg = 28.0
    rec_rad = math.radians(rec_deg)
    # Pedestal & rail locking brackets resting strictly on floor rails (z = -0.850 + 0.016)
    make_box(
        "A5_QASeat_Pedestal",
        (0.32, 0.34, 0.046),
        loc=(0.0, hip_y_ref + 0.08, floor_z + 0.016 + 0.023),
        mat=mats["gunmetal_dark"],
        col=col,
        parent=root,
        bevel=0.004,
    )
    for side, tag in ((-1, "L"), (1, "R")):
        make_box(
            f"A5_QASeat_RailClamp_{tag}",
            (0.034, 0.08, 0.024),
            loc=(side * 0.17, hip_y_ref + 0.24, floor_z + 0.024),
            mat=mats["interior_trim"],
            col=col,
            parent=root,
            bevel=0.003,
        )
    # Contoured dual-zone seat pan + thigh bolsters
    make_box(
        "A5_QASeat_Pan",
        (0.45, 0.44, 0.048),
        loc=(0.0, hip_y_ref + 0.12, pan_top_ref - 0.024),
        rot=(math.radians(4), 0, 0),
        mat=mats["seat_upholstery"],
        col=col,
        parent=root,
        bevel=0.014,
    )
    for side, tag in ((-1, "L"), (1, "R")):
        make_box(
            f"A5_QASeat_ThighBolster_{tag}",
            (0.056, 0.38, 0.064),
            loc=(side * 0.215, hip_y_ref + 0.13, pan_top_ref - 0.006),
            rot=(math.radians(4), 0, 0),
            mat=mats["armrest_pad"],
            col=col,
            parent=root,
            bevel=0.014,
        )
    # Reclined ergonomic backrest shell + segmented quilted cushions + lumbar pad
    back_len = 0.62
    back_base = Vector((0.0, hip_y_ref - 0.09, pan_top_ref + 0.02))
    back_mid = back_base + Vector((0.0, -math.sin(rec_rad) * back_len * 0.5, math.cos(rec_rad) * back_len * 0.5))
    make_box(
        "A5_QASeat_BackShell",
        (0.44, 0.056, back_len),
        loc=tuple(back_mid),
        rot=(rec_rad, 0, 0),
        mat=mats["white_soft"],
        col=col,
        parent=root,
        bevel=0.014,
    )
    # 3 segmented horizontal upholstery cushions for cozy spacecraft seating
    for ci, frac in enumerate((0.20, 0.50, 0.80)):
        c_pos = back_base + Vector((0.0, -math.sin(rec_rad) * back_len * frac, math.cos(rec_rad) * back_len * frac))
        c_pos += Vector((0.0, math.cos(rec_rad) * 0.032, math.sin(rec_rad) * 0.032))
        make_box(
            f"A5_QASeat_BackCushion_{ci}",
            (0.35, 0.034 if ci != 0 else 0.042, 0.165),
            loc=tuple(c_pos),
            rot=(rec_rad, 0, 0),
            mat=mats["seat_upholstery"],
            col=col,
            parent=root,
            bevel=0.010,
        )
    for side, tag in ((-1, "L"), (1, "R")):
        make_box(
            f"A5_QASeat_Bolster_{tag}",
            (0.062, 0.118, 0.46),
            loc=tuple(back_mid + Vector((side * 0.212, math.cos(rec_rad) * 0.048, math.sin(rec_rad) * 0.048))),
            rot=(rec_rad, 0, 0),
            mat=mats["armrest_pad"],
            col=col,
            parent=root,
            bevel=0.014,
        )
    # Twin brushed headrest mounting posts + sculpted headrest cushion
    hr_pos = back_base + Vector((0.0, -math.sin(rec_rad) * (back_len + 0.095), math.cos(rec_rad) * (back_len + 0.095)))
    for side, tag in ((-1, "L"), (1, "R")):
        post_pos = back_base + Vector((side * 0.065, -math.sin(rec_rad) * (back_len + 0.035), math.cos(rec_rad) * (back_len + 0.035)))
        make_cyl(
            f"A5_QASeat_HRPost_{tag}",
            0.008,
            0.085,
            verts=14,
            loc=tuple(post_pos),
            rot=(rec_rad, 0, 0),
            mat=mats["interior_trim"],
            col=col,
            parent=root,
        )
    make_box(
        "A5_QASeat_Headrest",
        (0.245, 0.068, 0.165),
        loc=tuple(hr_pos),
        rot=(math.radians(rec_deg - 10.0), 0, 0),
        mat=mats["seat_upholstery"],
        col=col,
        parent=root,
        bevel=0.016,
    )

    # 8. Phase A5.2c: Overhead & Lateral Canopy Structural Continuation (generous panoramic side glass preserved!)
    #    - Twin curved lateral canopy longitudinal rails extending aft from Canopy_Perimeter (y=0.78 -> -0.52)
    #    - Rear overhead canopy arch hoop (y=-0.52, arching cleanly up to z=+0.455 m, > 30 cm headroom!)
    #    - Slender overhead dorsal spine connecting front canopy crown to rear hoop
    for side, tag in ((-1, "L"), (1, "R")):
        rail_pts = [
            Vector((side * 0.725, 0.76, -0.135)),
            Vector((side * 0.752, 0.42, -0.128)),
            Vector((side * 0.752, 0.05, -0.130)),
            Vector((side * 0.738, -0.28, -0.134)),
            Vector((side * 0.715, -0.52, -0.136)),
        ]
        make_tube(f"A5_Canopy_SideSill_{tag}", rail_pts, 0.018, mats["gunmetal"], col, root, res=10)
    # Rear canopy arch hoop (y=-0.52, rising from +-0.715 side sills up to z=+0.455 crown)
    hoop_pts = []
    for k in range(15):
        t = k / 14.0
        ang = math.pi * t  # 0 (right) -> pi (left)
        hx = 0.715 * math.cos(ang)
        hz = -0.136 + 0.591 * math.sin(ang) ** 0.82
        hy = -0.52 + 0.06 * math.sin(ang)
        hoop_pts.append(Vector((hx, hy, hz)))
    make_tube("A5_Canopy_RearHoop", hoop_pts, 0.026, mats["gunmetal"], col, root, res=12)
    make_tube("A5_Canopy_RearHoopTrim", [p + Vector((0, 0.016, -0.008)) for p in hoop_pts], 0.010, mats["white_soft"], col, root, res=8)
    # Slender dorsal spine cleanly anchored INTO front canopy arch crown (y=1.10, z=0.432) -> rear hoop (y=-0.46, z=0.460)
    spine_pts = [
        Vector((0.0, 1.10, 0.422)),
        Vector((0.0, 0.92, 0.462)),
        Vector((0.0, 0.48, 0.488)),
        Vector((0.0, 0.02, 0.492)),
        Vector((0.0, -0.46, 0.460)),
    ]
    make_tube("A5_Canopy_DorsalSpine", spine_pts, 0.018, mats["gunmetal_mid"], col, root, res=10)
    # Subtle rear bulkhead lower wainscot (y=-0.54, z=-0.85..-0.14) closing cabin cleanly behind seat
    make_box(
        "A5_RearBulkhead_Lower",
        (1.42, 0.045, 0.71),
        loc=(0.0, -0.545, -0.495),
        mat=mats["tech_plastic"],
        col=col,
        parent=root,
        bevel=0.008,
    )
    make_box(
        "A5_RearBulkhead_Pad",
        (1.12, 0.024, 0.44),
        loc=(0.0, -0.518, -0.42),
        mat=mats["seat_upholstery"],
        col=col,
        parent=root,
        bevel=0.010,
    )


# ---------------------------------------------------------------------------
# 3. Fitted panels and display wells
# ---------------------------------------------------------------------------
def inset_outline(corners, inset):
    """Intersect the inward-offset edge lines of a clockwise pixel outline."""
    points = [Vector(p) for p in corners]
    for i, p in enumerate(points):
        a = (p - points[i - 1]).normalized()
        b = (points[(i + 1) % len(points)] - p).normalized()
        yield p + Vector((-a.y - b.y, a.x + b.x)) * (inset / (1 + a.dot(b)))


def rounded_outline(corners, inset, radius):
    points = list(inset_outline(corners, inset))
    for i, p in enumerate(points):
        a = points[i - 1] - p
        b = points[(i + 1) % len(points)] - p
        length = min(radius / math.tan(0.5 * a.angle(b)), 0.45 * a.length, 0.45 * b.length)
        for k in range(9):
            t = k / 8
            yield p + length * ((1 - t) ** 2 * a.normalized() + t ** 2 * b.normalized())


def fitted_plate(name, plane, corners, radius, thickness, key, mats, col, parent, inset=0, lift=0):
    """A closed casting on a Panel's local face; the mounting surface is y=0."""
    outline = [plane.local_face(x, y, lift) for x, y in rounded_outline(corners, inset, radius)]
    back = [p + Vector((0, thickness, 0)) for p in outline]
    obj = loft(name, [outline, back], [key] * len(outline), mats, col, parent)
    add_bevel(obj, min(0.0016, thickness / 4), segments=3)
    return obj


def build_hood(col, root, mats, frame, screen, panel, corners, border, screen_mat):
    e = panel.empty(frame, col, root)
    # Study D1: ~10mm additional recess depth with chamfered inner reveal & integrated housing.
    profile = [
        (0, -0.026, "rubber"), (0, 0.001, "rubber"), (1.4, 0.0035, "anodized_bezel"),
        (3.2, 0.007, "gunmetal"), (5.2, 0.008, "gunmetal"),
        (border - 4.5, 0.0075, "anodized_bezel"), (border - 2.4, 0.004, "gunmetal_mid"),
        (border - 0.4, -0.0045, "tech_plastic"), (border + 1.4, -0.0145, "rubber"),
        (border + 1.4, -0.028, "gunmetal_dark"),
    ]
    loops = []
    for inset, lift, _ in profile:
        loop = []
        for x, y in rounded_outline(corners, inset, max(2, 13 - inset)):
            # Integrated anti-glare brow, tapering away along both jambs.
            brow = 0.007 * smoothstep(0, 0.007, lift) * (1 - smoothstep(panel.py - 38, panel.py, y))
            loop.append(panel.local_face(x, y, lift + brow))
        loops.append(loop)
    loft(f"{frame}_Surround", list(zip(*loops)), [p[2] for p in profile], mats, col, e, cyclic=True)
    fitted_plate(f"{frame}_Well", panel, corners, 4, 0.022, "recess", mats, col, e,
                 inset=border - 2.5, lift=-0.016)
    # Preserve full visible UV display area & picking, recessed 10mm deeper with angled reveal.
    points = [panel.local_face(x, y, -0.0145) for x, y in inset_outline(corners, border + 2.5)]
    make_uv_screen_quad(screen, 1, 1, mat=mats[screen_mat], col=col, parent=e,
                        face_points=list(reversed(points)))


# ---------------------------------------------------------------------------
# 4. Centre console, machined projector and controls
# ---------------------------------------------------------------------------
def build_center(col, root, mats):
    deck = CENTER_DECK
    face = deck.empty("Center_UpperDeck", col, root)
    controls = deck.empty("Center_LowerDeck_Controls", col, root, surface=True)
    corners = ((719, 452), (883, 452), (914, 529), (890, 558), (712, 558), (688, 529))
    fitted_plate("Center_Tray_Gasket", deck, corners, 18, 0.014, "rubber", mats, col, face, lift=-0.001)
    fitted_plate("Center_Inlaid_Tray", deck, corners, 16, 0.009, "gunmetal", mats, col, face, inset=2)

    # The tray, bezel and optical bench share a single normal. All heights
    # below are in metres above the tray. No part of the bezel rises above
    # the luminous surface on the pilot's sightline.
    re = create_empty("Center_Holo_Assembly", loc=deck.local_surf(CX, 487), parent=controls, col=col)
    R = deck.w(78)
    make_cyl("Holo_Outer_Housing", R * 1.075, 0.009, verts=112, loc=(0, 0, 0.0035),
             mat=mats["rubber"], col=col, parent=re, bevel=0.0015)
    # Revolve an actual stepped annulus, including the gold lower lip,
    # sloping aluminium crown, polished arris and dark inner wall.
    section = [
        (1.049, 0.004, "gold"), (1.049, 0.006, "gold"), (1.031, 0.008, "brushed"),
        (0.945, 0.014, "brushed"), (0.917, 0.0147, "chrome"), (0.897, 0.0147, "seam"),
        (0.883, 0.013, "gunmetal"), (0.817, 0.013, "brushed"), (0.798, 0.014, "brushed"),
        (0.780, 0.014, "gunmetal_dark"), (0.767, 0.011, "gunmetal_dark"), (0.767, 0.004, "recess"),
    ]
    rings = [[(R * r * math.cos(a), R * r * math.sin(a), z) for r, z, _ in section]
             for a in (i * math.tau / 128 for i in range(128))]
    loft("Holo_Champagne_Gold_Ring", rings, [p[2] for p in section], mats, col, re, cyclic=True)
    make_cyl("Holo_Optical_Pit", R * 0.771, 0.006, verts=112, loc=(0, 0, 0.010),
             mat=mats["holo_pit"], col=col, parent=re, bevel=0.0004)
    make_torus("Holo_Recessed_CyanRim", R * 0.736, R * 0.013, loc=(0, 0, 0.0138),
               mat=mats["cyan_cove"], col=col, parent=re, segs=128, minor_segs=12)
    for k, radius in enumerate((0.58, 0.38, 0.20)):
        make_torus(f"Holo_Optical_Ring_{k}", R * radius, R * 0.0105, loc=(0, 0, 0.0138),
                   mat=mats["holo_ring"], col=col, parent=re, segs=112, minor_segs=12)
    make_cyl("Holo_Emitter_Hotspot", R * 0.09, 0.002, verts=40, loc=(0, 0, 0.0135),
             mat=mats["holo_ring"], col=col, parent=re, bevel=0.0005)
    for i in range(8):
        a = math.radians(22.5 + 45 * i)
        make_box(f"Holo_Inlay_{i}", (R * 0.103, 0.002, 0.0012),
                 loc=(math.cos(a) * R * 0.984, math.sin(a) * R * 0.984, 0.0114),
                 rot=(0, math.radians(38), a), mat=mats["gunmetal_mid"], col=col, parent=re, bevel=0.00035)

    # Direct child of root: the app copies this local position and scale.
    emitter = deck.world(CX, 487, 0.0135)
    create_empty("HOLO_EMITTER_CENTER", loc=bp(CX, 413, emitter.y), parent=root, col=col,
                 scale=43 * mpp(emitter.y) / 0.088)

    for name, x in (("PIVOT_DIAL_SPEED", 714), ("PIVOT_DIAL_WARP", 888)):
        build_knob(col, controls, mats, name, deck.local_surf(x, 525), deck.w(9.3))
    for name, x in (("PIVOT_DIAL_STARS", 847), ("PIVOT_DIAL_EXPOSURE", 874)):
        build_knob(col, controls, mats, name, deck.local_surf(x, 546), deck.w(7.5), accent="amber_led")
    for name, x in (("BRAKE", 731), ("SURPRISE", 754)):
        build_toggle(col, controls, mats, "PIVOT_CENTER_SW_" + name, "LED_CENTER_SW_" + name,
                     deck.local_surf(x, 546), s=0.68)
    mini = ((778, 535), (824, 535), (826, 552), (776, 552))
    fitted_plate("Center_MiniPlate", deck, mini, 3, 0.004, "recess", mats, col, face, lift=0.001)
    for name, x in (("AXES", 791), ("HABZONE", 811)):
        build_toggle(col, controls, mats, "PIVOT_SW_" + name, "LED_SW_" + name,
                     deck.local_surf(x, 547, 0.001), s=0.53)
    for name, x, key in (("PIVOT_CENTER_FLY", 791, "cyan_cove"), ("PIVOT_CENTER_SURPRISE_KEY", 811, "amber_led")):
        build_rocker(col, controls, mats, name, deck.local_surf(x, 527), key, s=0.46)

    # The chin is part of Dash_Shell, with only the engraved plate added.
    ce = CHIN.empty("Center_Column", col, root)
    make_rounded_plate("PROP_ALICE_BADGE", CHIN.w(80), CHIN.h(20), 0.012, corner_r=CHIN.w(5),
                       mat=mats["gunmetal_mid"], col=col, parent=ce, bevel_w=0.001)
    make_uv_screen_quad("SCREEN_ALICE_BADGE", CHIN.w(74), CHIN.h(16), loc=(0, -0.0012, 0),
                        mat=mats["brushed"], col=col, parent=ce)


# ---------------------------------------------------------------------------
# 5. Left wing: mini MFD, throttle quadrant, thrust LED panel, thumb-wheel
# ---------------------------------------------------------------------------
def wing_plate(name, plane, corners, radius, thickness, key, mats, col, parent):
    """Seat a narrow, chamfered trim in the plate edge around the controls."""
    fitted_plate(name, plane, corners, radius, thickness, key, mats, col, parent)
    profile = [(0.4, -0.002, "recess"), (0, 0, "anodized_bezel"), (0.6, 0.0006, "tech_plastic"),
               (1.9, 0.0006, "anodized_bezel"), (2.4, 0, "recess"), (2.4, -0.002, "recess")]
    loops = [[plane.local_face(x, y, lift) for x, y in rounded_outline(corners, inset, radius - inset)]
             for inset, lift, _ in profile]
    loft(f"{name}_Trim", list(zip(*loops)), [p[2] for p in profile], mats, col, parent, cyclic=True)


def build_left_wing(col, root, mats):
    # Throttle quadrant on the sloped left console
    q = WINGS[0].at(272, 564, turn=16)
    qe = q.empty("Station_Throttle_Quadrant", col, root, surface=True)
    qf = q.empty("Station_Throttle_Plate", col, root)
    wing_plate("Throttle_BasePlate", q, ((244, 535), (344, 524), (300, 594), (190, 609)),
               9, 0.019, "gunmetal_dark", mats, col, qf)
    s = 0.82
    for sx in (-1, 1):
        rail = [(sx * 0.028 * s, -0.060 * s, 0.002), (sx * 0.028 * s, -0.02 * s, 0.020 * s), (sx * 0.028 * s, 0.02 * s, 0.020 * s), (sx * 0.028 * s, 0.060 * s, 0.002)]
        make_tube(f"Throttle_Rail_{'L' if sx < 0 else 'R'}", rail, 0.0042 * s, mats["chrome"], col, qe)
        make_box(f"Throttle_Slot_{'L' if sx < 0 else 'R'}", (0.008 * s, 0.12 * s, 0.004), loc=(sx * 0.015 * s, 0, 0.002), mat=mats["recess"], col=col, parent=qe, bevel=0.0006)
    for i in range(7):
        make_box(f"Throttle_Tick_{i}", (0.010 * s, 0.0022 * s, 0.002), loc=(0.038 * s, (-0.044 + i * 0.0147) * s, 0.0008),
                 mat=mats["cyan_cove"] if i == 3 else mats["brushed"], col=col, parent=qe, bevel=0.0)
    lever = create_empty("PIVOT_THROTTLE_LEVER", loc=(0, 0, 0.002), parent=qe, col=col)
    make_box("Throttle_Arm", (0.010 * s, 0.012 * s, 0.068 * s), loc=(0, 0, 0.034 * s),
             mat=mats["brushed"], col=col, parent=lever, bevel=0.001)
    make_cyl("Throttle_Grip_Core", 0.012 * s, 0.056 * s, verts=24, loc=(0, 0, 0.069 * s), rot=(0, math.radians(90), 0),
             mat=mats["rubber_grip"], col=col, parent=lever, bevel=0.002)
    for sx in (-1, 1):
        make_cyl(f"Throttle_Cap_{'L' if sx < 0 else 'R'}", 0.0128 * s, 0.007 * s, verts=24, loc=(sx * 0.027 * s, 0, 0.069 * s),
                 rot=(0, math.radians(90), 0), mat=mats["chrome"], col=col, parent=lever, bevel=0.0012)
    make_cyl("Throttle_Cyan_Stripe", 0.0125 * s, 0.007 * s, verts=24, loc=(0, 0, 0.069 * s), rot=(0, math.radians(90), 0),
             mat=mats["cyan_cove"], col=col, parent=lever, bevel=0.0)

    # Far-left dark wedge panel with segmented thrust LED bar, STOP/BOOST keys and indicator lamps
    g = WINGS[0].at(128, 565, turn=-12)
    ge = g.empty("Station_Thrust_Panel", col, root)
    wing_plate("Thrust_Panel_Body", g, ((29, 565), (204, 513), (239, 522), (161, 616), (87, 624)),
               11, 0.018, "gunmetal", mats, col, ge)
    dial = g.at(106, 574)
    de = dial.empty("Thrust_LED_Housing", col, root)
    make_rounded_plate("Thrust_LED_Frame", dial.w(38), dial.h(39), 0.005, corner_r=dial.w(4),
                       loc=(0, -0.001, 0), mat=mats["recess"], col=col, parent=de, bevel_w=0.0008)
    for i in range(7):
        make_box(f"THROTTLE_LED_{i}", (dial.w(25), 0.002, dial.h(3.2)),
                 loc=(0, -0.0016, dial.h((i - 3) * 4.7)), mat=mats["cyan_cove"], col=col, parent=de, bevel=0.0003)
    gs = g.empty("Station_Thrust_Controls", col, root, surface=True)
    build_rocker(col, gs, mats, "PIVOT_ROCKER_STOP", g.local_surf(143, 563), "red_led", s=0.47)
    build_rocker(col, gs, mats, "PIVOT_ROCKER_BOOST", g.local_surf(172, 556), "amber_led", s=0.47)
    for i, (x, y) in enumerate(((156, 545), (171, 541))):
        make_box(f"Thrust_Indicator_{i}", (g.w(11), 0.003, g.h(3.5)), loc=g.local_face(x, y, 0.001),
                 mat=mats["amber_led"], col=col, parent=ge, bevel=0.0003)
    make_cyl("Thrust_Screw_0", g.w(3), 0.003, verts=16, loc=g.local_surf(55, 566, 0.001),
             mat=mats["brushed"], col=col, parent=gs)

    # Vertical thumb-wheel slot (cruise speed trim)
    tw = WINGS[0].at(355, 549, turn=14)
    te = tw.empty("Thumbwheel_Frame", col, root)
    make_rounded_plate("Thumbwheel_Bezel", tw.w(17), tw.h(28), 0.012, corner_r=tw.w(4), mat=mats["gunmetal_dark"],
                       col=col, parent=te, bevel_w=0.001)
    ts = tw.empty("PIVOT_WHEEL_SPEED", col, root, surface=True)
    make_cyl("Thumbwheel_Wheel", tw.h(13), tw.w(9), verts=24, loc=(0, 0, 0.001), rot=(0, math.radians(90), 0),
             mat=mats["brushed"], col=col, parent=ts, bevel=0.0006)


# ---------------------------------------------------------------------------
# 6. Right wing: brass chronometer, ALICE CRT, toggle row, rocker bank
# ---------------------------------------------------------------------------
def build_right_wing(col, root, mats):
    c = Panel(1134, 493, 0.897, tilt=32, roll=-5, yaw=-6)
    ce = c.empty("Station_Brass_Chronometer", col, root)
    R = c.w(30)
    make_cyl("Chrono_Housing", R * 1.18, 0.075, verts=64, loc=(0, 0.0375, 0), rot=(math.radians(90), 0, 0), mat=mats["recess"], col=col, parent=ce)
    make_torus("Chrono_Brass_Bezel", R * 1.0, R * 0.13, loc=(0, -0.002, 0), rot=(math.radians(90), 0, 0), mat=mats["brass"], col=col, parent=ce, segs=56)
    make_cyl("Chrono_Crown_Stem", R * 0.09, R * 0.22, verts=12, loc=(0, -0.001, R * 1.16), mat=mats["brass"], col=col, parent=ce)
    make_torus("Chrono_Crown_Ring", R * 0.16, R * 0.04, loc=(0, -0.001, R * 1.36), rot=(math.radians(90), 0, 0), mat=mats["brass"], col=col, parent=ce, segs=24, minor_segs=8)
    make_cyl("Chrono_Crown_Knob", R * 0.14, R * 0.10, verts=16, loc=(0, -0.001, R * 1.27), mat=mats["brass"], col=col, parent=ce)
    make_uv_screen_quad("SCREEN_CHRONO", R * 1.73, R * 1.73, loc=(0, -0.003, 0), mat=mats["screen_dark"], col=col, parent=ce, circle=True)

    # Toggle row under the CRT (LAMP / SCANNER / ORBITS / GRID) with amber status lamps
    t = WINGS[1].at(1253, 558, turn=10)
    tf = t.empty("Right_Toggle_Plate", col, root)
    wing_plate("Right_Toggle_Plate_Body", t, ((1172, 525), (1330, 569), (1316, 594), (1160, 548)),
               6, 0.018, "gunmetal", mats, col, tf)
    ts = t.empty("Right_Toggle_Controls", col, root, surface=True)
    for name, x, y in (("LAMP", 1216, 549), ("SCANNER", 1239, 555), ("ORBITS", 1262, 562), ("GRID", 1285, 569)):
        build_toggle(col, ts, mats, "PIVOT_SW_" + name, "LED_SW_" + name, t.local_surf(x, y), s=0.68)
    for i, (x, y) in enumerate(((1194, 541), (1309, 575))):
        make_cyl(f"Right_LampSocket_{i}", t.w(7.5), 0.003, verts=28, loc=t.local_surf(x, y, 0.001),
                 mat=mats["brass"], col=col, parent=ts)
        make_sphere(f"Right_Indicator_{i}", t.w(5.5), segs=20, rings=12, loc=t.local_face(x, y, 0.002),
                    mat=mats["amber_led"], col=col, parent=tf)

    b = WINGS[1].at(1438, 570, turn=15)
    bf = b.empty("Station_Rocker_Bank", col, root)
    wing_plate("Rocker_Bank_Plate", b, ((1381, 510), (1573, 562), (1515, 647), (1323, 594)),
               11, 0.018, "gunmetal", mats, col, bf)
    bs = b.empty("Rocker_Bank_Controls", col, root, surface=True)
    layout = [
        ("PIVOT_ROCKER_SKY", 1396, 548, "amber_led", True),
        ("PIVOT_ROCKER_SNAP", 1429, 556, "cyan_cove", False),
        ("PIVOT_ROCKER_SCALE", 1463, 564, "green_led", False),
        ("PIVOT_ROCKER_MILKYWAY", 1498, 573, "cyan_cove", False),
        ("PIVOT_ROCKER_ORBIT", 1367, 582, "amber_led", False),
        ("PIVOT_ROCKER_FREEFLY", 1400, 590, "cyan_cove", False),
        ("PIVOT_ROCKER_LAND", 1434, 599, "green_led", False),
        ("PIVOT_ROCKER_MAGFIELD", 1469, 608, "amber_led", False),
    ]
    for name, x, y, led, master in layout:
        build_rocker(col, bs, mats, name, b.local_surf(x, y), led, master=master, s=0.59)
    make_cyl("Rocker_Bank_Screw", b.w(3.2), 0.003, verts=16, loc=b.local_surf(1545, 565, 0.001),
             mat=mats["brushed"], col=col, parent=bs)


# ---------------------------------------------------------------------------
# 7. Props: folded Cosmic Gazette & astronaut rabbit figurine
# ---------------------------------------------------------------------------
def build_gazette(col, root, mats):
    g = Panel(365, 442, 0.938, tilt=54, roll=-4)
    e = g.empty("PROP_GAZETTE", col, root)
    # Move paper and print together, just clear of the raised mini-display brow.
    e.location += g.N * 0.005
    corners = ((302, 411), (463, 397), (446, 467), (258, 484))
    fitted_plate("Gazette_Paper_Stack", g, corners, 2, 0.006, "newsprint", mats, col, e)
    pages = [g.local_face(x, y, 0.0004) for x, y in inset_outline(corners, 1)]
    make_uv_screen_quad("SCREEN_GAZETTE", 1, 1, face_points=list(reversed(pages)),
                        mat=mats["newsprint"], col=col, parent=e)


def build_rabbit(col, root, mats):
    px, py = 1196, 463
    d = d_wall(px) + 0.037
    base_pt = bp(px, py, d)
    yaw = math.atan2(-base_pt.x, base_pt.y)
    height = 88 * mpp(d)
    scale = height / 0.185
    base = create_empty("PROP_RABBIT_FIGURINE", loc=base_pt, rot=(0, 0, yaw), parent=root, col=col, scale=scale)
    make_cyl("Rabbit_BasePad", 0.029, 0.010, verts=36, loc=(0, 0.005, -0.001), mat=mats["recess"], col=col, parent=base)
    make_box("Rabbit_Shelf_Bracket", (0.043, 0.078, 0.011), loc=(0, 0.032, -0.009),
             mat=mats["gunmetal"], col=col, parent=base, bevel=0.003)
    for sx in (-1, 1):
        make_sphere(f"Rabbit_Boot_{sx}", 0.012, segs=16, rings=12, loc=(sx * 0.012, -0.003, 0.011), scale=(1.0, 1.32, 0.72), mat=mats["white_soft"], col=col, parent=base)
        make_cyl(f"Rabbit_Leg_{sx}", 0.0088, 0.020, verts=16, loc=(sx * 0.011, 0.0, 0.022), mat=mats["white"], col=col, parent=base)
    make_sphere("Rabbit_Torso", 0.024, segs=22, rings=16, loc=(0, 0, 0.046), scale=(1.02, 0.92, 1.08), mat=mats["white"], col=col, parent=base)
    make_rounded_plate("Rabbit_Backpack", 0.034, 0.038, 0.016, corner_r=0.007, loc=(0, 0.016, 0.048), mat=mats["white_soft"], col=col, parent=base, bevel_w=0.002)
    make_box("Rabbit_ChestPack", (0.024, 0.008, 0.018), loc=(0, -0.021, 0.048), mat=mats["gunmetal_mid"], col=col, parent=base)
    make_box("Rabbit_ChestBtn_L", (0.006, 0.0025, 0.0055), loc=(-0.0055, -0.0255, 0.050), mat=mats["cyan_cove"], col=col, parent=base, bevel=0.0)
    make_box("Rabbit_ChestBtn_R", (0.006, 0.0025, 0.0055), loc=(0.0055, -0.0255, 0.050), mat=mats["amber_led"], col=col, parent=base, bevel=0.0)
    for sx in (-1, 1):
        make_cyl(f"Rabbit_Arm_{sx}", 0.0078, 0.026, verts=14, loc=(sx * 0.028, -0.003, 0.048), rot=(math.radians(15), math.radians(sx * -28), 0), mat=mats["white"], col=col, parent=base)
        make_sphere(f"Rabbit_Glove_{sx}", 0.0082, segs=14, rings=10, loc=(sx * 0.034, -0.006, 0.037), mat=mats["white_soft"], col=col, parent=base)
    make_cyl("Rabbit_NeckRing", 0.020, 0.007, verts=24, loc=(0, 0, 0.070), mat=mats["brushed"], col=col, parent=base)
    head = create_empty("PIVOT_RABBIT_HEAD", loc=(0, 0, 0.074), parent=base, col=col)
    make_sphere("Rabbit_Helmet", 0.034, segs=28, rings=18, loc=(0, 0.003, 0.031), scale=(1.04, 0.96, 0.98), mat=mats["white"], col=col, parent=head)
    make_torus("Rabbit_Visor_Collar", 0.024, 0.004, loc=(0, -0.022, 0.030), rot=(math.radians(90), 0, 0), mat=mats["brushed"], col=col, parent=head, segs=32, minor_segs=10)
    make_sphere("Rabbit_Helmet_InnerShadow", 0.024, segs=22, rings=14, loc=(0, -0.014, 0.030), scale=(1.02, 0.65, 0.90), mat=mats["recess"], col=col, parent=head)
    make_sphere("Rabbit_InnerFace", 0.021, segs=22, rings=14, loc=(0, -0.021, 0.029), scale=(1.02, 0.56, 0.86), mat=mats["white"], col=col, parent=head)
    for sx in (-1, 1):
        make_sphere(f"Rabbit_Eye_{sx}", 0.0035, segs=12, rings=10, loc=(sx * 0.0075, -0.0335, 0.0315), mat=mats["visor"], col=col, parent=head)
    make_sphere("Rabbit_Nose", 0.0024, segs=10, rings=8, loc=(0, -0.0345, 0.026), mat=mats["pink"], col=col, parent=head)
    for sx in (-1, 1):
        make_sphere(f"Rabbit_Ear_{sx}", 0.0095, segs=18, rings=14, loc=(sx * 0.014, 0.003, 0.077), scale=(0.80, 0.54, 2.95),
                    rot=(math.radians(-6), math.radians(sx * 9), 0), mat=mats["white"], col=col, parent=head)
        make_sphere(f"Rabbit_EarInner_{sx}", 0.0058, segs=14, rings=10, loc=(sx * 0.014, -0.002, 0.076), scale=(0.66, 0.34, 2.40),
                    rot=(math.radians(-6), math.radians(sx * 9), 0), mat=mats["pink"], col=col, parent=head)


# ---------------------------------------------------------------------------
# Post-processing: apply modifiers, tessellate, bake AO, merge static meshes
# ---------------------------------------------------------------------------
KEEP_PREFIX = ("PIVOT_", "SCREEN_", "LED_", "THROTTLE_LED_", "PROP_", "Station_", "HOLO_", "Overhead_LED_")


def is_kept(obj) -> bool:
    o = obj
    while o is not None:
        if o.name.startswith(KEEP_PREFIX):
            return True
        o = o.parent
    return False


def apply_all_modifiers(col):
    dg = bpy.context.evaluated_depsgraph_get()
    for obj in list(col.objects):
        if obj.type != "MESH" or not obj.modifiers:
            continue
        ev = obj.evaluated_get(dg)
        new_mesh = bpy.data.meshes.new_from_object(ev)
        old = obj.data
        obj.modifiers.clear()
        obj.data = new_mesh
        if old.users == 0:
            bpy.data.meshes.remove(old)
        set_smooth(obj)


def tessellate_ngons(col):
    for obj in col.objects:
        if obj.type != "MESH":
            continue
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        big = [f for f in bm.faces if len(f.verts) > 4]
        if big:
            bmesh.ops.poke(bm, faces=big)
        bm.to_mesh(obj.data)
        bm.free()


def bake_ao(col, distance=0.11, samples=96, lift=0.08):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    if scene.world is None:
        scene.world = bpy.data.worlds.new("BakeWorld")
    scene.world.light_settings.distance = distance
    meshes = [o for o in col.objects if o.type == "MESH"]
    for o in meshes:
        me = o.data
        attr = me.color_attributes.get("AO") or me.color_attributes.new("AO", "FLOAT_COLOR", "POINT")
        try:
            me.color_attributes.active_color = attr
        except Exception:
            pass
        try:
            me.color_attributes.render_color_index = me.color_attributes.find("AO")
        except Exception:
            pass
    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    scene.render.bake.target = "VERTEX_COLORS"
    bpy.ops.object.bake(type="AO", target="VERTEX_COLORS", use_clear=True)
    # Lift the AO cleanly (clamped to [lift, 1.0]) so open surfaces stay pure and crevices darken crisply.
    for o in meshes:
        attr = o.data.color_attributes.get("AO")
        if attr is None:
            continue
        luminous = {i for i, mat in enumerate(o.data.materials) if mat and mat.get("is_emissive", False)}
        unlit = {v for f in o.data.polygons if f.material_index in luminous for v in f.vertices}
        is_screen = o.name.startswith("SCREEN_")
        n = len(attr.data)
        vals = [0.0] * (n * 4)
        attr.data.foreach_get("color", vals)
        for i in range(n):
            a = max(0.0, min(1.0, vals[i * 4]))
            v = 1.0 if (i in unlit or is_screen) else max(lift, min(1.0, lift + (1.0 - lift) * (a ** 0.95)))
            vals[i * 4] = vals[i * 4 + 1] = vals[i * 4 + 2] = v
            vals[i * 4 + 3] = 1.0
        attr.data.foreach_set("color", vals)
    bpy.ops.object.select_all(action="DESELECT")


def ensure_ao_attr(col):
    """Without baking, add a neutral (white) AO attribute so the export layout stays identical."""
    for o in col.objects:
        if o.type != "MESH":
            continue
        me = o.data
        attr = me.color_attributes.get("AO") or me.color_attributes.new("AO", "FLOAT_COLOR", "POINT")
        vals = [1.0] * (len(attr.data) * 4)
        attr.data.foreach_set("color", vals)
        try:
            me.color_attributes.active_color = attr
        except Exception:
            pass


def merge_static(col, root):
    # Phase A5.1b draw-call consolidation: split static A5 multi-material lofts by material
    # so they merge directly into the existing per-material STATIC_* groups (keeps draw calls <= 442!)
    a5_multi = [
        o for o in list(col.objects)
        if o.type == "MESH" and not is_kept(o) and o.name.startswith("A5_") and len(o.data.materials) > 1
    ]
    for o in a5_multi:
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        with bpy.context.temp_override(active_object=o, selected_editable_objects=[o], selected_objects=[o]):
            bpy.ops.mesh.separate(type="MATERIAL")
    bpy.ops.object.select_all(action="DESELECT")

    # Strip unused material slots on separated single-material pieces so they group cleanly
    for o in list(col.objects):
        if o.type != "MESH" or is_kept(o) or len(o.data.materials) <= 1 or not o.name.startswith("A5_"):
            continue
        used = {p.material_index for p in o.data.polygons}
        if len(used) == 1:
            mat = o.data.materials[next(iter(used))]
            o.data.materials.clear()
            o.data.materials.append(mat)
            for p in o.data.polygons:
                p.material_index = 0

    groups = {}
    for o in list(col.objects):
        if o.type != "MESH" or is_kept(o) or len(o.data.materials) > 1:
            continue
        mat = o.data.materials[0] if o.data.materials else None
        groups.setdefault(mat.name if mat else "_none", []).append(o)
    merged = 0
    for mname, objs in groups.items():
        if len(objs) < 2:
            continue
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        with bpy.context.temp_override(active_object=objs[0], selected_editable_objects=objs, selected_objects=objs):
            bpy.ops.object.join()
        j = bpy.context.view_layer.objects.active
        mw = j.matrix_world.copy()
        j.parent = root
        j.matrix_world = mw
        j.name = f"STATIC_{mname}"
        merged += len(objs)
    bpy.ops.object.select_all(action="DESELECT")
    print(f"[ALICE Cockpit] merged {merged} static meshes into {len(groups)} material groups")


# ---------------------------------------------------------------------------
# Materials, camera, preview
# ---------------------------------------------------------------------------
def build_materials():
    return _attach_variant_aliases({
        # Satin slightly off-white porcelain ceramic & matte-satin composites
        "white": create_pbr_mat("Mat_SatinWhite", (0.57, 0.556, 0.526), metallic=0.01, roughness=0.41, coat=0.18, coat_rough=0.22),
        "white_panel": create_pbr_mat("Mat_WhitePanel", (0.38, 0.392, 0.408), metallic=0.03, roughness=0.50, coat=0.08, coat_rough=0.30),
        "white_soft": create_pbr_mat("Mat_WhiteSoft", (0.50, 0.505, 0.515), metallic=0.0, roughness=0.54, coat=0.05, coat_rough=0.36),
        # Dark anodized aluminum & slate-titanium canopy liner
        "liner": create_pbr_mat("Mat_CanopyLiner", (0.092, 0.140, 0.188), metallic=0.64, roughness=0.36),
        "gunmetal": create_pbr_mat("Mat_Gunmetal", (0.026, 0.031, 0.040), metallic=0.78, roughness=0.36, coat=0.06, coat_rough=0.26),
        "gunmetal_wall": create_pbr_mat("Mat_GunmetalWall", (0.017, 0.021, 0.028), metallic=0.68, roughness=0.44, coat=0.04, coat_rough=0.30),
        "gunmetal_mid": create_pbr_mat("Mat_GunmetalMid", (0.064, 0.072, 0.084), metallic=0.78, roughness=0.30, coat=0.08, coat_rough=0.20),
        "gunmetal_dark": create_pbr_mat("Mat_AnodizedChannel", (0.014, 0.019, 0.028), metallic=0.80, roughness=0.36),
        "anodized_bezel": create_pbr_mat("Mat_AnodizedBezel", (0.038, 0.044, 0.054), metallic=0.82, roughness=0.31, coat=0.06, coat_rough=0.22),
        # Matte technical plastics & dark rubberized controls
        "tech_plastic": create_pbr_mat("Mat_TechPlastic", (0.018, 0.021, 0.026), metallic=0.04, roughness=0.62, coat=0.04, coat_rough=0.35),
        "rubber_grip": create_pbr_mat("Mat_RubberGrip", (0.011, 0.013, 0.016), metallic=0.0, roughness=0.84),
        "rubber": create_pbr_mat("Mat_MatteRubber", (0.008, 0.010, 0.013), metallic=0.0, roughness=0.90),
        "recess": create_pbr_mat("Mat_Recess", (0.006, 0.008, 0.011), metallic=0.06, roughness=0.80),
        "seam": create_pbr_mat("Mat_Seam", (0.008, 0.010, 0.014), metallic=0.04, roughness=0.85),
        "floor": create_pbr_mat("Mat_Floor", (0.026, 0.030, 0.036), metallic=0.0, roughness=0.90),
        "foot": create_pbr_mat("Mat_Footwell", (0.020, 0.024, 0.030), metallic=0.0, roughness=0.90),
        # Phase A5.2d Design-Study Variant Materials (consolidated to keep Draw Calls <= 442!)
        "seat_upholstery": (
            create_pbr_mat("Mat_SeatUpholstery", (0.075, 0.088, 0.108), metallic=0.0, roughness=0.82)
            if VARIANT == "v1" else
            create_pbr_mat("Mat_SeatUpholstery", (0.160, 0.132, 0.108), metallic=0.0, roughness=0.88)
            if VARIANT == "v2" else
            create_pbr_mat("Mat_SeatUpholstery", (0.230, 0.112, 0.056), metallic=0.02, roughness=0.58, coat=0.10, coat_rough=0.32)
        ),
        "cabin_cove": (
            create_pbr_mat("Mat_CabinCove", (0.28, 0.78, 0.96), roughness=0.20, emission=(0.40, 0.85, 1.00), emission_strength=2.55)
            if VARIANT == "v1" else
            create_pbr_mat("Mat_CabinCove", (1.0, 0.82, 0.56), roughness=0.20, emission=(1.0, 0.80, 0.48), emission_strength=2.65)
            if VARIANT == "v2" else
            create_pbr_mat("Mat_CabinCove", (1.0, 0.68, 0.30), roughness=0.20, emission=(1.0, 0.64, 0.24), emission_strength=2.70)
        ),
        # Brushed & polished metallic accents
        "brushed": create_pbr_mat("Mat_BrushedAluminium", (0.63, 0.66, 0.70), metallic=0.92, roughness=0.34),
        "chrome": create_pbr_mat("Mat_Chrome", (0.85, 0.88, 0.91), metallic=0.98, roughness=0.16),
        "gold": create_pbr_mat("Mat_ChampagneGold", (0.80, 0.61, 0.34), metallic=0.96, roughness=0.26, coat=0.14, coat_rough=0.18),
        "brass": create_pbr_mat("Mat_Brass", (0.69, 0.48, 0.20), metallic=0.94, roughness=0.26),
        # Optical pit, light guides & status LEDs
        "holo_pit": create_pbr_mat("Mat_HoloPit", (0.001, 0.004, 0.010), metallic=0.25, roughness=0.10,
                                   emission=(0.003, 0.020, 0.045), emission_strength=0.12),
        "cyan_cove": create_pbr_mat("Mat_CyanCove", (0.035, 0.215, 0.35), roughness=0.26, emission=(0.075, 0.56, 0.89), emission_strength=0.88),
        "holo_ring": create_pbr_mat("Mat_HoloRing", (0.035, 0.25, 0.38), roughness=0.20, emission=(0.09, 0.69, 0.98), emission_strength=1.05),
        "warm_led": create_pbr_mat("Mat_WarmLED", (1.0, 0.92, 0.78), roughness=0.20, emission=(1.0, 0.88, 0.70), emission_strength=2.8),
        "dim_led": create_pbr_mat("Mat_DimLED", (0.20, 0.22, 0.25), metallic=0.35, roughness=0.34),
        "amber_led": create_pbr_mat("Mat_AmberLED", (1.0, 0.64, 0.16), roughness=0.20, emission=(1.0, 0.52, 0.08), emission_strength=3.0),
        "amber_rocker": create_pbr_mat("Mat_AmberRocker", (0.92, 0.44, 0.09), metallic=0.06, roughness=0.26, emission=(0.95, 0.42, 0.07), emission_strength=1.85),
        "green_led": create_pbr_mat("Mat_GreenLED", (0.26, 0.94, 0.52), roughness=0.20, emission=(0.18, 0.88, 0.44), emission_strength=2.7),
        "red_led": create_pbr_mat("Mat_RedLED", (0.98, 0.22, 0.24), roughness=0.20, emission=(0.95, 0.18, 0.20), emission_strength=2.7),
        # Instrument glass, matte newsprint & figurine accents
        "screen_dark": create_pbr_mat("Mat_ScreenDark", (0.015, 0.042, 0.075), roughness=0.10, coat=0.65, coat_rough=0.08, emission=(0.035, 0.14, 0.23), emission_strength=0.95),
        "screen_green": create_pbr_mat("Mat_ScreenGreen", (0.012, 0.075, 0.035), roughness=0.10, coat=0.65, coat_rough=0.08, emission=(0.05, 0.36, 0.16), emission_strength=1.1),
        "newsprint": create_pbr_mat("Mat_Newsprint", (0.76, 0.725, 0.635), metallic=0.0, roughness=0.92),
        "visor": create_pbr_mat("Mat_VisorGlass", (0.012, 0.016, 0.024), metallic=0.15, roughness=0.04, coat=1.0, coat_rough=0.03),
        "pink": create_pbr_mat("Mat_PinkNose", (0.84, 0.60, 0.64), roughness=0.48),
    })


def _attach_variant_aliases(mats):
    # Reuse existing consolidated materials for interior_trim & armrest_pad -> keeps ALL variants <= 442 Draw Calls!
    mats["interior_trim"] = mats["brushed"] if VARIANT == "v1" else mats["brass"]
    mats["armrest_pad"] = mats["rubber_grip"] if VARIANT == "v1" else mats["seat_upholstery"]
    return mats


def setup_camera(scene):
    cam = bpy.data.cameras.new("PilotCam")
    cam.sensor_fit = "VERTICAL"
    cam.lens_unit = "FOV"
    cam.angle = VFOV
    cam.clip_start = 0.02
    cam.clip_end = 60.0
    if os.path.exists(REF_IMG):
        img = bpy.data.images.load(REF_IMG, check_existing=True)
        cam.show_background_images = True
        bg = cam.background_images.new()
        bg.image = img
        bg.alpha = 0.5
        bg.display_depth = "FRONT"
        bg.frame_method = "FIT"
    obj = bpy.data.objects.new("PilotCam", cam)
    scene.collection.objects.link(obj)
    obj.location = (0, 0, 0)
    obj.rotation_euler = (math.radians(90.0), 0, 0)
    scene.camera = obj
    scene.render.resolution_x = W
    scene.render.resolution_y = H
    return obj


def setup_preview_lighting(scene):
    world = scene.world or bpy.data.worlds.new("SpaceWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.040, 0.046, 0.058, 1.0)
        bg.inputs["Strength"].default_value = 1.0

    def add_light(name, ltype, loc, energy, color, size=1.0, rot=(0, 0, 0)):
        ld = bpy.data.lights.new(name, type=ltype)
        ld.energy = energy
        ld.color = color
        if ltype == "AREA":
            ld.size = size
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = loc
        lo.rotation_euler = rot

    add_light("Key", "AREA", (0.0, 0.35, 0.65), 38, (1.0, 0.99, 0.98), size=1.6, rot=(math.radians(25), 0, 0))
    add_light("FillL", "AREA", (-0.9, 0.2, 0.3), 13, (0.92, 0.95, 1.0), size=1.2, rot=(math.radians(70), 0, math.radians(-55)))
    add_light("FillR", "AREA", (0.9, 0.2, 0.3), 13, (0.92, 0.95, 1.0), size=1.2, rot=(math.radians(70), 0, math.radians(55)))
    add_light("HoloGlow", "POINT", bp(CX, 420, 0.95), 6, (0.3, 0.85, 1.0))


def apply_ao_to_preview_materials():
    """Multiply the baked AO into non-emissive materials (preview only, after export)."""
    for mat in bpy.data.materials:
        if mat.get("is_emissive", False) or not mat.use_nodes:
            continue
        nt = mat.node_tree
        bsdf = nt.nodes.get("Principled BSDF")
        if bsdf is None:
            continue
        ca = nt.nodes.new("ShaderNodeVertexColor")
        ca.layer_name = "AO"
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        base = tuple(bsdf.inputs["Base Color"].default_value)
        mix.inputs[6].default_value = base
        nt.links.new(ca.outputs["Color"], mix.inputs[7])
        nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])


def render_preview(scene, out_png):
    scene.render.engine = "BLENDER_EEVEE"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Base Contrast" if "AgX - Base Contrast" in [
        i.identifier for i in scene.view_settings.bl_rna.properties["look"].enum_items] else "None"
    scene.render.film_transparent = False
    scene.render.filepath = out_png
    os.makedirs(os.path.dirname(os.path.abspath(out_png)), exist_ok=True)
    bpy.ops.render.render(write_still=True)
    print(f"[ALICE Cockpit] Preview render -> {out_png}")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def build_all():
    clear_scene()
    scene = bpy.context.scene
    col = bpy.data.collections.new("ALICE_Cockpit_A3")
    scene.collection.children.link(col)
    root = create_empty("ALICE_Cockpit_GLB_Root", col=col)
    mats = build_materials()

    build_canopy(col, root, mats)
    build_dashboard(col, root, mats)
    for instrument in INSTRUMENTS:
        build_hood(col, root, mats, *instrument)
    build_center(col, root, mats)
    build_left_wing(col, root, mats)
    build_right_wing(col, root, mats)
    build_gazette(col, root, mats)
    build_rabbit(col, root, mats)

    cam = setup_camera(scene)
    setup_preview_lighting(scene)

    apply_all_modifiers(col)
    tessellate_ngons(col)
    if DO_BAKE:
        bake_ao(col)
    else:
        ensure_ao_attr(col)
    merge_static(col, root)

    os.makedirs(os.path.dirname(os.path.abspath(OUT_GLB)), exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_vertex_color="NAME",
        export_vertex_color_name="AO",
        export_cameras=False,
        export_lights=False,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )
    print(f"[ALICE Cockpit] Exported GLB -> {OUT_GLB} ({os.path.getsize(OUT_GLB) / 1024:.1f} KB)")

    if DO_BAKE:
        apply_ao_to_preview_materials()
    if BLEND_OUT:
        os.makedirs(os.path.dirname(os.path.abspath(BLEND_OUT)), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
        print(f"[ALICE Cockpit] Saved blend -> {BLEND_OUT}")
    if OUT_PREVIEW:
        render_preview(scene, OUT_PREVIEW)


if __name__ == "__main__":
    build_all()
