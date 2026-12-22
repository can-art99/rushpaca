  function gM({
    scene: L,
    surface: A
  }) {
    let w = MQ(99128),
      Q = (e, o) => Rw(e, o, w()),
      g = e => e[w() * e.length | 0],
      {
        palm: P,
        shrub: H,
        cactus: f,
        rock: K,
        flower: v,
        bluff: M,
        near: F,
        flora: B,
        mesa: I
      } = pf(L, s, w);
    function s(e, o) {
      let D = XA(Yw((Sw(e) - 2.85) / 6, (-o - 14) / 7)),
        k = .85 + .83 * EA(e * .55 + o * .22) + .31 * RA(o * .87 - e * .43) + .09 * RA(o * 2.15 + e * .65),
        z = XA(1.28 - Math.hypot((e + 7.4) / 5.2, (o + 6.1) / 6.1)) * 2.6;
      return Yw(0, D * k) - z;
    }
    let G = new Ww(82, 82, 124, 124);
    G.rotateX(-Math.PI / 2), G.translate(0, 0, -14);
    let T = G.attributes.position;
    for (let e = 0; e < T.count; e++) {
      let o = T.getX(e),
        D = T.getZ(e);
      T.setY(e, s(o, D));
    }
    G.computeVertexNormals();
    let E = ew(L, G, (e, o, D) => {
      let k = .32 + .25 * RA(D * .7 + e * .32) + .23 * EA(e * .9 - D * .45) + .094 * RA(D * 3 + e * .84),
        z = bw("dc8d59", "fac68a", k);
      return o < -.02 && (z = bw("fff0ab", z, XA((o + .3) * 3.65))), o > .05 && (z = bw(z, "e9bd7a", oQ(o / 2, .68))), z;
    });
    E.material = A(1);
    let J = Jw(L, "28afa7", -7.4, -.241, -6.1, 8.7, .12, 8.7, 56);
    J.material = A(2);
    for (let e = 0; e < 19; e++) {
      let o = -53 + e * 6;
      rpPlace(I, "RedCanyon", o, 0, Q(-44, -34), Q(3.6, 5.92) * (Sw(o) < 8 ? .55 : 1), Q(-.5, .52));
    }
    for (const [x, z, size, rot] of [[-12, -21, 5.51, .15], [11, -23, 5.49, -.64], [8.51, -11, 2.71, .28], [-8, -12, 2.55, .12], [-5.37, -18, 2.41, -.3], [4.92, -17.8, 1.55, .43], [6.13, -6.41, 1.37, -.09], [-5.23, -5.42, 1.54, .05], [3.07, -4.46, .71, -.43]]) rpPlace(I, 'RedCanyon', x, -.11, z, size, rot);
    rpPlace(I, 'SunGateV2', 2.01, .01, -12.84, .821, -.17);
    sw(I);
    for (const [x, z, size, a] of [[-4.29, -6.31, 1.17, .44], [-5.14, -9.72, 1.12, .71], [-6.73, -11.2, 1.37, 1], [4.73, -9.6, 1.18, 2.76], [3.36, -5.42, .76, 2.28], [-2.48, -3.91, .991, .11], [3.05, -2.9, .803, 2.33]]) rpPlace(B, 'OasisPalm', x, Math.max(-.21, s(x, z)) - .08, z, size, a);
    for (const [x, z, size, n, a] of [[1.38, -.91, .557, 1, -.17], [1.25, -.46, .318, 0, .23], [-1.22, -.33, .499, 0, .1], [-1.69, -1.47, .51, 1, .6], [2.22, -4.19, .73, 1, .2], [3.13, -4.9, .48, 0, .17], [3.8, -7.81, .91, 0, .1], [-3.12, -6.26, .72, 1, .16], [-3.4, -9, .63, 0, -.22], [-5.1, -12, .88, 1, -.3], [2.52, -15, .72, 1, .2], [-1.66, -6.34, .47, 1, .2]]) rpPlace(F, n ? 'Saguaro' : 'Bloom', x, s(x, z) - .027, z, size, a);
    for (let e = 0; e < 84; e++) {
      let o = (w() > .5 ? 1 : -1) * Q(2.7, 9),
        D = Q(-15, 2.5),
        k = s(o, D);
      k < -.15 || (e % 2 ? K(B, o, k, D, Q(.17, .83)) : H(B, o, k, D, Q(.12, .55), e % 3));
    }
    for (let e = 0; e < 245; e++) {
      let o = Q(-4.2, 4.2),
        D = Q(-14, 2.7);
      if (D > -.8 && Sw(o) < .72) continue;
      let k = s(o, D),
        z = Q(.012, .073);
      K(F, o, k, D, z, g(["ffda7b", "e9873f", "d76f2e", "ffedaf"]));
    }
    for (let e of [-1, 1]) {
      for (let o = 0; o < 5; o++) {
        let D = e * Q(1.09, 1.58),
          k = Q(.24, 1.37);
        K(F, D, 0, k, Q(.13, .37));
      }
      H(F, e * 1.13, 0, .78, .244), H(F, e * 1.32, 0, .334, .216, 1);
    }
    sw(B), sw(F);
    let U = hA(L);
    for (let e = 0; e < 21; e++) {
      let o = hA(U, Q(-53, 53), Q(6, 17), Q(-52, -23)),
        D = Q(.9, 2.4);
      for (let k = -3; k < 4; k++) BL(o, "efc794", k * D * .59, 0, 0, D * 1.22, D * Q(.09, .23) * (1 - Sw(k) * .19), D * .7, 10);
    }
    sw(U).layers.set(1);
    let n = Array.from({
        length: 52
      }, () => [Q(-4.6, 4.6), Q(.1, 4.7), Q(-11, 1.9)]),
      Y = new sP(new ow().setFromPoints(n.map(e => vQ(...e))), new ig({
        color: 16773025,
        size: .024,
        transparent: !0,
        opacity: .73,
        depthWrite: !1
      }));
    return L.add(Y), Y.layers.set(1), e => {
      let o = Y.geometry.attributes.position;
      n.forEach(([D, k, z], a) => o.setXYZ(a, D + EA(e * .65 + a) * .72, k + .2 * RA(e + a * 5), z + .25 * EA(a + e))), o.needsUpdate = !0, U.position.x = 3 * EA(e * .026);
    };
  }
