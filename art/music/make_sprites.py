"""FluidR3_GM (CC BY 3.0, Frank Wen) notalarindan enstruman basina tek mp3 'sprite' uretir.
Her nota sabit 'slot' uzunlugunda; bas sessizligi kirpilir, sonu yumusak kapanir."""
import subprocess, numpy as np, json, os, sys
SRC='/home/claude/sf/sfrepo/FluidR3_GM'; OUT='/home/claude/music/sprites'; SR=32000
NAMES=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']
def nm(m): return NAMES[m%12]+str(m//12-1)
INST={ # ad: (klasor, notalar, slot sn, kazanc)
 'guitar':('acoustic_guitar_nylon',range(38,87,3),1.9,1.0),
 'ney':('shakuhachi',range(57,88,3),2.4,1.0),
 'pan':('pan_flute',range(60,94,3),2.2,1.0),
 'kalimba':('kalimba',range(57,94,3),1.5,1.0),
 'harp':('orchestral_harp',range(43,95,3),2.2,1.0),
 'strings':('string_ensemble_1',range(36,77,4),3.0,1.0),
 'choir':('choir_aahs',range(48,77,4),3.0,1.0),
 'bells':('tubular_bells',range(60,89,4),3.0,1.0),
 'celesta':('celesta',range(72,101,4),1.8,1.0),
 'taiko':('taiko_drum',[48,55],1.2,1.0),
}
meta={}
for k,(folder,notes,slot,gain) in INST.items():
    chunks=[]; L=int(slot*SR)
    for m in notes:
        f=f'{SRC}/{folder}-mp3/{nm(m)}.mp3'
        raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
        a=np.frombuffer(raw,np.float32).copy()
        on=np.argmax(np.abs(a)>0.004); a=a[max(0,on-16):]
        a=a[:L-int(.04*SR)]
        fade=int(.25*SR); a[-fade:]*=np.linspace(1,0,fade)**2
        seg=np.zeros(L,np.float32); seg[:len(a)]=a; chunks.append(seg)
    x=np.concatenate(chunks); x*=0.89/max(1e-6,np.abs(x).max())*gain
    wav=f'/tmp/{k}.f32'; x.astype(np.float32).tofile(wav)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i',wav,'-b:a','48k','-ar',str(SR),f'{OUT}/sf-{k}.mp3'],check=True)
    meta[k]={'notes':list(notes),'slot':slot}
    print(k,len(list(notes)),os.path.getsize(f'{OUT}/sf-{k}.mp3'))
json.dump(meta,open(f'{OUT}/meta.json','w'))
