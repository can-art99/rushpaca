"""Kara Orman: ana oyunun ustune 7. bolumu ekler.
python3 build.py ANA.html CIKTI.html test|main
test: ayri kayit anahtari kullanir (ana kayda yazmaz, ilk acilista ondan kopyalar). main: ayni kayit."""
import sys,json,base64,re,os
src,out,mode=sys.argv[1:4]; assert mode in('test','main')
D=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read()
assert 'karaMap' not in s,'7. bolum zaten var'
R=lambda n:open(f'{D}/src/{n}',encoding='utf-8').read()
A=lambda n:base64.b64encode(open(f'{D}/assets/{n}','rb').read()).decode()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:100],s.count(a)); s=s.replace(a,b)
def pre(a,b): rep(a,b+a)
# --- hedef, su, hareket, takipci
# gecis basligi: isik suzulunce ilk harfler siliniyordu
rep('#fff6dc 50%,#ffc243 60%) 120% 0/250% 100% no-repeat','#fff6dc 50%,#ffc243 60%) 120% 0/250% 100% repeat-x')
rep('var RP_GOALS = { 6:','var RP_GOALS = { 7:{kills:12,t:120,name:"DOMUZ"}, 6:')
rep('if (rpCh===6) {L.x=TL','if (rpCh===6||rpCh===7) {L.x=TL')
rep('1 / 2.4,1 / 2],','1 / 2.4,1 / 2,1 / 2.4],')
pre('    if(L.chapter===6)return capWells.some(','    if(L.chapter===7)return karaWater(L.x,L.z)<1.1;\n')
rep('(L.chapter===6?capSpawn:WE)(L,E,Q)','(L.chapter===7?karaSpawn:L.chapter===6?capSpawn:WE)(L,E,Q)')
rep('L.x += L.vx * w, L.z += L.vz * w, nI(L, .47, Q)','L.x += L.vx * w * (L.wade ? .62 : 1), L.z += L.vz * w * (L.wade ? .62 : 1), nI(L, .47, Q)')
rep('    if(L.chapter===6)capCover(L,w);','    if(L.chapter===6)capCover(L,w);\n    if(L.chapter===7)karaWeather(L,w,g);')
rep('if(L.chapter===6)capHunt(L,E,w,Q,g,G);else Zs','if(L.chapter===7)karaHunt(L,E,w,Q,g,G);else if(L.chapter===6)capHunt(L,E,w,Q,g,G);else Zs')
rep("if (L.chapter===6 && (C.mode==='leap'||E.mode==='leap')) continue;","if (L.chapter===6 && (C.mode==='leap'||E.mode==='leap') || L.chapter===7 && (C.mode==='charge'||E.mode==='charge')) continue;")
rep("if ((L.chapter===6 ? !L.cloak","if ((L.chapter===7 ? E.mode==='charge' || G === E && E.mode==='stalk' && !E.rest : L.chapter===6 ? !L.cloak")
rep('Xw(L, E) < 1.26 && L.lift < 1.07','Xw(L, E) < (E.mode==="charge" ? 1.5 : 1.26) && L.lift < 1.07')
rep('rpCh === 3 ? 1.7 : 1.45)','rpCh === 3 || rpCh === 7 ? 1.7 : 1.45)')
# --- domuzun cizimi
rep("      if(packM.lynx)packM.lynx.trail.visible=false;","      if(packM.lynx)packM.lynx.trail.visible=false;\n      if(packM.boar)packM.boar.trail.visible=false;")
rep("kind = rpCh===6?'lynx':","kind = rpCh===7?'boar':rpCh===6?'lynx':")
rep("        made.ring = ring;\n        packM[kind] = made;","        made.ring = ring;\n        if (kind==='boar') made.trail=karaLane(parent);\n        packM[kind] = made;")
rep("kind === 'lynx'?root.scale.setScalar(k*1.48):","kind === 'boar'?(root.scale.setScalar(k*1.42),karaPose(wolf,c,t)):kind === 'lynx'?root.scale.setScalar(k*1.48):")
b=json.load(open(f'{D}/assets/boar.json'))
clips=',\n'.join(f'''        "{k}": {{ "time": {v['time']}, "count": {v['count']}, "raw": "{A(v['file'])}" }}''' for k,v in b['clips'].items())
rep('''      "count": 720
    }
  };
  for (let L of Object.values(sL))''',f'''      "count": 720
    }},
    "boar": {{
      "names": {json.dumps(b['names'])},
      "palette": ["8d6046", "38251f", "b48a66", "d0937b", "fff3d6", "2a211c", "141019", "ffffff"],
      "indices": {json.dumps(b['indices'],separators=(',',':'))},
      "swatches": {json.dumps(b['swatches'],separators=(',',':'))},
      "clips": {{
{clips}
      }},
      "count": {b['count']}
    }}
  }};
  for (let L of Object.values(sL))''')
pre('const CAP_STOPS=[',R('boar.js')+R('forest.js'))
# --- isik ve hava
rep('''      valleyMode: {
        value: 0
      },''','''      valleyMode: {
        value: 0
      },
      karaMode: {
        value: 0
      },''')
rep('snowMode,desertMode,valleyMode;\n','snowMode,desertMode,valleyMode,karaMode;\n')
rep(' gl_FragColor=vec4(mix(lit,haz,min(fog,.96)),1.);',''' if(karaMode>0.){
   lit=mix(lit,mix(vec3(dot(lit,vec3(.3,.59,.11))),lit,1.)*vec3(.9,.97,1.),karaMode);
   haz=mix(haz,vec3(.60,.71,.72),karaMode);
  }
  gl_FragColor=vec4(mix(lit,haz,min(fog,.96)),1.);''')
rep("vec3(.717,.868,.929),valleyMist","mix(vec3(.717,.868,.929),vec3(.66,.77,.78),karaMode),valleyMist")
rep("I.echo ? .082 :","I.echo ? .082 : I.chapter === 7 ? .4 + .34 * (I.rain || 0) :")
rep("2: (ch === 2 || ch === 4) && shown","2: (ch === 2 || ch === 4 || ch === 7) && shown")
rep("        const h = gl.domElement.height || 800,\n","        const ku = Cw.uniforms.karaMode;\n        ku.value += ((ch === 7 && shown ? 1 : 0) - ku.value) * .06;\n        const h = gl.domElement.height || 800,\n")
rep("const f = ly.ch === 1 ? Cw.uniforms.desertMode.value : Cw.uniforms.valleyMode.value;","const f = ly.ch === 1 ? Cw.uniforms.desertMode.value : ly.ch === 7 ? ku.value * (.16 + .84 * (st.rain || 0)) : Cw.uniforms.valleyMode.value * (ly.dry ? 1 - ku.value : 1);")
rep("layers.push({pts, mat, ch: o.ch, n});","layers.push({pts, mat, ch: o.ch, n, dry: o.add});")
rep("float r=dot(q,q)*4.;if(r>1.)discard;\n     float k=pow(1.-r,","` + (o.rain ? 'if(abs(q.x+q.y*.07)>.028)discard;' : '') + `float r=dot(q,q)*4.;if(r>1.)discard;\n     float k=pow(1.-r,")
rep("      return (st, time, shown, eco) => {\n        const ch","      layer({ch: 7, seed: 6, count: 620, box: [30, 13, 38], base: .1, fall: 15, bob: 0, wind: 1.1, sway: 1, swayAmp: 0, size: 1.05, max: 90, alpha: .62, soft: .5, col: '#e6f4f5', col2: '#b9d3d8', rain: true});\n      return (st, time, shown, eco) => {\n        const ch")
rep('let cap = I.chapter === 6,','let cap = I.chapter >= 6,')
# --- ses
rep('const RP_SFX = { howl:','const RP_RAIN_LOOP = 12;\nconst RP_SFX = { rain: "%s", grunt: "%s", squeak: "%s", howl:'%(A('sfx-rain.mp3'),A('sfx-grunt.mp3'),A('sfx-squeak.mp3')))
rep(' const themes=[null,',R('music.js')+' const themes=[null,')
i=s.index(' ];\n const KEYS=[null,'); s=s[:i]+' ,{bpm:112,bars:14,play:karaOrman}\n'+s[i:]
rep('[62,63,66,69,74,75]];','[62,63,66,69,74,75],[62,66,67,69,74,75],[57,64,66,69,72,76]];')
rep(' let th=1,step=0,',' let forestBus=null;\n let th=1,step=0,')
rep('Math.min(6,n|0)','Math.min(7,n|0)')
rep("const k=kind===4?5:","const k=kind===6?7:kind===5?6:kind===4?5:")
rep("   if(kind===4){I.pluck","   if(kind===6){kemence(fxOut,t+1.2,76,.5,.07);kemence(fxOut,t+1.75,74,.35,.06);kemence(fxOut,t+2.15,72,.3,.06);kemence(fxOut,t+2.5,71,.3,.06);kemence(fxOut,t+2.85,69,1.5,.07);I.doum(fxOut,t+1.2,.3);I.doum(fxOut,t+2.85,.34);I.pad(fxOut,t+4.4,[45,57,64],1.8,.1,900,.5)}\n   else if(kind===4){I.pluck")
pre('  lynx(pan){\n',R('sound.js'))
rep("if(play&&st.chapter>=2&&st.chapter<=5){","""{ // dere ve selale uzakliga gore, yagmur kendi siddetinde
   const on=play&&st.chapter===7,near=on?Math.max(0,Math.min(1,1-karaWater(st.x,st.z)/11)):0,fall=on?Math.max(0,1-Math.hypot(st.x-KARA_FALL.x,st.z-KARA_FALL.z)/26):0;
   core.forest(on?.1+.75*(st.rain||0):0,on?Math.round((.32*near*near+1.05*fall*fall)*40)/40:0,on?Math.max(-.7,Math.min(.7,(KARA_FALL.x-st.x)/18))*(fall>0?1:0):0);
  }
  if(play&&(st.chapter>=2&&st.chapter<=5||st.chapter===7)){""")
rep("    st.chapter===5?core.jackal(","    st.chapter===7?core.boar('far',pan,.3*far):st.chapter===5?core.jackal(")
rep("n ? (c.chapter===6?0:","n ? (c.chapter>=6?0:")
# --- oyun akisi
rep('capW=null,capField=null,','capW=null,capField=null,karaW=null,karaField=null,')
rep('vA = cA.salt?6:','vA = cA.cap?7:cA.salt?6:')
rep('      if(capField)capField.visible=false;','      if(capField)capField.visible=false;\n      if(karaField)karaField.visible=false;')
rep('vA===6?capStart():','vA===7?karaStart():vA===6?capStart():')
pre('    function capStart() {\n',R('chapter.js'))
rep('I.chapter===6&&capRoute(),','I.chapter===6&&capRoute(), I.chapter===7&&karaRoute(),')
rep("    function FA(X, vA) {\n","    function FA(X, vA) {\n      if (I.chapter === 7) karaEvent(X, vA);\n")
rep('I.chapter===6?"VAŞAK KAÇTI":','I.chapter===7?"DOMUZ KAÇTI":I.chapter===6?"VAŞAK KAÇTI":')
rep('(I.toast = (I.chapter===6?"VAŞAK":','(I.toast = (I.chapter===7?"DOMUZ":I.chapter===6?"VAŞAK":')
rep('iA("animal", I.chapter===6?"VAŞAK":','iA("animal", I.chapter===7?"DOMUZ":I.chapter===6?"VAŞAK":')
rep('iA("zone", I.chapter===6?capBrief():','iA("zone", I.chapter===7?karaBrief():I.chapter===6?capBrief():')
rep('vw.classList.toggle("lynx",I.chapter===6);','vw.classList.toggle("lynx",I.chapter===6);vw.classList.toggle("boar",I.chapter===7);')
pre('      if(I.chapter===6){const p=capW.goalPoint',"      if (I.chapter === 7) { const p = karaW.goalPoint(I.tents); p && add(p.x, p.z, 'relic', 0); }\n")
rep('"saltIntro","capIntro",','"saltIntro","capIntro","karaIntro",')
rep("PA('chooseCap',()=>i('capIntro'));","PA('chooseKara',()=>i('karaIntro'));PA('startKara',()=>gA(false,7));PA('backKara',()=>i('selectChapter'));PA('chooseCap',()=>i('capIntro'));")
rep("      if(where==='capIntro')","      if (where === 'karaIntro') BA('karaAlert').hidden = cA.cap, rpCloth.draw('karaCloth', cA.kilim | 63);\n      if(where==='capIntro')")
rep('idx = idx===5||','idx = idx===6||idx===5||')
rep("'Tuz Gölü','Peribacaları'][idx]","'Tuz Gölü','Peribacaları','Kara Orman'][idx]")
rep("const NEXT = {4:","const NEXT = {5:['Kara Orman’ı dene','Kara Orman’a git','cap'],4:")
rep("idx === 5 ? 'Devamı yakında: Kara Orman.'","idx === 6 ? 'Devamı yakında: Annemin Tezgâhı.' : idx === 5 ? 'Sırada: Kara Orman.'")
rep("['07    KARA ORMAN', 'Hayat ağacı', 'Irmağı kütüklerden geçtim.', 'Dallar eve doğru uzanıyor.']","['07    KARA ORMAN', 'Yavru', 'Yayla evinin kapısında asılıydı.', 'Kilimdeki yavru benim! Yanımdaki kim?']")
# --- kayit ve kilit
rep('capMerged','capMerged',s.count('capMerged'))
rep("        cap: false,","        cap: false,\n        kara: false,") if s.count("        cap: false,")==1 else rep("cap:false,","cap:false,kara:false,")
rep("    if (A.cap) A.salt = true;","    if (A.kara) A.cap = true;\n    if (A.cap) A.salt = true;")
rep("(A.cap ? 32 : 0)","(A.cap ? 32 : 0) | (A.kara ? 64 : 0)")
rep("cA.plateau, cA.salt],\n        done","cA.plateau, cA.salt, cA.cap],\n        done")
rep("cA.salt, cA.cap],\n        ids","cA.salt, cA.cap, cA.kara],\n        ids")
rep("['chooseCap', 'capState']];","['chooseCap', 'capState'], ['chooseKara', 'karaState']];")
rep("(cA.cap ? 'Kara Orman yakında.'","(cA.kara ? 'Annemin Tezgâhı yakında.' : cA.cap ? 'Kara Orman açık.'")
rep("cA.cap ? 'TEKRAR OYNA'","cA.kara ? 'TEKRAR OYNA'")
rep("      BA('capState').textContent=","      BA('karaState').textContent = cA.kara ? 'Tamamlandı' : cA.cap ? 'Açık' : 'Dene';\n      BA('capState').textContent=")
# --- arayuz
rep('06　Peribacaları <b id="capState">Dene</b></button>','06　Peribacaları <b id="capState">Dene</b></button>\n<button class="setting" id="chooseKara">07　Kara Orman <b id="karaState">Dene</b></button>')
pre('<div class="sheet" id="tapestry" hidden>','''<div class="sheet" id="karaIntro" hidden>
<span class="chapter">07　·　KARADENİZ</span><h2>Kara Orman</h2>
<canvas class="weave" id="karaCloth" width="600" height="600" aria-label="Hatıra Kilimi"></canvas>
<p>Çanın sesi sisli bir ormana indi. Ağaçların arasında bir yayla evinin ışığı yanıyor.</p>
<p class="mini">Yerde kırmızı oklar çıkınca yana kaç: domuz düz hücum eder. Ağaca çarparsa sersemler, tek tükürük yeter. Derede yavaşlarsın ama tükürüğün dolar. Yağmurda YANKI sisi açar.</p>
<p class="mini">3 durağa sırayla uğra, 12 domuz uzaklaştır ve 2 dakika dayan. Parçayı alıp orman yolundan çık.</p>
<p class="mini" id="karaAlert">Deneme turu kaydını değiştirmez.</p>
<button class="primary" id="startKara">Ormana gir</button><button class="plain" id="backKara">Bölüm seç</button></div>
''')
rep(' <div id="foxAlert" hidden aria-hidden="true">',' <div id="foxAlert" hidden aria-hidden="true"><svg class="boarhead" viewBox="0 0 40 40"><path fill="#8a6148" d="M4 5 13 8Q20 5 27 8L36 5 34 16Q36 24 28 32L20 37 12 32Q4 24 6 16Z"/><path fill="#33241f" d="M14 8 17 2 20 6 23 2 26 8 22 15H18ZM5 6 11 9 7 14ZM35 6 29 9 33 14Z"/><path fill="#14100f" d="M9 15 16 18Q12 22 9 15M31 15 24 18Q28 22 31 15"/><ellipse cx="20" cy="28" rx="7.6" ry="5.6" fill="#d29a83"/><ellipse cx="17" cy="28" rx="1.6" ry="2.3" fill="#4a2a24"/><ellipse cx="23" cy="28" rx="1.6" ry="2.3" fill="#4a2a24"/><path fill="#fff6df" d="M12 32Q6 30 7 22 10 28 14 29ZM28 32Q34 30 33 22 30 28 26 29Z"/></svg>')
rep('#foxAlert .jackalhead,#foxAlert .lynxhead{position','#foxAlert .jackalhead,#foxAlert .lynxhead,#foxAlert .boarhead{position')
rep('#foxAlert .lynxhead,#foxAlert.lynx .head{display:none}','#foxAlert .boarhead,#foxAlert.boar .head{display:none}#foxAlert.boar .boarhead{display:block}#foxAlert .lynxhead,#foxAlert.lynx .head{display:none}')
rep('#foxAlert .tip{','#foxAlert .lynxhead,#foxAlert .boarhead{z-index:1}#foxAlert .tip{')
rep('      5: ["05  →  06",','      6: ["06  →  07", "Kayadan ormana", "Çanın sesi kayalardan ormana indi.", "Serin bir yağmur, ıslak ladin kokusu.", "Dere boyunda bir ışık yanıyor."],\n      5: ["05  →  06",')
rep('viewBox="0 0 360 96" aria-hidden="true"><path class="road"','viewBox="0 0 420 96" aria-hidden="true"><path class="road"')
rep('S316 58 338 50"/>','S316 58 338 50S376 36 398 40"/>',2)
rep('<g class="me"><circle r="7.5"/>','<g class="node n7" transform="translate(398 40)"><circle class="burst" r="12"/><circle r="12"/><path class="ic" d="M0-8L4.4-2.4H2.4L6 2.4H3.6L7 7H-7L-3.6 2.4H-6L-2.4-2.4H-4.4Z"/></g><g class="me"><circle r="7.5"/>')
rep('#rpTrans .node.arrive{animation:rpNodePop .5s ease-out}','#rpTrans .node.arrive>:not(.burst){animation:rpNodePop .5s ease-out}')
rep('#rpTrans .n6 .ic{','#rpTrans .n7 .ic{fill:#4d8f6a}#rpTrans .n6 .ic{')
if mode=='test':
    rep('w = old.replace("sungate", "kilim");','w = old.replace("sungate", "karaTest");')
    rep('JSON.parse(localStorage.getItem(w) || localStorage.getItem(old)','JSON.parse(localStorage.getItem(w) || localStorage.getItem(old.replace("sungate", "kilim")) || localStorage.getItem(old)')
    rep('<title>Rushpaca · Hatıra Kilimi</title>','<title>Rushpaca · Kara Orman testi</title>')
open(out,'w',encoding='utf-8').write(s)
print(mode,len(s)//1024,'KB, +',(len(s)-os.path.getsize(src))//1024)
