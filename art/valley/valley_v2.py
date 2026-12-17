"""Sisli Vadi icin yeni sahne parcalari (oyunun kendi yardimcilari + Quaternius kayasi).
python3 -I valley_v2.py <cikti_klasoru> <quaternius_rock.glb>
Uretilenler (her biri GLB + oyunun rpPacked bicimi):
  MossRock   : Quaternius kayasi, koseli golgelendirme, ustu yosunlu (vadi paleti)
  Fern       : egrelti kumesi
  Mushrooms  : mantar kumesi (kirmizi/krem, fildisi benekli)
  MossLog    : devrik yosunlu kutuk
  Wildflower : kir cicegi kumesi
"""
import sys, os, json, struct, base64
OUT, ROCK = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
exec(open("/home/claude/gate/helpers.py").read())
moss = ['3f6b58', '679477', '8fb877', '9bc982', 'c3df9a']
stone = ['3b4258', '444e69', '596786', '788da4', 'a3bfbe']
bark = ['4a2f2a', '6b4234', '8a5a3e', 'b07a52']


def pack_and_export(name, obdata):
    obdata.materials.clear(); obdata.materials.append(mat)
    obdata.update(); obdata.calc_loop_triangles()
    ob = bpy.data.objects.new(name, obdata); scene.collection.objects.link(ob)
    for o in scene.objects: o.select_set(o == ob)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{name}.glb', export_format='GLB', use_selection=True, export_animations=False, export_vertex_color='ACTIVE', export_materials='EXPORT')
    col = obdata.color_attributes['Col']
    tags = {}; vertices = bytearray(); idx = []
    for tri in obdata.loop_triangles:
        for v, l in zip(tri.vertices, tri.loops):
            x, y, z = obdata.vertices[v].co
            nx, ny, nz = obdata.polygons[tri.polygon_index].normal
            rgb = [round(t * 255) for t in col.data[l].color_srgb[:3]]
            vert = struct.pack('<hhhbbbBBB', round(x * 3000), round(z * 3000), -round(y * 3000), round(nx * 127), round(nz * 127), -round(ny * 127), *rgb)
            if vert not in tags: tags[vert] = len(tags); vertices.extend(vert)
            idx.append(tags[vert])
    json.dump([len(tags), base64.b64encode(vertices + struct.pack('<%dH' % len(idx), *idx)).decode()], open(f'{OUT}/{name}.pack.json', 'w'))
    print('MODEL', name, 'tris', len(idx) // 3, 'verts', len(tags))
    scene.collection.objects.unlink(ob)


def save(name):
    obdata = bpy.data.meshes.new(name)
    obdata.from_pydata(pts, [], faces); obdata.update()
    col = obdata.color_attributes.new(name='Col', type='BYTE_COLOR', domain='CORNER')
    for p, c in zip(obdata.polygons, colors):
        for l in p.loop_indices: col.data[l].color = linear(c)
    bm = bmesh.new(); bm.from_mesh(obdata); bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.00003)
    bm.to_mesh(obdata); bm.free()
    pack_and_export(name, obdata)


# ---------- MossRock: Quaternius kayasi ----------
bpy.ops.import_scene.gltf(filepath=ROCK)
src = [o for o in bpy.context.scene.objects if o.type == 'MESH'][0]
dg = bpy.context.evaluated_depsgraph_get()
m = src.evaluated_get(dg).to_mesh()
M = src.matrix_world
begin()
zs = [(M @ v.co).z for v in m.vertices]
zmin, zmax = min(zs), max(zs)
S = 1.0 / (zmax - zmin)  # 1 birim yukseklik (oyunda boyutla olceklenir)
cx = sum((M @ v.co).x for v in m.vertices) / len(m.vertices)
cy = sum((M @ v.co).y for v in m.vertices) / len(m.vertices)
for p in m.polygons:
    ps = [((M @ m.vertices[i].co) - V((cx, cy, zmin))) * S for i in p.vertices]
    n = (M.to_3x3() @ p.normal).normalized()
    hz = sum(q.z for q in ps) / len(ps)
    rnd = (hash((round(ps[0].x, 3), round(ps[0].y, 3))) % 100) / 100
    if n.z > .62 and hz > .35:
        c = moss[1 + int(rnd * 3)]
    elif n.z > .35 and hz > .55:
        c = moss[int(rnd * 2)]
    else:
        c = stone[min(4, max(0, int(hz * 3.2 + n.z * 1.3 + rnd * .9)))]
    face(ps, c)
src.evaluated_get(dg).to_mesh_clear()
for o in list(bpy.context.scene.objects): bpy.data.objects.remove(o, do_unlink=True)
save('MossRock')

# ---------- Fern ----------
begin()
for k in range(8):
    a = k * tau / 8 + .2 * sin(k * 3)
    d = V((cos(a), sin(a), 0)); side = V((-sin(a), cos(a), 0))
    L = .95 + .25 * sin(k * 2.3)
    prev = None
    for i in range(7):
        t = i / 6
        p = d * L * t + V((0, 0, .75 * sin(t * pi * .8) - .1 * t))
        w = .14 * sin(t * pi) + .02
        c = moss[1 + (i + k) % 3] if i < 6 else moss[4]
        if prev is not None:
            pp, pw = prev
            face([pp - side * pw, p - side * w, p + side * w, pp + side * pw], c)
            face([pp + side * pw, p + side * w, p - side * w, pp - side * pw], c)
            for sgn in (-1, 1):
                tip = (pp + p) / 2 + side * sgn * (w + .1) + V((0, 0, -.04))
                face([pp + side * sgn * pw * .5, p + side * sgn * w * .5, tip], moss[(i + 2) % 5])
                face([tip, p + side * sgn * w * .5, pp + side * sgn * pw * .5], moss[(i + 2) % 5])
        prev = (p, w)
save('Fern')

# ---------- Mushrooms ----------
begin()
for x, y, h, r, cap in [(0, 0, .5, .3, 'd8473d'), (.32, .14, .32, .2, 'ef6a4c'), (-.26, .2, .27, .16, 'fff1d6'), (.12, -.3, .22, .13, 'd8473d')]:
    lathe((x, y, 0), [(0, .055 * r / .3 + .03), (h * .85, .045 * r / .3 + .025)], ['fff3dc', 'f1dfc4'], 6)
    lathe((x, y, h * .78), [(0, r * .25), (.02, r), (.06, r * 1.02), (.14 * r / .3, r * .8), (.22 * r / .3, r * .45), (.26 * r / .3, .02)], ['e9d6bd', cap, cap, cap, cap], 8, phase=x)
    if cap != 'fff1d6':
        for j in range(5):
            a = j * tau / 5 + x
            q = V((x + .62 * r * cos(a), y + .62 * r * sin(a), h * .78 + .16 * r / .3))
            lathe(q, [(0, .045 * r / .3), (.012, .04 * r / .3)], 'fff3d5', 5)
save('Mushrooms')

# ---------- MossLog ----------
begin()
L = 2.4
lathe((-L / 2, 0, .27), [(0, .26), (L * .02, .28), (L * .5, .3), (L * .98, .27), (L, .24)], [bark[2], bark[1], bark[2], bark[1]], 8, axis=(1, 0, 0), irreg=.06)
for x0 in (-L / 2, L / 2):
    s = -1 if x0 < 0 else 1
    lathe((x0, 0, .27), [(0, .24), (.004, .17), (.008, .1)], ['d9a56e', 'efc58b', 'c98c55'], 8, axis=(s, 0, 0))
for i in range(6):
    x = -L / 2 + .25 + i * .38
    lathe((x, .02 * sin(i), .5), [(0, .17), (.05, .2), (.09, .1)], [moss[2], moss[3], moss[4]], 6, phase=i, irreg=.15)
stem((.5, .05, .4), (.75, -.25, .95), .06, .03, bark[1], 5)
agave(-.6, .45, 0, .2); agave(.8, -.4, 0, .18)
save('MossLog')

# ---------- Wildflower ----------
begin()
fl = ['fff3d5', 'ffd67c', 'f35655', 'b9a3ff']
for k in range(9):
    a = k * 2.4; r = .12 + .05 * k
    base = V((r * cos(a), r * sin(a), 0))
    top = base + V((.08 * cos(a), .08 * sin(a), .38 + .12 * sin(k * 1.7)))
    stem(base, top, .015, .012, moss[1], 4)
    c = fl[k % 4]
    for j in range(5):
        b = j * tau / 5 + k
        tip = top + V((.09 * cos(b), .09 * sin(b), .02))
        side = V((-sin(b), cos(b), 0)) * .035
        face([top, tip - side, tip + side], c); face([top, tip + side, tip - side], c)
    lathe(top, [(0, .025), (.02, .02)], 'ffcf5a' if c != 'ffd67c' else 'e48b44', 5)
for j in range(5):
    a = j * 1.3
    stem((.3 * cos(a), .3 * sin(a), 0), (.42 * cos(a), .42 * sin(a), .25), .03, .005, moss[2 + j % 2], 3)
save('Wildflower')
