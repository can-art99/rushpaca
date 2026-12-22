  function KM(L, A) {
    let w = MQ(73816),
      Q = (S, x) => Rw(S, x, w()),
      g = S => S[Math.floor(w() * S.length)],
      P = [],
      H = new Map();
    function f(S, x) {
      let d = Math.floor(S / 14) + " " + Math.floor(x / 14);
      return H.has(d) || H.set(d, hA(A)), H.get(d);
    }
    let K = [[-10.6, -14.4, 5.95], [17.5, -30, 4.44], [12.78, 16.48, 5.31], [-25, 21, 6.12], [30.08, 33, 4.81], [-29, -34, 3.89], [-40, -58, 8.3], [47, -38, 6.2], [62, -70, 10.4], [-16, -90, 9.3], [-53, -78, 4.8], [-85, 4, 7.55], [-68, 58, 12], [-45, 86, 6.7], [12, 89, 9.5], [75, 65, 8.54], [92, 86, 4.3], [-2, 56, 6.75]];
    function v(S, x) {
      let d = 999;
      for (let [IA, b, W] of K) d = oQ(d, Math.hypot(IA - S, b - x) - W);
      return d;
    }
    let M = new Ww(300, 360, 260, 312);
    M.rotateX(-Math.PI / 2);
    let F = M.attributes.position;
    for (let S = 0; S < F.count; S++) {
      let x = F.getX(S),
        d = F.getZ(S),
        IA = v(x, d),
        b = XA(Yw((Sw(x) - 104) / 7, (Sw(d) - 116) / 7));
      F.setY(S, -1.1 * XA((.56 - IA) / 1.52) + b * (1.48 + .86 * EA(x * .59 + d * .34) + .61 * RA(d * .49 - x * .31)));
    }
    M.computeVertexNormals();
    let B = ew(A, M, (S, x, d) => {
        let IA = .5 + .22 * EA(S * .255 + d * .144) + .1 * RA(d * .52 + S * .12) + .13 * RA(S * .45 - d * .31),
          b = XA((d + 8) / 49),
          W = XA((-S - 9) / 44),
          HA = bw(bw("d98958", "ecae70", uw(IA)), bw("d57652", "ffd6a1", W), Yw(W, b) * .72),
          LA = Sw(S + 1 - 4 * EA(d * .125) + 2 * RA(d * .24) + .53 * EA(d * .46)),
          UA = Sw(d + 7 - 7 * EA(S * .072) + 1.3 * RA(S * .51)),
          kA = bw(HA, "ffe0a1", .48 * Yw(1 - XA((LA - 1.64) / 3.11), .72 * (1 - XA((UA - 2) / 3))));
        return x < -.02 && (kA = bw("eed5a0", kA, XA(1 + x * 2.7))), bw(kA, "a05e45", uw(x * .53));
      }),
      I = L.surface(1);
    A.remove(B);
    for (let S = 0; S < 312; S += 36) for (let x = 0; x < 260; x += 32) {
      let d = new ow(),
        IA = [],
        b = new CQ(),
        W = new R();
      for (let LA = S; LA < oQ(312, S + 36); LA++) {
        let UA = (LA * 260 + x) * 6;
        IA.push(...M.index.array.subarray(UA, UA + 6 * oQ(32, 260 - x)));
      }
      for (let LA of IA) b.expandByPoint(W.fromBufferAttribute(F, LA));
      d.setIndex(IA);
      for (let LA of ["position", "normal", "color"]) d.setAttribute(LA, M.attributes[LA]);
      d.boundingSphere = b.getBoundingSphere(new aQ());
      let HA = new kw(d, I);
      HA.layers.set(1), A.add(HA);
    }
    let s = new yQ(),
      G = pf(s, () => 0),
      T = hA(A),
      E = {};
    function J(S, x, d) {
      d();
      let IA = sw(x);
      E[S] = IA.geometry, x.clear();
    }
    E.saguaro = rpModel("Saguaro").clone().scale(.309, .309, .309);
    E.pear = rpModel("Bloom").clone().scale(.444, .444, .444);
    E.palm = rpModel("OasisPalm").clone().scale(.282, .282, .282);
    E.hill = rpModel("RedCanyon").clone().scale(.821, .659, .821);
    for (let S = 0; S < 4; S++) J("boulder" + S, s, () => G.rock(s, 0, 0, 0, 1, ["97573d", "da9758", "904d38", "b06b46"][S]));
    for (let S = 0; S < 3; S++) J("bush" + S, s, () => G.shrub(s, 0, 0, 0, 1, S !== 0));
    function C(S, x, d, IA, b = Q(0, EQ)) {
      let W = ew(f(x, d), E[S], null, x, 0, d);
      return W.scale.setScalar(IA), W.rotation.y = b, W;
    }
    let U = (S, x, d) => C("boulder" + (w() * 4 | 0), S, x, d);
    function c(S, x, d) {
      let IA = C("hill", S, x, d);
      IA.scale.y *= Q(.81, 1.22);
      for (let b = 0; b < 5; b++) {
        let W = Q(0, EQ),
          HA = Q(.58, 1.12) * d;
        U(S + HA * EA(W), x + HA * RA(W), d * Q(.21, .41));
      }
      P.push({
        x: S,
        z: x,
        r: .9 * d
      });
    }
    function n(S, x, d = 2.55, IA = 0) {
      C(IA ? "saguaro" : "pear", S, x, d, Q(-.64, .64)), P.push({
        x: S,
        z: x,
        r: d * (IA ? .136 : .192)
      });
    }
    function Y(S, x, d) {
      C("palm", S, x, d), C("bush0", S - .24, x + .41, .76), P.push({
        x: S,
        z: x,
        r: .36
      });
    }
    rpPonds = K.map(([x, z, r]) => ({
      x,
      z,
      r
    }));
    for (let [S, x, d] of K) {
      let IA = hA(T);
      P.push({
        x: S,
        z: x,
        r: d - .19
      });
      let b = Jw(A, "21a4a4", S, -.39, x, d + 1.9, .14, d + 1.9, 34);
      b.material = L.surface(2);
      for (let W = 0; W < 34; W++) {
        let HA = W * 2.4,
          LA = d * Math.sqrt(w()) * .96;
        BL(IA, W % 2 ? "93d6c3" : "fff7da", S + LA * EA(HA), -.306, x + LA * RA(HA), Q(.091, .43), .012, Q(.016, .047), 6, 4);
      }
      sw(IA).layers.set(1);
      for (let W = 0; W < 17; W++) {
        let HA = W * 2.4,
          LA = d + .31,
          UA = S + LA * EA(HA),
          kA = x + LA * RA(HA);
        W % 6 === 0 ? Y(UA, kA, Q(3.45, 4.86)) : W % 2 ? U(UA, kA, Q(.34, .91)) : C("bush0", UA, kA, Q(.48, 1));
      }
    }
    for (let S of [-1, 1]) {
      for (let x = -110; x < 111; x += 5) c(x, S * Q(119.66, 121.1), Q(3.53, 5.61));
      for (let x = -116; x < 118; x += 4.9) c(S * Q(107.72, 109.21), x, Q(3.69, 5.74));
    }
    for (let S of [[-7.22, -5.8, 3.65, 1], [6.82, -10.6, 2.58, 1], [5.35, -9.76, 1.37, 0], [-6.06, 4.31, 2.32, 0], [6.58, 5.43, 3.03, 1], [-5.28, -21.65, 2.14, 0], [3.26, 17.21, 2.32, 1]]) n(...S);
    for (let S of [[10.21, -4.24, 3.72], [-9.3, 10.19, 3.64], [-11.4, -7.1, 1.67], [6.42, -17.12, 2.66], [2.76, -26.2, 1.67]]) c(...S);
    function e(S, x, d, IA) {
      let b = hA(f(S, x), S, 0, x);
      b.rotation.y = IA;
      for (let W = 0; W < 3; W++) mA(b, ["a16a49", "ce925a", "9a6545"][W], 0, .16 + W * .31, 0, 2.52 - W * .39, .32, 2.31 - W * .36, .036);
      for (let W = 0; W < 4; W++) {
        let HA = 1.37 - W * .08,
          LA = mA(b, W % 2 ? "bc825c" : "d69f6c", 0, 1.03 + d * (W + .5) / 4, 0, HA, d * .246, HA, .058);
        LA.rotation.y = Q(-.038, .038);
      }
      mA(b, "1e6266", 0, d + .87, 0, 1.16, .28, 1.16, .052), mA(b, "f4b850", 0, d + 1.07, 0, 1.28, .16, 1.28, .01), mA(b, "74453b", 0, d + 1.29, 0, 1.47, .31, 1.47, .048);
      for (let W of [-1, 1]) {
        let HA = mA(b, "834737", 0, d * .73 + .83, W * .662, .72, .72, .05, .009);
        HA.rotation.z = .785, mA(b, "1d7577", 0, d * .73 + .83, W * .707, .471, .471, .025, .004).rotation.z = .785;
      }
      P.push({
        x: S,
        z: x,
        r: 1.12
      });
    }
    for (let [S, x] of [[-6.32, 14.55], [5.21, 13.41], [5.12, -23.3], [-3.12, -25.84], [14, -6.78]]) e(S, x, Q(2.21, 3.7), Q(-.49, .72));
    for (let [S, x] of [[-27, -9], [29, -11], [-47, 40], [36, 55], [80, 10], [-70, -32], [34, -82], [-26, 78], [0, 103]]) {
      for (let d of [-5, 5]) for (let IA = -1; IA <= 1; IA++) e(S + d, x + 6 * IA, Q(.87, 4.81), Q(-.14, .13));
      for (let d = 0; d < 14; d++) mA(f(S, x), "d4a574", S + Q(-2.3, 2.3), .015, x + Q(-7, 7), Q(.7, 2.6), .035, Q(.7, 1.64), 0).rotation.y = Q(-.09, .12);
    }
    for (let S = 0; S < 1550; S++) {
      let x = Q(-102, 102),
        d = Q(-114, 114);
      Sw(x) < 12 && Sw(d) < 24 || P.some(IA => Xw(IA, {
        x,
        z: d
      }) < IA.r + 4.11) || (S % 3 === 1 ? c(x, d, Q(1.88, 4.35)) : S % 10 === 0 ? Y(x, d, Q(3.3, 4.68)) : n(x, d, Q(1.95, 3.36), S % 3));
    }
    for (let S = 0; S < 2240; S++) {
      let x = Q(-105, 105),
        d = Q(-117, 117);
      v(x, d) < 0 || Sw(x) < 1.72 && Sw(d) < 4 || (C("bush" + S % 3, x, d, Q(.27, .72)), U(x + Q(-.6, .6), d + Q(-.62, .62), Q(.073, .28)));
    }
    for (let S = 0; S < 4170; S++) {
      let x = Q(-105, 105),
        d = Q(-117, 117);
      if (v(x, d) < 0) continue;
      let IA = U(x, d, Q(.062, .219));
      IA.scale.y *= .66, S % 2 && U(x + .25, d - .11, .064);
    }
    let o = hA(s);
    J("lintel", o, () => {
      mA(o, "85402a", 0, .15, 0, 5.75, .3, 1.02, .065);
      for (let S = -2; S <= 2; ++S) {
        let x = S * 1.09;
        mA(o, ["bc683f", "df8854", "e7975c"][Math.abs(S)], x, .405, 0, 1.085, .55, .87, .056), mA(o, "11585e", x, .73, 0, 1.083, .24, 1, .04), mA(o, "168583", x, .858, 0, 1.043, .04, .91, 0);
        for (let d of [-1, 1]) mA(o, "ffdf8a", x + d * .177, .892, 0, .17, .036, .62, 0).rotation.y = d * .68, mA(o, "ffd179", x, .73, d * .504, .31, .132, .023, 0);
      }
      for (let S of [-1, 1]) {
        let x = S * 2.82;
        mA(o, "cc7042", x, .44, 0, .62, .89, 1.2, .081), mA(o, "f6b361", x, .93, 0, .71, .2, 1.25, .061), mA(o, "863f2f", x, 1.036, 0, .325, .048, .325, 0).rotation.y = .785, mA(o, "fbd074", x, 1.066, 0, .16, .036, .16, 0).rotation.y = .785;
      }
    });
    function D(S, x, d) {
      C("lintel", S, x, 1, d);
      for (let IA = -4; IA <= 4; IA++) {
        let b = IA * .675;
        P.push({
          x: S + b * RA(d),
          z: x - b * EA(d),
          r: .536,
          low: Math.abs(IA) === 4 ? 1.07 : .89
        });
      }
    }
    D(0, -16.5, 0), D(11.8, 5.3, 1.05), D(-12.4, 1.9, -1.18);
    let k = [{
      x: 0,
      z: -16.5
    }, {
      x: 11.8,
      z: 5.3
    }, {
      x: -12.4,
      z: 1.9
    }];
    for (let S = 0; S < 950 && k.length < 51; S++) {
      let x = Q(-98, 98),
        d = Q(-108, 108);
      Math.hypot(x, d) < 24 || v(x, d) < 4.1 || k.some(IA => Xw(IA, {
        x,
        z: d
      }) < 18) || P.some(IA => Xw(IA, {
        x,
        z: d
      }) < IA.r + 4.1) || (D(x, d, Q(0, Math.PI)), k.push({
        x,
        z: d
      }));
    }
    let z = [],
      a = new Map();
    for (let S of Object.values(E)) a.set(S, {
      geometry: S,
      count: 0
    }), S.computeBoundingSphere();
    for (let S of H.values()) {
      let x = [],
        d = [],
        IA = new CQ().setFromObject(S).expandByScalar(4.6);
      for (let b of S.children) {
        let W = a.get(b.geometry);
        if (!W) {
          x.push(b);
          continue;
        }
        let HA = b.geometry.boundingSphere.clone().applyMatrix4(b.matrix),
          LA = Math.min(3.2, HA.radius * 1.17);
        HA.center.x += LA * .89, HA.center.z -= LA * .45, HA.radius += LA, d.push({
          entry: W,
          sphere: HA,
          matrix: b.matrix
        }), W.count++;
      }
      S.clear(), x.length ? (S.add(...x), sw(S)) : A.remove(S), z.push({
        parent: S,
        bounds: IA,
        instances: d
      });
    }
    for (let S of a.values()) {
      let x = S.mesh = new OQ(S.geometry, Cw, S.count);
      x.instanceMatrix.setUsage(kQ), x.frustumCulled = !1, A.add(x);
    }
    let V = mf(A, P),
      m = new pL(),
      h = new fw(),
      _ = [];
    function l(S, x, d) {
      let IA = L.camera;
      m.setFromProjectionMatrix(h.multiplyMatrices(IA.projectionMatrix, IA.matrixWorldInverse));
      for (let {
        mesh: b
      } of a.values()) b.count = 0;
      for (let {
        parent: b,
        bounds: W,
        instances: HA
      } of z) if (b.visible = m.intersectsBox(W), !!b.visible) {
        for (let {
          entry: LA,
          sphere: UA,
          matrix: kA
        } of HA) if (m.intersectsSphere(UA)) {
          let OA = LA.mesh;
          OA.setMatrixAt(OA.count++, kA);
        }
      }
      for (let {
        mesh: b
      } of a.values()) b.visible = b.count > 0, b.visible && (b.instanceMatrix.clearUpdateRanges(), b.instanceMatrix.addUpdateRange(0, b.count * 16), b.instanceMatrix.needsUpdate = !0);
      T.position.x = .14 * EA(x * 2), V.update(S, x, d);
    }
    function AA(S) {
      _.length = 0;
      for (let x of P) !x.open && Sw(x.x - S.x) < x.r + 45 && Sw(x.z - S.z) < x.r + 45 && _.push(x);
      return _;
    }
    return {
      update: l,
      reset: V.reset,
      around: AA
    };
  }
