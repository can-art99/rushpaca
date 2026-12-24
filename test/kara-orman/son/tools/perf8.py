import asyncio
from playwright.async_api import async_playwright
Q="(async()=>{const i=__r.info;i.autoReset=false;await new Promise(r=>requestAnimationFrame(r));i.reset();for(let n=0;n<8;n++)await new Promise(r=>requestAnimationFrame(r));const o=[Math.round(i.render.calls/8),Math.round(i.render.triangles/8000)];i.autoReset=true;return o})()"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        g=await (await b.new_context(viewport={"width":430,"height":932})).new_page(); errs=[]; g.on("pageerror",lambda e:errs.append(str(e)))
        await g.goto("http://127.0.0.1:8932/test/index.html"); await g.wait_for_timeout(5000)
        await g.click("#chapters"); await g.wait_for_timeout(400); await g.evaluate("document.getElementById('chooseSon').click();document.getElementById('startSon').click()")
        await g.wait_for_function("globalThis.__I&&__I.chapter===8",timeout=60000)
        await g.evaluate("()=>{const I=__I;I.started=true;I.immune=99;I.tents=3;I.x=0;I.z=-82}"); await g.wait_for_timeout(5500); print("boss",await g.evaluate(Q))
        # ayni olcum, orangutansiz
        await g.evaluate("()=>{const I=__I;I.immune=99;I.boss.hp=1;const e=I.pursuers[4];e.mode='walk';__boss(I,e,{x:e.x,y:1,z:e.z,touched:new Set})}"); await g.wait_for_timeout(5500); await g.evaluate("()=>{__I.x=0;__I.z=-96.2}"); await g.wait_for_timeout(1700); await g.screenshot(path="/home/claude/son/s_50.png"); print("son",await g.evaluate(Q),errs)
        await b.close()
asyncio.run(main())
