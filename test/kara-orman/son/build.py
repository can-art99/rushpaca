"""Final bolumu: kara-orman/build.py ciktisinin ustune 8. bolumu ekler.  python3 build.py KARA.html CIKTI.html"""
import sys,os
src,out=sys.argv[1:3]
D=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read()
assert 'karaMap' in s and 'sonMap' not in s
R=lambda n:open(f'{D}/src/{n}',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:110],s.count(a)); s=s.replace(a,b)
def pre(a,b): rep(a,b+a)
# --- sim
rep('if (rpCh===6||rpCh===7) {L.x=TL','if (rpCh>=6) {L.x=TL')
rep('1 / 2,1 / 2.4],','1 / 2,1 / 2.4,1 / 1.9],')
pre('    if(L.chapter===7)return karaWater(','    if(L.chapter===8)return SON_WELLS.some(([x,z])=>Math.hypot(L.x-x,L.z-z)<2.7);\n')
rep('(L.chapter===7?karaSpawn:','(L.chapter===8?sonSpawn:L.chapter===7?karaSpawn:')
rep('    if(L.chapter===7)karaWeather(L,w,g);','    if(L.chapter===7)karaWeather(L,w,g);\n    if(L.chapter===8)sonTick(L,w,g,Q);')
rep('      if (!E.live || E.daze || E.stun || E.blind) continue;\n','      if (!E.live || E.daze || E.stun || E.blind || L.chapter===8 && (E.kind==="eagle" || E.boss)) continue;\n')
rep('if(L.chapter===7)karaHunt(','if(L.chapter===8){sonHunt(L,E,w,Q,g,G);if(L.ended)break;if(E.kind==="eagle"||E.boss)continue}else if(L.chapter===7)karaHunt(')
rep("L.chapter===7 && (C.mode==='charge'||E.mode==='charge')) continue;","L.chapter>=7 && (C.mode==='charge'||E.mode==='charge'||C.mode==='leap'||E.mode==='leap'||C.kind==='eagle')) continue;")
rep("if ((L.chapter===7 ? E.mode","if ((L.chapter===8 ? sonTouch(L,E,G) : L.chapter===7 ? E.mode")
rep('if (L.chapter!==6 || L.shield) {','if (L.chapter!==6 && E.kind!=="lynx" || L.shield) {')
rep('if (L.chapter===6) E.recovering=true;','if (L.chapter===6 || E.kind==="lynx") E.recovering=true;')
rep('for (let f of L.pursuers) !f.live || P.touched','for (let f of L.pursuers) f.boss ? bossSpit(L, f, P, w) : !f.live || P.touched')
rep('rpCh === 4 ? 2 : rpCh === 3 || rpCh === 7 ? 1.7','rpCh === 4 || f.kind === "eagle" ? 2 : rpCh === 3 || rpCh === 7 || f.kind === "bear" || f.kind === "boar" ? 1.7')
# --- cizim (Tuz Golu'ndeki 5. cakal da artik cakal)
rep('    if (index > 3) return foxDraw;','    if (index > 4) return foxDraw;')
rep("      if(packM.lynx)packM.lynx.trail.visible=false;\n      if(packM.boar)packM.boar.trail.visible=false;","""      for(const k in packM)if(packM[k].trail)packM[k].trail.visible=false;
      // final: bu siranin butun hayvanlari bolum basinda bir kez cizilir, gelince takilma olmaz
      if(rpCh===8&&c.kinds&&!c.live&&!(c.flee>0)){const w8=c.warm=(c.warm||0)+1;c.kind=c.kinds[Math.min(c.kinds.length-1,w8/6|0)];c.wolf=c.kind!=='fox';if(w8>c.kinds.length*6)c.kinds=null}""")
rep("      if (rpCh === 4) {\n        for (const k in packM)","      if (rpCh === 4 || rpCh === 8 && c.kind === 'eagle') {\n        for (const k in packM)")
rep("const isBear = rpCh === 3, kind = rpCh===7?'boar':","const isBear = rpCh === 3 || rpCh === 8 && c.kind === 'bear', kind = rpCh===8?c.kind:rpCh===7?'boar':")
rep('const made = kind==="lynx"?capCat(parent):PM(parent, kind, sL[kind].palette);','const made = kind==="lynx"?capCat(parent):kind==="boss"?sonApe(parent):PM(parent, kind, sL[kind].palette);')
rep('else if (kind!=="lynx") xI(',"else if (kind==='boss') xI(made.root, 0, 0, 0, .95, 1.05, .7);\n        else if (kind!==\"lynx\") xI(")
rep('if(kind!=="lynx")wolf.sample("Idle", t), wolf','if(kind==="boss")wolf.animate(c,.016,t);else if(kind!=="lynx")wolf.sample("Idle", t), wolf')
rep("isBear ? 1.9 : 1.61","isBear ? 1.9 : kind==='boss' ? 1.12 : 1.61")
rep("if (kind==='boar') made.trail=","if (kind==='boar'||kind==='boss') made.trail=")
rep("      const speed = Math.hypot(c.vx, c.vz);\n      root.position.set(c.x, .017, c.z);","      if (kind === 'boss') return wolf.animate(c, dt, t);\n      const speed = Math.hypot(c.vx, c.vz);\n      root.position.set(c.x, .017, c.z);")
rep("(isBear ? 1.12 : 1);","(isBear ? 1.12 : 1);")
pre('const KARA_STOPS=[',R('boss.js')+R('ape.js')+R('village.js'))
# --- isik ve hava
rep('''      karaMode: {
        value: 0
      },''','''      karaMode: {
        value: 0
      },
      stormMode: {
        value: 0
      },''')
rep('valleyMode,karaMode;\n','valleyMode,karaMode,stormMode;\n')
rep(' if(karaMode>0.){\n',''' if(stormMode>0.){
   lit=mix(lit,mix(vec3(dot(lit,vec3(.3,.59,.11))),lit,.72)*vec3(.70,.78,.95),stormMode);
   haz=mix(haz,vec3(.42,.49,.60),stormMode);
  }
  if(karaMode>0.){\n''')
rep("I.chapter === 7 ? .4","I.chapter === 8 ? .06 + .3 * (I.storm || 0) : I.chapter === 7 ? .4")
rep("{1: ch === 1 && shown ? 1 : 0, 2: (ch === 2 || ch === 4 || ch === 7) && shown","{1: ch === 1 && shown ? 1 : ch === 8 && shown ? .75 * Math.max(0, 1 - 2.2 * (st.storm || 0)) : 0, 2: ch === 8 && shown ? Math.min(1, 1.5 * (st.storm || 0)) : (ch === 2 || ch === 4 || ch === 7) && shown")
rep("        const ku = Cw.uniforms.karaMode;","        const su = Cw.uniforms.stormMode;\n        su.value += ((ch === 8 && shown ? Math.min(1, st.storm || 0) : 0) - su.value) * .08;\n        const ku = Cw.uniforms.karaMode;")
rep("ly.ch === 7 ? ku.value * (.16 + .84 * (st.rain || 0))","ly.ch === 7 ? ku.value * (.16 + .84 * (st.rain || 0)) + su.value * (st.rain || 0)")
# --- ses
i=s.index(' const themes=[null,'); s=s[:i]+R('music.js')+s[i:]
rep(' ,{bpm:112,bars:14,play:karaOrman}\n',' ,{bpm:112,bars:14,play:karaOrman}\n ,{bpm:88,bars:12,play:ninni(false)}\n ,{bpm:146,bars:8,play:firtina}\n ,{bpm:80,bars:12,play:ninni(true)}\n')
rep('[57,64,66,69,72,76]];','[57,64,66,69,72,76],[62,65,69,72,74,77],[62,63,66,69,70,74],[62,66,69,74,78,81]];')
rep('Math.min(7,n|0)','Math.min(10,n|0)')
rep('const k=kind===6?7:','const k=kind===7?8:kind===6?7:')
rep("   if(kind===6){kemence(","   if(kind===7){[[69,.55],[72,.3],[74,.9],[72,.5],[69,.3],[67,.9]].reduce((x,[n,l])=>(I.pan(fxOut,x,n,l,.15),x+l+.05),t+1.2);for(const [i,n] of [81,81,74].entries())I.bell(fxOut,t+4.9+i*.28,n,.12);I.pad(fxOut,t+4.4,[50,57,65],1.8,.1,900,.5)}\n   else if(kind===6){kemence(")
pre('  // Yaban domuzu: homurtu (esinirken)',R('sound.js'))
rep('core.theme(st.chapter||1);','core.theme(st.chapter===8&&st.music||st.chapter||1);')
rep("   core.forest(on?.1+.75*(st.rain||0):0,","   core.forest(on?.1+.75*(st.rain||0):play&&st.chapter===8?.7*(st.rain||0):0,")
# --- akis
rep('karaW=null,karaField=null,','karaW=null,karaField=null,sonW=null,sonField=null,')
rep('vA = cA.cap?7:','vA = cA.kara?8:cA.cap?7:')
rep('      if(karaField)karaField.visible=false;','      if(karaField)karaField.visible=false;\n      if(sonField)sonField.visible=false;')
rep('vA===7?karaStart():','vA===8?sonStart(X):vA===7?karaStart():')
pre('    function karaStart() {\n',R('chapter.js'))
rep('I.chapter===7&&karaRoute(),','I.chapter===7&&karaRoute(), I.chapter===8&&sonRoute(),')
rep('      if (I.chapter === 7) karaEvent(X, vA);','      if (I.chapter >= 7) karaEvent(X, vA);\n      if (I.chapter === 8) sonEvent(X, vA);')
rep('I.chapter===7?"DOMUZ KAÇTI":','I.chapter===8?SON_NAMES[vA.kind]+" KAÇTI":I.chapter===7?"DOMUZ KAÇTI":')
rep('(I.toast = (I.chapter===7?"DOMUZ":','(I.toast = (I.chapter===8?SON_NAMES[vA.kind]:I.chapter===7?"DOMUZ":')
rep('iA("animal", I.chapter===7?"DOMUZ":','iA("animal", I.chapter===8?"HAYVAN":I.chapter===7?"DOMUZ":')
rep('iA("zone", I.chapter===7?karaBrief():','sonHud(), iA("zone", I.chapter===8?sonBrief():I.chapter===7?karaBrief():')
rep('vw.classList.toggle("boar",I.chapter===7);\n','vw.classList.toggle("boar",I.chapter===7);\n      if (I.chapter === 8) { for (const k of ["lynx", "boar", "bear", "eagle", "jackal", "wolf", "ape"]) vw.classList.toggle(k, k === (vA.boss ? "ape" : vA.kind)); }\n')
rep('vw.classList.toggle("wolf", !!vA.wolf && I.chapter === 2), vw.classList.toggle("bear", I.chapter === 3), vw.classList.toggle("eagle", I.chapter === 4), vw.classList.toggle("jackal", I.chapter === 5),','I.chapter !== 8 && (vw.classList.toggle("wolf", !!vA.wolf && I.chapter === 2), vw.classList.toggle("bear", I.chapter === 3), vw.classList.toggle("eagle", I.chapter === 4), vw.classList.toggle("jackal", I.chapter === 5)),')
rep('const gt = I.chapter >= 4 ? I.exit','const gt = I.chapter === 8 ? (I.tents === 3 || I.tents === 5 && I.calm > 2.8 ? sonW.goalPoint(I.tents) : null) : I.chapter >= 4 ? I.exit')
pre('      if (I.chapter === 7) { const p = karaW',"      if (I.chapter === 8 && I.tents !== 4) { const p = sonW.goalPoint(I.tents); add(p.x, p.z, 'relic', 0); }\n")
rep('rpLeft = I.chapter === 1 ? 2 : 1;','rpLeft = I.chapter === 8 ? 3 : I.chapter === 1 ? 2 : 1;')
rep('"karaIntro",','"karaIntro","sonIntro",')
rep("PA('chooseKara',","PA('chooseSon',()=>i('sonIntro'));PA('startSon',()=>gA(false,8));PA('backSon',()=>i('selectChapter'));PA('chooseKara',")
rep("      if (where === 'karaIntro')","      if (where === 'sonIntro') BA('sonAlert').hidden = cA.kara, rpCloth.draw('sonCloth', cA.kilim | 127);\n      if (where === 'karaIntro')")
rep('idx = idx===6||','idx = idx===7||idx===6||')
rep("'Peribacaları','Kara Orman'][idx]","'Peribacaları','Kara Orman','Annemin Tezgâhı'][idx]")
rep("const NEXT = {5:","const NEXT = {6:['Annemin Tezgâhı’nı dene','Annemin Tezgâhı’na git','kara'],5:")
rep("idx === 6 ? 'Devamı yakında: Annemin Tezgâhı.'","idx === 7 ? 'Hatıra Kilimi tamamlandı.' : idx === 6 ? 'Sırada: Annemin Tezgâhı.'")
rep("['08    ANNENİN TEZGÂHI', 'Bukağı',","['08    ANNEMİN TEZGÂHI', 'Babam',")
# --- kayit
rep("kara:false,","kara:false,loom:false,") if s.count("kara:false,")==1 else rep("        kara: false,","        kara: false,\n        loom: false,")
rep("    if (A.kara) A.cap = true;","    if (A.loom) A.kara = true;\n    if (A.kara) A.cap = true;")
rep("(A.kara ? 64 : 0)","(A.kara ? 64 : 0) | (A.loom ? 128 : 0)")
rep("cA.salt, cA.cap],\n        done","cA.salt, cA.cap, cA.kara],\n        done")
rep("cA.cap, cA.kara],\n        ids","cA.cap, cA.kara, cA.loom],\n        ids")
rep("['chooseKara', 'karaState']];","['chooseKara', 'karaState'], ['chooseSon', 'sonState']];")
rep("(cA.kara ? 'Annemin Tezgâhı yakında.'","(cA.loom ? 'Aile bir arada.' : cA.kara ? 'Annemin Tezgâhı açık.'")
rep("cA.kara ? 'TEKRAR OYNA'","cA.loom ? 'TEKRAR OYNA'")
rep("      BA('karaState').textContent =","      BA('sonState').textContent = cA.loom ? 'Tamamlandı' : cA.kara ? 'Açık' : 'Dene';\n      BA('karaState').textContent =")
# --- arayuz
rep('07　Kara Orman <b id="karaState">Dene</b></button>','07　Kara Orman <b id="karaState">Dene</b></button>\n<button class="setting" id="chooseSon">08　Annemin Tezgâhı <b id="sonState">Dene</b></button>')
rep('aria-hidden="true"><svg class="boarhead"','aria-hidden="true"><svg class="apehead" viewBox="0 0 40 40"><path fill="#d9662a" d="M20 1Q29 1 33 9L38 20 35 31 28 36 24 40 20 37 16 40 12 36 5 31 2 20 7 9Q11 1 20 1Z"/><path fill="#5d4840" d="M8 12Q3 16 5 25 7 32 13 31L20 27 27 31Q33 32 35 25 37 16 32 12 26 8 20 11 14 8 8 12Z"/><ellipse cx="20" cy="18" rx="8.6" ry="8" fill="#7d6258"/><ellipse cx="20" cy="27" rx="7.8" ry="6.2" fill="#c39a7c"/><path stroke="#2c1d1b" stroke-width="1.8" stroke-linecap="round" fill="none" d="M15 29.5Q20 27.4 25 29.5M13 13.2 18 15.6M27 13.2 22 15.6"/><circle cx="16.2" cy="18" r="2" fill="#c8f6ff"/><circle cx="23.8" cy="18" r="2" fill="#c8f6ff"/><circle cx="18.6" cy="23.8" r=".9" fill="#2c1d1b"/><circle cx="21.4" cy="23.8" r=".9" fill="#2c1d1b"/></svg><svg class="boarhead"')
rep('#foxAlert .boarhead,#foxAlert.boar .head{display:none}','#foxAlert .apehead{position:absolute;z-index:1;left:21%;top:21%;width:58%;height:58%;transform:rotate(var(--a,0rad))}#foxAlert .apehead,#foxAlert.ape .head{display:none}#foxAlert.ape .apehead{display:block}#foxAlert .boarhead,#foxAlert.boar .head{display:none}')
pre('<div class="sheet" id="tapestry" hidden>','''<div class="sheet" id="sonIntro" hidden>
<span class="chapter">08　·　SON BÖLÜM</span><h2>Annemin Tezgâhı</h2>
<canvas class="weave" id="sonCloth" width="600" height="600" aria-label="Hatıra Kilimi"></canvas>
<p>Köyümün ışıkları! Ama biri annemin ipliklerini çalmış, fırtına gibi dönüyor.</p>
<p class="mini">Bütün hayvanlar karışık gelir. Üç ipliği topla, meydana gir. Fırtına Orangutanı yere vurunca zıpla, attığı yumakların halkasından çık. Hücumunda yana kaç: taşa çarparsa sersemler, tükürük 3 kat vurur. Yakalanırsan meydandan devam edersin.</p>
<p class="mini" id="sonAlert">Deneme turu kaydını değiştirmez.</p>
<button class="primary" id="startSon">Köye gir</button><button class="plain" id="backSon">Bölüm seç</button></div>
''')
rep('<div id="gateMark" hidden','<div id="bossBar" hidden><span>FIRTINA ORANGUTANI</span><div><i></i><u></u><u></u></div></div><div id="gateMark" hidden')
rep('#rpTrans .n7 .ic{','#bossBar{position:absolute;left:50%;top:calc(var(--safe,0px) + 27cqw);width:66cqw;transform:translateX(-50%);text-align:center;pointer-events:none;font:italic 700 3.9cqw/1 Barlow;letter-spacing:.08em;color:#fff0ce;text-shadow:0 1px 3px #14282d}#bossBar div{position:relative;margin-top:1.2cqw;height:2.7cqw;background:#14282dcc;border:.5cqw solid #e9d6b0;transform:skewX(-18deg);overflow:hidden}#bossBar i{display:block;height:100%;width:100%;background:linear-gradient(#ff9a5c,#e0432a);transition:width .18s}#bossBar.open i{background:linear-gradient(#bff4ff,#3fc3e6)}#bossBar u{position:absolute;top:0;bottom:0;left:33.3%;width:.5cqw;background:#e9d6b0}#bossBar u+u{left:66.6%}#rpTrans .n8 .ic{fill:none;stroke:#c98a55;stroke-width:1.8}#rpTrans .n8 .snow{fill:#e8573c}#rpTrans .n7 .ic{')
rep('      6: ["06  →  07",','      7: ["07  →  08", "Ormandan eve", "Yağmur durdu, orman yolu köyüme çıktı.", "Annemin tezgâhı hâlâ meydanda duruyor.", "Ama üstünde kara bir fırtına dönüyor."],\n      6: ["06  →  07",')
rep('viewBox="0 0 420 96" aria-hidden="true"><path class="road"','viewBox="0 0 480 96" aria-hidden="true"><path class="road"')
rep('S376 36 398 40"/>','S376 36 398 40S438 58 460 48"/>',2)
rep('<g class="me"><circle r="7.5"/>','<g class="node n8" transform="translate(460 48)"><circle class="burst" r="12"/><circle r="12"/><path class="snow" d="M-4.4-3.4H4.4V3.6H-4.4Z"/><path class="ic" d="M-5.6-6.5V6.5M5.6-6.5V6.5M-7-5H7M-7 5.2H7"/></g><g class="me"><circle r="7.5"/>')
open(out,'w',encoding='utf-8').write(s)
print('son',len(s)//1024,'KB')
