  function rpPlateau(stage, parent) {
    const seed = MQ(4421),
      reserve = [],
      near = [],
      path = z => 7 * Math.sin(-Math.PI * z / 42);
    const floor = new Ww(260, 280, 150, 170);
    floor.rotateX(-Math.PI / 2);
    const bed = ew(parent, floor, (x, yy, z) => {
      const dist = Math.abs(x - path(z)),
        n = .5 + .2 * Math.sin(x * .41 + z * .29) + .12 * Math.cos(z * .73 - x * .2) + .08 * Math.sin(x * 1.7 + z * 1.3);
      let g = bw('6f9a4a', 'b7c96a', n);
      g = bw(g, 'd9c47a', XA((n - .74) * 3) * .55);
      const edge = Math.abs(dist - 2.4);
      if (edge < 1.2) g = bw(g, '93a35c', XA(1 - edge) * .6);
      return bw(g, bw('b48a5a', 'd7b07a', n), XA((2.6 - dist) / 1.4) * .92);
    });
    bed.material = stage.surface(1);
    const geoFrom = build => {
      let dummy = new yQ();
      build(dummy);
      return sw(dummy).geometry;
    };
    // yayla ardici (koyu yesil, katmanli)
    const juniper = geoFrom(root => {
      Jw(root, '6a4a36', 0, .5, 0, .13, 1, .19, 6);
      for (let i = 0; i < 3; i++) Jw(root, ['2f5a3a', '3d6f42', '548a4c'][i], 0, 1.1 + i * .62, 0, .05, 1.25 - i * .12, 1.05 - i * .27, 7).rotation.y = i * .6;
    });
    // tas kumesi
    const rocks = geoFrom(root => {
      BL(root, '8b8f86', 0, .28, 0, 1.2, .72, 1, 6, 4).rotation.z = .12;
      BL(root, 'b4b6a6', .7, .17, .5, .62, .4, .5, 6, 4);
      BL(root, '6f7a6a', -.55, .13, -.35, .46, .3, .4, 5, 3);
    });
    // cicek obegi
    const flowers = geoFrom(root => {
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4, r = .25 + (i % 3) * .22;
        Jw(root, '4f7a36', Math.sin(a) * r, .2, Math.cos(a) * r, .02, .4, .02, 4);
        BL(root, ['f2c14e', 'e8573c', 'f6f0e0', 'b38be0', 'f2c14e', 'f08f3a', 'ffffff'][i], Math.sin(a) * r, .43, Math.cos(a) * r, .13, .09, .13, 6, 3);
      }
    });
    function batch(geo, points) {
      const mesh = new OQ(geo, Cw, points.length),
        temp = new aw();
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(kQ);
      parent.add(mesh);
      return state => {
        mesh.count = 0;
        for (let [x, z, size, angle] of points) {
          if (Math.abs(x - state.x) > 25 || z - state.z > 26 || z - state.z < -45) continue;
          let reduc = z > state.z && Math.abs(x - state.x) < 2.5 ? .28 + .72 * XA(Math.abs(x - state.x) / 2.5) : 1;
          temp.position.set(x, 0, z);
          temp.rotation.y = angle;
          temp.scale.set(size, size * reduc, size);
          temp.updateMatrix();
          mesh.setMatrixAt(mesh.count++, temp.matrix);
        }
        mesh.instanceMatrix.clearUpdateRanges();
        if (mesh.count) {
          mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16);
          mesh.instanceMatrix.needsUpdate = true;
        }
      };
    }
    const trees = [],
      stones = [],
      blooms = [],
      rows = [trees, stones, blooms];
    function plant(n, x, z, s) {
      if (Math.abs(x - path(z)) < 4.4 || RP_TENTS.some(v => Math.hypot(x - v.x, z - v.z) < 7.5) || RP_FOUNTS.some(v => Math.hypot(x - v.x, z - v.z) < 3.2) || Math.abs(x) < 3 && z > -10) return;
      rows[n].push([x, z, s, seed() * 6]);
      if (n < 2) reserve.push({
        x,
        z,
        r: s * [.55, .95][n],
        low: n === 1 ? .7 : 0
      });
    }
    for (let x = -106; x < 107; x += 4.6) for (let z = -117; z < 119; z += 4.6) {
      const val = seed();
      if (val > .7) continue;
      plant(val < .22 ? 0 : val < .4 ? 1 : 2, x + seed() * 3, z + seed() * 3, .6 + seed() * .7);
    }
    const painters = [batch(juniper, trees), batch(rocks, stones), batch(flowers, blooms)];
    // patika boyunca cit
    const fence = hA(parent);
    for (let side of [-1, 1]) for (let i = 0; i < 26; i++) {
      const z = 2 - i * 3.6, x = path(z) + side * 3.6;
      if (RP_TENTS.some(v => Math.hypot(x - v.x, z - v.z) < 6) || RP_FOUNTS.some(v => Math.hypot(x - v.x, z - v.z) < 3.4)) continue;
      Jw(fence, '7a5534', x, .45, z, .06, .9, .07, 5);
      if (i % 2 === 0) mA(fence, '9a6b40', x, .62, z - 1.8, .06, .07, 3.6, 0);
    }
    sw(fence);
    // uzak tepeler: yesil, yumusak doruklar
    function hill(x, z, rise, radius) {
      const verts = [],
        rgb = [],
        norms = [];
      function tri(a, b, c, tone) {
        let normal = vQ().subVectors(vQ(...b), vQ(...a)).cross(vQ().subVectors(vQ(...c), vQ(...a))).normalize();
        for (let pt of [a, b, c]) verts.push(...pt), norms.push(normal.x, normal.y, normal.z), rgb.push(...tone);
      }
      const rings = [], seg = 10;
      for (let band = 0; band < 4; band++) {
        let row = [];
        for (let n = 0; n < seg; n++) {
          let phi = n * Math.PI * 2 / seg + band * .07,
            rr = [1.05, .7, .38, .01][band] * radius * (.8 + seed() * .3),
            h = band === 3 ? 1 : [-.1, .38, .72][band] + (seed() - .5) * .15;
          row.push([Math.sin(phi) * rr, h * rise, Math.cos(phi) * rr * .85]);
        }
        rings.push(row);
      }
      for (let j = 0; j < 3; j++) for (let k = 0; k < seg; k++) {
        let row = rings[j], upper = rings[j + 1], n = (k + 1) % seg;
        const face = () => j === 2 ? bw('9fb86a', 'd8d28a', seed()) : j === 1 ? bw('5d8a48', '8fb05a', seed()) : bw('4d7a40', '7a9a50', seed());
        tri(row[k], row[n], upper[k], face()), tri(upper[k], row[n], upper[n], face());
      }
      const geo = new ow();
      for (const [name, buf] of [['position', verts], ['color', rgb], ['normal', norms]]) geo.setAttribute(name, new Pw(buf, 3));
      ew(parent, geo, null, x, 0, z);
      reserve.push({x, z, r: radius * .85});
    }
    for (let side of [-1, 1]) {
      for (let i = 0; i < 10; i++) hill(side * (19 + seed() * 7), 4 - i * 10.5, 3 + seed() * 6, 6 + seed() * 2.5);
      for (let x = 0; x < 4; x++) hill(side * (x * 8 + 5), -100, 5 + seed() * 7, 8);
    }
    // yoruk cadiri: kara kil cadir, onunde kilim ve direkler
    function tent(root, big) {
      const s = big ? 1.25 : 1;
      mA(root, '2b2522', 0, .95 * s, 0, 3.4 * s, 1.9 * s, 2.6 * s, .05);
      const roofL = mA(root, '3a302b', -.85 * s, 2.05 * s, 0, 2.1 * s, .14, 2.9 * s, 0);
      roofL.rotation.z = .42;
      const roofR = mA(root, '3a302b', .85 * s, 2.05 * s, 0, 2.1 * s, .14, 2.9 * s, 0);
      roofR.rotation.z = -.42;
      for (let k = 0; k < 5; k++) mA(root, ['c8362b', 'f2c14e', '1f8e8a', 'f7eddc', 'c8362b'][k], 0, .3 + k * .32 * s, 1.31 * s, 1.5 * s, .26 * s, .04, 0);
      for (const dx of [-1.9, 1.9]) Jw(root, '7a5534', dx * s, 1.2 * s, 1.5 * s, .06, 2.4 * s, .07, 5);
      mA(root, 'e9d6b0', 0, 2.4 * s, 1.5 * s, 3.8 * s, .05, .05, 0);
    }
    const camp = hA(parent);
    for (const [x, z, a] of [[-15, -8, .4], [16, -30, -.5], [-16, -64, .7], [17, -88, -.3]]) {
      const t = hA(camp, x, 0, z);
      t.rotation.y = a, tent(t, false);
      reserve.push({x, z, r: 2.3});
    }
    sw(camp);
    // yoruk cesmesi: tas yalak, oluk ve akan su
    const founts = hA(parent), flows = [];
    for (const {x, z} of RP_FOUNTS) {
      const f = hA(founts, x, 0, z);
      f.scale.setScalar(1.35);
      mA(f, '8f8a7a', 0, .3, 0, 2.4, .6, 1.15, .05);
      mA(f, 'c9c2a8', 0, .62, 0, 2.5, .1, 1.25, .02);
      mA(f, '4fc3e0', 0, .64, 0, 2.05, .06, .82, 0);
      mA(f, 'b9b8a6', 0, .95, -.62, 1.2, 1.9, .34, .04);
      mA(f, 'd7c08a', 0, 1.62, -.43, .76, .18, .14, 0);
      rpDiamond(f, RP_K.teal, 0, 1.2, -.44, .2, .04);
      reserve.push({x, z, r: 1, low: .62});
      flows.push(mA(parent, 'a9ecf5', x, 1.2, z - .3, .11, .75, .11, 0));
    }
    sw(founts);
    const guides = RP_TENTS.map(({x, z}, idx) => {
      const root = hA(parent, x, 0, z),
        fixed = hA(root),
        prize = hA(root, 0, 2.2, 3.1);
      const t = hA(fixed, 0, 0, -1.2);
      tent(t, idx === 2);
      reserve.push({x, z: z - 1.2, r: 2.2});
      if (idx < 2) {
        // ruzgarin cadira takdigi iplik yumagi
        rpPlace(prize, 'Wool', 0, -.6, 0, 1.15);
      } else {
        const textile = hA(prize);
        textile.rotation.x = -.51;
        mA(textile, 'df5c33', 0, 0, 0, 2.15, 1.83, .12, 0);
        for (const side of [-1, 1]) mA(textile, 'ffd885', side * .94, 0, .071, .074, 1.83, .03, 0);
        for (let j = 0; j < 3; j++) {
          const v = 1.01 - j * .23;
          mA(textile, ['153d50', 'edca72', '18b5ad'][j], 0, 0, .09 + j * .02, v, v, .034, 0).rotation.z = .785;
        }
        sw(textile);
      }
      sw(fixed);
      let glow = pw(root, 'ffc965', 0, .12, 3.1, 2.3, .1, 30, 5),
        halo = pw(root, 'fff5ae', 0, .13, 3.1, 1, .055, 30, 4);
      glow.rotation.x = halo.rotation.x = Math.PI / 2;
      return {root, prize, glow, halo};
    });
    const beam = hA(parent);
    for (let k = 0; k < 6; k++) rpChevron(beam, RP_K.ink, k * 1.72, 1.08, .26, .07), rpChevron(beam, k % 2 ? RP_K.cream : RP_K.gold, k * 1.72, 1, .15, .1);
    rpDiamond(beam, RP_K.teal, 0, .1, 6 * 1.72 + .2, .5, .06);
    sw(beam);
    const echoRing = rpEchoRing(parent);
    // ruzgar cizgileri: esinti varken yatay uzayan beyaz cizgiler
    const streaks = hA(parent), lines = [];
    for (let i = 0; i < 26; i++) {
      const m = mA(streaks, 'fffbea', 0, 0, 0, 1, .035, .035, 0);
      lines.push({m, ox: seed() * 30 - 15, oz: seed() * 40 - 25, y: .4 + seed() * 2.2, sp: .7 + seed() * .6, len: 1.2 + seed() * 2.2});
    }
    // yayla gecidi: parca bulununca acilir (iki direk, kilim kusak, parlayan halka)
    const exitGate = hA(parent);
    {
      const fixed = hA(exitGate);
      for (const sx of [-1.9, 1.9]) Jw(fixed, '6e4a2e', sx, 1.7, 0, .17, 3.4, .21, 6), BL(fixed, '8b8f86', sx, .22, 0, .7, .44, .6, 6, 3);
      mA(fixed, '7a5534', 0, 3.45, 0, 4.6, .28, .32, .04);
      for (let k = 0; k < 5; k++) mA(fixed, ['c8362b', 'f2c14e', '1f8e8a', 'f7eddc', 'c8362b'][k], 0, 3.1 - k * .2, .05, 3.3, .2, .05, 0);
      rpDiamond(fixed, RP_K.teal, 0, 2.7, .1, .34, .06);
      sw(fixed);
    }
    const exitGlow = pw(exitGate, 'ffc965', 0, .12, 0, 2.2, .1, 30, 5),
      exitHalo = pw(exitGate, 'fff5ae', 0, .13, 0, 1, .055, 30, 4);
    exitGlow.rotation.x = exitHalo.rotation.x = Math.PI / 2;
    exitGate.visible = false;
    let exitAt = null;
    const goalPoint = idx => idx === 3 ? exitAt && {x: exitAt.x, z: exitAt.z, radius: 2.2} : RP_TENTS[idx] && {x: RP_TENTS[idx].x, z: RP_TENTS[idx].z + 3.1, radius: RP_TENTS[idx].radius};
    const loot = mf(parent, reserve, RP_TENTS.map(t => ({x: t.x, z: t.z + 3.1, radius: t.radius})));
    return {
      reset() {
        loot.reset();
        exitAt = null;
        exitGate.visible = false;
      },
      openExit(s) {
        for (let w = 0; w < 120; w++) {
          const a = s.angle + w * 2.4, r = 13 + Math.floor(w / 24) * 3,
            x = s.x + r * Math.sin(a), z = s.z + r * Math.cos(a);
          if (Math.abs(x) > 60 || z > 8 || z < -96 || reserve.some(f => Math.hypot(f.x - x, f.z - z) < f.r + 3.2) || RP_TENTS.some(t => Math.hypot(t.x - x, t.z - z) < 5)) continue;
          exitAt = {x, z};
          exitGate.position.set(x, 0, z);
          exitGate.rotation.y = Math.atan2(s.x - x, s.z - z);
          exitGate.visible = true;
          return exitAt;
        }
        exitAt = {x: s.x, z: s.z - 8};
        exitGate.position.set(exitAt.x, 0, exitAt.z), exitGate.visible = true;
        return exitAt;
      },
      goalPoint,
      around(s) {
        near.length = 0;
        for (let stone of reserve) if (!stone.open && Math.abs(s.x - stone.x) < 32 + stone.r && Math.abs(s.z - stone.z) < 36 + stone.r) near.push(stone);
        return near;
      },
      update(s, t, collect) {
        for (let paint of painters) paint(s);
        if (!s.complete) loot.update(s, t, collect);
        const point = goalPoint(s.tents);
        guides.forEach(({root, prize, glow, halo}, j) => {
          root.visible = Math.abs(s.z - root.position.z) < 55;
          glow.visible = halo.visible = j === s.tents && !s.complete;
          halo.scale.setScalar(1 + t * .72 % 1 * 1.42);
          prize.visible = j >= s.tents && !(j === 2 && s.complete);
          prize.rotation.y = .5 * Math.sin(t * 1.7 + j);
          prize.position.y = 2.2 + .18 * Math.sin(t * 2.4 + j);
        });
        echoRing(s, t);
        beam.visible = s.echo > 0 && !!point && !s.complete;
        if (beam.visible) {
          const ang = Math.atan2(point.x - s.x, point.z - s.z);
          beam.position.set(s.x + Math.sin(ang) * 2.6, .045, s.z + Math.cos(ang) * 2.6);
          beam.rotation.y = ang;
          beam.scale.z = Math.min(1, Math.hypot(point.x - s.x, point.z - s.z) / 12);
        }
        if (exitGate.visible) exitHalo.scale.setScalar(1 + t * .72 % 1 * 1.42), exitGlow.visible = exitHalo.visible = !s.complete;
        flows.forEach((m, i) => m.scale.x = .8 + .2 * Math.sin(t * 9 + i));
        const g = s.gust > 0 ? Math.min(1, s.gust / .5, (2.6 - (s.gustAge || 0)) / .5) : 0;
        streaks.visible = g > .02;
        if (streaks.visible) lines.forEach((l, i) => {
          const run = ((t * 14 * l.sp + i * 7.3) % 34) - 17;
          l.m.position.set(s.x + l.ox + s.windX * run, l.y, s.z + l.oz + s.windZ * run);
          l.m.rotation.y = Math.atan2(s.windX, s.windZ) + Math.PI / 2;
          l.m.scale.set(l.len * g, 1, 1);
        });
      }
    };
  }
