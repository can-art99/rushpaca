  boss(kind,pan=0){
   const t=ctx.currentTime+.01,rumble=(at,dur,v,f0,f1)=>{const g=vca(fxOut,.4,fxWet),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1,at+dur);f.connect(g);noiseSrc(at,at+dur+.05,f);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.02);g.gain.exponentialRampToValueAtTime(.001,at+dur)};
   if(kind==='roar'){sfx('growl',t,pan,.75,.25,.56);sfx('growl',t+.1,pan,.45,.4,.42);rumble(t,1.6,.5,500,90)}
   if(kind==='rear')sfx('growl',t,pan,.42,.15,.8);
   if(kind==='charge')sfx('growl',t,pan,.5,.1,.95);
   if(kind==='slam'){I.taiko(fxOut,t,1);I.doum(fxOut,t,1);rumble(t,.8,.9,420,60)}
   if(kind==='crash'){I.taiko(fxOut,t,.8);I.tek(fxOut,t,.6);rumble(t,.5,.8,1800,120);sfx('growl',t+.12,pan,.4,.2,.7)}
   if(kind==='bolt'){I.tek(fxOut,t,.7);rumble(t,1.1,.85,3800,110)}
   if(kind==='down'){rumble(t,2.2,.6,700,60);sfx('growl',t,pan,.45,.5,.5);for(let i=0;i<8;i++)I.harp(fxOut,t+1.2+i*.1,[62,66,69,74,78,81,86,90][i],.2)}
   if(kind==='home'){for(const [i,n] of [81,81,74].entries())I.bell(fxOut,t+i*.3,n,.2);for(let i=0;i<6;i++)I.harp(fxOut,t+.9+i*.09,[62,66,69,74,78,81][i],.2)}
  },
