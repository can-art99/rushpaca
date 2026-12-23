import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

// Use the test chapter's actual simulation, without the WebGL and audio layers.
const files = ['physics', 'abilities', 'pursuit', 'simulation', 'shade', 'lynx']
const code = files.map(name => readFileSync(new URL('./src/' + name + '.js', import.meta.url), 'utf8')).join('\n')
const ease = readFileSync(new URL('./src/geometry.js', import.meta.url), 'utf8').match(/function XA[\s\S]*?\n  }/)[0]
const uw = 'var uw = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));'
const load = text => runInNewContext(uw + ease + text + '\nrpCh=6; ({NI, qE, capHunt, capBlock, capSpawn, ps})')
const { NI, qE, capHunt, capBlock, capSpawn, ps } = load(code)
// The same game without balloon shade, so only running can save the player.
const cover = 'if(L.chapter===6)capCover(L,w);'
assert.ok(code.includes(cover))
const open = load(code.replace(cover, ''))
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
  for(let i=0;i<126;i++)step()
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

// One cat behind a player who runs in a straight line and, once the paw
// prints have shown for `react` seconds, turns across them.
function duel(heading, distance, react=Infinity) {
  const s=scene(),cat=catAt(s,0,0,-45-distance),run=8.7
  Object.assign(s,{t:30,z:-45});cat.vz=7
  if(heading!==null)Object.assign(s,{angle:heading,vx:run*Math.sin(heading),vz:run*Math.cos(heading)})
  let marked=null,leapt=false
  for(let i=0;i<270;i++){
    if(cat.mode==='mark')marked??=s.t
    if(cat.mode==='leap')leapt=true
    let input=heading===null?{x:0,z:0}:{x:Math.sin(heading),z:Math.cos(heading)}
    if(marked!==null&&s.t-marked>react){
      const side=Math.cos(cat.aim)*(s.x-cat.x)-Math.sin(cat.aim)*(s.z-cat.z)>=0?1:-1
      input={x:side*Math.cos(cat.aim),z:-side*Math.sin(cat.aim)}
    }
    open.qE(s,input,1/90,[])
    if(s.life<3)return 'hit'
    if(leapt&&cat.mode==='stalk'&&cat.cd<=0)return 'escaped'
  }
  return 'no lunge'
}
const distances=[3.5,4,4.5,5,5.5,5.9]
test('A lunge catches a player who stands still',()=>{
  for(const d of distances)assert.equal(duel(null,d),'hit',d+' away')
})
test('A player who turns off the paw prints escapes, even with a slow reaction',()=>{
  for(const react of [.3,.45,.6])for(const heading of [0,.8,1.57,2.36])for(const d of distances)
    assert.equal(duel(heading,d,react),'escaped',[react,heading,d].join())
})
test('Lunges are rare and never overlap',()=>{
  const s=scene(),lunges=[]
  s.life=1e6
  for(let i=0;i<3;i++)catAt(s,i,i*5-5,-60)
  Object.assign(s,{z:-45})
  let was=[]
  for(let i=0;i<90*90;i++){
    const a=s.t*.9
    open.qE(s,{x:Math.sin(a),z:Math.cos(a)},1/90,[])
    s.pursuers.forEach((c,n)=>{if(c.mode==='mark'&&was[n]!=='mark')lunges.push([s.t,n])})
    was=s.pursuers.map(c=>c.mode)
    assert.ok(was.filter(m=>m==='mark'||m==='leap').length<=1)
  }
  assert.ok(lunges.length>3)
  lunges.forEach(([t,n],i)=>{
    if(i)assert.ok(t-lunges[i-1][0]>=3-1e-6)
    const own=lunges.slice(0,i).filter(l=>l[1]===n).pop()
    if(own)assert.ok(t-own[0]>=6-1e-6)
  })
})
test('The chase is no faster than a wolf',()=>{
  for(const t of [0,30,120]){
    const s=scene(),cat=catAt(s,0,0,-10)
    Object.assign(s,{t,pounceAt:Infinity})
    for(let i=0;i<180;i++){
      s.z=cat.z+10
      capHunt(s,cat,1/90,[])
      assert.ok(Math.hypot(cat.vx,cat.vz)<=ps(t)*1.08+1e-6)
    }
    assert.ok(Math.hypot(cat.vx,cat.vz)>ps(t)*1.05)
  }
})
test('Contact in the chase hurts, but not right after a missed lunge or in the shade',()=>{
  const touch=(change,cloak=0)=>{
    const s=scene();Object.assign(catAt(s,0,0,-1.1),change);s.cloak=cloak
    open.qE(s,{x:0,z:0},1/90,[])
    return s.life
  }
  assert.equal(touch({}),2)
  assert.equal(touch({landed:true}),3)
  assert.equal(touch({mode:'hide',cd:.4}),3)
  assert.equal(touch({},1),3)
})
test('A new cat keeps its distance and does not lunge at once',()=>{
  const s=scene(),towers=[]
  Object.assign(s,{z:-45})
  for(let i=0;i<24;i++)towers.push({x:18*Math.sin(i*2.4)*(.4+i%3*.3),z:-45+18*Math.cos(i*2.4)*(.4+i%3*.3),r:1.6,tower:true})
  for(let i=0;i<40;i++){
    const cat=s.pursuers[i%3];cat.live=false
    capSpawn(s,cat,towers)
    if(!cat.live)continue
    assert.ok(Math.hypot(cat.x-s.x,cat.z-s.z)>9)
    assert.ok(cat.pounce>=3)
  }
})
test('A cat wedged between two rocks finds its way out',()=>{
  const s=scene(),cat=catAt(s,0,1.8,-53.3)
  const rocks=[{x:.41,z:-51.53,r:1.85},{x:1.89,z:-55.91,r:2.2}]
  s.x=-4
  for(let i=0;i<4*90&&Math.hypot(cat.x-1.8,cat.z+53.3)<4;i++){
    s.z=-40
    capHunt(s,cat,1/90,rocks)
  }
  assert.ok(Math.hypot(cat.x-1.8,cat.z+53.3)>=4)
})
