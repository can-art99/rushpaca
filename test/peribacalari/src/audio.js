  var MM = L => Math.floor(L * Math.random()),
    BM = L => Math.min(1, Math.max(-1, L));
  function FM() {
    let L,
      A,
      w,
      Q = !0,
      g = 100,
      P = 1,
      H = !1,
      f = 0,
      K = 3,
      v = 15,
      M = null,
      F = null,
      B = new Map(),
      I = {},
      s = (c, n, Y = .027) => {
        if (!L || !c) return;
        let e = c.gain,
          o = L.currentTime;
        e.cancelScheduledValues(o), e.setTargetAtTime(n, o, Y);
      };
    function G() {
      try {
        if (!L) {
          L = new (window.AudioContext || window.webkitAudioContext)({
            latencyHint: "interactive"
          }), A = L.createGain(), A.gain.value = Q ? Zf(g) : 0;
          let c = L.createDynamicsCompressor();
          c.threshold.value = -9, c.knee.value = 8, c.ratio.value = 6, c.attack.value = .003, c.release.value = .13, A.connect(c), c.connect(L.destination), w = L.createGain(), w.gain.value = 0, w.connect(A);
        }
        (L.state === "interrupted" || L.state === "suspended") && L.resume().catch(() => {});
      } catch {}
    }
    function T(c) {
      if (B.has(c)) return B.get(c);
      let n = EM(c);
      if (n) {
        let D = L.createBuffer(1, n.length, 24e3);
        return D.getChannelData(0).set(n), B.set(c, D), D;
      }
      let Y = atob(aI[c]),
        e = L.createBuffer(1, Y.length / 2, 24e3),
        o = e.getChannelData(0);
      for (let D = 0, k = 0; D < o.length; D++, k += 2) o[D] = ((Y.charCodeAt(k) | Y.charCodeAt(k + 1) << 8) << 16 >> 16) / 32768;
      return B.set(c, e), e;
    }
    function E(c, n = 1, Y = 0, e = 1, o = !1, lp = 0) {
      if (!L || !aI[c] && !["shield", "haste", "triple", "unlock", "passage"].includes(c) || !Q) return;
      let D = L.createBufferSource(),
        k = L.createGain();
      D.buffer = T(c), D.loop = o, D.playbackRate.value = e, k.gain.value = n;
      if (lp) {
        let soft = L.createBiquadFilter();
        soft.type = "lowpass", soft.frequency.value = lp, soft.Q.value = .5, D.connect(soft), soft.connect(k);
      } else D.connect(k);
      let z = o ? w : A;
      if (Y && L.createStereoPanner) {
        let a = L.createStereoPanner();
        a.pan.value = BM(Y), k.connect(a), a.connect(z);
      } else k.connect(z);
      return D.start(L.currentTime), D;
    }
    function J(c, n = 1, Y = 0) {
      if (["suncoin", "shield", "haste", "triple", "unlock", "passage"].includes(c)) return E(c, n, Y);
      if (c === "spit" || c === "puff") return E(c, n, Y, .975 + Math.random() * .05);
      let e = {
        splash: 3,
        step: 4,
        fox: 2
      }[c];
      if (e) {
        let o = I[c] === void 0 ? MM(e) : (I[c] + 1 + MM(e - 1)) % e;
        // tukuruk carpma/dusme sesi: daha kisik ve yumusak (tizleri kirpilmis)
        if (c === "splash") return I[c] = o, E(c + o, n * .62, Y, .9 + Math.random() * .1, !1, 2400);
        return I[c] = o, E(c + o, n, Y, .928 + Math.random() * .144);
      }
      return E(c, n, Y);
    }
    function C(c) {
      H = c, L && (c && Q && P && !F && (F = [E("wind0", .36, -.63, 1, !0), E("wind1", .295, .66, .967, !0)]), s(w, c ? P : 0, c ? .13 : .04), (!c || !Q || !P) && (F?.forEach(n => {
        n && n.stop(L.currentTime + .19);
      }), F = null));
    }
    function U(c) {
      if (M !== c && (M = c, f = 0, K = 2.45 + Math.random() * 1.32, v = 12 + Math.random() * 5), !(!Q || !L || !H || !c.started || c.ended)) {
        if (c.air > 0 ? f = c.meters : c.meters > f + .86 && (f = c.meters), c.t >= K) {
          let n,
            Y = 17;
          for (let e of c.pursuers) {
            let o = Math.hypot(e.x - c.x, e.z - c.z);
            e.live && !e.daze && !e.stun && !e.fennec && o < Y && (Y = o, n = e);
          }
          n ? (c.chapter===6?0:c.chapter === 5 ? globalThis.rpMusicFx && globalThis.rpMusicFx.yip(BM((n.x - c.x) / 7) * .76, .34 - .012 * Y) : c.chapter === 4 ? 0 : c.chapter === 3 ? globalThis.rpMusicFx && globalThis.rpMusicFx.growlNear(BM((n.x - c.x) / 7) * .76, .36 - .012 * Y) : n.wolf ? E("fox" + MM(2), .76 - .026 * Y, BM((n.x - c.x) / 7) * .76, .7) : J("fox", .74 - .026 * Y, BM((n.x - c.x) / 7) * .76), K = c.t + 7.4 + Math.random() * 6.2) : K = c.t + .65;
        }
        c.t >= v && (P && J("bird", .17 * P, Math.random() * 1.4 - .7), v = c.t + 20 + Math.random() * 12);
      }
    }
    function rpWake() {
      if (!L || !Q || document.hidden) return;
      G();
      // iOS bazen baglami "interrupted" birakir: kisa sessiz bir ses calmak motoru uyandirir
      try {
        let b = L.createBuffer(1, 1, 22050), n = L.createBufferSource();
        n.buffer = b, n.connect(L.destination), n.start(0);
      } catch {}
      C(H);
    }
    window.rpResumeAudio = rpWake;
    for (let ev of ["touchend", "pointerup", "click", "keydown"]) document.addEventListener(ev, () => L && Q && L.state !== "running" && rpWake(), !0);
    window.addEventListener("pageshow", rpWake), window.addEventListener("focus", rpWake);
    return document.addEventListener("visibilitychange", () => {
      document.hidden ? (C(!1), L && L.suspend().catch(() => {})) : (rpWake(), setTimeout(rpWake, 400));
    }), {
      play: J,
      unlock: G,
      tick: U,
      atmosphere: C,
      bellBus: () => Q && L && A ? {
        ctx: L,
        dest: A
      } : null,
      get on() {
        return Q;
      },
      get wind() {
        return P;
      },
      set wind(c) {
        P = c, C(H);
      },
      set enabled(c) {
        Q = c, s(A, c ? Zf(g) : 0), C(H);
      },
      set volume(c) {
        g = c, s(A, Q ? Zf(g) : 0);
      }
    };
  }
  var BA = L => document.getElementById(L),
    qf = BA("world"),
    gQ = BA("app"),
    aA = FM(),
    _f = L => [Math.floor(L / 60), Math.floor(L) % 60].map(A => String(A).padStart(2, "0")).join(":"),
    _Q = wM(),
    cA = _Q.data;
  globalThis.location?.search === "?vadi" && (cA.chapter = 2, cA.tapestry |= 1, cA.kilim |= 1, cA.introSeen = !0, cA.total = Math.max(3, cA.total));
  var jg = cA.best;
  cA.volume = Math.min(100, Math.max(1, Math.round(cA.volume)));
  aA.volume = cA.volume;
  aA.enabled = cA.enabled;
  aA.wind = cA.wind;
  var gG = ["Serbest", "", "Klasik"],
    TM = ["Az s\xFCr\xFCkle ve yerinde d\xF6n. Daha fazla s\xFCr\xFCkle ve ko\u015F. B\u0131rak\u0131nca durursun.", "", "Sol \xE7ubu\u011Fu hafif iterek d\xF6n. \u0130leri iterek ko\u015F. B\u0131rak\u0131nca durursun."]; // Snow pass. Reuse the chase, camera, light, touch controls and pooled pickups.
  const rpMarkers = [{
    x: 8.2,
    z: -19,
    radius: 2.65
  }, {
    x: -8.2,
    z: -57,
    radius: 2.65
  }, {
    x: 0,
    z: -76,
    radius: 2.6
  }];
