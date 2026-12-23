  function qE(L, A, w, Q, g = () => {}) {
    if (!L.started || L.ended) return;
    L.t += w, L.chapter >= 2 && (L.echo = JQ(0, L.echo - w), L.echoCD = JQ(0, L.echoCD - w));
    for (let E of ["immune", "bombCD", "spinTime", "jumpCD", "boost", "spit", "gas", "notice", "triple", "haste", "shield"]) L[E] = JQ(0, L[E] - w);
    rpWaterTick(L, w, g);
    rpCh = L.chapter;
    for (let E of L.pursuers) {
      for (let J of ["stun", "daze", "blind", "flee"]) E[J] = JQ(0, E[J] - w);
      if (E.flee > 0) {
        let J = -1 / 0,
          C = E.exitAngle;
        for (let c of [0, .52, -.52, 1.05, -1.05, 1.57, -1.57, 2.1, -2.1]) {
          let n = E.exitAngle + c,
            Y = BQ(n),
            e = LQ(n),
            o = 4;
          for (let k of Q) {
            if (k.open || xw(k.x - E.x) > k.r + 5 || xw(k.z - E.z) > k.r + 5) continue;
            let z = k.x - E.x,
              a = k.z - E.z,
              V = z * Y + a * e;
            V > 0 && xw(z * e - a * Y) < k.r + .5 && (o = FL(o, V - k.r - .42));
          }
          (xw(E.x + Y * 4) > zL.x || xw(E.z + e * 4) > zL.z) && (o = -1);
          let D = o - .55 * xw(c) - .12 * xw(fg(n - E.angle));
          D > J && (J = D, C = n);
        }
        E.angle += TL(fg(C - E.angle), -w * 17, w * 17);
        let U = 12 * JQ(0, LQ(C - E.angle));
        E.vx = BQ(E.angle) * U, E.vz = LQ(E.angle) * U, E.x += E.vx * w, E.z += E.vz * w, nI(E, .42, Q);
      }
      !E.live && L.t >= E.again && (L.chapter===6?capSpawn:WE)(L,E,Q);
    }
    if (L.air > 0) {
      L.air = JQ(0, L.air - w);
      let E = 1 - L.air / df;
      L.lift = zI * (4 * E * (1 - E)), L.air || g("land", L);
    }
    let P = Kg(A.x, A.z),
      H = P > .11,
      f = H ? fg(lg(A.x, A.z) - L.angle) : 0;
    L.turn += (TL(f, -1, 1) - L.turn) * (1 - Math.exp(-w * 14));
    let K = w * (xw(f) > 2 ? 18 : 14.5);
    H && (L.angle += TL(f, -K, K));
    let v = L.boost ? L.suit === "ember" ? 18 : 16 : H && P > .42 ? (L.haste ? 11.7 : lE) * FL(1, (P - .42) * 2.1 + .19) : 0,
      M = L.air > 0 ? JQ(6.25, v) : v,
      F = M ? xw(f) > .55 ? 20 : 13 : 46,
      B = 1 - Math.exp(-w * F);
    L.vx += (M * BQ(L.angle) - L.vx) * B, L.vz += (M * LQ(L.angle) - L.vz) * B, !M && xw(L.vx) + xw(L.vz) < .14 && (L.vx = L.vz = 0);
    let I = L.x,
      s = L.z;
    L.x += L.vx * w, L.z += L.vz * w, nI(L, .47, Q), L.meters += Kg(L.x - I, L.z - s), ms(L, w, g, Q);
    if(L.chapter===6)capCover(L,w);
    let G = null,
      T = 4;
    for (let E of L.pursuers) {
      if (!E.live || E.daze || E.stun || E.blind) continue;
      let J = Xw(L, E);
      J < T && (G = E, T = J);
    }
    L.chapter === 4 && rpWind(L, w, g);
    for (let E of L.pursuers) if (E.live) {
      if (L.chapter === 4) {
        rpEagle(L, E, w, g);
        if (L.ended) break;
        continue;
      }
      if(L.chapter===6)capHunt(L,E,w,Q,g,G);else Zs(L, E, w, Q, g, G);
      for (let J = 0; J < E.idx; J++) {
        let C = L.pursuers[J],
          U = Xw(C, E);
        if (L.chapter===6 && (C.mode==='leap'||E.mode==='leap')) continue;
        if (!C.live || U >= 1.32 || U < .001) continue;
        let c = (1.32 - U) * .505 / U,
          n = (E.x - C.x) * c,
          Y = (E.z - C.z) * c;
        E.x += n, E.z += Y, C.x -= n, C.z -= Y;
      }
      if ((L.chapter===6 ? !L.cloak && (E.mode==="leap" || G === E && (E.mode==="mark" || E.mode==="stalk" && E.cd<=0)) : G === E) && Xw(L, E) < 1.26 && L.lift < 1.07 && !L.boost && !L.immune && !E.stun && !E.daze && !E.blind) {
        // Forward momentum is part of a successful pounce. Only a shield
        // or a non-pouncing enemy should recoil on contact.
        if (L.chapter!==6 || L.shield) {
          E.vx *= -1.07;
          E.vz *= -1.07;
        }
        if (L.shield) {
          E.stun = 1.26;
          g("shield", E);
          continue;
        }
        if (L.chapter===6) E.recovering=true;
        if (E.stun = E.wolf ? 3.2 : 2.7, L.life--, L.immune = E.wolf ? 4 : 3.5, g("bump", E), !L.life) {
          L.ended = !0;
          break;
        }
      }
    }
  }
