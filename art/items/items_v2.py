"""Rushpaca toplanabilirler v2: Kehribar, Kalkan, Depar, Uclu, Yun (Wool).
Oyunun eski modelleriyle ayni olcek, ayni merkez ve ayni yon (qs() donusumleri degismeden calisir).
blender yok; bpy modulu ile:  python3 -I items_v2.py <cikti>
Cikti: <ad>.glb + <ad>.bin (oyunun paket bicimi) + ozet.json
"""
import sys, os, json, struct, base64
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "helpers.py")).read())
random.seed(911)
summary = {}


def save(name):
    obdata = bpy.data.meshes.new(name)
    obdata.from_pydata(pts, [], faces); obdata.update()
    col = obdata.color_attributes.new(name='Col', type='BYTE_COLOR', domain='CORNER')
    for p, c in zip(obdata.polygons, colors):
        for l in p.loop_indices: col.data[l].color = linear(c)
    bm = bmesh.new(); bm.from_mesh(obdata); bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.00003)
    bm.to_mesh(obdata); bm.free()
    obdata.materials.append(mat)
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
    open(f'{OUT}/{name}.bin', 'wb').write(vertices + struct.pack('<%dH' % len(idx), *idx))
    summary[name] = [len(tags), len(idx) // 3]
    print('MODEL', name, 'tris', len(idx) // 3, 'verts', len(tags))
    bpy.data.objects.remove(ob)


def ring_rows(profile, n, twist=0., phase=0., center=(0, 0, 0)):
    """Lathe satirlari; her satir yarim adim dondurulerek fasetli (kesme tas) gorunum verir."""
    c = V(center); rows = []
    for k, (z, r) in enumerate(profile):
        ph = phase + (k % 2) * twist * pi / n
        rows.append([c + V((r * cos(i * tau / n + ph), r * sin(i * tau / n + ph), z)) for i in range(n)])
    return rows


# ---------------- KEHRIBAR: fasetli bal damlasi, ortasinda ince kilim kusagi ----------------
begin()
amb = ['8f3a12', 'c4581a', 'e57b22', 'f79a2e', 'ffbb4d', 'ffd77d', 'fff0c2']
prof = [(0, .0), (.07, .17), (.2, .33), (.38, .42), (.55, .43), (.70, .385), (.84, .30), (.97, .19), (1.08, .085), (1.16, .0)]
rows = ring_rows(prof, 8, twist=1, phase=pi / 8)
def ambcol(i, j):
    # alt koyu, ust acik; komsu fasetler bir ton farkli -> isilti
    base = min(6, max(0, round(i * .72) + (j % 2)))
    if i in (6, 7) and j in (1, 2): return amb[6]        # parlama fasetleri
    return amb[base]
for i, (a, b) in enumerate(zip(rows, rows[1:])):
    for j in range(8):
        t = (j + 1) % 8
        face([a[j], a[t], b[t]], ambcol(i, j)); face([a[j], b[t], b[j]], ambcol(i, j + 1))
# kusak: altin halka + turkuaz/krem baklavalar (eski kimlik korunur)
lathe((0, 0, 0), [(.47, .438), (.50, .452), (.58, .452), (.61, .438)], [gold[2], gold[3], gold[2]], 16, closed=False)
for i in range(8):
    a = i * pi / 4 + pi / 8
    for k, c in enumerate([teal[2], ivory]):
        d = .455 + .02 * k
        diamond((sin(a) * d, -cos(a) * d, .54), .085 - .03 * k, .07 - .027 * k, c, .02, a)
# icte donmus kucuk tohum (kehribar icinde hapsolmus) - ust fasetten gorunur
lathe((0, 0, .72), [(-.06, .0), (0, .07), (.06, .0)], ['5a2a12', '7a3a16'], 5)
save('Amber')

# ---------------- JETONLAR: sekizgen rozet + kabarik 3B amblem ----------------
def token_base(cs):
    # 8 kenarli kalin rozet (eskisinden 1.6 kat derin), cift altin kenar, arka yuz koyu
    lathe((0, .2, 1), [(0, .82), (.05, .985), (.20, 1.0), (.27, .975), (.30, .92), (.305, .86), (.29, .82)],
          [gold[1], cs[0], gold[2], gold[3], cs[2], cs[0]], 8, phase=pi / 8, axis=(0, -1, 0))
    lathe((0, -.1, 1), [(0, .80), (.012, .802)], cs[1], 8, phase=pi / 8, axis=(0, -1, 0))
    # ic kilim halkasi: 16 kucuk baklava, renk sirasi altin/krem
    for j in range(16):
        a = j * pi / 8
        diamond((.69 * sin(a), -.12, 1 + .69 * cos(a)), .055, .05, gold[3] if j % 2 else ivory, .03, 0)

def slab(outline, y0, depth, top, side, bev=.05):
    """XZ duzleminde bir sekli -Y yonune kabartir; ust yuz biraz kucultulmus (pah)."""
    ring = [V((x, y0, 1 + z)) for x, z in outline]
    if sum(v.x * u.z - u.x * v.z for v, u in zip(ring, ring[1:] + ring[:1])) < 0: ring.reverse()
    cx = sum(p.x for p in ring) / len(ring); cz = sum(p.z for p in ring) / len(ring)
    topr = [V((cx + (p.x - cx) * (1 - bev), y0 - depth, cz + (p.z - cz) * (1 - bev))) for p in ring]
    face(topr, top)
    for j, p in enumerate(ring):
        q = ring[j - 1]; face([p, q, topr[j - 1], topr[j]], side)

# KALKAN: kalkan silueti korunur ama kalin, pahli ve kilim desenli
begin()
cs = ['13667a', '1599a7', '40d2c2']
token_base(cs)
sh = [(0, .6), (-.5, .43), (-.43, -.19), (-.28, -.41), (0, -.6), (.28, -.41), (.43, -.19), (.5, .43)]
slab([(x * 1.08, z * 1.08) for x, z in sh], -.11, .07, gold[2], gold[0], 0)
slab(sh, -.18, .16, ivory, 'e8d6b4', .07)
inner = [(x * .62, z * .62 - .02) for x, z in sh]
slab(inner, -.34, .05, '2fb7b8', '1599a7', .1)
diamond((0, -.41, .99), .16, .12, coral[1], .05)
diamond((0, -.44, .99), .07, .055, gold[3], .03)
for s_ in (-1, 1):
    diamond((s_ * .17, -.41, 1.2), .06, .045, gold[2], .03)
    diamond((s_ * .15, -.41, .76), .06, .045, gold[2], .03)
save('Shield')

# DEPAR: kalin simsek + iki krem kanat (yel gibi hiz)
begin()
cs = ['b23528', 'f24936', 'ff9660']
token_base(cs)
bolt = [(.2, .62), (-.36, -.02), (-.05, -.02), (-.2, -.62), (.38, .08), (.07, .08)]
slab([(x * 1.02, z * 1.02) for x, z in bolt], -.11, .07, gold[1], gold[0], 0)
slab(bolt, -.18, .2, ivory, 'ffd7a8', .08)
for s_ in (-1, 1):  # hiz cizgileri: bolt'un arkasinda uc krem serit
    for k in range(3):
        z = .3 - k * .22; x0 = s_ * (.36 + .04 * k)
        slab([(x0, z + .035), (x0 + s_ * (.24 - .05 * k), z + .035), (x0 + s_ * (.24 - .05 * k), z - .035), (x0, z - .035)], -.12, .05, 'ffd7a8', gold[1], 0)
save('Dash')

# UCLU: uc gercek su damlasi (lathe), ortadaki onde ve buyuk
begin()
cs = ['583285', '9057d4', 'de97ff']
token_base(cs)
for k, (x, z, sc_) in enumerate([(-.38, -.05, .8), (0, .05, 1.0), (.38, -.05, .8)]):
    y = -.2 - .08 * (k == 1)
    o = V((x, y, 1 + z - .42 * sc_))
    lathe(o, [(0, .0, .0), (.03 * sc_, .17 * sc_, .1 * sc_), (.1 * sc_, .27 * sc_, .15 * sc_), (.21 * sc_, .3 * sc_, .17 * sc_), (.34 * sc_, .26 * sc_, .15 * sc_), (.49 * sc_, .17 * sc_, .1 * sc_), (.64 * sc_, .08 * sc_, .05 * sc_), (.8 * sc_, .0, .0)],
          ['7cc8ef', '9ad8f5', 'd8f2ff', 'ffffff', 'e6f7ff', 'c4ecff', 'b9e9ff'], 10)
    diamond((x - .08 * sc_, y - .17 * sc_, 1 + z - .1 * sc_), .07 * sc_, .045 * sc_, 'ffffff', .015)
save('Triple')

# ---------------- YUN YUMAGI (Wool): sarilmis iplik bantlari + yere uzanan ip ----------------
begin()
wc = ['f3dcc0', 'fff0d9', 'fffaf0', 'e7c8a6']
R = .52; c0 = V((0, 0, .5))
lathe(c0, [(-R, 0), (-R * .87, R * .5), (-R * .5, R * .87), (0, R), (R * .5, R * .87), (R * .87, R * .5), (R, 0)],
      lambda i, j: wc[(i + j) % 3], 12)
# sargi bantlari: farkli eksenlerde buyuk daireler, her biri ince "iplik" demeti
for ax, phase in [((1, 0, 0), 0), ((0, 1, .4), .6), ((.7, -.4, 1), 1.2), ((-.5, .8, .3), 2.0), ((.3, .3, -1), 2.7)]:
    axis = V(ax).normalized(); u = axis.orthogonal().normalized(); w = axis.cross(u)
    for strand in range(2):
        rr = R + .018 + .012 * strand
        off = (strand - .5) * .07
        prev = None
        for i in range(19):
            a = i * tau / 18 + phase
            p = c0 + (u * cos(a) + w * sin(a)) * sqrt(max(0, rr * rr - off * off)) + axis * off
            if prev is not None: stem(prev, p, .03, .03, (teal[3] if phase == 1.2 else wc[(strand + 1) % 4]), 4)
            prev = p
# serbest ip ucu: toptan yere inip kivrilan
prev = c0 + V((.45, -.2, -.15))
for i in range(1, 9):
    p = V((.55 + i * .11, -.25 - .14 * sin(i * .9), .04 + .02 * (i % 2)))
    stem(prev, p, .035, .035, wc[1], 5); prev = p
# annenin isareti: tepede kucuk turkuaz ilmek (kilimdeki ipin rengi)
for i in range(6):
    a = i * tau / 6; b = (i + 1) * tau / 6
    stem(c0 + V((.1 * cos(a), .1 * sin(a), R + .07 + .02 * sin(a))), c0 + V((.1 * cos(b), .1 * sin(b), R + .07 + .02 * sin(b))), .03, .03, teal[2], 4)
save('Wool')

json.dump(summary, open(f'{OUT}/ozet.json', 'w'))
