import * as T from 'three'
import {
  group,
  ball,
  ring,
  tube,
  batch,
  V,
  TAU,
  sin,
  cos,
  clamp,
  mix,
  max,
  min,
  ease,
  randGen,
} from './art'
// Shared draw buffers for droplets, track marks and dust.
function particles(parent, count) {
  const geo = new T.SphereGeometry(1, 8, 6)
  const mat = new T.MeshBasicMaterial({ depthWrite: true })
  const list = new T.InstancedMesh(geo, mat, count)
  list.instanceMatrix.setUsage(T.DynamicDrawUsage)
  list.frustumCulled = false
  list.layers.set(1)
  parent.add(list)
  const dummy = new T.Object3D(),
    color = new T.Color()
  let k = 0
  function draw(x, y, z, w, h, l, angle, c) {
    if (k >= count) return
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, l)
    dummy.rotation.y = angle
    dummy.updateMatrix()
    list.setMatrixAt(k, dummy.matrix)
    list.setColorAt(k, color.setHex(c))
    k++
  }
  function flush() {
    list.count = k
    list.visible = k > 0
    list.instanceMatrix.needsUpdate = true
    if (list.instanceColor) list.instanceColor.needsUpdate = true
    k = 0
  }
  return { draw, flush }
}
export function effects(root) {
  const fx = particles(root, 900)
  const random = randGen(7130)
  const dust = [],
    track = []
  const colors = {
    splash: [0x33eded, 0x11bdfa, 0xe4ffff, 0x6bf4ff],
    sun: [0xffc82b, 0xffffe4, 0xff9f1a],
    hit: [0xffde42, 0xff8e40, 0xfff3d9],
    dirt: [0xffdf8c, 0xffd585, 0xffe8ab],
    stink: [0xb1eb40, 0xdfff69, 0xfaffc6],
  }
  function makeCloud() {
    const bubbles = []
    for (let i = 0; i < 12; i++) {
      const p = group(root)
      const c = i % 3 === 0 ? '8acb23' : i % 3 === 1 ? 'b5fa48' : 'd3fa57'
      ball(p, c, 0, 0, 0, 1, 1, 0.92, 14)
      ball(p, 'edffaf', -0.37, 0.69, 0.428, 0.253, 0.167, 0.178, 9)
      batch(p)
      p.visible = false
      bubbles.push(p)
    }
    const curls = []
    for (let i = 0; i < 3; i++) {
      let p = group(root)
      tube(
        p,
        '719a30',
        [
          [-0.21, 0, 0],
          [0.11, 0.25, 0],
          [0.14, 0.51, 0],
          [-0.16, 0.86, 0],
          [-0.15, 1.11, 0],
          [0.1, 1.37, 0],
        ],
        0.072,
        12,
        5,
      )
      p.rotation.x = 0.79
      curls.push(p)
      p.visible = false
    }
    return { bubbles, curls }
  }
  const clouds = [makeCloud()]
  const waves = Array.from({ length: 7 }, () => {
    const o = group(root)
    const b = ball(o, '0da7eb', 0, 0, 0, 0.304, 0.316, 0.632, 15)
    ball(o, '5cf4ff', -0.031, 0.052, 0.046, 0.29, 0.31, 0.591, 14)
    ball(o, 'ffffff', -0.111, 0.255, 0.133, 0.128, 0.107, 0.319, 9)
    batch(o)
    o.visible = false
    return o
  })
  function burst(type, x, y, z, n = 9, force = 2.6) {
    let p = colors[type]
    for (let i = 0; i < n; i++) {
      let w = TAU * random(),
        vel = force * (0.37 + random() * 0.87)
      const life = type === 'dirt' ? 0.368 + random() * 0.34 : 0.39 + random() * 0.39
      dust.push({
        x,
        y,
        z,
        vx: sin(w) * vel,
        vz: cos(w) * vel,
        vy: type === 'dirt' ? 1.16 : force * (0.41 + random() * 0.63),
        life,
        age: 0,
        c: p[Math.floor(random() * p.length)],
        r: type === 'dirt' ? 0.156 + 0.113 * random() : 0.086 + random() * 0.113,
        gravity: type === 'dirt' ? 0.39 : 10,
      })
    }
    if (dust.length > 211) dust.splice(0, dust.length - 211)
  }
  function tracks(o, s, hero) {
    const a = o.angle,
      dx = sin(a),
      dz = cos(a)
    if (o.lastX === undefined) {
      o.lastX = o.x
      o.lastZ = o.z
      return
    }
    const x = o.x - o.lastX,
      z = o.z - o.lastZ,
      d = Math.hypot(x, z)
    if (d < (hero ? 0.43 : 0.372)) return
    if (d < 2) {
      const angle = Math.atan2(x, z)
      for (let side of [-1, 1]) {
        const w = hero ? 0.203 : 0.744,
          b = hero ? 0.503 : 0.79
        let tx = o.x + dz * side * w - dx * b,
          tz = o.z - dx * side * w - dz * b
        track.push({
          x: tx,
          z: tz,
          t: s.t,
          angle,
          hero,
          w: hero ? 0.089 : 0.057,
          l: hero ? 0.177 : d * 0.82,
        })
        if (random() < 0.41 || (s.boost && hero)) burst('dirt', tx, 0.11, tz, 1, 0.54)
      }
    }
    o.lastX = o.x
    o.lastZ = o.z
  }
  function update(s, dt) {
    const draw = fx.draw
    if (dt > 0 && s.started && !s.ended) {
      tracks(s, s, true)
      for (const c of s.pursuers) if (c.live) tracks(c, s, false)
    }
    while (track.length > 412 || (track.length && s.t - track[0].t > 3.22)) track.shift()
    for (const a of track) {
      const shrink = 1 - ease((s.t - a.t - 1.71) / 1.49)
      if (Math.abs(a.x - s.x) > 19 || Math.abs(a.z - s.z) > 29) continue
      draw(a.x, a.hero ? 0.045 : 0.02, a.z, a.w * shrink, 0.019, a.l, a.angle, a.hero ? 0xb86b34 : 0xb36a3a)
    }
    for (let i = dust.length - 1; i >= 0; i--) {
      let p = dust[i]
      p.age += dt
      if (p.age >= p.life || p.y < 0) {
        dust.splice(i, 1)
        continue
      }
      p.x += p.vx * dt
      p.z += p.vz * dt
      p.y += p.vy * dt
      p.vy -= p.gravity * dt
      let size = p.r * (1 - ease(p.age / p.life))
      draw(p.x, p.y, p.z, size, size, size, 0, p.c)
    }
    for (let o of waves) o.visible = false
    for (let d of s.drops) {
      if (d.pool) {
        const f = ease(d.pool / 0.38)
        draw(d.x, 0.045, d.z, 1.39 * f, 0.027, 1.26 * f, 0, 0x2ccbee)
        draw(d.x, 0.075, d.z, 1.21 * f, 0.021, 1.07 * f, 0, 0x60effc)
        for (let i = 0; i < 9; i++) {
          let a = (i * TAU) / 9
          draw(
            d.x + sin(a) * 1.16 * f,
            0.057,
            d.z + cos(a) * 1.02 * f,
            0.195 * f,
            0.021,
            (i % 3 === 1 ? 0.754 : 0.389) * f,
            a,
            i % 2 ? 0x45daf6 : 0xa7ffff,
          )
        }
      } else {
        const o = waves[d.id % waves.length]
        o.visible = true
        o.position.set(d.x, d.y, d.z)
        o.lookAt(d.x + d.vx, d.y + d.vy, d.z + d.vz)
        for (let j = 0; j < 11; j++) {
          const t = (j + 1) * 0.014
          if (t > d.age) break
          const w = (1 - j / 11) * 0.207
          draw(
            d.x - d.vx * t,
            d.y - d.vy * t - 10 * t * t,
            d.z - d.vz * t,
            w,
            w,
            w * 1.55,
            Math.atan2(d.vx, d.vz),
            [0xe3ffff, 0x63faf9, 0x1dcaf5][j % 3],
          )
        }
      }
    }
    while (clouds.length < s.clouds.length) clouds.push(makeCloud())
    for (const [n, { bubbles, curls }] of clouds.entries()) {
      const gas = s.clouds[n]
      for (let [i, b] of bubbles.entries()) {
        b.visible = !!gas
        if (!gas) continue
        const a = gas.age,
          u = i * 2.4 + 0.28 * a
        const w = (i < 3 ? 0.31 : 0.695) * gas.r
        const f = ease((a + 0.08 - i * 0.009) / 0.326) * (1 - ease((a - 1.34 - i * 0.021) / 0.73))
        b.position.set(gas.x + w * sin(u), 0.61 + a * 0.38 + 0.4 * sin(a * 4 + i), gas.z + w * cos(u))
        b.scale.setScalar(f * (1.08 + 0.286 * sin(i + 3 * a)))
      }
      curls.forEach((q, i) => {
        q.visible = !!gas
        if (!gas) return
        const f = ease(gas.age / 0.42) * (1 - ease((gas.age - 1.17) / 0.83))
        q.scale.setScalar(f)
        q.position.set(gas.x + (i - 1) * 1.14, 1.48 + 0.34 * sin(gas.age * 4 + i), gas.z - 0.7)
      })
    }
    if (s.boost > 0) {
      for (let i = 0; i < 8; i++) {
        const a = s.angle,
          w = (i % 2 === 0 ? 1 : -1) * (0.68 + 0.13 * (i % 3)),
          l = 0.7 + ((s.t * 11 + i * 0.54) % 3.5)
        draw(
          s.x - sin(a) * l + cos(a) * w,
          0.56,
          s.z - cos(a) * l - sin(a) * w,
          0.044,
          0.048,
          0.67,
          a,
          0xfff4a7,
        )
      }
    }
    fx.flush()
  }
  function reset() {
    dust.length = track.length = 0
  }
  return { burst, update, reset }
}
