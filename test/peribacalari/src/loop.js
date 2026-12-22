    function dg(X) {
      _ && (X = 0), m += X, h === "enter" && (l = uw(l + X / 1.1), l === 1 && (h = "game", aA.atmosphere(!0), eA())), h === "back" && (l = uw(l - X / .77), l || (h = "home", eA())), z === null && (x *= Math.exp(-X * 4.75)), S = Yw(0, S - X * 1.21), AA = Yw(0, AA - X), HA = Yw(0, HA - X * 2.83);
      let vA = XA(l),
        WA = h === "game" && !_;
      if (WA) if (I.started || (I.notice = Yw(0, I.notice - X)), I.ended) W -= X, W <= 0 && YA();else {
        let hw = function (r, y) {
            return +(G.has(r) || G.has(y));
          },
          FQ = {
            x: E.x + hw("KeyD", "ArrowRight") - hw("KeyA", "ArrowLeft"),
            z: E.z + hw("KeyS", "ArrowDown") - hw("KeyW", "ArrowUp")
          };
        Math.hypot(FQ.x, FQ.z) > .11 && (I.started = !0);
        let NL = Math.ceil(X * 90),
          dP = F.around(I);
        for (let r = 0; r < NL; r++) qE(I, FQ, X / NL, dP, FA);
        rpFood(true, dP);
        let vg = AK(I, dP);
        vg && aA.play(vg === "open" ? "passage" : "unlock", .7), vg === "open" && (v.position.set(I.gate.x, 0, I.gate.z), v.visible = !0), vg === "enter" && (cA.chapter = 2, cA.introSeen = true, rpAdd(0), j(), rpEnterValley(), i("arrival"), rpTransition(1));
        let WP = uI(I);
        WP === "clue" && (aA.play("unlock", .65), rpTrace()), WP === "finish" && rpFinishBridge(), I.chapter === 3 && rpRoute(), I.chapter === 4 && rpRoute4(), I.chapter===6&&capRoute(), I.chapter === 5 && (rpRoute5(), rpGlare(X)), I.ended && (W = .79, rA());
      }
      rpFood(false, []);
      k === null && !U && (c = null), rpAimAng = c !== null && !_ && !I.ended ? c : null, e.visible = !1, rpDust(I.chapter === 3 && vA > .43, m, N()), rpWorld(I, m, vA > .43, N()), rpMusic(I, h), Cw.uniforms.snowMode.value += ((I.chapter === 3 && vA > .43 ? 1 : 0) - Cw.uniforms.snowMode.value) * .06, L.mist(I.chapter >= 2 && vA > .43 ? I.echo ? .082 : I.chapter === 3 ? .36 : I.chapter >= 4 ? .2 : .55 : 0), GA(X, vA), w.visible && g(m), Q.visible && (v.visible && v.scale.setScalar(1 + .045 * EA(m * 4)), F.update(I, m, q), s.forEach((hw, FQ) => hw(I.pursuers[FQ], m, WA ? X : 0)));
      let Aw = w.visible,
        ZA = WA && !I.ended ? uw(Math.hypot(I.vx, I.vz) / 8.2) : 0;
      WA && !_ && k !== null && Iw();
      let Fw = I.spit / iI,
        PQ = U ? XA((o - U + X * .5) / o) : XA((Fw - .55) / .45);
      P.root.position.set(Aw ? 0 : I.x, 0, Aw ? 0 : I.z), P.animate(m, X, vA, {
        yaw: c === null ? I.turn * .37 : uw(fg(c - I.angle), -1.87, 1.87),
        pitch: I.spit ? .137 : -.015
      }, Aw ? EA(S * Math.PI) : PQ, Fw, ZA, EA(S * Math.PI), I), P.root.rotation.set(0, P.root.rotation.y + (Aw ? x : I.angle + Math.PI - 2 * Math.PI * XA(I.spinTime / YI)), 0), P.root.rotateX(Aw || !I.boost ? 0 : -.095 * EA(Math.PI * I.boost / .68)), P.root.rotateZ(Aw ? 0 : -I.turn * .085), P.root.scale.set(Aw ? 1 : 1.57, Aw ? 1 : 1.34, Aw ? 1 : 1.34), P.root.visible = true, rpShield(P.root, Aw ? 0 : I.immune, m), WA && U > 0 && !I.ended && (U = Yw(I.spit, U - X), !U && I.spit <= 0 && O()), Q.visible && M.update(I, WA ? X : 0), WA && (jP(), aA.tick(I)), L.draw(m, UA), UA = !1;
    }
    function VQ(X) {
      if (requestAnimationFrame(VQ), document.hidden || _ && !UA) return;
      let vA = Kw ? X - Kw : 16.67;
      Kw = X;
      let WA = N() || h === "home" && z === null && S === 0 ? 30 : 60;
      if (!UA && X - jA < 1e3 / WA - 1.4) return;
      h === "game" && _A(vA);
      let Aw = jA ? uw((X - jA) / 1e3, .001, .084) : .016;
      jA = X, dg(Aw);
    }
