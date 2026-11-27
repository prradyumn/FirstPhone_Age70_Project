"""3D-04 Dadi's courtyard GREYBOX and 3D-07 pasture GREYBOX. Usage: python a03_scenes.py courtyard|pasture"""
import bpy
import sys, math
sys.path.insert(0, "/home/claude/blender/scripts")
from lib import *
from mathutils import Vector

PROPS = f"{OUT}/3D-09_props.blend"


def append_prop(name, loc, rot_z=0.0, c=None):
    with bpy.data.libraries.load(PROPS, link=False) as (src, dst):
        dst.objects = [name]
    o = dst.objects[0]
    (c or bpy.context.scene.collection).objects.link(o)
    o.location = loc
    o.rotation_euler = (0, 0, math.radians(rot_z))
    return o


def courtyard():
    reset()
    G = coll("3D-04_Courtyard_Greybox")
    env = coll("ENV_Architecture", G); prp = coll("PRP_Props", G); lgt = coll("LGT_Lights_Camera", G)
    m_wall = mat("ENV_Wall_LimeWash", "wall", rough=0.9)
    m_wall2 = mat("ENV_Wall_Plinth_Terracotta", "terracotta", rough=0.9)
    m_floor = mat("ENV_Floor_PackedEarth", "floor", rough=1.0)
    m_door = mat("ENV_Door_Wood_Purple", "purple", rough=0.7)
    m_trim = mat("ENV_Trim_Cyan", "cyan", rough=0.6)
    m_stone = mat("ENV_Plaster_OffWhite", "offwhite", rough=0.9)
    m_leaf = mat("ENV_Tulsi_Leaf", "tulsi", rough=0.8)
    m_iron = mat("ENV_HandPump_Iron", "#4A5560", rough=0.5, metal=0.6)
    m_sky = mat("ENV_Sky_Card", "sky", rough=1.0)

    box("ENV_Floor", (12, 10, 0.1), loc=(0, 1, -0.05), material=m_floor, c=env)
    # back wall with doorway (three pieces) + lintel
    box("ENV_BackWall_L", (4.0, 0.3, 3.0), loc=(-4.0, 4.2, 1.5), material=m_wall, c=env)
    box("ENV_BackWall_R", (6.6, 0.3, 3.0), loc=(2.7, 4.2, 1.5), material=m_wall, c=env)
    box("ENV_BackWall_Lintel", (1.4, 0.3, 0.8), loc=(-1.3, 4.2, 2.6), material=m_wall, c=env)
    box("ENV_Door_Leaf", (0.62, 0.06, 2.15), loc=(-1.62, 4.05, 1.08), material=m_door, c=env).rotation_euler = (0, 0, math.radians(-25))
    box("ENV_Door_Frame_Top", (1.5, 0.36, 0.12), loc=(-1.3, 4.2, 2.24), material=m_trim, c=env)
    # plinth band along base of walls
    box("ENV_Plinth_Back", (12, 0.34, 0.45), loc=(0, 4.2, 0.22), material=m_wall2, c=env)
    # side walls (low parapet so sky reads)
    box("ENV_SideWall_L", (0.3, 6.0, 2.2), loc=(-6.0, 1.3, 1.1), material=m_wall, c=env)
    box("ENV_SideWall_R", (0.3, 6.0, 2.2), loc=(6.0, 1.3, 1.1), material=m_wall, c=env)
    box("ENV_Parapet_Back", (12.4, 0.4, 0.2), loc=(0, 4.2, 3.1), material=m_stone, c=env)
    # wall shelf (niche) with reading glasses
    box("ENV_WallShelf", (0.9, 0.28, 0.05), loc=(1.4, 3.92, 1.45), material=m_door, c=env)
    box("ENV_WallShelf_Bracket", (0.05, 0.25, 0.2), loc=(1.05, 3.94, 1.35), material=m_door, c=env)
    box("ENV_WallShelf_Bracket2", (0.05, 0.25, 0.2), loc=(1.75, 3.94, 1.35), material=m_door, c=env)
    g = append_prop("PR_ReadingGlasses", (1.3, 3.9, 1.475), rot_z=180, c=prp)
    g.scale = (2.2, 2.2, 2.2)  # NOTE: scaled up 2.2x for readability in the greybox only
    # charpai (left foreground)
    append_prop("PR_Charpai", (-3.3, 0.6, 0), rot_z=18, c=prp)
    append_prop("PR_Basket", (-2.6, 0.2, 0.45), rot_z=0, c=prp)
    # matkas by back wall (right)
    append_prop("PR_Matka", (3.6, 3.45, 0.45), c=prp)
    append_prop("PR_Matka", (4.1, 3.5, 0.45), rot_z=40, c=prp)
    box("ENV_Matka_Stand", (1.3, 0.6, 0.45), loc=(3.85, 3.6, 0.225), material=m_stone, c=env)
    # tulsi planter (stepped pedestal + bush)
    box("PRP_Tulsi_Base", (0.8, 0.8, 0.25), loc=(2.6, 1.6, 0.125), material=m_stone, c=prp)
    box("PRP_Tulsi_Body", (0.6, 0.6, 0.6), loc=(2.6, 1.6, 0.55), material=m_wall2, c=prp)
    box("PRP_Tulsi_Top", (0.72, 0.72, 0.08), loc=(2.6, 1.6, 0.89), material=m_stone, c=prp)
    for dx, dy, dz, r in [(0, 0, 1.15, 0.28), (0.15, 0.08, 1.3, 0.2), (-0.12, -0.05, 1.32, 0.18), (0, 0, 1.45, 0.15)]:
        sphere("PRP_Tulsi_Leaves", r, loc=(2.6 + dx, 1.6 + dy, dz), material=m_leaf, c=prp, segs=12)
    # hand pump (right foreground)
    cyl("PRP_HandPump_Pad", 0.45, 0.12, loc=(3.4, 0.6, 0.06), material=m_stone, c=prp)
    cyl("PRP_HandPump_Body", 0.09, 0.9, loc=(3.4, 0.6, 0.55), material=m_iron, c=prp)
    cyl("PRP_HandPump_Spout", 0.04, 0.35, loc=(3.25, 0.6, 0.75), rot=(0, math.radians(70), 0), material=m_iron, c=prp)
    box("PRP_HandPump_Handle", (0.7, 0.05, 0.05), loc=(3.75, 0.6, 1.05), material=m_iron, c=prp).rotation_euler = (0, math.radians(-20), 0)
    # sky card behind parapet + distant tree blobs
    box("ENV_SkyCard", (40, 0.1, 20), loc=(0, 25, 8), material=m_sky, c=env)
    for x, s in [(-7, 2.2), (-4.5, 1.6), (6.5, 2.0)]:
        sphere("ENV_FarTree", s, loc=(x, 9, 3.2), material=m_leaf, c=env, segs=12)
    world("sky", 0.9)
    s = sun(rot=(math.radians(22), math.radians(10), math.radians(25)), energy=4.5, color="#FFF2D8", angle=3)
    cam = cam_look((0.2, -5.6, 1.55), (0.0, 3.0, 1.25), lens=26)
    for o in (s, cam):
        link(o, lgt)
    save(f"{OUT}/3D-04_courtyard_greybox.blend")
    render_setup(1280, 720, samples=24)
    render(f"{OUT}/preview_3D-04_courtyard.png")
    print("DONE courtyard")


def cow(name, loc, rot_z, c, m_body, m_dark, m_horn):
    parts = [box(f"{name}_Body", (1.5, 0.6, 0.65), loc=(0, 0, 0.95), material=m_body, bevel=0.12, c=c),
             box(f"{name}_Hump", (0.35, 0.45, 0.25), loc=(0.45, 0, 1.3), material=m_body, bevel=0.1, c=c),
             box(f"{name}_Neck", (0.35, 0.35, 0.45), loc=(0.8, 0, 1.15), material=m_body, bevel=0.08, c=c),
             box(f"{name}_Head", (0.45, 0.3, 0.32), loc=(1.05, 0, 1.25), material=m_body, bevel=0.07, c=c),
             box(f"{name}_Muzzle", (0.16, 0.26, 0.2), loc=(1.3, 0, 1.18), material=m_dark, bevel=0.05, c=c)]
    for sx in (-0.55, 0.55):
        for sy in (-0.2, 0.2):
            parts.append(box(f"{name}_Leg", (0.14, 0.14, 0.7), loc=(sx, sy, 0.35), material=m_body, bevel=0.03, c=c))
            parts.append(box(f"{name}_Hoof", (0.15, 0.15, 0.08), loc=(sx, sy, 0.04), material=m_dark, c=c))
    for sy in (-0.12, 0.12):
        h = cyl(f"{name}_Horn", 0.03, 0.25, loc=(1.0, sy * 1.4, 1.48), material=m_horn, c=c, r2=0.008, verts=8)
        h.rotation_euler = (math.radians(-35 if sy < 0 else 35), math.radians(-15), 0); parts.append(h)
    t = cyl(f"{name}_Tail", 0.02, 0.6, loc=(-0.78, 0, 0.8), material=m_dark, c=c, verts=6); parts.append(t)
    o = join(parts, name)
    origin_base(o)
    o.location = loc
    o.rotation_euler = (0, 0, math.radians(rot_z))
    return o


def pasture():
    reset()
    G = coll("3D-07_Pasture_Greybox")
    env = coll("ENV_Terrain_Sky", G); prp = coll("PRP_Props_Animals", G); lgt = coll("LGT_Lights_Camera", G)
    m_grass = mat("ENV_Grass", "grass", rough=1.0)
    m_grass2 = mat("ENV_Grass_Far", "#9CC46A", rough=1.0)
    m_bark = mat("ENV_Tree_Bark", "wood", rough=0.9)
    m_leaf = mat("ENV_Tree_Leaf", "leaf", rough=0.8)
    m_sky = mat("ENV_Sky_Card", "sky", rough=1.0)
    m_cow = mat("PRP_Cow_Body", "cow", rough=0.85)
    m_cow2 = mat("PRP_Cow_Body_Tan", "#C9A27A", rough=0.85)
    m_dark = mat("PRP_Cow_Dark", "dark", rough=0.8)
    m_horn = mat("PRP_Cow_Horn", "#B8A68A", rough=0.6)
    m_mustard = mat("ENV_Mustard_Field", "marigold", rough=0.9)

    box("ENV_Ground", (80, 80, 0.1), loc=(0, 20, -0.05), material=m_grass, c=env)
    for x, y, sx, sz in [(-25, 45, 30, 4), (10, 50, 40, 5), (35, 42, 25, 3.5)]:
        sphere("ENV_Hill", 1, loc=(x, y, 0), scale=(sx, 10, sz), material=m_grass2, c=env, segs=24)
    box("ENV_MustardField", (30, 9, 0.12), loc=(8, 24, 0.06), material=m_mustard, c=env)
    box("ENV_SkyCard", (200, 0.1, 80), loc=(0, 70, 30), material=m_sky, c=env)
    # tree (left)
    cyl("PRP_Tree_Trunk", 0.35, 4.0, loc=(-6.5, 7.5, 2.0), material=m_bark, c=prp, verts=10)
    for dx, dy, dz, r in [(0, 0, 4.8, 2.4), (1.6, 0.4, 4.3, 1.7), (-1.5, -0.3, 4.4, 1.8), (0.3, 0.6, 6.0, 1.6)]:
        sphere("PRP_Tree_Canopy", r, loc=(-6.5 + dx, 7.5 + dy, dz), material=m_leaf, c=prp, segs=14)
    # rope post with rope (right foreground)
    cyl("PRP_RopePost", 0.08, 1.3, loc=(2.2, 1.0, 0.65), material=m_bark, c=prp, verts=8)
    with bpy.data.libraries.load(PROPS, link=False) as (src, dst):
        dst.objects = ["PR_StickRope"]
    sr = dst.objects[0]; prp.objects.link(sr); sr.location = (1.8, 0.5, 0); sr.rotation_euler = (0, 0, math.radians(-50))
    # cows
    cow("PRP_Cow_A", (3.6, 3.4, 0), 205, prp, m_cow, m_dark, m_horn)
    cow("PRP_Cow_B", (6.2, 7.0, 0), 160, prp, m_cow2, m_dark, m_horn)
    cow("PRP_Cow_C", (-2.2, 9.0, 0), 20, prp, m_cow, m_dark, m_horn)
    world("sky", 1.0)
    s = sun(rot=(math.radians(28), math.radians(8), math.radians(-35)), energy=4.5, color="#FFF2D8", angle=3)
    cam = cam_look((0.0, -6.5, 1.7), (0.0, 8.0, 1.4), lens=24)
    for o in (s, cam):
        link(o, lgt)
    save(f"{OUT}/3D-07_pasture_greybox.blend")
    render_setup(1280, 720, samples=24)
    render(f"{OUT}/preview_3D-07_pasture.png")
    print("DONE pasture")


if __name__ == "__main__":
    {"courtyard": courtyard, "pasture": pasture}[sys.argv[-1]]()
