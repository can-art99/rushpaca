"""Rushpaca kutup ayisi - tasarim duzeltmeleri.
Girdi GLB'yi acar, asagidaki duzeltmeleri yapar ve yeni GLB olarak kaydeder.
python3 -I fix_bear.py girdi.glb cikti.glb
 1. Sahnede fazladan duran bos Icosphere silinir.
 2. Renkler karda okunacak sekilde: fildisi kurk, koyu buz mavisi golgeler, koyu arduvaz patiler.
 3. Bas %10 kucultulur, burun one uzatilir (kutup ayisina ozgu uzun yuz), kulaklar kuculur.
 4. Gozler kuculur ve daralir, ustune egik kaslar eklenir: sevimli yavru yerine takipci bakisi.
 5. Gallop animasyonu yeniden yazilir: genis bacak salinimi, govde inip kalkmasi, bas dengesi.
Idle, Walk ve Idle_HitReact_Left kliplerine dokunulmaz.
"""
import sys, math
import bpy, bmesh
from mathutils import Vector, Quaternion

SRC, DST = sys.argv[1], sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)

# 1) temizlik
for o in list(bpy.data.objects):
    if o.name.startswith("Icosphere"):
        bpy.data.objects.remove(o, do_unlink=True)

arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
me = bpy.data.objects["PolarBear"]


# 2) renkler
def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]


for name, hexc in {"Snow": "f4e6cc", "Glacier": "8fa6be", "Slate": "34465e", "Obsidian": "141019"}.items():
    m = bpy.data.materials.get(name)
    if m:
        m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = srgb(hexc)
        m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.8

# 3-4) geometri (dunya koordinatinda hesaplanir, yerel koordinata geri yazilir)
mw, inv = me.matrix_world.copy(), me.matrix_world.inverted()
d = me.data
head_g = me.vertex_groups["Head"].index
mat_names = [s.material.name for s in me.material_slots]
eye_mats = {mat_names.index(n) for n in ("Obsidian", "Spark") if n in mat_names}
eye_verts = set()
for p in d.polygons:
    if p.material_index in eye_mats:
        c = mw @ p.center
        if abs(c.x) > 0.15 and c.z > 1.28:
            eye_verts.update(p.vertices)


def smooth(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


PIV = Vector((0, -1.05, 1.25))
EYE0 = {s: Vector((s * 0.24, -1.54, 1.385)) for s in (-1, 1)}
EAR0 = {s: Vector((s * 0.40, -1.43, 1.60)) for s in (-1, 1)}


def move(p, w):
    q = p.copy()
    s = 1 if q.x >= 0 else -1
    # kulak: merkezine dogru %30 kucult
    if q.z > 1.47 and abs(q.x) > 0.27 and q.y > -1.62:
        q = EAR0[s] + (q - EAR0[s]) * 0.7
    # bas: boyun ekseni etrafinda %10 kucult (agirlikla yumusak gecis)
    k = 1 - 0.10 * w
    q = PIV + (q - PIV) * k
    # burun: on-alt bolgeyi one uzat
    front = smooth((-1.50 - p.y) / 0.30) * smooth((1.42 - p.z) / 0.2) * w
    q.y -= 0.14 * front
    return q


def head_w(v):
    for g in v.groups:
        if g.group == head_g:
            return g.weight
    return 0.0


new_eye_centers = {s: move(EYE0[s], 1.0) for s in (-1, 1)}
for v in d.vertices:
    w = head_w(v)
    p = mw @ v.co
    if w <= 0.0:
        continue
    q = move(p, w)
    if v.index in eye_verts:
        s = 1 if p.x >= 0 else -1
        c = new_eye_centers[s]
        r = q - c
        q = c + Vector((r.x * 0.78, r.y * 0.85, r.z * 0.6))
    v.co = inv @ q

# kaslar: gozlerin ustunde, ice dogru egik koyu takoz (Head kemigine bagli)
bm = bmesh.new()
bm.from_mesh(d)
deform = bm.verts.layers.deform.verify()
slate_i = mat_names.index("Slate")
for s in (-1, 1):
    c = new_eye_centers[s]
    inner = Vector((s * 0.10, c.y - 0.05, c.z + 0.065))
    outer = Vector((s * 0.27, c.y - 0.02, c.z + 0.105))
    axis = (outer - inner)
    L = axis.length
    res = bmesh.ops.create_cube(bm, size=1.0)
    vs = res["verts"]
    rot = axis.to_track_quat("X", "Z")
    for v in vs:
        loc = Vector((v.co.x * L, v.co.y * 0.06, v.co.z * 0.04))
        v.co = inv @ ((inner + outer) / 2 + rot @ loc)
        v[deform][head_g] = 1.0
    for f in {f for v in vs for f in v.link_faces}:
        f.material_index = slate_i
        f.smooth = False
bm.to_mesh(d)
bm.free()
d.update()

# 5) Gallop yeniden
old = bpy.data.actions.get("Gallop")
if old:
    old.name = "Gallop_eski"
arm.animation_data_create()
act = bpy.data.actions.new("Gallop")
arm.animation_data.action = act
act.use_fake_user = True
pb = arm.pose.bones
for b in pb:
    b.rotation_mode = "QUATERNION"
F = 18  # kare 1..19, 19 = 1 (dongu)


def qx(deg):
    return Quaternion((1, 0, 0), math.radians(deg))


for f in range(1, F + 2):
    t = (f - 1) / F * 2 * math.pi
    # rotary gallop: arka bacaklar once, on bacaklar ardindan; sag-sol kucuk faz farki
    ph = {"Back.L": 0.0, "Back.R": 0.55, "Front.L": 2.6, "Front.R": 3.15}
    for name, o in ph.items():
        a = 34 * math.sin(t + o)
        pb[name].rotation_quaternion = qx(a)
        paw = "Paw" + name
        bend = -22 * max(0.0, math.sin(t + o + 1.2)) if name.startswith("Front") else 18 * max(0.0, math.sin(t + o + 1.2))
        pb[paw].rotation_quaternion = qx(bend * 0.5)
        pb[name].location = (0, 0, 0)
    bob = 0.10 * abs(math.sin(t + 0.4))
    pb["Body"].location = (0, bob, 0)
    pb["Body"].rotation_quaternion = qx(6 * math.sin(t + 1.6))
    pb["Head"].rotation_quaternion = qx(-8 * math.sin(t + 1.9))
    for b in pb:
        b.keyframe_insert("rotation_quaternion", frame=f)
        b.keyframe_insert("location", frame=f)
        b.scale = (1, 1, 1)
        b.keyframe_insert("scale", frame=f)

if old:
    bpy.data.actions.remove(old)

# disa aktar: tum klipler
for o in bpy.data.objects:
    o.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.export_scene.gltf(filepath=DST, export_animation_mode="ACTIONS", export_anim_slide_to_zero=True)
print("OK", DST, [a.name for a in bpy.data.actions])
