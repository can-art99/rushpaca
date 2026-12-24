import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        g=await (await b.new_context(viewport={"width":375,"height":667})).new_page(); errs=[]
        g.on("pageerror",lambda e:errs.append(str(e)))
        await g.goto("http://127.0.0.1:8932/test/index.html"); await g.wait_for_timeout(5000)
        await g.click("#chapters"); await g.wait_for_timeout(300); await g.click("#chooseKara"); await g.wait_for_timeout(700)
        print("kaydirma",await g.evaluate("(()=>{const s=document.getElementById('karaIntro');s.scrollTop=9999;const p=s.closest('#veil');return [s.scrollHeight,s.clientHeight,getComputedStyle(s).overflowY,s.scrollTop,document.getElementById('startKara').getBoundingClientRect().bottom]})()"))
        await g.click("#startKara"); await g.wait_for_timeout(1500)
        for ch in (2,5,6,7):
            await g.evaluate(f"__gA(true,{ch})"); await g.wait_for_timeout(2500)
            res=[]
            for z in (0,-30,-45,-70,-88):
                r=await g.evaluate("(async z=>{const I=__I;I.started=true;I.immune=99;I.x=0;I.z=z;await new Promise(r=>setTimeout(r,500));const i=__r.info;i.autoReset=false;let n=0;await new Promise(r=>requestAnimationFrame(r));i.reset();const t=performance.now();for(;n<8;n++)await new Promise(r=>requestAnimationFrame(r));const o=[Math.round(i.render.calls/8),Math.round(i.render.triangles/8000),Math.round((performance.now()-t)/8)];i.autoReset=true;return o})(%d)"%z); res.append(r)
            print(ch,"cizim/k-ucgen/ms",res)
        print(errs[:3]); await b.close()
asyncio.run(main())
