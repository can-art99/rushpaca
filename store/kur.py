import asyncio,os,sys
from playwright.async_api import async_playwright
from PIL import Image
G=[ # kare, zemin ust/alt, vurgu, bolum(tr,en), baslik(tr,en) ; | satir sonu, *vurgu*
 ('h20','#0f4a57','#0b2c35','#ff8a4c',('HATIRA KİLİMİ','THE MEMORY KILIM'),('Kayıp ailenin|*izini sür*','Find your|*lost family*')),
 ('a10','#a23f1f','#4f1a10','#ffd166',('01 · GÜNEŞ VADİSİ','01 · SUN VALLEY'),('Tükür, sersemlet,|*kaç!*','Spit, stun|*and run!*')),
 ('b10','#2b6ca3','#123150','#ffd166',('03 · KARLI DAĞLAR','03 · SNOWY PEAKS'),('Her diyarda|*yeni bir tehlike*','New lands,|*new dangers*')),
 ('c12','#3f7a35','#17351b','#ffb35c',('04 · BULUT YAYLASI','04 · CLOUD PASTURE'),('Halkayı gör,|*pençeden kaç*','Spot the ring,|*dodge the dive*')),
 ('e10','#b0592f','#57230f','#7fe3d4',('06 · PERİBACALARI','06 · FAIRY CHIMNEYS'),('Taş kulelerin|*arasından sıyrıl*','Weave through|*the stone towers*')),
 ('f10','#24563c','#0d271d','#ff9a5c',('07 · KARA ORMAN','07 · DARK FOREST'),('Hücumu gör,|*yana sıçra*','See the charge,|*sidestep it*')),
 ('g12','#7d2026','#2f0d14','#ffd166',('08 · SON DÖVÜŞ','08 · FINAL FIGHT'),('Fırtına|*Orangutanı!*','Face the Storm|*Orangutan!*')),
 ('h21','#12505a','#0a2a33','#ff8a4c',('8 DİYAR · 8 PARÇA','8 LANDS · 8 PIECES'),('Kilimi tamamla,|*eve dön*','Finish the kilim,|*go home*')),
]
W,H=1320,2868
def band(i,acc):
    # seritte desen gorselden gorsele kesintisiz surer: 1320 = 12 x 110
    c=['#c8362b','#1f8e8a','#f2c14e','#1f8e8a']; o=''
    for k in range(-1,13):
        x=k*110+55; f=c[(k+i*12)%4]
        o+=f'<path d="M{x} 6L{x+49} 55 {x} 104 {x-49} 55Z" fill="{f}"/><path d="M{x} 32L{x+23} 55 {x} 78 {x-23} 55Z" fill="#fff1d6"/><path d="M{x} 44L{x+11} 55 {x} 66 {x-11} 55Z" fill="{f}"/>'
    return f'<svg class="band" viewBox="0 0 1320 110" width="1320" height="110"><rect width="1320" height="110" fill="#152c33"/>{o}<path d="M0 3H1320M0 107H1320" stroke="#f2c14e" stroke-width="6"/></svg>'
def html(i,L):
    k,a,b,acc,ch,hd=G[i]; t=hd[L].replace('|','<br>'); p=t.split('*'); t=p[0]+f'<em>{p[1]}</em>'+p[2]
    return f'''<style>{open('font.css').read()}
*{{margin:0;box-sizing:border-box}}body{{width:{W}px;height:{H}px;overflow:hidden;position:relative;background:radial-gradient(120% 60% at 50% 18%,{a},{b});font-family:Barlow;font-style:italic;font-weight:700}}
.k{{position:absolute;top:150px;width:100%;text-align:center;color:#d9f3ea;font-size:46px;letter-spacing:.2em}}
h1{{position:absolute;top:214px;width:100%;text-align:center;color:#fff4dc;font-size:150px;line-height:1.0;letter-spacing:-.015em;text-shadow:0 8px 0 #0004}}em{{color:{acc};font-style:italic}}
.band{{position:absolute;top:0;left:0}}
.f{{position:absolute;left:98px;top:588px;width:1124px;height:2442px;border-radius:92px;padding:16px;background:#0c181b;box-shadow:0 40px 90px #0009,0 0 0 4px #ffffff2e}}.f img{{width:1092px;height:2373px;border-radius:78px;display:block}}
</style>{band(i,acc)}<div class="k">{ch[L]}</div><h1>{t}</h1><div class="f"><img src="kare/{k}.png"></div>'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); g=await b.new_page(viewport={"width":W,"height":H})
        for L,l in enumerate(('TR','EN')):
            d=f'cikti/{l}'; os.makedirs(d+'/buyuk-1320x2868',exist_ok=True); os.makedirs(d+'/orta-1206x2622',exist_ok=True)
            for i in range(8):
                open('t.html','w').write('<!doctype html><meta charset=utf-8>'+html(i,L)); await g.goto('file:///home/claude/magaza/t.html'); await g.evaluate("document.fonts.ready"); await g.wait_for_timeout(250)
                await g.screenshot(path='t.png'); im=Image.open('t.png').convert('RGB'); assert im.size==(W,H)
                im.save(f'{d}/buyuk-1320x2868/Rushpaca-{l}-{i+1}.png'); s=im.resize((1207,2622),Image.LANCZOS).crop((0,0,1206,2622)); s.save(f'{d}/orta-1206x2622/Rushpaca-{l}-{i+1}.png')
        await b.close()
    os.makedirs('cikti/genis',exist_ok=True)
    a=Image.open('kare/w1.png').convert('RGB'); a=a.resize((3840,round(a.height*3840/a.width)),Image.LANCZOS).crop((0,0,3840,1646)); a.save('cikti/genis/sayfa-basligi-3840x1646.png')
    c=Image.open('kare/w2.png').convert('RGB'); c.crop((520,330,520+2640,330+1760)).save('cikti/genis/arama-2640x1760.png'); print(a.size,c.size)
asyncio.run(main())
