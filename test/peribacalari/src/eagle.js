  // Kartal: yukarida suzulur (tukuruk yetismez), sonra yere golgesini dusurup pike yapar.
  // Pikeden sonra kisa sure alcakta kalir: o anda tukurukle vurulabilir.
  function rpEagle(L, E, w, g) {
    E.appear = Math.min(1, (E.appear || 0) + w);
    if (!E.em) E.em = "circle", E.emt = 1.6 + Math.random() * 1.6, E.y = 7.5, E.cang = Math.atan2(E.x - L.x, E.z - L.z), E.pitch = 0;
    const go = (tx, tz, sp) => {
      const dx = tx - E.x, dz = tz - E.z, d = Math.hypot(dx, dz) || 1, v = Math.min(sp, d / Math.max(w, .001) * .9);
      E.vx = dx / d * v, E.vz = dz / d * v, E.x += E.vx * w, E.z += E.vz * w;
      if (v > .4) E.angle = Math.atan2(E.vx, E.vz);
    };
    E.emt -= w;
    if (E.daze > 0 || E.stun > 0) {
      E.em = "low", E.emt = Math.max(E.emt, .6), E.y += (1 - E.y) * Math.min(1, w * 4), E.pitch = 0, E.roll = 0;
      return;
    }
    const side = E.idx % 2 ? 1 : -1;
    if (E.em === "circle" || E.em === "aim") {
      E.cang += w * .55 * side;
      const R = 7 + E.idx * 1.6;
      go(L.x + Math.sin(E.cang) * R, L.z + Math.cos(E.cang) * R, 12);
      E.y += (7.5 - E.y) * Math.min(1, w * 2), E.pitch += (0 - E.pitch) * Math.min(1, w * 5), E.roll = .38 * side;
      if (E.em === "circle" && E.emt <= 0) {
        // ilk 30 sn tek tek, sonra ayni anda iki kartal pike yapabilir; hedef hizina gore degisken one alinir
        const busy = L.pursuers.filter(o => o !== E && o.live && (o.em === "aim" || o.em === "dive")).length;
        if (L.started && !L.complete && busy < (L.t - (L.goalT || 0) > 30 ? 2 : 1)) {
          E.lead = .55 + Math.random() * .75;
          E.em = "aim", E.emt = 1.05, E.tx = L.x + L.vx * E.lead, E.tz = L.z + L.vz * E.lead, g("eagleAim", E);
        } else E.emt = .8;
      } else if (E.em === "aim") {
        // golge hedefi alpakayi biraz izler; son 0.4 sn sabitlenir
        if (E.emt > .28) E.tx += (L.x + L.vx * E.lead - E.tx) * Math.min(1, w * 3), E.tz += (L.z + L.vz * E.lead - E.tz) * Math.min(1, w * 3);
        if (E.emt <= 0) E.em = "dive", E.emt = .55, E.sx = E.x, E.sz = E.z, E.sy = E.y;
      }
      return;
    }
    if (E.em === "dive") {
      const p = 1 - Math.max(0, E.emt) / .55, e = p * p;
      E.x = E.sx + (E.tx - E.sx) * e, E.z = E.sz + (E.tz - E.sz) * e, E.y = E.sy + (.9 - E.sy) * e;
      E.angle = Math.atan2(E.tx - E.sx, E.tz - E.sz), E.pitch = .95 * Math.sin(Math.min(1, p * 1.3) * Math.PI * .5), E.roll = 0;
      if (E.emt <= 0) {
        const d = Math.hypot(L.x - E.tx, L.z - E.tz);
        if (d < 1.75 && L.lift < 1.07 && !L.boost && !L.immune) {
          if (L.shield) g("shield", E);
          else if (L.life--, L.immune = 3.5, g("bump", E), !L.life) L.ended = !0;
        } else g("eagleMiss", E);
        E.em = "low", E.emt = 1.9, E.pitch = 0;
      }
      return;
    }
    if (E.em === "low") {
      go(E.x + Math.sin(E.angle) * 3, E.z + Math.cos(E.angle) * 3, 2.6);
      E.y += (1 - E.y) * Math.min(1, w * 5), E.pitch += (0 - E.pitch) * Math.min(1, w * 6);
      if (E.emt <= 0) E.em = "rise", E.emt = 1.1;
      return;
    }
    if (E.em === "rise") {
      go(E.x + Math.sin(E.angle) * 6, E.z + Math.cos(E.angle) * 6, 7);
      E.y += (7.5 - E.y) * Math.min(1, w * 2.2), E.pitch = -.35;
      if (E.emt <= 0) E.em = "circle", E.emt = 2 + Math.random() * 2.2, E.cang = Math.atan2(E.x - L.x, E.z - L.z);
    }
  }
  // Ruzgar: 9-15 sn arayla 2.6 sn suren yan esinti alpakayi iter.
  function rpWind(L, w, g) {
    if (!L.started || L.ended || L.complete) {
      L.gust = 0;
      return;
    }
    if (L.windNext == null) L.windNext = L.t + 9;
    if (L.gust > 0) {
      L.gust -= w, L.gustAge = (L.gustAge || 0) + w;
      const k = Math.min(1, L.gustAge / .5, Math.max(0, L.gust) / .5);
      if (!(L.lift > .3)) L.x += L.windX * 3.3 * k * w, L.z += L.windZ * 3.3 * k * w;
      if (L.gust <= 0) L.windNext = L.t + 9 + Math.random() * 6;
    } else if (L.t >= L.windNext) {
      const s = Math.random() < .5 ? 1 : -1, a = s * (Math.PI / 2) + (Math.random() - .5) * .5;
      L.windX = Math.sin(a), L.windZ = Math.cos(a), L.gust = 2.6, L.gustAge = 0, g("gust", L);
    }
  }
  var Wf = {
    urn: "b05835",
    shield: "2cbec1",
    haste: "ff9a31",
    triple: "aa80ff",
    amber: "ffd67d"
  };
