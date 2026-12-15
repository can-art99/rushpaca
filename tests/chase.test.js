import assert from 'node:assert/strict'
import test from 'node:test'
import { advance, avoid, bounds, spit, puff, newRun, GAS_TIME, SPIT_TIME, distance } from '../src/chase.js'
const idle = { x: 0, z: 0 },
  up = { x: 0, z: -1 }
function move(s, seconds, input = idle, blocks = [], emit) {
  for (let i = 0; i < Math.round(120 * seconds); i++) advance(s, input, 1 / 120, blocks, emit)
}
function alone() {
  const s = newRun()
  s.pursuers = []
  s.started = true
  return s
}
test('Player can read the screen until the first action', () => {
  const s = newRun()
  move(s, 6)
  assert.equal(s.t, 0)
  assert.equal(s.life, 3)
  assert.equal(s.pursuers.filter((c) => c.live).length, 3)
})
test('World-space mouth and heading determine spit without any target', () => {
  for (let a of [-2.1, -0.361, 0, 1.2, Math.PI]) {
    const s = alone()
    s.angle = a
    const mouth = { x: -3, z: 5, y: 2.2 }
    assert.ok(spit(s, mouth))
    assert.equal(spit(s, mouth), false)
    let d = s.drops[0]
    assert.deepEqual([d.x, d.z, d.y], [-3, 5, 2.2])
    move(s, 0.1)
    assert.ok(Math.abs(d.x + 3 - 1.66 * Math.sin(a)) < 1e-6)
    assert.ok(Math.abs(d.z - 5 - 1.66 * Math.cos(a)) < 1e-6)
    move(s, SPIT_TIME)
    assert.ok(spit(s, mouth))
    move(s, 0.38)
    assert.ok(d.pool > 0)
    assert.ok(distance(d, mouth) > 8 && distance(d, mouth) < 10)
    move(s, 2)
    assert.equal(s.drops.length, 0)
  }
})
test('Front car skids and rear car stops in gas. Neither takes a life.', () => {
  const s = newRun()
  const [front, back] = s.pursuers
  const events = []
  spit(s, { x: 0, z: -1.25, y: 2.51 })
  move(s, 0.35)
  puff(s)
  move(s, 0.35, idle, [], (ev) => events.push(ev))
  assert.ok(front.slip > 0)
  assert.ok(back.blind > 0)
  assert.equal(s.life, 3)
  assert.equal(s.stops, 2)
  assert.ok(events.includes('stun'))
})
test('PIRT moves forward, leaves a cloud behind, and cannot be spammed', () => {
  const s = alone()
  s.angle = 0.5 * Math.PI
  assert.ok(puff(s))
  assert.ok(!puff(s))
  move(s, 0.42)
  assert.ok(s.x > 4.5)
  assert.ok(s.clouds[0].x < -2)
  assert.ok(s.boost > 0)
  move(s, 2)
  assert.ok(!s.boost && !s.clouds.length)
  assert.ok(!puff(s))
  move(s, GAS_TIME - 2.4)
  assert.ok(puff(s))
})
test('A pursuer entering the puddle after landing still slides', () => {
  const s = newRun()
  s.pursuers.length = 1
  const c = s.pursuers[0]
  c.x = 18
  c.z = 0
  spit(s, { x: 0, y: 2.2, z: -1.2 })
  move(s, 0.61)
  const d = s.drops[0]
  assert.ok(d.pool > 0)
  c.x = d.x
  c.z = d.z
  move(s, 0.06)
  assert.ok(c.slip > 0)
  assert.equal(s.stops, 1)
})
test('A collision has a grace period. The run freezes after the third hit.', () => {
  const s = newRun()
  s.started = true
  for (let c of s.pursuers.slice(0, 3)) {
    c.z = -0.93
    c.x = 0
  }
  move(s, 0.11)
  assert.equal(s.life, 2)
  move(s, 1.8)
  assert.equal(s.life, 2)
  move(s, 12)
  assert.ok(s.ended)
  assert.equal(s.life, 0)
  const t = s.t
  assert.equal(puff(s), false)
  assert.equal(spit(s, { x: 0, z: 0, y: 2 }), false)
  move(s, 2, up)
  assert.equal(s.t, t)
  assert.equal(newRun().life, 3)
})
test('World bounds and rocks stop penetration while retaining tangential motion', () => {
  const s = alone()
  move(s, 0.9, up, [{ x: 0, z: -4, r: 1.5 }])
  assert.ok(s.z >= -2.001)
  const p = { x: 1, z: 0, vx: -4, vz: 6 }
  avoid(p, 0.5, [{ x: 0, z: 0, r: 1.3 }])
  assert.deepEqual(p, { x: 1.8, z: 0, vx: 0, vz: 6 })
  move(s, 12, up)
  assert.equal(s.z, -bounds.z)
})
test('Extra pursuers join over time and turns preserve finite positions', () => {
  const s = newRun()
  s.started = true
  for (let i = 0; i < 5400; i++) {
    s.immune = 1
    advance(s, { x: Math.sin(i / 133), z: Math.cos(i / 133) }, 1 / 120, [])
  }
  assert.equal(s.pursuers.filter((c) => c.live).length, 8)
  for (let p of [s, ...s.pursuers]) assert.ok(Number.isFinite(p.x + p.z + p.angle))
})
