// Rushpaca adaptive music. Pure Web Audio synthesis, no files.
// rpMusicCore(ctx,dest) -> {schedule(until), theme(n,t), intensity(x,t), level(x,t)}
function rpMusicCore(ctx,dest){
 const mtof=m=>440*Math.pow(2,(m-69)/12);
 const master=ctx.createGain();master.gain.value=0;master.connect(dest);
 const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.connect(master);
 const base=ctx.createGain(),chase=ctx.createGain();chase.gain.value=0;base.connect(comp);chase.connect(comp);
 // small generated hall
 const rev=ctx.createConvolver(),wet=ctx.createGain();wet.gain.value=.32;
 {const len=Math.floor(ctx.sampleRate*2.6),b=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let s=7+c*13;for(let i=0;i<len;i++){s=(s*16807)%2147483647;d[i]=((s/2147483647)*2-1)*Math.pow(1-i/len,3.2)}}
  rev.buffer=b}
 wet.connect(rev);rev.connect(comp);
 const noise=(()=>{const n=ctx.sampleRate,b=ctx.createBuffer(1,n,n),d=b.getChannelData(0);let s=99;for(let i=0;i<n;i++){s=(s*16807)%2147483647;d[i]=(s/2147483647)*2-1}return b})();
 function env(g,t,a,peak,dec,hold=0){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);if(hold)g.gain.setValueAtTime(peak,t+a+hold);g.gain.exponentialRampToValueAtTime(.0001,t+a+hold+dec);}
 function vca(bus,send){const g=ctx.createGain();g.connect(bus);if(send){const s=ctx.createGain();s.gain.value=send;g.connect(s);s.connect(wet)}return g}
 function osc(type,f,t,end,to){const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(end);return o}
 function noiseSrc(t,end,to){const s=ctx.createBufferSource();s.buffer=noise;s.loop=true;s.connect(to);s.start(t,Math.random()*.5);s.stop(end);return s}
 const I={
  pluck(bus,t,m,v=.3,send=.25){ // saz / ud
   const g=vca(bus,send),f=ctx.createBiquadFilter();f.type='lowpass';f.Q.value=3;f.connect(g);
   f.frequency.setValueAtTime(4200,t);f.frequency.exponentialRampToValueAtTime(520,t+.32);
   osc('sawtooth',mtof(m),t,t+1.3,f);osc('square',mtof(m)*1.004,t,t+1.3,f).detune.value=6;
   env(g,t,.004,v*.5,1.1)},
  doum(bus,t,v=.6){const g=vca(bus,.06),o=osc('sine',150,t,t+.45,g);o.frequency.exponentialRampToValueAtTime(52,t+.2);env(g,t,.003,v,.4)},
  tek(bus,t,v=.35){const g=vca(bus,.1),f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=3200;f.Q.value=1.3;f.connect(g);noiseSrc(t,t+.12,f);
   const g2=vca(bus,0);osc('sine',420,t,t+.08,g2);env(g2,t,.001,v*.35,.05);env(g,t,.001,v,.07)},
  clap(bus,t,v=.3){const g=vca(bus,.22),f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=.9;f.connect(g);noiseSrc(t,t+.3,f);
   g.gain.setValueAtTime(0,t);for(let k=0;k<3;k++){g.gain.setValueAtTime(v,t+k*.011);g.gain.exponentialRampToValueAtTime(.02,t+k*.011+.009)}g.gain.setValueAtTime(v*.8,t+.034);g.gain.exponentialRampToValueAtTime(.0001,t+.2)},
  pad(bus,t,notes,dur,v=.12,cut=900,send=.4){
   const g=vca(bus,send),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;f.Q.value=.6;f.connect(g);
   for(const m of notes)for(const dt of [-8,8]){const o=osc('sawtooth',mtof(m),t,t+dur+2,f);o.detune.value=dt}
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/notes.length,t+Math.min(1.2,dur*.4));g.gain.setValueAtTime(v/notes.length,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+1.6)},
  kalimba(bus,t,m,v=.25){const g=vca(bus,.35),g2=vca(bus,.2);osc('sine',mtof(m),t,t+1.8,g);osc('sine',mtof(m)*5.4,t,t+.4,g2);env(g,t,.002,v,1.5);env(g2,t,.001,v*.18,.22)},
  ney(bus,t,m,dur,v=.16){
   const g=vca(bus,.5),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=2400;f.connect(g);
   const o=osc('triangle',mtof(m),t,t+dur+.6,f),lfo=ctx.createOscillator(),ld=ctx.createGain();lfo.frequency.value=5.2;ld.gain.setValueAtTime(0,t);ld.gain.linearRampToValueAtTime(mtof(m)*.006,t+dur*.5);
   lfo.connect(ld);ld.connect(o.frequency);lfo.start(t);lfo.stop(t+dur+.6);
   const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=mtof(m)*2;b.Q.value=2;const bg=ctx.createGain();bg.gain.value=.35;b.connect(bg);bg.connect(f);noiseSrc(t,t+dur+.6,b);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.14);g.gain.setValueAtTime(v*.9,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+.45)},
  bell(bus,t,m,v=.2,len=3){const parts=[[1,1,len],[2.76,.38,len*.5],[5.4,.18,len*.25],[8.93,.07,len*.12]];
   for(const [r,a,d] of parts){const g=vca(bus,.5);osc('sine',mtof(m)*r,t,t+d+.1,g);env(g,t,.002,v*a,d)}},
  choir(bus,t,notes,dur,v=.1){
   const g=vca(bus,.6),f1=ctx.createBiquadFilter(),f2=ctx.createBiquadFilter();f1.type='bandpass';f1.frequency.value=750;f1.Q.value=1.6;f2.type='bandpass';f2.frequency.value=1150;f2.Q.value=2.2;
   const mix=ctx.createGain();mix.gain.value=1.4;f1.connect(mix);f2.connect(mix);mix.connect(g);
   for(const m of notes)for(const dt of [-11,0,11]){const o=osc('sawtooth',mtof(m),t,t+dur+2.2,f1);o.detune.value=dt;o.connect(f2)}
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/notes.length,t+1.6);g.gain.setValueAtTime(v/notes.length,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+2)},
  bass(bus,t,m,dur,v=.3){const g=vca(bus,.03),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=420;f.connect(g);osc('triangle',mtof(m),t,t+dur+.3,f);osc('sine',mtof(m),t,t+dur+.3,g);env(g,t,.006,v,dur+.2)},
  kick(bus,t,v=.6){const g=vca(bus,0),o=osc('sine',120,t,t+.4,g);o.frequency.exponentialRampToValueAtTime(42,t+.16);env(g,t,.002,v,.32)},
  shaker(bus,t,v=.12){const g=vca(bus,.1),f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=6500;f.connect(g);noiseSrc(t,t+.1,f);env(g,t,.008,v,.05)},
  taiko(bus,t,v=.7){const g=vca(bus,.25),o=osc('sine',88,t,t+.7,g);o.frequency.exponentialRampToValueAtTime(46,t+.35);env(g,t,.003,v,.6);
   const g2=vca(bus,.2),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=380;f.connect(g2);noiseSrc(t,t+.2,f);env(g2,t,.002,v*.5,.12)}
 };
 const _=null;
 // ---------- 01 Çöl: Hicaz on D, saz + darbuka ----------
 const hicaz=[62,63,66,67,69,70,72,74,75,78,79];
 const dPh=[[0,_,2,_,3,_,4,_,3,_,2,1,2,_,_,_],[4,_,5,_,4,3,2,_,3,_,2,_,1,_,0,_],[7,_,_,6,5,_,4,_,5,4,3,_,2,_,_,_],[2,3,4,_,3,2,1,_,2,_,1,_,0,_,_,_]];
 const dOrder=[0,1,0,3,2,1,2,3];
 // ---------- 02 Sisli Vadi: D dorian, kalimba + ney ----------
 const vCh=[[50,62,65,69],[48,60,64,67],[46,58,62,65],[48,60,64,67]];
 const vNey={4:[[0,69,8],[8,67,4],[12,65,4]],5:[[0,64,12],[12,62,4]],6:[[0,65,8],[8,67,8]],7:[[0,69,14]],12:[[0,72,6],[6,74,2],[8,72,4],[12,69,4]],13:[[0,67,16]],14:[[0,65,6],[6,64,2],[8,62,8]],15:[[0,62,14]]};
 // ---------- 03 Karlı Dağlar: A minor, bells + choir ----------
 const sCh=[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]];
 const sPent=[81,84,86,88,91,93,96];
 const themes=[null,
  {bpm:112,bars:8,play(bar,s,t,d){
    const B=base,C=chase,ph=dPh[dOrder[bar%8]][s];
    if(s===0&&bar%4===0)I.pad(B,t,[38,45,50],d*64,.09,700);
    if(ph!==null)I.pluck(B,t,hicaz[ph],.26);
    if(s===0)I.pluck(B,t,50,.22,.1);if(s===8&&bar%2)I.pluck(B,t,45,.18,.1);
    if(s===0||s===8)I.doum(B,t,.5);if(s===2||s===6||s===12)I.tek(B,t,.22);
    // chase layer
    if(s%2===1)I.tek(C,t,.1+(s%4===3?.06:0));if(s===4||s===12)I.clap(C,t,.32);if(s===10||s===14)I.doum(C,t,.45);
    if(s%2===0)I.pluck(C,t,[50,50,53,50,55,50,53,57][(s>>1)%8]-12,.16,.05);
  }},
  {bpm:94,bars:16,play(bar,s,t,d){
    const B=base,C=chase,ch=vCh[bar%4];
    if(s===0){I.pad(B,t,ch.slice(1),d*16,.1,1100,.5);I.bass(B,t,ch[0],d*14,.22)}
    if(s%2===0){const arp=[1,2,3,2,1,2,3,2][(s>>1)];I.kalimba(B,t,ch[arp]+12,.16+(s===0?.06:0))}
    const n=vNey[bar%16];if(n)for(const [st,m,len] of n)if(st===s)I.ney(B,t,m,len*d);
    if(s===0||s===8||(s===6&&bar%2))I.kick(C,t,.5);if(s%2===0)I.shaker(C,t,.08+(s%4===2?.05:0));
    if(s%4===2)I.bass(C,t,ch[0],d*1.5,.2);if(s===4||s===12)I.clap(C,t,.14);
  }},
  {bpm:76,bars:8,play(bar,s,t,d){
    const B=base,C=chase,ch=sCh[bar%4];
    if(s===0){I.choir(B,t,ch.slice(1),d*16,.09);I.bass(B,t,ch[0],d*15,.14)}
    const seed=(bar*7+s*3)%11;
    if((s===0||s===6||s===10)&&!(bar%2&&s===6))I.bell(B,t,sPent[(bar*2+s+seed)%5]+(s===0?0:12)-12,.11,3.2);
    if(s%4===2&&bar%4===3)I.bell(B,t,sPent[(s>>2)+2]+12,.05,1.5);
    if(s===0||s===6||(s===8&&bar%2)||s===11)I.taiko(C,t,s===0?.6:.4);
    if(s%2===0)I.bass(C,t,ch[0]+12,d*1.2,.12);if(s%4===0)I.bell(C,t,93+(s===8?3:0),.04,.6);
  }}
 ];
 let th=1,step=0,next=0,pending=0;
 return {
  get ctx(){return ctx},
  schedule(until){
   if(!next)next=ctx.currentTime+.06;
   while(next<until){
    const T=themes[th],d=60/T.bpm/4,bar=Math.floor(step/16)%T.bars,s=step%16;
    if(s===0&&pending){th=pending;pending=0;step=0;master.gain.setTargetAtTime(lvl,next,.6);continue}
    try{T.play(bar,s,next,d)}catch(e){}
    next+=d;step++;
   }
  },
  theme(n,t=ctx.currentTime){
   n=Math.max(1,Math.min(3,n|0));if(n===(pending||th))return;
   if(n===th){pending=0;master.gain.setTargetAtTime(lvl,t,.5);return}
   pending=n;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(0,t,.3);
  },
  intensity(x,t=ctx.currentTime){chase.gain.setTargetAtTime(x,t,.7)},
  level(x,t=ctx.currentTime){lvl=x;if(!pending||pending===th)master.gain.setTargetAtTime(x,t,.5)},
  reset(){next=0;step=0}
 };
 var lvl=0;
}
