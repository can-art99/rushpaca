  var {
      sin: BQ,
      cos: LQ,
      hypot: Kg,
      min: FL,
      max: JQ,
      abs: xw,
      atan2: lg,
      PI: hE
    } = Math,
    TL = (L, A, w) => JQ(A, FL(L, w)),
    fg = L => lg(BQ(L), LQ(L)),
    Xw = (L, A) => Kg(L.x - A.x, L.z - A.z),
    zL = {
      x: 104,
      z: 116
    },
    lE = 8.35 * 1.05,
    rI = 15,
    YI = .42,
    kI = 3.6,
    iI = .45,
    Ws = 2.4,
    XQ = 3,
    df = .78,
    SI = 2,
    zI = 1.92;
  function jE(L) {
    return !L.canJump || L.ended || L.jumpCD > 0 || L.air > 0 ? !1 : (L.started = !0, L.air = df, L.jumpCD = SI, !0);
  }
  function nI(L, A, w) {
    for (let Q of w) {
      if (Q.open || Q.low && L.lift >= Q.low) continue;
      let g = A + Q.r,
        P = L.x - Q.x,
        H = L.z - Q.z;
      if (xw(P) >= g || xw(H) >= g) continue;
      let f = Kg(P, H);
      if (f >= g) continue;
      let K = f ? P / f : 1,
        v = f ? H / f : 0;
      L.x = Q.x + K * g, L.z = Q.z + v * g;
      let M = K * L.vx + v * L.vz;
      M < 0 && (L.vx -= K * M, L.vz -= v * M);
    }
    if (rpCh===6) {L.x=TL(L.x,-27,27);L.z=TL(L.z,-105,13)}else{    L.x = TL(L.x, -zL.x, zL.x), L.z = TL(L.z, -zL.z, zL.z);}
  }
  function NI(L = 0, A = !0) {
    return {
      x: 0,
      z: 0,
      vx: 0,
      vz: 0,
      angle: hE,
      turn: 0,
      life: 3,
      t: 0,
      meters: 0,
      coins: 0,
      immune: 0,
      boost: 0,
      gas: 0,
      spit: 0,
      water: RP_WATER_MAX,
      atWater: !1,
      dry: 0,
      canBomb: !1,
      chapter: 1,
      gate: null,
      bombCD: 0,
      spinTime: 0,
      arrivals: 0,
      canJump: L >= XQ,
      lift: 0,
      air: 0,
      jumpCD: 0,
      gasUsed: 0,
      spat: 0,
      stops: 0,
      kills: 0,
      ended: !1,
      started: !1,
      drops: [],
      clouds: [],
      shield: 0,
      haste: 0,
      triple: 0,
      toast: "",
      notice: 0,
      pursuers: Array.from({
        length: 6
      }, (w, Q) => ({
        idx: Q,
        fennec: A && Q === 2,
        warn: 0,
        rush: 0,
        rest: 0,
        aim: 0,
        x: -2.95,
        z: 7.24,
        angle: 2.77,
        live: Q === 0,
        appear: 1,
        vx: 0,
        vz: 0,
        stun: 0,
        daze: 0,
        blind: 0,
        flee: 0,
        again: Q < 4 ? Q * 8 : 1 / 0,
        avoidance: 0
      }))
    };
  }
  var VE = {
    shield: {
      duration: 8,
      title: "KALKAN"
    },
    haste: {
      duration: 6,
      title: "DEPAR"
    },
    triple: {
      duration: 9,
      title: "\xDC\xC7L\xDC ATI\u015E"
    }
  };
  function dE(L, A) {
    if (A === "amber") {
      L.coins++, L.gas = JQ(0, L.gas - (L.suit === "oasis" ? 1 : .74));
      return;
    }
    L[A] = VE[A].duration, L.toast = VE[A].title, L.notice = 1.1;
  }
  function WE(L, A, w) {
    for (let Q = 0; Q < 30; Q++) {
      let g = L.angle + [.23, -1.22, 1.22, 2.96, -.36, 1.65, -1.65][L.arrivals % 7] + Q * 2.39,
        P = L.x + BQ(g) * 21,
        H = L.z + LQ(g) * 26;
      if (!(xw(P) > zL.x - 1 || xw(H) > zL.z - 1 || L.pursuers.some(f => f !== A && f.live && Kg(f.x - P, f.z - H) < 5) || w.some(f => Kg(f.x - P, f.z - H) < f.r + 1.5))) {
        L.arrivals++, Object.assign(A, {
          x: P,
          z: H,
          vx: 0,
          vz: 0,
          angle: lg(L.x - P, L.z - H),
          stun: 0,
          daze: 0,
          blind: 0,
          live: !0,
          warn: 0,
          rush: 0,
          rest: 0,
          aim: 0,
          flee: 0,
          appear: 0,
          avoidance: 0,
          lastX: void 0
        });
        return;
      }
    }
  }
