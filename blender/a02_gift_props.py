"""3D-02 Diwali gift parcel + 3D-09 prop kit. Units: metres, Z-up, origins at base centre."""
import bpy
import sys, math
sys.path.insert(0, "/home/claude/blender/scripts")
from lib import *
from mathutils import Vector

# ======================= 3D-02 GIFT =======================
reset()
m_wrap = mat("GF_Wrap_Purple", "purple", rough=0.5)
m_rib = mat("GF_Ribbon_Marigold", "marigold", rough=0.35, metal=0.15)
m_in = mat("GF_Inside_Card", "#E9DCC7", rough=0.8)
m_tissue = mat("GF_Tissue_Cyan", "cyan", rough=0.7)
BW, BD, BH = 0.30, 0.30, 0.20
LH = 0.05


def gift(prefix, c, open_=False):
    objs = []
    # box (open-topped shell so the open state shows an inside)
    b = box(f"{prefix}_Box", (BW, BD, BH), loc=(0, 0, BH / 2), material=m_wrap, c=c)
    b.data.materials.append(m_in)
    sol = b.modifiers.new("Shell", "SOLIDIFY"); sol.thickness = 0.006; sol.material_offset = 1
    bpy.context.view_layer.objects.active = b
    import bmesh
    bpy.ops.object.mode_set(mode="EDIT"); bm = bmesh.from_edit_mesh(b.data)
    top = [f for f in bm.faces if f.normal.z > 0.9]
    bmesh.ops.delete(bm, geom=top, context="FACES"); bmesh.update_edit_mesh(b.data); bpy.ops.object.mode_set(mode="OBJECT")
    objs.append(b)
    # ribbons on box sides
    objs.append(box(f"{prefix}_Ribbon_BoxX", (BW + 0.004, 0.035, BH - LH + 0.002), loc=(0, 0, (BH - LH) / 2), material=m_rib, c=c))
    objs.append(box(f"{prefix}_Ribbon_BoxY", (0.035, BD + 0.004, BH - LH + 0.002), loc=(0, 0, (BH - LH) / 2), material=m_rib, c=c))
    # lid group
    lid_parts = [box(f"{prefix}_Lid", (BW + 0.012, BD + 0.012, LH), loc=(0, 0, BH - LH / 2 + 0.004), material=m_wrap, bevel=0.003, c=c)]
    lid_parts.append(box(f"{prefix}_Ribbon_LidX", (BW + 0.016, 0.036, LH + 0.004), loc=(0, 0, BH - LH / 2 + 0.004), material=m_rib, c=c))
    lid_parts.append(box(f"{prefix}_Ribbon_LidY", (0.036, BD + 0.016, LH + 0.004), loc=(0, 0, BH - LH / 2 + 0.004), material=m_rib, c=c))
    for ang in (35, -35):
        lp = torus(f"{prefix}_Bow_Loop", 0.045, 0.011, loc=(0, 0, BH + 0.04), material=m_rib, c=c,
                   rot=(math.radians(90), 0, math.radians(ang + 90)))
        lp.scale = (1, 0.55, 1); lid_parts.append(lp)
    lid_parts.append(sphere(f"{prefix}_Bow_Knot", 0.018, loc=(0, 0, BH + 0.03), material=m_rib, c=c))
    for o in lid_parts:
        apply_all(o)
    lid = join(lid_parts, f"{prefix}_Lid")
    if open_:
        # lid set down on the floor, leaning against the box's right side; tissue paper puffs out
        lid.location = (BW / 2 + 0.06, -0.02, 0.0)
        lid.rotation_euler = (0, math.radians(-68), math.radians(8))
        for k, (dx, dy, r) in enumerate([(-0.05, 0.03, 0.08), (0.05, -0.02, 0.085), (0.0, 0.06, 0.07), (0.03, -0.07, 0.065)]):
            objs.append(sphere(f"{prefix}_Tissue_{k}", r, loc=(dx, dy, BH - 0.01), scale=(1.1, 1.0, 0.75), material=m_tissue, c=c, segs=12))
    objs.append(lid)
    for o in objs:
        apply_all(o) if o is not lid else None
    return objs


cc = coll("3D-02_Gift_Closed"); co = coll("3D-02_Gift_Open")
gift("GF_Closed", cc)
op = gift("GF_Open", co, open_=True)
for o in co.objects:
    o.location.x += 0.55
save(f"{OUT}/3D-02_gift.blend")
export_glb(f"{OUT}/3D-02_gift.glb")
world("lavender", 0.55)
floor = box("Floor", (6, 6, 0.01), loc=(0, 0, -0.005), material=mat("Floor", "lavender", rough=0.9))
cam_look((0.32, -1.45, 0.75), (0.32, 0, 0.11), lens=50)
area((-0.6, -0.8, 1.2), (0.25, 0, 0), energy=14, size=1.2)
area((1.2, -0.5, 0.6), (0.25, 0, 0.1), energy=5, size=0.8, color="#DDF6FB")
sun(energy=0.35)
render_setup(1024, 1024, samples=32)
render(f"{OUT}/preview_3D-02_gift.png")
print("DONE gift")

# ======================= 3D-09 PROP KIT =======================
reset()
m_wood = mat("PR_Wood", "wood", rough=0.7)
m_rope = mat("PR_Rope", "rope", rough=0.9)
m_clay = mat("PR_Clay_Terracotta", "terracotta", rough=0.85)
m_steel = mat("PR_Steel", "steel", rough=0.25, metal=0.9)
m_flour = mat("PR_Flour", "flour", rough=1.0)
m_cane = mat("PR_Cane_Basket", "#C9A15A", rough=0.85)
m_frame = mat("PR_Glasses_Frame", "#3B2A20", rough=0.4)
m_lens = mat("PR_Glasses_Lens", "#DDEFF5", rough=0.05)
m_oil = mat("PR_Diya_Flame", "#FFC34D", rough=0.5, emit="#FFB020", emit_strength=8)
m_paint = mat("PR_Matka_Band", "offwhite", rough=0.8)

props = {}

# Basket (woven cane): lathe shell + rim + weave rings + handles
c = coll("PR_Basket"); parts = []
parts.append(lathe("PR_Basket_Shell", [(0.0, 0.0), (0.16, 0.0), (0.20, 0.06), (0.225, 0.16), (0.23, 0.18), (0.222, 0.18), (0.215, 0.16), (0.19, 0.065), (0.15, 0.008), (0.0, 0.008)], material=m_cane, c=c))
for z, r in [(0.05, 0.195), (0.09, 0.21), (0.13, 0.222)]:
    parts.append(torus("PR_Basket_Weave", r, 0.006, loc=(0, 0, z), material=m_cane, c=c, major=40, minor=6))
parts.append(torus("PR_Basket_Rim", 0.228, 0.012, loc=(0, 0, 0.18), material=m_wood, c=c, major=40, minor=8))
for s in (1, -1):
    parts.append(torus("PR_Basket_Handle", 0.06, 0.009, loc=(s * 0.235, 0, 0.17), material=m_wood, c=c, rot=(math.radians(90), 0, math.radians(90))))
props["Basket"] = (join(parts, "PR_Basket"), c)

# Flour bowl (steel parat-style bowl with atta mound)
c = coll("PR_FlourBowl"); parts = []
parts.append(lathe("PR_Bowl", [(0.0, 0.0), (0.08, 0.0), (0.13, 0.05), (0.15, 0.085), (0.145, 0.085), (0.125, 0.052), (0.078, 0.005), (0.0, 0.005)], material=m_steel, c=c))
parts.append(sphere("PR_Atta", 0.11, loc=(0, 0, 0.04), scale=(1, 1, 0.42), material=m_flour, c=c))
props["FlourBowl"] = (join(parts, "PR_FlourBowl"), c)

# Reading glasses
c = coll("PR_ReadingGlasses"); parts = []
for s in (1, -1):
    parts.append(torus("PR_Glasses_Rim", 0.024, 0.0035, loc=(s * 0.031, 0, 0.026), material=m_frame, c=c, rot=(math.radians(90), 0, 0), major=28, minor=6))
    l = cyl("PR_Glasses_Lens", 0.0235, 0.0012, loc=(s * 0.031, 0, 0.026), material=m_lens, c=c, rot=(math.radians(90), 0, 0)); parts.append(l)
    parts.append(box("PR_Glasses_Temple", (0.004, 0.13, 0.005), loc=(s * 0.057, 0.065, 0.03), material=m_frame, c=c))
parts.append(torus("PR_Glasses_Bridge", 0.008, 0.002, loc=(0, 0, 0.034), material=m_frame, c=c, rot=(math.radians(90), 0, 0), major=16, minor=5))
props["ReadingGlasses"] = (join(parts, "PR_ReadingGlasses"), c)

# Clay diya with flame
c = coll("PR_Diya"); parts = []
d = lathe("PR_Diya_Body", [(0.0, 0.0), (0.025, 0.0), (0.04, 0.015), (0.045, 0.028), (0.041, 0.028), (0.035, 0.016), (0.022, 0.006), (0.0, 0.006)], material=m_clay, c=c)
d.scale = (1.25, 1, 1); parts.append(d)
parts.append(cyl("PR_Diya_Wick", 0.002, 0.012, loc=(0.042, 0, 0.03), material=m_rope, c=c, rot=(0, math.radians(30), 0)))
flame = sphere("PR_Diya_Flame", 0.008, loc=(0.046, 0, 0.043), scale=(1, 1, 2.2), material=m_oil, c=c, segs=12)
parts.append(flame)
props["Diya"] = (join(parts, "PR_Diya"), c)

# Charpai (rope cot) 1.9 x 0.9 x 0.45
c = coll("PR_Charpai"); parts = []
L, Wd, Hh = 1.9, 0.9, 0.45
for sx in (1, -1):
    for sy in (1, -1):
        parts.append(lathe("PR_Charpai_Leg", [(0.0, 0.0), (0.035, 0.0), (0.04, 0.06), (0.03, 0.15), (0.045, 0.25), (0.03, 0.36), (0.035, Hh), (0.0, Hh)], loc=(sx * (L / 2 - 0.04), sy * (Wd / 2 - 0.04), 0), material=m_wood, c=c, steps=16))
for sy in (1, -1):
    parts.append(box("PR_Charpai_RailL", (L, 0.05, 0.06), loc=(0, sy * (Wd / 2 - 0.04), Hh - 0.05), material=m_wood, bevel=0.008, c=c))
for sx in (1, -1):
    parts.append(box("PR_Charpai_RailS", (0.05, Wd, 0.06), loc=(sx * (L / 2 - 0.04), 0, Hh - 0.05), material=m_wood, bevel=0.008, c=c))
n = 26
for i in range(n):
    t = -L / 2 + 0.08 + i * (L - 0.16) / (n - 1)
    a = box("PR_Charpai_RopeA", (0.012, Wd - 0.1, 0.01), loc=(t, 0, Hh - 0.03), material=m_rope, c=c)
    parts.append(a)
for i in range(13):
    t = -Wd / 2 + 0.07 + i * (Wd - 0.14) / 12
    parts.append(box("PR_Charpai_RopeB", (L - 0.12, 0.012, 0.01), loc=(0, t, Hh - 0.022), material=m_rope, c=c))
props["Charpai"] = (join(parts, "PR_Charpai"), c)

# Stick (lathi) + rope coil
c = coll("PR_StickRope"); parts = []
st = cyl("PR_Lathi", 0.016, 1.5, loc=(0, 0, 0.75), material=m_wood, c=c, verts=12)
st.rotation_euler = (0, math.radians(8), 0); parts.append(st)
for k in range(5):
    parts.append(torus("PR_RopeCoil", 0.14 - k * 0.004, 0.012, loc=(0.32, 0, 0.012 + k * 0.022), material=m_rope, c=c, major=36, minor=8))
props["StickRope"] = (join(parts, "PR_StickRope"), c)

# Matka (clay water pot)
c = coll("PR_Matka"); parts = []
parts.append(lathe("PR_Matka_Body", [(0.0, 0.0), (0.06, 0.0), (0.15, 0.06), (0.18, 0.15), (0.165, 0.25), (0.10, 0.31), (0.075, 0.33), (0.085, 0.36), (0.09, 0.37), (0.075, 0.37), (0.065, 0.335)], material=m_clay, c=c, steps=40))
parts.append(torus("PR_Matka_Band", 0.181, 0.006, loc=(0, 0, 0.15), material=m_paint, c=c, major=48, minor=6))
props["Matka"] = (join(parts, "PR_Matka"), c)

for name, (o, c) in props.items():
    origin_base(o)
save(f"{OUT}/3D-09_props.blend")
export_glb(f"{OUT}/3D-09_props.glb")

# preview layout (overview)
layout = {"Charpai": (0.0, 0.75, 0), "Matka": (-0.8, -0.15, 0), "Basket": (-0.25, -0.2, 0), "FlourBowl": (0.28, -0.25, 0),
          "StickRope": (0.75, 0.05, 0), "Diya": (0.05, -0.62, 0), "ReadingGlasses": (0.4, -0.65, 0)}
for name, loc in layout.items():
    props[name][0].location = loc
props["ReadingGlasses"][0].rotation_euler = (0, 0, math.radians(-15))
props["StickRope"][0].rotation_euler = (0, 0, math.radians(-30))
world("lavender", 0.5)
box("Floor", (12, 12, 0.01), loc=(0, 0, -0.005), material=mat("Floor", "lavender", rough=0.9))
cam = cam_look((0.0, -3.4, 2.3), (0.0, 0.05, 0.2), lens=38)
area((-1.5, -2, 3), (0, 0, 0), energy=90, size=3)
area((2.5, -1, 1.5), (0, 0, 0), energy=25, size=2, color="#DDF6FB")
sun(energy=0.4)
render_setup(1024, 1024, samples=32)
render(f"{OUT}/preview_3D-09_props.png")
# close-up of the small props
cam.location = (0.25, -1.25, 0.45)
cam.rotation_euler = (Vector((0.25, -0.5, 0.02)) - cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.lens = 50
render(f"{OUT}/preview_3D-09_props_smalls.png")
print("DONE props")
