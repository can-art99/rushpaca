import asyncio,json
from playwright.async_api import async_playwright
O="/home/claude/son/s_"; M="rushpaca.kilim.desert.1"; T="rushpaca.karaTest.desert.1"
AUD="""async()=>{const r={};
 const run=async(sec,fn)=>{const c=new OfflineAudioContext(1,44100*sec,44100),k=__core(c,c.destination);await new Promise(q=>setTimeout(q,1200));fn(k);const b=(await c.startRendering()).getChannelData(0);let e=0,p=0;for(let i=0;i<b.length;i++){e+=b[i]*b[i];p=Math.max(p,Math.abs(b[i]))}return [+(10*Math.log10(e/b.length)).toFixed(1),+(20*Math.log10(p)).toFixed(1)]};
 for(const n of [3,7,8,9,10])r['tema'+n]=await run(20,k=>{k.level(.5,0);k.theme(n,0);k.intensity(.5,0);k.schedule(19)});
 for(const q of ['roar','rear','charge','throw','slam','crash','bolt','down','home'])r[q]=await run(3,k=>{k.level(.5,0);k.boss(q,0)});
 r.sting=await run(7,k=>{k.level(.5,0);k.sting(7,.05)});return r}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        c=await b.new_context(viewport={"width":430,"height":932}); errs=[]
        base=dict(total=120,introSeen=True,chapter=2,cleared=True,summit=True,plateau=True,salt=True,cap=True,kilim=63)
        await c.add_init_script("if(!sessionStorage.s){sessionStorage.s=1;localStorage.setItem('%s',JSON.stringify(%s))}"%(M,json.dumps(base)))
        g=await c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.on("console",lambda m:m.type=="error" and "404" not in m.text and "ERR_" not in m.text and errs.append(m.text[:300]))
        await g.goto("http://127.0.0.1:8932/test/index.html"); await g.wait_for_timeout(5500); m0=await g.evaluate("k=>localStorage[k]",M)
        async def ev(x,w=900): await g.evaluate("()=>{const I=__I;I.started=true;I.immune=99;%s}"%x); await g.wait_for_timeout(w)
        shot=lambda n:g.screenshot(path=O+n+".png")
        await g.click("#play"); await g.wait_for_timeout(1500); print("oyna",await g.evaluate("__I.chapter"))
        await ev("I.kills=I.goalK+20;I.t=I.goalT+121;I.x=7;I.z=-14.9"); await ev("I.x=-7;I.z=-29.9"); await ev("I.x=6;I.z=-83.9"); await ev("I.x=I.exit.x;I.z=I.exit.z",2500)
        print(await g.inner_text("#goPlateau"),"|",(await g.inner_text("#lastWords")).split("\n")[-1]); await g.click("#goPlateau"); await g.wait_for_timeout(5600); await shot("20"); await g.wait_for_timeout(4500)
        print("bolum",await g.evaluate("[__I.chapter,__I.trial]"))
        for (x,z) in [(-7,-13.9),(7,-34.9),(-7,-54.9)]: await ev(f"I.kills=I.stageK+9;I.x={x};I.z={z}")
        await ev("I.x=0;I.z=-79",4200); print("boss",await g.evaluate("[__I.tents,__I.boss.hp,document.getElementById('bossBar').hidden]")); await shot("21")
        await g.evaluate("()=>{const I=__I;I.immune=0;I.life=1;I.shield=0;const e=I.pursuers[4];I.x=0;I.z=-86;e.x=0;e.z=-87.2;e.mode='walk';e.cd=2}"); await g.wait_for_timeout(3000)
        print("yakalandi",await g.is_visible("#again")); await g.click("#again"); await g.wait_for_timeout(1800); print("devam",await g.evaluate("[__I.chapter,__I.tents,Math.round(__I.z),__I.life,__I.toast]")); await shot("22")
        await ev("I.x=0;I.z=-79",4000)
        E="const e=I.pursuers[4];"
        await ev(E+"I.x=2.4;I.z=-83;I.boss.waves=[];e.x=0;e.z=-90;e.mode='rear';e.cd=.8",560); await shot("23"); await g.wait_for_timeout(500); await shot("24")
        await ev(E+"I.boss.waves=[];I.x=-3;I.z=-82;e.x=3.6;e.z=-90;e.mode='mark';e.cd=.8;e.range=14",450); await shot("25")
        await ev(E+"I.boss.waves=[];I.x=-2;I.z=-86;e.x=-4;e.z=-90;e.mode='dazed';e.daze=3",500); await shot("26")
        await ev("I.boss.hp=41;"+E+"e.daze=0;e.mode='walk';const P={x:e.x,y:1,z:e.z,touched:new Set};__boss(I,e,P);__boss(I,e,{x:e.x,y:1,z:e.z,touched:new Set})",4500); print("asama",await g.evaluate("[__I.boss.phase,__I.pursuers.map(e=>e.live?e.kind:0)]")); await shot("27")
        await ev(E+"e.daze=0;I.boss.hp=20;I.boss.phase=2;e.mode='bolt';e.cd=0;I.boss.volley=0",1500); await shot("28")
        await ev(E+"I.boss.hp=1;e.mode='walk';__boss(I,e,{x:e.x,y:1,z:e.z,touched:new Set})",4600); await ev("I.x=0;I.z=-91.5",900); await shot("29"); await ev("I.x=0;I.z=-96",1300); await shot("30"); await g.wait_for_timeout(3600); await shot("31")
        print("kayit",await g.evaluate("k=>{const o=JSON.parse(localStorage[k]);return [o.kara,o.loom,o.kilim]}",T),"ana ayni",m0==await g.evaluate("k=>localStorage[k]",M),await g.is_visible("#goPlateau"),(await g.inner_text("#lastWords")).replace("\n"," / "))
        await g.click("#finalHome"); await g.wait_for_timeout(1500); print(await g.evaluate("['albumTotal','skillDetail','play','sonState'].map(i=>document.getElementById(i).textContent.trim())")); await shot("32")
        for ch in (1,2,3,4,5,6,7,8,1):
            await g.evaluate(f"__gA(true,{ch})"); await g.wait_for_timeout(600); await ev("for(const j of [0,4]){const e=I.pursuers[j];if(I.chapter===8&&j===4)continue;e.live=true;e.appear=1;e.x=I.x+3-j*1.4;e.z=I.z+4}",1500)
            q=await g.evaluate("(async()=>{const i=__r.info;i.autoReset=false;await new Promise(r=>requestAnimationFrame(r));i.reset();for(let n=0;n<8;n++)await new Promise(r=>requestAnimationFrame(r));const o=[Math.round(i.render.calls/8),Math.round(i.render.triangles/8000)];i.autoReset=true;return o})()"); print(ch,await g.evaluate("__I.chapter"),q,end=" | ")
            if ch==5: await shot("33")
        print(); print(json.dumps(await g.evaluate(AUD)))
        print("errors",errs[:6]); await b.close()
asyncio.run(main())
