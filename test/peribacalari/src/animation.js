  for (let L of Object.values(sL)) for (let A of Object.values(L.clips)) {
    let w = atob(A.raw);
    A.data = new Int16Array(Uint8Array.from(w, Q => Q.charCodeAt(0)).buffer), delete A.raw;
  }
  // Test: daha ince alpaka. Govde ve bacaklar yanlardan daraltilir, bas ve kulaklar ayni kalir.
  // Yalnizca cizim verisi degisir; animasyonlar, carpisma, kayit ve soket noktalari korunur.
  var RP_SLIM = .88;
  function rpSlim(y) {
    let t = Math.min(1, Math.max(0, (y - 1.5) / .35));
    return RP_SLIM + (1 - RP_SLIM) * t * t * (3 - 2 * t);
  }
  // Karin cizgisini hafifce yukari toplar; bacaklar (y < .65) ve boyun (y > 1.25) etkilenmez.
  var RP_TUCK = .05;
  function rpTuck(y, z) {
    if (y < .65 || y > 1.25 || z < -.8 || z > .7) return 0;
    let t = y < .95 ? (y - .65) / .3 : (1.25 - y) / .3;
    return RP_TUCK * t * t * (3 - 2 * t);
  }
  function PM(L, A, w) {
    let Q = sL[A],
      g = (Q.count + 3) * 3,
      P = hA(L),
      H = new Float32Array(g),
      f = new jw(H, 3);
    f.setUsage(kQ);
    let K = new ow();
    K.setIndex(Q.indices), K.setAttribute("position", f);
    let v = Q.swatches.flatMap(T => ML(w[T]));
    v.push(...Array(9).fill(0)), K.setAttribute("color", new Pw(v, 3));
    let M = ew(P, K, null);
    M.frustumCulled = !1;
    let F = new iw({
      vertexColors: !0,
      uniforms: Cw.uniforms,
      vertexShader: Cw.vertexShader.replace("vec3 localNormal=normal;", "vec3 localNormal=vec3(0.,1.,0.);"),
      fragmentShader: Cw.fragmentShader.replace("vec3 n=normalize(wn)", "vec3 n=normalize(cross(dFdx(w),dFdy(w)))")
    });
    M.material = F;
    function B(T, E, J = 1, C = !0, U = !1) {
      let c = Q.clips[T],
        n = (C ? E / c.time % 1 : uw(E / c.time)) * (c.count - 1),
        Y = Math.min(Math.floor(n), c.count - 2),
        e = n - Y,
        o = c.data,
        D = Y * g,
        k = (Y ? Y - 1 : C ? c.count - 2 : 0) * g,
        z = (Y + 2 < c.count ? Y + 2 : C ? 1 : c.count - 1) * g,
        a = e * e,
        V = e * e * e,
        m = .5 * (2 * a - e - V),
        h = 1 + .5 * (3 * V - 5 * a),
        _ = .5 * (e + 4 * a - 3 * V),
        l = .5 * (V - a);
      for (let AA = 0; AA < g; AA += 3) {
        let S = U === 2 ? J * XA((.98 - H[AA + 1]) * 3) : U ? J * XA((H[AA + 1] - 1.38) * 2.2) : J,
          R = A === "hero" && AA < Q.count * 3,
          W = R ? rpSlim(H[AA + 1]) : 1,
          V = R ? rpTuck(H[AA + 1], H[AA + 2]) : 0;
        for (let x = AA; x < AA + 3; x++) {
          let d = A === "hero" ? (m * o[k + x] + h * o[D + x] + _ * o[D + x + g] + l * o[z + x]) * 2e-4 : (o[D + x] + e * (o[D + x + g] - o[D + x])) * 2e-4;
          if (x === AA) d *= W;
          else if (x === AA + 1) d += V;
          H[x] += (d - H[x]) * S;
        }
      }
      f.needsUpdate = !0;
    }
    function I(T) {
      return vQ().fromArray(H, Q.count * 3 + T * 3);
    }
    function s(T) {
      let E = Ig[T].colors,
        J = K.attributes.color,
        C = Q.names.map(U => ML(E[U] || w[Q.names.indexOf(U)]));
      Q.swatches.forEach((U, c) => J.setXYZ(c, ...C[U])), J.needsUpdate = !0;
    }
    return {
      root: P,
      p: H,
      sample: B,
      socket: I,
      tintLook: s,
      swap: T => {
        let E = K.attributes.color,
          J = T.map(ML);
        Q.swatches.forEach((C, U) => E.setXYZ(U, ...J[C])), E.needsUpdate = !0;
      }
    };
  }
  function HM(L) {
    let A = PM(L, "hero", sL.hero.palette),
      w = A.root,
      Q = xI(w, 0, 0, 0, .62, 1.11, .58),
      g = 0,
      P = 0,
      H = 0;
    function f(K, v, M, F, B, I, s, G, T) {
      let E = s > 0 ? Math.hypot(T.vx, T.vz) : 0;
      P = Rw(P, E, 1 - Math.exp(-v * (E > P ? 18 : 13)));
      let J = XA(P / 2.4),
        C = XA((P - 2.1) / 4.65);
      g += v * (.41 + P * .199) / (1 + Math.max(0, P - 8.3) * .046), A.sample("Idle", K), J < .35 && A.sample("Idle", 0, 1 - J / .35, !0, 2), J > .001 && C < .999 && A.sample("Walk", g * sL.hero.clips.Walk.time, J), C > .001 && A.sample("Run", g * sL.hero.clips.Run.time, C);
      let U = T.lift * M;
      if (Q.material.opacity = .58 - .34 * U / zI, T.air && M > 0) {
        let e = 1 - T.air / df,
          o = M * XA(Math.min(e * 6, (1 - e) * 6));
        A.sample("Jump", (.205 + .675 * e) * sL.hero.clips.Jump.time, o, !1);
      }
      if (T.boost > 0) {
        let e = 1 - T.boost / .68;
        A.sample("FartBoost", e * .52, .28 * EA(e * Math.PI), !1, !0);
      }
      if (H = Rw(H, F.yaw, 1 - Math.exp(-v * 16)), B || I) {
        let e = I > 0 ? .15 + (1 - I) * .37 : .146 * B;
        A.sample("Spit", e, .56 * uw(B + I) * M, !1, !0);
      }
      let c = A.p,
        n = A.socket(0),
        Y = H * .97 + (1 - M) * (.075 * EA(K * 1.5) + .318);
      for (let e = 0; e < c.length; e += 3) {
        let o = c[e + 1],
          D = c[e],
          k = c[e + 2];
        if (o > 1.25) {
          let z = XA((o - 1.25) * 1.23),
            a = RA(Y * z),
            V = EA(Y * z);
          if (B > 0 && k > n.z - .5) {
            let m = XA((k - n.z + .5) * 4.2) * XA((.21 - Math.abs(n.y - o)) * 7.5);
            D += (D - n.x) * m * .38 * B;
          }
          c[e] = D * a + (k - .72) * V, c[e + 2] = .72 - D * V + (k - .72) * a;
        }
        c[e + 1] += G * .135 + U / 1.34;
      }
      w.rotation.y = Rw(-.89 + .038 * EA(.73 * K), -Math.PI, M);
    }
    return {
      root: w,
      animate: f,
      tintLook: A.tintLook,
      mouth: () => w.localToWorld(A.socket(0)),
      tail: () => w.localToWorld(A.socket(2))
    };
  }
