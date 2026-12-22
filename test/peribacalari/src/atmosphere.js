    const rpDust = rpSnowDust();
    // Bolume gore atmosfer: col kum ve altin toz, vadi sis/yaprak/polen
    function rpWorldFx() {
      const root = new yQ();
      L.scene.add(root);
      const layers = [];
      function layer(o) {
        const n = o.count,
          pos = new Float32Array(n * 3),
          sz = new Float32Array(n),
          r = MQ(n * 3 + o.seed);
        for (let i = 0; i < n; i++) pos[i * 3] = r(), pos[i * 3 + 1] = r(), pos[i * 3 + 2] = r(), sz[i] = r();
        const geo = new ow();
        geo.setAttribute('position', new Pw(pos, 3)), geo.setAttribute('sz', new Pw(sz, 1));
        const mat = new iw({
          transparent: true,
          depthWrite: false,
          blending: o.add ? 2 : 1,
          uniforms: {t: {value: 0}, px: {value: 600}, fd: {value: 20}, c: {value: vQ()}, box: {value: vQ(...o.box)}, fade: {value: 0}, col: {value: new ww(o.col)}, col2: {value: new ww(o.col2 || o.col)}},
          vertexShader: `attribute float sz;uniform float t,px,fd,fade;uniform vec3 c,box;varying float a,v;
    void main(){
     vec3 p=position*box;float sp=.7+sz*.6;
     p.y=mod(p.y-t*` + o.fall.toFixed(3) + `*sp+sin(t*.9+sz*20.)*` + o.bob.toFixed(3) + `,box.y)+` + o.base.toFixed(2) + `;
     p.x+=t*` + o.wind.toFixed(3) + `*sp+sin(t*` + o.sway.toFixed(2) + `+position.z*41.)*` + o.swayAmp.toFixed(2) + `;
     p.z+=t*` + (o.wind * .3).toFixed(3) + `+cos(t*.7+position.x*29.)*` + (o.swayAmp * .6).toFixed(2) + `;
     p.xz=mod(p.xz-c.xz+box.xz*.5,box.xz)-box.xz*.5+c.xz;
     vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float z=-mv.z;
     gl_PointSize=clamp(px*` + o.size.toFixed(3) + `*(.6+sz*.8)/max(z,.5),1.,` + o.max.toFixed(1) + `);
     float tw=` + (o.flick ? '(.45+.55*pow(.5+.5*sin(t*(1.7+sz*2.6)+sz*40.),3.))' : '1.') + `;
     a=fade*tw*` + o.alpha.toFixed(2) + `*smoothstep(fd+16.,fd*.5,z)*smoothstep(3.,9.,z)*(.5+.5*sz);v=sz;
    }`,
          fragmentShader: `uniform vec3 col,col2;varying float a,v;void main(){vec2 q=gl_PointCoord-.5;float r=dot(q,q)*4.;if(r>1.)discard;
     float k=pow(1.-r,` + o.soft.toFixed(2) + `);vec3 cc=mix(col,col2,v);` + (o.add ? 'gl_FragColor=vec4(cc*k*a,1.);' : 'gl_FragColor=vec4(cc,a*k);') + `}`
        });
        const pts = new sP(geo, mat);
        pts.frustumCulled = false, pts.layers.set(1), pts.renderOrder = 21, pts.visible = false, root.add(pts);
        layers.push({pts, mat, ch: o.ch, n});
      }
      layer({ch: 1, seed: 1, count: 750, box: [34, .5, 40], base: -.05, fall: .05, bob: .05, wind: 4.6, sway: 1.3, swayAmp: .3, size: .17, max: 22, alpha: 1., soft: 1., col: '#fff0cf', col2: '#e9c48c'});
      layer({ch: 1, seed: 2, count: 260, box: [36, 7, 44], base: .2, fall: -.06, bob: .25, wind: .7, sway: .8, swayAmp: .6, size: .2, max: 20, alpha: .9, soft: 2.2, col: '#ffd98a', add: true, flick: true});
      layer({ch: 2, seed: 3, count: 70, box: [52, 2.4, 62], base: .1, fall: 0, bob: .15, wind: .55, sway: .3, swayAmp: 1.2, size: 7.5, max: 460, alpha: .5, soft: 1.4, col: '#f4fbf9'});
      layer({ch: 2, seed: 4, count: 240, box: [40, 9, 46], base: -.05, fall: .7, bob: .1, wind: .9, sway: 2.4, swayAmp: .9, size: .32, max: 26, alpha: 1., soft: .6, col: '#f4ad52', col2: '#d3dd74'});
      layer({ch: 2, seed: 5, count: 170, box: [36, 3, 44], base: .25, fall: -.03, bob: .35, wind: .25, sway: 1.1, swayAmp: .8, size: .19, max: 18, alpha: 1., soft: 2.4, col: '#fff3a0', add: true, flick: true});
      return (st, time, shown, eco) => {
        const ch = st.chapter || 1,
          cam = L.camera,
          gl = L.renderer;
        const target = {1: ch === 1 && shown ? 1 : 0, 2: (ch === 2 || ch === 4) && shown ? 1 : 0};
        for (const k of [1, 2]) {
          const u = k === 1 ? Cw.uniforms.desertMode : Cw.uniforms.valleyMode;
          u.value += (target[k] - u.value) * .06;
        }
        const h = gl.domElement.height || 800,
          fov = cam.fov || 45,
          px = h / (2 * Math.tan(fov * Math.PI / 360));
        const fd = cam.position.distanceTo(vQ(st.x, 0, st.z));
        for (const ly of layers) {
          const f = ly.ch === 1 ? Cw.uniforms.desertMode.value : Cw.uniforms.valleyMode.value;
          if (ly.pts.visible = f > .01, !ly.pts.visible) continue;
          const u = ly.mat.uniforms;
          u.t.value = time, u.px.value = px, u.fd.value = fd, u.fade.value = f;
          u.c.value.set(st.x, 0, st.z + (cam.position.z - st.z) * .35);
          ly.pts.geometry.setDrawRange(0, eco ? ly.n >> 1 : ly.n);
        }
      };
    }
    const rpWorld = rpWorldFx();
