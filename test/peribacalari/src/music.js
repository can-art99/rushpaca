    // ---- Arka plan muzigi (rpMusicCore: Web Audio ile uretilir, dosya yok) ----
// Rushpaca adaptive music. Pure Web Audio synthesis, no files.
// rpMusicCore(ctx,dest) -> {schedule(until), theme(n,t), intensity(x,t), level(x,t)}
// ---- Muzik v2: gercek enstruman ornekleri (FluidR3_GM, CC BY 3.0, Frank Wen) + sentez yedegi ----
// Her enstruman tek mp3 "sprite": notalar sabit araliklarla dizili. Yuklenene kadar eski sentez sesler calar.
// @asset instruments
function rpMusicCore(ctx,dest){
 const mtof=m=>440*Math.pow(2,(m-69)/12);
 const master=ctx.createGain();master.gain.value=0;master.connect(dest);
 const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.connect(master);
 // YANKI/gecislerde muzigi bogan alcak geciren filtre
 const duck=ctx.createBiquadFilter();duck.type='lowpass';duck.frequency.value=18000;duck.Q.value=.7;duck.connect(comp);
 const base=ctx.createGain(),chase=ctx.createGain();chase.gain.value=0;base.connect(duck);chase.connect(duck);
 // efekt yolu: muzik seviyesinden bagimsiz (gecis ve YANKI sesleri muzik kisikken de duyulur)
 const fxOut=ctx.createGain();fxOut.gain.value=.4;fxOut.connect(dest);
 const rev=ctx.createConvolver(),wet=ctx.createGain();wet.gain.value=.32;
 {const len=Math.floor(ctx.sampleRate*2.6),b=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let s=7+c*13;for(let i=0;i<len;i++){s=(s*16807)%2147483647;d[i]=((s/2147483647)*2-1)*Math.pow(1-i/len,3.2)}}
  rev.buffer=b}
 wet.connect(rev);rev.connect(comp);
 const fxWet=ctx.createGain();fxWet.gain.value=.5;const fxRev=ctx.createConvolver();fxRev.buffer=rev.buffer;fxWet.connect(fxRev);fxRev.connect(fxOut);
 // YANKI icin gercek eko: iki yana atilan geri beslemeli gecikme
 const echoIn=ctx.createGain();echoIn.connect(fxOut);
 {const mk=(time,pan)=>{const d=ctx.createDelay(1.5),fb=ctx.createGain(),lp=ctx.createBiquadFilter(),p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
   d.delayTime.value=time;fb.gain.value=.48;lp.type='lowpass';lp.frequency.value=2600;
   echoIn.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(p);if(p.pan)p.pan.value=pan;p.connect(fxOut);p.connect(fxWet)};
  mk(.33,-.55);mk(.5,.55)}
 const noise=(()=>{const n=ctx.sampleRate,b=ctx.createBuffer(1,n,n),d=b.getChannelData(0);let s=99;for(let i=0;i<n;i++){s=(s*16807)%2147483647;d[i]=(s/2147483647)*2-1}return b})();
 function env(g,t,a,peak,dec,hold=0){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);if(hold)g.gain.setValueAtTime(peak,t+a+hold);g.gain.exponentialRampToValueAtTime(.0001,t+a+hold+dec);}
 function vca(bus,send,wetBus=wet){const g=ctx.createGain();g.connect(bus);if(send){const s=ctx.createGain();s.gain.value=send;g.connect(s);s.connect(wetBus)}return g}
 function osc(type,f,t,end,to){const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(end);return o}
 function noiseSrc(t,end,to){const s=ctx.createBufferSource();s.buffer=noise;s.loop=true;s.connect(to);s.start(t,Math.random()*.5);s.stop(end);return s}
 // ---- ornek yukleyici ----
 const SF={};
 for(const k in RP_SF){const [b64,first,step,count,slot]=RP_SF[k];SF[k]={first,step,count,slot,buf:null,off:0};
  try{const bytes=Uint8Array.from(atob(b64),q=>q.charCodeAt(0));
   const ok=buf=>{const d=buf.getChannelData(0);let i=0;const lim=Math.min(d.length,Math.floor(buf.sampleRate*.25));while(i<lim&&Math.abs(d[i])<.004)i++;
     SF[k].off=Math.max(0,i-16)/buf.sampleRate;SF[k].buf=buf};
   const p=ctx.decodeAudioData(bytes.buffer,ok,()=>{});if(p&&p.catch)p.catch(()=>{})}catch(e){}}
 const SFX={};
 for(const k in RP_SFX){try{const bytes=Uint8Array.from(atob(RP_SFX[k]),q=>q.charCodeAt(0));const p=ctx.decodeAudioData(bytes.buffer,b=>{SFX[k]=b},()=>{});if(p&&p.catch)p.catch(()=>{})}catch(e){}}
 // kayitli sesi uzaklik hissiyle cal: uzaktaysa kisik, boguk ve daha cok yankili
 function sfx(name,t,pan,v,far=.5,rate=1){const b=SFX[name];if(!b)return false;
  const src=ctx.createBufferSource();src.buffer=b;src.playbackRate.value=rate;
  const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200+9000*(1-far);
  const g=ctx.createGain();g.gain.value=Math.min(1.6,v*1.55);const p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();if(p.pan)p.pan.value=pan;
  const s=ctx.createGain();s.gain.value=.25+.7*far;
  src.connect(lp);lp.connect(g);g.connect(p);p.connect(dest);p.connect(s);s.connect(fxWet);src.start(t);return true}
 function smp(name,bus,t,m,v,dur=0,send=.25,rel=.35,wetBus=wet,pan=0){
  const S=SF[name];if(!S||!S.buf)return false;
  const k=Math.max(0,Math.min(S.count-1,Math.round((m-S.first)/S.step))),root=S.first+k*S.step,rate=Math.pow(2,(m-root)/12);
  const src=ctx.createBufferSource();src.buffer=S.buf;src.playbackRate.value=rate;
  let g=vca(bus,send,wetBus);
  if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;p.connect(g);src.connect(p)}else src.connect(g);
  const full=(S.slot-.06)/rate,len=dur?Math.min(full,dur+rel):full;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);
  if(dur&&len<full){g.gain.setValueAtTime(v,t+Math.max(.01,len-rel));g.gain.linearRampToValueAtTime(0,t+len)}
  else{g.gain.setValueAtTime(v,t+len-.12);g.gain.linearRampToValueAtTime(0,t+len)}
  src.start(t,S.off+k*S.slot);src.stop(t+len+.02);return true}
 const I={
  pluck(bus,t,m,v=.3,send=.25){ // ud/saz: once gitar ornegi
   if(smp('guitar',bus,t,m,v*1.25,0,send))return;
   const g=vca(bus,send),f=ctx.createBiquadFilter();f.type='lowpass';f.Q.value=3;f.connect(g);
   f.frequency.setValueAtTime(4200,t);f.frequency.exponentialRampToValueAtTime(520,t+.32);
   osc('sawtooth',mtof(m),t,t+1.3,f);osc('square',mtof(m)*1.004,t,t+1.3,f).detune.value=6;
   env(g,t,.004,v*.5,1.1)},
  doum(bus,t,v=.6){const g=vca(bus,.06),o=osc('sine',150,t,t+.45,g);o.frequency.exponentialRampToValueAtTime(52,t+.2);env(g,t,.003,v,.4)},
  tek(bus,t,v=.35){const g=vca(bus,.1),f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=3200;f.Q.value=1.3;f.connect(g);noiseSrc(t,t+.12,f);
   const g2=vca(bus,0);osc('sine',420,t,t+.08,g2);env(g2,t,.001,v*.35,.05);env(g,t,.001,v,.07)},
  clap(bus,t,v=.3){const g=vca(bus,.22),f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=.9;f.connect(g);noiseSrc(t,t+.3,f);
   g.gain.setValueAtTime(0,t);for(let k=0;k<3;k++){g.gain.setValueAtTime(v,t+k*.011);g.gain.exponentialRampToValueAtTime(.02,t+k*.011+.009)}g.gain.setValueAtTime(v*.8,t+.034);g.gain.exponentialRampToValueAtTime(.0001,t+.2)},
  pad(bus,t,notes,dur,v=.12,cut=900,send=.4){ // yaylilar
   if(SF.strings.buf){for(const m of notes)smp('strings',bus,t,m,v*1.6/notes.length+.02,dur,send,.9);return}
   const g=vca(bus,send),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;f.Q.value=.6;f.connect(g);
   for(const m of notes)for(const dt of [-8,8]){const o=osc('sawtooth',mtof(m),t,t+dur+2,f);o.detune.value=dt}
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/notes.length,t+Math.min(1.2,dur*.4));g.gain.setValueAtTime(v/notes.length,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+1.6)},
  kalimba(bus,t,m,v=.25){if(smp('kalimba',bus,t,m,v*1.3,0,.35))return;
   const g=vca(bus,.35),g2=vca(bus,.2);osc('sine',mtof(m),t,t+1.8,g);osc('sine',mtof(m)*5.4,t,t+.4,g2);env(g,t,.002,v,1.5);env(g2,t,.001,v*.18,.22)},
  ney(bus,t,m,dur,v=.16){if(smp('ney',bus,t,m,v*1.9,dur,.5,.45))return;
   const g=vca(bus,.5),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=2400;f.connect(g);
   const o=osc('triangle',mtof(m),t,t+dur+.6,f),lfo=ctx.createOscillator(),ld=ctx.createGain();lfo.frequency.value=5.2;ld.gain.setValueAtTime(0,t);ld.gain.linearRampToValueAtTime(mtof(m)*.006,t+dur*.5);
   lfo.connect(ld);ld.connect(o.frequency);lfo.start(t);lfo.stop(t+dur+.6);
   const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=mtof(m)*2;b.Q.value=2;const bg=ctx.createGain();bg.gain.value=.35;b.connect(bg);bg.connect(f);noiseSrc(t,t+dur+.6,b);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.14);g.gain.setValueAtTime(v*.9,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+.45)},
  pan(bus,t,m,dur,v=.16){if(smp('pan',bus,t,m,v*1.7,dur,.5,.4))return;I.ney(bus,t,m,dur,v)},
  harp(bus,t,m,v=.2){if(smp('harp',bus,t,m,v,0,.4))return;I.kalimba(bus,t,m,v*.8)},
  bell(bus,t,m,v=.2,len=3){
   if(m>=86?smp('celesta',bus,t,m,v*1.5,0,.5):smp('bells',bus,t,m,v*1.25,0,.5))return;
   const parts=[[1,1,len],[2.76,.38,len*.5],[5.4,.18,len*.25],[8.93,.07,len*.12]];
   for(const [r,a,d] of parts){const g=vca(bus,.5);osc('sine',mtof(m)*r,t,t+d+.1,g);env(g,t,.002,v*a,d)}},
  choir(bus,t,notes,dur,v=.1){
   if(SF.choir.buf){for(const m of notes)smp('choir',bus,t,m,v*2/notes.length+.03,dur,.6,1.1);return}
   const g=vca(bus,.6),f1=ctx.createBiquadFilter(),f2=ctx.createBiquadFilter();f1.type='bandpass';f1.frequency.value=750;f1.Q.value=1.6;f2.type='bandpass';f2.frequency.value=1150;f2.Q.value=2.2;
   const mix=ctx.createGain();mix.gain.value=1.4;f1.connect(mix);f2.connect(mix);mix.connect(g);
   for(const m of notes)for(const dt of [-11,0,11]){const o=osc('sawtooth',mtof(m),t,t+dur+2.2,f1);o.detune.value=dt;o.connect(f2)}
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/notes.length,t+1.6);g.gain.setValueAtTime(v/notes.length,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+2)},
  bass(bus,t,m,dur,v=.3){const g=vca(bus,.03),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=420;f.connect(g);osc('triangle',mtof(m),t,t+dur+.3,f);osc('sine',mtof(m),t,t+dur+.3,g);env(g,t,.006,v,dur+.2)},
  kick(bus,t,v=.6){const g=vca(bus,0),o=osc('sine',120,t,t+.4,g);o.frequency.exponentialRampToValueAtTime(42,t+.16);env(g,t,.002,v,.32)},
  shaker(bus,t,v=.12){const g=vca(bus,.1),f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=6500;f.connect(g);noiseSrc(t,t+.1,f);env(g,t,.008,v,.05)},
  taiko(bus,t,v=.7){if(smp('taiko',bus,t,48,v*1.1,0,.25))return;
   const g=vca(bus,.25),o=osc('sine',88,t,t+.7,g);o.frequency.exponentialRampToValueAtTime(46,t+.35);env(g,t,.003,v,.6);
   const g2=vca(bus,.2),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=380;f.connect(g2);noiseSrc(t,t+.2,f);env(g2,t,.002,v*.5,.12)},
  whoosh(bus,t,dur=1.3,v=.25,lo=260,hi=3400){const g=vca(bus,.4,fxWet),f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=1.4;f.connect(g);
   f.frequency.setValueAtTime(lo,t);f.frequency.exponentialRampToValueAtTime(hi,t+dur*.55);f.frequency.exponentialRampToValueAtTime(lo*1.6,t+dur);noiseSrc(t,t+dur+.1,f);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*.45);g.gain.linearRampToValueAtTime(0,t+dur)}
 };
 const _=null;
 // ---------- 01 Col: Hicaz (D), ud gibi gitar + darbuka + yaylı dem + ney karsi ezgi ----------
 const hicaz=[62,63,66,67,69,70,72,74,75,78,79];
 const dPh=[[0,_,2,_,3,_,4,_,3,_,2,1,2,_,_,_],[4,_,5,_,4,3,2,_,3,_,2,_,1,_,0,_],[7,_,_,6,5,_,4,_,5,4,3,_,2,_,_,_],[2,3,4,_,3,2,1,_,2,_,1,_,0,_,_,_]];
 const dOrder=[0,1,0,3,2,1,2,3];
 const dNey={4:[[0,69,8],[8,70,4],[12,69,4]],5:[[0,67,12],[12,66,4]],6:[[0,63,8],[8,66,8]],7:[[0,62,15]]};
 // ---------- 02 Sisli Vadi: D dorian, kalimba + ney + arp + pan flut cevabi ----------
 const vCh=[[50,62,65,69],[48,60,64,67],[46,58,62,65],[48,60,64,67]];
 const vNey={4:[[0,69,8],[8,67,4],[12,65,4]],5:[[0,64,12],[12,62,4]],6:[[0,65,8],[8,67,8]],7:[[0,69,14]],12:[[0,72,6],[6,74,2],[8,72,4],[12,69,4]],13:[[0,67,16]],14:[[0,65,6],[6,64,2],[8,62,8]],15:[[0,62,14]]};
 const vPan={9:[[0,74,4],[4,72,2],[6,69,2],[8,67,8]],10:[[0,69,4],[4,72,4],[8,74,6],[14,76,2]],11:[[0,74,12]]};
 // ---------- 03 Karli Daglar: A minor, can + koro + celesta + pan flut ----------
 const sCh=[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]];
 const sPent=[81,84,86,88,91,93,96];
 const sPan={4:[[0,76,8],[8,79,8]],5:[[0,81,12],[12,79,4]],6:[[0,76,8],[8,74,8]],7:[[0,76,15]]};
 // ---------- 04 Bulut Yaylasi: E minor, kaval (pan) + arp + yaylilar + hafif davul/zil ----------
 const yCh=[[40,52,55,59],[36,52,55,60],[38,50,54,57],[35,51,54,59]];
 const yKav={0:[[0,76,6],[6,74,2],[8,71,8]],1:[[0,72,4],[4,71,4],[8,69,8]],2:[[0,74,6],[6,76,2],[8,78,8]],3:[[0,75,4],[4,71,12]],
  8:[[0,79,4],[4,78,4],[8,76,8]],9:[[0,76,6],[6,74,2],[8,72,8]],10:[[0,74,4],[4,72,4],[8,69,4],[12,71,4]],11:[[0,71,15]]};
 // ---------- 05 Tuz Gölü: D hicaz, baglama (pluck) + ney (pan) + pad + darbuka ----------
 const tCh=[[38,50,54,57],[38,50,54,57],[43,55,58,62],[45,57,61,64]];
 const tNey={0:[[0,69,6],[6,70,2],[8,66,8]],1:[[0,67,4],[4,66,4],[8,63,8]],2:[[0,62,12]],3:[[4,63,4],[8,66,4],[12,69,4]],
  4:[[0,74,6],[6,72,2],[8,70,8]],5:[[0,69,4],[4,70,4],[8,66,8]],6:[[0,67,4],[4,66,4],[8,63,4],[12,62,4]],7:[[0,62,14]]};
 const themes=[null,
  {bpm:112,bars:8,play(bar,s,t,d){
    const B=base,C=chase,ph=dPh[dOrder[bar%8]][s];
    if(s===0)I.pad(B,t,bar%2?[45,50,57]:[38,45,50],d*16,.08,700);
    if(ph!==null)I.pluck(B,t,hicaz[ph],.24);
    if(s===0)I.pluck(B,t,50,.2,.1);if(s===8&&bar%2)I.pluck(B,t,45,.17,.1);
    const n=dNey[bar%8];if(n)for(const [st,m,len] of n)if(st===s)I.ney(B,t,m,len*d,.12);
    if(s===0||s===8)I.doum(B,t,.5);if(s===2||s===6||s===12)I.tek(B,t,.22);
    if(s%2===1)I.tek(C,t,.1+(s%4===3?.06:0));if(s===4||s===12)I.clap(C,t,.32);if(s===10||s===14)I.doum(C,t,.45);
    if(s%2===0)I.pluck(C,t,[50,50,53,50,55,50,53,57][(s>>1)%8]-12,.15,.05);
  }},
  {bpm:94,bars:16,play(bar,s,t,d){
    const B=base,C=chase,ch=vCh[bar%4];
    if(s===0){I.pad(B,t,ch.slice(1),d*16,.09,1100,.5);I.bass(B,t,ch[0],d*14,.22)}
    if(s===0&&bar%4===0)for(let k=0;k<4;k++)I.harp(B,t+k*d*.5,ch[k]+12,.14-k*.015);
    if(s%2===0){const arp=[1,2,3,2,1,2,3,2][(s>>1)];I.kalimba(B,t,ch[arp]+12,.14+(s===0?.05:0))}
    const n=vNey[bar%16];if(n)for(const [st,m,len] of n)if(st===s)I.ney(B,t,m,len*d);
    const p=vPan[bar%16];if(p)for(const [st,m,len] of p)if(st===s)I.pan(B,t,m,len*d,.12);
    if(s===0||s===8||(s===6&&bar%2))I.kick(C,t,.5);if(s%2===0)I.shaker(C,t,.08+(s%4===2?.05:0));
    if(s%4===2)I.bass(C,t,ch[0],d*1.5,.2);if(s===4||s===12)I.clap(C,t,.14);
  }},
  {bpm:76,bars:8,play(bar,s,t,d){
    const B=base,C=chase,ch=sCh[bar%4];
    if(s===0){I.choir(B,t,ch.slice(1),d*16,.09);I.bass(B,t,ch[0],d*15,.14);I.pad(B,t,[ch[0]],d*16,.06,600,.3)}
    const seed=(bar*7+s*3)%11;
    if((s===0||s===6||s===10)&&!(bar%2&&s===6))I.bell(B,t,sPent[(bar*2+s+seed)%5]+(s===0?-12:0),.1,3.2);
    if(s%4===2&&bar%4===3)I.bell(B,t,sPent[(s>>2)+2]+12,.05,1.5);
    const p=sPan[bar%8];if(p)for(const [st,m,len] of p)if(st===s)I.pan(B,t,m,len*d,.1);
    if(s===0||s===6||(s===8&&bar%2)||s===11)I.taiko(C,t,s===0?.6:.4);
    if(s%2===0)I.bass(C,t,ch[0]+12,d*1.2,.12);if(s%4===0)I.bell(C,t,93+(s===8?3:0),.04,.6);
  }},
  {bpm:100,bars:16,play(bar,s,t,d){
    const B=base,C=chase,ch=yCh[bar%4];
    if(s===0){I.pad(B,t,ch.slice(1),d*16,.08,1000,.45);I.bass(B,t,ch[0],d*14,.2)}
    if(s%2===0){const arp=[1,2,3,2,1,3,2,3][(s>>1)];I.harp(B,t,ch[arp]+12,.11+(s===0?.04:0))}
    if(s===10&&bar%2)I.harp(B,t,ch[3]+24,.06);
    const k=yKav[bar%16];if(k)for(const [st,m,len] of k)if(st===s)I.pan(B,t,m,len*d,.12);
    if(s===0||s===8)I.doum(B,t,.32);if(s===12&&bar%2)I.tek(B,t,.12);
    if(s===0||s===10)I.kick(C,t,.45);if(s%2===0)I.shaker(C,t,.07+(s%4===2?.04:0));if(s===4||s===12)I.tek(C,t,.2);
    if(s%4===2)I.pluck(C,t,ch[0]+12,.13,.05);
  }},
  {bpm:92,bars:16,play(bar,s,t,d){
    const B=base,C=chase,ch=tCh[bar%4];
    if(s===0){I.pad(B,t,ch.slice(1),d*16,.07,900,.45);I.bass(B,t,ch[0],d*12,.2)}
    const sc=[62,63,66,67,69,70,72,74];
    if(s%2===0){const k=[0,2,4,2,1,2,0,4][(s>>1)];I.pluck(B,t,(s===0?ch[1]:sc[k]),.12+(s===0?.04:0),.06)}
    const n=tNey[bar%8];if(bar%16>=8&&n)for(const [st,m,len] of n)if(st===s)I.pan(B,t,m,len*d,.11);
    if(s===0||s===6||s===10)I.doum(B,t,s===0?.34:.24);if(s===4||s===12)I.tek(B,t,.16);if(s===14&&bar%2)I.tek(B,t,.09);
    if(s===0||s===8)I.kick(C,t,.4);if(s%2===1)I.shaker(C,t,.05);if(s===4||s===12)I.tek(C,t,.2);
    if(s===8&&bar%4===3)I.harp(C,t,ch[3]+12,.08);
  }}
 ,{bpm:104,bars:8,play(bar,s,t,d){
 const tones=[62,63,66,67,69,70,72,74,75,78],k=[[0,2,4,7,6,5,4,2],[3,4,5,8,7,5,4,3],[4,5,7,9,8,7,5,4],[3,2,1,2,4,2,1,0]][bar%4];
 if(s%2===0){let n=tones[k[s/2]];I.pluck(base,t,n,.16,.082);I.harp(base,t+.014,n,.09);if(s%4===2)I.pluck(base,t+d*.62,n+12,.058,.04)}
 if(s===0)I.pad(base,t,[38,45,50+bar%2],d*16,.06,680);
 if([0,6,10].includes(s))I.doum(base,t,.34);if([3,4,12,14].includes(s))I.tek(base,t,.18);if(s%2)I.shaker(chase,t,.067)
 }}
 ];
 const KEYS=[null,[62,66,69,74,78,81],[62,65,69,72,74,77],[57,60,64,69,72,76],[64,67,71,76,79,83],[62,63,66,69,74,75]];
 let th=1,step=0,next=0,pending=0,lvl=0,hold=0;
 return {
  get ctx(){return ctx},
  schedule(until){
   if(!next||next<ctx.currentTime-.25)next=ctx.currentTime+.06; // arka plandan donuste birikmis notalar calinmasin
   while(next<until){
    const T=themes[th],d=60/T.bpm/4,bar=Math.floor(step/16)%T.bars,s=step%16;
    if(s===0&&pending){th=pending;pending=0;step=0;master.gain.setTargetAtTime(next<hold?lvl*.18:lvl,next,.6);if(next<hold)master.gain.setTargetAtTime(lvl,hold-.4,.8);continue}
    try{T.play(bar,s,next,d)}catch(e){}
    next+=d;step++;
   }
  },
  theme(n,t=ctx.currentTime){
   n=Math.max(1,Math.min(6,n|0));if(n===(pending||th))return;
   if(n===th){pending=0;master.gain.setTargetAtTime(lvl,t,.5);return}
   pending=n;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(0,t,.3);
  },
  intensity(x,t=ctx.currentTime){chase.gain.setTargetAtTime(x,t,.7)},
  level(x,t=ctx.currentTime){lvl=x;fxOut.gain.setTargetAtTime(x*.8,t,.3);if(t<hold)return;if(!pending||pending===th)master.gain.setTargetAtTime(x,t,.5)},
  reset(){next=0;step=0},
  // Bolum gecisi: kilim dokunurken firca sesi, sonraki bolumun gamindan arp, her satira bir cinlama, sonunda ezgi
  sting(kind,t=ctx.currentTime+.05){
   const k=kind===4?5:kind===3?4:kind===2?3:2,sc=KEYS[k];
   hold=t+6;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(lvl*.18,t,.25);master.gain.setTargetAtTime(lvl,t+5.6,.8);
   I.whoosh(fxOut,t,1.25,.22);I.whoosh(fxOut,t+5.7,.9,.12,400,2200);
   for(let i=0;i<10;i++)I.harp(fxOut,t+.1+i*.085,sc[i%6]+12*Math.floor(i/6)-12,.16-i*.006);
   [1.9,2.9,3.9].forEach((x,i)=>I.bell(fxOut,t+x,sc[[3,4,5][i]]+12,.07));
   if(kind===4){I.pluck(fxOut,t+1.1,62,.16,.12);I.pluck(fxOut,t+1.4,63,.14,.1);I.pluck(fxOut,t+1.7,66,.16,.12);I.pan(fxOut,t+2.2,69,1.4,.15);I.pan(fxOut,t+3.7,67,.5,.12);I.pan(fxOut,t+4.2,66,1.6,.14);I.pad(fxOut,t+4.4,[50,57,62],1.8,.1,900,.5)}
   else if(kind===3){I.pan(fxOut,t+1.2,71,.9,.16);I.pan(fxOut,t+2.1,74,.6,.14);I.pan(fxOut,t+2.7,76,1.8,.16);I.harp(fxOut,t+4.6,52,.2);I.pad(fxOut,t+4.4,[52,59,64],1.8,.1,1000,.5);this.cry(.5,.12,t+3.4)}
   else if(kind===2){I.pan(fxOut,t+1.2,69,.9,.16);I.pan(fxOut,t+2.1,72,.6,.14);I.pan(fxOut,t+2.7,76,1.8,.16);I.bell(fxOut,t+4.6,57,.16);I.choir(fxOut,t+4.4,[57,64,69],1.8,.1)}
   else{I.ney(fxOut,t+1.2,62,.9,.16);I.ney(fxOut,t+2.1,65,.6,.14);I.ney(fxOut,t+2.7,69,1.8,.16);I.harp(fxOut,t+4.6,50,.2);I.pad(fxOut,t+4.4,[50,57,62],1.8,.1,900,.5)}
  },
  lynx(pan){
   const t=ctx.currentTime,p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain(),b=ctx.createBiquadFilter(),g=ctx.createGain(),o=ctx.createOscillator(),l=ctx.createOscillator(),m=ctx.createGain();
   if(p.pan)p.pan.value=pan;b.type='lowpass';b.frequency.value=530;o.type='sawtooth';o.frequency.setValueAtTime(122,t);o.frequency.exponentialRampToValueAtTime(50,t+.58);
   l.frequency.value=28;m.gain.value=19;l.connect(m);m.connect(o.frequency);o.connect(b);noiseSrc(t,t+.62,b);b.connect(g);g.connect(p);p.connect(fxOut);p.connect(fxWet);
   g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.19,t+.08);g.gain.exponentialRampToValueAtTime(.001,t+.62);
   for(const osc of [o,l]){osc.start(t);osc.stop(t+.63)}
  },
  chime(){for(const [i,n] of [81,81,74].entries())for(let j=0;j<4;j++)I.harp(fxOut,ctx.currentTime+i*.26+j*.156,n,.23*Math.pow(.42,j))},
  // Uzak kurt ulumasi: yukselen, titreyen, yavasca dusen ses + nefes
  howl(pan=0,v=.18,t=ctx.currentTime+.05,far=.6){
   if(sfx('howl',t,pan,v*3.2,far,.94+Math.random()*.12))return;
   const p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();if(p.pan)p.pan.value=pan;
   const g=ctx.createGain(),s=ctx.createGain();s.gain.value=.7;g.connect(p);p.connect(fxOut);p.connect(s);s.connect(fxWet);
   const f0=380+Math.random()*60,dur=2.6+Math.random()*.8,o=ctx.createOscillator(),o2=ctx.createOscillator(),g2=ctx.createGain();
   o.type='sine';o2.type='triangle';g2.gain.value=.18;
   for(const x of [o,o2]){const fr=x.frequency,m=x===o2?2:1;fr.setValueAtTime(f0*.82*m,t);fr.exponentialRampToValueAtTime(f0*1.42*m,t+.55);fr.setValueAtTime(f0*1.42*m,t+dur*.62);fr.exponentialRampToValueAtTime(f0*.9*m,t+dur)}
   const lfo=ctx.createOscillator(),ld=ctx.createGain();lfo.frequency.value=5.5;ld.gain.setValueAtTime(0,t);ld.gain.linearRampToValueAtTime(f0*.018,t+.8);lfo.connect(ld);ld.connect(o.frequency);
   o.connect(g);o2.connect(g2);g2.connect(g);
   const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=f0*1.3;b.Q.value=3;const bg=ctx.createGain();bg.gain.value=.25;b.connect(bg);bg.connect(g);noiseSrc(t,t+dur+.2,b);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.35);g.gain.setValueAtTime(v*.95,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur);
   for(const x of [o,o2,lfo]){x.start(t);x.stop(t+dur+.1)}
  },
  // Cakal surusu: uzaktan koro, yakindan kisa havlama
  jackal(pan=0,v=.2,t=ctx.currentTime+.05,far=.6){sfx('jackal',t,pan,v*2.2,far,.94+Math.random()*.12)},
  yip(pan=0,v=.2,t=ctx.currentTime+.02){sfx('yip',t,pan,v*2.2,.15,.95+Math.random()*.15)},
  // Kartal cigligi: tiz, titreyen, asagi kayan iki kisa haykiris
  cry(pan=0,v=.18,t=ctx.currentTime+.05,far=.4){
   if(sfx('cry',t,pan,v*2.6,far,.95+Math.random()*.1))return;
   const p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();if(p.pan)p.pan.value=pan;
   const g=ctx.createGain(),s=ctx.createGain();s.gain.value=.6;g.connect(p);p.connect(fxOut);p.connect(s);s.connect(fxWet);
   for(const [o0,len,f0] of [[0,.42,2900],[.5,.75,2700]]){
    const at=t+o0,o=ctx.createOscillator(),o2=ctx.createOscillator(),g2=ctx.createGain(),gg=ctx.createGain();
    o.type='sawtooth';o2.type='sine';g2.gain.value=.5;gg.connect(g);
    const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f0;bp.Q.value=2.2;bp.connect(gg);
    for(const x of [o,o2]){x.frequency.setValueAtTime(f0*1.05,at);x.frequency.linearRampToValueAtTime(f0*1.18,at+len*.15);x.frequency.exponentialRampToValueAtTime(f0*.62,at+len)}
    const lfo=ctx.createOscillator(),ld=ctx.createGain();lfo.frequency.value=31;ld.gain.value=f0*.035;lfo.connect(ld);ld.connect(o.frequency);ld.connect(o2.frequency);
    o.connect(bp);o2.connect(g2);g2.connect(gg);
    gg.gain.setValueAtTime(0,at);gg.gain.linearRampToValueAtTime(v,at+.03);gg.gain.setValueAtTime(v*.8,at+len*.5);gg.gain.linearRampToValueAtTime(0,at+len);
    for(const x of [o,o2,lfo]){x.start(at);x.stop(at+len+.05)}
   }
  },
  // Uzak ayi homurtusu: alcak, titresimli hirlama
  growl(pan=0,v=.22,t=ctx.currentTime+.05,far=.5){
   if(sfx('growl',t,pan,v*3,far,.9+Math.random()*.15))return;
   const p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();if(p.pan)p.pan.value=pan;
   const g=ctx.createGain(),s=ctx.createGain();s.gain.value=.5;g.connect(p);p.connect(fxOut);p.connect(s);s.connect(fxWet);
   const dur=1.3+Math.random()*.5,lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(260,t);lp.frequency.linearRampToValueAtTime(520,t+dur*.4);lp.frequency.linearRampToValueAtTime(220,t+dur);lp.Q.value=4;lp.connect(g);
   const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(72,t);o.frequency.linearRampToValueAtTime(96,t+dur*.4);o.frequency.linearRampToValueAtTime(64,t+dur);o.connect(lp);
   noiseSrc(t,t+dur,lp);
   const am=ctx.createOscillator(),ad=ctx.createGain();am.frequency.value=23;ad.gain.value=v*.45;am.connect(ad);ad.connect(g.gain);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.6,t+.18);g.gain.setValueAtTime(v*.6,t+dur*.6);g.gain.linearRampToValueAtTime(0,t+dur);
   for(const x of [o,am]){x.start(t);x.stop(t+dur+.05)}
  },
  // YANKI: alcak tok vurus + can, iki yana yansiyan eko; muzik bir an bogulup geri acilir
  echo(pings,t=ctx.currentTime+.02){
   duck.frequency.cancelScheduledValues(t);duck.frequency.setValueAtTime(18000,t);duck.frequency.exponentialRampToValueAtTime(650,t+.12);duck.frequency.setTargetAtTime(18000,t+.7,.55);
   I.taiko(echoIn,t,.5);I.bell(echoIn,t+.02,th===3?57:62,.2);I.bell(echoIn,t+.02,(th===3?57:62)+19,.06);
   I.whoosh(fxOut,t,.9,.1,1800,7000);
   for(const p of pings||[]){
    const at=t+p.delay;
    if(p.kind==='relic')smp('celesta',fxOut,at,p.note,.22,0,.6,.35,fxWet,p.pan)||I.bell(fxOut,at,p.note,.08,1.2);
    else smp('kalimba',fxOut,at,p.note,.16,0,.4,.35,fxWet,p.pan)||I.tek(fxOut,at,.2);
   }
  }
 };
}

const rpMusicFx={core:null,amb:0,yip(pan,v){try{this.core&&this.core.yip(pan,v)}catch(e){}},cry(pan,v){try{this.core&&this.core.cry(pan,v)}catch(e){}},growlNear(pan,v){try{this.core&&this.core.growl(pan,v,undefined,.15)}catch(e){}},sting(k){try{this.core&&this.core.sting(k)}catch(e){}},echo(p){try{this.core&&this.core.echo(p)}catch(e){}}};
globalThis.rpMusicFx=rpMusicFx; // ses motoru (ayri kapsam) buradan ulasir
const rpMusic=(()=>{let core=null,li=-1,ll=-1;
 return (st,mode)=>{
  const bus=aA.bellBus&&aA.bellBus();if(!bus){rpMusicFx.core=null;return}
  if(!core||core.ctx!==bus.ctx){core=rpMusicCore(bus.ctx,bus.dest);li=ll=-1}
  rpMusicFx.core=core;
  if(core.ctx.state!=='running')return;
  core.theme(st.chapter||1);
  let near=99;for(const e of st.pursuers||[])if(e.live&&!e.daze&&!e.stun){const d=Math.hypot(e.x-st.x,e.z-st.z);if(d<near)near=d}
  const play=mode==='game'&&st.started&&!st.ended;
  const it=play?Math.round(Math.max(0,Math.min(1,(19-near)/11))*20)/20:0;
  if(it!==li){core.intensity(it);li=it}
  const lv=mode==='game'||mode==='enter'?.5:.3;
  if(lv!==ll){core.level(lv);ll=lv}
  core.schedule(core.ctx.currentTime+.35);
  // ortam sesleri: vadide uzaktan kurt ulumasi, dagda ayi homurtusu (oyun surerken, 16-30 sn arayla)
  if(play&&st.chapter>=2&&st.chapter<=5){
   const now=core.ctx.currentTime;
   if(!rpMusicFx.amb||rpMusicFx.amb>now+40)rpMusicFx.amb=now+6+Math.random()*6;
   if(now>=rpMusicFx.amb){
    let src=null,best=1e9;for(const e of st.pursuers||[])if(e.live){const d=Math.hypot(e.x-st.x,e.z-st.z);if(d<best){best=d;src=e}}
    const pan=src?Math.max(-.85,Math.min(.85,(src.x-st.x)/14)):(Math.random()*1.6-.8),far=src?Math.max(.45,Math.min(1,22/(best+6))):.5;
    st.chapter===5?core.jackal(pan,.2*far,undefined,1-far):st.chapter===4?core.cry(pan,.16*far):st.chapter===2?core.howl(pan,.28*far,undefined,1-far):core.growl(pan,.32*far,undefined,1-far);
    rpMusicFx.amb=now+16+Math.random()*14;
   }
  }else rpMusicFx.amb=0;
 }})();
