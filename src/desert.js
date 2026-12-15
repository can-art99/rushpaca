import { garden } from './garden'
import * as T from 'three'
import {
  group,
  ball,
  cyl,
  box,
  sin,
  cos,
  abs,
  mix,
  blend,
  ease,
  max,
  min,
  V,
  solid,
  batch,
  randGen,
} from './art'

export function desert({ scene, surface }) {
  const rand = randGen(99128),
    range = (a, b) => mix(a, b, rand()),
    choose = (a) => a[(rand() * a.length) | 0]
  const { palm, shrub, cactus, rock, flower, bluff, near, flora, mesa } = garden(scene, terrain, rand)
  function terrain(x, z) {
    const d = ease(max((abs(x) - 2.85) / 6, (-z - 14) / 7))
    let rolling =
      0.85 +
      0.83 * sin(x * 0.55 + z * 0.22) +
      0.31 * cos(z * 0.87 - x * 0.43) +
      0.09 * cos(z * 2.15 + x * 0.65)
    let oasis = ease(1.28 - Math.hypot((x + 7.4) / 5.2, (z + 6.1) / 6.1)) * 2.6
    return max(0, d * rolling) - oasis
  }
  const g = new T.PlaneGeometry(82, 82, 124, 124)
  g.rotateX(-Math.PI / 2)
  g.translate(0, 0, -14)
  const pts = g.attributes.position
  for (let i = 0; i < pts.count; i++) {
    let x = pts.getX(i),
      z = pts.getZ(i)
    pts.setY(i, terrain(x, z))
  }
  g.computeVertexNormals()
  const ground = solid(scene, g, (x, y, z) => {
    let am =
      0.32 + 0.25 * cos(z * 0.7 + x * 0.32) + 0.23 * sin(x * 0.9 - z * 0.45) + 0.094 * cos(z * 3 + x * 0.84)
    let base = blend('f5a44f', 'ffcf72', am)
    if (y < -0.02) base = blend('fff0ab', base, ease((y + 0.3) * 3.65))
    if (y > 0.05) base = blend(base, 'ffda8a', min(y / 2, 0.68))
    return base
  })
  ground.material = surface(1)
  const water = cyl(scene, '19dcd6', -7.4, -0.241, -6.1, 8.7, 0.12, 8.7, 56)
  water.material = surface(2)
  for (let j = 0; j < 19; j++) {
    let x = -53 + j * 6
    bluff(x, range(-44, -34), range(5, 11), range(5, 10) * (abs(x) < 8 ? 0.42 : 1))
  }
  for (let s of [-1, 1])
    for (let j = 0; j < 8; j++) bluff(range(17, 24) * s, 8 - j * 5, range(4, 8), range(5, 15))
  for (let cfg of [
    [-11, -20, 5, 11],
    [-8.4, -19, 2.7, 8],
    [-6.2, -23, 3, 5.3],
    [11, -22, 5.5, 10],
    [8, -21, 3.7, 8.1],
    [12, -12, 4.7, 6.3],
    [-13, -9, 4, 6.4],
    [-17, -13, 5, 10],
    [6, -7.5, 2.3, 4],
    [8, -4, 3.3, 5.6],
    [6, 3, 2.4, 2.2],
    [-7, 4, 2.5, 5],
  ])
    bluff(...cfg)
  // Wind-carved sandstone arch behind the oasis
  function arch(x, y, z, r) {
    const arch = group(mesa, x, y, z)
    for (let k = 0; k < 15; k++) {
      const a = (k - 7) * 0.2025,
        ca = cos(a)
      let b = box(
        arch,
        k % 3 ? 'e77539' : 'f28b45',
        sin(a) * r,
        ca * r * 0.83,
        0,
        r * 0.256,
        r * range(0.22, 0.37),
        r * 0.53,
        0.18,
      )
      b.rotation.z = -a
    }
  }
  arch(-6.89, 2.3, -14.95, 2.86)
  bluff(-9.74, -15, 2.03, 4.63)
  bluff(-4.18, -15, 1.72, 3.52)
  batch(mesa)
  for (const config of [
    [-4.22, -6.9, 3.94, 1],
    [-4.94, -8.8, 3.3, -1],
    [-7.9, -10.86, 4.72, -1],
    [4.74, -12.1, 4.33, 1],
    [3.8, -11.8, 2.8, -1],
    [-4.6, -1.19, 4.01],
    [6.4, 2, 3.9],
  ])
    palm(...config)
  for (let cfg of [
    [1.62, -1.1, 1.96, 1, -0.29],
    [1.42, -0.88, 0.73, 0, 0.32],
    [-1.51, -0.44, 1.21, 0, -0.22],
    [-2.24, -0.72, 1.75, 1, 0.57],
    [3.06, -4.28, 2.65, 1],
    [3.56, -4.71, 1.12, 0],
    [4.24, -8.53, 1.83, 0],
    [-3.37, -5.37, 1.75, 1, 0.61],
    [-3.8, -9.2, 1.23, 0],
    [-5.13, -11.9, 2.6, 1],
    [2.6, -13, 2, 1],
    [5, 1.5, 2.15, 1],
    [-3.3, 2.1, 1.12, 1],
  ])
    cactus(...cfg)
  for (let i = 0; i < 84; i++) {
    let x = (rand() > 0.5 ? 1 : -1) * range(2.7, 9),
      z = range(-15, 2.5),
      y = terrain(x, z)
    if (y < -0.15) continue
    if (i % 2) rock(flora, x, y, z, range(0.17, 0.83))
    else shrub(flora, x, y, z, range(0.12, 0.55), i % 3)
  }
  for (let i = 0; i < 245; i++) {
    let x = range(-4.2, 4.2),
      z = range(-14, 2.7)
    if (z > -0.8 && abs(x) < 0.72) continue
    let y = terrain(x, z),
      r = range(0.012, 0.073)
    rock(near, x, y, z, r, choose(['ffda7b', 'e9873f', 'd76f2e', 'ffedaf']))
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      let x = s * range(1.09, 1.58),
        z = range(0.24, 1.37)
      rock(near, x, 0, z, range(0.13, 0.37))
    }
    shrub(near, s * 1.13, 0, 0.78, 0.244)
    shrub(near, s * 1.32, 0, 0.334, 0.216, 1)
    flower(near, s * 1.156, 0.245, 0.69, 0.113)
  }
  batch(flora)
  batch(near)
  // Clouds are outside the shadow pass.
  const sky = group(scene)
  for (let i = 0; i < 21; i++) {
    let cl = group(sky, range(-53, 53), range(6, 17), range(-52, -23)),
      r = range(0.9, 2.4)
    for (let j = -3; j < 4; j++)
      ball(
        cl,
        'fffaec',
        j * r * 0.59,
        0,
        0,
        r * 0.87,
        r * range(0.38, 1.08) * (1 - abs(j) * 0.19),
        r * 0.7,
        10,
      )
  }
  let cloud = batch(sky)
  cloud.layers.set(1)
  const dust = Array.from({ length: 52 }, () => [range(-4.6, 4.6), range(0.1, 4.7), range(-11, 1.9)])
  let motes = new T.Points(
    new T.BufferGeometry().setFromPoints(dust.map((a) => V(...a))),
    new T.PointsMaterial({
      color: 0xffefa1,
      size: 0.024,
      transparent: true,
      opacity: 0.73,
      depthWrite: false,
    }),
  )
  scene.add(motes)
  motes.layers.set(1)
  return (t) => {
    let pos = motes.geometry.attributes.position
    dust.forEach(([x, y, z], i) =>
      pos.setXYZ(i, x + sin(t * 0.65 + i) * 0.72, y + 0.2 * cos(t + i * 5), z + 0.25 * sin(i + t)),
    )
    pos.needsUpdate = true
    sky.position.x = 3 * sin(t * 0.026)
  }
}
