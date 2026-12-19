"""
Blender 5.0 procedural modeling script for the "ALICE" White Rabbit intro spaceship (v2 refined).
Built in native Blender Z-Up coordinates:
  -Y = Nose Forward (-1.92)   -> exports with export_yup=True to Three.js +Z Forward!
  +Y = Thruster Aft (+1.50)   -> exports with export_yup=True to Three.js -Z Aft!
  +Z = Dorsal / Up            -> exports with export_yup=True to Three.js +Y Up!
  +X = Port (viewer side)     -> exports with export_yup=True to Three.js +X Port!

Faithfully modeled after public/assets/images/rabbit_spaceship.webp:
- Sleek subdivided ceramic-white teardrop hull with razor-sharp thermal black nosecap
- Smooth contoured black belly keel & side trim (zero stair-stepping!)
- Crisp shrinkwrapped "ALICE" lettering on both port and starboard flanks
- Swept delta wings with dark leading edges + curved upturned winglets
- Twin canted V-tail stabilizers with dark trailing-edge accents
- Glossy dark canopy collar + crystal-clear tinted glass bubble with full ear headroom
- White Rabbit Astronaut with smooth continuous arms gripping joysticks, glossy black visor
  with bezel, adorable sculpted white/pink ears, pilot seat, and glowing console buttons
- Ribbed metallic-blue ion thruster nozzle + 28 recessed glowing cyan plasma collar vents

Usage:
  "C:/Program Files/Blender Foundation/Blender 5.0/blender.exe" --background --python scripts/build_alice_ship.py
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector, Euler, Matrix

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, ".."))
OUT_GLB = os.path.join(REPO_ROOT, "public", "assets", "models", "alice_spaceship.glb")
OUT_BLEND = os.path.join(SCRIPT_DIR, "alice_spaceship.blend")
PREVIEW_DIR = os.path.join(
    os.path.expanduser("~"),
    ".gemini", "antigravity", "brain", "ead6f2fd-2179-41f5-a5ef-5769a564b7f3", "scratch", "alice_previews"
)
os.makedirs(PREVIEW_DIR, exist_ok=True)
os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)


# ---------------------------------------------------------------------------
# Coordinate Convention Helpers
# ---------------------------------------------------------------------------
# We express ship coordinates logically as (x_port, z_up, fwd) where:
#   fwd > 0 is toward the NOSE (+1.92), fwd < 0 is toward the THRUSTER (-1.50)
#   z_up > 0 is UP (dorsal)
#   x_port > 0 is PORT (left side when looking forward — viewer side in intro flyby)
# And map to native Blender Z-Up via: blender_pos = (x_port, -fwd, z_up)
# So when glTF exports with export_yup=True: (bx, by, bz) -> (bx, bz, -by) = (x_port, z_up, +fwd)!
def ship_pt(x_port, z_up, fwd):
    return Vector((x_port, -fwd, z_up))


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_material(
    name,
    color=(0.9, 0.9, 0.9, 1.0),
    metallic=0.0,
    roughness=0.35,
    emission=None,
    emission_strength=0.0,
    alpha=1.0,
    coat=0.0,
    coat_roughness=0.05,
):
    mat = bpy.data.materials.new(name=name)
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if "Coat Roughness" in bsdf.inputs:
        bsdf.inputs["Coat Roughness"].default_value = coat_roughness
    if emission is not None and emission_strength > 0.0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = emission
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
    return mat


def set_smooth(obj):
    if obj.type != "MESH":
        return
    mesh = obj.data
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()


def add_subsurf(obj, levels=2, render_levels=2):
    mod = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    mod.levels = levels
    mod.render_levels = render_levels
    return mod


def assign_mat(obj, mat):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)


def link_obj(obj, parent=None):
    bpy.context.scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Fuselage Surface Formula (in ship coords: fwd in [-1.50, +1.92])
# ---------------------------------------------------------------------------
def fuselage_section_params(fwd):
    """Return (rx, rz_top, rz_bot, z_center) at longitudinal station fwd."""
    t = max(0.0, min(1.0, (fwd + 1.50) / 3.42))
    if t < 0.42:
        u = t / 0.42
        s = math.sin(u * math.pi * 0.5) ** 0.72
        rx = 0.45 + (0.75 - 0.45) * s
        rz_top = 0.45 + (0.64 - 0.45) * s
        rz_bot = 0.45 + (0.58 - 0.45) * s
        z_center = 0.02 * (1.0 - s)
    else:
        u = (t - 0.42) / 0.58
        k = max(0.0, 1.0 - (u ** 1.72)) ** 0.58
        rx = 0.75 * k
        rz_top = 0.64 * (max(0.0, 1.0 - (u ** 1.62)) ** 0.62)
        rz_bot = 0.58 * (max(0.0, 1.0 - (u ** 1.85)) ** 0.52)
        z_center = -0.20 * (u ** 1.85)
    return rx, rz_top, rz_bot, z_center


def fuselage_pt(fwd, theta, cockpit_scoop=True):
    """Evaluate Blender 3D point on fuselage skin. theta: 0=+X(port), pi/2=+Z(up), pi=-X, -pi/2=-Z(belly)."""
    rx, rz_top, rz_bot, zc = fuselage_section_params(fwd)
    c = math.cos(theta)
    s = math.sin(theta)
    rz = rz_top if s >= 0 else rz_bot
    x = rx * c
    z = zc + rz * s

    if cockpit_scoop and s > 0.12:
        # Smooth recessed cockpit well completely hidden beneath the canopy bezel ring
        cf = (fwd - 0.36) / 0.80
        cx = x / 0.49
        r2 = cf * cf + cx * cx
        if r2 < 1.0:
            w = min(1.0, ((1.0 - r2) ** 0.75) * 1.55)
            w = w * w * (3.0 - 2.0 * w)
            target_z = -0.05 + 0.06 * (1.0 - max(0.0, 1.0 - r2))
            z = z * (1.0 - w) + target_z * w

    return ship_pt(x, z, fwd)


def fuselage_normal_out(theta):
    return Vector((math.cos(theta), 0.0, math.sin(theta))).normalized()


# ---------------------------------------------------------------------------
# 1. Fuselage, Razor-Sharp Nosecap, Smooth Belly Keel, Panel Seams, "ALICE"
# ---------------------------------------------------------------------------
def build_fuselage(root, mats):
    bm = bmesh.new()
    # Station at fwd=1.56 is a clean exact ring boundary for the black thermal nosecone!
    fwd_stations = [
        -1.50, -1.46, -1.36, -1.20, -1.00, -0.78, -0.58, -0.44, -0.28, -0.12,
         0.04,  0.20,  0.36,  0.52,  0.68,  0.84,  1.00,  1.16,  1.30,  1.44,
         1.55,  1.565, 1.66,  1.75,  1.83,  1.89,  1.915
    ]
    n_seg = 56
    rings = []
    for fwd in fwd_stations:
        ring = []
        for j in range(n_seg):
            theta = (2.0 * math.pi * j) / n_seg
            ring.append(bm.verts.new(fuselage_pt(fwd, theta, cockpit_scoop=True)))
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            bm.faces.new((r0[j], r1[j], r1[jn], r0[jn]))

    nose_tip = bm.verts.new(ship_pt(0.0, -0.20, 1.93))
    for j in range(n_seg):
        jn = (j + 1) % n_seg
        bm.faces.new((rings[-1][j], nose_tip, rings[-1][jn]))

    rear_ctr = bm.verts.new(ship_pt(0.0, 0.02, -1.50))
    for j in range(n_seg):
        jn = (j + 1) % n_seg
        bm.faces.new((rings[0][jn], rear_ctr, rings[0][j]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("ALICE_Fuselage_Mesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("ALICE_Fuselage", mesh)
    link_obj(obj, root)
    obj.data.materials.append(mats["hull_white"])
    obj.data.materials.append(mats["trim_black"])

    # ONLY assign nosecone along the exact constant-fwd edge loop (fwd > 1.56) -> 100% razor-sharp!
    for poly in obj.data.polygons:
        fwd_c = -poly.center.y
        poly.material_index = 1 if fwd_c > 1.56 else 0

    set_smooth(obj)
    add_subsurf(obj, 2, 2)

    # --- Smooth sculpted Matte-Black Belly Keel Strip (separate clean shell, zero stair-stepping!) ---
    bm_k = bmesh.new()
    keel_fwds = [-1.42, -1.24, -1.00, -0.72, -0.44, -0.16, 0.14, 0.44, 0.74, 1.04, 1.32, 1.56]
    n_k = 20
    k_rings = []
    for fwd in keel_fwds:
        # Angular half-width around belly (-pi/2): wider under mid-fuselage, sleek taper into nose & aft
        t = (fwd + 1.42) / 2.98
        half_ang = math.radians(32.0 + 18.0 * math.sin(t * math.pi))
        ring = []
        for j in range(n_k + 1):
            th = -math.pi * 0.5 - half_ang + (2.0 * half_ang) * (j / n_k)
            p = fuselage_pt(fwd, th, cockpit_scoop=False)
            out = fuselage_normal_out(th)
            # Taper offset to 0 at edges for crisp beveled seating
            edge_w = math.sin((j / n_k) * math.pi)
            ring.append(bm_k.verts.new(p + out * (0.004 + 0.008 * edge_w)))
        k_rings.append(ring)
    for i in range(len(k_rings) - 1):
        for j in range(n_k):
            bm_k.faces.new((k_rings[i][j], k_rings[i + 1][j], k_rings[i + 1][j + 1], k_rings[i][j + 1]))
    bmesh.ops.recalc_face_normals(bm_k, faces=bm_k.faces)
    m_k = bpy.data.meshes.new("ALICE_BellyKeel_Mesh")
    bm_k.to_mesh(m_k)
    bm_k.free()
    o_k = bpy.data.objects.new("ALICE_BellyKeel", m_k)
    link_obj(o_k, root)
    assign_mat(o_k, mats["trim_black"])
    set_smooth(o_k)
    add_subsurf(o_k, 1, 1)

    # --- Smooth dark cockpit floor liner inside the recessed well ---
    bm_c = bmesh.new()
    n_cu, n_cv = 18, 16
    c_grid = []
    for i in range(n_cu + 1):
        u = -1.0 + 2.0 * (i / n_cu)
        fwd = 0.36 + 0.78 * u
        dom = math.sqrt(max(0.0, 1.0 - u * u))
        row = []
        for j in range(n_cv + 1):
            v = -1.0 + 2.0 * (j / n_cv)
            x = 0.48 * dom * v
            z = 0.02 + 0.22 * (v * v) - 0.10 * max(0.0, u)
            row.append(bm_c.verts.new(ship_pt(x, z, fwd)))
        c_grid.append(row)
    for i in range(n_cu):
        for j in range(n_cv):
            bm_c.faces.new((c_grid[i][j], c_grid[i + 1][j], c_grid[i + 1][j + 1], c_grid[i][j + 1]))
    bmesh.ops.recalc_face_normals(bm_c, faces=bm_c.faces)
    m_c = bpy.data.meshes.new("Cockpit_Tub_Mesh")
    bm_c.to_mesh(m_c)
    bm_c.free()
    o_c = bpy.data.objects.new("Cockpit_Tub", m_c)
    link_obj(o_c, root)
    assign_mat(o_c, mats["cockpit_dark"])
    set_smooth(o_c)

    # --- Subtle crisp dark panel seam bands flush on hull ---
    for idx, (f_ring, th_min, th_max, w_f) in enumerate([
        (1.06, -math.pi * 0.44, math.pi * 0.14, 0.018),
        (-0.56, -math.pi * 0.42, math.pi * 0.46, 0.018),
        (-1.14, -math.pi * 0.44, math.pi * 0.46, 0.016),
    ]):
        for side in (1.0, -1.0):
            bm_s = bmesh.new()
            steps = 28
            prev = None
            for k in range(steps + 1):
                th = th_min + (th_max - th_min) * (k / steps)
                th_w = th if side > 0 else (math.pi - th)
                p_a = fuselage_pt(f_ring - w_f * 0.5, th_w, cockpit_scoop=False)
                p_b = fuselage_pt(f_ring + w_f * 0.5, th_w, cockpit_scoop=False)
                out = fuselage_normal_out(th_w)
                va = bm_s.verts.new(p_a + out * 0.005)
                vb = bm_s.verts.new(p_b + out * 0.005)
                if prev is not None:
                    bm_s.faces.new((prev[0], vb, prev[1], va) if side < 0 else (prev[0], prev[1], vb, va))
                prev = (va, vb)
            bmesh.ops.recalc_face_normals(bm_s, faces=bm_s.faces)
            m_s = bpy.data.meshes.new(f"PanelSeam_{idx}_{int(side)}")
            bm_s.to_mesh(m_s)
            bm_s.free()
            o_s = bpy.data.objects.new(f"PanelSeam_{idx}_{int(side)}", m_s)
            link_obj(o_s, root)
            assign_mat(o_s, mats["panel_seam"])
            set_smooth(o_s)

    # --- Sleek angled side black racing accent swoosh (port & starboard) ---
    for side in (1.0, -1.0):
        bm_a = bmesh.new()
        pts = [
            (-1.24,  0.05, 0.048),
            (-0.96,  0.05, 0.052),
            (-0.70,  0.04, 0.058),
            (-0.44, -0.06, 0.064),
            (-0.20, -0.22, 0.068),
            ( 0.04, -0.34, 0.070),
        ]
        prev = None
        for fp, th_c, h_th in pts:
            th1_w = (th_c - h_th) if side > 0 else (math.pi - (th_c - h_th))
            th2_w = (th_c + h_th) if side > 0 else (math.pi - (th_c + h_th))
            p1 = fuselage_pt(fp, th1_w, cockpit_scoop=False) + fuselage_normal_out(th1_w) * 0.008
            p2 = fuselage_pt(fp, th2_w, cockpit_scoop=False) + fuselage_normal_out(th2_w) * 0.008
            v1 = bm_a.verts.new(p1)
            v2 = bm_a.verts.new(p2)
            if prev is not None:
                bm_a.faces.new((prev[0], prev[1], v2, v1))
            prev = (v1, v2)
        bmesh.ops.recalc_face_normals(bm_a, faces=bm_a.faces)
        m_a = bpy.data.meshes.new(f"SideAccent_{int(side)}")
        bm_a.to_mesh(m_a)
        bm_a.free()
        o_a = bpy.data.objects.new(f"SideAccent_{int(side)}", m_a)
        link_obj(o_a, root)
        assign_mat(o_a, mats["trim_black"])
        set_smooth(o_a)
        add_subsurf(o_a, 1, 1)

    return obj


def build_alice_lettering(root, fuselage_obj, mats):
    """
    Crisp vector 'ALICE' lettering upright & reading left-to-right on BOTH flanks!
    In Blender Z-Up:
      - Port side (+X): viewer looks from +X toward -X. Left is -Y (nose), Right is +Y (tail), Up is +Z.
        A Blender text object initially lies in XY plane (+X right, +Y up, +Z normal).
        Rotating by (+90° X, 0° Y, +90° Z):
          local +X (text right) -> +Y (tail, i.e. viewer's right!)
          local +Y (text up)    -> +Z (up!)
          local +Z (normal)     -> +X (outward toward viewer!)
      - Starboard side (-X): viewer looks from -X toward +X. Left is +Y (tail), Right is -Y (nose), Up is +Z.
        Rotating by (+90° X, 0° Y, -90° Z):
          local +X (text right) -> -Y (nose, i.e. viewer's right!)
          local +Y (text up)    -> +Z (up!)
          local +Z (normal)     -> -X (outward toward viewer!)
    """
    font_path = "C:/Windows/Fonts/arialbd.ttf"
    if not os.path.exists(font_path):
        font_path = "C:/Windows/Fonts/arial.ttf"
    font_data = bpy.data.fonts.load(font_path) if os.path.exists(font_path) else None

    for side_name, side_sign, rot_z in (("L", 1.0, 90.0), ("R", -1.0, -90.0)):
        curve = bpy.data.curves.new(name=f"ALICE_Text_{side_name}", type="FONT")
        curve.body = "ALICE"
        if font_data:
            curve.font = font_data
        curve.size = 0.215
        curve.space_character = 1.06
        curve.align_x = "CENTER"
        curve.align_y = "CENTER"
        curve.resolution_u = 6
        curve.extrude = 0.002

        txt_obj = bpy.data.objects.new(f"ALICE_Decal_{side_name}", curve)
        link_obj(txt_obj)
        # Place cleanly on the smooth white flank between nose panel and wing root (fwd = +0.42, z_up = -0.05)
        txt_obj.location = ship_pt(0.76 * side_sign, -0.05, 0.42)
        txt_obj.rotation_euler = (math.radians(90.0), 0.0, math.radians(rot_z))

        bpy.ops.object.select_all(action="DESELECT")
        txt_obj.select_set(True)
        bpy.context.view_layer.objects.active = txt_obj
        bpy.ops.object.convert(target="MESH")

        # Conform tightly to fuselage surface using NEAREST_SURFACEPOINT (never stretches off the edge!)
        sw = txt_obj.modifiers.new(name="Shrinkwrap", type="SHRINKWRAP")
        sw.wrap_method = "NEAREST_SURFACEPOINT"
        sw.wrap_mode = "ABOVE_SURFACE"
        sw.target = fuselage_obj
        sw.offset = 0.007

        bpy.ops.object.modifier_apply(modifier=sw.name)
        txt_obj.parent = root
        assign_mat(txt_obj, mats["lettering_dark"])
        set_smooth(txt_obj)


# ---------------------------------------------------------------------------
# 2. Swept Delta Wings + Curved Upturned Winglets & Twin V-Tail Stabilizers
# ---------------------------------------------------------------------------
def build_airfoil_loft(name, sections, root, mat_main, mat_trim=None, dark_trailing=False):
    bm = bmesh.new()
    n_prof = 18
    prof_coords = []
    for k in range(n_prof):
        ang = (2.0 * math.pi * k) / n_prof
        u = 0.5 * math.cos(ang)  # +0.5 = leading edge (fwd), -0.5 = trailing edge (aft)
        xn = 0.5 - u
        half_t = 0.5 * math.sin(ang) * (1.0 - 0.38 * xn)
        prof_coords.append((u, half_t))

    rings = []
    for center, chord, thick, rot_mat in sections:
        ring = []
        for u, ht in prof_coords:
            # Local airfoil in Blender coords: -Y = forward (LE), +Z = thickness up
            local = Vector((0.0, -u * chord, ht * thick))
            world = center + (rot_mat @ local)
            ring.append(bm.verts.new(world))
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for k in range(n_prof):
            kn = (k + 1) % n_prof
            bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))

    root_ctr = bm.verts.new(sections[0][0])
    tip_ctr = bm.verts.new(sections[-1][0])
    for k in range(n_prof):
        kn = (k + 1) % n_prof
        bm.faces.new((rings[0][kn], root_ctr, rings[0][k]))
        bm.faces.new((rings[-1][k], tip_ctr, rings[-1][kn]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj, root)
    obj.data.materials.append(mat_main)
    if mat_trim is not None:
        obj.data.materials.append(mat_trim)
        for poly in obj.data.polygons:
            # Leading edge points toward -Y in Blender
            if poly.normal.y < -0.40:
                poly.material_index = 1
            elif dark_trailing and poly.normal.y > 0.45:
                poly.material_index = 1
            elif not dark_trailing and poly.normal.z < -0.55:
                poly.material_index = 1
            else:
                poly.material_index = 0

    set_smooth(obj)
    add_subsurf(obj, 2, 2)
    return obj


def build_wings_and_tail(root, mats):
    for side_name, s in (("L", 1.0), ("R", -1.0)):
        wing_sections = []
        # (x_port, z_up, fwd, chord, thick, bank_deg)
        wing_spec = [
            (0.42, -0.20, -0.44, 1.38, 0.16,  0.0),
            (0.75, -0.21, -0.63, 1.06, 0.13,  0.0),
            (1.12, -0.21, -0.83, 0.78, 0.10,  2.0),
            (1.48, -0.19, -1.02, 0.56, 0.08,  10.0),
            (1.64, -0.12, -1.10, 0.46, 0.072, 36.0),
            (1.74,  0.02, -1.16, 0.39, 0.064, 68.0),
            (1.80,  0.22, -1.24, 0.31, 0.056, 82.0),
            (1.84,  0.42, -1.32, 0.22, 0.044, 84.0),
            (1.85,  0.48, -1.35, 0.12, 0.026, 84.0),
        ]
        for x, z_up, fwd, chord, thick, bank_deg in wing_spec:
            # Bank around forward axis (Blender Y): positive roll tilts +X wing tip UP (+Z)
            rot = Euler((0.0, math.radians(-bank_deg * s), 0.0), "XYZ").to_matrix()
            wing_sections.append((ship_pt(x * s, z_up, fwd), chord, thick, rot))

        build_airfoil_loft(f"Wing_{side_name}", wing_sections, root, mats["hull_white"], mats["trim_black"])

        fin_sections = []
        fin_spec = [
            (0.27, 0.26, -0.95, 0.62, 0.085),
            (0.38, 0.46, -1.06, 0.48, 0.072),
            (0.50, 0.72, -1.18, 0.34, 0.056),
            (0.58, 0.94, -1.28, 0.20, 0.038),
            (0.61, 1.01, -1.31, 0.11, 0.022),
        ]
        for x, z_up, fwd, chord, thick in fin_spec:
            rot = Euler((0.0, math.radians(-62.0 * s), 0.0), "XYZ").to_matrix()
            fin_sections.append((ship_pt(x * s, z_up, fwd), chord, thick, rot))

        build_airfoil_loft(
            f"TailFin_{side_name}", fin_sections, root, mats["hull_white"], mats["trim_black"], dark_trailing=True
        )


# ---------------------------------------------------------------------------
# 3. Crystal-Clear Tinted Bubble Canopy + Thick Glossy Black Collar Frame
# ---------------------------------------------------------------------------
def build_canopy(root, mats):
    bm = bmesh.new()
    n_u = 30
    n_v = 26
    grid = []
    for i in range(n_u + 1):
        u = -1.0 + 2.0 * (i / n_u)  # -1 aft -> +1 front
        fwd = 0.42 + 0.86 * u
        dom = math.sqrt(max(0.0, 1.0 - u * u))
        # Generous dome height over the rabbit pilot's ears (zero ear clipping!)
        ear_dome = 1.0 + 0.18 * math.exp(-((u + 0.14) / 0.55) ** 2)
        half_w = 0.53 * (dom ** 0.84)
        arch_h = 0.68 * (dom ** 0.76) * ear_dome
        base_z = 0.26 - 0.16 * max(0.0, u) - 0.04 * (u * u)

        row = []
        for j in range(n_v + 1):
            phi = -math.pi * 0.5 + math.pi * (j / n_v)
            x = half_w * math.sin(phi)
            z = base_z + arch_h * math.cos(phi)
            row.append(bm.verts.new(ship_pt(x, z, fwd)))
        grid.append(row)

    for i in range(n_u):
        for j in range(n_v):
            v00, v10 = grid[i][j], grid[i + 1][j]
            v11, v01 = grid[i + 1][j + 1], grid[i][j + 1]
            if i == 0:
                bm.faces.new((v00, v11, v10))
            elif i == n_u - 1:
                bm.faces.new((v00, v01, v10))
            else:
                bm.faces.new((v00, v01, v11, v10))

    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.002)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Canopy_Glass_Mesh")
    bm.to_mesh(mesh)
    bm.free()

    canopy = bpy.data.objects.new("Canopy_Glass", mesh)
    link_obj(canopy, root)
    assign_mat(canopy, mats["canopy_glass"])
    set_smooth(canopy)
    add_subsurf(canopy, 1, 1)

    # Thick, sculpted glossy-black elliptical canopy bezel ring hugging the exact upper fuselage deck!
    bm_f = bmesh.new()
    n_ring = 72
    n_tube = 16
    frame_rings = []
    for i in range(n_ring):
        a = (2.0 * math.pi * i) / n_ring
        u = math.cos(a)
        fwd = 0.42 + 0.86 * u
        x = 0.51 * math.sin(a)
        # Evaluate the EXACT un-scooped fuselage surface height at (fwd, x) so collar sits 100% flush!
        rx, rz_top, _, zc = fuselage_section_params(fwd)
        x_clamped = max(-rx * 0.96, min(rx * 0.96, x))
        sin_th = math.sqrt(max(0.02, 1.0 - (x_clamped / max(rx, 0.05)) ** 2))
        z = zc + rz_top * sin_th - 0.015
        ctr = ship_pt(x_clamped, z, fwd)

        # Finite-difference tangent along the exact fuselage-projected curve
        a_n = a + 0.02
        u_n = math.cos(a_n)
        fwd_n = 0.42 + 0.86 * u_n
        x_n = 0.51 * math.sin(a_n)
        rx_n, rz_top_n, _, zc_n = fuselage_section_params(fwd_n)
        xc_n = max(-rx_n * 0.96, min(rx_n * 0.96, x_n))
        sin_n = math.sqrt(max(0.02, 1.0 - (xc_n / max(rx_n, 0.05)) ** 2))
        z_n = zc_n + rz_top_n * sin_n - 0.015
        tang = (ship_pt(xc_n, z_n, fwd_n) - ctr).normalized()

        up = Vector((0.0, 0.0, 1.0))
        out = tang.cross(up).normalized()
        up_o = out.cross(tang).normalized()

        # Slightly broader glossy black brow at front windshield like rabbit_spaceship.webp
        r_mult = 1.0 + 0.65 * max(0.0, u) ** 2.2
        tr = 0.044 * r_mult
        t_ring = []
        for k in range(n_tube):
            b = (2.0 * math.pi * k) / n_tube
            pt = ctr + out * (math.cos(b) * tr * 1.35) + up_o * (math.sin(b) * tr * 0.72)
            t_ring.append(bm_f.verts.new(pt))
        frame_rings.append(t_ring)

    for i in range(n_ring):
        r0 = frame_rings[i]
        r1 = frame_rings[(i + 1) % n_ring]
        for k in range(n_tube):
            kn = (k + 1) % n_tube
            bm_f.faces.new((r0[k], r1[k], r1[kn], r0[kn]))

    bmesh.ops.recalc_face_normals(bm_f, faces=bm_f.faces)
    m_f = bpy.data.meshes.new("Canopy_Frame_Mesh")
    bm_f.to_mesh(m_f)
    bm_f.free()

    frame_obj = bpy.data.objects.new("Canopy_Frame", m_f)
    link_obj(frame_obj, root)
    assign_mat(frame_obj, mats["trim_black"])
    set_smooth(frame_obj)


# ---------------------------------------------------------------------------
# 4. Cockpit Interior & White Rabbit Astronaut (Smooth Continuous Limbs!)
# ---------------------------------------------------------------------------
def add_prim(kind, name, ship_loc, scale_ship, rot_ship_deg=(0, 0, 0), parent=None, mat=None, subsurf=0, segs=24):
    """
    Create primitive positioned in ship coords (x_port, z_up, fwd) and scaled in (sx_port, sz_up, sfwd).
    rot_ship_deg = (pitch_deg, yaw_deg, roll_deg) where:
      pitch > 0 tilts nose UP (+Z around +X)
      yaw   > 0 turns left around +Z
      roll  > 0 rolls right around forward (-Y)
    """
    bl_loc = ship_pt(*ship_loc)
    bl_scale = (scale_ship[0], scale_ship[2], scale_ship[1])
    if kind == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=max(12, segs // 2), radius=1.0, location=bl_loc)
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(vertices=segs, radius=1.0, depth=2.0, location=bl_loc)
    elif kind == "cube":
        bpy.ops.mesh.primitive_cube_add(size=2.0, location=bl_loc)
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(major_segments=segs, minor_segments=12, major_radius=1.0, minor_radius=0.16, location=bl_loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = bl_scale
    # Blender Euler XYZ: X=pitch, Y=-roll, Z=yaw
    obj.rotation_euler = (
        math.radians(rot_ship_deg[0]),
        math.radians(-rot_ship_deg[2]),
        math.radians(rot_ship_deg[1]),
    )
    if parent is not None:
        obj.parent = parent
    if mat is not None:
        assign_mat(obj, mat)
    set_smooth(obj)
    if subsurf > 0:
        add_subsurf(obj, subsurf, subsurf)
    return obj


def build_smooth_tube(name, points_and_radii, parent, mat, n_seg=16, cap_ends=True):
    """Build a seamless continuous organic tube (e.g. Rabbit's arms) along a 3D centerline."""
    bm = bmesh.new()
    rings = []
    n_pts = len(points_and_radii)
    for i, (pt, rad) in enumerate(points_and_radii):
        if i == 0:
            tang = (points_and_radii[1][0] - pt).normalized()
        elif i == n_pts - 1:
            tang = (pt - points_and_radii[i - 1][0]).normalized()
        else:
            tang = (points_and_radii[i + 1][0] - points_and_radii[i - 1][0]).normalized()
        ref = Vector((0.0, 0.0, 1.0)) if abs(tang.z) < 0.92 else Vector((1.0, 0.0, 0.0))
        u_ax = tang.cross(ref).normalized()
        v_ax = tang.cross(u_ax).normalized()
        ring = []
        for k in range(n_seg):
            a = (2.0 * math.pi * k) / n_seg
            ring.append(bm.verts.new(pt + (u_ax * math.cos(a) + v_ax * math.sin(a)) * rad))
        rings.append(ring)

    for i in range(n_pts - 1):
        r0, r1 = rings[i], rings[i + 1]
        for k in range(n_seg):
            kn = (k + 1) % n_seg
            bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))

    if cap_ends:
        c0 = bm.verts.new(points_and_radii[0][0])
        c1 = bm.verts.new(points_and_radii[-1][0])
        for k in range(n_seg):
            kn = (k + 1) % n_seg
            bm.faces.new((rings[0][kn], c0, rings[0][k]))
            bm.faces.new((rings[-1][k], c1, rings[-1][kn]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    m = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(m)
    bm.free()
    obj = bpy.data.objects.new(name, m)
    link_obj(obj, parent)
    assign_mat(obj, mat)
    set_smooth(obj)
    add_subsurf(obj, 1, 1)
    return obj


def build_cockpit_and_rabbit(root, mats):
    cockpit = bpy.data.objects.new("Cockpit_Group", None)
    link_obj(cockpit, root)

    # --- Pilot Seat (contoured charcoal-grey seat with side bolsters & headrest) ---
    add_prim("cube", "Seat_Back", (0.0, 0.24, -0.06), (0.19, 0.24, 0.055), (14, 0, 0), cockpit, mats["seat_grey"], subsurf=2)
    add_prim("cube", "Seat_Headrest", (0.0, 0.48, -0.11), (0.14, 0.09, 0.048), (10, 0, 0), cockpit, mats["seat_grey"], subsurf=2)
    add_prim("cube", "Seat_Base", (0.0, 0.04, 0.14), (0.20, 0.055, 0.20), (0, 0, 0), cockpit, mats["seat_grey"], subsurf=2)
    for side in (1.0, -1.0):
        add_prim("cube", f"Seat_Bolster_{int(side)}", (0.19 * side, 0.21, 0.02), (0.045, 0.18, 0.085), (12, 0, 0), cockpit, mats["seat_grey"], subsurf=2)

    # --- Front Instrument Console + Angled Glowing Screen + Colorful Tactile Keys ---
    add_prim("cube", "Console_Hood", (0.0, 0.22, 0.74), (0.28, 0.11, 0.165), (-18, 0, 0), cockpit, mats["cockpit_dark"], subsurf=2)
    add_prim("cube", "Console_Screen", (0.0, 0.23, 0.59), (0.115, 0.046, 0.014), (24, 0, 0), cockpit, mats["glow_cyan"])
    for idx, (bx, bz, bf, bmat) in enumerate([
        (-0.18, 0.26, 0.65, mats["btn_red"]),
        (-0.135, 0.27, 0.67, mats["btn_yellow"]),
        (-0.09, 0.28, 0.69, mats["btn_green"]),
        ( 0.135, 0.27, 0.67, mats["glow_cyan"]),
        ( 0.18, 0.26, 0.65, mats["btn_yellow"]),
    ]):
        add_prim("cube", f"Console_Btn_{idx}", (bx, bz, bf), (0.018, 0.010, 0.020), (20, 0, 0), cockpit, bmat)

    # Rear instrument bulkhead with subtle status LEDs
    add_prim("cube", "Rear_Bulkhead", (0.0, 0.32, -0.26), (0.34, 0.25, 0.04), (-10, 0, 0), cockpit, mats["cockpit_dark"], subsurf=1)
    for idx, (lx, lz, lmat) in enumerate([
        (-0.14, 0.42, mats["glow_cyan"]),
        (-0.08, 0.42, mats["btn_green"]),
        ( 0.10, 0.42, mats["btn_red"]),
        ( 0.15, 0.39, mats["btn_yellow"]),
    ]):
        add_prim("sphere", f"Bulkhead_LED_{idx}", (lx, lz, -0.21), (0.015, 0.015, 0.015), parent=cockpit, mat=lmat, segs=12)

    # Dual control joysticks
    for side in (1.0, -1.0):
        add_prim("cyl", f"Stick_{int(side)}", (0.14 * side, 0.23, 0.52), (0.015, 0.095, 0.015), (-10, 0, 0), cockpit, mats["trim_black"], segs=14)
        add_prim("sphere", f"Stick_Grip_{int(side)}", (0.14 * side, 0.31, 0.54), (0.024, 0.026, 0.024), parent=cockpit, mat=mats["trim_black"], segs=14)

    # =======================================================================
    # WHITE RABBIT ASTRONAUT PILOT (seated comfortably inside bubble dome!)
    # =======================================================================
    pilot = bpy.data.objects.new("WhiteRabbit_Pilot", None)
    link_obj(pilot, cockpit)

    # 1. Spacesuit Torso, Chest Control Pack & Backpack PLSS
    add_prim("sphere", "Rabbit_Torso", (0.0, 0.20, 0.17), (0.160, 0.175, 0.142), parent=pilot, mat=mats["suit_white"], segs=24)
    add_prim("cube", "Rabbit_ChestPack", (0.0, 0.22, 0.30), (0.072, 0.052, 0.030), (-8, 0, 0), pilot, mats["suit_white"], subsurf=1)
    add_prim("sphere", "Rabbit_ChestBtn1", (-0.030, 0.23, 0.330), (0.011, 0.011, 0.011), parent=pilot, mat=mats["trim_black"], segs=10)
    add_prim("sphere", "Rabbit_ChestBtn2", ( 0.030, 0.23, 0.330), (0.011, 0.011, 0.011), parent=pilot, mat=mats["btn_red"], segs=10)
    add_prim("cube", "Rabbit_Backpack", (0.0, 0.24, 0.03), (0.125, 0.145, 0.062), (10, 0, 0), pilot, mats["suit_white"], subsurf=2)
    add_prim("torus", "Rabbit_NeckRing", (0.0, 0.34, 0.18), (0.122, 0.122, 0.122), (0, 0, 0), pilot, mats["seat_grey"], segs=24)

    # 2. Smooth Continuous Arms reaching smoothly from shoulders -> elbows -> gloved hands on sticks!
    for side_name, s in (("L", 1.0), ("R", -1.0)):
        arm_pts = [
            (ship_pt(0.135 * s, 0.285, 0.18), 0.056),  # shoulder socket
            (ship_pt(0.185 * s, 0.265, 0.22), 0.054),  # upper arm
            (ship_pt(0.195 * s, 0.235, 0.30), 0.050),  # elbow bend
            (ship_pt(0.175 * s, 0.260, 0.40), 0.046),  # forearm
            (ship_pt(0.155 * s, 0.285, 0.47), 0.042),  # wrist
            (ship_pt(0.145 * s, 0.295, 0.52), 0.048),  # gloved mitten gripping stick!
        ]
        build_smooth_tube(f"Rabbit_Arm_{side_name}", arm_pts, pilot, mats["suit_white"], n_seg=16)
        # Subtle grey wrist cuff band
        add_prim("torus", f"Rabbit_Cuff_{side_name}", (0.160 * s, 0.280, 0.455), (0.044, 0.044, 0.044), (82, -10 * s, 0), pilot, mats["seat_grey"], segs=16)

    # 3. White Space Helmet + Cleanly Seated Glossy Black Panoramic Visor + Comm Ear Discs
    add_prim("sphere", "Rabbit_Helmet", (0.0, 0.47, 0.20), (0.178, 0.174, 0.184), parent=pilot, mat=mats["suit_white"], subsurf=1, segs=40)
    # Visor sits cleanly proud on the front face (+fwd) with high-res smooth rim
    add_prim("sphere", "Rabbit_Visor", (0.0, 0.475, 0.286), (0.142, 0.122, 0.128), (-6, 0, 0), pilot, mats["visor_black"], subsurf=1, segs=40)
    # Comm discs on helmet sides
    for side in (1.0, -1.0):
        add_prim("cyl", f"Rabbit_HelmetComm_{int(side)}", (0.175 * side, 0.47, 0.185), (0.048, 0.020, 0.048), (0, 0, 90), pilot, mats["seat_grey"], segs=20)

    # 4. Iconic White Rabbit Ears with Pastel Pink Inner Ears (comfortably inside bubble canopy!)
    for side_name, s, splay_roll, tilt_back in (
        ("L",  1.0,  18.0, 26.0),   # Slightly tilted back & splayed outward
        ("R", -1.0, -12.0, 18.0),   # Perkier right ear for charming character
    ):
        ear_pivot = bpy.data.objects.new(f"Rabbit_EarPivot_{side_name}", None)
        ear_pivot.location = ship_pt(0.068 * s, 0.605, 0.185)
        # Pitch back (+X rot tilts +Z toward +Y aft), roll outward around Y
        ear_pivot.rotation_euler = (math.radians(-tilt_back), math.radians(-splay_roll), 0.0)
        link_obj(ear_pivot, pilot)

        # Outer white rabbit ear (smooth sculpted oval)
        add_prim("sphere", f"Rabbit_EarOuter_{side_name}", (0.0, 0.132, 0.0), (0.050, 0.155, 0.032), (0, 0, 0), ear_pivot, mats["suit_white"], segs=22)
        # Soft pink inner ear facing forward
        add_prim("sphere", f"Rabbit_EarInner_{side_name}", (0.0, 0.125, 0.017), (0.030, 0.115, 0.019), (0, 0, 0), ear_pivot, mats["ear_pink"], segs=18)


# ---------------------------------------------------------------------------
# 5. Ribbed Metallic-Blue Ion Thruster Nozzle + Recessed Cyan Plasma Collar
# ---------------------------------------------------------------------------
def build_thruster(root, mats):
    thr = bpy.data.objects.new("Thruster_Group", None)
    link_obj(thr, root)

    # Dark machined recessed mounting collar ring at fwd = -1.48..-1.56
    add_prim("cyl", "Thruster_Collar", (0.0, 0.02, -1.51), (0.455, 0.055, 0.455), (90, 0, 0), thr, mats["trim_black"], segs=48)

    # Fluted/ribbed metallic blue-steel thruster nozzle (fwd from -1.50 to -2.00)
    bm = bmesh.new()
    n_seg = 112  # 4 segments per cooling flute across 28 flutes -> razor-clean ribs!
    stations = [
        (-1.50, 0.440, 0.36),
        (-1.58, 0.445, 0.365),
        (-1.74, 0.415, 0.335),
        (-1.90, 0.372, 0.298),
        (-1.99, 0.352, 0.282),
    ]
    outer_rings = []
    inner_rings = []
    for fwd, r_out, r_in in stations:
        o_r, i_r = [], []
        for k in range(n_seg):
            a = (2.0 * math.pi * k) / n_seg
            # Crisp 28-rib longitudinal cooling flutes
            flute = 1.0 + 0.035 * math.cos(28.0 * a)
            o_r.append(bm.verts.new(ship_pt(r_out * flute * math.cos(a), r_out * flute * math.sin(a) + 0.02, fwd)))
            i_r.append(bm.verts.new(ship_pt(r_in * math.cos(a), r_in * math.sin(a) + 0.02, fwd)))
        outer_rings.append(o_r)
        inner_rings.append(i_r)

    for i in range(len(stations) - 1):
        for k in range(n_seg):
            kn = (k + 1) % n_seg
            bm.faces.new((outer_rings[i][k], outer_rings[i + 1][k], outer_rings[i + 1][kn], outer_rings[i][kn]))
            bm.faces.new((inner_rings[i][kn], inner_rings[i + 1][kn], inner_rings[i + 1][k], inner_rings[i][k]))

    for k in range(n_seg):
        kn = (k + 1) % n_seg
        bm.faces.new((outer_rings[-1][k], inner_rings[-1][k], inner_rings[-1][kn], outer_rings[-1][kn]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    m_n = bpy.data.meshes.new("Thruster_Nozzle_Mesh")
    bm.to_mesh(m_n)
    bm.free()
    nozzle_obj = bpy.data.objects.new("Thruster_Nozzle", m_n)
    link_obj(nozzle_obj, thr)
    assign_mat(nozzle_obj, mats["nozzle_steel"])
    set_smooth(nozzle_obj)

    # 28 sleek flush glowing cyan ion collar vents recessed into the dark mounting collar!
    n_vents = 28
    for k in range(n_vents):
        a = (2.0 * math.pi * k) / n_vents
        vx = 0.456 * math.cos(a)
        vz = 0.456 * math.sin(a) + 0.02
        add_prim(
            "cube",
            f"Thruster_GlowVent_{k}",
            (vx, vz, -1.525),
            (0.016, 0.028, 0.032),
            (0.0, 0.0, math.degrees(a)),
            thr,
            mats["glow_ion"],
        )

    # Bright emissive white-cyan ion plasma core disc recessed inside nozzle
    add_prim("cyl", "Thruster_Core", (0.0, 0.02, -1.86), (0.282, 0.035, 0.282), (90, 0, 0), thr, mats["glow_core"], segs=32)


# ---------------------------------------------------------------------------
# Preview Rendering (4 Clean Upright Studio Angles in Native Blender Z-Up!)
# ---------------------------------------------------------------------------
def render_previews():
    scene = bpy.context.scene
    for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT", "CYCLES"):
        try:
            scene.render.engine = eng
            break
        except Exception:
            continue

    scene.render.resolution_x = 960
    scene.render.resolution_y = 600
    scene.render.film_transparent = False

    world = bpy.data.worlds.new("PreviewWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.022, 0.032, 0.058, 1.0)
    bg.inputs["Strength"].default_value = 0.9

    lights = []
    light_specs = [
        # (name, type, ship_loc(x_port, z_up, fwd), energy, color, size)
        ("KeyLight",     "AREA",  ( 4.2, 3.8,  3.5), 700.0, (1.0, 0.98, 0.95), 3.0),
        ("FillLight",    "AREA",  (-4.2, 2.2,  2.8), 260.0, (0.78, 0.90, 1.0), 4.0),
        ("RimLight",     "AREA",  ( 1.5, 3.5, -4.8), 460.0, (0.55, 0.85, 1.0), 2.5),
        ("ThrusterGlow", "POINT", ( 0.0, 0.0, -2.5), 160.0, (0.15, 0.72, 1.0), 0.4),
    ]
    for lname, ltype, sloc, energy, col, size in light_specs:
        ldata = bpy.data.lights.new(name=lname, type=ltype)
        ldata.energy = energy
        ldata.color = col
        if ltype == "AREA":
            ldata.size = size
        else:
            ldata.shadow_soft_size = size
        lobj = bpy.data.objects.new(lname, ldata)
        lobj.location = ship_pt(*sloc)
        d = ship_pt(0.0, 0.15, 0.0) - lobj.location
        lobj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        link_obj(lobj)
        lights.append(lobj)

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    link_obj(cam_obj)
    scene.camera = cam_obj

    views = [
        # (filename, ship_cam_loc(x_port, z_up, fwd), ship_target(x_port, z_up, fwd), lens)
        ("preview_front34.png", ( 4.3, 1.45,  2.9), (0.0, 0.14,  0.05), 48.0),
        ("preview_side.png",    ( 5.4, 0.35,  0.0), (0.0, 0.14, -0.05), 50.0),
        ("preview_rear34.png",  ( 3.9, 1.50, -3.7), (0.0, 0.15, -0.30), 46.0),
        ("preview_cockpit.png", ( 1.85, 0.95, 1.50), (0.0, 0.44,  0.22), 58.0),
    ]
    for fname, sloc, starget, lens in views:
        cam_data.lens = lens
        cam_obj.location = ship_pt(*sloc)
        d = ship_pt(*starget) - cam_obj.location
        cam_obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = os.path.join(PREVIEW_DIR, fname)
        bpy.ops.render.render(write_still=True)

    bpy.data.objects.remove(cam_obj, do_unlink=True)
    for lobj in lights:
        bpy.data.objects.remove(lobj, do_unlink=True)


def main():
    clear_scene()

    mats = {
        "hull_white":     make_material("ALICE_HullWhite",   (0.92, 0.94, 0.97, 1.0), metallic=0.06, roughness=0.20, coat=0.70, coat_roughness=0.06),
        "trim_black":     make_material("ALICE_TrimBlack",   (0.028, 0.032, 0.042, 1.0), metallic=0.20, roughness=0.28, coat=0.45),
        "panel_seam":     make_material("ALICE_PanelSeam",   (0.08, 0.09, 0.11, 1.0), metallic=0.15, roughness=0.50),
        "lettering_dark": make_material("ALICE_Lettering",   (0.035, 0.042, 0.058, 1.0), metallic=0.10, roughness=0.30),
        "cockpit_dark":   make_material("ALICE_CockpitDark", (0.055, 0.065, 0.082, 1.0), metallic=0.15, roughness=0.60),
        "seat_grey":      make_material("ALICE_SeatGrey",    (0.35, 0.38, 0.44, 1.0), metallic=0.08, roughness=0.48),
        "suit_white":     make_material("Rabbit_SuitWhite",  (0.95, 0.96, 0.98, 1.0), metallic=0.04, roughness=0.26, coat=0.45),
        "visor_black":    make_material("Rabbit_VisorBlack", (0.010, 0.015, 0.025, 1.0), metallic=0.48, roughness=0.04, coat=1.0, coat_roughness=0.02),
        "ear_pink":       make_material("Rabbit_EarPink",    (0.95, 0.54, 0.65, 1.0), metallic=0.0, roughness=0.45),
        "canopy_glass":   make_material("ALICE_CanopyGlass", (0.06, 0.12, 0.20, 1.0), metallic=0.12, roughness=0.03, alpha=0.20, coat=1.0, coat_roughness=0.015),
        "nozzle_steel":   make_material("ALICE_NozzleSteel", (0.18, 0.29, 0.54, 1.0), metallic=0.82, roughness=0.26),
        "glow_ion":       make_material("ALICE_GlowIon",     (0.15, 0.76, 1.0, 1.0), emission=(0.12, 0.72, 1.0, 1.0), emission_strength=7.5),
        "glow_core":      make_material("ALICE_GlowCore",    (0.78, 0.97, 1.0, 1.0), emission=(0.55, 0.94, 1.0, 1.0), emission_strength=11.0),
        "glow_cyan":      make_material("Cockpit_Cyan",      (0.15, 0.88, 1.0, 1.0), emission=(0.15, 0.88, 1.0, 1.0), emission_strength=3.5),
        "btn_red":        make_material("Cockpit_Red",       (0.95, 0.18, 0.16, 1.0), emission=(0.95, 0.18, 0.16, 1.0), emission_strength=2.8),
        "btn_yellow":     make_material("Cockpit_Yellow",    (1.0, 0.78, 0.12, 1.0), emission=(1.0, 0.78, 0.12, 1.0), emission_strength=2.8),
        "btn_green":      make_material("Cockpit_Green",     (0.20, 0.92, 0.36, 1.0), emission=(0.20, 0.92, 0.36, 1.0), emission_strength=2.8),
    }

    root = bpy.data.objects.new("ALICE_Spaceship", None)
    link_obj(root)

    fuselage_obj = build_fuselage(root, mats)
    build_alice_lettering(root, fuselage_obj, mats)
    build_wings_and_tail(root, mats)
    build_cockpit_and_rabbit(root, mats)
    build_canopy(root, mats)
    build_thruster(root, mats)

    render_previews()

    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)

    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format="GLB",
        export_apply=True,
        export_materials="EXPORT",
        export_yup=True,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )
    print(f"SUCCESS: Exported {OUT_GLB} ({os.path.getsize(OUT_GLB) / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
