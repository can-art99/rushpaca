import * as T from 'three'
import {
  group,
  ball,
  cyl,
  loft,
  TAU,
  sin,
  cos,
  mix,
  blend,
  tint,
  max,
  min,
  geom,
  solid,
  batch,
  randGen,
  fromModel,
  paint,
} from './art'

export function garden(scene, terrain, rand = randGen(99128)) {
  const range = (a, b) => mix(a, b, rand()),
    choose = (a) => a[(rand() * a.length) | 0]
  const mesa = group(scene),
    flora = group(scene),
    near = group(scene)
  function bluff(x, z, w, h, dep = w * 0.78) {
    const o = group(mesa, x, -0.22, z)
    o.rotation.y = range(-0.61, 0.61)
    let profile = [
      [0, 1.09],
      [0.1, 1.03],
      [0.22, 0.84],
      [0.28, 0.74],
      [0.345, 0.71],
      [0.39, 0.705],
      [0.407, 0.61],
      [0.443, 0.594],
      [0.52, 0.556],
      [0.78, 0.524],
      [0.816, 0.53],
      [0.836, 0.495],
      [0.887, 0.492],
      [0.896, 0.55],
      [0.962, 0.564],
      [0.994, 0.515],
      [1, 0.466],
      [1.003, 0],
    ]
    let s = 10,
      shift = range(-0.19, 0.19),
      randx = Array.from({ length: s }, () => range(0.91, 1.14)),
      randh = randx.map(() => range(-0.026, 0.026))
    let layers = [
      'b54d43',
      'ca4c30',
      'f77c38',
      'ffad56',
      'ec6036',
      'e46131',
      'aa3b2c',
      'd9532f',
      'ec6836',
      'ff8b45',
      'ffb354',
      'e76a2b',
      'ba3c23',
      'db4924',
      'ed6a34',
      'ff9951',
      'ffc472',
      'ffa557',
    ]
    let rows = profile.map(([v, r]) => [h * v, r * w, r * dep, v * w * shift, 0])
    let rock = loft(o, 'ffffff', rows, s, 0.64),
      p = rock.geometry.attributes.position
    for (let i = 0; i < p.count; i++) {
      let k = i % s,
        j = (i / s) | 0
      p.setXYZ(i, p.getX(i) * randx[k], p.getY(i) + randh[k] * h * min(1, j), p.getZ(i) * randx[k])
    }
    rock.geometry.computeVertexNormals()
    paint(rock.geometry, (x, y, z, i) => tint(layers[(i / s) | 0], randx[i % s] * 0.93))
  }
  const rocks = ['df6134', 'f7a451', 'ea7035', 'be452c', 'fc9055']
  const rocksGeo = Array.from({ length: 6 }, () => {
    let g = new T.DodecahedronGeometry(1, 0)
    let p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      p.setXYZ(
        i,
        x + 0.1 * sin(z * 12 + y * 8),
        y + 0.08 * cos(z * 11 + x * 4),
        z + 0.15 * sin(x * 5.3 - y * 8),
      )
    }
    g.computeVertexNormals()
    return g
  })
  function rock(p, x, y, z, r, c = choose(rocks)) {
    let o = solid(p, choose(rocksGeo).clone(), (x, y) => tint(c, 0.84 + y * 0.17), x, y, z)
    o.scale.set(r, range(0.42, 0.87) * r, range(0.63, 1.1) * r)
    o.rotation.y = rand() * TAU
  }
  // Ribbon-like bent foliage with contrasting faces and a central vein.
  function frond(parent, angle, len, w, h, bend, base, tip, leaves = 6) {
    const p = group(parent)
    p.rotation.y = angle
    let pts = [],
      idx = [],
      colors = []
    for (let i = 0; i <= leaves; i++) {
      const t = i / leaves,
        rad = w * (0.02 + 0.98 * powSafe(sin(Math.PI * (0.08 + t * 0.91)), 0.65)),
        y = h * t - bend * t * t
      const z = len * t,
        x = cos(t * 4) * 0.04 * len
      pts.push(x - rad, y - rad * 0.41, z, x, y, z, x + rad, y - rad * 0.38, z)
      colors.push(tint(blend(base, tip, t), 0.82), blend(base, tip, t), tint(blend(base, tip, t), 0.94))
      if (i) {
        let a = i * 3
        idx.push(a - 3, a, a - 2, a - 2, a, a + 1, a - 2, a + 1, a - 1, a - 1, a + 1, a + 2)
      }
    }
    let k = idx.length
    for (let i = 0; i < k; i += 3) idx.push(idx[i], idx[i + 2], idx[i + 1])
    const mesh = solid(p, geom(pts, idx.slice(0, k)), (x, y, z, i) => colors[i])
    mesh.geometry.setIndex(idx)
  }
  function powSafe(a, b) {
    return max(0, a) ** b
  }
  function shrub(p, x, y, z, r, kind = 0) {
    let o = group(p, x, y, z)
    for (let i = 0; i < 7; i++)
      frond(
        o,
        2.4 * i + rand() * 0.5,
        range(0.28, 1.2) * r,
        r * 0.154,
        r * range(1, 2.1),
        r * 0.82,
        kind ? 'b95113' : '096743',
        kind ? 'ffe049' : choose(['b8e33a', '74d049', '39ca80']),
        3,
      )
  }
  function palm(x, z, h, sign = 1) {
    const tree = group(flora, x, terrain(x, z) - 0.2, z)
    tree.scale.setScalar(h)
    const shift = (t) => sign * (0.227 * t - 0.133 * t * t),
      r = 0.049
    for (let j = 0; j < 12; j++) {
      let t = j / 12,
        rad = r * (1.4 - t * 0.65)
      const part = cyl(tree, j % 2 ? 'ae4927' : 'cc5a2c', shift(t), t + 0.048, 0, rad, 0.105, rad * 0.82, 9)
      part.rotation.z = sign * (0.26 * t - 0.235)
    }
    const canopy = group(tree, shift(1), 1, 0)
    for (let k = 0; k < 13; k++) {
      let l = k < 7 ? 0.53 : 0.385
      frond(
        canopy,
        k * 2.4,
        l,
        0.098,
        k < 7 ? 0.36 : 0.62,
        k < 7 ? 0.606 : 0.48,
        k % 2 ? '217530' : '228b41',
        k % 2 ? '82dc32' : 'c1f23c',
        9,
      )
    }
    for (let i = 0; i < 5; i++)
      ball(canopy, '7b3429', sin(i * 1.26) * 0.086, -0.064, cos(i * 1.26) * 0.086, 0.058, 0.066, 0.057, 8)
  }
  const tall = fromModel('Cactus', 1),
    short = fromModel('Desert', 1)
  function flower(p, x, y, z, r) {
    const o = group(p, x, y, z)
    for (let j = 0; j < 6; j++) {
      let a = (j * TAU) / 6,
        b = ball(
          o,
          j % 2 ? 'ff3950' : 'ff694d',
          sin(a) * r * 0.57,
          0.013,
          cos(a) * r * 0.57,
          r * 0.42,
          r * 0.78,
          r * 0.38,
          7,
          5,
        )
      b.rotation.order = 'YXZ'
      b.rotation.y = a
      b.rotation.x = 0.69
    }
    ball(o, 'ffbe0d', 0, r * 0.43, 0, r * 0.48, r * 0.54, r * 0.48, 9)
  }
  function cactus(x, z, h, type, angle = 0) {
    const y = terrain(x, z),
      parent = z > -2 ? near : flora
    const o = group(parent, x, y - 0.052 * h, z)
    o.scale.setScalar(h)
    o.rotation.y = angle
    const model = type ? tall : short
    const c = solid(o, model.clone(), (x, y, z, i) => {
      let nx = model.attributes.normal.getX(i),
        nz = model.attributes.normal.getZ(i)
      let a = Math.atan2(nx, nz)
      return tint(
        blend(type ? '05745b' : '047f67', type ? '79dd47' : '9be156', y),
        0.93 + 0.083 * cos(a * 9),
      )
    })
    flower(o, 0, 0.995, 0, type ? 0.053 : 0.102)
    if (!type) flower(o, -0.292, 0.56, -0.017, 0.055)
    if (z > -5 && h > 1.1) {
      let r = type ? 0.055 : 0.137
      for (let i = 0; i < 26; i++) {
        let a = i * 2.4,
          v = 0.114 + 0.78 * (i / 26)
        let q = ball(o, 'fff296', sin(a) * r, v, cos(a) * r, 0.006, 0.018, 0.006, 6, 4)
        q.rotation.order = 'YXZ'
        q.rotation.y = a
        q.rotation.x = 0.73
      }
    }
    for (let k = 0; k < 4; k++)
      rock(parent, x + range(-0.3, 0.3) * h, y, z + range(-0.151, 0.19) * h, range(0.04, 0.14) * h)
    shrub(parent, x + 0.16 * h, y, z + 0.12 * h, 0.17 * h)
  }

  return {
    near,
    flora,
    mesa,
    palm,
    shrub,
    cactus,
    rock,
    flower,
    bluff,
    finish() {
      batch(mesa)
      batch(near)
      batch(flora)
    },
  }
}
