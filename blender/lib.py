"""Shared helpers for First Phone, Age 70 blockouts (bpy 5.x)."""
import bpy
import bmesh, math, os
from mathutils import Vector

OUT = "/home/claude/blender/out"
os.makedirs(OUT, exist_ok=True)

PALETTE = {
    "purple": "#5B2E85", "cyan": "#22D3EE", "terracotta": "#C8643B", "marigold": "#F5A524",
    "leaf": "#4E9A3A", "offwhite": "#F4EFE6", "phone_body": "#1E1E22", "screen": "#0B0B10",
    "wood": "#8B5A2B", "clay": "#B5563A", "rope": "#D8C08A", "flour": "#F7F1E3", "steel": "#9AA0A6",
    "wall": "#E8C9A0", "floor": "#C9A77C", "grass": "#7FB24A", "sky": "#BFE6F7", "cow": "#EDE6DA",
    "gold": "#E8B931", "red": "#C8323C", "dark": "#2B2B2B", "tulsi": "#3F7F3A", "lavender": "#F1E9FB",
}


def hex_rgba(h, a=1.0):
    h = h.lstrip("#")
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, a)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system = "METRIC"
    return sc


_mats = {}


def mat(name, color, rough=0.6, metal=0.0, emit=None, emit_strength=0.0):
    key = name
    if key in bpy.data.materials:
        return bpy.data.materials[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = hex_rgba(PALETTE.get(color, color))
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = hex_rgba(PALETTE.get(emit, emit))
        b.inputs["Emission Strength"].default_value = emit_strength
    return m


def coll(name, parent=None):
    c = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    p = parent or bpy.context.scene.collection
    if c.name not in [x.name for x in p.children]:
        p.children.link(c)
    return c


def link(obj, c):
    for uc in list(obj.users_collection):
        uc.objects.unlink(obj)
    c.objects.link(obj)
    return obj


def apply_all(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    for m in list(obj.modifiers):
        try:
            bpy.ops.object.modifier_apply(modifier=m.name)
        except Exception:
            pass
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)


def box(name, size, loc=(0, 0, 0), material=None, bevel=0.0, segs=3, c=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        md = o.modifiers.new("Bevel", "BEVEL")
        md.width = bevel
        md.segments = segs
        md.limit_method = "ANGLE"
    if material:
        o.data.materials.append(material)
    if c:
        link(o, c)
    return o


def cyl(name, r, depth, loc=(0, 0, 0), material=None, verts=24, rot=(0, 0, 0), c=None, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, vertices=verts, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=depth, location=loc, vertices=verts, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    if material:
        o.data.materials.append(material)
    if c:
        link(o, c)
    return o


def sphere(name, r, loc=(0, 0, 0), scale=(1, 1, 1), material=None, c=None, segs=24):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=segs, ring_count=segs // 2)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_smooth()
    if material:
        o.data.materials.append(material)
    if c:
        link(o, c)
    return o


def torus(name, R, r, loc=(0, 0, 0), material=None, c=None, rot=(0, 0, 0), major=32, minor=10):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot,
                                     major_segments=major, minor_segments=minor)
    o = bpy.context.active_object
    o.name = name
    bpy.ops.object.shade_smooth()
    if material:
        o.data.materials.append(material)
    if c:
        link(o, c)
    return o


def lathe(name, profile, loc=(0, 0, 0), material=None, steps=32, c=None):
    """profile: list of (radius, z) from bottom to top; revolved around Z."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    for i in range(steps):
        a = 2 * math.pi * i / steps
        ring = [bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, z in profile]
        rings.append(ring)
    for i in range(steps):
        r0, r1 = rings[i], rings[(i + 1) % steps]
        for j in range(len(profile) - 1):
            bm.faces.new((r0[j], r1[j], r1[j + 1], r0[j + 1]))
    # cap bottom
    if profile[0][0] > 0:
        bm.faces.new([rings[i][0] for i in reversed(range(steps))])
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    (c or bpy.context.scene.collection).objects.link(o)
    o.location = loc
    for p in me.polygons:
        p.use_smooth = True
    if material:
        me.materials.append(material)
    bpy.context.view_layer.objects.active = o
    return o


def join(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        apply_all(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.active_object
    o.name = name
    return o


def world(color="lavender", strength=1.0):
    w = bpy.data.worlds.new("World")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = hex_rgba(PALETTE.get(color, color))
    bg.inputs[1].default_value = strength
    return w


def cam_look(loc, target, lens=50, name="Camera"):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    o = bpy.data.objects.new(name, cd)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    d = Vector(target) - Vector(loc)
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = o
    return o


def sun(rot=(math.radians(40), 0, math.radians(30)), energy=4.0, color="#FFF4E0", angle=5):
    ld = bpy.data.lights.new("Sun", "SUN")
    ld.energy = energy
    ld.color = hex_rgba(color)[:3]
    ld.angle = math.radians(angle)
    o = bpy.data.objects.new("Sun", ld)
    bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = rot
    return o


def area(loc, target, energy=200, size=2, color="#FFFFFF"):
    ld = bpy.data.lights.new("Area", "AREA")
    ld.energy = energy
    ld.size = size
    ld.color = hex_rgba(color)[:3]
    o = bpy.data.objects.new("Area", ld)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def render_setup(w, h, samples=24):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    try:
        sc.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.render.film_transparent = False
    sc.render.threads_mode = "AUTO"


def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def save(path):
    bpy.ops.wm.save_as_mainfile(filepath=path, compress=True)


def export_glb(path, selected=False):
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=selected,
                              export_apply=True, export_yup=True)


def origin_base(o):
    """Move origin to bottom-centre of the mesh bounds and put the object at the world origin."""
    import mathutils
    mw = o.matrix_world
    pts = [mw @ v.co for v in o.data.vertices]
    xs, ys, zs = [p.x for p in pts], [p.y for p in pts], [p.z for p in pts]
    base = mathutils.Vector(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, min(zs)))
    bpy.context.scene.cursor.location = base
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    o.location = (0, 0, 0)
    bpy.context.scene.cursor.location = (0, 0, 0)
    return o
