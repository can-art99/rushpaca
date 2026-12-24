 // ---------- 07 Kara Orman: A dorian, 7/8 (2+2+3) kemence + tulum demi + davul ----------
 // Kemence: iki tel paralel dortlu, yay basinda kucuk tirnak, hafif titresim
 function kemence(bus,t,m,dur,v=.1){
  const g=vca(bus,.3),f=ctx.createBiquadFilter(),f2=ctx.createBiquadFilter();
  f.type='peaking';f.frequency.value=1500;f.Q.value=1.1;f.gain.value=9;f2.type='lowpass';f2.frequency.value=4300;f.connect(f2);f2.connect(g);
  const lfo=ctx.createOscillator(),ld=ctx.createGain();lfo.frequency.value=6.1;ld.gain.setValueAtTime(0,t);ld.gain.linearRampToValueAtTime(9,t+Math.min(.3,dur*.6));lfo.connect(ld);lfo.start(t);lfo.stop(t+dur+.12);
  for(const [n,a] of [[m,1],[m-5,.5]]){const mix=ctx.createGain();mix.gain.value=a;mix.connect(f);const o=osc('sawtooth',mtof(n),t,t+dur+.1,mix);o.frequency.setValueAtTime(mtof(n-1),t);o.frequency.exponentialRampToValueAtTime(mtof(n),t+.035);ld.connect(o.detune)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.018);g.gain.linearRampToValueAtTime(v*.72,t+Math.max(.03,dur*.6));g.gain.linearRampToValueAtTime(0,t+dur+.07);
 }
 // her olcu 7 sekizlik: [sekizlik, uzunluk, nota]
 const kTune=[[[0,2,76],[2,2,74],[4,1,72],[5,1,71],[6,1,69]],[[0,2,71],[2,2,72],[4,3,74]],[[0,2,72],[2,2,71],[4,1,69],[5,1,67],[6,1,66]],[[0,6,69]],
  [[0,1,76],[1,1,76],[2,2,78],[4,1,79],[5,1,78],[6,1,76]],[[0,2,74],[2,2,76],[4,1,74],[5,1,72],[6,1,71]],[[0,1,72],[1,1,74],[2,1,72],[3,1,71],[4,1,69],[5,1,71],[6,1,67]],[[0,6,69]]];
 const kNey=[[[0,7,69]],[[0,4,72],[4,3,71]],[[0,7,67]],[[0,4,66],[4,3,69]]];
 const kCh=[[45,57,60,64],[43,55,59,62],[38,54,57,62],[45,57,60,64]];
 function karaOrman(bar,s,t,d){
  const n=bar*16+s,q=n%14,m=Math.floor(n/14),B=base,C=chase,ch=kCh[m%4],e=q>>1;
  if(q===0){I.pad(B,t,ch.slice(1),d*14,.07,800,.5);I.bass(B,t,ch[0],d*12,.2)}
  if(q%2===0){
   I.harp(B,t,ch[[1,2,3,2,3,2,1][e]]+12,.085+(e===0?.04:0));
   const tune=m<8?kTune[m]:m>=12?kTune[m-8]:null;
   if(tune)for(const [a,len,note] of tune)if(a===e)kemence(B,t,note,len*d*2*.94,m<4?.045:.055);
   if(m>=8&&m<12)for(const [a,len,note] of kNey[m-8])if(a===e)I.ney(B,t,note,len*d*2,.12);
   if(e===0||e===4)I.doum(B,t,e?.26:.36);if(e===2||e===6)I.tek(B,t,.12);
   if(e===0||e===2||e===4)I.kick(C,t,.42);if(e===3||e===5||e===6)I.tek(C,t,.17);
   I.bass(C,t,ch[0]+12,d*1.4,.1);
  }else I.shaker(C,t,.05);
 }
