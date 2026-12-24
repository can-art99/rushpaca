import asyncio,json,os,sys
from playwright.async_api import async_playwright
O="/home/claude/son/s_"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        errs=[]
        async def new(w,h,path,save=None):
            c=await b.new_context(viewport={"width":w,"height":h})
            if save: await c.add_init_script("localStorage.getItem('rushpaca.kilim.desert.1')||localStorage.setItem('rushpaca.kilim.desert.1',%s)"%json.dumps(json.dumps(save)))
            g=await c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); await g.goto("http://127.0.0.1:8932/"+path); await g.wait_for_timeout(5000); return g
        g=await new(375,667,"test/index.html")
        await g.click("#chapters"); await g.wait_for_timeout(500); await g.screenshot(path=O+"40.png")
        await g.evaluate("document.getElementById('chooseSon').click()"); await g.wait_for_timeout(500); await g.screenshot(path=O+"41.png")
        print("sigma",await g.evaluate("[...document.querySelectorAll('section,.sheet')].filter(e=>e.offsetParent&&e.scrollHeight>e.clientHeight+2).map(e=>[e.id,e.clientHeight,e.scrollHeight,getComputedStyle(e).overflowY])"))
        await g.evaluate("document.getElementById('startSon').click()"); await g.wait_for_function("globalThis.__I&&__I.chapter===8",timeout=60000)
        await g.evaluate("()=>{const I=__I;I.started=true;I.immune=99;I.tents=3;I.x=0;I.z=-79}"); await g.wait_for_timeout(3500); await g.screenshot(path=O+"42.png")
        print("muzik",await g.evaluate("""async()=>{const c=new OfflineAudioContext(1,44100*20,44100),k=__core(c,c.destination);await new Promise(q=>setTimeout(q,1500));k.level(.5,0);k.theme(9,0);k.intensity(.5,0);k.schedule(19);const b=(await c.startRendering()).getChannelData(0);let e=0;for(const v of b)e+=v*v;return 10*Math.log10(e/b.length)}"""))
        L="""()=>[...document.querySelectorAll('#selectChapter .setting')].map(e=>e.classList.contains('locked')?'K':e.querySelector('b')?.textContent)"""
        base=dict(total=120,introSeen=True,chapter=2)
        S=[("yeni",dict(introSeen=True)),("6 bitti",dict(base,cleared=True,summit=True,plateau=True,salt=True,cap=True,kilim=63)),("7 bitti",dict(base,cleared=True,summit=True,plateau=True,salt=True,cap=True,kara=True,kilim=127)),("8 bitti",dict(base,cleared=True,summit=True,plateau=True,salt=True,cap=True,kara=True,loom=True,kilim=255))]
        if os.path.exists("/tmp/karadbg/index.html"):
          for n,s in S:
            g=await new(390,844,"index.html",s); await g.click("#chapters"); await g.wait_for_timeout(500); print(n,await g.evaluate(L),await g.evaluate("document.getElementById('play').textContent.trim()"))
        print("errors",errs[:5]); await b.close()
asyncio.run(main())
