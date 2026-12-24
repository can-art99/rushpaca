"""Aile bulusmasi: 8. bolumu olan bir sayfaya (test ya da ana oyun) yakin cekim kavusma sahnesini ve oyun sonu seceneklerini ekler.
python3 build.py GIRDI.html CIKTI.html   (test kisayollari varsa ?harita=aile de eklenir)"""
import sys,os
src,out=sys.argv[1:3]
D=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read()
assert 'function sonMap(' in s and 'cineNew' not in s
R=lambda n:open(f'{D}/src/{n}',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:110],s.count(a)); s=s.replace(a,b)
def pre(a,b): rep(a,b+a)
# --- koy: aile, ganimet, kalpler
pre('function sonMap(stage,parent){\n',R('family.js'))
rep(' const loot=mf(parent,reserve,stops,stage.camera);\n return {\n   family:',' const bare=parent.children.length,loot=mf(parent,reserve,stops,stage.camera),lootParts=parent.children.slice(bare),hearts=cineHearts(parent);\n return {\n   family:')
rep('     if(!s.complete)loot.update(s,t,collect);\n     weave(s);','     if(!s.complete)loot.update(s,t,collect);\n     for(const o of lootParts)o.visible=!s.cine;\n     hearts(s);\n     weave(s);')
rep('     if(fam){\n       const pop=','     if(s.cine)cineParents(s,mother,father,t);\n     else if(fam){\n       const pop=')
# --- akis
pre('    let sonKeep = false, sonTimer = 0;\n',R('scene.js'))
rep('let sonKeep = false, sonTimer = 0;','let sonKeep = false, sonWatch = false;')
rep('      clearTimeout(sonTimer);\n      I.chapter = 8, rpCh = 8;','      sonTidy();\n      I.chapter = 8, rpCh = 8;')
rep('''      F = sonW;
      F.reset();
      M.reset();
''','''      F = sonW;
      F.reset();
      M.reset();
      if (sonWatch) {
        I.trial = !cA.loom, rpTrialMask = 255;
        Object.assign(I, {tents: 5, calm: 9, music: 10, x: 1.1, z: -85.5, angle: Math.PI, storm: 0, rain: 0, boss: {hp: 0, phase: 2, step: 0, waves: [], bolts: [], id: 0}});
        Object.assign(I.pursuers[4], {world: I, kind: 'boss', boss: true, mode: 'calm', live: false, appear: 9, shrink: 1, flee: 1, daze: 0, hurt: 0, cd: 0, x: APE_SEAT.x, z: APE_SEAT.z, angle: 0, exitAngle: 0, from: {x: APE_SEAT.x, z: APE_SEAT.z, a: APE_SEAT.a}});
        J.set(I.x, 0, I.z);
        sonScene(true);
      }
''')
rep('''        I.notice = 3.4, I.toast = 'ANNE!  ·  BABA!';
        globalThis.rpMusicFx?.core?.boss?.('home');
        for (const [x, d] of [[-2.1, 0], [2.2, 350], [0, 750]]) setTimeout(() => M.burst('sun', x, 2.4, -98, 18, 3), d);
        sonTimer = setTimeout(() => I.chapter === 8 && I.complete && rpEndScene(7), 3300);
        return;''','''        sonScene(false);
        return;''')
rep("I.complete = true, sonKeep = false;\n","sonKeep = false;\n")
rep('(w() < .41 || I.boost && s) && K("dirt"','!B.cine && (w() < .41 || I.boost && s) && K("dirt"')
# --- oyun dongusu: sahne surerken dusman, can, dugme ve duraklatma yok
rep('_ && (X = 0), m += X, h === "enter"','_ && (X = 0), I.cine && X && (X = sonStep(X)), m += X, h === "enter"')
rep('if (WA) if (I.started || (I.notice','if (WA && !I.cine) if (I.started || (I.notice')
rep('Q.visible && M.update(I, WA ? X : 0)','I.cine && !Aw && cineKidPose(I, P.p), Q.visible && M.update(I, WA ? X : 0)')
rep('      mouth: () => w.localToWorld(A.socket(0)),','      p: A.p,\n      mouth: () => w.localToWorld(A.socket(0)),')
rep('      w.visible = vA < .43, Q.visible = !w.visible, BA("sandfade")','      sonCam(vA);\n      w.visible = vA < .43, Q.visible = !w.visible, BA("sandfade")')
rep('dA("hud", h !== "game" || !!_)','dA("hud", h !== "game" || !!_ || !!I.cine)')
rep('if (X.button !== 0 || _ || I.ended && h === "game") return;','if (X.button !== 0 || _ || (I.ended || I.cine) && h === "game") return;')
rep('h !== "game" || _ || I.ended || ((X.code','h !== "game" || _ || I.ended || I.cine || ((X.code')
rep('_ === "album" ? rpCloseAlbum() :','!_ && I.cine ? sonDone() : sonFresh && (_ === "story" || _ === "lesson") ? $() : _ === "album" ? rpCloseAlbum() :')
rep('rA(), h === "game" && I.started && !I.ended && !_ && i("options");','rA(), h === "game" && I.started && !I.ended && !I.cine && !_ && i("options");')
rep('(t(), !I.ended && !_ && i("options"))','(t(), !I.ended && !I.cine && !_ && i("options"))')
# --- bastan oyna / aileyi gor
rep('_ = X, rA(), eA(), aA.atmosphere(!X && h === "game");','_ = X, X === "story" || X === "lesson" || (sonFresh = false), rA(), eA(), aA.atmosphere(!X && h === "game");')
rep('cA.introSeen || (cA.introSeen = !0, _Q.store()), gA();','cA.introSeen || (cA.introSeen = !0, _Q.store()), sonFresh ? gA(!1, 1) : gA();')
rep('PA("play", () => cA.introSeen ? gA() : i("story"))','PA("play", () => sonFinished() ? sonAgain() : cA.introSeen ? gA() : i("story"))')
rep("      if (cA.summit) BA('play').querySelector('span').textContent = cA.loom ? 'TEKRAR OYNA' : 'MACERAYA DEVAM ET';","      if (cA.summit || sonSeen) BA('play').querySelector('span').textContent = sonFinished() ? 'BAŞTAN OYNA' : 'MACERAYA DEVAM ET';\n      BA('home').classList.toggle('fin', sonFinished()), BA('family').hidden = !sonFinished();")
rep("      PA('finalHome', $);","      PA('finalHome', $);\n      PA('sonAgain', sonAgain), PA('sonFamily', sonReplay), PA('family', sonReplay), PA('cineSkip', sonDone);")
rep("      BA('notes').hidden = idx !== 2;","      BA('notes').hidden = idx !== 2;\n      BA('sonAgain').hidden = BA('sonFamily').hidden = idx !== 7;\n      BA('tapestry').classList.toggle('fin', idx === 7);")
rep('<button class="plain" id="finalHome">Ana ekran</button>','<button class="primary" id="sonAgain" hidden>Baştan oyna</button><button class="primary" id="sonFamily" hidden>Aileyi gör</button>\n <button class="plain" id="finalHome">Ana ekran</button>')
rep('<button id="chapters" hidden>BÖLÜM SEÇ</button>','<button id="chapters" hidden>BÖLÜM SEÇ</button><button id="family" hidden>AİLEYİ GÖR</button>')
rep(' <div id="sandfade" class="layer"></div>',' <div id="cine" class="layer" hidden><i></i><i></i><p id="cineLine" aria-live="polite"></p><button id="cineSkip">Geç</button></div>\n <div id="sandfade" class="layer"></div>')
pre('</style>\n</head>','''
/* Aile sahnesi: ince kilim kenarli iki serit, alt yazi ve Gec dugmesi */
#cine{overflow:hidden}
#cine i{position:absolute;left:0;right:0;height:calc(var(--safe) + 3.4cqh);top:0;background:#14282d;translate:0 -101%;transition:translate .7s cubic-bezier(.3,0,.2,1)}
#cine i+i{top:auto;bottom:0;height:calc(var(--bottom) + 6.6cqh);translate:0 101%}
#cine.on i{translate:0 0}
#cine i::after{content:'';position:absolute;left:0;right:0;bottom:0;height:1.1cqw;background:repeating-linear-gradient(90deg,#d4512e 0 4cqw,#e9b44c 4cqw 6cqw,#1f9e98 6cqw 10cqw,#fff1d2 10cqw 12cqw)}
#cine i+i::after{bottom:auto;top:0}
#cineLine{position:absolute;left:6%;right:6%;bottom:calc(var(--bottom) + 9.4cqh);margin:0;text-align:center;font:italic 700 min(7cqw,3.7cqh)/1.2 Lora,serif;color:#fff6dc;text-shadow:0 1px 2px #14282d,0 2px 14px #14282dcc;opacity:0;translate:0 6px;transition:opacity .5s,translate .5s}
#cineLine.show{opacity:1;translate:0 0}
#cineSkip{position:absolute;right:3%;bottom:calc(var(--bottom) + .6cqh);min-width:16cqw;min-height:44px;font:italic 700 4.3cqw Barlow;letter-spacing:.06em;color:#9ce5dc;opacity:0;visibility:hidden;transition:opacity .4s}
#cineSkip.show{opacity:1;visibility:visible}
#sonFamily{background:#8ce1d7}
#veil #tapestry.fin #lastCloth{width:min(66cqw,34cqh)}
#veil #tapestry.fin .primary{margin:.5em auto 0}
#veil #tapestry.fin #lastWords{min-height:0}
#family{position:absolute;left:72%;translate:-50% 0;bottom:calc(max(var(--bottom),4.2cqh) + max(6.9cqh,43px) + 2px);font:italic 700 4.5cqw Barlow;padding:2cqw 3cqw;letter-spacing:.08em;color:#ffd98a;white-space:nowrap;text-shadow:0 2px 5px #11272b}
#home.fin #chapters{left:28%;padding:2cqw 3cqw}
''')
# --- yalniz test sayfasi
if 'bossBtn' in s:
    rep("BA('startSon').after(btn);PA('bossBtn',toBoss);","BA('startSon').after(btn);PA('bossBtn',toBoss);\n      const fam=document.createElement('button');fam.id='famBtn';fam.className='plain';fam.textContent='Aile sahnesini izle';btn.after(fam);PA('famBtn',sonReplay);")
    rep("8:'chooseSon',boss:'chooseSon'}[q];","8:'chooseSon',boss:'chooseSon',aile:'chooseSon'}[q];")
    rep("btn.className='primary',BA('backSon').hidden=false},60);","btn.className='primary',BA('backSon').hidden=false;if(q==='aile')BA('startSon').hidden=btn.hidden=true,fam.className='primary'},60);")
if 'famBtn' in s:
    # 3B acilamayan tarayicida ekran duzenine bakmak icin: ?ekran=son | ana | sahne
    i=s.rindex('</script>')+9
    s=s[:i]+'''<script>{const e=new URLSearchParams(location.search).get('ekran'),b=n=>document.getElementById(n);
if(e){b('loading').hidden=true;b('app').style.background='#5f9aa0';
if(e==='son'){b('home').hidden=true;b('veil').classList.remove('hide');for(const n of ['tapestry','sonAgain','sonFamily'])b(n).hidden=false;for(const n of ['goPlateau','notes'])b(n).hidden=true;b('tapestry').classList.add('fin');b('tapestry').querySelector('h2').textContent='Annemin Tezgâhı';b('finishLabel').textContent='HATIRA KİLİMİ　·　8 / 8';b('lastTitle').textContent='Fırtınadan Önce';b('lastWords').innerHTML='Annem kilimi bitirdi, babam çanı taktı.<br>Fırtınadan önceki gibi, hep birlikteyiz.<br>Hatıra Kilimi tamamlandı.'}
if(e==='ana'){b('home').classList.add('fin');b('chapters').hidden=b('family').hidden=false;b('play').querySelector('span').textContent='BAŞTAN OYNA';b('skillStatus').textContent='AÇIK';b('skillDetail').textContent='Hatıra Kilimi · 8/8 · Aile bir arada.'}
if(e==='sahne'){b('home').hidden=true;b('cine').hidden=false;b('cine').classList.add('on');b('cineLine').textContent='Artık hep birlikteyiz.';b('cineLine').classList.add('show');b('cineSkip').classList.add('show')}
}}</script>'''+s[i:]
open(out,'w',encoding='utf-8').write(s)
print('aile',len(s)//1024,'KB')
