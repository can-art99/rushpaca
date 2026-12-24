import asyncio,json,base64
from playwright.async_api import async_playwright
O="/home/claude/kara/f_"; M="rushpaca.kilim.desert.1"; T="rushpaca.karaTest.desert.1"
AUD="""async()=>{const r={};
 const run=async(sec,fn)=>{const c=new OfflineAudioContext(1,44100*sec,44100),k=__core(c,c.destination);await new Promise(q=>setTimeout(q,1500));fn(k);const b=(await c.startRendering()).getChannelData(0);let e=0,p=0,m=0,cur=0;for(let i=0;i<b.length;i++){e+=b[i]*b[i];p=Math.max(p,Math.abs(b[i]));cur+=b[i]*b[i];if(i%4410===4409){m=Math.max(m,cur/4410);cur=0}}return [(10*Math.log10(e/b.length)).toFixed(1),(20*Math.log10(p)).toFixed(1),(10*Math.log10(m)).toFixed(1)]};
 for(const n of [2,5,6,7])r['tema'+n]=await run(28,k=>{k.level(.5,0);k.theme(n,0);k.intensity(.5,0);k.schedule(27)});
 for(const q of ['grunt','charge','squeal'])r[q]=await run(2,k=>{k.boar(q,0,.5)});
 r.jackal=await run(2,k=>k.yip(0,.34));r.yagmur=await run(6,k=>k.forest(.35,0,0));r.selale=await run(6,k=>k.forest(0,.5,0));r.sting=await run(7,k=>{k.level(.5,0);k.sting(6,.05)});return r}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        errs=[]
        async def page(store,w=430,h=932):
            c=await b.new_context(viewport={"width":w,"height":h})
            await c.add_init_script("if(!sessionStorage.s){sessionStorage.s=1;const o=%s;for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]))}"%json.dumps(store))
            g=await c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.on("console",lambda m:m.type=="error" and "404" not in m.text and "ERR_" not in m.text and errs.append(m.text[:300]))
            await g.goto("http://127.0.0.1:8932/test/index.html"); await g.wait_for_timeout(5500); return g
        base=dict(total=120,introSeen=True,chapter=2,cleared=True,summit=True,plateau=True,salt=True,kilim=31)
        g=await page({M:base}); m0=await g.evaluate("k=>localStorage[k]",M)
        async def ev(x,w=900): await g.evaluate("()=>{const I=__I;I.started=true;I.immune=99;%s}"%x); await g.wait_for_timeout(w)
        await g.click("#play"); await g.wait_for_timeout(2000); print("oyna",await g.evaluate("__I.chapter"))
        await ev("I.kills=I.goalK+20;I.t=I.goalT+121")
        for q in ([6,-20.9],[-6,-49.9],[5,-80.9]): await ev(f"I.x={q[0]};I.z={q[1]}")
        await ev("I.x=I.exit.x;I.z=I.exit.z",2500); print("6 bitti",await g.inner_text("#goPlateau"),await g.inner_text("#lastWords"))
        await g.click("#goPlateau"); await g.wait_for_timeout(4200); await g.screenshot(path=O+"gecis.png"); await g.wait_for_timeout(5500)
        print("bolum",await g.evaluate("[__I.chapter,__I.trial]"))
        await ev("I.x=7;I.z=-14.9"); print(await g.evaluate("__I.toast")); await ev("I.x=-7;I.z=-29.9"); print(await g.evaluate("__I.toast"))
        await ev("I.x=6;I.z=-83.9"); print(await g.evaluate("[__I.tents,__I.toast]"),await g.inner_text("#zone"))
        await ev("I.kills=I.goalK+12;I.t=I.goalT+121"); print(await g.evaluate("[__I.tents,__I.toast]"),await g.inner_text("#zone"))
        await ev("I.x=I.exit.x;I.z=I.exit.z+4;I.rainLeft=0;I.rain=0",1300); await g.screenshot(path=O+"kapi.png")
        await ev("I.x=I.exit.x;I.z=I.exit.z",3000); await g.screenshot(path=O+"son.png")
        print("kayit", await g.evaluate("k=>{const o=JSON.parse(localStorage[k]);return [o.cap,o.kara,o.kilim]}",T),"ana kayit ayni:",m0==await g.evaluate("k=>localStorage[k]",M))
        await g.click("#finalHome"); await g.wait_for_timeout(700); print(await g.evaluate("['albumTotal','skillDetail','play','karaState'].map(i=>document.getElementById(i).textContent.trim())"))
        await g.evaluate("__gA(true,7)"); await g.wait_for_timeout(800)
        # yakin plan: oklar + hucum
        await ev("I.x=-1.5;I.z=-54;I.rainNext=1e9;I.pursuers.forEach(e=>{e.live=false;e.again=1e9});Object.assign(I.pursuers[0],{live:true,wolf:true,mode:'mark',cd:.95,appear:2,x:-4.5,z:-60.5,vx:0,vz:0,stun:0,daze:0,blind:0,flee:0,rest:0,pounce:6,angle:.4,aim:.4,range:11})",420); await g.screenshot(path=O+"ok.png")
        await ev("Object.assign(I.pursuers[0],{mode:'stalk',daze:2.4,x:-3.2,z:-57,vx:0,vz:0})",500); await g.screenshot(path=O+"mavi.png")
        await ev("I.x=-15;I.z=-38.6;I.rainNext=0",3500); await g.screenshot(path=O+"selale.png")
        for ch in (1,2,3,4,5,6,7,1):
            await g.evaluate(f"__gA(true,{ch})"); await g.wait_for_timeout(600); await ev("const e=I.pursuers[0];e.live=true;e.appear=1;e.x=I.x+3;e.z=I.z+4",1500); print(ch,await g.evaluate("__I.chapter"),end=" ")
            if ch==6: await g.screenshot(path=O+"vasak.png")
        print(); print(json.dumps(await g.evaluate(AUD)))
        g2=await page({},375,667); await g2.click("#chapters"); await g2.wait_for_timeout(400); await g2.screenshot(path=O+"k1.png"); await g2.click("#chooseKara"); await g2.wait_for_timeout(900); await g2.screenshot(path=O+"k2.png")
        print("errors",errs[:6]); await b.close()
asyncio.run(main())
