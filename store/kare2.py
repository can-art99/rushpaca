import asyncio
from lib import *
from kare import S,P
R={
 'a':(1,S['a2'][1],["ArrowDown"],260,"KeyB",[330]),
 'b':(3,S['b2'][1],["ArrowDown","ArrowRight"],250,"Space",[380,150]),
 'c':(4,"I.t=52;I.coins=17;I.meters=355;I.x=-3;I.z=-10;"+P([-2,-3],[3.4,-2.4],[4.2,2]),["ArrowUp"],500,None,[0,500,500,500]),
 'd':(5,"I.t=41;I.coins=12;I.meters=290;I.x=4;I.z=-35;"+P([-2.4,-3.2],[-.6,-4.6],[-3.6,-4.8],[-4.4,-2.6]),["ArrowDown"],450,None,[0,350]),
 'e':(6,"I.t=33;I.coins=9;I.meters=205;I.x=3;I.z=-6;"+P([-2.4,4],[1,4.8]),["ArrowUp"],400,None,[0,450,450]),
 'f':(7,"I.t=44;I.coins=13;I.meters=310;I.x=0;I.z=-29.5;"+P([-3,-7],[3.4,-8]),["ArrowDown"],300,None,[0,500,500,500]),
}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=A); g=await page(b)
        for _ in range(2): await g.evaluate("document.getElementById('cameraMode').click()")
        hide="()=>{__I.notice=0}"
        for n,(ch,js,keys,w,k,ws) in R.items():
            await start(g,ch); await do(g,js)
            for q in keys: await g.keyboard.down(q)
            await g.wait_for_timeout(w)
            if k: await g.keyboard.press(k)
            for i,x in enumerate(ws): await g.wait_for_timeout(x); await g.evaluate(hide); await shot(g,f"kare/{n}{i+10}.png")
            for q in keys: await g.keyboard.up(q)
        # boss
        await start(g,8); await do(g,"I.tents=3;I.x=0;I.z=-79;I.t=96;I.coins=31;I.kills=14"); await g.wait_for_timeout(5200)
        E="const e=I.pursuers[4];I.boss.waves=[];I.boss.bolts=[];I.notice=0;e.daze=0;"
        async def bs(n,js,w):
            await do(g,E+js); await g.wait_for_timeout(w); await g.evaluate(hide); await shot(g,f"kare/{n}.png")
        await bs('g10',"I.x=.6;I.z=-84;I.angle=0;e.x=0;e.z=-90;e.mode='rear';e.cd=1",420); await g.wait_for_timeout(350); await shot(g,"kare/g11.png")
        await bs('g12',"I.x=2;I.z=-83;e.x=0;e.z=-90;e.mode='bolt';e.cd=.55;I.boss.phase=1;I.boss.throws=4;I.boss.volley=0;I.boss.hp=33",900)
        await bs('g13',"I.x=0;I.z=-83.5;e.x=0;e.z=-89;e.mode='roar';e.cd=2.1;I.boss.hp=33",800)
        print(g.errs); await b.close()
if __name__=="__main__": asyncio.run(main())
