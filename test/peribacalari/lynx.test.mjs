import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

// Use the test chapter's actual simulation, without the WebGL and audio layers.
const files = ['physics', 'abilities', 'pursuit', 'simulation', 'shade', 'lynx']
const code = files.map(name => readFileSync(new URL('./src/' + name + '.js', import.meta.url), 'utf8')).join('\n')
const { NI, qE, capHunt, capBlock } = runInNewContext(code + '\nrpCh=6; ({NI, qE, capHunt, capBlock})')
function scene() {
  const state = Object.assign(NI(), {chapter:6, started:true, cloak:0, arrivals:0})
  for (const cat of state.pursuers) Object.assign(cat, {live:false, again:Infinity})
  return state
}
function catAt(state, index, x, z) {
  return Object.assign(state.pursuers[index], {
    idx:index, x, z, vx:0, vz:0, live:true, wolf:true, appear:1, mode:'stalk',
    angle:0, cd:0, landed:false, stun:0, daze:0, blind:0
  })
}

for (const hz of [30, 60, 120]) {
  test('A cat rounds a rock, marks the player and leaps at ' + hz + ' Hz', () => {
    const s = scene(), cat = catAt(s, 0, 0, -12)
    const rock = {x:0, z:-6, r:1.4}
    const phases = new Set()
    for (let i = 0; i < 5 * hz; i++) {
      s.t += 1 / hz
      capHunt(s, cat, 1 / hz, [rock])
      assert.ok(Number.isFinite(cat.x + cat.z + cat.angle))
      assert.ok(Math.hypot(cat.x, cat.z + 6) >= rock.r + .42 - 1e-6)
      phases.add(cat.mode)
      if (cat.mode === 'leap' && Math.hypot(cat.x, cat.z) < 1.26) {
        assert.ok(phases.has('mark'))
        return
      }
    }
    assert.fail('No contact, phases ' + [...phases])
  })
}
test('Cover interrupts a leap and allows pursuit to resume', () => {
  const s = scene(), cat = catAt(s, 0, 0, -4)
  cat.mode = 'leap'
  s.cloak = 1
  capHunt(s, cat, .02, [])
  assert.equal(cat.mode, 'lost')
  s.cloak = 0
  for (let i = 0; i < 12; i++) capHunt(s, cat, .02, [])
  assert.equal(cat.mode, 'mark')
})
test('A leaping cat can hit even if another cat is closer', () => {
  const s = scene()
  Object.assign(catAt(s, 0, .3, 0), {mode:'hide', cd:1})
  Object.assign(catAt(s, 1, 0, -1.4), {mode:'leap', aim:0, cd:.01})
  qE(s, {x:0,z:0}, 1/60, [])
  assert.equal(s.life, 2)
  assert.ok(s.pursuers[1].landed)
  assert.ok(s.pursuers[1].stun > 0)
  assert.equal(s.pursuers[0].stun, 0)
})
test('An open object does not block pursuit', () => {
  const rock = {x:0,z:2,r:1}
  assert.equal(capBlock({x:0,z:0}, 0, 4, [rock]), rock)
  rock.open = true
  assert.equal(capBlock({x:0,z:0}, 0, 4, [rock]), null)
})

test('A hit completes the jump, kicks up dust once and recovers without a second hit', () => {
  const s = scene(), cat=catAt(s,0,0,-5.5), events=[]
  const step=()=>qE(s,{x:0,z:0},1/90,[],event=>events.push(event))
  for(let i=0;i<90;i++)step()
  assert.equal(s.life,2)
  assert.equal(cat.mode,'recover')
  assert.ok(cat.stun>0 && cat.recovering)
  const z=cat.z, x=cat.x
  for(let i=0;i<75;i++)step()
  assert.ok(Math.hypot(cat.x-x,cat.z-z)>.4)
  assert.equal(s.life,2)
  assert.deepEqual(events.filter(e=>e.startsWith('lynx')),['lynxLaunch','lynxLand'])
  cat.daze=1
  step()
  assert.equal(cat.mode,'lost')
  assert.equal(cat.recovering,false)
  assert.equal(cat.vz,0)
})
test('Shield breaks a pounce without granting the attacker follow-through',()=>{
  const s=scene(),cat=catAt(s,0,0,-1.3)
  Object.assign(cat,{mode:'leap',aim:0,cd:.18,range:4})
  s.shield=2
  for(let i=0;i<6;i++)qE(s,{x:0,z:0},1/60,[])
  assert.equal(s.life,3)
  assert.equal(cat.mode,'lost')
  assert.equal(cat.recovering,false)
})
