  // Yaban domuzu: homurtu (esinirken), hucum ciyaklamasi, carpma ciyaklamasi
  boar(kind,pan=0,v=.4){
   const t=ctx.currentTime+.01;
   if(kind==='grunt')return sfx('grunt',t,pan,v,.12,.94+Math.random()*.12);
   if(kind==='far')return sfx('grunt',t,pan,v,.85,.82+Math.random()*.1);
   if(kind==='charge')sfx('grunt',t,pan,v*.8,.1,1.3);
   return sfx('squeak',t+(kind==='charge'?.06:0),pan,v*(kind==='charge'?.62:.8),.1,kind==='charge'?.84:1.12);
  },
  // Surekli orman sesi: yagmur kaydi; ayni kaydin yavas ve boguk hali dere/selale olur
  forest(rain,water,pan){
   const b=SFX.rain,t=ctx.currentTime;if(!b||!forestBus&&!rain&&!water)return;
   if(!forestBus){
    const make=(rate,type,freq)=>{const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
     s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=Math.min(b.duration,.1+RP_RAIN_LOOP);s.playbackRate.value=rate;f.type=type;f.frequency.value=freq;g.gain.value=0;s.connect(f);f.connect(g);g.connect(p);p.connect(dest);s.start(t,Math.random()*4);return {g,p}};
    forestBus={rain:make(1,'highpass',260),water:make(.52,'lowpass',1500),r:0,w:0};
   }
   if(Math.abs(forestBus.r-rain)>.015||!rain&&forestBus.r){forestBus.r=rain;forestBus.rain.g.gain.setTargetAtTime(rain,t,.5)}
   if(Math.abs(forestBus.w-water)>.015||!water&&forestBus.w){forestBus.w=water;forestBus.water.g.gain.setTargetAtTime(water,t,.35);if(forestBus.water.p.pan)forestBus.water.p.pan.setTargetAtTime(pan,t,.3)}
  },
