import { stage } from './light'
import { desert } from './desert'
import { mascot } from './mascot'
import { kart } from './buggy'
import { dunes } from './dunes'
import { effects } from './effects'
import { sound } from './audio'
import { V, group, cos, sin, ease, clamp, mix, max, min, abs } from './art'
import { newRun, advance, spit, puff, GAS_TIME, SPIT_TIME } from './chase'
const $ = (id) => document.getElementById(id)
const canvas = $('world'),
  app = $('app'),
  audio = sound()
const fmt = (t) => [Math.floor(t / 60), Math.floor(t) % 60].map((x) => String(x).padStart(2, '0')).join(':')
let record = 0
try {
  record = Number(localStorage.getItem('rushpaca.best.v1')) || 0
} catch {}
function init() {
  const S = stage(canvas),
    cam = S.camera,
    homeScene = group(S.scene),
    playScene = group(S.scene)
  const bg = desert({ scene: homeScene, surface: S.surface }),
    hero = mascot(S.scene)
  const map = dunes(S, playScene),
    fx = effects(playScene)
  let s = newRun()
  const cars = s.pursuers.map((c) => kart(playScene, c.idx))
  const keys = new Set(),
    stick = { x: 0, z: 0 },
    camTarget = V()
  let windup = 0
  const breathe = 0.063
  let drive = null,
    originX = 0,
    originY = 0,
    fireId = null,
    rotId = null,
    spinX = 0,
    spinStart = 0
  let clock = 0.84,
    mode = 'home',
    dialog = '',
    travel = 0,
    pop = 0,
    pet = 0,
    spin = 0,
    quality = 0,
    camera = 0,
    zoom = 0,
    over = 0,
    flash = 0
  let pixels = 1.65,
    dirty = true,
    slow = 0,
    fast = 0,
    previous = 0,
    rendered = 0,
    ema = 17
  const lowPower = () => quality === 1
  function resize() {
    if (!app.isConnected || !app.clientWidth || !app.clientHeight) return
    const w = app.clientWidth,
      h = app.clientHeight
    S.camera.aspect = w / h
    const budget = lowPower() ? 0.58 : 1.18
    const dpr = min(window.devicePixelRatio || 1, pixels, Math.sqrt((budget * 1e6) / w / h))
    S.economy(lowPower())
    S.renderer.setPixelRatio(dpr)
    S.renderer.setSize(w, h, false)
    dirty = true
  }
  function adjust(delta) {
    if (delta > 190 || delta < 1 || lowPower()) return
    ema = mix(ema, delta, 0.06)
    if (ema > 25) {
      slow += delta
      fast = 0
    } else if (ema < 18.2) {
      slow = 0
      fast += delta
    }
    if (slow > 1360 && pixels > 1) {
      pixels = max(1, pixels - 0.18)
      slow = 0
      resize()
    }
    if (fast > 5400 && pixels < 1.72) {
      pixels = min(1.72, pixels + 0.08)
      fast = 0
      resize()
    }
  }
  new ResizeObserver(resize).observe(app)
  resize()
  function hide(id, h) {
    $(id).classList.toggle('hide', h)
  }
  function setUI() {
    hide('home', mode !== 'home')
    hide('hud', mode !== 'game' || !!dialog)
    $('speaker').setAttribute('href', audio.on ? '#sound' : '#mute')
    for (const [id, value] of [
      ['cameraMode', ['Uzak', 'Panoramik', 'Yakın'][camera]],
      ['quality', lowPower() ? 'Tasarruf' : 'Otomatik'],
      ['audioMode', audio.on ? 'Açık' : 'Kapalı'],
    ])
      $(id).querySelector('b').textContent = value
    $('modeTip').textContent =
      'Mavi düğmeyle ileri tükür. Yeşil düğmeyle arkana gaz bırakıp hızlan. Güneşler gazı daha hızlı doldurur.'
  }
  function stickStop() {
    drive = null
    stick.x = stick.z = 0
    $('nub').style.transform = ''
    $('pad').style.left = $('pad').style.top = $('pad').style.bottom = ''
  }
  function cancel() {
    windup = 0
    stickStop()
    rotId = fireId = null
    keys.clear()
  }
  function sheet(id = '') {
    dialog = id
    cancel()
    setUI()
    for (const a of ['options', 'how', 'result']) $(a).hidden = a !== id
    hide('veil', !id)
    previous = rendered = 0
    dirty = true
  }
  function save() {
    if (s.t > record) {
      record = s.t
      try {
        localStorage.setItem('rushpaca.best.v1', String(record))
      } catch {}
    }
  }
  function start(replay = false) {
    mode = replay ? 'game' : 'enter'
    travel = replay ? 1 : 0
    s = newRun()
    camTarget.set(0, 0, 0)
    pop = pet = spin = over = flash = 0
    zoom = [0, 1, -1][camera]
    map.reset()
    fx.reset()
    sheet()
    audio.play('start')
  }
  function home() {
    save()
    mode = 'back'
    sheet()
  }
  function finish() {
    const high = s.t > record
    save()
    audio.play('end')
    $('score').textContent = fmt(s.t) + ' · ' + Math.floor(s.meters) + ' m'
    $('stat').textContent =
      s.coins +
      ' güneş · ' +
      s.stops +
      ' araç durdurdun\n' +
      (high ? 'Yeni rekor!' : 'Rekor ' + fmt(record))
    sheet('result')
  }
  function click(id, fn) {
    $(id).onclick = () => {
      audio.unlock()
      audio.play('tap')
      fn()
    }
  }
  click('play', () => start())
  click('again', () => start(true))
  click('exit', home)
  click('leave', home)
  click('help', () => sheet('how'))
  click('ok', () => sheet())
  click('pause', () => {
    if (!s.ended) sheet('options')
  })
  click('resume', () => sheet())
  for (const id of ['music', 'audioMode'])
    click(id, () => {
      audio.toggle()
      setUI()
    })
  click('cameraMode', () => {
    camera = (camera + 1) % 3
    setUI()
  })
  click('quality', () => {
    quality = 1 - quality
    pixels = lowPower() ? 1.1 : 1.65
    resize()
    setUI()
  })
  function xy(e) {
    const rect = app.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top]
  }
  function doStick(x, y) {
    const dx = x - originX,
      dz = y - originY,
      rad = app.clientWidth * 0.093,
      d = Math.hypot(dx, dz)
    stick.x = dx / max(rad, d)
    stick.z = dz / max(rad, d)
    $('nub').style.transform = 'translate(' + stick.x * rad * 0.84 + 'px,' + stick.z * rad * 0.84 + 'px)'
  }
  function burst() {
    if (puff(s)) {
      audio.play('puff')
      fx.burst('stink', s.x - sin(s.angle) * 1.46, 0.73, s.z - cos(s.angle) * 1.46, 19, 3.53)
    }
  }
  // A tap commits the shot even if the finger lifts during the cheek animation.
  function prepare() {
    if (!windup && s.spit <= breathe && !s.ended) {
      s.started = true
      windup = breathe
    }
  }
  function spray() {
    const mouth = hero.mouth()
    if (spit(s, mouth)) {
      audio.play('spit')
      fx.burst('splash', mouth.x, mouth.y, mouth.z, 6, 1.33)
    }
  }
  function events(kind, p) {
    if (kind === 'stun') {
      audio.play('stun')
      fx.burst('hit', p.x, 1.61, p.z, 16, 2.66)
    }
    if (kind === 'bump') {
      audio.play('bump')
      flash = 1
      fx.burst('hit', s.x, 1.43, s.z, 24, 4.02)
    }
    if (kind === 'splash') fx.burst('splash', p.x, 0.32, p.z, 14, 3.11)
  }
  function pickup(c) {
    pop = 0.147
    audio.play('suncoin')
    fx.burst('sun', c.x, 0.77, c.z, 14, 2.7)
  }
  app.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || dialog || (s.ended && mode === 'game')) return
    let act = e.target.closest('.ability')
    if (!act && e.target !== canvas) return
    let [x, y] = xy(e)
    audio.unlock()
    if (mode === 'home') {
      spinX = x
      spinStart = spin
      rotId = e.pointerId
    } else if (mode === 'game') {
      if (act) {
        if (act.id === 'puff') burst()
        else {
          fireId = e.pointerId
          prepare()
        }
      } else if (drive === null) {
        drive = e.pointerId
        const rect = $('pad').getBoundingClientRect(),
          p = app.getBoundingClientRect(),
          w = app.clientWidth
        let jx = rect.left + rect.width * 0.5 - p.left,
          jy = rect.top + rect.height * 0.5 - p.top
        if (Math.hypot(x - jx, y - jy) > w * 0.175) {
          jx = x
          jy = y
          $('pad').style.left = x - w * 0.13 + 'px'
          $('pad').style.top = y - w * 0.13 + 'px'
          $('pad').style.bottom = 'auto'
        }
        originX = jx
        originY = jy
        doStick(x, y)
      }
    } else return
    app.setPointerCapture(e.pointerId)
    e.preventDefault()
  })
  app.addEventListener('pointermove', (e) => {
    const [x, y] = xy(e)
    if (e.pointerId === rotId) spin = spinStart + ((x - spinX) / app.clientWidth) * 5.68
    if (e.pointerId === drive) doStick(x, y)
  })
  function lift(e) {
    if (e.pointerId === rotId) {
      rotId = null
      if (abs(spin - spinStart) < 0.15) {
        pet = 1
        audio.play('baa')
      }
    }
    if (e.pointerId === drive) stickStop()
    if (e.pointerId === fireId) fireId = null
  }
  for (let type of ['pointerup', 'pointercancel', 'lostpointercapture']) app.addEventListener(type, lift)
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
      if (['options', 'how'].includes(dialog)) sheet()
      else if (!dialog && mode === 'game' && !s.ended) sheet('options')
      return
    }
    if (mode !== 'game' || dialog || s.ended) return
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
    if (e.repeat) return
    keys.add(e.code)
    if (e.code === 'Space') {
      fireId = -2
      prepare()
    }
    if (['ShiftLeft', 'ShiftRight', 'KeyF'].includes(e.code)) burst()
  })
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code)
    if (e.code === 'Space' && fireId === -2) fireId = null
  })
  window.addEventListener('blur', () => {
    cancel()
    if (mode === 'game' && s.started && !s.ended && !dialog) sheet('options')
  })
  document.addEventListener('contextmenu', (e) => e.preventDefault())
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancel()
      if (mode === 'game') {
        save()
        if (!s.ended && !dialog) sheet('options')
      }
    }
    previous = 0
    dirty = true
  })
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    cancel()
    $('wait').textContent = 'Görüntü geri yükleniyor…'
    $('loading').hidden = false
  })
  canvas.addEventListener('webglcontextrestored', () => {
    dirty = true
    previous = 0
    $('loading').hidden = true
  })
  function view(dt, p) {
    zoom = mix(zoom, [0, 1, -1][camera], 1 - Math.exp(-dt * 5.6))
    const k = 1 - Math.exp(-dt * 8.7)
    camTarget.x = mix(camTarget.x, s.x + s.vx * 0.192, k)
    camTarget.z = mix(camTarget.z, s.z + s.vz * 0.217, k)
    if (p < 0.43) {
      let u = ease(p / 0.53)
      cam.position.set(0.071 * sin(clock * 0.64), 1.73 + u * 10, 7.66 + 0.09 * sin(clock * 0.54) + u * 1.8)
      cam.rotation.set(-0.004 - 0.91 * u, cam.position.x / 7.67, 0)
      cam.fov = 46 * max(1, 0.46 / cam.aspect)
      S.follow(0, -5, u * 0.92)
    } else {
      const t = ease((p - 0.37) / 0.63),
        tilt = mix(0.785, 1.056 + 0.084 * zoom, t)
      const dist = mix(15, 62 + zoom * 13, t) * max(1, 0.456 / cam.aspect)
      const x = camTarget.x + flash * 0.112 * sin(clock * 68),
        z = camTarget.z - 1.26 * t
      cam.position.set(x, dist * sin(tilt), z + dist * cos(tilt))
      cam.rotation.set(-tilt, 0, flash * 0.004 * cos(clock * 55))
      cam.fov = mix(44, 37, t)
      S.follow(x, z, 1)
    }
    homeScene.visible = p < 0.43
    playScene.visible = !homeScene.visible
    $('sandfade').style.opacity = (1 - ease(abs(p - 0.43) / 0.19)).toFixed(3)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld(true)
  }
  const lives = [...$('life').children]
  function write(id, value) {
    const el = $(id)
    if (el.textContent !== String(value)) el.textContent = value
  }
  function hud() {
    write('timer', fmt(s.t))
    write('count', s.coins)
    write('distance', Math.floor(s.meters) + ' m')
    write('best', 'Rekor ' + fmt(Math.max(record, s.t)))
    $('meter').classList.toggle('pop', pop > 0)
    $('tip').hidden = s.started
    $('impact').style.opacity = flash
    $('sprint').style.opacity = clamp(s.boost * 3)
    $('spit').classList.toggle('on', s.spit > 0.103)
    $('puff').classList.toggle('charging', s.gas > 0)
    $('puff').classList.toggle('boost', s.boost > 0)
    $('cool').style.setProperty('--percent', 100 * (1 - s.gas / GAS_TIME) + '%')
    write('cool', (Math.ceil(s.gas * 10) / 10).toFixed(1).replace('.', ','))
    lives.forEach((el, i) => el.classList.toggle('lost', i >= s.life))
  }
  function frame(dt) {
    if (dialog) dt = 0
    clock += dt
    if (mode === 'enter') {
      travel = clamp(travel + dt / 1.1)
      if (travel === 1) {
        mode = 'game'
        setUI()
      }
    }
    if (mode === 'back') {
      travel = clamp(travel - dt / 0.77)
      if (!travel) {
        mode = 'home'
        setUI()
      }
    }
    if (rotId === null) spin *= Math.exp(-dt * 4.75)
    pet = max(0, pet - dt * 1.21)
    pop = max(0, pop - dt)
    flash = max(0, flash - dt * 2.83)
    const p = ease(travel),
      active = mode === 'game' && !dialog
    if (active) {
      if (!s.ended) {
        function key(a, b) {
          return +(keys.has(a) || keys.has(b))
        }
        const input = {
          x: stick.x + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft'),
          z: stick.z + key('KeyS', 'ArrowDown') - key('KeyW', 'ArrowUp'),
        }
        if (Math.hypot(input.x, input.z) > 0.11) s.started = true
        const count = Math.ceil(dt * 90)
        for (let i = 0; i < count; i++) advance(s, input, dt / count, map.obstacles, events)
        if (s.ended) {
          over = 0.79
          cancel()
        }
      } else {
        over -= dt
        if (over <= 0) finish()
      }
    }
    view(dt, p)
    if (homeScene.visible) bg(clock)
    if (playScene.visible) {
      map.update(s, clock, pickup)
      cars.forEach((render, i) => render(s.pursuers[i], clock))
    }
    let isHome = homeScene.visible
    const pace = active && !s.ended ? clamp(Math.hypot(s.vx, s.vz) / 8.2) : 0
    if (active && fireId !== null) prepare()
    const recoil = s.spit / SPIT_TIME
    const cheeks = windup ? 1.28 : recoil * 0.8
    hero.root.position.set(
      isHome ? 0 : s.x,
      isHome ? 0 : s.immune > 0 ? 0.139 * abs(sin(10 * clock)) : 0,
      isHome ? 0 : s.z,
    )
    hero.animate(
      clock,
      dt,
      p,
      { yaw: s.turn * 0.53, pitch: s.spit ? 0.137 : -0.015 },
      isHome ? sin(pet * Math.PI) : cheeks,
      recoil * recoil,
      pace,
      sin(pet * Math.PI),
    )
    hero.root.rotation.set(0, hero.root.rotation.y + (isHome ? spin : s.angle + Math.PI), 0)
    hero.root.rotateX(isHome ? 0 : -s.boost * 0.169)
    hero.root.rotateZ(isHome ? 0 : -s.turn * 0.135)
    hero.root.scale.setScalar(isHome ? 1 : 1.17)
    hero.root.visible = true
    if (active && windup > 0 && !s.ended) {
      windup = max(0, windup - dt)
      if (!windup && s.spit <= 0) spray()
    }
    if (playScene.visible) fx.update(s, active ? dt : 0)
    if (active) hud()
    S.draw(clock, dirty)
    dirty = false
  }
  function loop(now) {
    requestAnimationFrame(loop)
    if (document.hidden || (dialog && !dirty)) return
    const delta = previous ? now - previous : 16.67
    previous = now
    const fps = lowPower() || (mode === 'home' && rotId === null && pet === 0) ? 30 : 60
    if (!dirty && now - rendered < 1000 / fps - 1.4) return
    if (mode === 'game') adjust(delta)
    const dt = rendered ? clamp((now - rendered) / 1000, 0.001, 0.084) : 0.016
    rendered = now
    frame(dt)
  }
  setUI()
  frame(0.016)
  $('loading').hidden = true
  requestAnimationFrame(loop)
}
try {
  init()
} catch (err) {
  console.error(err)
  $('wait').textContent = '3D görüntü başlatılamadı. Oyunu WebGL 2 destekleyen Safari veya Chrome’da aç.'
}
