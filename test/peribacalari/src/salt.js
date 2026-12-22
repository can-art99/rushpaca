  // ---- 05 TUZ GOLU: bembeyaz tuz duzlugu, sig pembe havuzlar, flamingolar, tuz kervani ----
  // Uc kervan durağı sirayla: ilk ikisinde iplik, ucuncusunde kilim parcasi; parca bulununca kervan yolu acilir.
  var RP_CARAVAN = [{x: 9, z: -24, radius: 2.9}, {x: -10, z: -55, radius: 2.9}, {x: 6, z: -84, radius: 2.7}];
  var RP_POOLS = [{x: -8, z: -8, r: 4.2}, {x: 14, z: -38, r: 5.2}, {x: -15, z: -36, r: 3.6}, {x: 2, z: -66, r: 4.6}, {x: -17, z: -78, r: 4}, {x: 19, z: -70, r: 3.4}];
  function rpSalt(stage, parent) {
    const seed = MQ(5521),
      reserve = [],
      near = [],
      path = z => 6 * Math.sin(-Math.PI * z / 48 + .6);
    const floor = new Ww(260, 280, 150, 170);
    floor.rotateX(-Math.PI / 2);
    const bed = ew(parent, floor, (x, yy, z) => {
      const n = .5 + .2 * Math.sin(x * .37 + z * .23) + .14 * Math.cos(z * .61 - x * .31) + .07 * Math.sin(x * 1.9 + z * 1.4);
      let g = bw('e9e4da', 'fbf8f1', n);
      g = bw(g, 'f3d9d2', XA((n - .72) * 3) * .45);
      for (const p of RP_POOLS) {
        const d = Math.hypot(x - p.x, z - p.z) - p.r;
        if (d < 2.2) g = bw(g, 'd8cbb8', XA(1 - Math.abs(d - .9) / 1.3) * .55);
      }
      const dist = Math.abs(x - path(z));
      return bw(g, 'ddd2c0', XA((2.4 - dist) / 1.4) * .5);
    });
    bed.material = stage.surface(1);
    const geoFrom = build => {
      let dummy = new yQ();
      build(dummy);
      return sw(dummy).geometry;
    };
    // tuz tumsegi (beyaz koni kumesi) ve tuz kristali obegi
    const mound = geoFrom(root => {
      Jw(root, 'f6f3ec', 0, .55, 0, .08, 1.1, 1.05, 7);
      Jw(root, 'ece6da', .75, .32, .35, .05, .64, .6, 6);
      Jw(root, 'fbfaf6', -.6, .26, -.3, .04, .52, .5, 6);
    });
    const crystals = geoFrom(root => {
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05, r = .18 + (i % 2) * .26;
        const c = mA(root, ['ffffff', 'f4eee8', 'fde3ea', 'eaf6fb'][i % 4], Math.sin(a) * r, .22 + (i % 3) * .08, Math.cos(a) * r, .16, .44 + (i % 3) * .16, .16, .03);
        c.rotation.set(.3 * Math.sin(a), a, .3 * Math.cos(a));
      }
    });
    // catlak: tuz kabugundaki altigen desenin kenari
    const crackGeo = geoFrom(root => mA(root, 'cbbfae', 0, .025, 0, 1.75, .02, .07, 0));
    function batch(geo, points, flat) {
      const mesh = new OQ(geo, Cw, points.length),
        temp = new aw();
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(kQ);
      parent.add(mesh);
      let lx = 1e9, lz = 1e9;
      return state => {
        // duz catlaklar: oyuncu 2 m'den az kaydiysa yeniden hesaplama
        if (flat && Math.abs(state.x - lx) < 2 && Math.abs(state.z - lz) < 2) return;
        lx = state.x, lz = state.z;
        mesh.count = 0;
        for (let [x, z, size, angle] of points) {
          if (Math.abs(x - state.x) > (flat ? 27 : 25) || z - state.z > (flat ? 28 : 26) || z - state.z < (flat ? -47 : -45)) continue;
          let reduc = !flat && z > state.z && Math.abs(x - state.x) < 2.5 ? .28 + .72 * XA(Math.abs(x - state.x) / 2.5) : 1;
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
    const inPool = (x, z, pad) => RP_POOLS.some(p => Math.hypot(x - p.x, z - p.z) < p.r + pad);
    const mounds = [],
      shards = [],
      cracks = [];
    for (let x = -106; x < 107; x += 5.2) for (let z = -117; z < 119; z += 5.2) {
      const val = seed(), px = x + seed() * 3, pz = z + seed() * 3, s = .6 + seed() * .7;
      if (val > .55 || Math.abs(px - path(pz)) < 4.4 || inPool(px, pz, 1.8) || RP_CARAVAN.some(v => Math.hypot(px - v.x, pz - v.z) < 7.5) || Math.abs(px) < 3 && pz > -10) continue;
      if (val < .2) mounds.push([px, pz, s, seed() * 6]), reserve.push({x: px, z: pz, r: s * 1.05});
      else shards.push([px, pz, s * .9, seed() * 6]);
    }
    // altigen catlak agi (yolun cevresinde)
    const cs = 3.4, hh = cs * Math.sqrt(3) / 2;
    for (let q = -14; q <= 14; q++) for (let r = -40; r <= 6; r++) {
      const cx = q * cs * 1.5, cz = r * hh * 2 + (q & 1 ? hh : 0);
      if (Math.abs(cx) > 42 || inPool(cx, cz, 0)) continue;
      for (let e = 0; e < 3; e++) {
        const a = e * Math.PI / 3 + Math.PI / 6, ex = cx + Math.cos(a) * hh, ez = cz + Math.sin(a) * hh;
        if (seed() < .12) continue;
        cracks.push([ex + (seed() - .5) * .3, ez + (seed() - .5) * .3, .95 + seed() * .2, -a + Math.PI / 2]);
      }
    }
    const painters = [batch(mound, mounds), batch(crystals, shards), batch(crackGeo, cracks.filter(([x,z]) => !inPool(x,z,1.4)), true)];
    // Bake six different shallow salt pans into one atlas, once per map.
    const pools = hA(parent);
    const tile = 192, atlas = document.createElement('canvas');
    atlas.width = tile * 3;
    atlas.height = tile * 2;
    const ctx = atlas.getContext('2d'), pixels = ctx.createImageData(tile, tile);
    const random = MQ(792), grid = Float32Array.from({length:4096}, () => random() * 2 - 1);
    const mix = (a,b,t) => a + (b-a)*t;
    const smooth = XA;
    function noise(x,z) {
      const i = Math.floor(x), j = Math.floor(z), u = smooth(x-i);
      const k = (i+64*j)&4095;
      return mix(mix(grid[k],grid[(k+1)&4095],u),
                 mix(grid[(k+64)&4095],grid[(k+65)&4095],u),smooth(z-j));
    }
    const vertices = [], uv = [], indices = [];
    for (const [id,p] of RP_POOLS.entries()) {
      const col = id%3, row = Math.floor(id/3), span = p.r*1.55;
      for (let j=0; j<tile; j++) for (let i=0; i<tile; i++) {
        const x = ((i+.5)/tile-.5)*3.1, z = ((j+.5)/tile-.5)*3.1;
        const a = x + 7*id, b = z + 13*id;
        const broad = noise(a*2,b*2), mid = noise(a*6,b*6);
        const fine = noise(a*19,b*19), grain = random()-.5;
        const d = Math.hypot(x,z) - 1 - .22*broad - .083*mid - .034*fine - .022*grain;
        const deep = smooth((-d+.08+.16*mid)/.68);
        const rose = smooth(.38 + noise(1.7*a,1.7*b+5)*.95 + .26*mid - .45*deep);
        const salt = smooth((d+.13+.04*fine)/.18);
        const glint = smooth((noise(a*8,b*52+mid)-.56)*3)*15;
        const light = glint + 4*fine + 6*grain + salt*(14*grain+7*fine);
        const k = (i+tile*j)*4, c = pixels.data;
        c[k] = mix(mix(202-39*deep,243,rose),248,salt)+light;
        c[k+1] = mix(mix(230-16*deep,195,rose),239,salt)+light;
        c[k+2] = mix(mix(226-11*deep,202,rose),228,salt)+light;
        c[k+3] = 255*(1-smooth((d+.035)/.275));
      }
      ctx.putImageData(pixels,col*tile,row*tile);
      const base = vertices.length/3;
      for (const [u,v] of [[0,0],[0,1],[1,1],[1,0]]) {
        vertices.push(p.x+(2*u-1)*span,.038,p.z+(2*v-1)*span);
        uv.push((col+u)/3,1-(row+v)/2);
      }
      indices.push(base,base+1,base+2,base,base+2,base+3);
      const n = 2 + Math.floor(p.r / 1.6);
      for (let k = 0; k < n; k++) {
        const a = seed() * 6.28, rr = seed() * p.r * .7;
        rpPlace(pools, 'Flamingo', p.x + Math.sin(a) * rr, .04, p.z + Math.cos(a) * rr, .85 + seed() * .35, seed() * 6.28);
      }
    }
    sw(pools);
    const waterGeo = new ow(), waterMap = new IQ(atlas);
    waterMap.colorSpace = UQ;
    waterMap.needsUpdate = true;
    waterGeo.setIndex(indices);
    waterGeo.setAttribute('position',new Pw(vertices,3));
    waterGeo.setAttribute('uv',new Pw(uv,2));
    waterGeo.computeVertexNormals();
    const brine = stage.surface(0);
    brine.uniforms.lagoon = {value:waterMap};
    brine.vertexColors = false;
    brine.vertexShader = 'varying vec2 lakeUV;\n' + brine.vertexShader.replace('rgb=color;', 'rgb=vec3(1.); lakeUV=uv;');
    brine.fragmentShader = 'varying vec2 lakeUV; uniform sampler2D lagoon;\n' + brine.fragmentShader
      .replace('vec3 base=rgb;', 'vec4 pool=texture2D(lagoon,lakeUV); if(pool.a<.01) discard; vec3 base=pool.rgb;')
      .replace('min(fog,.96)),1.);', 'min(fog,.96)),pool.a);');
    brine.transparent = true;
    brine.depthWrite = false;
    const water = new kw(waterGeo,brine);
    water.layers.set(1); // Receive sunlight and shadows without casting rectangular shadows.
    parent.add(water);

    // uzak tepeler: soluk, alcak
    const hills = hA(parent);
    function ridge(x, z, rise, radius) {
      const t = Jw(hills, bw('d9c6a8', 'efe2cc', seed()), x, rise / 2, z, radius * .25, rise, radius, 7);
      t.rotation.y = seed() * 3;
      reserve.push({x, z, r: radius * .85});
    }
    for (let side of [-1, 1]) {
      for (let i = 0; i < 11; i++) ridge(side * (24 + seed() * 8), 6 - i * 10, 1.5 + seed() * 3, 6 + seed() * 3);
      for (let x = 0; x < 4; x++) ridge(side * (x * 9 + 4), -106, 2 + seed() * 3, 8);
    }
    sw(hills);
    // kervan duragi: tuz arabasi, cuvallar, kilim ortulu sandik
    function camp(root, big) {
      const cart = hA(root, 0, 0, -1.1);
      mA(cart, '8a5a34', 0, .95, 0, 2.6, .25, 1.5, .03);
      for (const sx of [-1.35, 1.35]) mA(cart, '6e4528', sx, 1.25, 0, .12, .55, 1.5, 0);
      for (const sz of [-.55, .55]) for (const sx of [-1.4, 1.4]) {
        const wh = pw(cart, '5a3a22', sx, .55, sz, .45, .09, 14, 5);
        wh.rotation.y = Math.PI / 2;
      }
      for (let k = 0; k < (big ? 5 : 3); k++) BL(cart, k % 2 ? 'f7f4ee' : 'e8e1d4', -.8 + k * .4, 1.35 + (k % 2) * .1, (k % 3 - 1) * .35, .4, .32, .34, 6, 3);
      mA(cart, '7a5534', 0, .9, 2, .1, .1, 2.2, 0).rotation.x = .15;
      for (let k = 0; k < 4; k++) mA(root, ['c8362b', 'f2c14e', '1f8e8a', 'f7eddc'][k], 1.9, .2 + k * .12, .4, .9, .1, .9, 0);
      Jw(root, 'c9b38a', -1.9, .4, .6, .38, .8, .42, 8);
      Jw(root, 'b49a72', -2.4, .32, -.1, .32, .64, .36, 8);
    }
    const guides = RP_CARAVAN.map(({x, z}, idx) => {
      const root = hA(parent, x, 0, z),
        fixed = hA(root),
        prize = hA(root, 0, 2.2, 3.1);
      camp(fixed, idx === 2);
      reserve.push({x, z: z - 1.1, r: 2});
      if (idx < 2) rpPlace(prize, 'Thread', 0, -.4, 0, 1.6);
      else {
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
    // kervan yolu kapisi: iki tuz tasi direk, uzerinde kilim kusak
    const exitGate = hA(parent);
    {
      const fixed = hA(exitGate);
      for (const sx of [-1.9, 1.9]) mA(fixed, 'f4efe4', sx, 1.6, 0, .55, 3.2, .55, .08), BL(fixed, 'e2d8c6', sx, .2, 0, .8, .4, .7, 6, 3);
      mA(fixed, 'e9e1d2', 0, 3.35, 0, 4.7, .4, .6, .06);
      for (let k = 0; k < 5; k++) mA(fixed, ['c8362b', 'f2c14e', '1f8e8a', 'f7eddc', 'c8362b'][k], 0, 3 - k * .2, .32, 3.2, .2, .05, 0);
      rpDiamond(fixed, RP_K.teal, 0, 2.6, .36, .34, .06);
      sw(fixed);
    }
    const exitGlow = pw(exitGate, 'ffc965', 0, .12, 0, 2.2, .1, 30, 5),
      exitHalo = pw(exitGate, 'fff5ae', 0, .13, 0, 1, .055, 30, 4);
    exitGlow.rotation.x = exitHalo.rotation.x = Math.PI / 2;
    exitGate.visible = false;
    let exitAt = null;
    const goalPoint = idx => idx === 3 ? exitAt && {x: exitAt.x, z: exitAt.z, radius: 2.2} : RP_CARAVAN[idx] && {x: RP_CARAVAN[idx].x, z: RP_CARAVAN[idx].z + 3.1, radius: RP_CARAVAN[idx].radius};
    const loot = mf(parent, reserve, RP_CARAVAN.map(t => ({x: t.x, z: t.z + 3.1, radius: t.radius})));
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
          if (Math.abs(x) > 60 || z > 8 || z < -98 || inPool(x, z, 2.5) || reserve.some(f => Math.hypot(f.x - x, f.z - z) < f.r + 3.2) || RP_CARAVAN.some(t => Math.hypot(t.x - x, t.z - z) < 5)) continue;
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
        if (exitGate.visible) exitHalo.scale.setScalar(1 + t * .72 % 1 * 1.42), exitGlow.visible = exitHalo.visible = !s.complete;
        beam.visible = s.echo > 0 && !!point && !s.complete;
        if (beam.visible) {
          const ang = Math.atan2(point.x - s.x, point.z - s.z);
          beam.position.set(s.x + Math.sin(ang) * 2.6, .045, s.z + Math.cos(ang) * 2.6);
          beam.rotation.y = ang;
          beam.scale.z = Math.min(1, Math.hypot(point.x - s.x, point.z - s.z) / 12);
        }
      }
    };
  }
