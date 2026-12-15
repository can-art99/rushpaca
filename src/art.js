import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import data from './meshes.json'
export const V = (...a) => new T.Vector3(...a),
  TAU = Math.PI * 2,
  { sin, cos, abs, pow, max, min, sqrt } = Math
export const clamp = (t, a = 0, b = 1) => max(a, min(b, t)),
  mix = (a, b, t) => a + (b - a) * t
export function ease(t) {
  t = clamp(t)
  return t * t * (3 - 2 * t)
}
export const randGen =
  (s = 1) =>
  () =>
    (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296
export function color(str) {
  if (Array.isArray(str)) return str
  let n = parseInt(str.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255)
}
export const tint = (c, f) => color(c).map((v) => v * f)
export const blend = (a, b, t) => color(a).map((v, i) => mix(v, color(b)[i], t))
export function place(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}
export function group(...a) {
  return place(a.shift(), new T.Group(), ...a)
}
export const mat = new T.ShaderMaterial()
export function geom(pos, idx) {
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
export function paint(g, c) {
  let p = g.attributes.position,
    col = new Float32Array(3 * p.count),
    cb = typeof c === 'function',
    base = cb ? null : color(c)
  for (let i = 0; i < p.count; i++) col.set(cb ? color(c(p.getX(i), p.getY(i), p.getZ(i), i)) : base, i * 3)
  g.setAttribute('color', new T.BufferAttribute(col, 3))
  return g
}
export function solid(parent, geo, c, x, y, z) {
  return place(parent, new T.Mesh(c ? paint(geo, c) : geo, mat), x, y, z)
}
export function ball(p, c, x, y, z, a, b = a, d = a, s = 12, h = Math.max(6, (s * 0.65) | 0)) {
  const o = solid(p, new T.SphereGeometry(1, s, h), c, x, y, z)
  o.scale.set(a, b, d)
  return o
}
export function box(p, c, x, y, z, a, b, d, r = 0.035, steps = 1) {
  return solid(p, r ? new RoundedBoxGeometry(a, b, d, steps, r) : new T.BoxGeometry(a, b, d), c, x, y, z)
}
export function cyl(p, c, x, y, z, r, h, b = r, s = 16) {
  return solid(p, new T.CylinderGeometry(r, b, h, s), c, x, y, z)
}
export function ring(p, c, x, y, z, r, t, s = 28, n = 7) {
  return solid(p, new T.TorusGeometry(r, t, n, s), c, x, y, z)
}
export function tube(p, c, points, r, seg = 12, n = 7) {
  return solid(
    p,
    new T.TubeGeometry(new T.CatmullRomCurve3(points.map((a) => V(...a))), seg, r, n),
    c,
    0,
    0,
    0,
  )
}
// Smooth cross-sections [height, half width, half depth, center x, center z].
export function loft(p, c, rows, s = 24, k = 1) {
  let pos = [],
    idx = []
  const curve = (a) => Math.sign(a) * pow(abs(a), k)
  rows.forEach(([y, x, z = x, dx = 0, dz = 0], j) => {
    for (let i = 0; i < s; i++) {
      let a = (i / s) * TAU
      pos.push(dx + curve(sin(a)) * x, y, dz + curve(cos(a)) * z)
      let r = j * s + i,
        t = j * s + ((i + 1) % s)
      if (j > 0) idx.push(r - s, t - s, r, t - s, t, r)
    }
  })
  return solid(p, geom(pos, idx), c, 0, 0, 0)
}
export function fromModel(name, passes = 1) {
  let [src, tri] = data[name],
    v = []
  for (let i = 0; i < src.length; i += 3) v.push(V(src[i], src[i + 1], src[i + 2]).multiplyScalar(0.0001))
  // Loop subdivision with shared edge vertices
  for (let k = 0; k < passes; k++) {
    const near = v.map(() => new Set()),
      edges = new Map(),
      out = [],
      w = v.map((x) => x.clone())
    function edge(a, b, c) {
      near[a].add(b)
      near[b].add(a)
      const id = min(a, b) * 100000 + max(a, b)
      if (!edges.has(id)) {
        edges.set(id, { i: w.length, c })
        w.push(v[a].clone().lerp(v[b], 0.5))
      } else {
        let e = edges.get(id)
        w[e.i].multiplyScalar(0.75).addScaledVector(v[c], 0.125).addScaledVector(v[e.c], 0.125)
      }
      return edges.get(id).i
    }
    for (let j = 0; j < tri.length; j += 3) {
      const [a, b, c] = tri.slice(j, j + 3),
        u = edge(a, b, c),
        m = edge(b, c, a),
        l = edge(c, a, b)
      out.push(a, u, l, u, b, m, m, c, l, u, m, l)
    }
    near.forEach((list, i) => {
      let n = list.size,
        b = n === 3 ? 3 / 16 : 3 / (8 * n)
      if (!n) return
      w[i].multiplyScalar(1 - n * b)
      list.forEach((j) => w[i].addScaledVector(v[j], b))
    })
    v = w
    tri = out
  }
  return geom(
    v.flatMap((x) => x.toArray()),
    tri,
  )
}
// Merge static parts in their parent's local coordinates, including per-vertex colours.
export function batch(p) {
  const pos = [],
    norm = [],
    col = [],
    idx = [],
    a = V(),
    n = new T.Matrix3(),
    m = new T.Matrix4()
  p.updateWorldMatrix(true, true)
  let inv = p.matrixWorld.clone().invert()
  p.traverse((o) => {
    if (!o.isMesh) return
    m.multiplyMatrices(inv, o.matrixWorld)
    n.getNormalMatrix(m)
    const g = o.geometry,
      attrs = g.attributes,
      off = pos.length / 3
    for (let i = 0; i < attrs.position.count; i++) {
      a.fromBufferAttribute(attrs.position, i).applyMatrix4(m)
      pos.push(a.x, a.y, a.z)
      a.fromBufferAttribute(attrs.normal, i).applyNormalMatrix(n)
      norm.push(a.x, a.y, a.z)
      col.push(attrs.color.getX(i), attrs.color.getY(i), attrs.color.getZ(i))
    }
    for (let i = 0; i < (g.index?.count ?? attrs.position.count); i++)
      idx.push(off + (g.index ? g.index.getX(i) : i))
  })
  const g = new T.BufferGeometry()
  g.setIndex(idx)
  for (let [key, arr] of [
    ['position', pos],
    ['normal', norm],
    ['color', col],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(arr, 3))
  p.clear()
  return solid(p, g, null)
}
