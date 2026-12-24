import asyncio,json,sys
from playwright.async_api import async_playwright
SIM="""(o)=>{let I=__I;const S=__S,W=__W8(),dt=1/60;const by={},ev={};let seed=o.seed*7919+13;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const E=(n,e)=>{ev[n]=(ev[n]||0)+1;if(n==='bump'){const k=(e.kind||'?')+':'+(e.mode||'');(by[I.tents]??={})[k]=(by[I.tents][k]||0)+1}};
 I.started=true;I.immune=0;const at=[];let last=0,hits=0,lost=[0,0,0,0,0,0],mem={},food=0;
 if(o.boss){I.tents=3;I.x=0;I.z=-76}
 let n=0;for(;n<60*o.T;n++){
  if(I.tents>=5)break;
  if(o.god&&I.life<3)I.life=3; if(I.ended){I.ended=false;I.life=3}
  if(I.tents!==last){at.push(+(n*dt).toFixed(0));last=I.tents}
  const L0=I.life,b=I.boss,e=I.pursuers[4],near=W.around(I);let a,go=1;
  if(I.tents<4){const p=W.goalPoint(I.tents),d=Math.hypot(p.x-I.x,p.z-I.z);const need=I.tents<3&&(I.kills-(I.stageK||0))<[4,5,5][I.tents];
    if(need&&d<8){const q=n*dt*.6;a=Math.atan2(p.x+Math.sin(q)*6.5-I.x,p.z+2+Math.cos(q)*5-I.z)}else a=Math.atan2(p.x-I.x,p.z-I.z)}
  else{const dx=I.x-e.x,dz=I.z-e.z,d=Math.hypot(dx,dz),q=Math.atan2(dx,dz);
    a=q+Math.PI/2*(d<4.5?.45:d>8?1.5:1)*o.side;
    const cx=I.x,cz=I.z+87;if(Math.hypot(cx,cz)>10.8){a=Math.atan2(-cx,-cz)+.9*o.side}
    if(I.water<3||mem.fill){const w=[[-10.4,-86.8],[10.4,-86.8]].sort((u,v)=>Math.hypot(u[0]-I.x,u[1]-I.z)-Math.hypot(v[0]-I.x,v[1]-I.z))[0];mem.fill=I.water<13;if(Math.hypot(w[0]-I.x,w[1]-I.z)>2.2)a=Math.atan2(w[0]-I.x,w[1]-I.z);else go=0}}
  let foe=null,fd=99;for(const c of I.pursuers)if(c.live){const q=Math.hypot(c.x-I.x,c.z-I.z);if(!c.boss&&q<fd||c.boss&&fd>9){if(!c.boss)fd=q;else fd=Math.min(fd,q);foe=c}
    if(!c.boss&&!c.daze&&!c.stun&&c.kind!=='eagle'&&q<o.fear){const aw=Math.atan2(I.x-c.x,I.z-c.z),df=Math.atan2(Math.sin(a-aw),Math.cos(a-aw));a=aw+Math.max(-1,Math.min(1,df));go=1}
    const key=c.idx+(c.mode||'')+(c.em||'');mem[key]=(c.mode==='mark'||c.mode==='charge'||c.em==='aim'||c.em==='dive')?(mem[key]||0)+dt:0;
    if((c.mode==='mark'||c.mode==='charge')&&mem[key]>(c.mode==='charge'?0:o.react)){const x=I.x-c.x,z=I.z-c.z,s=x*Math.cos(c.aim)-z*Math.sin(c.aim),f=x*Math.sin(c.aim)+z*Math.cos(c.aim);if(f>0&&f<18&&Math.abs(s)<(c.boss?3.4:2.6)){a=c.aim+(s>=0?1:-1)*Math.PI/2;go=1}}
    if((c.em==='aim'||c.em==='dive')&&mem[key]>o.react&&Math.hypot(I.x-c.tx,I.z-c.tz)<2.4){a=Math.atan2(I.x-c.tx,I.z-c.tz)+.3;go=1}}
  if(b&&I.tents===4){for(const q of b.bolts)if(q.t>0&&q.t<1.05-o.react&&Math.hypot(I.x-q.x,I.z-q.z)<2.2){a=Math.atan2(I.x-q.x,I.z-q.z);go=1}
    for(const q of b.waves){const r=Math.hypot(I.x-q.x,I.z-q.z),eta=(r-q.r)/q.v;if(!q.hit&&eta>0&&eta<o.jump&&!q['s'+1]){q.s1=true;if(rnd()<o.skill)S.jE(I)}}}
  let best=a,bs=-9;for(const off of [0,.45,-.45,.9,-.9,1.4,-1.4,2,-2]){const q=a+off;let free=5;for(const k of near){if(k.open)continue;const x=k.x-I.x,z=k.z-I.z,f=x*Math.sin(q)+z*Math.cos(q),s=Math.abs(x*Math.cos(q)-z*Math.sin(q));if(f>0&&s<k.r+.55)free=Math.min(free,f-k.r)}const sc=Math.min(free,4)-Math.abs(off)*1.1;if(sc>bs){bs=sc;best=q}}
  if(foe&&fd<(foe.boss?11:6)&&I.spit<=0&&I.water>=1&&rnd()<o.fire){const g=Math.atan2(foe.x+foe.vx*.2-I.x,foe.z+foe.vz*.2-I.z)+(rnd()-.5)*o.miss;S.mE(I,{x:I.x+Math.sin(g)*1.2,y:1.5,z:I.z+Math.cos(g)*1.2},g)}
  S.qE(I,go?{x:Math.sin(best),z:Math.cos(best)}:{x:0,z:0},dt,near,E);if(I.life<L0){hits++;lost[I.tents]++}
  S.Z();
 }
 return {sure:+(n*dt).toFixed(0),at,lost,by,hp:I.boss?.hp,ev:Object.fromEntries(Object.entries(ev).filter(([k])=>/boss|bolt/.test(k)&&k!=='bossHit'))}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        g=await (await b.new_context(viewport={"width":200,"height":400})).new_page(); errs=[]
        g.on("pageerror",lambda e:errs.append(str(e)))
        await g.goto("http://127.0.0.1:8932/test/index.html"); await g.wait_for_timeout(5000)
        await g.evaluate("document.getElementById('chapters').click()"); await g.wait_for_timeout(400); await g.evaluate("document.getElementById('chooseSon').click()"); await g.wait_for_timeout(400); await g.evaluate("document.getElementById('startSon').click()"); await g.wait_for_timeout(1500)
        for name,o in [("acemi",dict(react=.7,skill=.45,fire=.03,miss=.5,fear=3)),("orta",dict(react=.45,skill=.75,fire=.06,miss=.3,fear=3.6)),("iyi",dict(react=.25,skill=.97,fire=.25,miss=.12,fear=4))]:
            for boss in (False,True):
              for seed in (1,2,3):
                if not boss and seed==3: continue
                await g.evaluate("__gA(false,8)"); await g.wait_for_timeout(300); await g.evaluate("__gA(true,8)"); await g.wait_for_timeout(300)
                r=await g.evaluate(SIM,dict(T=400,jump=.32,side=1 if seed%2 else -1,seed=seed,boss=boss,god=True,**o)); print(name,"BOSS" if boss else "TAM",json.dumps(r))
        print("errors",errs[:5]); await b.close()
asyncio.run(main())
