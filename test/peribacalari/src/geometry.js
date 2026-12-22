  var vQ = (...L) => new R(...L),
    EQ = Math.PI * 2,
    {
      sin: EA,
      cos: RA,
      abs: Sw,
      pow: ds,
      max: Yw,
      min: oQ,
      sqrt: BC
    } = Math,
    uw = (L, A = 0, w = 1) => Yw(A, oQ(w, L)),
    Rw = (L, A, w) => L + (A - L) * w;
  function XA(L) {
    return L = uw(L), L * L * (3 - 2 * L);
  }
  var MQ = (L = 1) => () => (L = Math.imul(1664525, L) + 1013904223 >>> 0) / 4294967296;
  function ML(L) {
    if (Array.isArray(L)) return L;
    let A = parseInt(L.replace("#", ""), 16);
    return [A >> 16 & 255, A >> 8 & 255, A & 255].map(w => w / 255);
  }
  var hg = (L, A) => ML(L).map(w => w * A),
    bw = (L, A, w) => ML(L).map((Q, g) => Rw(Q, ML(A)[g], w));
  function bE(L, A, w = 0, Q = 0, g = 0) {
    return L.add(A), A.position.set(w, Q, g), A;
  }
  function hA(...L) {
    return bE(L.shift(), new yQ(), ...L);
  }
  var Cw = new iw();
  function lf(L, A) {
    let w = new ow();
    return w.setAttribute("position", new Pw(L, 3)), w.setIndex(A), w.computeVertexNormals(), w;
  }
  function eI(L, A) {
    let w = L.attributes.position,
      Q = new Float32Array(3 * w.count),
      g = typeof A == "function",
      P = g ? null : ML(A);
    for (let H = 0; H < w.count; H++) Q.set(g ? ML(A(w.getX(H), w.getY(H), w.getZ(H), H)) : P, H * 3);
    return L.setAttribute("color", new jw(Q, 3)), L;
  }
  function ew(L, A, w, Q, g, P) {
    return bE(L, new kw(w ? eI(A, w) : A, Cw), Q, g, P);
  }
  function BL(L, A, w, Q, g, P, H = P, f = P, K = 12, v = Math.max(6, K * .65 | 0)) {
    let M = ew(L, new uQ(1, K, v), A, w, Q, g);
    return M.scale.set(P, H, f), M;
  }
  function mA(L, A, w, Q, g, P, H, f, K = .035, v = 1) {
    return ew(L, K ? new hf(P, H, f, v, K) : new dQ(P, H, f), A, w, Q, g);
  }
  function Jw(L, A, w, Q, g, P, H, f = P, K = 16) {
    return ew(L, new eP(P, f, H, K), A, w, Q, g);
  }
  function pw(L, A, w, Q, g, P, H, f = 28, K = 7) {
    return ew(L, new zP(P, H, K, f), A, w, Q, g);
  }
  function XE(L, A, w, Q, g = 12, P = 7) {
    return ew(L, new NP(new zg(w.map(H => vQ(...H))), g, Q, P), A, 0, 0, 0);
  }
  function jf(L, A, w, Q = 24, g = 1) {
    let P = [],
      H = [],
      f = K => Math.sign(K) * ds(Sw(K), g);
    return w.forEach(([K, v, M = v, F = 0, B = 0], I) => {
      for (let s = 0; s < Q; s++) {
        let G = s / Q * EQ;
        P.push(F + f(EA(G)) * v, K, B + f(RA(G)) * M);
        let T = I * Q + s,
          E = I * Q + (s + 1) % Q;
        I > 0 && H.push(T - Q, E - Q, T, E - Q, E, T);
      }
    }), ew(L, lf(P, H), A, 0, 0, 0);
  }
  function tI(L, A = 1) {
    let [w, Q] = uE[L],
      g = [];
    for (let P = 0; P < w.length; P += 3) g.push(vQ(w[P], w[P + 1], w[P + 2]).multiplyScalar(1e-4));
    for (let P = 0; P < A; P++) {
      let M = function (F, B, I) {
          H[F].add(B), H[B].add(F);
          let s = oQ(F, B) * 1e5 + Yw(F, B);
          if (!f.has(s)) f.set(s, {
            i: v.length,
            c: I
          }), v.push(g[F].clone().lerp(g[B], .5));else {
            let G = f.get(s);
            v[G.i].multiplyScalar(.75).addScaledVector(g[I], .125).addScaledVector(g[G.c], .125);
          }
          return f.get(s).i;
        },
        H = g.map(() => new Set()),
        f = new Map(),
        K = [],
        v = g.map(F => F.clone());
      for (let F = 0; F < Q.length; F += 3) {
        let [B, I, s] = Q.slice(F, F + 3),
          G = M(B, I, s),
          T = M(I, s, B),
          E = M(s, B, I);
        K.push(B, G, E, G, I, T, T, s, E, G, T, E);
      }
      H.forEach((F, B) => {
        let I = F.size,
          s = I === 3 ? 3 / 16 : 3 / (8 * I);
        I && (v[B].multiplyScalar(1 - I * s), F.forEach(G => v[B].addScaledVector(g[G], s)));
      }), g = v, Q = K;
    }
    return lf(g.flatMap(P => P.toArray()), Q);
  }
  function sw(L) {
    let A = [],
      w = [],
      Q = [],
      g = [],
      P = vQ(),
      H = new bA(),
      f = new fw();
    L.updateWorldMatrix(!0, !0);
    let K = L.matrixWorld.clone().invert();
    L.traverse(M => {
      if (!M.isMesh) return;
      f.multiplyMatrices(K, M.matrixWorld), H.getNormalMatrix(f);
      let F = M.geometry,
        B = F.attributes,
        I = A.length / 3;
      for (let s = 0; s < B.position.count; s++) P.fromBufferAttribute(B.position, s).applyMatrix4(f), A.push(P.x, P.y, P.z), P.fromBufferAttribute(B.normal, s).applyNormalMatrix(H), w.push(P.x, P.y, P.z), Q.push(B.color.getX(s), B.color.getY(s), B.color.getZ(s));
      for (let s = 0; s < (F.index?.count ?? B.position.count); s++) g.push(I + (F.index ? F.index.getX(s) : s));
    });
    let v = new ow();
    v.setIndex(g);
    for (let [M, F] of [["position", A], ["normal", w], ["color", Q]]) v.setAttribute(M, new Pw(F, 3));
    return L.clear(), ew(L, v, null);
  }
