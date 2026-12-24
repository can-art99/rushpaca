  // Orangutan: agiz acikligi degisen girtlak sesi (testere + iki formant) ve nefes
  ape(t,dur,f0,f1,v,open,pan=0){
   const p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();if(p.pan)p.pan.value=pan;
   const g=vca(p,0),send=ctx.createGain();send.gain.value=.3;p.connect(fxOut);p.connect(send);send.connect(fxWet);
   const end=t+dur+.05,mk=(freq,q,gain)=>{const f=ctx.createBiquadFilter(),k=ctx.createGain();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(freq*.7,t);f.frequency.linearRampToValueAtTime(freq,t+dur*.35);f.frequency.linearRampToValueAtTime(freq*.75,t+dur);k.gain.value=gain;f.connect(k);k.connect(g);return f};
   const a=mk(330+420*open,4,3),b=mk(850+650*open,6,1.5),n=mk(700+900*open,1.2,.5*open);
   for(const [d,type] of [[1,'sawtooth'],[1.008,'sawtooth'],[.5,'triangle']]){
     const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f0*d*.85,t);o.frequency.linearRampToValueAtTime(f1*d,t+dur*.4);o.frequency.linearRampToValueAtTime(f0*d*.7,t+dur);
     const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=26+open*9;lg.gain.value=f0*.1*open;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(end);
     o.connect(a);o.connect(b);o.start(t);o.stop(end);
   }
   noiseSrc(t,end,n);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.07,dur*.3));g.gain.setValueAtTime(v,t+dur*.6);g.gain.linearRampToValueAtTime(0,t+dur);
  },
  boss(kind,pan=0){
   const t=ctx.currentTime+.01,rumble=(at,dur,v,f0,f1)=>{const g=vca(fxOut,.4,fxWet),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1,at+dur);f.connect(g);noiseSrc(at,at+dur+.05,f);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.02);g.gain.exponentialRampToValueAtTime(.001,at+dur)};
   const ape=(at,...a)=>this.ape(t+at,...a,pan);
   if(kind==='roar'){ // yukselen "hu hu hu", sonra uzun bagiris ve gogus dovme
     for(let i=0;i<4;i++)ape(i*.2,.15,105+i*14,150+i*22,.26+i*.04,.15+i*.1);
     ape(.86,1.05,175,300,.5,1);rumble(t+.86,1.1,.28,900,140);
     for(let i=0;i<11;i++)I.doum(fxOut,t+.1+i*.165,.42+.1*(i%2));
   }
   if(kind==='rear'){ape(0,.5,110,215,.36,.45);ape(.5,.35,190,260,.3,.7)}
   if(kind==='charge'){for(let i=0;i<3;i++)ape(i*.17,.14,210,330-i*20,.36,.85)}
   if(kind==='throw'){ape(0,.16,170,240,.26,.4);rumble(t+.02,.3,.3,2600,500)}
   if(kind==='slam'){I.taiko(fxOut,t,1);I.doum(fxOut,t,1);rumble(t,.8,.9,420,60)}
   if(kind==='crash'){I.taiko(fxOut,t,.8);I.tek(fxOut,t,.6);rumble(t,.5,.8,1800,120);ape(.14,.75,230,150,.4,.55)}
   if(kind==='bolt'){I.doum(fxOut,t,.75);rumble(t,.35,.5,900,120)}
   if(kind==='down'){ape(0,.9,190,120,.34,.35);ape(1.05,.5,120,150,.22,.1);rumble(t,1.6,.35,600,60);for(let i=0;i<8;i++)I.harp(fxOut,t+1.2+i*.1,[62,66,69,74,78,81,86,90][i],.2)}
   if(kind==='home'){ape(.2,.18,150,230,.18,.15);ape(.45,.22,170,270,.18,.2);for(const [i,n] of [81,81,74].entries())I.bell(fxOut,t+i*.3,n,.2);for(let i=0;i<6;i++)I.harp(fxOut,t+.9+i*.09,[62,66,69,74,78,81][i],.2)}
  },
