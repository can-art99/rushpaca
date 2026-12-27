# Ingilizce sayacta tekil/cogul: 1 FOX, 4 FOXES (Turkce degismez)
import sys
A='iA("animal", I.chapter===8?__L("HAYVAN")'; B='__L("TAK\\u0130P\\xC7\\u0130") : __L("T\\u0130LK\\u0130")), iA("points"'; C="window.__setLang="
for p in sys.argv[1:]:
    s=open(p).read()
    for x in (A,B,C): assert s.count(x)==1,(p,x)
    s=s.replace(A,A.replace('iA("animal", ','iA("animal", __LC(')).replace(B,B.replace(')), iA(','), BA("pack").textContent)), iA('))
    s=s.replace(C,"const Q={FOX:'FOXES',LYNX:'LYNXES',WOLF:'WOLVES',BEAR:'BEARS',BOAR:'BOARS',EAGLE:'EAGLES',JACKAL:'JACKALS'},O={ANIMALS:'ANIMAL',CHASERS:'CHASER'};window.__LC=(w,n)=>!E?w:+n===1?O[w]||w:Q[w]||w;\n"+C)
    open(p,'w').write(s); print('tamam',p)
