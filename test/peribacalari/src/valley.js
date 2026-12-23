  function rpValley(parent, blocks, rng, camera) {
    const frustum = new pL(),
      projection = new fw(),
      bounds = new aQ();
    function seen(x, z, r, h) {
      bounds.center.set(x + h * .48, h * .5, z - h * .27);
      bounds.radius = r + h * .88;
      return frustum.intersectsSphere(bounds);
    }
    const under = rpUnderstory(parent),
      clusters = {
        MistPine: [],
        MossStone: [],
        MossRock: [],
        Fern: [],
        Mushrooms: [],
        Wildflower: [],
        MossLog: []
      };
    // Yeni vadi parcalari: tasin yarisi Quaternius yosunlu kayasi olur; egrelti, mantar, cicek ve kutuk ayri bir
    // tohumla serpistirilir, boylece mevcut agac ve tas dizilimi degismez.
    let rpSeed = 90127;
    const rpRand = () => (rpSeed = rpSeed * 16807 % 2147483647) / 2147483647;
    function decor(name, x, z, s, yaw) {
      clusters[name].push({x, z, s, yaw});
    }
    function plant(name, x, z, sz, yaw) {
      if (name === 'MossStone' && (Math.abs(Math.round(x * 7.3 + z * 3.1)) % 2 === 0)) {
        const s = sz * 1.35;
        clusters.MossRock.push({x, z, s, yaw});
        blocks.push({x, z, r: .62 * s});
        return;
      }
      if (name === 'MistPine') {
        const a = rpRand() * 6.283, d = 1.6 + rpRand() * 1.4, roll = rpRand();
        if (roll < .38) decor('Fern', x + Math.cos(a) * d, z + Math.sin(a) * d, .8 + rpRand() * .5, rpRand() * 6);
        else if (roll < .52) decor('Mushrooms', x + Math.cos(a) * d * .8, z + Math.sin(a) * d * .8, .7 + rpRand() * .5, rpRand() * 6);
        else if (roll < .74) decor('Wildflower', x + Math.cos(a) * d, z + Math.sin(a) * d, .9 + rpRand() * .5, rpRand() * 6);
        else if (roll < .79 && Math.abs(x) < 100 && Math.abs(z) < 110) {
          const lx = x + Math.cos(a) * 3.2, lz = z + Math.sin(a) * 3.2, yaw2 = rpRand() * 6;
          decor('MossLog', lx, lz, 1, yaw2);
          for (const t of [-.8, .8]) blocks.push({x: lx + Math.cos(yaw2) * t, z: lz - Math.sin(yaw2) * t, r: .45});
        }
      }
      const s = sz / (name === 'MistPine' ? 4.2 : 1);
      clusters[name].push({
        x,
        z,
        s,
        yaw
      });
      blocks.push({
        x,
        z,
        r: name === 'MistPine' ? .47 * s : .946 * s
      });
    }
    for (let i = -4; i <= 4; i++) for (let j = -5; j <= 5; j++) for (let k = 0; k < 11; k++) {
      let x = 24 * i + rng() * 22 - 11,
        z = 24 * j + rng() * 22 - 11;
      if (Math.abs(Math.abs(x - 5 * Math.sin(z * .15)) - 13) < 2.5 && z < 0 && z > -72 || Math.abs(z + 77) < 7.7 || xL.some(o => Math.hypot(x - o.x, z - o.z) < 4.5) || Math.abs(x) < 10 && Math.abs(z) < 16 || Math.abs(x - 6 * Math.sin(z * .104)) < 4.6) continue;
      const edge = Math.abs(x) > 103 || Math.abs(z) > 115;
      if (edge || k % 4 === 0) plant('MossStone', x, z, edge ? 4 : 1.18 + rng() * 1.23, rng() * 6);else plant('MistPine', x, z, 3.5 + rng() * 2.45, rng() * 6);
    }
    for (let [x, z, h] of [[-6.8, -10, 5.4], [-5.22, -12.3, 3.7], [6.63, -7, 4.2], [7.86, -9.1, 5.9], [-6.1, 2.85, 4.9], [7.1, 4.18, 3.95], [5.18, 6.77, 3.2], [-7.4, -71, 4.47], [7.2, -71.7, 5.11], [-6.72, -83.5, 4.19], [7.41, -83.8, 4.96]]) plant('MistPine', x, z, h, rng() * 6);
    for (let [x, z, h] of [[-5.78, -5.55, 1.54], [5.69, -11.7, 1.29], [5.68, -1.78, 1.63], [-5.64, 7.13, 1.98]]) plant('MossStone', x, z, h, rng() * 6);
    const obj = new aw();
    const entries = Object.entries(clusters).map(([name, list]) => {
      const mesh = new OQ(rpModel(name), Cw, list.length);
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(kQ);
      parent.add(mesh);
      return {
        mesh,
        list,
        name
      };
    });
    return function (state) {
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      under(state, seen);
      for (const {
        mesh,
        list,
        name
      } of entries) {
        mesh.count = 0;
        for (const p of list) {
          let dx = p.x - state.x,
            dz = p.z - state.z;
          if (Math.abs(dx) > 31 || dz > 33 || dz < -52 || !seen(p.x, p.z, 1.33 * p.s, (name === "MistPine" ? 4.4 : name === "MossStone" || name === "MossRock" ? 1.7 : 1) * p.s)) continue;
          let fade = 1;
          if (dz > 0 && dz < 5.5 && Math.abs(dx) < 2.4) fade = .38 + .62 * XA(Math.max(Math.abs(dx) / 2.4, dz / 5.5));
          obj.position.set(p.x, 0, p.z);
          obj.rotation.y = p.yaw;
          obj.scale.set(p.s, p.s * fade, p.s);
          obj.updateMatrix();
          mesh.setMatrixAt(mesh.count++, obj.matrix);
        }
        mesh.visible = !!mesh.count;
        mesh.instanceMatrix.clearUpdateRanges();
        if (mesh.count) {
          mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16);
          mesh.instanceMatrix.needsUpdate = true;
        }
      }
    };
  }
  // Small foliage accents share a single mesh and never affect collision or steering.
  function rpUnderstory(group) {
    const r = MQ(6010),
      clump = new yQ(),
      temp = new aw(),
      points = [];
    for (let i = 0; i < 7; i++) {
      let a = i * 2.4,
        h = .24 + r() * .48;
      let blade = Jw(clump, ["9abe79", "559764", "82b776", "568973"][i % 4], .18 * Math.sin(a), h * .45, .18 * Math.cos(a), .006, h, .12, 4);
      blade.rotation.order = "YXZ";
      blade.rotation.y = a;
      blade.rotation.x = .42 + r() * .6;
    }
    for (let i = -1; i <= 1; i++) {
      let y = .32 + r() * .33,
        x = .21 * i;
      Jw(clump, "418264", x, y / 2, .09, .026, y, .027, 4);
      Jw(clump, i ? "ffc875" : "ffeab8", x, y, .09, .099, .094, .037, 5);
    }
    const geom = sw(clump).geometry;
    for (let i = 0; i < 2400; i++) {
      let x = 206 * r() - 103,
        z = 230 * r() - 115;
      if (Math.abs(x - 6 * Math.sin(z * .104)) < 2.18 || Math.abs(z + 77) < 3.78) continue;
      points.push([x, z, .35 + r() * .73, r() * 6.28]);
    }
    for (let side of [-1, 1]) for (let j = 0; j < 85; j++) points.push([side * (3.45 + r() * 4.08), 7 - j * .96, .46 + r() * .61, r() * 6.28]);
    const mesh = new OQ(geom, Cw, points.length);
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(kQ);
    group.add(mesh);
    return (s, seen) => {
      mesh.count = 0;
      for (let p of points) {
        if (Math.abs(p[0] - s.x) > 21 || Math.abs(p[1] - s.z) > 39 || !seen(p[0], p[1], .76, .88)) continue;
        temp.position.set(p[0], 0, p[1]);
        temp.rotation.y = p[3];
        temp.scale.setScalar(p[2]);
        temp.updateMatrix();
        mesh.setMatrixAt(mesh.count++, temp.matrix);
      }
      mesh.instanceMatrix.clearUpdateRanges();
      mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16);
      mesh.instanceMatrix.needsUpdate = true;
    };
  }
  function mf(L, A, w, camera = null) {
    const frustum = camera && new pL(), proj = camera && new fw(), bounds = camera && new aQ();
    let Q = MQ(713),
      g = [],
      P = (F, B) => w && (Math.abs(B + 77) < 5 || w.some(I => (F - I.x) ** 2 + (B - I.z) ** 2 < 8)),
      H = (F, B, I) => {
        if (w?.capValley && (Math.abs(B)>25 || I < -103 || I>11)) return;
        P(B, I) || A.some(s => Xw(s, {
          x: B,
          z: I
        }) < s.r + (F === "amber" ? 1 : 1.6)) || g.some(s => Xw(s, {
          x: B,
          z: I
        }) < (F === "amber" ? 2.12 : s.kind === "amber" ? 3 : 8.5)) || Math.abs(B) < 2.9 && Math.abs(I + 22.35) < 2.9 && F === "amber" || g.push({
          x: B,
          z: I,
          kind: F,
          revive: 0
        });
      };
    H("shield", 0, -7.4), H("haste", 6, 2.2), H("triple", -6.32, -1.7), H("triple", 2, -20);
    for (let [F, B] of [[0, -2.2], [0, -4.8], [0, -9.9], [3.52, 1.1], [-3.1, -.86], [1.73, 5.17], [2.3, 8.3]]) H("amber", F, B);
    for (let F = 0; F < 300; F++) {
      let B = Q() * 198 - 99,
        I = Q() * 222 - 111;
      Math.abs(B) < 10 && Math.abs(I) < 25 || H(["shield", "haste", "triple"][F % 3], B, I);
    }
    for (let F = 0; F < 337; F++) {
      let B = Q() * 201 - 100.5,
        I = Q() * 227 - 113.5,
        s = Q() * EQ;
      if (!(Math.abs(B) < 12 && Math.abs(I) < 25)) for (let G = 0; G < 3; G++) H("amber", B + 2.8 * G * EA(s + G * .18), I + 2.8 * G * RA(s + G * .18));
    }
    function f(F, B, I) {
      if (w?.capValley && (Math.abs(F) > 28 || B < -106 || B > 14)) return;
      if (P(F, B) || A.some(G => Xw(G, {
        x: F,
        z: B
      }) < G.r + 1.78) || g.some(G => Xw(G, {
        x: F,
        z: B
      }) < 2.73)) return;
      let s = {
        kind: I,
        x: F,
        z: B,
        r: .78,
        urn: !0,
        open: !1,
        revive: 0
      };
      g.push(s), A.push(s);
    }
    f(0, -22.35, "haste"), f(10, 2.12, "shield"), f(-5.25, 9.3, "triple");
    for (let F = 0; F < 205; F++) {
      let B = Q() * 195 - 97.5,
        I = Q() * 220 - 110;
      (Math.abs(B) > 13 || Math.abs(I) > 22) && f(B, I, ["triple", "shield", "haste"][F % 3]);
    }
    let K = {},
      v = new aw();
    for (let F in Wf) {
      let B = qs(L, F),
        I = new OQ(B, Cw, g.length);
      I.frustumCulled = !1, I.instanceMatrix.setUsage(kQ), L.add(I), K[F] = I;
    }
    function M(F, B, I) {
      if (camera) frustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      for (let s in K) K[s].count = 0;
      for (let s = 0; s < g.length; s++) {
        let G = g[s],
          T = G.kind === "amber";
        if (F.t < G.revive || Math.abs(G.x - F.x) > 23 || Math.abs(G.z - F.z) > 40) continue;
        if (G.urn && G.revive) {
          if (Xw(F, G) < 2.4 || F.pursuers.some(C => C.live && Xw(C, G) < 2)) continue;
          G.open = !1, G.revive = 0;
        }
        let E = G.urn && !G.open;
        if (!E && F.started && !F.ended && Xw(G, F) < (T ? 1.27 : 1.53)) {
          dE(F, G.kind), G.revive = F.t + (T ? 16 : 26), I(G);
          continue;
        }
        // Culling only affects drawing. Revivals, collisions and pickups still run.
        if (camera) {
          bounds.center.set(G.x, 1, G.z);
          bounds.radius = 2.6;
          if (!frustum.intersectsSphere(bounds)) continue;
        }
        let J = K[E ? "urn" : G.kind];
        v.position.set(G.x, E ? 0 : (T ? .63 : 1.11) + .08 * EA(3 * B + s), G.z), v.scale.setScalar(E ? 1 : T ? 1.12 : .87), v.rotation.y = E ? s * .34 : T ? B * 1.9 + s : .16 * EA(s + 2 * B), v.updateMatrix(), J.setMatrixAt(J.count++, v.matrix);
      }
      for (let s in K) K[s].instanceMatrix.needsUpdate = !0;
    }
    return {
      update: M,
      reset: () => g.forEach(F => {
        F.revive = 0, F.open = !1;
      })
    };
  }
  function $E(L, A) {
    let w = MQ(312),
      Q = [],
      g = [],
      P = new Ww(300, 340, 120, 136);
    P.rotateX(-Math.PI / 2);
    let H = ew(A, P, (G, T, E) => {
      let J = bw("366e71", "89b67e", .5 + .3 * EA(G * .26 + E * .16) + .18 * RA(E * .43));
      return bw(J, "e4b884", Math.max(0, 1 - Math.abs(G - 6 * EA(E * .104)) / 4.77));
    });
    H.material = L.surface(1);
    const forest = rpValley(A, Q, w, L.camera);
    let f = hA(A);
    for (let G = 0; G < 33; G++) {
      let T = -G * 1.6 - 3,
        E = 6 * EA(T * .104) + (G % 2 ? .32 : -.32);
      for (let J of [-.105, .105]) Jw(f, "84624c", E + J, .022, T, .097, .045, .097, 6).scale.z = 1.8;
    }
    sw(f);
    let K = hA(A);
    const stream = mA(K, "319eae", 0, .025, -77, 255, .045, 6.52, 0);
    stream.material = L.surface(2);
    rpPlace(K, "StoneBridge", 0, 0, -77);
    for (let side of [-1, 1]) {
      for (let d = 6.4; d < 110; d += 2.5) Q.push({
        x: side * d,
        z: -77,
        r: 3.18
      });
      for (let j = 0; j < 10; j++) Q.push({
        x: side * 3.32,
        z: -72.5 - j,
        r: .405
      });
    }
    K.visible = false;
    let v = hA(A);
    for (let G of [-1, 1]) for (let T = 0; T < 65; T++) {
      let E = -T - 5,
        J = G * 13 + 5 * EA(E * .15),
        C = .95;
      Jw(v, "a4bc89", J, .012, E, C, .016, C, 7);
    }
    sw(v);
    let M = xL.map(({
        x: G,
        z: T
      }, E) => {
        let J = hA(A, G, .19, T);
        pw(J, "ffda77", 0, 0, 0, 1.293, .072, 24, 5).rotation.x = Math.PI / 2;
        const relic = rpPlace(J, ["Wool", "Bell", "Thread", "Hoof", "Scarf"][E], 0, .29, 0, 1.28);
        if (E === 1 || E === 2) relic.rotation.x = -.49;
        return sw(J), J;
      }),
      F = rpEchoRing(A);
    let B = Array.from({
        length: 6
      }, () => {
        let G = hA(A);
        rpRhombus(G, RP_K.ink, 0, 0, 2.05, .2, .1), rpRhombus(G, RP_K.red, 0, 0, 1.95, .11, .13);
        for (let i = 0; i < 4; i++) {
          let a = i * Math.PI / 2;
          rpDiamond(G, RP_K.gold, Math.sin(a) * 1.38, .14, Math.cos(a) * 1.38, .22, .05);
        }
        return sw(G), G;
      }),
      I = pw(A, "ffdf83", Mg.x, .26, Mg.z, 2, .12);
    I.rotation.x = Math.PI / 2;
    let s = mf(A, Q, [...xL, Mg]);
    return {
      reset: s.reset,
      update(G, T, E) {
        forest(G), K.visible = Math.abs(G.z + 77) < 52, !G.complete && s.update(G, T, E), I.visible = G.found === 31, F(G, T);
        for (let J = 0; J < M.length; J++) {
          let C = M[J],
            U = (G.x - C.position.x) ** 2 + (G.z - C.position.z) ** 2;
          C.visible = !(G.found & 1 << J) && U < (G.echo ? 900 : 85), C.visible && (C.rotation.y = .19 * EA(T * 1.64 + J), C.scale.setScalar((G.echo ? 1.28 : 1) + .058 * EA(T * 4) + rpEchoPop(G, Math.sqrt(U))));
        }
        for (let J = 0; J < B.length; J++) {
          let C = G.pursuers[J],
            U = B[J];
          U.visible = !!(G.echo && C.live && !C.daze), U.visible && (U.position.set(C.x, .02, C.z), U.rotation.y = T * 1.2 + J, U.scale.setScalar(1 + .08 * EA(T * 6 + J)));
        }
      },
      around(G) {
        g.length = 0;
        for (let T of Q) !T.open && Math.abs(T.x - G.x) < 45 + T.r && Math.abs(T.z - G.z) < 45 + T.r && g.push(T);
        return g;
      }
    };
  }
  function AM(L, A = -1) {
    if (!L.started || L.ended) return null;
    let w = null,
      Q = 1 / 0;
    for (let g of L.pursuers) {
      if (!g.live || g.flee || g.stun || g.daze || g.blind) continue;
      let P = g.x - L.x,
        H = g.z - L.z,
        f = Math.hypot(P, H);
      if (f > 26 || f < .001) continue;
      let K = ((L.vx - g.vx) * P + (L.vz - g.vz) * H) / f;
      if (K < -.6 && f > 6 && !g.warn && !g.rush) continue;
      let v = f < 7 || g.rush > 0 || g.warn > 0 || f < 13 && K > 0 && f / K < .8,
        M = f - Math.min(3, Math.max(0, K) * .18) - (v ? 8 : 0) - (g.idx === A ? 1.4 : 0);
      M < Q && (Q = M, w = {
        c: g,
        d: f,
        danger: v
      });
    }
    return w;
  }
  var Ig = [{
    id: "oasis",
    name: "Vaha",
    info: "Kehribar, PIRT beklemesini 1 sn azalt\u0131r.",
    goal: 0,
    colors: {}
  }, {
    id: "ember",
    name: "K\xF6z",
    info: "PIRT ile %12,5 daha h\u0131zl\u0131 depar at.",
    goal: 4,
    colors: {
      c3783c: "7e392a",
      edb77f: "e0a36b",
      e3a05c: "e88639",
      d68e48: "c44f1c",
      dd9447: "b44422",
      eaad63: "e67032",
      f4be79: "f2a54f",
      "074953": "541526",
      "11867f": "d82a1b",
      "0a6369": "93232b",
      "30b1a0": "fa4d1e",
      "3fb4a3": "ff6430",
      "1ccbb6": "ff8c19",
      d7502c: "ff962d",
      bc3d21: "ffb94e",
      c34b23: "ffb52f"
    }
  }, {
    id: "dusk",
    name: "Alacakaranl\u0131k",
    info: "Dikkat da\u011F\u0131n\u0131kl\u0131\u011F\u0131 2,4 sn yerine 3,2 sn s\xFCrer.",
    goal: 12,
    colors: {
      c3783c: "484159",
      edb77f: "a2a1ba",
      e3a05c: "988eaf",
      ffebc7: "f6dfcb",
      "69372c": "22162e",
      "40252a": "21182c",
      d68e48: "706792",
      dd9447: "b395bc",
      eaad63: "998aac",
      f4be79: "d4bdd7",
      "074953": "22144a",
      "11867f": "7145d8",
      "0a6369": "40278a",
      "30b1a0": "9770ea",
      "3fb4a3": "b07afd",
      "1ccbb6": "40f6fd",
      d7502c: "2083c2",
      bc3d21: "46c8df",
      c34b23: "46c8df",
      ffd178: "c0faff",
      e69838: "5ac6e9",
      fcb34f: "b9eafe",
      c98040: "74607d",
      dc9e5b: "aa93ac"
    }
  }];
