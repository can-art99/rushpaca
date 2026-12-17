"""Ana daldaki gorsel efekt paketini (80db766) ve muzigi bicimlenmis kaynaga tasir.
python3 -I port_fx.py <game.js> <style.css> [--music]
"""
import sys

game, style = sys.argv[1], sys.argv[2]
music = "--music" in sys.argv
s = open(game, encoding="utf-8").read()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100])
    s = s.replace(a, b)


if "rpWorldFx" in s:
    print("efektler zaten var, atlandi")
else:
    # 1) shader uniforms
    rep('''      valleyMist: {
        value: 0
      },''', '''      valleyMist: {
        value: 0
      },
      snowMode: {
        value: 0
      },
      desertMode: {
        value: 0
      },
      valleyMode: {
        value: 0
      },''')
    rep(" uniform float px,sand,time,mapMode,valleyMist;", " uniform float px,sand,time,mapMode,valleyMist,snowMode,desertMode,valleyMode;")
    # 2) light/colour grading per chapter
    rep('''  float d=distance(w,cameraPosition)*(1.-mapMode);''', '''  if(snowMode>0.){
   vec3 cool=base*(mix(vec3(.47,.56,.75),vec3(.66,.75,.90),.5+n.y*.5)+vec3(.50,.47,.41)*key*(1.-shadow));
   cool+=vec3(.72,.87,1.)*.2*rim*(1.-.5*shadow);
   if(sand==1.){
    float g1=texture2D(grit,w.xz*1.9).r,g2=texture2D(grit,w.xz*2.7+eye.xz*.35).r;
    float sp=smoothstep(.80,.93,g1*g2*1.85)*(.3+.7*key)*(1.-.7*shadow);
    cool+=vec3(1.,.98,.9)*sp*1.25;
   }
   lit=mix(lit,cool,snowMode);
  }
  float wm=max(desertMode,valleyMode);
  if(wm>0.){
   float cs=texture2D(grit,w.xz*.0016+vec2(time*.0011,time*.0005)).r*.65+texture2D(grit,w.xz*.0041-vec2(time*.0015,0.)).r*.35;
   float cloud=smoothstep(.5,.68,cs);
   lit*=1.-.24*cloud*wm*(1.-mapMode);
   if(desertMode>0.){
    lit=mix(lit,lit*vec3(.9,.86,1.04),shadow*.55*desertMode);
    if(sand==1.){
     float g=texture2D(grit,w.xz*2.3).r*texture2D(grit,w.xz*3.1+eye.xz*.4).r;
     lit+=vec3(1.,.9,.68)*smoothstep(.82,.94,g*1.85)*key*(1.-shadow)*(1.-cloud*.7)*.55*desertMode;
    }
   }
   if(valleyMode>0.)lit=mix(lit,lit*vec3(.9,1.,1.02),shadow*.5*valleyMode);
  }
  float d=distance(w,cameraPosition)*(1.-mapMode);''')
    rep('''  vec3 haz=mix(vec3(1.,.65,.41),vec3(.98,.809,.66),smoothstep(12.,73.,d));''',
        '''  vec3 haz=mix(vec3(1.,.65,.41),vec3(.98,.809,.66),smoothstep(12.,73.,d));haz=mix(haz,mix(vec3(.82,.88,.94),vec3(.74,.82,.91),smoothstep(12.,73.,d)),snowMode);''')
    # 3) sky
    rep('''    let I = new kw(new uQ(96, 36, 18), new iw({
      side: mw,''', '''    let I = new kw(new uQ(96, 36, 18), new iw({
      uniforms: {
        snowMode: Cw.uniforms.snowMode
      },
      side: mw,''')
    rep('''      fragmentShader: `varying vec3 d;
   void main(){vec3 v=normalize(d);''', '''      fragmentShader: `varying vec3 d;uniform float snowMode;
   void main(){vec3 v=normalize(d);''')
    rep('''    gl_FragColor=vec4(sky,1.);}''', '''    vec3 ws=mix(vec3(.88,.91,.94),vec3(.47,.62,.77),smoothstep(-.03,.62,v.y));ws+=vec3(1.,.96,.88)*(.22*exp(-sun*5.)+.25*(1.-smoothstep(.04,.05,sun)));sky=mix(sky,ws,snowMode);gl_FragColor=vec4(sky,1.);}''')
    # 4) mountains: falling snow, spindrift, bell flares
    rep('''    const loot = mf(parent, reserve, rpMarkers);''', '''    const fxCam = stage.camera,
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
    const loot = mf(parent, reserve, rpMarkers);''')
    rep('''        for (let paint of painters) paint(s);''', '''        for (let paint of painters) paint(s);
        rpFx(s, t);''')
    # 5) desert/valley particles
    rep('''    const rpDust = rpSnowDust();''', '''    const rpDust = rpSnowDust();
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
        const target = {1: ch === 1 && shown ? 1 : 0, 2: ch === 2 && shown ? 1 : 0};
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
    const rpWorld = rpWorldFx();''')
    rep('''rpDust(I.chapter === 3 && vA > .43, m, N()),''', '''rpDust(I.chapter === 3 && vA > .43, m, N()), rpWorld(I, m, vA > .43, N()), Cw.uniforms.snowMode.value += ((I.chapter === 3 && vA > .43 ? 1 : 0) - Cw.uniforms.snowMode.value) * .06,''')
    print("efektler eklendi")

if music and "rpMusicCore" not in s:
    core = open("/home/claude/music/in/rushpaca-music.js", encoding="utf-8").read()
    link = open("/home/claude/music/in/rushpaca-music-baglanti.js", encoding="utf-8").read()
    # baglanti dosyasindaki isimler bu kaynakta zaten ayni: aA.bellBus(), I (durum), h (ekran modu)
    rep('''    const rpWorld = rpWorldFx();''', '''    const rpWorld = rpWorldFx();
    // ---- Arka plan muzigi (rpMusicCore: Web Audio ile uretilir, dosya yok) ----
''' + core + "\n" + link + "\n")
    rep(''', rpWorld(I, m, vA > .43, N()),''', ''', rpWorld(I, m, vA > .43, N()), rpMusic(I, h),''')
    print("muzik eklendi")

open(game, "w", encoding="utf-8").write(s)
st = open(style, encoding="utf-8").read()
if "#snowDust{opacity:.38}" not in st:
    st += "\n#snowDust{opacity:.38}\n"
    open(style, "w", encoding="utf-8").write(st)
