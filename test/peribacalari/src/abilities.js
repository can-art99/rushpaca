  var rpCh = 1,
    rpAimAng = null;
  // Tukuruk seviyesi: her tukuruk 1 yudum harcar. Su kenarinda hizla, baska yerde yavasca dolar.
  // 16 yudum. Kendiliginden dolum bolume gore: col 2,6 sn, vadi 2 sn, karli daglar 1,5 sn'de 1 yudum (dagda su yok).
  // 360 derece donus kendi bekleme suresiyle calisir, seviyeyi harcamaz.
  var RP_WATER_MAX = 16,
    RP_WATER_REGEN = [0, 1 / 2.6, 1 / 2, 1 / 1.5, 1 / 2.2, 1 / 2.4,1 / 2],
    RP_WATER_FILL = 6,
    RP_SHORE = 2.6,
    rpPonds = [];
  function rpNearWater(L) {

    if(L.chapter===6)return capWells.some(([x,z])=>Math.hypot(L.x-x,L.z-z)<2.55);
    if (L.chapter === 1) {
      for (let p of rpPonds) if (Math.hypot(L.x - p.x, L.z - p.z) < p.r + RP_SHORE) return !0;
      return !1;
    }
    if (L.chapter === 5) {
      for (let p of RP_POOLS) if (Math.hypot(L.x - p.x, L.z - p.z) < p.r + RP_SHORE * .6) return !0;
      return !1;
    }
    if (L.chapter === 4) {
      for (let p of RP_FOUNTS) if (Math.hypot(L.x - p.x, L.z - p.z) < 1.2 + RP_SHORE * .75) return !0;
      return !1;
    }
    return L.chapter === 2 && Math.abs(L.z + 77) < 3.26 + RP_SHORE;
  }
  // Bulut Yaylasi'nda su yok: yoruk cesmeleri (tas yalak) tukurugu doldurur.
  var RP_FOUNTS = [{x: 4, z: -3}, {x: -12.5, z: -26}, {x: 13, z: -48}, {x: -4.5, z: -64}, {x: 5.5, z: -84}];
  function rpWaterTick(L, w, g) {
    let near = rpNearWater(L);
    near && !L.atWater && L.water < RP_WATER_MAX - .5 && g("drink", L);
    L.atWater = near;
    L.water = Math.min(RP_WATER_MAX, L.water + w * (near ? RP_WATER_FILL : RP_WATER_REGEN[L.chapter] || RP_WATER_REGEN[1]));
  }
  // Tukuruk kaya, kaktus gibi engellerin icinden gecmez; carptigi yerde dagilir.
  // Kirilabilir kupler (urn) eskisi gibi acilir. Alcak engellerin (low) ustunden gecebilir.
  function rpWall(P, Q) {
    for (let f of Q) {
      if (f.urn || f.open || f.low && P.y >= f.low) continue;
      let dx = P.x - f.x,
        dz = P.z - f.z,
        lim = f.r + .1;
      if (Math.abs(dx) >= lim || Math.abs(dz) >= lim) continue;
      let d = Math.hypot(dx, dz);
      if (d >= lim) continue;
      let k = d ? (f.r + .06) / d : 0;
      P.x = f.x + dx * k, P.z = f.z + dz * k;
      return !0;
    }
    return !1;
  }
  // Nisan yardimi: tukuruk biraz daha hizli; hedef nisan konisindeyse (~11 derece) onune nisan alinir
  var RP_SPIT_V = 22, RP_ASSIST = .2;
  function rpAssist(L, ang) {
    let best = null, bd = RP_ASSIST;
    for (let f of L.pursuers) {
      if (!f.live || f.flee) continue;
      let dx = f.x - L.x, dz = f.z - L.z, d = Math.hypot(dx, dz);
      if (d < 1.6 || d > 13) continue;
      let t = d / RP_SPIT_V, a = Math.atan2(dx + (f.vx || 0) * t, dz + (f.vz || 0) * t),
        diff = Math.abs(Math.atan2(Math.sin(a - ang), Math.cos(a - ang)));
      if (diff < bd + d * .004) bd = diff, best = { ang: a, target: f };
    }
    return best;
  }
  function mE(L, A, w = null) {
    if (L.spit > 0 || L.ended) return !1;
    if (L.water < 1) return L.dry = 1, !1;
    L.water -= 1;
    L.spit = iI, L.started = !0, L.spat++;
    let Q = new Set();
    for (let g of L.triple ? [0, .235, -.235] : [0]) {
      let P = (w ?? L.angle) + g;
      L.drops.push({
        x: A.x,
        y: A.y,
        z: A.z,
        vx: BQ(P) * RP_SPIT_V + (w == null ? L.vx * .26 : 0),
        vz: LQ(P) * RP_SPIT_V + (w == null ? L.vz * .26 : 0),
        vy: .42,
        age: 0,
        pool: 0,
        id: 3 * L.spat + Math.sign(g),
        touched: Q
      });
    }
    return !0;
  }
  function pE(L) {
    if (!L.canBomb || L.ended || L.bombCD > 0) return !1;
    L.started = !0, L.bombCD = rI, L.spinTime = YI;
    let A = new Set();
    for (let w = 0; w < 12; w++) {
      let Q = L.angle + w * hE / 6;
      L.drops.push({
        x: L.x,
        z: L.z,
        y: 1.55 + L.lift,
        vx: 16 * BQ(Q),
        vz: 16 * LQ(Q),
        vy: 1.7,
        age: 0,
        pool: 0,
        id: w,
        bomb: !0,
        touched: A
      });
    }
    return !0;
  }
  function ZE(L, A) {
    return L.gas > 0 || L.ended ? !1 : (L.gas = kI, L.boost = .68, L.gasUsed++, L.started = !0, L.clouds.push({
      x: A?.x ?? L.x - BQ(L.angle),
      z: A?.z ?? L.z - LQ(L.angle),
      lift: L.lift,
      a: L.angle,
      age: 0,
      r: .61,
      seen: new Set()
    }), !0);
  }
  function ms(L, A, w, Q) {
    for (let g = L.drops.length - 1; g >= 0; g--) {
      let P = L.drops[g];
      P.age += A;
      let H = !!P.pool;
      if (!H && (P.x += P.vx * A, P.z += P.vz * A, P.vy -= A * 18, P.y += A * P.vy, P.y < 2.64)) {
        for (let f of Q) if (!(!f.urn || f.open || Xw(f, P) > f.r + .42)) {
          f.open = !0, w("pot", f), P.y = 0;
          break;
        }
      }
      if (!H && rpWall(P, Q)) {
        w("wall", P), L.drops.splice(g, 1);
        continue;
      }
      for (let f of L.pursuers) !f.live || P.touched.has(f.idx) || Xw(f, P) > (P.bomb ? 2.1 : H ? 1.52 : rpCh === 4 ? 2 : rpCh === 3 ? 1.7 : 1.45) || P.y > 3.24 || (P.touched.add(f.idx), f.warn = f.rush = 0, f.daze > 0 ? (f.live = !1, f.daze = 0, f.flee = 1.42, f.stun = f.blind = 0, f.exitAngle = lg(f.x - L.x, f.z - L.z), f.again = L.t + 4.5, L.kills++, f.vx = f.vz = 0, w("out", f)) : (L.stops++, f.daze = L.suit === "dusk" ? 3.2 : Ws, f.vx *= .08, f.vz *= .08, w("stun", f)), P.y = 0);
      !H && P.y <= .05 && (P.y = .047, P.pool = .82, w("splash", P)), P.pool && (P.pool -= A) <= 0 && L.drops.splice(g, 1);
    }
    for (let g = L.clouds.length - 1; g >= 0; g--) {
      let P = L.clouds[g];
      P.age += A;
      let H = A * 6.32 * JQ(0, 1 - P.age * 1.16);
      P.x -= BQ(P.a) * H, P.z -= LQ(P.a) * H, P.r = .73 + 1.97 * FL(1, P.age * 2.92);
      for (let f of L.pursuers) f.live && !P.seen.has(f.idx) && Xw(P, f) < P.r + .73 && (P.seen.add(f.idx), f.stun = 1.42, f.blind = 2.6, f.vx *= .2, f.vz *= .2, L.stops++, w("gas", f));
      P.age > 2.18 && L.clouds.splice(g, 1);
    }
  }
