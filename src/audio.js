export function sound() {
  let ac,
    enabled = true
  function unlock() {
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)()
      if (ac.state === 'suspended') ac.resume().catch(() => {})
    } catch {}
  }
  function note(a, b, d = 0.14, amp = 0.105, delay = 0, type = 'sine') {
    if (!enabled || !ac) return
    const osc = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime + delay
    osc.type = type
    osc.frequency.setValueAtTime(a, t)
    osc.frequency.exponentialRampToValueAtTime(b, t + d)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(amp, t + 0.009)
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    osc.connect(g)
    g.connect(ac.destination)
    osc.start(t)
    osc.stop(t + d + 0.01)
  }
  function puff() {
    if (!ac || !enabled) return
    const duration = 0.53,
      len = Math.floor(ac.sampleRate * duration)
    const buffer = ac.createBuffer(1, len, ac.sampleRate),
      data = buffer.getChannelData(0)
    let phase = 0,
      noise = 0
    for (let i = 0; i < len; i++) {
      const t = i / ac.sampleRate,
        age = t / duration
      const rate = 92 - 54 * age + 17 * Math.sin(t * 51) + 3 * Math.sin(t * 145)
      phase += (Math.PI * 2 * rate) / ac.sampleRate
      noise = 0.77 * noise + 0.23 * (Math.random() * 2 - 1)
      const flutter = 0.66 + 0.34 * Math.sin(116 * t + Math.sin(t * 53) * 0.65)
      const env = Math.min(1, t * 86) * Math.pow(1 - age, 0.84)
      data[i] =
        0.38 *
        env *
        flutter *
        (Math.tanh(2.98 * Math.sin(phase)) * 0.65 + noise * 0.79 + Math.sin(phase * 2.04) * 0.24)
    }
    const sound = ac.createBufferSource()
    sound.buffer = buffer
    sound.connect(ac.destination)
    sound.start(ac.currentTime)
    note(360, 680, 0.147, 0.084, 0.252)
  }
  function play(id) {
    if (id === 'puff') puff()
    if (id === 'stun') {
      note(355, 84, 0.18, 0.117)
      note(408, 972, 0.13, 0.085, 0.08)
    }
    if (id === 'bump') {
      note(272, 65, 0.298, 0.176, 0, 'triangle')
      note(203, 55, 0.31, 0.139, 0.12)
    }
    if (id === 'end')
      [392, 330, 294, 196].forEach((f, i) => note(f, f * 0.89, 0.512, 0.159, i * 0.135, 'triangle'))

    if (id === 'tap') note(520, 835, 0.126, 0.089)
    if (id === 'start')
      [391, 523, 659].forEach((f, i) => note(f * 0.98, f, 0.39, 0.133, i * 0.107, 'triangle'))
    if (id === 'spit') {
      note(222, 75, 0.179, 0.24)
      note(740, 185, 0.123, 0.097, 0.021, 'triangle')
      note(952, 600, 0.111, 0.041, 0.05)
    }
    if (id === 'suncoin') {
      note(878, 1200, 0.126, 0.104)
      note(1318, 1580, 0.19, 0.081, 0.066)
    }
    if (id === 'baa') {
      note(425, 555, 0.196, 0.094, 0, 'triangle')
      note(555, 260, 0.29, 0.106, 0.089, 'triangle')
    }
  }
  return {
    unlock,
    play,
    get on() {
      return enabled
    },
    toggle() {
      enabled = !enabled
      play('tap')
    },
  }
}
