import asyncio,lib,sys
from lib import *
async def main():
    lib.SAVE.clear(); lib.SAVE.update(total=128,introSeen=True,chapter=2,cleared=True,kilim=3)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=A)
        for n,w,h in (('w1',1280,549),('w2',1280,853)):
            c=await b.new_context(viewport={"width":w,"height":h},device_scale_factor=3); g=await c.new_page()
            await c.add_init_script("localStorage.setItem('rushpaca.kilim.desert.1',%s);globalThis.__Q=1"%json.dumps(json.dumps(lib.SAVE)))
            await g.goto("http://127.0.0.1:8934/index.html"); await g.wait_for_timeout(5000)
            print(await g.evaluate("(()=>{let e=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width-a.width)[0],o=[];for(;e;e=e.parentElement){const s=getComputedStyle(e);o.push([e.tagName,e.id,e.clientWidth,e.clientHeight,s.maxWidth,s.aspectRatio]);if(e.clientWidth<%d)e.style.cssText+=';width:100vw!important;max-width:none!important;aspect-ratio:auto!important;left:0!important;transform:none!important';}return o})()"%w))
            await g.add_style_tag(content="body *{visibility:hidden}canvas{visibility:visible!important}")
            await g.evaluate("()=>{__Q=3;window.dispatchEvent(new Event('resize'))}"); await g.wait_for_timeout(4500); await g.screenshot(path=f"kare/{n}.png",timeout=90000); await c.close()
        await b.close()
asyncio.run(main())
