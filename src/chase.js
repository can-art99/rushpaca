// Planar movement in world coordinates. Angles are measured from +Z.
const { sin, cos, hypot, min, max, abs, atan2, PI } = Math
export const clamp = (v, lo, hi) => max(lo, min(v, hi))
export const wrap = (a) => atan2(sin(a), cos(a))
export const distance = (p, q) => hypot(p.x - q.x, p.z - q.z)
export const bounds = { x: 40, z: 46 }
export const GAS_TIME = 3.6,
  SPIT_TIME = 0.25
export function avoid(p, r, blocks) {
  for (const b of blocks) {
    const radius = b.r + r,
      dx = p.x - b.x,
      dz = p.z - b.z
    if (abs(dx) >= radius || abs(dz) >= radius) continue
    const d = hypot(dx, dz)
    if (d < radius) {
      const nx = d > 0.00001 ? dx / d : 1,
        nz = d > 0.00001 ? dz / d : 0
      p.x = b.x + nx * radius
      p.z = b.z + nz * radius
      const depth = p.vx * nx + p.vz * nz
      if (depth < 0) {
        p.vx -= depth * nx
        p.vz -= depth * nz
      }
    }
  }
  p.x = clamp(p.x, -bounds.x, bounds.x)
  p.z = clamp(p.z, -bounds.z, bounds.z)
}
export function newRun() {
  const state = {
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    angle: Math.PI,
    turn: 0,
    life: 3,
    t: 0,
    meters: 0,
    coins: 0,
    immune: 0,
    boost: 0,
    gas: 0,
    spit: 0,
    gasUsed: 0,
    spat: 0,
    stops: 0,
    ended: false,
    started: false,
    pursuers: [],
    drops: [],
    clouds: [],
    tick: 0,
  }
  for (const [x, z] of [
    [0, -11.6],
    [1.2, 6.6],
    [-7.3, 7.9],
    [17, 0],
    [0, 16],
    [0, 17],
    [0, 16],
    [0, 16],
  ]) {
    const j = state.pursuers.length
    state.pursuers.push({
      x,
      z,
      angle: atan2(-x, -z),
      vx: 0,
      vz: 0,
      stun: 0,
      blind: 0,
      slip: 0,
      live: j < 3,
      drift: 0,
      idx: j,
      respawn: 0,
      disabled: 0,
    })
  }
  return state
}
function replaceCar(s, c) {
  const a = s.angle + c.idx * 2.4 + 1.43 * s.t
  let x = s.x + sin(a) * 20,
    z = s.z + cos(a) * 22
  if (abs(x) > 40) x = 2 * s.x - x
  if (abs(z) > 46) z = 2 * s.z - z
  Object.assign(c, {
    x,
    z,
    angle: atan2(s.x - x, s.z - z),
    vx: 0,
    vz: 0,
    stun: 0,
    blind: 0,
    slip: 0,
    live: true,
    disabled: 0,
  })
}
export function spit(s, mouth) {
  if (s.ended || s.spit > 0) return false
  s.spit = SPIT_TIME
  s.spat++
  s.started = true
  const a = s.angle
  s.drops.push({
    x: mouth.x,
    z: mouth.z,
    y: mouth.y,
    vx: sin(a) * 16.6 + s.vx * 0.34,
    vz: cos(a) * 16.6 + s.vz * 0.34,
    vy: 1.34,
    age: 0,
    pool: 0,
    id: s.spat,
  })
  return true
}
export function puff(s) {
  if (s.ended || s.gas > 0) return false
  s.gas = GAS_TIME
  s.boost = 0.68
  s.gasUsed++
  s.started = true
  s.clouds.push({
    x: s.x - sin(s.angle) * 1.11,
    z: s.z - cos(s.angle) * 1.11,
    a: s.angle,
    age: 0,
    r: 0.58,
    id: s.gasUsed,
  })
  return true
}
function disable(s, c, gas, events) {
  if (c.disabled > 0) return
  c.disabled = gas ? 2.5 : 2.05
  c.stun = gas ? 1.91 : 1.35
  c.blind = gas ? 2.74 : 0
  c.slip = gas ? 0 : 1.3
  c.vx *= gas ? 0.16 : 0.41
  c.vz *= gas ? 0.16 : 0.41
  c.drift = (c.idx % 2 === 0 ? 1 : -1) * (gas ? 2.9 : 6.48)
  s.stops++
  events('stun', c)
}
function fx(s, dt, emit) {
  for (let i = s.drops.length - 1; i >= 0; i--) {
    const d = s.drops[i]
    d.age += dt
    if (!d.pool) {
      d.x += dt * d.vx
      d.z += dt * d.vz
      d.vy -= dt * 20
      d.y += dt * d.vy
      if (
        d.y <= 0.05 ||
        s.pursuers.some((c) => c.live && !c.disabled && distance(c, d) < 1.38 && d.y < 2.4)
      ) {
        d.y = 0.047
        d.pool = 0.91
        emit('splash', d)
      }
    }
    for (const c of s.pursuers)
      if (c.live && d.y < 2.4 && distance(c, d) < (d.pool ? 1.82 : 1.38)) disable(s, c, false, emit)
    if (d.pool && (d.pool -= dt) <= 0) s.drops.splice(i, 1)
  }
  for (let i = s.clouds.length - 1; i >= 0; i--) {
    const g = s.clouds[i]
    g.age += dt
    const delta = dt * 7.1 * max(0, 1 - g.age * 1.12)
    g.x -= sin(g.a) * delta
    g.z -= cos(g.a) * delta
    g.r = 0.72 + 2.05 * min(1, g.age * 2.8)
    for (const c of s.pursuers) if (c.live && distance(c, g) < g.r + 0.85) disable(s, c, true, emit)
    if (g.age > 2.27) s.clouds.splice(i, 1)
  }
}
function drive(s, c, dt, blocks) {
  const id = c.idx,
    d = distance(s, c)
  if (d > 30) {
    replaceCar(s, c)
    return
  }
  for (let k of ['stun', 'slip', 'blind', 'disabled']) c[k] = max(0, c[k] - dt)
  if (c.stun > 0) {
    c.angle += dt * c.drift
    c.vx *= Math.exp(-dt * 2.76)
    c.vz *= Math.exp(-dt * 2.76)
  } else {
    let lead = (id % 3 === 0 ? 0.24 : id % 3 === 1 ? 0.03 : 0.48) * min(1, d / 8)
    let dx = s.x + lead * s.vx - c.x,
      dz = s.z + lead * s.vz - c.z
    let desired = atan2(dx, dz)
    // Look ahead far enough to go around a rock or a pool instead of pushing into it.
    for (const b of blocks) {
      const x = b.x - c.x,
        z = b.z - c.z,
        r = b.r + 1.14
      if (abs(x) > r + 3.3 || abs(z) > r + 3.3) continue
      const along = sin(desired) * x + cos(desired) * z,
        side = cos(desired) * x - sin(desired) * z
      if (along > 0 && along < min(r + 3.3, d) && abs(side) < r) {
        desired -= (side >= 0 ? 1 : -1) * min(1.69, (1 - abs(side) / r) * 1.86 + 0.26)
        break
      }
    }
    const delta = wrap(desired - c.angle)
    const agility = 1.9 + (id % 4) * 0.22 + min(1.2, s.t * 0.008)
    c.angle += clamp(delta, -agility * dt, agility * dt)
    const cruise = 6.85 + (id % 3) * 0.37 + min(3.15, s.t * 0.046)
    const speed = cruise * (c.blind ? 0.32 : 1) * (abs(delta) > 0.94 ? 0.64 : 1)
    const factor = 1 - Math.exp(-dt * 4.02)
    c.vx += (sin(c.angle) * speed - c.vx) * factor
    c.vz += (cos(c.angle) * speed - c.vz) * factor
  }
  c.x += dt * c.vx
  c.z += dt * c.vz
  avoid(c, 0.88, blocks)
}
export function advance(s, input, dt, blocks, emit = () => {}) {
  if (s.ended || !s.started) return
  s.t += dt
  for (let k of ['immune', 'boost', 'spit', 'gas']) s[k] = max(0, s[k] - dt)
  let mag = hypot(input.x, input.z),
    going = mag > 0.11
  const delta = going ? wrap(atan2(input.x, input.z) - s.angle) : 0
  s.turn += (clamp(delta, -1, 1) - s.turn) * (1 - Math.exp(-dt * 15))
  if (going) {
    s.angle += clamp(delta, -dt * 12.25, dt * 12.25)
  }
  const speed = s.boost ? 14.75 : going ? 8.2 * min(1, mag * 1.26) : 0
  let k = 1 - Math.exp(-dt * 16.2)
  s.vx += (speed * sin(s.angle) - s.vx) * k
  s.vz += (speed * cos(s.angle) - s.vz) * k
  const x = s.x,
    z = s.z
  s.x += s.vx * dt
  s.z += s.vz * dt
  avoid(s, 0.5, blocks)
  s.meters += hypot(s.x - x, s.z - z)
  fx(s, dt, emit)
  for (const c of s.pursuers) {
    if (!c.live && s.t >= 6.5 + (c.idx - 3) * 8.5) replaceCar(s, c)
    if (!c.live) continue
    drive(s, c, dt, blocks)
    for (let j = 0; j < c.idx; j++) {
      const other = s.pursuers[j],
        d = distance(c, other)
      if (d >= 1.9 || d < 0.0001 || !other.live) continue
      const f = ((1.9 - d) / d) * 0.52
      let dx = (c.x - other.x) * f,
        dz = (c.z - other.z) * f
      c.x += dx
      c.z += dz
      other.x -= dx
      other.z -= dz
    }
    if (distance(c, s) < 1.41 && !c.disabled && !s.immune && !s.boost) {
      s.life--
      s.immune = 2.12
      c.stun = 1.07
      c.disabled = 1.3
      c.drift = 3.54
      c.vx *= -1.2
      c.vz *= -1.2
      emit('bump', c)
      if (s.life <= 0) {
        s.ended = true
        break
      }
    }
  }
}
