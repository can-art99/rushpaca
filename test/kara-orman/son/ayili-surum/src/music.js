 // ---------- 08 Annemin Tezgahi: aile ninnisi (D dor, 3/4), boss (hicaz, 146), kavusma (D major) ----------
 const nTune=[[[0,2,69],[2,1,72]],[[0,3,74]],[[0,2,72],[2,1,69]],[[0,3,67]],[[0,2,65],[2,1,67]],[[0,2,69],[2,1,65]],[[0,1,64],[1,1,65],[2,1,64]],[[0,3,62]]];
 const nCh=[[38,50,57,65],[43,55,58,62],[41,53,57,60],[45,57,60,64],[46,58,62,65],[38,50,57,65],[45,57,61,64],[38,50,57,62]];
 const nMaj={65:66,72:73,60:61,58:59,53:54,46:47,41:42};
 function ninni(major){return function(bar,s,t,d){
  const n=bar*16+s,q=n%12,m=Math.floor(n/12)%16,k=m%8,B=base,b=q>>2,mj=x=>major&&nMaj[x]||x,ch=nCh[k].map(mj);
  if(q===0){I.pad(B,t,ch.slice(1),d*12,major?.11:.07,1000,.5);I.bass(B,t,ch[0],d*11,.17)}
  if(q%2===0)I.harp(B,t,ch[[1,2,3,2,3,2][q>>1]]+12,.1+(q===0?.04:0));
  if(q%4===0)for(const [a,len,note] of nTune[k])if(a===b){
   if(major){I.ney(B,t,mj(note),len*d*4,.12);I.bell(B,t,mj(note)+12,.05)}
   else if(m<8)I.pan(B,t,note,len*d*4,.11);else kemence(B,t,note,len*d*3.8,.04);
  }
  if(!major){if(q===0)I.doum(C2(),t,.36);if(q===4||q===8)I.tek(C2(),t,.15);if(q%2===1)I.shaker(C2(),t,.05)}
  else if(k===7&&(q===0||q===2||q===4))I.bell(B,t,[81,81,74][q>>1],.08);
 }}
 const C2=()=>chase;
 function firtina(bar,s,t,d){
  const B=base,k=bar%8,ph=k<4?0:k<6?5:k===6?1:0,r=38+ph;
  if([0,3,6,8,11,14].includes(s))I.taiko(B,t,s===0?.36:s===8?.29:.18);
  if(s%2===0)I.bass(B,t,r+[0,0,12,0,1,0,12,10][s>>1],d*1.7,.115);
  if(s===0){I.choir(B,t,[r+12,r+19,r+24],d*15,.045);I.pad(B,t,[r+24,r+(ph===1?28:27)],d*7,.054,1400,.35)}
  if(s===8)I.pad(B,t,[r+25,r+28],d*6,.048,1400,.35);
  const mel=[[[0,3,74],[3,3,75],[6,2,78],[8,6,79]],[[0,3,78],[3,3,75],[6,2,74],[8,6,74]],[[0,2,81],[2,2,79],[4,2,78],[6,2,75],[8,3,78],[11,5,74]],[[0,3,70],[3,3,72],[6,2,74],[8,8,75]]][k%4];
  for(const [a,len,note] of mel)if(a===s)kemence(B,t,note,len*d*.94,.031);
  if(s===4||s===12)I.clap(B,t,.12);if(s%2===1)I.shaker(B,t,.038);
  if(s%4===2)I.pluck(chase,t,r+24,.1,.05);if(s===10||s===15)I.tek(chase,t,.12);
 }
