"""Gunes Kapisi v2 - mevcut SunGate silueti korunur, oyunun kendi Blender yardimcilariyla zenginlestirilir.
python3 -I gate_v2.py <cikti_klasoru> [eski|yeni]
Cikti: SunGate.glb, SunGate.pack.json (oyunun rpPacked bicimi: [kose sayisi, base64])
"""
import sys, os, json, struct, base64
OUT = sys.argv[1]
MODE = sys.argv[2] if len(sys.argv) > 2 else "yeni"
os.makedirs(OUT, exist_ok=True)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "helpers.py")).read())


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
    json.dump([len(tags), base64.b64encode(vertices + struct.pack('<%dH' % len(idx), *idx)).decode()], open(f'{OUT}/{name}.pack.json', 'w'))
    print('MODEL', name, 'tris', len(idx) // 3, 'verts', len(tags))
    return ob


begin()
# ---------------- mevcut tasarim (environment.py ile ayni) ----------------
for s in [-1, 1]:
    x = 2.12 * s
    for z, h, w, c in [(0, .25, 1.36, 1), (.25, .16, 1.21, 4), (.41, .72, 1, 2), (1.13, .71, 1, 3), (1.84, .11, 1.09, 4), (1.95, .12, 1.14, 6), (2.07, .21, 1.28, 4)]:
        box((x, 0, z + h * .5), (w, w, h), sand[c] if c < 6 else teal[1], min(.054, h * .22))
    for d in (-1, 1):
        for j in range(3): diamond((x, d * .505, .61 + j * .29), .104, .082, ivory, .057, pi if d == 1 else 0)
for j in range(15):
    a = pi * j / 15 + .003; b = pi * (j + 1) / 15 - .003
    rows = []
    for t in [a, b]:
        rows.append([(r * cos(t), y, 2.258 + r * sin(t)) for r, y in [(1.645, -.48), (2.545, -.48), (2.62, -.403), (2.62, .403), (2.545, .48), (1.645, .48), (1.58, .399), (1.58, -.399)]])
    bands(rows, lambda i, k, j=j: sand[[3, 4, 3, 2, 4][(min(j, 14 - j) + int(k == 2)) % 5]])

if MODE == "eski":
    for sign in [-1, 1]:
        for j in range(12):
            a = tau * j / 12
            stem((.318 * cos(a), sign * .537, 4.36 + .318 * sin(a)), (.565 * cos(a), sign * .537, 4.36 + .565 * sin(a)), .077, .012, gold[2], 4)
        lathe((0, sign * .47, 4.36), [(0, .411), (.071, .403), (.09, .372), (.11, .329), (.147, .298), (.193, .246)], [gold[0], gold[2], gold[3], teal[0], teal[3]], 16, axis=(0, sign, 0))
    agave(-1.88, -.591, 0, .28); agave(2.37, -.68, 0, .23)
else:
    # ---------------- v2 eklemeler ----------------
    # 1) kemer yuzune kilim baklavalari (her tas araliginda turkuaz/altin)
    for j in range(1, 15, 2):
        t = pi * j / 15
        for d in (-1, 1):
            r = 2.1
            diamond((r * cos(t), d * .49, 2.258 + r * sin(t)), .15, .11, teal[3] if j % 4 == 1 else gold[2], .05, pi if d == 1 else 0)
    # 2) sutunlara kilim bandi: koyu turkuaz serit + altin/fildisi baklava dizisi
    for s in [-1, 1]:
        x = 2.12 * s
        box((x, 0, 1.49), (1.035, 1.035, .2), teal[1], .03)
        for d in (-1, 1):
            for k in range(3):
                diamond((x - .3 + k * .3, d * .52, 1.49), .085, .085, [gold[2], ivory, gold[2]][k], .03, pi if d == 1 else 0)
        # sutun ustu kucuk kubbe + ates (mesale tasi)
        lathe((x, 0, 2.28), [(0, .5), (.12, .5), (.2, .36), (.32, .18), (.4, .05)], [sand[3], gold[1], gold[2], gold[3]], 8)
        lathe((x, 0, 2.62), [(0, .13), (.18, .16), (.42, .05)], [coral[3], coral[4], 'fff7d6'], 6, phase=.4)
        # puskuller (on yuze asili)
        for k, dx in enumerate((-.32, 0, .32)):
            px = x + dx
            stem((px, -.56, 1.95), (px, -.6, 1.48 - .08 * (k == 1)), .03, .03, gold[1], 4)
            lathe((px, -.6, 1.3 - .08 * (k == 1)), [(0, .02), (.06, .09), (.2, .06), (.22, .01)], [coral[2], coral[1], gold[2]], 6)
    # 3) buyuk gunes: iki sira isin + turkuaz goz
    for sign in [-1, 1]:
        for j in range(16):
            a = tau * j / 16
            L = .78 if j % 2 == 0 else .64
            stem((.36 * cos(a), sign * .54, 4.4 + .36 * sin(a)), (L * cos(a), sign * .54, 4.4 + L * sin(a)), .085 if j % 2 == 0 else .06, .012, gold[2] if j % 2 == 0 else coral[2], 4)
        lathe((0, sign * .47, 4.4), [(0, .45), (.07, .44), (.09, .41), (.11, .36), (.15, .32), (.2, .26), (.24, .14)], [gold[0], gold[2], gold[3], teal[0], teal[2], teal[4]], 16, axis=(0, sign, 0))
    # 4) asili kilim parcasi (kemerin tepesinden)
    kw, ktop, kbot = 1.0, 3.62, 2.42
    rows_x = [-kw / 2 + i * kw / 6 for i in range(7)]
    rows_z = [ktop - i * (ktop - kbot) / 8 for i in range(9)]
    pal = ['bd3340', 'f35655', 'ffd67c', '108c89', 'fff3d5']
    for i in range(6):
        for k in range(8):
            cx = (rows_x[i] + rows_x[i + 1]) / 2; cz = (rows_z[k] + rows_z[k + 1]) / 2
            dd = abs(cx) / (kw / 2) + abs(cz - (ktop + kbot) / 2) / ((ktop - kbot) / 2)
            c = pal[4] if dd < .3 else pal[3] if dd < .55 else pal[2] if dd < .75 else pal[1] if (i + k) % 2 else pal[0]
            if k in (0, 7): c = pal[3]
            y = -.26 + .015 * sin(i * 1.3)
            face([(rows_x[i], y, rows_z[k]), (rows_x[i + 1], y, rows_z[k]), (rows_x[i + 1], y, rows_z[k + 1]), (rows_x[i], y, rows_z[k + 1])], c)
            face([(rows_x[i], y + .02, rows_z[k + 1]), (rows_x[i + 1], y + .02, rows_z[k + 1]), (rows_x[i + 1], y + .02, rows_z[k]), (rows_x[i], y + .02, rows_z[k])], c)
    box((0, -.26, ktop + .06), (1.15, .09, .09), gold[1], .02)
    for x in (-.5, .5): stem((x, -.26, ktop + .06), (x * .2, -.3, 3.84), .02, .02, gold[1], 4)
    for i in range(7):
        x = -kw / 2 + i * kw / 6
        stem((x, -.25, kbot), (x, -.25, kbot - .16), .02, .008, ['ffd67c', 'f35655'][i % 2], 4)
    # 5) gecit perdesi: alttan turkuaz, yukarida krem isilti (kemer icini doldurur)
    def vcol(z):
        t = max(0., min(1., (z - .5) / 3.2))
        stops = ['38beb0', '6fd7c2', 'a8ecd6', 'e3f8e6', 'fff3c9']
        return stops[min(4, int(t * 4.999))]
    for d in (-1, 1):
        n = 15
        for j in range(n):
            a = pi * j / n; b = pi * (j + 1) / n
            for ring in range(4):
                r0 = 1.58 * (1 - ring / 4); r1 = 1.58 * (1 - (ring + 1) / 4)
                p = [(r0 * cos(a), d * .03, 2.258 + r0 * sin(a)), (r0 * cos(b), d * .03, 2.258 + r0 * sin(b)), (r1 * cos(b), d * .03, 2.258 + r1 * sin(b)), (r1 * cos(a), d * .03, 2.258 + r1 * sin(a))]
                zc = sum(q[2] for q in p) / 4
                face(p if d == -1 else p[::-1], vcol(zc))
        for k in range(5):
            z0 = .5 + k * (2.258 - .5) / 5; z1 = .5 + (k + 1) * (2.258 - .5) / 5
            q = [(-1.58, d * .03, z0), (1.58, d * .03, z0), (1.58, d * .03, z1), (-1.58, d * .03, z1)]
            face(q if d == -1 else q[::-1], vcol((z0 + z1) / 2))
    # 6) on basamaklar + kenar bitkileri
    box((0, -.95, .07), (3.4, .9, .14), sand[2], .04)
    box((0, -.7, .2), (3.0, .5, .14), sand[3], .04)
    for k in range(5):
        diamond((-1.2 + k * .6, -1.405, .07), .05, .07, [teal[3], gold[2]][k % 2], .02)
    agave(-2.9, -.75, 0, .3); agave(3.0, -.62, 0, .25)

save('SunGate')
