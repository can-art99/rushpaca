import asyncio,sys
from lib import *
# ad: (bolum, kurulum js, yon tuslari, bekleme ms, bas (tus), basinca bekleme)
def P(*l): return "I.pursuers.forEach((e,i)=>{const q="+json.dumps(l)+"[i];e.live=!!q;if(q){e.appear=1;e.x=I.x+q[0];e.z=I.z+q[1];e.angle=Math.atan2(-q[0],-q[1])}});I.notice=0;"
S={
 'a1':(1,"I.t=47;I.coins=14;I.meters=312;I.kills=9;I.x=2;I.z=-20;"+P([-2.6,-3.6],[1.6,-4.4],[-.4,-5.6]),["ArrowDown"],650,None,0),
 'a2':(1,"I.t=47;I.coins=14;I.meters=312;I.kills=9;I.x=3;I.z=-8;"+P([-3,-3],[3,-2.6],[-3.2,2],[2.8,2.6]),["ArrowDown"],260,"KeyB",330),
 'a3':(1,"I.t=47;I.coins=14;I.meters=312;I.kills=9;I.x=-3;I.z=-22;"+P([3.4,3.2],[5,1.6],[4.6,5.4]),["ArrowDown","ArrowRight"],200,"Space",420),
 'b1':(3,"I.t=38;I.coins=11;I.meters=240;I.x=2;I.z=-34;"+P([-2.6,-4.4],[2.4,-4.8]),["ArrowDown"],700,None,0),
 'b2':(3,"I.t=38;I.coins=11;I.meters=240;I.x=-3;I.z=-14;"+P([4.4,4],[-2.8,-4.6]),["ArrowDown","ArrowRight"],250,"Space",420),
 'c1':(4,"I.t=52;I.coins=17;I.meters=355;I.x=2;I.z=-18;"+P([-3.4,-3],[3.2,-4],[4.2,1]),["ArrowDown"],900,None,0),
 'c2':(4,"I.t=52;I.coins=17;I.meters=355;I.x=-3;I.z=-30;"+P([-3.4,-3],[3.2,-4],[4.2,1]),["ArrowUp"],1300,None,0),
 'd1':(5,"I.t=41;I.coins=12;I.meters=290;I.x=4;I.z=-28;"+P([-2.6,-3.4],[0,-4.6],[2.6,-3.8],[-4,-5]),["ArrowDown"],650,None,0),
 'e1':(6,"I.t=33;I.coins=9;I.meters=205;I.x=0;I.z=-6;"+P([-2.4,-3.8],[2,-4.4]),["ArrowDown"],600,None,0),
 'e2':(6,"I.t=33;I.coins=9;I.meters=205;I.x=2;I.z=-28;"+P([-2.4,4],[2,4.8]),["ArrowUp"],600,None,0),
 'f1':(7,"I.t=44;I.coins=13;I.meters=310;I.x=1;I.z=-17;"+P([-2,-5],[3,-6]),["ArrowDown"],700,None,0),
 'f2':(7,"I.t=44;I.coins=13;I.meters=310;I.x=0;I.z=-26;"+P([-2,5],[3,6]),["ArrowUp"],900,None,0),
}
async def main():
    want=sys.argv[2:] or list(S); cam=int(sys.argv[1])
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=A); g=await page(b,dpr=1 if cam<10 else 3)
        for _ in range(cam%10): await g.evaluate("document.getElementById('cameraMode').click()")
        last=0
        for n in want:
            ch,js,keys,w,k,w2=S[n]; await start(g,ch); await do(g,js)
            for q in keys: await g.keyboard.down(q)
            await g.wait_for_timeout(w)
            if k: await g.keyboard.press(k); await g.wait_for_timeout(w2)
            await g.evaluate("()=>{__I.notice=0;const t=document.getElementById('toast');if(t)t.style.visibility='hidden'}")
            await shot(g,f"kare/{n}.png",1 if cam<10 else 3)
            for q in keys: await g.keyboard.up(q)
        print(g.errs); await b.close()
if __name__=="__main__": asyncio.run(main())
