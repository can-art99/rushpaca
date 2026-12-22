  function ps(L) {
    let A = L < 20 ? .85 + L * .0025 : L < 60 ? .9 + (L - 20) * .002 : .98 + FL(1, (L - 60) / 60) * .07;
    return lE * A;
  }
  function Zs(L, A, w, Q, g, P) {
    let H = Xw(L, A);
    if (H > 39 && L.chapter !== 6) {
      WE(L, A, Q);
      return;
    }
    if ((A.appear += w), A.stun || A.daze) {
      A.rush = A.warn = 0, A.rest = 1.85;
      let f = Math.exp(-w * 9);
      A.vx *= f, A.vz *= f;
    } else if (A.fennec && A.warn > 0) A.warn = JQ(0, A.warn - w), A.angle += fg(A.aim - A.angle) * FL(1, w * 12), A.vx = A.vz = 0, A.warn || (A.rush = .62, A.angle = A.aim);else if (A.fennec && A.rush > 0) A.rush = JQ(0, A.rush - w), A.vx = BQ(A.aim) * 20, A.vz = LQ(A.aim) * 20, A.rush || (A.stun = .94, A.rest = 3.5);else {
      if (A.rest = JQ(0, A.rest - w), A.fennec && !A.rest && !A.blind && H > 3.6 && H < 10.46 && A.appear > .52) {
        A.aim = lg(L.x + L.vx * .69 - A.x, L.z + L.vz * .69 - A.z), A.warn = .82, A.vx = A.vz = 0, g("fennec", A);
        return;
      }
      let f = TL((H - 3) / 8, 0, 1),
        K = (A.wolf ? .92 : [.08, .79, .44][A.idx % 3]) * f,
        v = A.idx % 3 === 2 ? (A.idx === 2 ? 1 : -1) * 3 * f : 0,
        M = P && A !== P && H < 5,
        F = lg(L.x + L.vx * K + LQ(L.angle) * v - A.x, L.z + L.vz * K - BQ(L.angle) * v - A.z);
      M && (F += (A.idx % 2 ? 1 : -1) * 1.82);
      let B = 0;
      for (let J of Q) {
        if (J.open) continue;
        let C = J.x - A.x,
          U = J.z - A.z,
          c = J.r + .64;
        if (xw(C) > c + 3 || xw(U) > c + 3) continue;
        let n = BQ(F) * C + LQ(F) * U,
          Y = LQ(F) * C - BQ(F) * U;
        if (n > 0 && n < FL(c + 2.7, H) && xw(Y) < c) {
          A.avoidance || (A.avoidance = Y >= 0 ? -1 : 1), B = A.avoidance * FL(1.76, (1 - xw(Y) / c) * 1.28 + .68);
          break;
        }
      }
      B || (A.avoidance = 0);
      let I = TL((3.8 - H) * .55, 0, 1) * TL(1 - Kg(L.vx, L.vz) * .22, 0, 1),
        s = fg(F + B - A.angle),
        G = (A.idx % 2 ? 3.44 : 3.17) + FL(.84, L.t * .008) + I * 3.25;
      A.angle += TL(s, -G * w, G * w);
      let T = ps(L.t) * (L.chapter===6 ? 1+.62*XA((H-14)/12) : 1) * (A.wolf ? A.rest ? .78 : 1.08 : 1) * (M ? .48 : 1) * (xw(s) > 1.1 ? .53 : 1) * (A.blind ? .34 : 1) * (1 - .42 * I),
        E = 1 - Math.exp(-w * 6.2);
      A.vx += (BQ(A.angle) * T - A.vx) * E, A.vz += (LQ(A.angle) * T - A.vz) * E;
    }
    A.x += w * A.vx, A.z += w * A.vz, nI(A, .42, Q);
  }
