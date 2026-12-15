import * as T from 'three'
import {
  group,
  ball,
  box,
  ring,
  cyl,
  solid,
  blend,
  randGen,
  clamp,
  cos,
  sin,
  max,
  min,
  ease,
  abs,
  batch,
  mix,
  TAU,
} from './art'
import { garden } from './garden'
import { distance } from './chase'
export function dunes(space, world) {
  const seed = randGen(73816),
    r = (a, b) => mix(a, b, seed()),
    choose = (a) => a[Math.floor(seed() * a.length)]
  const obstacles = [],
    tiles = new Map()
  function tile(x, z) {
    const k = Math.floor(x / 14) + ' ' + Math.floor(z / 14)
    if (!tiles.has(k)) tiles.set(k, group(world))
    return tiles.get(k)
  }
  const oasis = [
    [-11.8, -15.4, 5.12],
    [17.5, -30, 4.44],
    [10.78, 12.48, 4.31],
    [-25, 21, 6.12],
    [30.08, 33, 4.81],
    [-29, -34, 3.89],
  ]
  function waterDist(x, z) {
    let a = 999
    for (let [cx, cz, r] of oasis) a = min(a, Math.hypot(cx - x, cz - z) - r)
    return a
  }
  const land = new T.PlaneGeometry(136, 178, 164, 212)
  land.rotateX(-Math.PI / 2)
  const p = land.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      d = waterDist(x, z)
    const roll = ease(max((abs(x) - 40) / 7, (abs(z) - 46) / 7))
    p.setY(
      i,
      -1.1 * ease((0.34 - d) / 1.12) +
        roll * (1.48 + 0.86 * sin(x * 0.59 + z * 0.34) + 0.61 * cos(z * 0.49 - x * 0.31)),
    )
  }
  land.computeVertexNormals()
  const ground = solid(world, land, (x, y, z) => {
    let warm =
      0.54 +
      0.14 * sin(0.7 * x + z * 0.38) +
      0.23 * cos(x * 0.29 - z * 0.36) +
      0.096 * sin(z * 0.91 + x * 0.41)
    const base = blend('f3a145', 'ffce6c', clamp(warm))
    const road = 0.41 * (1 - ease((abs(x - 3.6 * sin(0.225 * z) + cos(z * 0.63)) - 1.95) / 3.47))
    let c = blend(base, 'ffdc7d', road)
    if (y < -0.035) c = blend('fff1b4', c, ease(1 + y * 3))
    return blend(c, 'e98643', clamp(y * 0.52))
  })
  // Share the ground attributes. Each patch keeps a small index buffer and bounds.
  const sand = space.surface(1)
  world.remove(ground)
  for (let z = 0; z < 212; z += 36)
    for (let x = 0; x < 164; x += 32) {
      const patch = new T.BufferGeometry(),
        indices = []
      const box = new T.Box3(),
        v = new T.Vector3()
      for (let row = z; row < min(212, z + 36); row++) {
        const offset = (row * 164 + x) * 6
        indices.push(...land.index.array.subarray(offset, offset + 6 * min(32, 164 - x)))
      }
      for (let i of indices) box.expandByPoint(v.fromBufferAttribute(p, i))
      patch.setIndex(indices)
      for (let key of ['position', 'normal', 'color']) patch.setAttribute(key, land.attributes[key])
      patch.boundingSphere = box.getBoundingSphere(new T.Sphere())
      const panel = new T.Mesh(patch, sand)
      panel.layers.set(1)
      world.add(panel)
    }
  const library = new T.Group()
  const g = garden(library, () => 0),
    pools = group(world)
  const models = {}
  function bake(name, source, func) {
    func()
    let shape = batch(source)
    models[name] = shape.geometry
    source.clear()
  }
  bake('saguaro', g.near, () => g.cactus(0, 0, 1, 1, 0.4))
  bake('pear', g.near, () => g.cactus(0, 0, 1, 0, 0.4))
  bake('palm', g.flora, () => g.palm(0, 0, 1))
  bake('hill', g.mesa, () => g.bluff(0, 0, 1, 0.92))
  for (let i = 0; i < 4; i++)
    bake('boulder' + i, library, () =>
      g.rock(library, 0, 0, 0, 1, ['cf6137', 'f5893e', 'a44729', 'dc8240'][i]),
    )
  for (let i = 0; i < 3; i++) bake('bush' + i, library, () => g.shrub(library, 0, 0, 0, 1, i !== 0))
  function place(name, x, z, size, a = r(0, TAU)) {
    const o = solid(tile(x, z), models[name], null, x, 0, z)
    o.scale.setScalar(size)
    o.rotation.y = a
    return o
  }
  const pebble = (x, z, size) => place('boulder' + ((seed() * 4) | 0), x, z, size)
  function outcrop(x, z, radius) {
    place('hill', x, z, radius)
    for (let j = 0; j < 5; j++) {
      let a = r(0, TAU),
        u = r(0.58, 1.12) * radius
      pebble(x + u * sin(a), z + u * cos(a), radius * r(0.21, 0.41))
    }
    obstacles.push({ x, z, r: 0.9 * radius })
  }
  function cactus(x, z, h = 2.55, style = 0) {
    place(style ? 'saguaro' : 'pear', x, z, h, r(-0.64, 0.64))
    obstacles.push({ x, z, r: h * (style ? 0.136 : 0.192) })
  }
  function palm(x, z, h) {
    place('palm', x, z, h)
    place('bush0', x - 0.24, z + 0.41, 0.76)
    obstacles.push({ x, z, r: 0.36 })
  }
  for (const [x, z, rad] of oasis) {
    obstacles.push({ x, z, r: rad - 0.19 })
    let pool = cyl(world, '12d1ca', x, -0.39, z, rad + 1.9, 0.14, rad + 1.9, 34)
    pool.material = space.surface(2)
    for (let j = 0; j < 34; j++) {
      let a = j * 2.4,
        d = rad * Math.sqrt(seed()) * 0.96
      ball(
        pools,
        j % 2 ? '8efbf0' : 'fff7da',
        x + d * sin(a),
        -0.306,
        z + d * cos(a),
        r(0.091, 0.43),
        0.012,
        r(0.016, 0.047),
        6,
        4,
      )
    }
    for (let j = 0; j < 17; j++) {
      let a = j * 2.4,
        d = rad + 0.31
      const u = x + d * sin(a),
        v = z + d * cos(a)
      if (j % 6 === 0) palm(u, v, r(3.45, 4.86))
      else if (j % 2) pebble(u, v, r(0.34, 0.91))
      else place('bush0', u, v, r(0.48, 1))
    }
  }
  batch(pools)
  for (let sign of [-1, 1]) {
    for (let x = -49; x < 53; x += 4) outcrop(x, sign * r(49.6, 51.22), r(3.53, 5.61))
    for (let z = -47; z < 49; z += 4.9) outcrop(sign * r(43.78, 45.3), z, r(3.69, 5.74))
  }
  // Central clearing and sight lines at spawn.
  for (const v of [
    [-6.9, -4.66, 2.8, 1],
    [6.82, -10.6, 2.58, 1],
    [5.35, -9.76, 1.37, 0],
    [-4.96, 4.31, 1.71, 0],
    [6.58, 5.43, 3.03, 1],
    [-5.28, -21.65, 2.14, 0],
    [3.26, 17.21, 2.32, 1],
  ])
    cactus(...v)
  for (const v of [
    [9.6, -1.72, 2.22],
    [-8.7, 11.21, 2.33],
    [-7.6, -8.9, 1.41],
    [6.42, -17.12, 2.66],
    [2.76, -26.2, 1.67],
  ])
    outcrop(...v)
  for (let i = 0; i < 205; i++) {
    let x = r(-39, 39),
      z = r(-44, 44)
    if ((abs(x) < 10 && abs(z) < 19) || obstacles.some((b) => distance(b, { x, z }) < b.r + 4.11)) continue
    if (i % 4 === 1) outcrop(x, z, r(1.66, 3.44))
    else if (i % 5 === 0) palm(x, z, r(3.3, 4.68))
    else cactus(x, z, r(1.95, 3.36), i % 3)
  }
  for (let i = 0; i < 590; i++) {
    const x = r(-43, 43),
      z = r(-49, 49)
    if (waterDist(x, z) < 0 || (abs(x) < 1.72 && abs(z) < 4)) continue
    place('bush' + (i % 3), x, z, r(0.27, 0.72))
    pebble(x + r(-0.6, 0.6), z + r(-0.62, 0.62), r(0.073, 0.28))
  }
  for (let i = 0; i < 1290; i++) {
    const x = r(-43, 43),
      z = r(-49, 49)
    if (waterDist(x, z) < 0) continue
    let o = pebble(x, z, r(0.062, 0.219))
    o.scale.y *= 0.66
    if (i % 2) pebble(x + 0.25, z - 0.11, 0.064)
  }
  const sectors = []
  const frustum = new T.Frustum(),
    proj = new T.Matrix4()
  for (const parent of tiles.values()) {
    const shape = batch(parent)
    shape.geometry.computeBoundingBox()
    const box = shape.geometry.boundingBox.clone()
    box.min.x -= 1
    box.max.x += 4.2
    box.min.z -= 3.2
    box.max.z += 1
    box.min.y = min(box.min.y, 0)
    sectors.push({ box, parent })
  }
  // Sun tokens reduce gas cooldown. Keep the center open for evasive movements.
  const prototype = group(world)
  for (const [c, rad, y, h] of [
    ['af4908', 0.444, -0.08, 0.169],
    ['ffae00', 0.475, 0.043, 0.18],
    ['fb7800', 0.36, 0.16, 0.05],
  ])
    cyl(prototype, c, 0, y, 0, rad, h, rad, 18)
  ring(prototype, 'fff395', 0, 0.152, 0, 0.39, 0.039, 19, 5).rotation.x = 1.571
  for (let i = 0; i < 2; i++)
    box(prototype, 'fffdac', 0, 0.19 + i * 0.017, 0, 0.337, 0.071, 0.337, 0.012).rotation.y = i * 0.785
  const token = batch(prototype)
  prototype.visible = false
  const coins = []
  function coin(x, z) {
    if (
      obstacles.some((b) => distance(b, { x, z }) < b.r + 1.1) ||
      coins.some((c) => distance(c, { x, z }) < 2.2)
    )
      return
    coins.push({ x, z, revive: 0 })
  }
  for (let [x, z] of [
    [0, -3.6],
    [0, -6.17],
    [0.11, -8.95],
    [1.86, -11.54],
    [2.62, -14.1],
    [2.45, -17.12],
    [-3.43, -2.03],
    [-4.56, -4.51],
    [4.38, 1.37],
    [4.37, 4.23],
    [-3.57, 9.95],
  ])
    coin(x, z)
  for (let i = 0; i < 67; i++) {
    const x = r(-34.5, 34.5),
      z = r(-39.56, 39.56),
      a = r(-3.14, 3.14)
    if (abs(x) < 8.65 && abs(z) < 17.64) continue
    for (const k of [-1, 0, 1]) coin(x + k * 2.54 * sin(a), z + k * 2.54 * cos(a))
  }
  const instances = new T.InstancedMesh(token.geometry, token.material, coins.length)
  instances.instanceMatrix.setUsage(T.DynamicDrawUsage)
  instances.frustumCulled = false
  world.add(instances)
  const o = new T.Object3D(),
    test = new T.Sphere(new T.Vector3(), 1.48)
  function update(s, t, got) {
    const cam = space.camera
    frustum.setFromProjectionMatrix(proj.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse))
    for (const { parent, box } of sectors) parent.visible = frustum.intersectsBox(box)
    let n = 0
    pools.position.x = 0.16 * sin(1.87 * t)
    for (let i = 0; i < coins.length; i++) {
      const c = coins[i]
      if (s.started && !s.ended && s.t >= c.revive && distance(c, s) < 1.32) {
        c.revive = s.t + 15
        s.coins++
        s.gas = max(0, s.gas - 0.67)
        got(c)
      }
      test.center.set(c.x, 0.51, c.z)
      if (s.t < c.revive || !frustum.intersectsSphere(test)) continue
      o.position.set(c.x, 0.51 + 0.092 * cos(3 * t + i * 0.6), c.z)
      o.rotation.x = 0.43 + sin(2.91 * t + i * 0.62) * 0.19
      o.rotation.z = 0.26 * sin(3 * t + i * 0.5)
      o.updateMatrix()
      instances.setMatrixAt(n++, o.matrix)
    }
    instances.count = n
    instances.instanceMatrix.needsUpdate = true
  }
  return {
    obstacles,
    update,
    reset() {
      coins.forEach((c) => (c.revive = 0))
    },
  }
}
