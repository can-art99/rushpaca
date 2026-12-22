  // ---- Kilim dili: YANKI dalgasi, nisangah, uyari isaretleri icin ortak parcalar ----
  var RP_K = {
    teal: "2fc3bb",
    gold: "ffc243",
    cream: "fff1d2",
    red: "ef472d",
    wine: "7d2026",
    ink: "321c29"
  };
  function rpDiamond(g, color, x, y, z, s, h = .05) {
    let m = mA(g, color, x, y, z, s, h, s, 0);
    return m.rotation.y = Math.PI / 4, m;
  }
  function rpRhombus(g, color, x, z, r, t = .11, y = .2) {
    for (let i = 0; i < 4; i++) {
      let a = i * Math.PI / 2 + Math.PI / 4,
        b = mA(g, color, x + Math.sin(a) * r * .5, y, z + Math.cos(a) * r * .5, t, .06, r * 1.414, 0);
      b.rotation.y = a + Math.PI / 2;
    }
  }
  function rpChevron(g, color, z, w, t = .16, y = .2) {
    for (let d of [-1, 1]) mA(g, color, d * w * .36, y, z, t, .06, w * .72, 0).rotation.y = -d * .79;
  }
  // YANKI dalgasi v2: alpakadan art arda uc dalga cikar; her dalga genisleyip incelir. Dalga bir izden gecerken iz parlar.
  var RP_ECHO_WAVES = [0, .38, .76], RP_ECHO_LIFE = 2.6, RP_ECHO_R = 24;
  function rpEchoFronts(s) {
    let e = 4 - s.echo, out = [];
    if (!(s.echo > 0)) return out;
    for (let w0 of RP_ECHO_WAVES) {
      let p = (e - w0) / RP_ECHO_LIFE;
      if (p >= 0 && p <= 1) out.push([1.2 + RP_ECHO_R * p, p]);
    }
    return out;
  }
  function rpEchoPop(s, d) {
    let k = 0;
    for (let [R] of rpEchoFronts(s)) k = Math.max(k, 1 - Math.abs(R - d) / 1.8);
    return .45 * k;
  }
  function rpEchoDelay(d) {
    let q = (d - 1.2) / RP_ECHO_R;
    return q >= 1 ? -1 : RP_ECHO_LIFE * Math.max(0, q);
  }
  // Dokunulmazlik: alpakanin ayaginda donen turkuaz-krem kilim kalkani; son yarim saniyede kuculerek kaybolur
  var rpShieldG = null;
  function rpShield(root, immune, t) {
    if (!rpShieldG) {
      rpShieldG = hA(root);
      for (let i = 0; i < 16; i++) rpDiamond(rpShieldG, i % 2 ? RP_K.cream : RP_K.teal, Math.sin(i * Math.PI / 8) * 1.45, .05, Math.cos(i * Math.PI / 8) * 1.45, .27, .06).rotation.y = i * Math.PI / 8 + Math.PI / 4;
      for (let i = 0; i < 4; i++) rpDiamond(rpShieldG, RP_K.gold, Math.sin(i * Math.PI / 2 + .2) * 1.45, .08, Math.cos(i * Math.PI / 2 + .2) * 1.45, .38, .07).rotation.y = i * Math.PI / 2 + .2 + Math.PI / 4;
      let r = pw(rpShieldG, "2fc3bb", 0, .03, 0, 1.62, .045, 48, 4);
      r.rotation.x = Math.PI / 2;
      sw(rpShieldG);
    }
    let k = immune > 0 ? Math.min(1, immune / .5) : 0;
    if (rpShieldG.visible = k > 0, !k) return;
    let sc = (.55 + .45 * k) * (1 + .04 * Math.sin(t * 6));
    rpShieldG.scale.set(sc / 1.57, sc / 1.34, sc / 1.34), rpShieldG.rotation.y = t * 1.8;
  }
  function rpEchoRing(parent) {
    let root = hA(parent),
      waves = RP_ECHO_WAVES.map((w0, k) => {
        let g = hA(root), outer = [], inner = [];
        for (let i = 0; i < 24; i++) outer.push(rpDiamond(g, k === 1 ? (i % 2 ? RP_K.cream : RP_K.teal) : i % 2 ? RP_K.gold : RP_K.teal, 0, .17, 0, .42, .06));
        if (k === 0) for (let i = 0; i < 12; i++) inner.push(rpDiamond(g, RP_K.cream, 0, .16, 0, .24, .05));
        return { g, outer, inner };
      }),
      core = pw(root, "9ce5dc", 0, .05, 0, 1.6, .09, 24, 5);
    core.rotation.x = Math.PI / 2;
    root.visible = !1;
    return (s, t) => {
      if (root.visible = s.echo > 0 && !s.complete, !root.visible) return;
      let e = 4 - s.echo;
      root.position.set(s.x, 0, s.z);
      // alpakanin ayagindaki cikis halkasi: ilk anda parlayip soner
      let c = Math.max(0, 1 - e / .9);
      core.visible = c > 0, core.scale.setScalar(.6 + 1.6 * (1 - c));
      waves.forEach(({ g, outer, inner }, k) => {
        let p = (e - RP_ECHO_WAVES[k]) / RP_ECHO_LIFE;
        if (g.visible = p >= 0 && p <= 1, !g.visible) return;
        let R = 1.2 + RP_ECHO_R * p,
          sz = Math.max(.15, 1 - p * .85) * (1 + R * .022) * (k ? .8 : 1),
          spin = t * (k === 1 ? -.7 : .6);
        outer.forEach((m, i) => {
          let a = spin + i * Math.PI / 12;
          m.position.set(Math.sin(a) * R, .17, Math.cos(a) * R), m.scale.setScalar(sz), m.rotation.y = a + Math.PI / 4;
        });
        inner.forEach((m, i) => {
          let a = -spin + i * Math.PI / 6, r = R * .72;
          m.position.set(Math.sin(a) * r, .16, Math.cos(a) * r), m.scale.setScalar(sz * .9), m.rotation.y = a + Math.PI / 4;
        });
      });
    };
  }
  function fM(L, A, w = A === 2) {
    let Q = PM(L, "fox", w ? ["f5bb61", "ffecbf", "5b3d3a", "261e25", "fff3cc", "ffd698", "ef9839", "ffddad", "6c3234", "fffbed", "57291e", "ffe8c2"] : sL.fox.palette),
      g = w ? hA(L) : null;
    if (g) {
      for (let I = 0; I < 9; I++) rpChevron(g, I % 2 ? RP_K.wine : RP_K.red, 1.3 + I * 1.2, .7 + I * .05, .15, .21);
      rpChevron(g, RP_K.ink, 11.9, 1.9, .34, .2), rpChevron(g, RP_K.red, 11.9, 1.75, .22, .22), rpChevron(g, RP_K.gold, 11.55, 1.05, .12, .23);
      sw(g);
    }
    let P = Q.root,
      H = xI(P, 0, 0, 0, 1.29, 2.74, .66),
      f = hA(P, 0, .12, 0),
      K = pw(f, "76f9ff", 0, 0, 0, 1.72, .085, 32, 5);
    K.rotation.x = Math.PI / 2, sw(f);
    let v = false,
      F = A * .221,
      B = 0;
    return (I, s, G) => {
      if (P.visible = (I.live || I.flee > 0) && I.inView !== !1, g && (g.visible = !!(P.visible && I.live && I.warn > 0 && !I.stun && !I.daze), g.visible && (g.rotation.y = I.aim, g.position.set(I.x, 0, I.z), g.scale.x = 1 + .25 * EA(28 * s))), !P.visible) return;
      let T = Math.hypot(I.vx, I.vz);
      P.position.set(I.x, .015, I.z), P.rotation.y = I.angle;
      let E = .485 * (I.flee > 0 ? XA(I.flee / .37) : XA((I.appear + .01) / .26));
      if (P.scale.set(E * 1.23, E, E * (w ? .91 : 1)), f.visible = I.daze > 0 && I.live, f.scale.setScalar(1 + .1 * EA(s * 7)), P.rotation.y += I.daze ? .31 * EA(s * 5) : 0, B = Rw(B, XA(T / 4.6), 1 - Math.exp(-G * 14)), F += G * (.28 + T * .115), Q.sample("Idle", s + A), B > .001 && Q.sample("Gallop", F, B), w) {
        let J = Q.p,
          C = Q.socket(0);
        for (let U = 0; U < J.length - 9; U += 3) {
          let c = J[U] - C.x,
            n = J[U + 1] - C.y,
            Y = J[U + 2] - C.z;
          if (n < .1 || Math.abs(Y) > .66) continue;
          let e = XA((n - .11) * 1.61) * XA((.68 - Math.abs(Y)) * 4.3);
          J[U] += c * .7 * e, J[U + 1] += .33 * e, J[U + 2] -= .075 * e;
        }
      }
    };
  }
