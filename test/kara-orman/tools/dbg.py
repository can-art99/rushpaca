x='      SQ(), rpAimHud(), rpGateHud(),'
h=open('/tmp/kara.html').read();assert h.count(x)==1
import os;os.makedirs('/tmp/karadbg/test',exist_ok=True)
h=h.replace(x,'      globalThis.__I = I; globalThis.__boss = typeof bossSpit === "undefined" ? 0 : (I, e, P) => bossSpit(I, e, P, FA); globalThis.__W8 = typeof sonW === "undefined" ? 0 : () => sonW; globalThis.__r = L.renderer; globalThis.__gA = gA; globalThis.__w = karaWater; globalThis.__core = rpMusicCore; globalThis.__S = {jE, Z: typeof sonRoute === "undefined" ? 0 : sonRoute, qE, mE, W: () => karaW, Sp: () => rpSaltW, C: () => capW};\n'+x)
open('/tmp/karadbg/test/index.html','w').write(h)
