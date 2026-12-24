import json
from playwright.async_api import async_playwright
SAVE=dict(total=412,introSeen=True,chapter=2,cleared=True,summit=True,plateau=True,salt=True,cap=True,kara=True,loom=True,kilim=255)
A=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]
async def page(b,w=440,h=956,dpr=3):
    c=await b.new_context(viewport={"width":w,"height":h},device_scale_factor=dpr)
    await c.add_init_script("localStorage.setItem('rushpaca.kilim.desert.1',%s);globalThis.__Q=.8;(()=>{const _r=requestAnimationFrame.bind(window);globalThis.__stop=false;window.requestAnimationFrame=f=>__stop?(globalThis.__held=f,0):_r(f)})()"%json.dumps(json.dumps(SAVE)))
    g=await c.new_page(); g.errs=[]; g.on("pageerror",lambda e:(g.errs.append(str(e)),print("ERR",e)))
    await g.goto("http://127.0.0.1:8934/index.html"); await g.wait_for_timeout(6000); await g.click("#play"); await g.wait_for_timeout(3000); print(await g.evaluate("[typeof __I,typeof __gA,__stop,document.visibilityState,requestAnimationFrame.toString().slice(0,80),localStorage.length]")); await g.screenshot(path="d.png"); return g
async def start(g,ch):
    await g.evaluate(f"__gA(true,{ch})"); await g.wait_for_function(f"globalThis.__I&&__I.chapter==={ch}"); await g.wait_for_timeout(700)
async def do(g,js): await g.evaluate("()=>{const I=__I;I.started=true;I.immune=99;I.life=3;%s}"%js)
async def shot(g,path,q=3):
    r=await g.evaluate("""q=>new Promise(r=>{__Q=q;__r.setPixelRatio(q);let n=0;const f=()=>{if(++n>2){__stop=true;r([n,__r.getPixelRatio(),__r.domElement.width])}else requestAnimationFrame(f)};requestAnimationFrame(f)})""",q)
    print(path,r)
    await g.wait_for_timeout(500); await g.screenshot(path=path,timeout=90000)
    await g.evaluate("()=>{__Q=.8;__r.setPixelRatio(.8);__stop=false;if(globalThis.__held){const f=__held;__held=null;requestAnimationFrame(f)}}"); await g.wait_for_timeout(300)
