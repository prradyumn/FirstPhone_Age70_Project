"""3D-01 Smartphone (hero). Screen faces +Z, origin at body centre. Units: metres."""
import bpy
import sys, math, bmesh
sys.path.insert(0, "/home/claude/blender/scripts")
from lib import *

W, H, D = 0.075, 0.160, 0.009          # body
SW, SH = 0.0690, 0.0690 * 2340 / 1080  # screen 1080x2340 aspect -> 0.0690 x 0.1495
CORNER = 0.0095

reset()
C = coll("3D-01_Phone")
m_body = mat("PH_Body", "phone_body", rough=0.55, metal=0.0)
m_frame = mat("PH_Frame", "#3A3A40", rough=0.3, metal=0.8)
m_glass = mat("PH_Glass_Black", "#050507", rough=0.08)
m_lens = mat("PH_Lens", "#0A0A12", rough=0.05, metal=0.3)
m_btn = mat("PH_Buttons", "#2C2C30", rough=0.35, metal=0.7)

# ---- body: rounded slab
body = box("PH_Body", (W, H, D), material=m_body, c=C)
bpy.context.view_layer.objects.active = body
bpy.ops.object.mode_set(mode="EDIT")
bm = bmesh.from_edit_mesh(body.data)
vert_edges = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > D * 0.9]
bmesh.ops.bevel(bm, geom=vert_edges, offset=CORNER, segments=10, affect="EDGES", profile=0.5)
bmesh.update_edit_mesh(body.data)
bpy.ops.object.mode_set(mode="OBJECT")
bv = body.modifiers.new("EdgeRound", "BEVEL"); bv.width = 0.0016; bv.segments = 4; bv.limit_method = "ANGLE"; bv.angle_limit = math.radians(60)
body.data.materials.append(m_frame)
apply_all(body)
# front face black glass: assign top-facing faces to glass slot
body.data.materials.append(m_glass)
for p in body.data.polygons:
    if p.normal.z > 0.95 and p.center.z > D / 2 - 1e-4:
        p.material_index = 2
    elif abs(p.normal.z) < 0.6:
        p.material_index = 1
bpy.ops.object.shade_smooth()
try:
    bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
except Exception:
    pass

# ---- screen: rounded rectangle with planar 0-1 UV filling the rect exactly
me = bpy.data.meshes.new("PH_Screen")
bm = bmesh.new()
R = 0.0060; outline = []
for cx, cy, a0 in [(SW/2-R, SH/2-R, 0), (-SW/2+R, SH/2-R, 90), (-SW/2+R, -SH/2+R, 180), (SW/2-R, -SH/2+R, 270)]:
    for k in range(9):
        a = math.radians(a0 + k * 90 / 8)
        outline.append(bm.verts.new((cx + R*math.cos(a), cy + R*math.sin(a), D/2 + 0.00015)))
face = bm.faces.new(outline)
bmesh.ops.triangulate(bm, faces=[face], quad_method="BEAUTY", ngon_method="BEAUTY")
uv = bm.loops.layers.uv.new("UVMap")
for f in bm.faces:
    for l in f.loops:
        x, y = l.vert.co.x, l.vert.co.y
        l[uv].uv = (x / SW + 0.5, y / SH + 0.5)
bm.to_mesh(me); bm.free()
screen = bpy.data.objects.new("PH_Screen", me)
C.objects.link(screen)

# SCR_UI material: image texture slot "UI_Texture" (1080x2340) -> emission + base
scr = bpy.data.materials.new("SCR_UI"); scr.use_nodes = True
nt = scr.node_tree; bsdf = nt.nodes["Principled BSDF"]
img = bpy.data.images.new("UI_Texture_1080x2340", 1080, 2340); img.generated_type = "COLOR_GRID"
tex = nt.nodes.new("ShaderNodeTexImage"); tex.name = tex.label = "UI_Texture"; tex.image = img; tex.location = (-400, 0)
nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
bsdf.inputs["Emission Strength"].default_value = 0.8
bsdf.inputs["Roughness"].default_value = 0.35
me.materials.append(scr)

# ---- punch-hole camera (sits on the glass above the UI area's top centre)
ph = cyl("PH_PunchHole", 0.0016, 0.0002, loc=(0, SH / 2 - 0.0045, D / 2 + 0.0003), material=m_lens, verts=20, c=C)

# ---- side buttons (right side: power; right side higher: volume)
pw = box("PH_Btn_Power", (0.0012, 0.012, 0.003), loc=(W / 2 + 0.0004, 0.018, 0), material=m_btn, bevel=0.0005, c=C)
vol = box("PH_Btn_Volume", (0.0012, 0.022, 0.003), loc=(W / 2 + 0.0004, 0.042, 0), material=m_btn, bevel=0.0005, c=C)

# ---- rear camera module
bump = box("PH_CamBump", (0.026, 0.030, 0.0015), loc=(-W / 2 + 0.019, H / 2 - 0.021, -D / 2 - 0.0007), material=m_frame, bevel=0.005, segs=6, c=C)
lenses = []
for k, (dx, dy) in enumerate([(-0.005, 0.006), (-0.005, -0.006), (0.006, 0.006)]):
    r = 0.0045 if k < 2 else 0.002
    lenses.append(cyl(f"PH_Lens_{k}", r, 0.001, loc=(-W / 2 + 0.019 + dx, H / 2 - 0.021 + dy, -D / 2 - 0.0016), material=m_lens, verts=24, c=C))
for o in [pw, vol, bump] + lenses + [ph]:
    apply_all(o)

# parent everything to an empty root
root = bpy.data.objects.new("3D-01_Phone_Root", None); C.objects.link(root)
for o in list(C.objects):
    if o is not root:
        o.parent = root

save(f"{OUT}/3D-01_phone.blend")
export_glb(f"{OUT}/3D-01_phone.glb")

# ---------------- preview render (extras not saved in asset file)
world("lavender", 0.55)
root.rotation_euler = (math.radians(72), 0, math.radians(-22))
root.location = (-0.045, 0, 0.0)
# second copy showing the back
bpy.ops.object.select_all(action="DESELECT")
for o in C.objects:
    o.select_set(True)
bpy.context.view_layer.objects.active = root
bpy.ops.object.duplicate(linked=True)
root2 = [o for o in bpy.context.selected_objects if o.type == "EMPTY"][0]
root2.location = (0.05, 0.03, 0.0)
root2.rotation_euler = (math.radians(72), 0, math.radians(200))
floor = box("Floor", (2, 2, 0.01), loc=(0, 0, -0.09), material=mat("Floor", "lavender", rough=0.9))
cam_look((0.0, -0.42, 0.10), (0.0, 0.0, 0.0), lens=60)
area((-0.3, -0.3, 0.4), (0, 0, 0), energy=6, size=0.6)
area((0.35, -0.1, 0.25), (0, 0, 0), energy=3, size=0.5, color="#DDF6FB")
sun(energy=0.6)
render_setup(1024, 1024, samples=32)
render(f"{OUT}/preview_3D-01_phone.png")
print("DONE phone")
