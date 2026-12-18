"""Rushpaca yeni hayvanlar: gelen modelleri oyunun duz renkli, fasetli stiline cevirir.
python3 -I redesign.py <hayvan> <girdi.glb> <cikti.glb>
hayvan: boar | jackal | lynx | eagle | alpaca
- Dokular kaldirilir; her yuz, dokudaki rengine ve vucuttaki yerine gore 4-7 renkli paletten birini alir
  (oyundaki ayi ve tilki gibi: her renk bir malzeme yuvasi -> pişirmede palet).
- Bas -Y yonune bakar, ayaklar z=0'da.
"""
import sys, math, colorsys
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix

KIND, SRC, DST = sys.argv[1:4]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
for o in list(bpy.data.objects):
    if o.name.startswith("Icosphere"): bpy.data.objects.remove(o, do_unlink=True)


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]


def make_mat(name, hexc, rough=.82):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(hexc); b.inputs["Roughness"].default_value = rough
    return m


meshes = [o for o in bpy.data.objects if o.type == "MESH"]
me = max(meshes, key=lambda o: len(o.data.polygons))
bpy.context.view_layer.update()


def tex_colors(obj):
    """Her yuzun dokudaki ortalama rengi (sRGB 0-1)."""
    d = obj.data
    img = None
    for s in obj.material_slots:
        if s.material and s.material.use_nodes:
            for n in s.material.node_tree.nodes:
                if n.type == "TEX_IMAGE" and n.image: img = n.image
    if img is None: return None
    W, H = img.size
    px = np.array(img.pixels[:], dtype=np.float32).reshape(H, W, img.channels)
    uv = d.uv_layers.active.data
    out = []
    for p in d.polygons:
        cs = []
        for li in p.loop_indices:
            u, v = uv[li].uv
            cs.append(px[min(H - 1, max(0, int(v * H))), min(W - 1, max(0, int((u % 1) * W)))][:3])
        # kose ortalamasi + merkez
        cu = sum(uv[li].uv[0] for li in p.loop_indices) / len(p.loop_indices)
        cv = sum(uv[li].uv[1] for li in p.loop_indices) / len(p.loop_indices)
        cs.append(px[min(H - 1, max(0, int(cv * H))), min(W - 1, max(0, int((cu % 1) * W)))][:3])
        c = np.mean(cs, axis=0)
        # dokular dogrusal olarak okunur -> sRGB
        c = np.where(c <= .0031308, c * 12.92, 1.055 * np.power(np.clip(c, 0, 1), 1 / 2.4) - .055)
        out.append(c)
    return out


def frame(obj, evaluated=False):
    """Dunya koordinatinda bbox (iskeletli modelde istenirse pozlu hali)."""
    mw = obj.matrix_world
    if evaluated:
        dg = bpy.context.evaluated_depsgraph_get(); m = obj.evaluated_get(dg).to_mesh()
        pts = [mw @ v.co for v in m.vertices]
    else:
        pts = [mw @ v.co for v in obj.data.vertices]
    mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
    return mn, mx


def apply_slots(obj, palette, assign):
    """palette: [(ad, hex)], assign: yuz basina palet indeksi."""
    obj.data.materials.clear()
    for n, h in palette: obj.data.materials.append(make_mat(n, h))
    for p, k in zip(obj.data.polygons, assign): p.material_index = k
    # dokuyu ve uv'yi birak (oyunda kullanilmaz), duz golgeleme
    for p in obj.data.polygons: p.use_smooth = False


def bake_static_transform(obj):
    """Statik modelde donusumu koselere yaz; olcek/donus 1'e insin."""
    obj.data.transform(obj.matrix_world); obj.matrix_world = Matrix.Identity(4)


def normalize(obj_root, mesh_obj, length=None, height=None, flip=False):
    bpy.context.view_layer.update()
    mn, mx = frame(mesh_obj)
    size = mx - mn
    s = (length / size.y) if length else (height / size.z)
    c = Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))
    M = Matrix.Scale(s, 4) @ Matrix.Translation(-c)
    if flip: M = Matrix.Rotation(math.pi, 4, "Z") @ M
    obj_root.matrix_world = M @ obj_root.matrix_world
    bpy.context.view_layer.update()


def lum(c): return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]


def pyramid(bm, base, w, h, tip_off, mat):
    """Kucuk dort yuzlu diken/puskul."""
    a = bm.verts.new(base + Vector((-w, -w * .6, 0))); b = bm.verts.new(base + Vector((w, -w * .6, 0)))
    c = bm.verts.new(base + Vector((0, w, 0))); t = bm.verts.new(base + tip_off)
    for f in ((a, b, t), (b, c, t), (c, a, t), (a, c, b)):
        bm.faces.new(f).material_index = mat


# ------------------------------------------------------------------------------------------------
if KIND in ("boar", "jackal", "lynx"):
    bake_static_transform(me)
    tc = tex_colors(me)
    L = {"boar": 2.7, "jackal": 2.4, "lynx": 2.5}[KIND]
    normalize(me, me, length=L)
    bake_static_transform(me)
    d = me.data
    mn, mx = frame(me); size = mx - mn
    U = lambda p: (p.y - mn.y) / size.y
    Hh = lambda p: (p.z - mn.z) / size.z

    if KIND == "jackal":
        # sirt duzlesir (kalca kalkar), govde incelir, burun uzar, kulaklar buyur
        for v in d.vertices:
            u, h = U(v.co), Hh(v.co)
            if u > .45: v.co.z += (u - .45) / .55 * .13 * size.z * min(1, h / .55)
            if h > .38 and .15 < u < .9: v.co.x *= .86
            if u < .14 and h > .6: v.co.y -= (.14 - u) / .14 * .07 * size.y
        ear = [v for v in d.vertices if Hh(v.co) > .9 and U(v.co) < .25]
        z0 = mn.z + .88 * size.z
        for v in ear:
            v.co.z = z0 + (v.co.z - z0) * 2.1
            v.co.y += (v.co.y - (mn.y + .12 * size.y)) * .15
        mn, mx = frame(me); size = mx - mn
    if KIND == "lynx":
        # kisa kuyruk, uzun bacaklar, buyuk kulak + siyah puskul
        base = Vector((0, mn.y + .70 * size.y, mn.z + .70 * size.z))
        tail = [v for v in d.vertices if U(v.co) > .705]
        far = max((v.co - base).length for v in tail) if tail else 1
        tip = set()
        for v in tail:
            r = (v.co - base).length / far
            if r > .82: tip.add(v.index)
            v.co = base + (v.co - base) * .26
        for v in d.vertices:
            if v.co.z < mn.z + .42 * size.z: v.co.z = mn.z + (v.co.z - mn.z) * 1.24
            else: v.co.z += .42 * size.z * .24
        ear = [v for v in d.vertices if Hh(v.co) > .9 and U(v.co) < .2]
        z0 = mn.z + .87 * size.z * 1.1
        for v in ear: v.co.z = z0 + (v.co.z - z0) * 1.45
        mn, mx = frame(me); size = mx - mn
    if KIND == "boar":
        LT = float(np.percentile([lum(c) for c in tc], 96))
        tusk_faces = [p for p, c in zip(d.polygons, tc) if lum(c) >= LT and U(p.center) < .2 and Hh(p.center) > .12]
        tv = {i for p in tusk_faces for i in p.vertices}
        for side in (-1, 1):
            vs = [d.vertices[i] for i in tv if d.vertices[i].co.x * side > 0]
            if not vs: continue
            c = sum((v.co for v in vs), Vector()) / len(vs)
            for v in vs: v.co = c + (v.co - c) * 1.6 + Vector((0, -.02, .03))

    assign = []
    if KIND == "boar":
        pal = [("Body", "4a3b32"), ("Mane", "2a201b"), ("Belly", "6a5444"), ("Snout", "8c6656"), ("Tusk", "f3ead6"), ("Hoof", "1f1915")]
        for p, c in zip(d.polygons, tc):
            u, h, l = U(p.center), Hh(p.center), lum(c)
            if l >= LT and u < .2 and h > .12: k = 4
            elif h < .1: k = 5
            elif l < .08: k = 5
            elif u > .92: k = 1
            elif u < .06: k = 3
            elif h > .76 and .08 < u < .8: k = 1
            elif p.normal.z < -.35: k = 2
            else: k = 0
            assign.append(k)
        apply_slots(me, pal, assign)
        # sirt yelesi: omurga boyunca koyu dikenler
        bm = bmesh.new(); bm.from_mesh(d)
        top = {}
        for v in d.vertices:
            if abs(v.co.x) < .12 * size.x:
                b = round(U(v.co) * 40)
                top[b] = max(top.get(b, -9), v.co.z)
        for i in range(5, 27, 2):
            if i in top:
                y = mn.y + i / 40 * size.y; hh = .1 * size.z * (1 - abs(i - 13) / 18)
                pyramid(bm, Vector((0, y, top[i] - .01)), .05 * size.x, 0, Vector((0, .05 * size.y, hh)), 1)
        bm.to_mesh(d); bm.free()
    elif KIND == "jackal":
        pal = [("Coat", "c69353"), ("Saddle", "4f4237"), ("Cream", "efdcb6"), ("Leg", "d8ac6c"), ("Dark", "1c1612")]
        for p, c in zip(d.polygons, tc):
            u, h, l = U(p.center), Hh(p.center), lum(c)
            if u < .025 or (l < .07 and u < .2): k = 4
            elif u > .94: k = 4
            elif h > .6 and .24 < u < .84 and p.normal.z > .25: k = 1
            elif p.normal.z < -.3 and .1 < u < .85: k = 2
            elif u < .2 and h < .8 and p.normal.z < .1 and abs(p.normal.x) < .5: k = 2
            elif h < .26: k = 3
            else: k = 0
            assign.append(k)
        apply_slots(me, pal, assign)
    elif KIND == "lynx":
        pal = [("Coat", "b8915f"), ("Spot", "6e5038"), ("Cream", "efe3cc"), ("Dark", "17120f")]
        LS = float(np.percentile([lum(c) for c in tc], 28))
        for p, c in zip(d.polygons, tc):
            u, h, l = U(p.center), Hh(p.center), lum(c)
            if any(i in tip for i in p.vertices) and u > .6: k = 3
            elif u < .03: k = 3
            else:
                hh, ll, ss = colorsys.rgb_to_hls(*[float(x) for x in c])
                if (p.normal.z < -.35 and .12 < u < .75) or (u < .16 and h < .78 and p.normal.z < 0 and abs(p.normal.x) < .6): k = 2
                elif lum(c) < LS and u > .06: k = 1
                else: k = 0
            assign.append(k)
        apply_slots(me, pal, assign)
        # kulak puskullari
        bm = bmesh.new(); bm.from_mesh(d)
        for side in (-1, 1):
            vs = [v for v in d.vertices if v.co.x * side > 0 and U(v.co) < .25]
            t = max(vs, key=lambda v: v.co.z)
            pyramid(bm, t.co + Vector((0, 0, -.01)), .022 * size.x, 0, Vector((side * .01, .01, .16 * size.z)), 3)
        bm.to_mesh(d); bm.free()

# ---- yuz: goz ve burun (duz renkte kaybolmasin diye ayri parca) ----
if KIND in ("jackal", "lynx", "boar"):
    d = me.data
    mn, mx = frame(me); size = mx - mn
    if "Eye" not in [m.name for m in d.materials]:
        d.materials.append(make_mat("Eye", "141019", .4)); d.materials.append(make_mat("Glint", "ffffff", .3))
    EYE = len(d.materials) - 2; GL = EYE + 1
    DARK = [i for i, m in enumerate(d.materials) if m.name in ("Dark", "Hoof")][0]
    from mathutils.bvhtree import BVHTree
    vs = [v.co.copy() for v in d.vertices]
    tree = BVHTree.FromPolygons(vs, [list(p.vertices) for p in d.polygons])
    lo, hi = {"jackal": (.5, 1), "lynx": (.5, 1), "boar": (.12, .7)}[KIND]
    headv = [c for c in vs if lo < (c.z - mn.z) / size.z < hi and (c.y - mn.y) / size.y < .3]
    tip = min(headv, key=lambda c: c.y)
    bm = bmesh.new(); bm.from_mesh(d)
    def blob(center, n, r_side, r_up, depth, mat):
        """Yuzeye yapisik basik elips: n yuzey normali yonunde ince."""
        n = n.normalized(); up = Vector((0, 0, 1)); t1 = up.cross(n)
        if t1.length < 1e-4: t1 = Vector((1, 0, 0))
        t1.normalize(); t2 = n.cross(t1).normalized()
        r = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)
        for v in r["verts"]:
            q = v.co.copy(); v.co = center + t1 * q.x * r_side + t2 * q.y * r_up + n * q.z * depth
        for f in {f for v in r["verts"] for f in v.link_faces}: f.material_index = mat
    L = size.y
    ey, ez, er, nr = {"jackal": (.12, .035, .018, .016), "lynx": (.075, .045, .019, .015), "boar": (.15, .11, .017, 0)}[KIND]
    if nr:
        hit = tree.ray_cast(tip + Vector((0, -1, 0)), Vector((0, 1, 0)))
        np_, nn = (hit[0], hit[1]) if hit[0] else (tip, Vector((0, -1, 0)))
        blob(np_, nn, nr * L, nr * .8 * L, nr * .7 * L, DARK)
    for side in (-1, 1):
        y = tip.y + ey * L; z = tip.z + ez * L
        hit = tree.ray_cast(Vector((side * 2, y, z)), Vector((-side, 0, 0)))
        if not hit[0]: continue
        pt, nrm = hit[0], hit[1]
        blob(pt + nrm * .002, nrm, er * L, er * .8 * L, er * .35 * L, EYE)
        blob(pt + nrm * (er * .3 * L) + Vector((0, -.25, .35)) * er * L, nrm, er * .3 * L, er * .3 * L, er * .2 * L, GL)
    bm.to_mesh(d); bm.free()

# ------------------------------------------------------------------------------------------------
if KIND == "eagle":
    arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
    root = arm
    while root.parent: root = root.parent
    tc = tex_colors(me)
    # renkleri yuzlere yaz, sonra sadelestir (10k -> ~2.5k ucgen)
    pal = [("Body", "553621"), ("Wing", "3a281b"), ("Gold", "cf9b45"), ("Dark", "1d1410"), ("Beak", "f0b43a")]
    assign = []
    for c in tc:
        hh, ll, ss = colorsys.rgb_to_hls(*[float(x) for x in c])
        l = lum(c)
        if l < .16: k = 3
        elif ss > .45 and .1 < hh < .17 and l > .45: k = 4
        elif l > .62 and ss < .3: k = 2
        elif ss > .35 and hh < .1: k = 0
        else: k = 1
        assign.append(k)
    apply_slots(me, pal, assign)
    mod = me.modifiers.new("dec", "DECIMATE"); mod.ratio = .26
    bpy.context.view_layer.objects.active = me
    # armature degistiricisinden once calissin
    while me.modifiers[0].name != "dec": bpy.ops.object.modifier_move_up(modifier="dec")
    bpy.ops.object.modifier_apply(modifier="dec")
    bpy.context.view_layer.update()
    mn, mx = frame(me, True); size = mx - mn
    span = max(size.x, size.y)
    s = 4.2 / span
    c = Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, (mn.z + mx.z) / 2))
    root.matrix_world = Matrix.Translation(Vector((0, 0, 1.2))) @ Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Scale(s, 4) @ Matrix.Translation(-c) @ root.matrix_world

# ------------------------------------------------------------------------------------------------
if KIND == "alpaca":
    arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
    root = arm
    while root.parent: root = root.parent
    cols = {"Main": "e6d2b0", "Main_Light": "f7eddc", "Main_Dark": "b38f66", "Muzzle": "5a463a", "Hooves": "2b231d", "Eyes_Black": "141019", "Eyes_White": "ffffff"}
    for n, h in cols.items():
        m = bpy.data.materials.get(n)
        if m:
            b = m.node_tree.nodes["Principled BSDF"]
            b.inputs["Base Color"].default_value = lin(h); b.inputs["Roughness"].default_value = .82
    bpy.context.view_layer.update()
    mn, mx = frame(me); size = mx - mn
    s = 3.3 / size.z
    c = Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))
    root.matrix_world = Matrix.Scale(s, 4) @ Matrix.Translation(-c) @ root.matrix_world
    bpy.context.view_layer.update()
    mn, mx = frame(me); size = mx - mn
    # annenin kilim ortusu: sirtta, yanlara sarkan, seritli (altin / kirmizi / turkuaz / krem)
    mw = me.matrix_world
    pts = [mw @ v.co for v in me.data.vertices]
    ys = [p.y for p in pts]
    head_y = min(ys); tail_y = max(ys)
    body = [p for p in pts if head_y + .45 * (tail_y - head_y) < p.y < head_y + .85 * (tail_y - head_y)]
    back_z = max(p.z for p in body); half_w = max(abs(p.x) for p in body if p.z > back_z - .35)
    y0 = head_y + .5 * (tail_y - head_y); y1 = head_y + .78 * (tail_y - head_y)
    stripes = ["c8362b", "f2c14e", "1f8e8a", "f7eddc", "1f8e8a", "f2c14e", "c8362b"]
    mats = [make_mat("Kilim_" + h, h, .9) for h in stripes]
    bm = bmesh.new()
    N = len(stripes)
    prof = []  # x,z kesiti: yanlardan sarkan ortu
    for t in np.linspace(-1, 1, 9):
        a = t * math.pi * .5
        prof.append((math.sin(a) * (half_w + .05), back_z + .05 - (1 - math.cos(a)) * .55))
    for si in range(N):
        ya = y0 + (y1 - y0) * si / N; yb = y0 + (y1 - y0) * (si + 1) / N
        for (xa, za), (xb, zb) in zip(prof, prof[1:]):
            vs = [bm.verts.new((xa, ya, za)), bm.verts.new((xb, ya, zb)), bm.verts.new((xb, yb, zb)), bm.verts.new((xa, yb, za))]
            f = bm.faces.new(vs); f.material_index = si
            # kalinlik: alt yuz
            vs2 = [bm.verts.new((v.co.x * .97, v.co.y, v.co.z - .03)) for v in reversed(vs)]
            bm.faces.new(vs2).material_index = si
    # puskuller: alt kenarda
    for side in (-1, 1):
        for i in range(6):
            y = y0 + (y1 - y0) * (i + .5) / 6
            x, z = prof[0 if side < 0 else -1]
            pyramid(bm, Vector((x, y, z)), .035, 0, Vector((0, 0, -.14)), (i % 3) * 3 % N)
    blanket = bpy.data.meshes.new("Kilim"); bm.to_mesh(blanket); bm.free()
    for m in mats: blanket.materials.append(m)
    ob = bpy.data.objects.new("Kilim", blanket); bpy.context.scene.collection.objects.link(ob)
    for p in blanket.polygons: p.use_smooth = False

# ------------------------------------------------------------------------------------------------
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=DST, export_format="GLB", export_animations=True, export_materials="EXPORT")
mn, mx = frame(me)
print("DONE", KIND, "tris", sum(len(p.vertices) - 2 for p in me.data.polygons), "size", [round(v, 2) for v in (mx - mn)])
