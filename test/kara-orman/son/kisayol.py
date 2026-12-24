# Yalniz test sayfasi: ?harita=N o bolumun giris ekranini acar, ?harita=boss dogrudan orangutan dovusune sokar.
# python3 kisayol.py <test/kara-orman/index.html>
import sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
a="PA('chooseSon',()=>i('sonIntro'));PA('startSon',()=>gA(false,8));"
assert s.count(a)==1 and 'bossBtn' not in s
b=a+"""if(!rpLockMode){
      const toBoss=()=>{sonKeep=true;gA(true,8)},btn=document.createElement('button');btn.id='bossBtn';btn.className='plain';btn.textContent='Doğrudan boss’a geç';
      BA('startSon').after(btn);PA('bossBtn',toBoss);
      const q=new URLSearchParams(location.search).get('harita'),n={2:'chooseValley',3:'chooseSnow',4:'choosePlateau',5:'chooseSalt',6:'chooseCap',7:'chooseKara',8:'chooseSon',boss:'chooseSon'}[q];
      if(n)setTimeout(()=>{BA(n).click();if(q==='boss')BA('startSon').hidden=BA('backSon').hidden=true,btn.className='primary',BA('backSon').hidden=false},60);
    }"""
open(p,'w',encoding='utf8').write(s.replace(a,b))
