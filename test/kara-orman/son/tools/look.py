import asyncio
from playwright.async_api import async_playwright
O="/home/claude/son/s_"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        g=await (await b.new_context(viewport={"width":430,"height":932})).new_page(); errs=[]
        g.on("pageerror",lambda e:errs.append(str(e)+(e.stack or '')[:300])); g.on("console",lambda m:m.type=="error" and "404" not in m.text and "ERR_" not in m.text and errs.append(m.text[:400]))
        await g.goto("http://127.0.0.1:8932/test/index.html"); await g.wait_for_timeout(5000)
        await g.click("#chapters"); await g.wait_for_timeout(400); await g.screenshot(path=O+"0.png")
        await g.click("#chooseSon"); await g.wait_for_timeout(900); await g.screenshot(path=O+"1.png")
        await g.click("#startSon"); await g.wait_for_timeout(3000); await g.screenshot(path=O+"2.png")
        async def at(n,js,w=900):
            await g.evaluate("()=>{const I=__I;I.started=true;I.immune=99;I.life=3;%s}"%js); await g.wait_for_timeout(w)
            if n: await g.screenshot(path=O+n+".png")
        await at("3","I.x=-7;I.z=-11"); await at("4","I.x=6;I.z=-33"); await at("5","I.x=-6;I.z=-52.5")
        for k,(x,z) in enumerate([(-7,-13.9),(7,-34.9),(-7,-54.9)]): await at("","I.kills=I.stageK+9;I.x=%f;I.z=%f"%(x,z)); print(await g.evaluate("[__I.tents,__I.toast,document.getElementById('zone').textContent]"))
        await at("6","I.x=0;I.z=-73",1200); await at("7","I.x=0;I.z=-82",1700)
        await g.wait_for_timeout(1500)
        E="const e=I.pursuers[4];"
        await at("8",E+"I.x=1;I.z=-84;e.x=0;e.z=-91;e.mode='rear';e.cd=.75",420); await at("9","",620)
        await at("10",E+"I.x=-3;I.z=-82;I.boss.waves=[];e.x=4;e.z=-90;e.mode='mark';e.cd=.8;e.range=14",420)
        await at("11",E+"I.x=-2;I.z=-86;e.x=-4;e.z=-90;e.mode='dazed';e.daze=3",500)
        await at("12",E+"e.daze=0;e.mode='bolt';e.cd=0;I.boss.phase=2;I.boss.volley=0;I.boss.hp=9",1500)
        await at("13",E+"I.boss.hp=1;I.immune=9;const P={x:e.x,y:1,z:e.z,touched:new Set};globalThis.__boss(I,e,P)",1700); await at("14","I.x=0;I.z=-90",2400); print(await g.evaluate("[__I.tents,__I.calm,document.getElementById('zone').textContent]"))
        await at("15","I.x=0;I.z=-96",1500); await g.wait_for_timeout(3500); await g.screenshot(path=O+"16.png")
        print("errors",errs[:6]); await b.close()
asyncio.run(main())
