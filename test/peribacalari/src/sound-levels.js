  var Zf = L => .5 * Math.pow(Math.min(100, Math.max(0, L)) / 100, 1.65),
    wG = {
      passage: [293.66, 440, 493.88, 587.33, 554.37, 440],
      suncoin: [440, 554.37],
      shield: [293.66, 440],
      triple: [329.63, 392, 493.88],
      haste: [392, 493.88, 587.33],
      unlock: [329.63, 440, 554.37, 659.25]
    };
  // Toplama sesleri: berrak "elmas" cini (temiz sinus + oktav + hafif can tinisi + gec gelen pirilti)
  var rpGemSet = {
    suncoin: [[3136, 0, .62, .2]],
    shield: [[2349, 0, .55, .17], [3520, .11, .85, .19]],
    haste: [[2093, 0, .3, .13], [2637, .065, .3, .14], [3136, .13, .7, .18]],
    triple: [[2637, 0, .35, .14], [3136, .06, .35, .15], [3951, .12, .75, .17]],
    unlock: [[2093, 0, .45, .13], [2637, .09, .45, .14], [3136, .18, .45, .15], [4186, .27, 1, .17]]
  };
  function rpGem(notes) {
    const sr = 24e3, end = Math.max(...notes.map(n => n[1] + n[2])) + .05,
      P = new Float32Array(Math.ceil(sr * end));
    let seed = 7;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (const [f, at, dur, amp] of notes) {
      const k0 = Math.round(at * sr), n = Math.round(dur * sr),
        sh = [f * 2.51, f * 3.07, f * 3.38].filter(x => x < 11200), ph = sh.map(() => rnd() * 6.28);
      for (let v = 0; v < n && k0 + v < P.length; v++) {
        const t = v / sr, w = 2 * Math.PI * t,
          att = Math.min(1, t / .003), tail = Math.min(1, (dur - t) / .06),
          body = Math.exp(-t / (dur * .42)),
          main = Math.sin(w * f) + .22 * Math.sin(w * f * 2) * Math.exp(-t / .12) + .05 * Math.sin(w * f * 2.76) * Math.exp(-t / .08);
        let glit = 0;
        const ge = Math.min(1, Math.max(0, (t - .045) / .05)) * Math.exp(-Math.max(0, t - .07) / (dur * .38));
        sh.forEach((x, i) => glit += Math.sin(w * x + ph[i]) * (.55 + .45 * Math.sin(w * (11 + i * 7) + ph[i])));
        P[k0 + v] += amp * att * tail * (main * body + .16 * ge * glit / Math.max(1, sh.length));
      }
    }
    return P;
  }
  function EM(L) {
    if (rpGemSet[L]) return rpGem(rpGemSet[L]);
    let A = wG[L];
    if (!A) return;
    let w = L === "suncoin",
      Q = L === "passage" ? .26 : w ? .045 : .095,
      g = L === "passage" ? .83 : w ? .21 : .35,
      P = new Float32Array(Math.ceil(24e3 * (g + (A.length - 1) * Q)));
    return A.forEach((H, f) => {
      let K = Math.round(f * Q * 24e3);
      for (let v = 0; v < g * 24e3; v++) {
        let M = v / 24e3,
          F = 2 * Math.PI * M * H,
          B = Math.sin(Math.PI / 2 * Math.min(1, M / .018)) ** 2 * (1 - M / g) ** 2.6;
        P[K + v] += (w ? .23 : .27) * B * (Math.sin(F) + .13 * Math.sin(2 * F) + .04 * Math.sin(3 * F));
      }
    }), P;
  }
