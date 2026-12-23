  function IM(L) {
    let A = new aw(),
      w = new R(0, 0, 1),
      Q = new R();
    function g(s, G, T, E) {
      let J = new iw({
          vertexShader: T,
          fragmentShader: E,
          transparent: !0,
          depthWrite: !1,
          uniforms: Cw.uniforms
        }),
        C = new OQ(s, J, G);
      C.frustumCulled = !1, C.instanceMatrix.setUsage(kQ), C.count = 0, C.layers.set(1), L.add(C);
      let U = new mL(new Float32Array(G * 4), 4);
      U.setUsage(kQ), s.setAttribute("params", U);
      function c(Y, e, o, D, k, z, a, V, m, h, _, l, AA) {
        C.count >= G || D < 1e-4 || (A.position.set(Y, e, o), A.scale.set(D, k, z), A.quaternion.setFromUnitVectors(w, Q.set(a, V, m).normalize()), A.updateMatrix(), U.setXYZW(C.count, h, _, l, AA), C.setMatrixAt(C.count++, A.matrix));
      }
      function n() {
        C.visible = C.count > 0, C.visible && (U.needsUpdate = C.instanceMatrix.needsUpdate = !0);
      }
      return {
        mesh: C,
        put: c,
        flush: n
      };
    }
    let P = new uQ(1, 12, 9),
      H = P.attributes.position;
    for (let s = 0; s < H.count; s++) {
      let G = H.getZ(s),
        T = 1 + .39 * G;
      H.setXYZ(s, H.getX(s) * T, H.getY(s) * T, G - .61 * Math.pow(Yw(0, -G), 3));
    }
    P.computeVertexNormals();
    let f = g(P, 420, `
 attribute vec4 params;
 varying vec3 nor,pos;
 varying vec4 p;
 void main(){
    p=params;
    mat4 world=modelMatrix*instanceMatrix;
    pos=(world*vec4(position,1.)).xyz;
    mat3 b=mat3(world);
    nor=normalize(b*(normal/vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2]))));
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`, `
 varying vec3 nor,pos;
 varying vec4 p;
 void main(){
    vec3 n=normalize(nor), eye=normalize(cameraPosition-pos);
    float rim=pow(1.-max(0.,dot(n,eye)),1.6);
    vec3 h=normalize(eye+normalize(vec3(-.83,.66,.45)));
    float glint=pow(max(dot(n,h),0.),37.);
    float ground=smoothstep(-.58,.51,n.y);
    vec3 c=mix(vec3(.08,.53,.68),vec3(.35,.895,.95),ground);
    c=mix(c,vec3(.82,1.,1.),rim*.92 + .36*p.y);
    c+=glint*1.4+.18*pow(1.-abs(n.y),6.);
    gl_FragColor=vec4(c,p.x*(.85+.15*rim));
 }`);
    f.mesh.renderOrder = 6;
    let K = `
 attribute vec4 params;
 varying vec2 uvp;
 varying vec4 p;
 void main(){
  uvp=uv*2.-1.;p=params;
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`,
      v = g(new Ww(2, 2), 40, K, `
 varying vec2 uvp;
 varying vec4 p;
 uniform sampler2D grit;
 void main(){
   float theta=atan(uvp.y,uvp.x);
   float d=length(uvp);
   float r=d*(1.+.064*sin(6.*theta+p.y)+.035*cos(theta*13.)+.051*sin(theta*9.-p.y));
   float h=1.-smoothstep(.78,.825,r);
   float edge=smoothstep(.66,.795,r);
   float ring=1.-smoothstep(.005,.032,abs(.8*sqrt(p.x)-d));
   float gleam=texture2D(grit,uvp*vec2(.008,.033)+.004*p.y).r;
   vec3 c=mix(vec3(.025,.48,.58),vec3(.49,.92,.95),.54+.25*uvp.y+.28*gleam);
   c+=.52*ring*(1.-p.x)+.38*edge*(.62+sin(theta)*.38)+.46*smoothstep(.72,.89,gleam);
   gl_FragColor=vec4(c,h*(.82+.17*edge)*p.z);
 }`);
    v.mesh.renderOrder = 2;
    let M = g(new Ww(2, 2), 88, `
 attribute vec4 params;
 varying vec2 uvp;
 varying vec4 p;
 void main(){
  p=params;uvp=uv*2.-1.;
  vec4 view=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  view.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
  gl_Position=projectionMatrix*view;
 }`, `
 uniform sampler2D grit;
 varying vec2 uvp;
 varying vec4 p;
 void main(){
  vec2 q=uvp;
  float s=sin(p.y+p.z*.86),c=cos(p.y+p.z*.86);
  vec2 w=mat2(c,s,-s,c)*q;
  vec2 u=w*.012+vec2(p.y*.133,p.z*.004);
  float mass=texture2D(grit,u).r;
  float noise=texture2D(grit,u*2.27+p.z*.005).r;
  float fine=texture2D(grit,u*5.5).r;
  float r=length(w)+(mass-.5)*.39+(noise-.5)*.18+(fine-.5)*.075;
  float a=(1.-smoothstep(.16,.91,r))*p.x*(.61+.49*noise);
  float sky=clamp(.55+.29*q.y-.26*q.x+.23*(noise-.5)+.29*(mass-.5),0.,1.);
  vec3 gas=mix(vec3(.22,.29,.11),vec3(.83,.92,.54),sky);
  vec3 sand=mix(vec3(.83,.61,.35),vec3(1.,.94,.73),sky);
  gl_FragColor=vec4(mix(gas,sand,p.w),a);
 }`);
    M.mesh.renderOrder = 5;
    let F = g(new Ww(2, 2), 48, K, `
 varying vec2 uvp;
 varying vec4 p;
 void main(){
   float z=uvp.y;
   float t=length(vec2(uvp.x+z*z*p.y,z));
   float a=1.-smoothstep(.08,.69,t);
   gl_FragColor=vec4(mix(vec3(1.,.85,.49),vec3(1.,1.,.93),a),a*p.x);
 }`);
    F.mesh.renderOrder = 4;
    let B = [f, M, v, F];
    function I(s) {
      for (let G of B) G.mesh.count = 0;
      for (let G of s.drops) {
        if (G.pool) {
          let E = .82 - G.pool,
            J = (.37 + 1.12 * XA(E / .17)) * (.65 + .35 * XA(G.pool / .3));
          if (v.put(G.x, .045, G.z, J, J * .88, 1, 0, 1, 0, uw(E / .5), G.id, XA(G.pool / .36), 0), E < .42) for (let C = 0; C < 11; C++) {
            let U = EQ * C / 11 + G.id * .26,
              c = 1.72 + 1.14 * EA(15.8 * C),
              n = E * c - 7.4 * E * E;
            if (n < 0) continue;
            let Y = .26 + E * (3 + .72 * RA(19 * C)),
              e = (.076 + .034 * EA(C * 12.3)) * (1 - E * 2.25);
            f.put(G.x + Y * EA(U), .066 + n, G.z + Y * RA(U), e, e, e * 1.45, EA(U), c - 14.8 * E, RA(U), .95, .44, 0, 0);
          }
          continue;
        }
        let T = 1 + .1 * EA(41 * G.age);
        f.put(G.x, G.y, G.z, .312 * T, .298, .54 / T, G.vx, G.vy, G.vz, 1, .075, 0, 0);
        for (let E = 0; E < 12; E++) {
          let J = (E + 1) * .013;
          if (G.age < J) break;
          let C = (.164 - .01 * E) * (.82 + .18 * EA(E * 4 + G.age * 25)),
            U = E * .018,
            c = 2.38 * E + G.id + 2 * G.age;
          f.put(G.x - G.vx * J + EA(c) * U, G.y - G.vy * J - 9 * J * J + U * RA(c), G.z - G.vz * J + U * RA(c), C, C, C * (1.27 + .34 * EA(c)), G.vx, G.vy, G.vz, 1 - J * 3, .57, 0, 0);
        }
      }
      for (let G of s.clouds) {
        let T = G.age,
          E = XA((2.18 - T) / 1.2);
        for (let J = 0; J < 20; J++) {
          let C = uw((T - J * .009) / 2.04);
          if (!C) continue;
          let U = 2.39996 * J + C * 1.9,
            c = G.r * (.23 + .52 * (J % 5) / 4),
            n = .26 + (1.1 + J % 4 * .19) * XA(C * 5.6) + .43 * C,
            Y = (.49 + .123 * EA(J * 3.5)) * E * XA(C * 17);
          M.put(G.x + EA(U) * c, .57 + G.lift * (1 - XA(C * 3)) + 1.05 * C + .41 * RA(U + C), G.z + RA(U) * c, n, n, 1, 0, 0, 1, Y, U, T, J % 6 === 0 ? .88 : .06);
        }
      }
      if (s.boost > 0) {
        let G = s.angle,
          T = EA(G),
          E = RA(G),
          J = 1 - s.boost / .68,
          C = EA(Math.PI * J);
        for (let U = 0; U < 12; U++) {
          let c = U % 2 ? 1 : -1,
            n = c * (.38 + .085 * U),
            Y = (J * 3 + U * .381) % 1,
            e = .62 + Y * 3.48,
            o = .089 + .027 * RA(U * 1.34),
            D = s.x + E * n - T * e,
            k = s.z - T * n - E * e;
          M.put(D, .22 + s.lift, k, .53, .47, 1, 0, 0, 1, .21 * C, U, Y, 1), A.position.set(D, s.lift + .3 + .09 * (U % 4), k), A.rotation.set(-Math.PI / 2, G, 0, "YXZ"), A.scale.set(o, .63 + .54 * C, 1), A.updateMatrix();
          let z = F.mesh;
          z.geometry.attributes.params.setXYZW(z.count, .91 * EA(Math.PI * Y) * C, c * .29, 0, 0), z.setMatrixAt(z.count++, A.matrix);
        }
      }
      for (let G of B) G.flush();
    }
    return I;
  }
  function AG(L, A) {
    let w = new uQ(1, 8, 6),
      Q = new KL({
        depthWrite: !0
      }),
      g = new OQ(w, Q, A);
    g.instanceMatrix.setUsage(kQ), g.frustumCulled = !1, g.layers.set(1), L.add(g);
    let P = new aw(),
      H = new ww(),
      f = 0;
    function K(M, F, B, I, s, G, T, E) {
      f >= A || (P.position.set(M, F, B), P.scale.set(I, s, G), P.rotation.y = T, P.updateMatrix(), g.setMatrixAt(f, P.matrix), g.setColorAt(f, H.setHex(E)), f++);
    }
    function v() {
      g.count = f, g.visible = f > 0, g.instanceMatrix.needsUpdate = !0, g.instanceColor && (g.instanceColor.needsUpdate = !0), f = 0;
    }
    return {
      draw: K,
      flush: v
    };
  }
  function vM(L) {
    let A = AG(L, 900),
      w = MQ(7130),
      Q = [],
      g = [],
      P = {
        splash: [10609901, 7520475, 15007743, 13039614],
        sun: [16762923, 16777188, 16752410],
        hit: [16768578, 16748096, 16774105],
        dirt: [16768908, 16766341, 16771243],
        shards: [9453352, 16755809, 16767895, 1995642],
        stink: [12896659, 15983786, 16772549]
      },
      H = IM(L),
      f = pw(L, "73ffff", 0, .06, 0, 1.35, .046, 40, 5);
    f.rotation.x = 1.57;
    function K(B, I, s, G, T = 9, E = 2.6) {
      let J = P[B];
      for (let C = 0; C < T; C++) {
        let U = EQ * w(),
          c = E * (.37 + w() * .87),
          n = B === "dirt" ? .368 + w() * .34 : .39 + w() * .39;
        Q.push({
          x: I,
          y: s,
          z: G,
          vx: EA(U) * c,
          vz: RA(U) * c,
          vy: B === "dirt" ? 1.16 : E * (.41 + w() * .63),
          life: n,
          age: 0,
          c: J[Math.floor(w() * J.length)],
          r: B === "dirt" ? .156 + .113 * w() : .05 + w() * .086,
          gravity: B === "dirt" ? .39 : 10
        });
      }
      Q.length > 211 && Q.splice(0, Q.length - 211);
    }
    function v(B, I, s) {
      let G = B.angle,
        T = EA(G),
        E = RA(G);
      if (B.lastX === void 0) {
        B.lastX = B.x, B.lastZ = B.z;
        return;
      }
      let J = B.x - B.lastX,
        C = B.z - B.lastZ,
        U = Math.hypot(J, C);
      if (!(U < (s ? .55 : .67))) {
        if (U < 2) {
          let c = Math.atan2(J, C);
          for (let n of [-1, 1]) {
            let Y = s ? .209 : .152,
              e = s ? .503 : .79,
              o = B.x + E * n * Y - T * e,
              D = B.z - T * n * Y - E * e;
            g.push({
              x: o,
              z: D,
              t: I.t,
              angle: c,
              hero: s,
              w: s ? .087 : .079,
              l: s ? .14 : .115
            }), (w() < .41 || I.boost && s) && K("dirt", o, .11, D, 1, .54);
          }
        }
        B.lastX = B.x, B.lastZ = B.z;
      }
    }
    function M(B, I) {
      let s = A.draw;
      if (f.visible = !!B.shield, B.shield && (f.position.set(B.x, .16, B.z), f.scale.setScalar(1 + .07 * EA(B.t * 7))), I > 0 && B.started && !B.ended) {
        B.air ? B.lastX = void 0 : v(B, B, !0);
        for (let G of B.pursuers) {
          if (B.chapter===6 && G.mode==='leap') G.lastX=undefined;
          else if (G.live) v(G, B, !1);
        }
      }
      for (; g.length > 412 || g.length && B.t - g[0].t > 3.22;) g.shift();
      for (let G of g) {
        let T = 1 - XA((B.t - G.t - 1.71) / 1.49);
        Math.abs(G.x - B.x) > 19 || Math.abs(G.z - B.z) > 29 || s(G.x, G.hero ? .045 : .02, G.z, G.w * T, .019, G.l, G.angle, G.hero ? 9853234 : 9262906);
      }
      for (let G = Q.length - 1; G >= 0; G--) {
        let T = Q[G];
        if (T.age += I, T.age >= T.life || T.y < 0) {
          Q.splice(G, 1);
          continue;
        }
        T.x += T.vx * I, T.z += T.vz * I, T.y += T.vy * I, T.vy -= T.gravity * I;
        let E = T.r * (1 - XA(T.age / T.life));
        s(T.x, T.y, T.z, E, E, E, 0, T.c);
      }
      H(B), A.flush();
    }
    function F() {
      Q.length = g.length = 0;
    }
    return {
      burst: K,
      update: M,
      reset: F
    };
  }
