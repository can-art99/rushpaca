import asyncio,json
from playwright.async_api import async_playwright
JS="""(opt)=>{
 const out=[];
 for(let run=0;run<opt.runs;run++){
  __gA(true,opt.ch); 
  return null;
 }}"""
SIM="""(o)=>{const I=__I,S=__S,W=o.ch===7?S.W():o.ch===6?S.C():S.Sp();const ev={},E=(n,e)=>{ev[n]=(ev[n]||0)+1;if(n==='bump')by[e.mode||'?']=(by[e.mode||'?']||0)+1};const by={};
 I.started=true;I.immune=0;let stage=0,hits=0,life=I.life,maxStuck=0,stuck=0,wet=0,lastx=0,lastz=0,ang=0,still=0,react={};
 const dt=1/60,done=[];let tEnd=0,kills0=I.kills;
 for(let n=0;n<60*o.T;n++){
  I.life=9;if(I.ended)break;
  const p=W.goalPoint(Math.min(stage,2)),d=Math.hypot(p.x-I.x,p.z-I.z);
  let tx=p.x-I.x,tz=p.z-I.z;
  if(stage>=2&&d<9||stage>2){const a=n*dt*.5;tx=Math.sin(a)*9+ -1-I.x;tz=-78+Math.cos(a)*7-I.z}
  if(d<2.5&&stage<2){stage++;done.push(+(n*dt).toFixed(1))}
  let a=Math.atan2(tx,tz);
  let cd=99,cf=null;for(const e of I.pursuers)if(e.live&&!e.daze&&!e.stun){const q=Math.hypot(e.x-I.x,e.z-I.z);if(q<cd){cd=q;cf=e}}
  if(cf&&cd<o.fear){const aw=Math.atan2(I.x-cf.x,I.z-cf.z);let df=Math.atan2(Math.sin(a-aw),Math.cos(a-aw));a=aw+Math.max(-1,Math.min(1,df))}
  const near=W.around(I);
  // engelden kacma
  let best=a,bs=-9;for(const off of [0,.45,-.45,.9,-.9,1.4,-1.4,2,-2]){const b=a+off;let free=5;for(const k of near){if(k.open)continue;const x=k.x-I.x,z=k.z-I.z,f=x*Math.sin(b)+z*Math.cos(b),s=Math.abs(x*Math.cos(b)-z*Math.sin(b));if(f>0&&s<k.r+.55)free=Math.min(free,f-k.r)}const sc=Math.min(free,4)-Math.abs(off)*1.1;if(sc>bs){bs=sc;best=b}}
  a=best;
  let foe=null,fd=99;for(const e of I.pursuers)if(e.live){const q=Math.hypot(e.x-I.x,e.z-I.z);if(q<fd){fd=q;foe=e}
    if(o.dodge&&(e.mode==='mark'||e.mode==='charge')){const key=e.idx;react[key]=(react[key]||0)+dt;if(react[key]>o.react){const x=I.x-e.x,z=I.z-e.z,s=x*Math.cos(e.aim)-z*Math.sin(e.aim),f=x*Math.sin(e.aim)+z*Math.cos(e.aim);if(f>0&&f<16&&Math.abs(s)<2.6)a=e.aim+(s>=0?1:-1)*Math.PI/2}}else react[e.idx]=0}
  if(o.spit&&foe&&fd<5.5&&I.spit<=0&&I.water>=1){const g=Math.atan2(foe.x+foe.vx*.2-I.x,foe.z+foe.vz*.2-I.z);S.mE(I,{x:I.x+Math.sin(g)*1.2,y:1.5,z:I.z+Math.cos(g)*1.2},g)}
  const L0=I.life;S.qE(I,{x:Math.sin(a),z:Math.cos(a)},dt,near,E);if(I.life<L0)hits++;
  if(I.wade)wet+=dt;const mv=Math.hypot(I.x-lastx,I.z-lastz);lastx=I.x;lastz=I.z;still=mv<.02?still+dt:0;maxStuck=Math.max(maxStuck,still);
 }
 return {hits,by,kills:I.kills-kills0,stops:done,wet:+wet.toFixed(1),stuck:+maxStuck.toFixed(1),ev:Object.fromEntries(Object.entries(ev).filter(([k])=>/boar[MC]|out|rain|lynxLaunch/.test(k)))}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        g=await (await b.new_context(viewport={"width":200,"height":400})).new_page(); errs=[]
        g.on("pageerror",lambda e:errs.append(str(e)))
        await g.goto("http://127.0.0.1:8932/test/index.html"); await g.wait_for_timeout(5000)
        await g.click("#chapters"); await g.wait_for_timeout(400); await g.evaluate("document.getElementById('chooseKara').click()"); await g.wait_for_timeout(500); await g.evaluate("document.getElementById('startKara').click()"); await g.wait_for_timeout(1500)
        for name,o in [("6",dict(ch=6,dodge=False)),("7 bakmaz",dict(ch=7,dodge=False)),("7 bakmaz-korkusuz",dict(ch=7,dodge=False,fear=0)),("7 yavas .6",dict(ch=7,dodge=True,react=.6)),("7 iyi .3",dict(ch=7,dodge=True)),("7 tukurmez",dict(ch=7,dodge=True,spit=False))]:
            o={**dict(T=150,react=.3,fear=4,spit=True),**o}
            for r in range(2):
                await g.evaluate(f"__gA(true,{o['ch']})"); await g.wait_for_timeout(350)
                print(name,json.dumps(await g.evaluate(SIM,o)))
        print("errors",errs[:5]); await b.close()
asyncio.run(main())
