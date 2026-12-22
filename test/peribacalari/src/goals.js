  var aL = L => Math.floor(L.t) + 5 * L.coins + 10 * L.kills;
  function AK(L, A) {
    if (!(!L.started || L.ended)) {
      if (!L.canBomb && aL(L) >= 100) return L.canBomb = !0, L.toast = "360\xB0 A\xC7ILDI", L.notice = 1.6, "unlock";
      if (!(L.chapter >= 2 || L.kills < 20 || L.t < 90)) {
        if (!L.gate) {
          for (let w = 0; w < 96; w++) {
            let Q = L.angle + w * 2.4,
              g = 9 + Math.floor(w / 24) * 3,
              P = L.x + g * Math.sin(Q),
              H = L.z + g * Math.cos(Q);
            if (!(Math.abs(P) > 100 || Math.abs(H) > 112 || A.some(f => Math.hypot(f.x - P, f.z - H) < f.r + 3))) return L.gate = {
              x: P,
              z: H
            }, L.toast = "VAD\u0130 GE\xC7\u0130D\u0130 A\xC7ILDI", L.notice = 2.4, "open";
          }
          return;
        }
        if (!(Math.hypot(L.x - L.gate.x, L.z - L.gate.z) > 2.2)) return wK(L), "enter";
      }
    }
  }
  // Her haritada hafif zorluk: bitis icin hem takipci uzaklastirma hem sure kosulu (bolume girildigi andan itibaren)
  var RP_GOALS = { 6:{kills:10,t:120,name:"VAŞAK"}, 2: { kills: 12, t: 90, name: "KURT" }, 3: { kills: 8, t: 120, name: "AYI" }, 4: { kills: 10, t: 120, name: "KARTAL" }, 5: { kills: 15, t: 120, name: "ÇAKAL" } };
  function rpGoal(L) {
    let G = RP_GOALS[L.chapter];
    if (!G) return null;
    let k = Math.max(0, L.kills - (L.goalK || 0)), left = Math.max(0, G.t - (L.t - (L.goalT || 0)));
    return k >= G.kills && left <= 0 ? null : { k: Math.min(k, G.kills), need: G.kills, left, name: G.name };
  }
  function rpGoalText(g) {
    return g.k + "/" + g.need + " " + g.name + (g.left > 0 ? " \xB7 " + _f(g.left) : "");
  }
  function mP(L, A = L.gate, w = "GE\xC7\u0130T") {
    let Q = A.x - L.x,
      g = A.z - L.z;
    return ["\u2191", "\u2197", "\u2192", "\u2198", "\u2193", "\u2199", "\u2190", "\u2196"][(Math.round(Math.atan2(Q, -g) * 4 / Math.PI) + 8) % 8] + " " + w + " " + Math.ceil(Math.hypot(Q, g)) + " m";
  }
  var xL = [{
      x: 2,
      z: -9,
      label: "Y\xDCN TUTAMI"
    }, {
      x: -14,
      z: -23,
      label: "KIRIK \xC7AN"
    }, {
      x: 8,
      z: -37,
      label: "TURKUAZ \u0130PL\u0130K"
    }, {
      x: 19,
      z: -52,
      label: "TOYNAK \u0130Z\u0130"
    }, {
      x: -6,
      z: -65,
      label: "ATKI PAR\xC7ASI"
    }],
    Mg = {
      x: 0,
      z: -81
    };
  function wK(L) {
    Object.assign(L, {
      chapter: 2,
      gate: null,
      x: 0,
      z: 0,
      vx: 0,
      vz: 0,
      angle: Math.PI,
      canBomb: !0,
      immune: Math.max(3, L.immune),
      drops: [],
      clouds: [],
      notice: 3,
      toast: "\u0130LK \u0130Z\u0130 BUL \xB7 YANKIYI DENE",
      echo: 0,
      echoCD: 0,
      found: 0,
      complete: !1,
      goalK: L.kills,
      goalT: L.t
    });
    for (let A of L.pursuers) Object.assign(A, {
      live: !1,
      flee: 0,
      wolf: A.idx === 0 || A.idx === 3,
      again: A.idx >= 4 ? 1 / 0 : L.t + 4 + A.idx * 6
    });
  }
  function yI(L) {
    return L.chapter < 2 || L.echoCD > 0 || L.ended || L.complete ? !1 : (L.started = !0, L.echo = 4, L.echoCD = 12, !0);
  }
  function uI(L) {
    if (!(L.chapter !== 2 || !L.started || L.ended || L.complete)) {
      for (let A = 0; A < xL.length; A++) {
        if (L.found & 1 << A) continue;
        let w = xL[A];
        if (!(Math.hypot(L.x - w.x, L.z - w.z) > 2.05)) return L.traceIndex = A, L.found |= 1 << A, L.notice = 2, L.toast = L.found === 31 ? "TA\u015E K\xD6PR\xDCYE ULA\u015E" : w.label + " BULUNDU", "clue";
      }
      if (L.found === 31 && Math.abs(L.x) < 3.1 && Math.abs(L.z - Mg.z) < 2) {
        let g = rpGoal(L);
        if (!g) return L.complete = !0, "finish";
        L.notice < .3 && (L.notice = 1.6, L.toast = "K\xD6PR\xDC KAPALI \xB7 " + rpGoalText(g));
      }
    }
  }
  function bI(L) {
    let gl = rpGoal(L);
    if (L.found === 31) return mP(L, Mg, "TA\u015E K\xD6PR\xDC") + (gl ? " \xB7 " + rpGoalText(gl) : "");
    let A = 0,
      w = null,
      Q = 1 / 0;
    for (let g = 0; g < 5; g++) {
      if (L.found & 1 << g) {
        A++;
        continue;
      }
      let P = xL[g],
        H = (L.x - P.x) ** 2 + (L.z - P.z) ** 2;
      H < Q && (Q = H, w = P);
    }
    return "\u0130Z " + A + "/5 \xB7 " + (L.echo ? mP(L, w, "\u0130Z") : gl ? rpGoalText(gl) : "S\u0130SL\u0130 VAD\u0130");
  }
  var QK = globalThis.webkit?.messageHandlers?.rushFeedback,
    XI = !!QK;
  function GL(L, A) {
    if (!(!L.haptics || !QK || document.hidden)) try {
      QK.postMessage(A);
    } catch {}
  } /**
    * @license
    * Copyright 2010-2024 Three.js Authors
    * SPDX-License-Identifier: MIT
    */
