import * as T from 'three'
import { mat, V, clamp, randGen } from './art'
export function stage(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'default',
  })
  renderer.setClearColor(0x88daee)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(46, 1, 0.07, 124)
  const light = new T.OrthographicCamera(-14, 14, 14, -14, 0.25, 75)
  const dir = V(-0.62, 1, 0.48).normalize(),
    target = V(0, 1, -5)
  light.position.copy(target).addScaledVector(dir, 38)
  light.lookAt(target)
  light.updateMatrixWorld()
  let size = 1536
  const shadow = new T.WebGLRenderTarget(size, size, {
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    depthBuffer: true,
  })
  const depth = new T.ShaderMaterial({
    vertexShader: `void main(){
      vec4 local=vec4(position,1.);
      #ifdef USE_INSTANCING
      local=instanceMatrix*local;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*local;
    }`,
    fragmentShader:
      'void main(){float d=gl_FragCoord.z*255.;gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);}',
  })
  const rnd = randGen(412),
    noise = new T.DataTexture(
      Uint8Array.from({ length: 256 * 256 }, () => rnd() * 256),
      256,
      256,
      T.RedFormat,
    )
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.minFilter = T.LinearMipMapLinearFilter
  noise.magFilter = T.LinearFilter
  noise.generateMipmaps = true
  noise.needsUpdate = true
  mat.vertexColors = true
  mat.uniforms = {
    sun: { value: dir },
    shadowMapTex: { value: shadow.texture },
    sm: { value: new T.Matrix4().multiplyMatrices(light.projectionMatrix, light.matrixWorldInverse) },
    px: { value: 1 / size },
    grit: { value: noise },
    sand: { value: 0 },
    time: { value: 0 },
    mapMode: { value: 0 },
  }
  mat.vertexShader = `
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
 }`
  mat.fragmentShader = `
 varying vec3 rgb,wn,w,sh;
 uniform sampler2D shadowMapTex,grit;
 uniform vec3 sun;
 uniform float px,sand,time,mapMode;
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
    float rip=.5+.5*sin(p.y*28.+cos(p.x*2.+p.y*1.7)*1.5+grainPatch*15.);
    base*=.978+.038*grain+.06*(grainPatch-.5)+.036*rip*rip*grainPatch;
  }
  vec3 fill=mix(vec3(.85,.69,.64),vec3(.76,.85,.98),.55+n.y*.45);
  vec3 lit=base*(fill+vec3(.31,.238,.11)*key*(1.-shadow));
  lit+=vec3(1.,.76,.42)*(.25*rim*smoothstep(-.18,.42,nl)*(1.-shadow)+.042*key*key*(1.-shadow));
  lit+=vec3(.06,.032,.023)*max(0.,-n.y);
  if(sand==2.){
   vec2 uv=w.xz*vec2(.018,.1)+vec2(time*.012,0.);
   float a=texture2D(grit,uv).r;
   lit=mix(lit,vec3(.84,1.,.98),.65*smoothstep(.78,.95,a));
  }
  float d=distance(w,cameraPosition)*(1.-mapMode);
  float fog=1.-exp(-pow(max(d-6.,0.)*.027,1.6));
  vec3 haz=mix(vec3(1.,.76,.62),vec3(.996,.92,.824),smoothstep(12.,73.,d));
  gl_FragColor=vec4(mix(lit,haz,min(fog,.96)),1.);
 }`
  function surface(mode) {
    const s = new T.ShaderMaterial({
      vertexShader: mat.vertexShader,
      fragmentShader: mat.fragmentShader,
      vertexColors: true,
    })
    s.uniforms = { ...mat.uniforms, sand: { value: mode } }
    return s
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(96, 36, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;
   void main(){vec3 v=normalize(d);
    float k=smoothstep(-.035,.39,v.y);
    vec3 sky=mix(vec3(1.,.924,.74),vec3(.18,.73,.935),pow(k,.55));
    sky=mix(sky,vec3(.045,.42,.88),smoothstep(.25,.85,v.y));
    float sun=distance(v,normalize(vec3(-.22,.24,-1.)));
    sky+=vec3(1.,.92,.55)*(.32*exp(-sun*6.)+.48*(1.-smoothstep(.055,.057,sun)));
    gl_FragColor=vec4(sky,1.);}
   `,
    }),
  )
  scene.add(sky)
  sky.layers.set(1)
  sky.renderOrder = 10
  camera.layers.enable(1)
  let last = -1
  function economy(active) {
    const targetSize = active ? 1024 : 1536
    if (size === targetSize) return
    size = targetSize
    shadow.setSize(size, size)
    mat.uniforms.px.value = 1 / size
    last = -1
  }
  function follow(x, z, amount) {
    mat.uniforms.mapMode.value = amount
    const spread = 14 + amount * 14
    light.top = light.right = spread
    light.bottom = light.left = -spread
    light.updateProjectionMatrix()
    target.set(x, 1, z)
    light.position.copy(target).addScaledVector(dir, 38)
    light.lookAt(target)
    light.updateMatrixWorld()
  }
  function draw(t, force = false) {
    mat.uniforms.time.value = t
    sky.visible = mat.uniforms.mapMode.value < 0.998
    sky.position.copy(camera.position)
    if (force || t - last > (size === 1024 ? 1 / 19 : 1 / 25)) {
      mat.uniforms.sm.value.multiplyMatrices(light.projectionMatrix, light.matrixWorldInverse)
      renderer.setRenderTarget(shadow)
      renderer.setClearColor(0xffffff)
      scene.overrideMaterial = depth
      renderer.render(scene, light)
      scene.overrideMaterial = null
      renderer.setRenderTarget(null)
      last = t
    }
    renderer.render(scene, camera)
  }
  return { renderer, scene, camera, surface, draw, economy, follow }
}
const shadowTexture = (() => {
  const n = 64,
    buffer = new Uint8Array(n * n * 4)
  for (let i = 0; i < n * n; i++) {
    let d = (((i % n) - 31.5) ** 2 + (Math.floor(i / n) - 31.5) ** 2) / 1024
    buffer[4 * i + 3] = Math.round(255 * clamp(1 - d) ** 2)
    buffer[4 * i] = 77
    buffer[4 * i + 1] = 23
    buffer[4 * i + 2] = 43
  }
  const tex = new T.DataTexture(buffer, n, n)
  tex.needsUpdate = true
  tex.magFilter = T.LinearFilter
  return tex
})()
export function contact(p, x, y, z, a, b, opacity = 0.34) {
  const m = new T.Mesh(
    new T.PlaneGeometry(a * 2, b * 2),
    new T.MeshBasicMaterial({ map: shadowTexture, transparent: true, opacity, depthWrite: false }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.set(x, y + 0.009, z)
  p.add(m)
  m.layers.set(1)
  return m
}
