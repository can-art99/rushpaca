// Tarayicisiz deneme: sayfayi jsdom + headless WebGL2 ile calistirir, kareleri PNG olarak yazar.
const fs=require('fs'),M=(process.env.MODS||'/tmp/aile-mods')+'/node_modules/';
const {JSDOM,VirtualConsole}=require(M+'jsdom'),{PNG}=require(M+'pngjs');
module.exports=async function(file,{w=390,h=844,dpr=1,url='https://x.test/rushpaca/test/kara-orman/index.html',store={}}={}){
  const gl=await import(M+'gl/index.js').catch(()=>null)||require(M+'gl'),createGL=gl.default||gl;
  let html=fs.readFileSync(file,'utf8');
  const m=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];const code=m.map(x=>x[1]);
  html=html.replace(/<script>[\s\S]*?<\/script>/g,'').replace(/url\(data:[^)]*\)/g,'url()');
  const vc=new VirtualConsole(),errs=[];vc.on('error',(...a)=>errs.push(a.map(e=>e&&e.stack||e).join(' ')));vc.on('jsdomError',e=>{if(!/Not implemented|parse CSS/.test(e.message))errs.push(e.stack)});
  const dom=new JSDOM(html,{url,runScripts:'outside-only',virtualConsole:vc,pretendToBeVisual:true}),W=dom.window;
  for(const k in store)W.localStorage.setItem(k,store[k]);
  Object.defineProperty(W.document,'hidden',{get:()=>false,configurable:true});
  W.__draw=0;let raf=[],now=1000,timers=[],id=1,seed=7;
  W.requestAnimationFrame=f=>{raf.push(f);return raf.length};W.cancelAnimationFrame=()=>{};
  W.setTimeout=(f,d=0,...a)=>{timers.push({id:++id,at:now+d,f:()=>f(...a)});return id};W.clearTimeout=i=>{timers=timers.filter(t=>t.id!==i)};
  W.setInterval=()=>0;W.performance.now=()=>now;W.Date.now=()=>1.79e12+now;
  W.Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647;
  W.devicePixelRatio=dpr;W.ResizeObserver=class{constructor(f){this.f=f}observe(){}disconnect(){}};W.matchMedia=()=>({matches:false,addEventListener(){}});
  Object.defineProperty(W.HTMLElement.prototype,'clientWidth',{get(){return w}});Object.defineProperty(W.HTMLElement.prototype,'clientHeight',{get(){return h}});
  W.HTMLElement.prototype.getBoundingClientRect=()=>({left:0,top:0,width:w,height:h,right:w,bottom:h});
  W.HTMLElement.prototype.setPointerCapture=()=>{};
  const c2=()=>new Proxy(function(){},{get:(t,k)=>k==='canvas'?{width:1,height:1}:k==='getImageData'?(x,y,a,b)=>({data:new Uint8ClampedArray(4*a*b),width:a,height:b}):k==='measureText'?()=>({width:10}):k===Symbol.toPrimitive?()=>0:k in t?t[k]:c2(),set:()=>true,apply:()=>c2()});
  let ctx=null,cw=0,ch=0;const px=()=>[Math.floor(w*Math.min(dpr,2)),Math.floor(h*Math.min(dpr,2))];
  W.HTMLCanvasElement.prototype.getContext=function(t,a){if(t==='2d')return c2();if(t==='webgl2'){if(!ctx){ctx=createGL(1400,2400,{antialias:true,alpha:false,preserveDrawingBuffer:true,depth:true},{contextType:'webgl2'});ctx.canvas||0}return ctx}return null};
  W.Path2D=class{constructor(){return c2()}};W.HTMLElement.prototype.animate=()=>({cancel(){},finished:Promise.resolve()});
  const g=W.document.getElementById('world');
  for(const c of code)W.eval(c.replace('let I = NI(cA.total, !1),','let I = globalThis.__I = NI(cA.total, !1),').replace(/I = NI\(cA\.total, !1\), I\.suit/,'I = globalThis.__I = NI(cA.total, !1), I.suit').replace('function dg(X) {','globalThis.__h=()=>[h,_,l];globalThis.__cA=cA;globalThis.__A=A;function dg(X) {').replace('L.draw(m, UA), UA = !1','(globalThis.__draw!==0&&L.draw(m,true)),UA=!1'));
  const api={W,errs,seed(n){seed=n},doc:W.document,get now(){return now},
    step(ms=16.7,n=1){for(let i=0;i<n;i++){now+=ms;const due=timers.filter(t=>t.at<=now);timers=timers.filter(t=>t.at>now);due.forEach(t=>t.f());const r=raf;raf=[];r.forEach(f=>f(now))}},
    run(s,ms=16.7){api.step(ms,Math.round(s*1000/ms))},
    click(i){W.document.getElementById(i).click()},
    shot(p){W.__draw=1;api.step(1000/60);W.__draw=0;const a=g.width,b=g.height,d=new Uint8Array(a*b*4);ctx.bindFramebuffer(ctx.FRAMEBUFFER,null);ctx.finish();ctx.readPixels(0,0,a,b,ctx.RGBA,ctx.UNSIGNED_BYTE,d);const o=new PNG({width:a,height:b});for(let y=0;y<b;y++)Buffer.from(d.buffer,(b-1-y)*a*4,a*4).copy(o.data,y*a*4);for(let i=3;i<o.data.length;i+=4)o.data[i]=255;fs.writeFileSync(p,PNG.sync.write(o));return [a,b]},
    text(i){return W.document.getElementById(i).textContent},hidden(i){return W.document.getElementById(i).hidden}};
  return api;
};
