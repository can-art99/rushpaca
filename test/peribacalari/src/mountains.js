  function rpMountains(stage, parent) {
    const seed = MQ(3019),
      reserve = [],
      near = [],
      path = z => 8.2 * Math.sin(-Math.PI * z / 38);
    const floor = new Ww(260, 280, 162, 182);
    floor.rotateX(-Math.PI / 2);
    const bed = ew(parent, floor, (x, yy, z) => {
      const dist = Math.abs(x - path(z)),
        cool = .43 + .18 * Math.sin(x * .48 + z * .33) + .11 * Math.cos(z * .79);
      let ice = bw('aacedd', 'f8faff', cool + .25);
      const edge = Math.abs(dist - 3.7);
      if (edge < 2) ice = bw(ice, 'f7fbfc', XA(1 - edge * .5));
      return bw(ice, bw('6a95ac', 'afd9e9', cool), XA((4.2 - dist) / 2) * .91);
    });
    bed.material = stage.surface(1);
    const geoFrom = build => {
      let dummy = new yQ();
      build(dummy);
      return sw(dummy).geometry;
    };
    const pine = geoFrom(root => {
      Jw(root, '634a46', 0, .74, 0, .15, 1.49, .23, 7);
      for (let i = 0; i < 4; i++) {
        const y = 1.33 + i * .805,
          rad = 1.27 - i * .213,
          ht = 1.84 - i * .097;
        Jw(root, ['194054', '265568', '347082', '497f88'][i], 0, y, 0, .07, ht, rad, 8).rotation.y = i * .5;
        Jw(root, i < 2 ? 'c3e2ec' : 'eff7fc', .005, y + .26, 0, .036, ht * .87, rad * .98, 8).rotation.y = i * .5;
      }
    });
    const cairn = geoFrom(root => {
      BL(root, '496178', 0, .24, 0, 1.3, .74, 1.08, 6, 4).rotation.z = .15;
      BL(root, 'eff5f5', -.01, .62, 0, 1.25, .53, 1.05, 6, 4).rotation.z = .15;
      BL(root, 'a0c6d6', .77, .19, .63, .68, .34, .54, 6, 4);
    });
    const ice = geoFrom(root => {
      for (let j = 0; j < 4; j++) {
        let x = (j - 1.5) * .38,
          y = [1.1, 1.84, .94, .47][j];
        let crystal = Jw(root, ['629dac', '71dbeb', '65b6d8', 'bbe8ed'][j], x, y * .5, 0, .19, y, .41, 5);
        crystal.rotation.z = -x * .5;
        Jw(root, 'dbfafa', x + x * y * .225, y + .12, 0, .018, .46, .23, 5).rotation.z = -x * .5;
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
      crystals = [],
      rows = [trees, stones, crystals];
    function plant(n, x, z, s) {
      if (Math.abs(x) < 3.75 && z < -63 && z > -78 || Math.abs(x - path(z)) < 4.95 || rpMarkers.some(v => Math.hypot(x - v.x, z - v.z) < 6.2) || Math.abs(x) < 3 && z > -10 || Math.abs(x) < 14 && z < -73 && z > -92) return;
      rows[n].push([x, z, s, seed() * 6]);
      reserve.push({
        x,
        z,
        r: s * [.61, 1.02, .58][n],
        low: n === 1 ? .89 : n === 2 ? 1.42 : 0
      });
    }
    for (let x = -106; x < 107; x += 4.8) for (let z = -117; z < 119; z += 4.75) {
      const val = seed();
      if (val > .72) continue;
      plant(val < .4 ? 0 : val < .63 ? 1 : 2, x + seed() * 3, z + seed() * 3, .56 + seed() * .77);
    }
    for (let side of [-1, 1]) for (let i = 0; i < 18; i++) {
      let z = 1 - 4.9 * i,
        x = path(z) + side * (5.35 + seed() * 1.8);
      plant(i % 5 === 0 ? 2 : i % 3 === 1 ? 1 : 0, x, z, .62 + seed() * .52);
    }
    const painters = [batch(pine, trees), batch(cairn, stones), batch(ice, crystals)];
    const tracks = hA(parent);
    for (let idx = 0; idx < 70; idx++) {
      let z = -1.14 * idx - 1,
        x = path(z) + (idx % 2 ? .21 : -.21),
        rot = Math.atan(.678 * Math.cos(-z * Math.PI / 38));
      for (let h of [-1, 1]) {
        const toe = Jw(tracks, '466a85', x + h * .09, .025, z, .092, .026, .092, 6);
        toe.scale.z = 1.88;
        toe.rotation.y = -rot - h * .18;
      }
    }
    for (let i = 0; i < 160; i++) {
      let z = 7 - seed() * 96,
        x = path(z) + (seed() > .5 ? 1 : -1) * (3.55 + seed() * 3.8);
      BL(tracks, i % 4 ? 'eaf4f9' : 'cadaed', x, -.08, z, .31 + seed() * .83, .1 + seed() * .2, .4 + seed(), 5, 3);
    }
    sw(tracks);
    // Jagged ridges made of flat shaded triangular faces. The two high points straddle the last relic.
    function summit(x, z, rise, radius, lean) {
      const verts = [],
        rgb = [],
        norms = [];
      function tri(a, b, c, tone) {
        let normal = vQ().subVectors(vQ(...b), vQ(...a)).cross(vQ().subVectors(vQ(...c), vQ(...a))).normalize();
        for (let pt of [a, b, c]) {
          verts.push(...pt);
          norms.push(normal.x, normal.y, normal.z);
          rgb.push(...tone);
        }
      }
      const rings = [];
      let seg = 11;
      for (let band = 0; band < 4; band++) {
        let row = [];
        for (let n = 0; n < seg; n++) {
          let phi = n * Math.PI * 2 / seg + band * .064,
            rr = [1.06, .65, .39, .008][band] * radius * (.79 + seed() * .33);
          let h = band === 3 ? 1 : [-.12, .34, .58][band] + (seed() - .5) * .22;
          row.push([Math.sin(phi) * rr + lean * h, h * rise, Math.cos(phi) * rr * .84]);
        }
        rings.push(row);
      }
      for (let j = 0; j < 3; j++) for (let k = 0; k < seg; k++) {
        let row = rings[j],
          upper = rings[j + 1],
          n = (k + 1) % seg;
        const face = () => j === 2 ? bw('bbdce7', 'feffff', seed()) : j === 1 ? bw('4a5a72', 'bacadd', seed()) : bw('40566d', '8bacc0', seed());
        tri(row[k], row[n], upper[k], face());
        tri(upper[k], row[n], upper[n], j === 1 && k % 2 ? ML('ddeef8') : face());
      }
      const geo = new ow();
      for (const [name, buf] of [['position', verts], ['color', rgb], ['normal', norms]]) geo.setAttribute(name, new Pw(buf, 3));
      ew(parent, geo, null, x, 0, z);
      reserve.push({
        x,
        z,
        r: radius * .88
      });
    }
    for (let side of [-1, 1]) {
      summit(side * 9, -83, side === 1 ? 13.6 : 16.2, 7.5, -side * 1.8);
      for (let i = 0; i < 10; i++) summit(side * (17.5 + seed() * 6), 4 - i * 10.8, 4 + seed() * 9, 5.6 + seed() * 2.2, side * (seed() - .5) * 3);
      for (let x = 0; x < 4; x++) summit(side * (x * 7.5 + 4), -97, 6 + seed() * 9, 7.5, -side * 2);
    }
    const flags = hA(parent);
    for (let z = -6; z > -74; z -= 7.8) {
      if (rpMarkers.some(p => Math.abs(p.z - z) < 4)) continue;
      const side = z % 3 > -1.5 ? 1 : -1,
        x = path(z) + side * 3.92;
      Jw(flags, '804834', x, .87, z, .063, 1.74, .077, 6);
      Jw(flags, 'ffc77e', x, 1.85, z, .026, .28, .13, 6);
      for (let k = 0; k < 3; k++) mA(flags, ['e96b40', 'ffe7aa', '198585'][k], x + side * (.145 + k * .23), 1.45 + .055 * k, z, .258, .52 - .076 * k, .042, 0);
    }
    sw(flags);
    const guides = rpMarkers.map(({
      x,
      z
    }, idx) => {
      const root = hA(parent, x, 0, z),
        fixed = hA(root),
        chime = hA(root, 0, 3.2, 0);
      if (idx < 2) {
        for (let s of [-1, 1]) {
          let dx = s * 3.08;
          reserve.push({
            x: x + dx,
            z,
            r: .29
          });
          Jw(fixed, '704636', dx, 1.84, 0, .13, 3.68, .2, 8);
          for (let y of [.42, .58, 2.83, 3.24, 3.61]) Jw(fixed, y === 2.83 ? '1ac5ae' : 'ffb455', dx, y, 0, .224, .14, .224, 8);
          BL(fixed, 'fed397', dx, 3.98, 0, .235, .32, .235, 6, 4);
        }
        mA(fixed, 'a95c38', 0, 3.66, 0, 6.94, .27, .29, 0);
        mA(fixed, 'ffe59c', 0, 3.83, 0, 6.96, .063, .35, 0);
        for (let n = -4; n <= 4; n++) if (n) Jw(fixed, n % 2 ? 'e65e39' : '1cbba3', n * .61, 3.18, 0, .28, .62, .004, 4).rotation.y = .79;
        rpPlace(chime, 'Bell', 0, -1.11, .11, 1.19).rotation.x = -.32;
      } else {
        chime.position.y = 1.74;
        Jw(fixed, '39566b', 0, .17, 0, 1.55, .33, 1.86, 8);
        Jw(fixed, 'fbe092', 0, .36, 0, 1.49, .055, 1.57, 8);
        Jw(fixed, '2b8e92', 0, .48, 0, 1.36, .23, 1.47, 8);
        // Floating embroidered fragment, tassels and diamond from the traveller's blanket.
        const textile = hA(chime);
        textile.rotation.x = -.51;
        mA(textile, 'df5c33', 0, 0, 0, 2.15, 1.83, .12, 0);
        for (const side of [-1, 1]) {
          mA(textile, 'ffd885', side * .94, 0, .071, .074, 1.83, .03, 0);
          mA(textile, '187476', side * .79, 0, .071, .135, 1.83, .03, 0);
        }
        for (let j = 0; j < 3; j++) {
          const v = 1.01 - j * .23;
          mA(textile, ['153d50', 'edca72', '18b5ad'][j], 0, 0, .09 + j * .02, v, v, .034, 0).rotation.z = .785;
        }
        for (let p = -4; p <= 4; p++) Jw(textile, p % 2 ? 'eb9647' : '097471', p * .223, -1.05, 0, .037, .29, .089, 5);
        sw(textile);
      }
      sw(fixed);
      let glow = pw(root, 'ffc965', 0, .12, 0, 2.52, .104, 30, 5),
        halo = pw(root, 'fff5ae', 0, .13, 0, 1.02, .055, 30, 4);
      glow.rotation.x = halo.rotation.x = Math.PI / 2;
      return {
        root,
        chime,
        glow,
        halo
      };
    });
    const beam = hA(parent);
    for (let k = 0; k < 6; k++) rpChevron(beam, RP_K.ink, k * 1.72, 1.08, .26, .07), rpChevron(beam, k % 2 ? RP_K.cream : RP_K.gold, k * 1.72, 1, .15, .1);
    rpDiamond(beam, RP_K.teal, 0, .1, 6 * 1.72 + .2, .5, .06);
    sw(beam);
    const echoRing = rpEchoRing(parent);
    const fxCam = stage.camera,
      fxGl = stage.renderer;
    function fxLayer(count, box, fall, drift, size, alpha, center) {
      const pos = new Float32Array(count * 3),
        sz = new Float32Array(count),
        r = MQ(count + 77);
      for (let i = 0; i < count; i++) pos[i * 3] = r(), pos[i * 3 + 1] = r(), pos[i * 3 + 2] = r(), sz[i] = r();
      const geo = new ow();
      geo.setAttribute('position', new Pw(pos, 3)), geo.setAttribute('sz', new Pw(sz, 1));
      const mat = new iw({
        transparent: true,
        depthWrite: false,
        uniforms: {t: {value: 0}, c: {value: vQ()}, px: {value: 600}, fd: {value: 20}, box: {value: vQ(...box)}, wind: {value: drift}},
        vertexShader: `attribute float sz;uniform float t,px,wind,fd;uniform vec3 c,box;varying float a;
    void main(){
     vec3 p=position*box;
     float sp=.75+sz*.6;
     p.y=mod(p.y-t*` + fall.toFixed(3) + `*sp,box.y)` + (center ? '-.05' : '-1.') + `;
     p.x+=t*wind*sp+sin(t*1.3+position.z*37.)*.55;p.z+=t*.35*wind;
     p.xz=mod(p.xz-c.xz+box.xz*.5,box.xz)-box.xz*.5+c.xz;
     vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
     float z=-mv.z;
     gl_PointSize=clamp(px*` + size.toFixed(3) + `*(.6+sz*.8)/max(z,.5),1.,30.);
     a=` + alpha.toFixed(2) + `*smoothstep(fd+14.,fd*.55,z)*smoothstep(3.,10.,z)*(.55+.45*sz);
    }`,
        fragmentShader: `varying float a;void main(){vec2 q=gl_PointCoord-.5;float r=dot(q,q)*4.;if(r>1.)discard;vec3 col=mix(vec3(1.),vec3(.55,.66,.82),smoothstep(.35,1.,r));gl_FragColor=vec4(col,a*(1.-r*r));}`
      });
      const pts = new sP(geo, mat);
      pts.frustumCulled = false, pts.layers.set(1), pts.renderOrder = 20, parent.add(pts);
      return mat;
    }
    const fxFall = fxLayer(2400, [40, 12, 46], 1.25, 1.15, .2, 1., false);
    const fxDrift = fxLayer(700, [34, .55, 40], .08, 4.2, .07, .6, true);
    const fxFlares = guides.map(({root}, idx) => {
      const geo = new ow();
      geo.setAttribute('position', new Pw([0, idx < 2 ? 3.45 : 1.95, 0], 3));
      const mat = new iw({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: 2,
        uniforms: {t: {value: 0}, px: {value: 600}},
        vertexShader: `uniform float t,px;varying float k;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;k=.8+.2*sin(t*3.1);gl_PointSize=clamp(px*4.6*k/max(-mv.z,1.),4.,420.);}`,
        fragmentShader: `varying float k;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float g=pow(1.-r,2.6);gl_FragColor=vec4(vec3(1.,.82,.45)*g*.95*k+vec3(1.,.98,.85)*pow(1.-r,10.)*.8,1.);}`
      });
      const pts = new sP(geo, mat);
      pts.frustumCulled = false, pts.layers.set(1), pts.renderOrder = 25, root.add(pts);
      return {pts, mat};
    });
    function rpFx(s, t) {
      const h = fxGl.domElement.height || 800,
        fov = fxCam.fov || 50,
        px = h / (2 * Math.tan(fov * Math.PI / 360));
      const fd = fxCam.position.distanceTo(vQ(s.x, 0, s.z));
      fxFall.uniforms.box.value.y = Math.max(10, fxCam.position.y * .9);
      for (const m of [fxFall, fxDrift]) m.uniforms.t.value = t, m.uniforms.px.value = px, m.uniforms.fd.value = fd, m.uniforms.c.value.set(s.x, 0, s.z + (fxCam.position.z - s.z) * .35);
      fxFlares.forEach(({pts, mat}, j) => {
        pts.visible = j === s.bells && !s.complete && Math.abs(s.z - guides[j].root.position.z) < 50, mat.uniforms.t.value = t, mat.uniforms.px.value = px;
      });
    }
    const loot = mf(parent, reserve, rpMarkers);
    return {
      reset: loot.reset,
      around(s) {
        near.length = 0;
        for (let stone of reserve) if (!stone.open && Math.abs(s.x - stone.x) < 32 + stone.r && Math.abs(s.z - stone.z) < 36 + stone.r) near.push(stone);
        return near;
      },
      update(s, t, collect) {
        for (let paint of painters) paint(s);
        rpFx(s, t);
        if (!s.complete) loot.update(s, t, collect);
        const point = rpMarkers[s.bells];
        for (let j = 0; j < 3; j++) {
          const {
            root,
            chime,
            glow,
            halo
          } = guides[j];
          root.visible = Math.abs(s.z - root.position.z) < 50;
          glow.visible = halo.visible = j === s.bells;
          halo.scale.setScalar(1 + t * .72 % 1 * 1.42);
          chime.visible = j !== 2 || s.bells === 2 && !s.complete;
          if (j === 2) {
            chime.rotation.y = .38 * Math.sin(t * 2.31);
            chime.position.y = 1.88 + .19 * Math.cos(t * 3);
          } else chime.rotation.z = .13 * Math.sin(2 * t + j) + (s.bells === j + 1 && s.echo > 0 ? .29 * Math.sin(t * 10) : 0);
        }
        echoRing(s, t);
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
  function rpSnowDust() {
    const cv = BA('snowDust'),
      ctx = cv.getContext('2d'),
      r = MQ(543);
    cv.width = 570;
    cv.height = 1150;
    let last = -1;
    const flakes = Array.from({
      length: 163
    }, () => [r() * 570, r() * 1150, r() * 2.3 + .6, r() * 6.28]);
    return (on, time, eco) => {
      if (cv.hidden === on) cv.hidden = !on;
      if (!on || time - last < (eco ? .053 : .034) && time >= last) return;
      last = time;
      ctx.clearRect(0, 0, 570, 1150);
      ctx.fillStyle = '#fff';
      for (let j = 0; j < (eco ? 75 : 163); j++) {
        const [x, y, rad, ph] = flakes[j],
          u = (x + time * (23 + rad * 10) + Math.sin(time + ph) * 15 + 570) % 570,
          v = (y + time * (32 + rad * 26)) % 1150;
        ctx.globalAlpha = .24 + rad * .18;
        ctx.beginPath();
        ctx.arc(u, v, rad, 0, 6.283);
        ctx.fill();
      }
    };
  }
