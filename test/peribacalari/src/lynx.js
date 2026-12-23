// The lynx is an ordinary chaser with one extra: a short, rare lunge.
// The paw prints show the lunge for CAP_MARK seconds. Its line is fixed
// CAP_LOCK seconds before take-off, so a turn after that always clears it.
const CAP_MARK=.8,CAP_LOCK=.36,CAP_LEAP=14.5,CAP_REACH=7,CAP_REST=6,CAP_TURNS=3;
function capSpawn(s,e,ob){
 const candidates=ob.filter(o=>o.tower&&Xw(o,s)>9&&Xw(o,s)<21).sort((a,b)=>Xw(a,s)-Xw(b,s));
 let p;
 for(let j=0;j<candidates.length;j++){
 const o=candidates[(e.idx+j+s.arrivals)%candidates.length],a=Math.atan2(s.x-o.x,s.z-o.z)+(j%2?1:-1)*1.88;
 const x=o.x+Math.sin(a)*(o.r+.8),z=o.z+Math.cos(a)*(o.r+.8);
 if(Math.abs(x)<26&&z>-104&&z<12&&Math.hypot(x-s.x,z-s.z)>9&&ob.every(k=>Math.hypot(x-k.x,z-k.z)>k.r+.45)&&s.pursuers.every(k=>k===e||!k.live||Math.hypot(x-k.x,z-k.z)>3)){p={x,z};break}
 }
 if(!p)for(let j=0;j<48;j++){
   const a=j*2.4+e.idx, x=s.x+Math.sin(a)*14,z=s.z+Math.cos(a)*14;
   if(Math.abs(x)<25&&z>-103&&z<11&&ob.every(k=>Math.hypot(x-k.x,z-k.z)>k.r+.6)&&s.pursuers.every(k=>k===e||!k.live||Math.hypot(x-k.x,z-k.z)>3)){p={x,z};break}
 }
 if(!p){e.live=false;e.again=s.t+.6;return}
 s.arrivals++;
 Object.assign(e,p,{live:true,wolf:true,angle:Math.atan2(s.x-p.x,s.z-p.z),appear:0,stun:0,daze:0,blind:0,flee:0,vx:0,vz:0,avoidance:0,lastX:undefined,rest:0,warn:0,rush:0});
 Object.assign(e,{mode:'hide',recovering:false,landed:false,locked:false,block:null,cd:.42+.18*e.idx,pounce:3+e.idx,wedged:0,fennec:false});
}
// Check the whole path of the cat, including its collision radius.
function capBlock(e,dx,dz,ob){
 const len=dx*dx+dz*dz;
 let hit=null,first=2;
 if(len<1e-8)return null;
 for(const o of ob){
   if(o.open)continue;
   const x=o.x-e.x,z=o.z-e.z,r=o.r+.44,t=(x*dx+z*dz)/len;
   if(t<=0||t>=first)continue;
   const u=Math.min(1,t),a=x-dx*u,b=z-dz*u;
   if(a*a+b*b<r*r){first=t;hit=o}
 }
 return hit;
}
function capHunt(s,e,w,ob,emit,closest){
 e.appear+=w;e.cd-=w;
 e.pounce=Math.max(0,(e.pounce||0)-w);e.rest=Math.max(0,e.rest-w);
 if(e.landed){
   e.landed=false;
   // A miss leaves it winded: for a moment it cannot bite, then it trots
   // like a wolf after a stun.
   e.mode='stalk';e.cd=.72;e.rest=1.85;e.vx*=.2;e.vz*=.2;
 }
 // Only a normal impact has follow-through. Spit, gas and shield still
 // interrupt the pounce. Keep the original damage lockout throughout.
 if(!e.stun||e.daze||e.blind||s.complete||s.cloak)e.recovering=false;
 if((e.stun&&!e.recovering)||e.daze||s.complete){e.mode='lost';e.cd=.15;e.rest=1.85;e.vx=e.vz=0;return}
 if(s.cloak||e.blind){
   e.mode='lost';e.cd=.12;
   const k=Math.exp(-6*w);e.vx*=k;e.vz*=k;
   e.x+=w*e.vx;e.z+=w*e.vz;nI(e,.42,ob);return
 }
 if(e.mode==='hide'||e.mode==='lost'){
   if(e.cd>0)return;
   e.mode='stalk';e.cd=0;
 }
 const dx=s.x-e.x,dz=s.z-e.z,d=Math.hypot(dx,dz);
 if(e.mode==='leap'){
   const dt=Math.min(w,Math.max(0,e.cd+w));
   e.vx=CAP_LEAP*Math.sin(e.aim);e.vz=CAP_LEAP*Math.cos(e.aim);
   e.x+=dt*e.vx;e.z+=dt*e.vz;nI(e,.42,ob);
   if(e.cd<=0||e.vx*e.vx+e.vz*e.vz<.5*CAP_LEAP*CAP_LEAP){
     e.landed=true;e.cd=0;
     emit?.('lynxLand',e);
   }
   return
 }
 if(e.recovering){
   e.mode='recover';
   const elapsed=3.2-e.stun;
   const turn=Math.atan2(dx,dz)+(e.idx%2?1:-1)*1.35*TL(1-elapsed/1.6,0,1);
   e.angle+=TL(fg(turn-e.angle),-6*w,6*w);
   const k=1-Math.exp(-w*7),speed=TL((d-4)*1.6,-2.5,3.2);
   e.vx+=(speed*Math.sin(turn)-e.vx)*k;e.vz+=(speed*Math.cos(turn)-e.vz)*k;
   e.x+=w*e.vx;e.z+=w*e.vz;nI(e,.42,ob);return
 }
 if(e.mode==='recover'){e.mode='stalk';e.cd=.15;e.rest=1.85}
 const obstacle=capBlock(e,dx,dz,ob);
 let angle=Math.atan2(dx,dz);
 if(obstacle){
   e.mode='stalk';
   const a=obstacle.x-e.x,b=obstacle.z-e.z,r=obstacle.r+.55;
   if(e.block!==obstacle){
     e.block=obstacle;e.side=a*dz-b*dx>=0?-1:1;
     const x=obstacle.x+e.side*r*Math.cos(angle),z=obstacle.z-e.side*r*Math.sin(angle);
     if(Math.abs(x)>27||z>13||z< -105)e.side*=-1;
   }
   angle=Math.atan2(a,b)+e.side*Math.asin(Math.min(1,r/Math.hypot(a,b)));
 }else{
   e.block=null;
   if(e.mode==='stalk'&&e.cd<=0&&!e.pounce&&!e.rest&&d>2.8&&d<6&&s.t>=(s.pounceAt||0)){
     // One lunge at a time, and a breather for the player between two.
     e.mode='mark';e.cd=CAP_MARK;e.locked=false;e.pounce=CAP_REST;s.pounceAt=s.t+CAP_TURNS;
     if(!s.lastGrowl||s.t-s.lastGrowl>1.5){globalThis.rpMusicFx?.core?.lynx?.(TL((e.x-s.x)/9,-1,1));s.lastGrowl=s.t}
   }
   if(e.mode==='mark'){
     if(e.cd>CAP_LOCK||!e.locked){
       const ahead=CAP_LOCK+Math.min(.48,d/CAP_LEAP);
       let x=dx+s.vx*ahead,z=dz+s.vz*ahead;
       if(capBlock(e,x,z,ob)){x=dx;z=dz}
       e.aim=Math.atan2(x,z);e.range=TL(Math.hypot(x,z)+.6,1.5,CAP_REACH);
       e.locked=e.cd<=CAP_LOCK;
     }
     angle=e.aim;
     if(e.cd<=0){
       e.mode='leap';e.angle=e.aim;e.cd=e.range/CAP_LEAP;e.locked=false;
       emit?.('lynxLaunch',e);return
     }
   }
 }
 const mark=e.mode==='mark';
 // The same pace, turning circle and pack manners as Zs gives a wolf.
 // Around a rock it may turn sharply, or it would circle the rock.
 const second=closest&&closest!==e&&d<5&&!mark;
 if(second&&!obstacle)angle+=(e.idx%2?1:-1)*1.82;
 const near=TL((3.8-d)*.55,0,1)*TL(1-Math.hypot(s.vx,s.vz)*.22,0,1);
 const off=fg(angle-e.angle),turn=mark||obstacle?12:(e.idx%2?3.44:3.17)+Math.min(.84,s.t*.008)+near*3.25;
 const speed=mark?Math.min(5,Math.max(0,d-1.45)*3):
   ps(s.t)*(1+.62*XA((d-14)/12))*(e.cd>0?.35:e.rest?.78:1.08)*(second?.48:1)*(Math.abs(off)>1.1?.53:1)*(1-.42*near);
 e.angle+=TL(off,-turn*w,turn*w);
 const k=1-Math.exp(-w*(mark?18:6.2));if(!mark)angle=e.angle;
 e.vx+=(Math.sin(angle)*speed-e.vx)*k;e.vz+=(Math.cos(angle)*speed-e.vz)*k;
 const x=e.x,z=e.z;
 e.x+=w*e.vx;e.z+=w*e.vz;nI(e,.42,ob);
 // Wedged between two rocks: go round the other way.
 e.wedged=obstacle&&Math.hypot(e.x-x,e.z-z)<1.6*w?(e.wedged||0)+w:0;
 if(e.wedged>.45){e.side*=-1;e.wedged=0}
}
