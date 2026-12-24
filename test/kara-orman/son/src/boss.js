// ---- 08 ANNEMIN TEZGAHI: karisik hayvan dalgalari ve Firtina Orangutani ----
const SON_STOPS=[
 {x:-7,z:-17,radius:2.8,name:'KÖY ÇEŞMESİ',foes:'TİLKİ VE KURT',need:4},
 {x:7,z:-38,radius:2.8,name:'BOYAHANE',foes:'ÇAKAL VE DOMUZ',need:5},
 {x:-7,z:-58,radius:2.8,name:'YÜN AMBARI',foes:'VAŞAK, AYI, KARTAL',need:5}];
// Her takipci sirasinin durak basina hayvani; boss asamalarinda cagrilanlar en sonda.
const SON_KINDS=[['fox','jackal','lynx'],['wolf','boar','bear'],['fox','jackal','eagle']];
const SON_NAMES={fox:'TİLKİ',wolf:'KURT',jackal:'ÇAKAL',boar:'DOMUZ',lynx:'VAŞAK',bear:'AYI',eagle:'KARTAL',boss:'ORANGUTAN'};
const SON_ARENA={x:0,z:-87,r:12.6},SON_STONES=[[-6.4,-81.6],[6.4,-81.6],[-6.4,-92],[6.4,-92]];
const SON_WELLS=[[-10.6,-14.6],[11,-34.5],[-11,-55.5],[-10.4,-86.8],[10.4,-86.8]];
const sonPath=z=>z<-66?0:3.6*Math.sin(-.085*z)*Math.min(1,(z+72)/8);
const SON_HP=60;
function sonWalk(e,x,z,v,w,ob){
 const a=Math.atan2(x-e.x,z-e.z);e.angle+=TL(fg(a-e.angle),-2.7*w,2.7*w);
 const k=1-Math.exp(-w*5);e.vx+=(Math.sin(e.angle)*v-e.vx)*k;e.vz+=(Math.cos(e.angle)*v-e.vz)*k;
 e.x+=w*e.vx;e.z+=w*e.vz;nI(e,1.05,ob);
}
function sonSpawn(s,e,ob){
 const fight=s.tents>=4;
 if(e.idx>2||s.tents>4||s.tents===3||fight&&!e.want){e.again=Infinity;return}
 const kind=e.want||SON_KINDS[e.idx][s.tents];e.want=null;
 for(let j=0;j<60;j++){
   const a=s.angle+[.6,-.8,2.3,-2.2,1.4,-1.4][(s.arrivals+j)%6]+j*.37,r=fight?10+j*.05:j<40?16:12,x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;
   if(fight?Math.hypot(x-SON_ARENA.x,z-SON_ARENA.z)>SON_ARENA.r:Math.abs(x)>22.5||z<-68||z>10)continue;
   if(ob.some(k=>Math.hypot(x-k.x,z-k.z)<k.r+.8)||s.pursuers.some(k=>k!==e&&k.live&&Math.hypot(x-k.x,z-k.z)<3))continue;
   s.arrivals++;
   Object.assign(e,{x,z,kind,live:true,wolf:kind!=='fox',fennec:false,angle:Math.atan2(s.x-x,s.z-z),appear:0,stun:0,daze:0,blind:0,flee:0,vx:0,vz:0,avoidance:0,lastX:undefined,rest:0,warn:0,rush:0,aim:0,
     em:null,y:kind==='eagle'?7.5:0,mode:kind==='lynx'?'hide':'stalk',cd:kind==='lynx'?.4:0,pounce:1.5+e.idx,recovering:false,landed:false,locked:false,block:null,wedged:0});
   e.call=true;return;
 }
 e.live=false;e.again=s.t+.6;
}
function sonHunt(s,e,w,ob,emit,closest){
 if(e.call){e.call=false;emit('sonCall',e)}
 const far=Math.hypot(e.x-s.x,e.z-s.z)>30&&e.mode!=='charge';
 if(e.kind==='boss')return bossHunt(s,e,w,ob,emit);
 if(far){e.want=e.kind;if(s.tents<4)e.want=null;return sonSpawn(s,e,ob)}
 if(e.kind==='eagle')return rpEagle(s,e,w,emit);
 if(e.kind==='lynx')return capHunt(s,e,w,ob,emit,closest);
 if(e.kind==='boar')return karaHunt(s,e,w,ob,emit,closest);
 Zs(s,e,w,ob,emit,closest);
}
function sonTouch(s,e,closest){
 if(e.kind==='eagle'||e.kind==='boss')return false;
 if(e.kind==='lynx')return e.mode==='leap'||closest===e&&(e.mode==='mark'||e.mode==='stalk'&&e.cd<=0);
 if(e.kind==='boar')return e.mode==='charge'||closest===e&&e.mode==='stalk'&&!e.rest;
 return closest===e;
}
function sonHurt(s,e,emit){
 if(s.immune||s.ended||s.complete)return false;
 if(s.shield){emit('shield',e);return false}
 s.life--;s.immune=3.4;emit('bump',e);
 if(!s.life)s.ended=true;
 return true;
}
// ---- Firtina Orangutani: annenin ipliklerini calip ustune dolamis ----
// Asama 1: yere vurma (dalganin ustunden zipla) ve hucum (tasa carptir). 2: ikiser yumak atar, cakal cagirir. 3: dorder yumak, vasak ve kartal.
const BOSS_PLAN=[['slam','mark'],['bolt','mark','slam','mark'],['bolt','mark','slam']],BOSS_BALLS=[2,2,4];
function bossStart(s,emit){
 const e=s.pursuers[4];
 s.tents=4;s.boss={hp:SON_HP,phase:0,step:0,waves:[],bolts:[],id:0};s.life=3;s.immune=3.6;s.music=9;
 s.pursuers.forEach(o=>{if(o!==e){o.live=false;o.again=Infinity;o.want=null}});
 Object.assign(e,{world:s,kind:'boss',boss:true,live:true,wolf:true,fennec:false,x:0,z:-96.6,y:0,vx:0,vz:0,angle:0,appear:0,stun:0,daze:0,blind:0,flee:0,rest:0,aim:0,mode:'intro',cd:2.9,shrink:0,hurt:0,again:Infinity});
 emit('bossStart',e);
}
function bossCall(s,kinds){kinds.forEach((k,i)=>{const e=s.pursuers[i?2:0];if(k&&!e.live){e.want=k;e.again=s.t+.5+i*.9}})}
function bossHunt(s,e,w,ob,emit){
 const b=s.boss,dx=s.x-e.x,dz=s.z-e.z,d=Math.hypot(dx,dz),ph=b.phase;
 e.appear+=w;e.cd-=w;e.blind=0;e.stun=0;e.warn=e.rush=0;e.hurt=Math.max(0,(e.hurt||0)-w);
 const face=r=>e.angle+=TL(fg(Math.atan2(dx,dz)-e.angle),-r*w,r*w),stop=()=>{const k=Math.exp(-w*6);e.vx*=k;e.vz*=k;e.x+=w*e.vx;e.z+=w*e.vz;nI(e,1.05,ob)};
 if(e.mode==='fall'||e.mode==='calm'){stop();return}
 if(e.daze>0&&e.mode==='dazed'){stop();e.cd=.5;return}
 if(e.mode==='dazed'){e.mode='walk';e.cd=.8}
 if(e.mode==='intro'||e.mode==='roar'){
   e.daze=0;stop();face(3);
   if(e.cd<=0){e.mode='walk';e.cd=1.1;if(ph===1)bossCall(s,['jackal','jackal']);if(ph===2)bossCall(s,['lynx','eagle'])}
   return;
 }
 e.daze=0;
 const bite=e.mode==='charge'?2:e.mode==='rest'?0:1.75;
 if(d<bite&&s.lift<1.07&&!s.boost&&sonHurt(s,e,emit)&&e.mode!=='charge'){e.mode='rest';e.cd=1.1}
 if(e.mode==='rest'){stop();if(e.cd<=0){e.mode='walk';e.cd=[1.25,1,.8][ph]}return}
 if(e.mode==='rear'){ // iki ayak ustune kalkar, yere vurunca dalga yayilir
   stop();face(4);
   if(e.cd<=0){
     b.waves.push({x:e.x+1.2*Math.sin(e.angle),z:e.z+1.2*Math.cos(e.angle),r:1,v:[9.5,10.5,11.5][ph],hit:false,id:b.id++});
     emit('bossSlam',e);e.mode='rest';e.cd=1;
   }
   return;
 }
 if(e.mode==='mark'){
   stop();
   if(e.cd>.3){const t=.3+Math.min(.6,d/15);const x=dx+s.vx*t*.9,z=dz+s.vz*t*.9;e.aim=Math.atan2(x,z);e.range=TL(Math.hypot(x,z)+6,9,17)}
   e.angle+=TL(fg(e.aim-e.angle),-7*w,7*w);
   if(e.cd<=0){e.mode='charge';e.angle=e.aim;e.cd=e.range/[14.5,15.5,16.5][ph];emit('bossCharge',e)}
   return;
 }
 if(e.mode==='charge'){
   const v=[14.5,15.5,16.5][ph],sx=Math.sin(e.aim),sz=Math.cos(e.aim);
   e.vx=v*sx;e.vz=v*sz;e.x+=w*e.vx;e.z+=w*e.vz;nI(e,1.05,ob);
   if(e.vx*e.vx+e.vz*e.vz<.66*v*v){ // tasa carpti: uzun sure acik kalir
     e.mode='dazed';e.daze=3.6;e.vx=e.vz=0;emit('bossCrash',e);return;
   }
   if(s.t>(e.dustAt||0)){e.dustAt=s.t+.08;emit('boarDust',e)}
   if(e.cd<=0||Math.hypot(e.x-SON_ARENA.x,e.z-SON_ARENA.z)>SON_ARENA.r-.4){e.mode='rest';e.cd=.95;emit('boarSkid',e)}
   return;
 }
 if(e.mode==='bolt'){
   stop();face(3);
   if(e.cd<=0){
     const n=b.volley++;
     if(n<BOSS_BALLS[ph]){
       const lead=n%2?.9:.2,q=Math.random()*6.28,o=n%2?.6:1.6;
       const rx=Math.cos(e.angle),rz=-Math.sin(e.angle),fx=Math.sin(e.angle),fz=Math.cos(e.angle);
       b.bolts.push({x:s.x+s.vx*lead+Math.sin(q)*o,z:s.z+s.vz*lead+Math.cos(q)*o,x0:e.x+rx*.6+fx*2.2,z0:e.z+rz*.6+fz*2.2,c:n%3,t:1.05,id:b.id++});e.cd=.55;emit('bossThrow',e);
     }else{e.mode='rest';e.cd=.9}
   }
   return;
 }
 // yuru
 sonWalk(e,s.x,s.z,d<3?0:[3.4,4.1,4.7][ph],w,ob);
 if(e.cd<=0&&!s.ended){
   const plan=BOSS_PLAN[ph],next=plan[b.step++%plan.length];
   if(next==='mark'&&d<3.4){b.step--;e.cd=.35;return}
   if(next==='slam'){e.mode='rear';e.cd=[1.05,.95,.85][ph];emit('bossRear',e)}
   else if(next==='bolt'){e.mode='bolt';e.cd=.75;b.volley=0;b.throws=BOSS_BALLS[ph];emit('bossBolt',e)}
   else{e.mode='mark';e.cd=[1.05,.95,.85][ph];e.aim=Math.atan2(dx,dz);e.range=10;emit('boarMark',e)}
 }
}
// Tukuruk: her isabet 1, tasa carpip sersemlemisken 3 vurur; 360 atisi iki kat.
function bossSpit(s,e,p,emit){
 if(!e.live||p.touched.has(e.idx)||Math.hypot(e.x-p.x,e.z-p.z)>2.15||p.y>4)return;
 p.touched.add(e.idx);p.y=0;
 const b=s.boss;
 if(e.mode==='intro'||e.mode==='roar'||e.mode==='fall'||e.mode==='calm')return;
 b.hp-=(e.daze>0?3:1)*(p.bomb?2:1);e.hurt=.13;s.stops++;emit('bossHit',e);
 if(b.hp<=0){
   b.hp=0;e.mode='fall';e.daze=0;b.waves.length=b.bolts.length=0;s.tents=5;s.calm=0;s.music=10;s.immune=9;s.kills++;
   s.pursuers.forEach(o=>{if(o!==e){o.want=null;o.again=Infinity;if(o.live){o.live=false;o.flee=1.42;o.daze=o.stun=0;o.exitAngle=Math.atan2(o.x-s.x,o.z-s.z)}}});
   emit('bossDown',e);
 }else{
   const ph=b.hp>SON_HP*2/3?0:b.hp>SON_HP/3?1:2;
   if(ph>b.phase){b.phase=ph;b.step=0;e.mode='roar';e.daze=0;e.cd=2.1;emit('bossPhase',e)}
 }
}
function sonTick(s,w,emit,ob){
 const b=s.boss,fight=s.tents===4,e=s.pursuers[4];
 const goal=fight?.55+.225*b.phase:s.tents===5?0:s.tents===3?.35:.12*s.tents;
 s.storm=(s.storm||0)+(goal-(s.storm||0))*(1-Math.exp(-w*(s.tents===5?.75:1.2)));s.rain=Math.max(0,s.storm-.3)*1.25;
 if(s.tents===3&&s.z<-77&&s.started)bossStart(s,emit);
 if(fight){
   const dx=s.x-SON_ARENA.x,dz=s.z-SON_ARENA.z,d=Math.hypot(dx,dz);
   if(d>SON_ARENA.r){s.x=SON_ARENA.x+dx/d*SON_ARENA.r;s.z=SON_ARENA.z+dz/d*SON_ARENA.r}
   for(const q of b.waves){
     q.r+=w*q.v;const r=Math.hypot(s.x-q.x,s.z-q.z);
     if(!q.hit&&Math.abs(r-q.r)<.5&&s.lift<.42&&!s.boost){q.hit=true;sonHurt(s,e,emit)}
   }
   b.waves=b.waves.filter(q=>q.r<22);
   for(const q of b.bolts){
     const was=q.t;q.t-=w;
     if(was>0&&q.t<=0){emit('bolt',q);if(Math.hypot(s.x-q.x,s.z-q.z)<1.7&&!s.boost)sonHurt(s,e,emit)}
   }
   b.bolts=b.bolts.filter(q=>q.t>-.28);
 }
 if(s.tents===5){
   s.calm+=w;e.hurt=0;
   if(s.calm>1.3)e.shrink=XA((s.calm-1.3)/1.6);
   if(s.calm>3.2&&e.live){e.mode='calm';e.live=false;e.from={x:e.x,z:e.z,a:e.angle};emit('bossLeave',e)}
   if(e.mode==='calm'){e.flee=1;e.exitAngle=e.angle=0;e.x=APE_SEAT.x;e.z=APE_SEAT.z;e.vx=e.vz=0}
 }
}
