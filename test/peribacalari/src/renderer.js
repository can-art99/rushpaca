  function wM(L = () => {}) {
    let A = {
        total: 0,
        look: 0,
        controls: 0,
        wind: 1,
        volume: 75,
        haptics: !0,
        enabled: !0,
        best: 0,
        introSeen: !1,
        chapter: 1,
        cleared: !1,
        tapestry: 0,
        kilim: 0,
        kilimV: 0,
        summit: false,
        plateau: false,
        cap:false,salt: false,
        checkpoint: 0
      },
      old = globalThis.location?.search === "?vadi" ? "rushpaca.sungate.valley.1" : "rushpaca.sungate.desert.1",
      w = old.replace("sungate", "kilim");
    try {
      let H = JSON.parse(localStorage.getItem(w+".cap6") || localStorage.getItem(w) || localStorage.getItem(old) || old === "rushpaca.sungate.desert.1" && localStorage.getItem("rushpaca.lab.1") || "{}");
      for (let f in A) typeof H[f] == typeof A[f] && (A[f] = H[f]);
    } catch {}
    A.controls = A.controls === 2 ? 2 : 0, A.chapter = A.chapter === 2 ? 2 : 1, (!Ig[A.look] || Ig[A.look].goal > A.total) && (A.look = 0);
    A.checkpoint = A.checkpoint & 31;
    if (A.cleared || A.summit) {
      A.chapter = 2;
      A.cleared = true;
      A.checkpoint = 0;
      A.tapestry = A.summit ? 127 : 63;
    } else if (A.chapter === 2) {
      A.tapestry = 1 | A.checkpoint << 1 | A.tapestry & 63;
    } else A.tapestry = A.checkpoint = 0;
    if (A.chapter === 2) A.introSeen = true;
    // 8 parcali kilim: parca k = (k+1). haritanin gorevi. Eski kayit bitirilen haritalardan tasinir.
    if (A.salt) A.plateau = true;
    if (A.plateau) A.summit = true;
    A.kilim = (A.kilim & 255) | (A.chapter === 2 || A.cleared ? 1 : 0) | (A.cleared ? 2 : 0) | (A.summit ? 4 : 0) | (A.plateau ? 8 : 0) | (A.salt ? 16 : 0);
    A.kilimV = 1;
    function Q() {
      try {
        localStorage.setItem(w+".cap6", JSON.stringify(A));
      } catch {}
      L(A);
    }
    function g() {
      return A.total++, Q(), Ig.find(H => H.goal === A.total);
    }
    function P(H) {
      return !Ig[H] || A.total < Ig[H].goal ? !1 : (A.look = H, Q(), !0);
    }
    return {
      data: A,
      store: Q,
      earn: g,
      equip: P
    };
  }
  function QM() {
    let L = 0,
      A = 0,
      w = 32,
      Q = !1,
      g = {
        x: 0,
        z: 0
      };
    function P() {
      g.x = g.z = 0;
    }
    function H(K, v, M, F) {
      Q = F === 2, w = Q ? M * .093 : Math.min(38, Math.max(23, M * .078)), L = K, A = v, P();
    }
    function f(K, v) {
      let M = K - L,
        F = v - A,
        B = Math.hypot(M, F);
      if (!Q && B > w && (L += M * (1 - w / B), A += F * (1 - w / B), M *= w / B, F *= w / B, B = w), B > Math.max(4, w * .14)) {
        let I = Math.min(1, B / w);
        g.x = M / B * I, g.z = F / B * I;
      } else P();
      return {
        ax: L,
        ay: A,
        r: w
      };
    }
    return {
      begin: H,
      move: f,
      state: g,
      release: P,
      stop: P
    };
  }
  function RI(L, A, w) {
    return Math.hypot(L, A) < 7 ? null : Math.atan2(L, A / Math.sin(w));
  }
  function LM(L) {
    let A = new Xf({
      canvas: L,
      antialias: !0,
      alpha: !1,
      powerPreference: "default"
    });
    A.setClearColor(8968942);
    let w = new TP(),
      Q = new _w(46, 1, .07, 124),
      g = new Rg(-14, 14, 14, -14, .15, 105),
      P = vQ(-1.17, .77, .59).normalize(),
      H = vQ(0, 1, -5);
    g.position.copy(H).addScaledVector(P, 52), g.lookAt(H), g.updateMatrixWorld();
    let f = 1536,
      K = new nQ(f, f, {
        minFilter: $w,
        magFilter: $w,
        depthBuffer: !0
      }),
      v = new iw({
        vertexShader: `void main(){
      vec4 local=vec4(position,1.);
      #ifdef USE_INSTANCING
      local=instanceMatrix*local;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*local;
    }`,
        fragmentShader: "void main(){float d=gl_FragCoord.z*255.;gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);}"
      }),
      M = MQ(412),
      F = new WL(Uint8Array.from({
        length: 256 * 256
      }, () => M() * 256), 256, 256, Og);
    F.wrapS = F.wrapT = kg, F.minFilter = jK, F.magFilter = $w, F.generateMipmaps = !0, F.needsUpdate = !0, Cw.vertexColors = !0, Cw.uniforms = {
      sun: {
        value: P
      },
      shadowMapTex: {
        value: K.texture
      },
      sm: {
        value: new fw().multiplyMatrices(g.projectionMatrix, g.matrixWorldInverse)
      },
      px: {
        value: 1 / f
      },
      grit: {
        value: F
      },
      valleyMist: {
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
      },
      sand: {
        value: 0
      },
      time: {
        value: 0
      },
      mapMode: {
        value: 0
      }
    }, Cw.vertexShader = `
 varying vec3 rgb,wn,w,sh;
 uniform mat4 sm;
 void main(){
  vec4 local=vec4(position,1.);
  vec3 localNormal=normal;
  #ifdef USE_INSTANCING
  local=instanceMatrix*local;
  localNormal=mat3(instanceMatrix)*normal;
  #endif
  vec4 world=modelMatrix*local;
  rgb=color; w=world.xyz;
  wn=normalize((vec4(normalMatrix*localNormal,0.)*viewMatrix).xyz);
  sh=(sm*vec4(w+wn*.013,1.)).xyz*.5+.5;
  gl_Position=projectionMatrix*viewMatrix*world;
 }`, Cw.fragmentShader = `
 varying vec3 rgb,wn,w,sh;
 uniform sampler2D shadowMapTex,grit;
 uniform vec3 sun;
 uniform float px,sand,time,mapMode,valleyMist,snowMode,desertMode,valleyMode;
 float cmp(vec2 offset,float d){
   vec2 q=texture2D(shadowMapTex,sh.xy+offset*px).rg;
   return smoothstep(-.0005,.00045,d-dot(q,vec2(1.,1./255.)));
 }
 float shade(float nl){
   float mask=(1.-smoothstep(.43,.49,max(abs(sh.x-.5),abs(sh.y-.5))));
   if(mask<.01||nl<-.08)return 0.;
   float d=sh.z-.00023-max(0.,1.-nl)*.00065;
   float v=cmp(vec2(0.),d)*2.;
   v+=cmp(vec2(-1.,-.48),d)+cmp(vec2(.48,-1.),d)+cmp(vec2(1.,.48),d)+cmp(vec2(-.48,1.),d);
   v+=cmp(vec2(-1.,1.5),d)+cmp(vec2(1.5,1.),d)+cmp(vec2(-1.5,-1.),d)+cmp(vec2(1.,-1.5),d);
   return mask*v*.1;
 }
 void main(){
  vec3 n=normalize(wn),eye=normalize(cameraPosition-w);
  float nl=dot(n,sun),key=smoothstep(-.22,.95,nl),shadow=shade(nl);
  float rim=pow(1.-max(0.,dot(n,eye)),3.);
  vec3 base=rgb;
  if(sand==1.){
    vec2 p=w.xz;
    float grainPatch=texture2D(grit,p*.006).r;
    float grain=texture2D(grit,p*.38).r;
    float rip=.5+.5*sin(p.y*14.+cos(p.x*2.+p.y*1.7)*1.5+grainPatch*15.);
    float wr=.5+.5*sin(p.y*5.3+p.x*2.3+grainPatch*17.+sin(p.x*.8)*2.);
    float bed=sin(p.x*.33+p.y*.4+1.7*cos(p.y*.4)+grainPatch*.72);
    base*=.946+.054*grain+.065*(grainPatch-.5)+.024*rip*rip*grainPatch+.032*wr*wr;
    if(valleyMist<.01) base+=vec3(.042,.033,.019)*smoothstep(.61,.97,bed);
    else base*=.98+.05*grainPatch;
    float wash=abs(p.x+1.-4.*sin(p.y*.125)+2.*cos(p.y*.24)+.53*sin(p.y*.46));
    base*=1.-.06*mapMode*(1.-smoothstep(.015,.12,abs(wash-.84)));
  }
  vec3 fill=mix(vec3(.71,.554,.516),vec3(.73,.753,.838),.55+n.y*.45);
  vec3 lit=base*(fill+vec3(.427,.326,.211)*key*(1.-shadow));
  lit+=vec3(1.,.76,.42)*(.16*rim*smoothstep(-.18,.42,nl)*(1.-shadow)+.042*key*key*(1.-shadow));
  lit+=vec3(.06,.032,.023)*max(0.,-n.y);
  if(sand==2.){
   vec2 uv=w.xz*vec2(.018,.1)+vec2(time*.012,0.);
   float a=texture2D(grit,uv).r;
   float foam=texture2D(grit,uv*1.69-vec2(time*.017,0.)).r;
   lit+=vec3(.008,.064,.09)*sin(w.z*1.86+w.x*.64+time*1.5+foam*2.);
   lit=mix(lit,vec3(.84,1.,.98),.73*smoothstep(.75,.91,a*.8+foam*.2));
  }
  if(snowMode>0.){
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
  float d=distance(w,cameraPosition)*(1.-mapMode);
  float fog=1.-exp(-pow(max(d-6.,0.)*.027,1.6));
  vec3 haz=mix(vec3(1.,.65,.41),vec3(.98,.809,.66),smoothstep(12.,73.,d));haz=mix(haz,mix(vec3(.82,.88,.94),vec3(.74,.82,.91),smoothstep(12.,73.,d)),snowMode);
  if(valleyMist>0.)lit=mix(lit,vec3(.717,.868,.929),valleyMist*smoothstep(4.,26.,length(w.xz-cameraPosition.xz+vec2(0.,cameraPosition.y*.736))) * (.81+.24*sin(.48*w.z+.114*w.x+.41*time)));
  gl_FragColor=vec4(mix(lit,haz,min(fog,.96)),1.);
 }`;
    function B(J) {
      let C = new iw({
        vertexShader: Cw.vertexShader,
        fragmentShader: Cw.fragmentShader,
        vertexColors: !0
      });
      return C.uniforms = {
        ...Cw.uniforms,
        sand: {
          value: J
        }
      }, C;
    }
    let I = new kw(new uQ(96, 36, 18), new iw({
      uniforms: {
        snowMode: Cw.uniforms.snowMode
      },
      side: mw,
      depthWrite: !1,
      vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 d;uniform float snowMode;
   void main(){vec3 v=normalize(d);
    float k=smoothstep(-.035,.39,v.y);
    vec3 sky=mix(vec3(1.,.716,.507),vec3(.162,.547,.649),pow(k,.67));
    sky=mix(sky,vec3(.095,.245,.39),smoothstep(.25,.85,v.y));
    float sun=distance(v,normalize(vec3(.03,.14,-1.)));
    sky+=vec3(1.,.92,.55)*(.32*exp(-sun*6.)+.48*(1.-smoothstep(.044,.045,sun)));
    vec3 ws=mix(vec3(.88,.91,.94),vec3(.47,.62,.77),smoothstep(-.03,.62,v.y));ws+=vec3(1.,.96,.88)*(.22*exp(-sun*5.)+.25*(1.-smoothstep(.04,.05,sun)));sky=mix(sky,ws,snowMode);gl_FragColor=vec4(sky,1.);}
   `
    }));
    w.add(I), I.layers.set(1), I.renderOrder = 10, Q.layers.enable(1);
    let s = -1;
    function G(J, cap = false) {
      let C = cap ? (J ? 768 : 1024) : J ? 1024 : 1536;
      f !== C && (f = C, K.setSize(f, f), Cw.uniforms.px.value = 1 / f, s = -1);
    }
    function T(J, C, U) {
      Cw.uniforms.mapMode.value = U;
      let c = 14 + U * 14;
      g.top = g.right = c, g.bottom = g.left = -c, g.updateProjectionMatrix(), H.set(J, 1, C), g.position.copy(H).addScaledVector(P, 52), g.lookAt(H), g.updateMatrixWorld();
    }
    function E(J, C = !1) {
      Cw.uniforms.time.value = J, I.visible = Cw.uniforms.mapMode.value < .998, I.position.copy(Q.position), (C || J - s > (f <= 1024 ? 1 / 19 : 1 / 25)) && (Cw.uniforms.sm.value.multiplyMatrices(g.projectionMatrix, g.matrixWorldInverse), A.setRenderTarget(K), A.setClearColor(16777215), w.overrideMaterial = v, A.render(w, g), w.overrideMaterial = null, A.setRenderTarget(null), s = J), A.render(w, Q);
    }
    return {
      renderer: A,
      scene: w,
      camera: Q,
      surface: B,
      draw: E,
      economy: G,
      follow: T,
      mist: J => Cw.uniforms.valleyMist.value = J
    };
  }
  var _s = (() => {
    let A = new Uint8Array(16384);
    for (let Q = 0; Q < 64 * 64; Q++) {
      let g = ((Q % 64 - 31.5) ** 2 + (Math.floor(Q / 64) - 31.5) ** 2) / 1024;
      A[4 * Q + 3] = Math.round(255 * uw(1 - g) ** 2), A[4 * Q] = 77, A[4 * Q + 1] = 23, A[4 * Q + 2] = 43;
    }
    let w = new WL(A, 64, 64);
    return w.needsUpdate = !0, w.magFilter = $w, w;
  })();
  function xI(L, A, w, Q, g, P, H = .34) {
    let f = new kw(new Ww(g * 2, P * 2), new KL({
      map: _s,
      transparent: !0,
      opacity: H,
      depthWrite: !1
    }));
    return f.rotation.x = -Math.PI / 2, f.position.set(A, w + .009, Q), L.add(f), f.layers.set(1), f;
  }
  function pf(L, A, w = MQ(99128)) {
    let Q = (U, c) => Rw(U, c, w()),
      g = U => U[w() * U.length | 0],
      P = hA(L),
      H = hA(L),
      f = hA(L);
    function K(U, c, n, Y, e = n * .78) {
      let o = hA(P, U, -.22, c);
      o.rotation.y = Q(-.61, .61);
      let D = [[0, 1.09], [.1, 1.03], [.22, .84], [.28, .74], [.345, .71], [.39, .705], [.407, .61], [.443, .594], [.52, .556], [.78, .524], [.816, .53], [.836, .495], [.887, .492], [.896, .55], [.962, .564], [.994, .515], [1, .466], [1.003, 0]],
        k = 10,
        z = Q(-.19, .19),
        a = Array.from({
          length: k
        }, () => Q(.91, 1.14)),
        V = a.map(() => Q(-.026, .026)),
        m = ["8a463a", "99513f", "c7754a", "e79c60", "a65640", "984630", "763834", "934234", "b75e3c", "ce794b", "db8b55", "ac523a", "803b35", "af5239", "c5734a", "e39b62", "efb878", "e9ab69"],
        h = D.map(([AA, S]) => [Y * AA, S * n, S * e, AA * n * z, 0]),
        _ = jf(o, "ffffff", h, k, .64),
        l = _.geometry.attributes.position;
      for (let AA = 0; AA < l.count; AA++) {
        let S = AA % k,
          x = AA / k | 0;
        l.setXYZ(AA, l.getX(AA) * a[S], l.getY(AA) + V[S] * Y * oQ(1, x), l.getZ(AA) * a[S]);
      }
      _.geometry.computeVertexNormals(), eI(_.geometry, (AA, S, x, d) => hg(m[d / k | 0], a[d % k] * .93));
    }
    let v = ["964633", "c48656", "ea7035", "be452c", "fc9055"],
      M = Array.from({
        length: 6
      }, () => {
        let U = new nP(1, 0),
          c = U.attributes.position;
        for (let n = 0; n < c.count; n++) {
          let Y = c.getX(n),
            e = c.getY(n),
            o = c.getZ(n);
          c.setXYZ(n, Y + .1 * EA(o * 12 + e * 8), e + .08 * RA(o * 11 + Y * 4), o + .15 * EA(Y * 5.3 - e * 8));
        }
        return U.computeVertexNormals(), U;
      });
    function F(U, c, n, Y, e, o = g(v)) {
      let D = ew(U, g(M).clone(), (k, z) => hg(o, .84 + z * .17), c, n, Y);
      D.scale.set(e, Q(.42, .87) * e, Q(.63, 1.1) * e), D.rotation.y = w() * EQ;
    }
    function B(U, c, n, Y, e, o, D, k, z = 6) {
      let a = hA(U);
      a.rotation.y = c;
      let V = [],
        m = [],
        h = [];
      for (let AA = 0; AA <= z; AA++) {
        let S = AA / z,
          x = Y * (.02 + .98 * I(EA(Math.PI * (.08 + S * .91)), .65)),
          d = e * S - o * S * S,
          IA = n * S,
          b = RA(S * 4) * .04 * n;
        if (V.push(b - x, d - x * .41, IA, b, d, IA, b + x, d - x * .38, IA), h.push(hg(bw(D, k, S), .82), bw(D, k, S), hg(bw(D, k, S), .94)), AA) {
          let W = AA * 3;
          m.push(W - 3, W, W - 2, W - 2, W, W + 1, W - 2, W + 1, W - 1, W - 1, W + 1, W + 2);
        }
      }
      let _ = m.length;
      for (let AA = 0; AA < _; AA += 3) m.push(m[AA], m[AA + 2], m[AA + 1]);
      ew(a, lf(V, m.slice(0, _)), (AA, S, x, d) => h[d]).geometry.setIndex(m);
    }
    function I(U, c) {
      return Yw(0, U) ** c;
    }
    function s(U, c, n, Y, e, o = 0) {
      let D = hA(U, c, n, Y);
      for (let k = 0; k < 7; k++) B(D, 2.4 * k + w() * .5, Q(.28, 1.2) * e, e * .154, e * Q(1, 2.1), e * .82, o ? "b95113" : "096743", o ? "ffe049" : g(["99aa43", "7c953d", "55875f"]), 3);
    }
    function G(U, c, n, Y = 1) {
      let e = hA(H, U, A(U, c) - .2, c);
      e.scale.setScalar(n);
      let o = z => Y * (.227 * z - .133 * z * z),
        D = .049;
      for (let z = 0; z < 12; z++) {
        let a = z / 12,
          V = D * (1.4 - a * .65),
          m = Jw(e, z % 2 ? "ae4927" : "cc5a2c", o(a), a + .048, 0, V, .105, V * .82, 9);
        m.rotation.z = Y * (.26 * a - .235);
      }
      let k = hA(e, o(1), 1, 0);
      for (let z = 0; z < 13; z++) {
        let a = z < 7 ? .53 : .385;
        B(k, z * 2.4, a, .098, z < 7 ? .36 : .62, z < 7 ? .606 : .48, z % 2 ? "217530" : "228b41", z % 2 ? "82dc32" : "c1f23c", 9);
      }
      for (let z = 0; z < 5; z++) BL(k, "7b3429", EA(z * 1.26) * .086, -.064, RA(z * 1.26) * .086, .058, .066, .057, 8);
    }
    let T = tI("Cactus", 1),
      E = tI("Desert", 1);
    function J(U, c, n, Y, e) {
      let o = hA(U, c, n, Y);
      for (let D = 0; D < 6; D++) {
        let k = D * EQ / 6,
          z = BL(o, D % 2 ? "d14e31" : "ec8d4a", EA(k) * e * .57, .013, RA(k) * e * .57, e * .42, e * .78, e * .38, 7, 5);
        z.rotation.order = "YXZ", z.rotation.y = k, z.rotation.x = .69;
      }
      BL(o, "ffbe0d", 0, e * .43, 0, e * .48, e * .54, e * .48, 9);
    }
    function C(U, c, n, Y, e = 0) {
      let o = A(U, c),
        D = c > -2 ? f : H,
        k = hA(D, U, o - .052 * n, c);
      k.scale.setScalar(n), k.rotation.y = e;
      let z = Y ? T : E,
        a = ew(k, z.clone(), (V, m, h, _) => {
          let l = z.attributes.normal.getX(_),
            AA = z.attributes.normal.getZ(_),
            S = Math.atan2(l, AA);
          return hg(bw(Y ? "265646" : "2b6c57", Y ? "8baf62" : "9da95f", m), .93 + .083 * RA(S * 9));
        });
      if (J(k, 0, .995, 0, Y ? .053 : .102), Y || J(k, -.292, .56, -.017, .055), c > -5 && n > 1.1) {
        let V = Y ? .055 : .137;
        for (let m = 0; m < 26; m++) {
          let h = m * 2.4,
            _ = .114 + .78 * (m / 26),
            l = BL(k, "fff296", EA(h) * V, _, RA(h) * V, .006, .018, .006, 6, 4);
          l.rotation.order = "YXZ", l.rotation.y = h, l.rotation.x = .73;
        }
      }
      for (let V = 0; V < 4; V++) F(D, U + Q(-.3, .3) * n, o, c + Q(-.151, .19) * n, Q(.04, .14) * n);
      s(D, U + .16 * n, o, c + .12 * n, .17 * n);
    }
    return {
      near: f,
      flora: H,
      mesa: P,
      palm: G,
      shrub: s,
      cactus: C,
      rock: F,
      flower: J,
      bluff: K,
      finish() {
        sw(P), sw(f), sw(H);
      }
    };
  }
