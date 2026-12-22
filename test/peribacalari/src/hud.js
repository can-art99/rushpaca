    let TA = [...BA("life").children];
    function iA(X, vA) {
      let WA = BA(X);
      WA.textContent !== String(vA) && (WA.textContent = vA);
    }
    let vw = BA("foxAlert"),
      tw = vQ(),
      Qw = vQ(),
      wQ = -1;
    function SQ() {
      let X = AM(I, wQ);
      if (!X) {
        vw.hidden = !0, wQ = -1;
        return;
      }
      let {
        c: vA,
        d: WA,
        danger: Aw
      } = X;
      wQ = vA.idx, tw.set(I.x, .8, I.z).project(A), Qw.set(vA.x, .6, vA.z).project(A);
      let ZA = Math.atan2(tw.y - Qw.y, (Qw.x - tw.x) * A.aspect),
        Fw = .17,
        PQ = (.5 + .5 * tw.x + Math.cos(ZA) * Fw) * 100,
        hw = (.5 - .5 * tw.y + Math.sin(ZA) * Fw * A.aspect) * 100;
      vw.classList.toggle("lynx",I.chapter===6);
      vw.hidden = !1, vw.style.left = PQ.toFixed(2) + "%", vw.style.top = hw.toFixed(2) + "%", vw.style.transform = "translate(-50%,-50%) rotate(" + ZA.toFixed(3) + "rad)", vw.style.setProperty("--a", (-ZA).toFixed(3) + "rad"), vw.classList.toggle("wolf", !!vA.wolf && I.chapter === 2), vw.classList.toggle("bear", I.chapter === 3), vw.classList.toggle("eagle", I.chapter === 4), vw.classList.toggle("jackal", I.chapter === 5), vw.classList.toggle("near", Aw), vw.style.opacity = String(Math.min(1, .58 + (26 - WA) * .03));
    }
    // Gecit acilinca yon isareti: gecit ekrandaysa ustunde ziplayan altin ok, degilse alpakanin yaninda yonu gosteren rozet.
    function rpGateHud() {
      let mk = BA("gateMark"),
        pt = BA("gatePoint");
      const gt = I.chapter >= 4 ? I.exit : I.chapter === 1 ? I.gate : null;
      if (!gt || I.ended || I.complete || h !== "game") {
        mk.hidden = pt.hidden = !0;
        return;
      }
      tw.set(gt.x, 3.4, gt.z).project(A);
      let gx = .5 + .5 * tw.x,
        gy = .5 - .5 * tw.y,
        onScreen = tw.z < 1 && gx > .06 && gx < .94 && gy > .14 && gy < .8;
      if (onScreen) {
        mk.hidden = !1, pt.hidden = !0, mk.style.left = (gx * 100).toFixed(2) + "%", mk.style.top = (gy * 100).toFixed(2) + "%";
        return;
      }
      mk.hidden = !0, Qw.set(I.x, .8, I.z).project(A), tw.set(gt.x, .6, gt.z).project(A);
      let behind = tw.z > 1,
        dx = (tw.x - Qw.x) * (behind ? -1 : 1),
        dy = (tw.y - Qw.y) * (behind ? -1 : 1),
        a = Math.atan2(-dy, dx * A.aspect),
        r = .21;
      pt.hidden = !1;
      pt.style.left = ((.5 + .5 * Qw.x + Math.cos(a) * r) * 100).toFixed(2) + "%";
      pt.style.top = ((.5 - .5 * Qw.y + Math.sin(a) * r * A.aspect) * 100).toFixed(2) + "%";
      pt.style.transform = "translate(-50%,-50%) rotate(" + a.toFixed(3) + "rad)", pt.style.setProperty("--a", (-a).toFixed(3) + "rad");
    }
    function rpAimHud() {
      let box = BA("spitArc"),
        svg = box.firstElementChild;
      if (rpAimAng === null) {
        box.hidden = !0;
        return;
      }
      box.hidden = !1;
      let W = box.clientWidth,
        H = box.clientHeight,
        lock = rpAssist(I, rpAimAng),
        ang = lock ? lock.ang : rpAimAng,
        sx = Math.sin(ang),
        sz = Math.cos(ang),
        P = (x, y, z) => (tw.set(x, y, z).project(A), [(.5 + .5 * tw.x) * W, (.5 - .5 * tw.y) * H]),
        y0 = 1.55 + (I.lift || 0),
        reach = lock ? Math.hypot(lock.target.x - I.x, lock.target.z - I.z) : 99,
        pts = [],
        T = 0;
      // gercek ucus yolu (yatay RP_SPIT_V, dikey .42, yercekimi 18) ekrana izdusurulur: her yonde dogru gorunur
      for (; T < 1.2; T += .025) {
        let y = y0 + .42 * T - 9 * T * T,
          d = 1.42 + RP_SPIT_V * T;
        if (y < 0 || d > reach) break;
        pts.push(P(I.x + sx * d, y, I.z + sz * d));
      }
      let dEnd = Math.min(reach, 1.42 + RP_SPIT_V * T),
        lx = I.x + sx * dEnd,
        lz = I.z + sz * dEnd;
      if (lock) {
        let f = lock.target,
          t = reach / RP_SPIT_V;
        lx = f.x + (f.vx || 0) * t, lz = f.z + (f.vz || 0) * t;
      }
      let ring = (r, n) => {
        let o = "";
        for (let i = 0; i <= n; i++) {
          let q = i / n * Math.PI * 2,
            [u, v] = P(lx + Math.sin(q) * r, .06, lz + Math.cos(q) * r);
          o += (i ? "L" : "M") + u.toFixed(1) + " " + v.toFixed(1);
        }
        return o + "Z";
      };
      svg.setAttribute("viewBox", "0 0 " + W.toFixed(0) + " " + H.toFixed(0));
      if (pts.length < 2) pts = [P(I.x, y0, I.z), P(lx, .3, lz)];
      let [mx, my] = pts[0],
        [ex, ey] = pts[pts.length - 1],
        g = svg.querySelector("linearGradient");
      g.setAttribute("x1", mx.toFixed(1)), g.setAttribute("y1", my.toFixed(1)), g.setAttribute("x2", ex.toFixed(1)), g.setAttribute("y2", ey.toFixed(1));
      svg.querySelector(".arc").setAttribute("d", pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(""));
      svg.querySelector(".r1").setAttribute("d", ring(lock ? 1.15 : .85, 20));
      svg.querySelector(".r2").setAttribute("d", ring(lock ? .55 : .34, 12));
      box.classList.toggle("lock", !!lock);
    }
    function jP() {
      SQ(), rpAimHud(), rpGateHud(), iA("timer", _f(I.t));
      let X = BA("driving");
      if (!X.hidden) {
        let ZA = "S\xDCR\xDCKLE",
          Fw = X.querySelector("span");
        Fw.textContent !== ZA && (Fw.textContent = ZA);
      }
      iA("pack", I.pursuers.reduce((ZA, Fw) => ZA + (Fw.live ? 1 : 0), 0)), iA("kills", I.kills);
      let vA = I.z > 39 ? "KIZIL KANYON" : I.x < -42 ? "TUZ D\xDCZL\xDC\u011E\xDC" : I.z < -50 ? "KUZEY VAHALARI" : I.x > 22 ? "TA\u015E GE\xC7\u0130T" : "G\xDCNE\u015E VAD\u0130S\u0130";
      BA("sonar").hidden = I.chapter < 2, I.chapter >= 2 && iA("echoTime", I.echoCD > 0 ? String(Math.ceil(I.echoCD)) : "YANKI"), iA("animal", I.chapter===6?"VAŞAK":I.chapter === 5 ? "ÇAKAL" : I.chapter === 4 ? "KARTAL" : I.chapter === 3 ? "AYI" : I.chapter === 2 ? "TAK\u0130P\xC7\u0130" : "T\u0130LK\u0130"), iA("points", aL(I) + " P"), iA("zone", I.chapter===6?capBrief():I.chapter === 5 ? rpBrief5() : I.chapter === 4 ? rpBrief4() : I.chapter === 3 ? rpBrief() : I.gate ? mP(I) : I.chapter === 2 ? bI(I) : I.kills >= 10 ? "GE\xC7\u0130T \xB7 " + Math.min(I.kills, 20) + "/20 T\u0130LK\u0130 \xB7 " + (I.t >= 90 ? "S\xDCRE TAMAM" : "01:30") : vA);
      for (let [ZA, Fw] of [["shield", "KALKAN"], ["triple", "\xDC\xC7L\xDC"], ["haste", "DEPAR"]]) BA(ZA).hidden = !I[ZA], I[ZA] && iA(ZA, Fw + " " + Math.ceil(I[ZA]) + "s");
      BA("toast").hidden = !I.notice, iA("toast", I.toast), iA("count", I.coins);
      let WA = BA("bomb");
      WA.classList.toggle("locked", !I.canBomb), WA.classList.toggle("charging", I.bombCD > 0), iA("bombNumber", I.canBomb ? I.bombCD ? Math.ceil(I.bombCD) + "" : "" : 100 - aL(I) + " P"), BA("bombNumber").style.setProperty("--percent", 100 * (1 - I.bombCD / rI) + "%");
      let rpSp = BA("spit"),
        rpLv = I.water / RP_WATER_MAX;
      rpSp.classList.toggle("dry", I.water < 1), rpSp.classList.toggle("refill", !!I.atWater && I.water < RP_WATER_MAX), rpSp.classList.toggle("low", I.water >= 1 && rpLv <= .25), rpSp.style.setProperty("--water", (100 * rpLv).toFixed(1) + "%"), iA("spitCount", String(Math.floor(I.water)));
      let Aw = BA("jump");
      Aw.classList.toggle("locked", !I.canJump), Aw.classList.toggle("charging", I.jumpCD > 0), Aw.classList.toggle("air", I.air > 0), iA("jumpNumber", I.canJump ? I.jumpCD > 0 ? (Math.ceil(I.jumpCD * 10) / 10).toFixed(1).replace(".", ",") : "" : cA.total + "/" + XQ), BA("jumpNumber").style.setProperty("--percent", 100 * (1 - I.jumpCD / SI) + "%"), iA("distance", Math.floor(I.meters) + " m"), iA("best", "REKOR " + _f(Math.max(jg, I.t))), BA("meter").classList.toggle("pop", AA > 0), BA("tip").hidden = I.started || !!I.notice, BA("impact").style.opacity = HA, BA("sprint").style.opacity = uw(I.boost * 3), BA("spit").classList.toggle("on", I.spit > .103), BA("puff").classList.toggle("charging", I.gas > 0), BA("puff").classList.toggle("boost", I.boost > 0), BA("cool").style.setProperty("--percent", 100 * (1 - I.gas / kI) + "%"), iA("cool", (Math.ceil(I.gas * 10) / 10).toFixed(1).replace(".", ",")), TA.forEach((ZA, Fw) => ZA.classList.toggle("lost", Fw >= I.life));
    }
    // One pooled mesh. Track a limited number of chances per stage, never per frame.
    const rpFruit = hA(Q);
    {
      const body = hA(rpFruit);
      for (const sign of [-1, 1]) BL(body, 'e72439', sign * .19, .04, 0, .46, .55, .52, 10);
      BL(body, 'ff7554', -.25, .36, .36, .14, .13, .09, 7);
      Jw(body, '70412a', 0, .6, 0, .048, .43, .075, 7).rotation.z = -.25;
      BL(body, '76d443', .29, .73, 0, .31, .105, .16, 8).rotation.z = .45;
      pw(body, 'fff0a3', 0, -.55, 0, .81, .047, 22, 5).rotation.x = Math.PI / 2;
      sw(body);
      rpFruit.visible = false;
    }
    let rpOwner, rpStage, rpLeft, rpNext, rpUntil;
    function rpFood(active, obstacles) {
      if (rpOwner !== I || rpStage !== I.chapter) {
        rpOwner = I;
        rpStage = I.chapter;
        rpLeft = I.chapter === 1 ? 2 : 1;
        rpNext = Infinity;
        rpUntil = 0;
        rpFruit.visible = false;
      }
      if (I.ended || I.complete) {
        rpFruit.visible = false;
        return;
      }
      if (!active || !I.started) return;
      if (rpFruit.visible) {
        const p = rpFruit.position;
        p.y = .92 + .13 * Math.sin(I.t * 3);
        if (I.t >= rpUntil) {
          rpFruit.visible = false;
          return;
        }
        if (I.life < 3 && Math.hypot(I.x - p.x, I.z - p.z) < 1.42) {
          I.life++;
          rpFruit.visible = false;
          I.notice = 1.55;
          I.toast = 'ELMA  +1 CAN';
          aA.play('unlock', .75);
          M.burst('sun', p.x, 1, p.z, 10, 2);
        }
        return;
      }
      if (!rpLeft || I.life >= 3) return;
      if (rpNext === Infinity) rpNext = I.t + 2 + Math.random() * 3;
      if (I.t < rpNext) return;
      const heading = Math.hypot(I.vx, I.vz) > 1 ? Math.atan2(I.vx, I.vz) : I.angle;
      for (let attempt = 0; attempt < 16; attempt++) {
        const angle = heading + (Math.random() - .5) * (attempt < 8 ? .95 : 3.2),
          dist = 5 + Math.random() * 3;
        const x = I.x + Math.sin(angle) * dist,
          z = I.z + Math.cos(angle) * dist;
        if (Math.abs(x) > 98 || Math.abs(z) > 109 || obstacles.some(o => !o.open && Math.hypot(x - o.x, z - o.z) < o.r + 1.4)) continue;
        if (I.pursuers.some(o => o.live && Math.hypot(x - o.x, z - o.z) < 2.3)) continue;
        rpFruit.position.set(x, .92, z);
        rpFruit.visible = true;
        rpLeft--;
        rpUntil = I.t + 16;
        rpNext = I.t + 55 + Math.random() * 30;
        return;
      }
      rpNext = I.t + .8;
    }
