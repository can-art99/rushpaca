import asyncio,lib
from lib import *
from kare import S
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=A)
        g=await page(b)
        for _ in range(2): await g.evaluate("document.getElementById('cameraMode').click()")
        for n,js,w in [('e20',S['e2'][1],600),('e21',S['e2'][1].replace('I.x=2;I.z=-28','I.x=3.5;I.z=-33'),500)]:
            await start(g,6); await do(g,js); await g.keyboard.down("ArrowUp"); await g.wait_for_timeout(w); await g.evaluate("()=>{__I.notice=0}"); await shot(g,f"kare/{n}.png"); await g.keyboard.up("ArrowUp")
        await g.context.close()
        lib.SAVE.clear(); lib.SAVE.update(total=128,introSeen=True,chapter=2,cleared=True,summit=True,plateau=True,salt=True,kilim=31)
        for n,w,h in (('h20',440,956),('w1',1280,549),('w2',1280,853)):
            c=await b.new_context(viewport={"width":w,"height":h},device_scale_factor=3); g=await c.new_page()
            await c.add_init_script("localStorage.setItem('rushpaca.kilim.desert.1',%s);globalThis.__Q=1"%json.dumps(json.dumps(lib.SAVE)))
            await g.goto("http://127.0.0.1:8934/index.html"); await g.wait_for_timeout(6000)
            if n[0]=='w': await g.add_style_tag(content="body>*:not(:has(canvas)):not(canvas),#hud,.layer{visibility:hidden!important}")
            await g.evaluate("()=>{__Q=3;window.dispatchEvent(new Event('resize'))}"); await g.wait_for_timeout(3500); await g.screenshot(path=f"kare/{n}.png",timeout=90000)
            if n=='h20':
                await g.evaluate("()=>{__Q=1;window.dispatchEvent(new Event('resize'));[...document.querySelectorAll('button')].find(b=>/HATIRALAR|Hatıralar/.test(b.textContent)).click()}"); await g.wait_for_timeout(3500); await g.screenshot(path="kare/h21.png")
            await c.close()
        await b.close()
asyncio.run(main())
