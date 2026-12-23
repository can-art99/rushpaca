    let L = LM(qf),
      A = L.camera,
      w = hA(L.scene),
      Q = hA(L.scene),
      g = gM({
        scene: w,
        surface: L.surface
      }),
      P = HM(L.scene),
      H = hA(Q),
      f = hA(Q),
      K = KM(L, H),
      v = _E(Q),
      M = vM(Q),
      F = K,
      B = null;
    f.visible = !1;
    let I = NI(cA.total, !1),
      s = I.pursuers.map(X => rpChaser(Q, X.idx, X.fennec)),
      G = new Set(),
      T = QM(),
      E = T.state,
      J = vQ();
    function C() {
      let X = cA.total >= XQ;
      BA("play").querySelector("span").textContent = cA.chapter === 2 ? "MACERAYA DEVAM ET" : "OYNA", BA("chapters").hidden = false, BA("chooseValley").disabled = false, BA("desertState").textContent = cA.chapter >= 2 || cA.cleared || cA.summit ? "Tamamland\u0131" : "\xC7\xF6l", BA("chapterState").textContent = cA.cleared ? "Tamamland\u0131" : cA.chapter === 2 ? "A\xE7\u0131k" : "Dene", BA("total").textContent = cA.total, BA("skillStatus").textContent = X ? "A\xC7IK" : Math.min(cA.total, XQ) + " / " + XQ, BA("skillDetail").textContent = cA.cleared ? "Karl\u0131 Da\u011Flar \xB7 \u0130ki \xE7an\u0131 \xE7al, ay\u0131lardan ka\xE7." : cA.chapter === 2 ? "Sisli Vadi \xB7 Be\u015F izi bul ve k\xF6pr\xFCy\xFC ge\xE7." : X ? "Oklu duvarlar\u0131 a\u015F, tilkileri geride b\u0131rak." : "Z\u0131plamay\u0131 a\xE7mak i\xE7in " + (XQ - cA.total) + " kehribar topla.", BA("skill").classList.toggle("ready", X);
      rpHomeSync();
    }
    let U = 0,
      c = null,
      n = 0,
      Y = 0,
      e = hA(Q);
    // Nisangah (sade): tukurugun dusecegi yerde tek bir su halkasi ve ortada kucuk damla.
    let rpSplash = hA(e);
    rpSplash.position.set(0, 0, 9.4);
    let rpDot = pw(rpSplash, "2fc3bb", 0, .13, 0, .12, .12, 14, 3);
    rpDot.rotation.x = Math.PI / 2, rpDot.scale.set(1, 1, .3);
    let rpRing = pw(rpSplash, "8ff1ea", 0, .13, 0, .6, .04, 28, 3);
    rpRing.rotation.x = Math.PI / 2;
    function rpAim(t) {
      let p = t * 1.1 % 1;
      rpRing.scale.setScalar(.7 + p * .55);
    }
    e.visible = !1;
    let o = .091,
      D = null,
      k = null,
      z = null,
      a = 0,
      V = 0,
      m = .84,
      h = "home",
      _ = "",
      l = 0,
      AA = 0,
      S = 0,
      x = 0,
      d = 0,
      IA = 1,
      b = 0,
      W = 0,
      HA = 0,
      LA = 1.65,
      UA = !0,
      kA = 0,
      OA = 0,
      Kw = 0,
      jA = 0,
      Gw = 17,
      N = () => d === 1;
    function Vw() {
      if (!gQ.isConnected || !gQ.clientWidth || !gQ.clientHeight) return;
      let X = gQ.clientWidth,
        vA = gQ.clientHeight;
      L.camera.aspect = X / vA;
      let cap = I.chapter === 6, WA = N() ? .58 : cap ? .78 : 1.18,
        Aw = oQ(window.devicePixelRatio || 1, LA, Math.sqrt(WA * 1e6 / X / vA));
      L.economy(N(),cap);
      if(L.renderer.getPixelRatio() !== Aw)L.renderer.setPixelRatio(Aw);
      if(qf.width!==Math.floor(X*Aw)||qf.height!==Math.floor(vA*Aw))L.renderer.setSize(X,vA,!1);
      UA = !0;
    }
    function _A(X) {
      X > 190 || X < 1 || N() || (Gw = Rw(Gw, X, .06), Gw > 25 ? (kA += X, OA = 0) : Gw < 18.2 && (kA = 0, OA += X), kA > 1360 && LA > 1 && (LA = Yw(1, LA - .18), kA = 0, Vw()), OA > 5400 && LA < 1.72 && (LA = oQ(1.72, LA + .08), OA = 0, Vw()));
    }
    new ResizeObserver(Vw).observe(gQ), Vw();
    function dA(X, vA) {
      BA(X).classList.toggle("hide", vA);
    }
    function eA() {
      dA("home", h !== "home"), BA("trialLabel").hidden = !I.trial, BA("hud").classList.toggle("frost", I.chapter === 3), dA("hud", h !== "game" || !!_), CA(), BA("speaker").setAttribute("href", aA.on ? "#sound" : "#mute");
      for (let [X, vA] of [["control", gG[cA.controls]], ["cameraMode", ["Takip", "Panoramik", "Yak\u0131n"][IA]], ["quality", N() ? "Tasarruf" : "Otomatik"], ["audioMode", aA.on ? "A\xE7\u0131k" : "Kapal\u0131"]]) BA(X).querySelector("b").textContent = vA;
      BA("modeTip").textContent = TM[cA.controls], BA("tip").textContent = "Az it \xB7 D\xF6n\u3000 Tam it \xB7 Ko\u015F\u3000 B\u0131rak \xB7 Dur", BA("pad").classList.toggle("moving", cA.controls !== 2), BA("pad").classList.toggle("quiet", cA.controls !== 2 && D === null), BA("driving").hidden = cA.controls === 2 || D !== null;
    }
    function Bw(X = !1) {
      D = null, X ? T.release() : T.stop(), BA("driving").hidden = cA.controls === 2, BA("pad").classList.toggle("quiet", cA.controls !== 2), BA("nub").style.transform = "", BA("pad").style.left = BA("pad").style.top = BA("pad").style.bottom = "";
    }
    function rA() {
      U = 0, e.visible = !1, c = null, Bw(), z = k = null, G.clear();
    }
    function i(X = "") {
      rpEndAnimation();
      _ = X, rA(), eA(), aA.atmosphere(!X && h === "game");
      for (let vA of ["options", "how", "result", "sounds", "story", "lesson", "selectChapter", "arrival", "complete", "snowIntro", "plateauIntro", "saltIntro","capIntro", "album", "tapestry"]) BA(vA).hidden = vA !== X;
      dA("veil", !X), Kw = jA = 0, UA = !0;
      rpLanding(X);
    }
    function t() {
      if (!I.trial && I.t > jg) {
        jg = I.t;
        try {
          cA.best = jg, _Q.store();
        } catch {}
      }
    }
    function j() {
      B ?? (B = $E(L, f)), F = B, H.visible = v.visible = !1, f.visible = !0, F.reset(), M.reset(), J.set(0, 0, 0), UA = !0;
    }
    function wA() {
      if (!yI(I)) return;
      aA.play("baa", .45), GL(cA, "jump");
      // dalganin her ize/takipciye ulastigi anda ses: iz icin can (yakinsa tiz), takipci icin tok kalimba; sag-sol konuma gore
      let pings = [], add = (x, z, kind, j) => {
        let d = Math.hypot(x - I.x, z - I.z), at = rpEchoDelay(d);
        at >= 0 && pings.push({ delay: at, kind, pan: Math.max(-1, Math.min(1, (x - I.x) / 14)), note: kind === "relic" ? [96, 93, 91, 88, 86][Math.min(4, Math.floor(d / 6))] : 62 + 3 * (j % 3) });
      };
      if (I.chapter === 2) xL.forEach((r, j) => !(I.found & 1 << j) && add(r.x, r.z, "relic", j));
      if (I.chapter === 3 && rpMarkers[I.bells]) add(rpMarkers[I.bells].x, rpMarkers[I.bells].z, "relic", 0);
      if(I.chapter===6){const p=capW.goalPoint(I.tents);if(p)add(p.x,p.z,'relic',0);globalThis.rpMusicFx?.core?.chime()}
      I.pursuers.forEach((f, j) => f.live && !f.daze && add(f.x, f.z, "foe", j));
      rpMusicFx.echo(pings);
      let fl = BA("echoFlash"), so = BA("sonar");
      fl && (fl.classList.remove("on"), void fl.offsetWidth, fl.classList.add("on"));
      so && (so.classList.remove("fire"), void so.offsetWidth, so.classList.add("fire"));
    }
    function gA(X = !1, vA = cA.salt?6:cA.plateau ? 5 : cA.summit ? 4 : cA.cleared ? 3 : cA.chapter) {
      if (rpSnowField) rpSnowField.visible = false;
      if (rpPlateField) rpPlateField.visible = false;
      if (rpSaltField) rpSaltField.visible = false;
      if(capField)capField.visible=false;
      BA('glare').style.opacity = 0;
      rpTrialMask = 0;
      h = X ? "game" : "enter", l = X ? 1 : 0, I = NI(cA.total, !1), I.suit = "oasis", J.set(0, 0, 0), AA = S = x = W = HA = 0, b = [0, 1, -1][IA], F = K, H.visible = !0, f.visible = v.visible = !1, vA===6?capStart():vA === 5 ? rpStartSalt() : vA === 4 ? rpStartPlateau() : vA === 3 ? rpStartRange() : vA === 2 ? (wK(I), j(), rpEnterValley(), cA.chapter === 1 && (I.trial = true, I.canJump = true, Object.assign(I.pursuers[0], {
        live: true,
        x: 3.58,
        z: 3.41,
        angle: -2.46,
        appear: 1,
        again: 0
      }))) : (F.reset(), M.reset()), i(), aA.play("start");
      Vw();
    }
    function $() {
      t(), C(), h = "back", i();
    }
    function YA() {
      let X = !I.trial && I.t > jg;
      t(), aA.play("end"), BA("score").textContent = _f(I.t) + " \xB7 " + Math.floor(I.meters) + " m \xB7 " + aL(I) + " P", BA("stat").textContent = I.coins + " kehribar \xB7 " + I.kills + ` takip\xE7iyi atlatt\u0131n
` + (X ? "Yeni rekor!" : "Rekor " + _f(jg)), BA("goal").textContent = I.trial ? "Deneme sonucu kaydedilmedi" : I.canJump ? "Z\u0131plama a\xE7\u0131k \xB7 Toplam " + cA.total + " kehribar" : "Z\u0131plamay\u0131 a\xE7mak i\xE7in " + (XQ - cA.total) + " kehribar daha topla.", i("result");
    }
    function PA(X, vA) {
      BA(X).onclick = () => {
        aA.unlock(), X !== "music" && X !== "audioMode" && aA.play("tap"), vA();
      };
    }
    function CA() {
      BA("vibration").hidden = !XI, BA("vibration").setAttribute("aria-checked", String(cA.haptics)), BA("vibration").querySelector("b").textContent = cA.haptics ? "A\xE7\u0131k" : "Kapal\u0131";
      let X = aA.on ? cA.volume : 0;
      BA("volume").value = X, BA("volume").setAttribute("aria-valuetext", "%" + X), BA("percent").textContent = "%" + X, BA("muteToggle").setAttribute("aria-checked", String(aA.on)), BA("muteToggle").querySelector("b").textContent = aA.on ? "A\xE7\u0131k" : "Kapal\u0131";
    }
    function $A(X) {
      cA.enabled = X, aA.volume = cA.volume, X !== aA.on && (aA.enabled = X), eA();
    }
    BA("volume").oninput = X => {
      let vA = Number(X.target.value);
      vA > 0 && (cA.volume = vA), $A(vA > 0);
    }, BA("volume").onchange = () => {
      _Q.store(), aA.unlock(), aA.play("tap");
    }, BA("vibration").onclick = () => {
      cA.haptics = !cA.haptics, _Q.store(), CA(), GL(cA, "jump");
    }, BA("muteToggle").onclick = () => {
      aA.unlock(), $A(!aA.on), _Q.store(), aA.play("tap");
    };
    function KA() {
      i(h === "game" ? "options" : "");
    }
    PA("music", () => i("sounds")), PA("audioMode", () => i("sounds")), PA("closeSounds", KA), PA("control", () => {
      cA.controls = cA.controls === 2 ? 0 : 2, _Q.store(), Bw(), eA();
    });
    function DA() {
      cA.introSeen || (cA.introSeen = !0, _Q.store()), gA();
    }
    PA("play", () => i("capIntro")), PA("reviewStory", () => i("story")), PA("teach", () => {
      BA("steerTip").textContent = TM[cA.controls] + " PIRT ile h\u0131zlan.", BA("amberTip").textContent = cA.total >= XQ ? "ZIPLA a\xE7\u0131k. Oklu duvar\u0131n hemen \xF6n\xFCnde z\u0131pla." : "Toplam 3 kehribar topla. ZIPLA a\xE7\u0131l\u0131nca oklu duvarlar\u0131 a\u015F.", i("lesson");
    }), PA("skipStory", DA), PA("runStory", DA), PA("again", () => gA(!0, I.chapter)), PA("chapters", () => i("selectChapter")), PA("closeChapters", () => i()), PA("chooseDesert", () => gA(!1, 1)), PA("chooseValley", () => gA(!1, 2)), PA("explore", () => i()), PA("endHome", $), PA("revisit", () => gA(!0, 2)), PA("exit", $), PA("leave", $), PA("help", () => i("how")), PA("ok", () => i()), PA("pause", () => {
      I.ended || i("options");
    }), PA("resume", () => i()), PA("cameraMode", () => {
      IA = (IA + 1) % 3, eA();
    }), PA("quality", () => {
      d = 1 - d, LA = N() ? 1.1 : 1.65, Vw(), eA();
    });
    function SA(X) {
      let vA = gQ.getBoundingClientRect();
      return [X.clientX - vA.left, X.clientY - vA.top];
    }
    function xA(X, vA) {
      let {
          ax: WA,
          ay: Aw,
          r: ZA
        } = T.move(X, vA),
        Fw = gQ.clientWidth * .13;
      BA("pad").style.left = WA - Fw + "px", BA("pad").style.top = Aw - Fw + "px", BA("pad").style.bottom = "auto", BA("nub").style.transform = "translate(" + E.x * ZA * .88 + "px," + E.z * ZA * .88 + "px)";
    }
    function oA() {
      ZE(I, P.tail()) && (GL(cA, "puff"), aA.play("puff"), M.burst("stink", I.x - EA(I.angle) * 1.46, .73 + I.lift, I.z - RA(I.angle) * 1.46, 8, 2.86));
    }
    function pA() {
      I.canBomb ? pE(I) && (GL(cA, "burst"), aA.play("spit"), M.burst("splash", I.x, 1.55 + I.lift, I.z, 16, 2.4)) : (I.notice = 1.35, I.toast = "360\xB0 \u0130\xC7\u0130N " + (100 - aL(I)) + " PUAN DAHA");
    }
    function VA() {
      if (!I.canJump) {
        I.notice = 1.32, I.toast = XQ - cA.total + " KEHR\u0130BAR DAHA TOPLA";
        return;
      }
      jE(I) && (GL(cA, "jump"), aA.play("step", .52), M.burst("dirt", I.x, .13, I.z, 5, 1.25), I.toast === "ZIPLA A\xC7ILDI" && (I.notice = 0));
    }
    function Iw() {
      !U && I.spit <= o && !I.ended && (I.started = !0, U = o, aA.play("lip", .5));
    }
    function O() {
      let X = P.mouth(),
        rpA = c !== null ? rpAssist(I, c) : null,
        ca = rpA ? rpA.ang : c;
      (I.spinTime || ca !== null) && (X.x = I.x + EA(ca ?? I.angle) * 1.42, X.z = I.z + RA(ca ?? I.angle) * 1.42), mE(I, X, ca) ? (GL(cA, "spit"), aA.play("spit", .42), M.burst("splash", X.x, X.y, X.z, 6, 1.33)) : I.dry && (I.dry = 0, I.notice || (I.notice = 1.4, I.toast = I.chapter !== 1 ? "T\xDCK\xDCR\xDCK B\u0130TT\u0130 \xB7 B\u0130RAZ BEKLE" : "T\xDCK\xDCR\xDCK B\u0130TT\u0130 \xB7 SU KENARINA G\u0130T", aA.play("lip", .5)));
    }
    function FA(X, vA) {
      if(X==="lynxLaunch")M.burst("dirt",vA.x-.78*EA(vA.aim),.09,vA.z-.78*RA(vA.aim),4,1.35);
      if(X==="lynxLand")M.burst("dirt",vA.x+.64*EA(vA.aim),.11,vA.z+.64*RA(vA.aim),6,1.7);
      if (X === "eagleAim") aA.play("lip", .28), globalThis.rpMusicFx && globalThis.rpMusicFx.cry && globalThis.rpMusicFx.cry(Math.max(-.7, Math.min(.7, (vA.x - I.x) / 9)), .3);
      if (X === "eagleMiss") M.burst("dirt", vA.tx, .2, vA.tz, 12, 2.2), aA.play("step", .6);
      if (X === "gust") I.notice < .4 && (I.notice = 1.4, I.toast = "RÜZGÂR  ·  " + (vA.windX > 0 ? "SAĞA" : "SOLA") + " İTİYOR");
      (X === "stun" || X === "out") && GL(cA, X), X === "land" && (aA.play("step", .82), M.burst("dirt", vA.x, .13, vA.z, 9, 2.12)), X === "fennec" && (aA.play("fennec", .83, (vA.x - I.x) / 9), I.notice = .81, I.toast = "FENEK \xB7 YANA KA\xC7"), X === "pot" && (M.burst("shards", vA.x, 1.4, vA.z, 29, 3.1), aA.play("pot")), X === "out" && (aA.play("splash", .5), M.burst("dirt", vA.x, .5, vA.z, 24, 3.26), I.notice = .92, I.toast = I.chapter===6?"VAŞAK KAÇTI":I.chapter === 5 ? "ÇAKAL KA\xC7TI" : I.chapter === 4 ? "KARTAL KA\xC7TI" : I.chapter === 3 ? "AYI KA\xC7TI" : vA.wolf ? "KURT KA\xC7TI" : "T\u0130LK\u0130 KA\xC7TI"), (X === "shield" || X === "gas") && M.burst("dirt", vA.x, .2, vA.z, 9, 1.6), X === "stun" && (aA.play("splash", .5), M.burst("splash", vA.x, .12, vA.z, 16, 2.66)), X === "bump" && (I.toast = (I.chapter===6?"VAŞAK":I.chapter === 5 ? "ÇAKAL" : I.chapter === 4 ? "KARTAL" : I.chapter === 3 ? "AYI" : vA.wolf ? "KURT" : "TİLKİ") + "  −1 CAN", I.notice = 1.15, aA.play("bump"), HA = .22, M.burst("dirt", I.x, .2, I.z, 12, 2.4)), X === "drink" && (aA.play("splash", .8), M.burst("splash", I.x, .3, I.z, 10, 1.6)), X === "splash" && ((vA.bomb ? vA.id === 0 : vA.id % 3 === 0) && aA.play("splash"), M.burst("splash", vA.x, .27, vA.z, vA.bomb ? 4 : 10, 2.89)), X === "wall" && ((vA.bomb ? vA.id === 0 : vA.id % 3 === 0) && aA.play("splash", .7), M.burst("splash", vA.x, JQ(.27, vA.y), vA.z, vA.bomb ? 3 : 8, 2.2));
    }
    function q(X) {
      if (I.complete) return;
      AA = .147, !I.canBomb && aL(I) >= 100 && AK(I, []) === "unlock" && aA.play("unlock", .55), aA.play(X.kind === "amber" ? "suncoin" : X.kind), X.kind === "amber" && (!I.trial && _Q.earn(), !I.canJump && cA.total >= XQ && (I.canJump = !0, I.notice = 1.35, I.toast = "ZIPLA A\xC7ILDI", aA.play("unlock", .34))), M.burst("sun", X.x, .77, X.z, 14, 2.7);
    }
    gQ.addEventListener("pointerdown", X => {
      if (X.button !== 0 || _ || I.ended && h === "game") return;
      let vA = X.target.closest(".ability");
      if (!vA && X.target !== qf) return;
      let [WA, Aw] = SA(X);
      if (aA.unlock(), h === "home") a = WA, V = x, z = X.pointerId;else if (h === "game") {
        if (vA) vA.id === "sonar" ? wA() : vA.id === "jump" ? VA() : vA.id === "bomb" ? pA() : vA.id === "puff" ? oA() : k === null && (n = WA, Y = Aw, c = null, k = X.pointerId, Iw());else if (D === null) {
          D = X.pointerId;
          let ZA = WA,
            Fw = Aw;
          if (cA.controls === 2) {
            let PQ = BA("pad").getBoundingClientRect(),
              hw = gQ.getBoundingClientRect(),
              FQ = PQ.left - hw.left + PQ.width / 2,
              NL = PQ.top - hw.top + PQ.height / 2;
            Math.hypot(WA - FQ, Aw - NL) < hw.width * .175 && (ZA = FQ, Fw = NL);
          }
          T.begin(ZA, Fw, gQ.clientWidth, cA.controls), BA("pad").classList.remove("quiet"), BA("driving").hidden = !0, xA(WA, Aw);
        }
      } else return;
      gQ.setPointerCapture(X.pointerId), X.preventDefault();
    }), gQ.addEventListener("pointermove", X => {
      let [vA, WA] = SA(X);
      X.pointerId === z && (x = V + (vA - a) / gQ.clientWidth * 5.68), X.pointerId === k && (c = RI(vA - n, WA - Y, -A.rotation.x)), X.pointerId === D && xA(vA, WA);
    });
    function QA(X) {
      if (X.pointerId === z && (z = null, Sw(x - V) < .15 && (S = 1, aA.play("baa"))), X.pointerId === D && Bw(X.type === "pointerup"), X.pointerId === k) {
        if (X.type === "pointerup") {
          let [vA, WA] = SA(X);
          c = RI(vA - n, WA - Y, -A.rotation.x);
        }
        X.type !== "pointerup" && (U = 0, c = null), k = null;
      }
    }
    for (let X of ["pointerup", "pointercancel", "lostpointercapture"]) gQ.addEventListener(X, QA);
    window.addEventListener("keydown", X => {
      if (X.code === "Escape") {
        _ === "album" ? rpCloseAlbum() : _ === "snowIntro" || _ === "plateauIntro" || _ === "saltIntro" ? i("selectChapter") : _ === "tapestry" ? $() : _ === "sounds" ? KA() : ["options", "how", "story", "lesson", "selectChapter", "arrival"].includes(_) ? i() : !_ && h === "game" && !I.ended && i("options");
        return;
      }
      h !== "game" || _ || I.ended || ((X.code === "Space" || X.code.startsWith("Arrow")) && X.preventDefault(), !X.repeat && (aA.unlock(), G.add(X.code), X.code === "Space" && (k = -2, Iw()), X.code === "KeyE" && wA(), X.code === "KeyB" && pA(), X.code === "KeyJ" && VA(), ["ShiftLeft", "ShiftRight", "KeyF"].includes(X.code) && oA()));
    }), window.addEventListener("keyup", X => {
      G.delete(X.code), X.code === "Space" && k === -2 && (k = null);
    }), window.addEventListener("blur", () => {
      rA(), h === "game" && I.started && !I.ended && !_ && i("options");
    }), window.addEventListener("pagehide", () => {
      rA(), aA.atmosphere(!1);
    }), document.addEventListener("contextmenu", X => X.preventDefault()), document.addEventListener("visibilitychange", () => {
      document.hidden && (rA(), h === "game" && (t(), !I.ended && !_ && i("options"))), Kw = 0, UA = !0;
    }), qf.addEventListener("webglcontextlost", X => {
      X.preventDefault(), rA(), BA("wait").textContent = "G\xF6r\xFCnt\xFC geri y\xFCkleniyor\u2026", BA("loading").hidden = !1;
    }), qf.addEventListener("webglcontextrestored", () => {
      UA = !0, Kw = 0, BA("loading").hidden = !0;
    });
    function GA(X, vA) {
      b = Rw(b, [0, 1, -1][IA], 1 - Math.exp(-X * 5.6));
      let WA = 1 - Math.exp(-X * 8.7),
        Aw = .205 - .09 * Math.abs(I.turn);
      if (J.x = Rw(J.x, I.x + I.vx * Aw, WA), J.z = Rw(J.z, I.z + I.vz * Aw, WA), vA < .43) {
        let ZA = XA(vA / .53);
        A.position.set(.071 * EA(m * .64), 1.49 + ZA * 10, 7.26 + .09 * EA(m * .54) + ZA * 1.8), A.rotation.set(-.023 - .91 * ZA, A.position.x / 7.67, 0), A.fov = 46 * Yw(1, .46 / A.aspect), L.follow(0, -5, ZA * .92);
      } else {
        let ZA = XA((vA - .37) / .63),
          Fw = Rw(.785, .919 + .139 * b, ZA),
          PQ = Rw(15, 47 + b * (b < 0 ? 10 : 18) + (I.boost ? 2.9 * EA(I.boost * Math.PI / .68) : 0), ZA) * Yw(1, .456 / A.aspect),
          hw = J.x + HA * .112 * EA(m * 68),
          FQ = J.z - 1.26 * ZA;
        A.position.set(hw, PQ * EA(Fw), FQ + PQ * RA(Fw)), A.rotation.set(-Fw, 0, HA * .004 * RA(m * 55)), A.fov = Rw(44, 37, ZA), L.follow(hw, FQ, 1);
      }
      w.visible = vA < .43, Q.visible = !w.visible, BA("sandfade").style.opacity = (1 - XA(Sw(vA - .43) / .19)).toFixed(3), A.updateProjectionMatrix(), A.updateMatrixWorld(!0);
    }
