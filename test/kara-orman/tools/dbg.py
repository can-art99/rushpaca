x='      SQ(), rpAimHud(), rpGateHud(),'
h=open('/tmp/kara.html').read();assert h.count(x)==1
import os;os.makedirs('/tmp/karadbg/test',exist_ok=True)
h=h.replace(x,'      globalThis.__I = I; globalThis.__r = L.renderer; globalThis.__gA = gA; globalThis.__w = karaWater; globalThis.__core = rpMusicCore; globalThis.__S = {qE, mE, W: () => karaW, Sp: () => rpSaltW, C: () => capW};\n'+x)
open('/tmp/karadbg/test/index.html','w').write(h)
