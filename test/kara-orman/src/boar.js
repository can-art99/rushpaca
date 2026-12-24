// ---- 07 KARA ORMAN: yaban domuzu, dereler, yagmur ----
// Durak sirasi: serander, degirmen (selalenin yaninda), yayla evi.
const KARA_STOPS=[{x:7,z:-18,radius:2.8},{x:-7,z:-33,radius:2.8},{x:6,z:-87,radius:2.8}];
const karaPath=z=>5*Math.sin(-.07*z);
// Dereler x boyunca akar; kopruden gecmeyen alpaka suda yavaslar ama tukurugu dolar.
const KARA_STREAMS=[-42,-66],KARA_FALL={x:-16.5,z:-46.4};
const karaZ=(i,x)=>KARA_STREAMS[i]+1.3*Math.sin(x*.17+i*2.1);
const karaBridge=i=>{const x=karaPath(KARA_STREAMS[i]);return {x,z:karaZ(i,x)}};
function karaWater(x,z){
 let d=Math.hypot(x-KARA_FALL.x,z+42.4)-3.7;
 for(let i=0;i<2;i++)if(i||x>KARA_FALL.x)d=Math.min(d,Math.abs(z-karaZ(i,x))-2.25);
 return d;
}
function karaWade(s){
 if(s.lift>.12||karaWater(s.x,s.z)>-.15)return false;
 for(let i=0;i<2;i++){const b=karaBridge(i);if(Math.abs(s.x-b.x)<1.62&&Math.abs(s.z-b.z)<4)return false}
 return true;
}
// Yagmur sureyle gelir gider: gorus kisalir, tukuruk yavasca dolar, YANKI sisi acar.
function karaWeather(s,w,emit){
 if(s.rainLeft>0){if((s.rainLeft-=w)<=0)s.rainNext=s.t+17+Math.random()*8}
 else if(s.started&&!s.complete&&s.t>=(s.rainNext??15)){s.rainLeft=13;emit?.('rain',s)}
 s.rain=(s.rain||0)+((s.rainLeft>0?1:0)-(s.rain||0))*(1-Math.exp(-w*1.3));
 s.water=Math.min(RP_WATER_MAX,s.water+w*.7*s.rain);
 s.wade=karaWade(s);
 if(s.wade&&s.vx*s.vx+s.vz*s.vz>4&&s.t>(s.wadeAt||0)){s.wadeAt=s.t+.26;emit?.('wade',s)}
}
// Domuz: kurttan biraz yavas kovalar. Yolu acikken durup esinir, seritte yon gosterir, sonra duz hucum eder.
// Hucum yonu son BOAR_LOCK saniyede sabittir. Agaca ya da kayaya carparsa sersemler: tek tukuruk yeter.
const BOAR_MARK=.95,BOAR_LOCK=.28,BOAR_RUN=17,BOAR_REST=5;
function karaSpawn(s,e,ob){
 for(let j=0;j<60;j++){
   const a=s.angle+[.5,-.7,2.2,-2.2,1.3,-1.4][(s.arrivals+j)%6]+j*.37,r=j<40?17:13,x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;
   if(Math.abs(x)>25.5||z<-103||z>11||karaWater(x,z)<.5)continue;
   if(ob.some(k=>Math.hypot(x-k.x,z-k.z)<k.r+.8)||s.pursuers.some(k=>k!==e&&k.live&&Math.hypot(x-k.x,z-k.z)<4))continue;
   s.arrivals++;
   Object.assign(e,{x,z,live:true,wolf:true,fennec:false,angle:Math.atan2(s.x-x,s.z-z),appear:0,stun:0,daze:0,blind:0,flee:0,vx:0,vz:0,avoidance:0,lastX:undefined,rest:0,warn:0,rush:0,aim:0,mode:'stalk',cd:0,pounce:1.2+.5*e.idx,crashed:false});
   return;
 }
 e.live=false;e.again=s.t+.6;
}
function karaHunt(s,e,w,ob,emit,closest){
 e.cd=(e.cd||0)-w;e.pounce=Math.max(0,(e.pounce||0)-w);
 const dx=s.x-e.x,dz=s.z-e.z,d=Math.hypot(dx,dz),hurt=e.stun>0||e.daze>0||e.blind>0;
 if(d>31&&e.mode!=='charge')return karaSpawn(s,e,ob);
 if(e.mode==='charge'){
   e.appear+=w;
   if(hurt||s.complete){e.mode='stalk';e.vx*=.2;e.vz*=.2;return}
   const dt=Math.min(w,Math.max(0,e.cd+w));
   e.vx=BOAR_RUN*Math.sin(e.aim);e.vz=BOAR_RUN*Math.cos(e.aim);
   e.x+=dt*e.vx;e.z+=dt*e.vz;nI(e,.5,ob);
   if(e.vx*e.vx+e.vz*e.vz<.62*BOAR_RUN*BOAR_RUN){
     // kafadan carpma: mavi halka hemen yanar
     e.mode='stalk';e.daze=2.7;e.rest=1.85;e.vx=e.vz=0;e.pounce=BOAR_REST;emit?.('boarCrash',e);return
   }
   if(s.t>(e.dustAt||0)){e.dustAt=s.t+.1;emit?.('boarDust',e)}
   if(e.cd<=0||Math.abs(e.x)>26.8){e.mode='skid';e.cd=.8;emit?.('boarSkid',e)}
   return;
 }
 if(e.mode==='skid'&&!hurt){
   const k=Math.exp(-w*5);e.vx*=k;e.vz*=k;e.x+=w*e.vx;e.z+=w*e.vz;nI(e,.5,ob);
   if(e.cd<=0){e.mode='stalk';e.rest=1.7}
   return;
 }
 if(e.mode==='mark'&&!hurt&&!s.complete){
   e.vx=e.vz=0;
   if(e.cd>BOAR_LOCK){
     const t=BOAR_LOCK+Math.min(.6,d/BOAR_RUN),x=dx+s.vx*t,z=dz+s.vz*t;
     e.aim=Math.atan2(x,z);e.range=TL(Math.hypot(x,z)+4.5,8,15);
   }
   e.angle+=TL(fg(e.aim-e.angle),-9*w,9*w);
   if(e.cd<=0){e.mode='charge';e.angle=e.aim;e.cd=e.range/BOAR_RUN;emit?.('boarCharge',e)}
   return;
 }
 e.mode='stalk';
 Zs(s,e,w,ob,emit,closest);
 if(hurt)return;
 e.x-=.12*w*e.vx;e.z-=.12*w*e.vz;
 // ilk 40 sn hucumlar seyrek, sonra araliklar kisalir
 if(!e.pounce&&!e.rest&&e.appear>.9&&d>4.4&&d<11.5&&s.started&&!s.complete&&s.t>=(s.chargeAt||0)&&!capBlock(e,dx,dz,ob)){
   e.mode='mark';e.cd=BOAR_MARK;e.aim=Math.atan2(dx,dz);e.range=9;e.pounce=BOAR_REST+BOAR_MARK;
   s.chargeAt=s.t+(s.t-(s.goalT||0)>40?1.7:2.8);emit?.('boarMark',e);
 }
}
// Hucum seridi: yere yatik kirmizi oklar
function karaLane(parent){
 const lane=hA(parent);
 for(const x of [-1.05,1.05])mA(lane,'ff5a3c',x,.05,5,.12,.05,8.8,0);
 for(let k=0;k<6;k++)rpChevron(lane,'7a2016',k*1.5+1.2,1.3,.46,.05),rpChevron(lane,k%2?'ffc45e':'ff6a45',k*1.5+1.2,1.3,.3,.08);
 const mesh=sw(lane);mesh.layers.set(1);
 return mesh.parent||lane;
}
function karaPose(m,c,t){
 const root=m.root,lane=m.trail;
 root.rotation.order='YXZ';root.rotation.x=0;
 lane.visible=c.live&&c.mode==='mark'&&!c.daze&&!c.stun;
 if(lane.visible){
   lane.position.set(c.x,.05,c.z);lane.rotation.y=c.aim||0;
   lane.scale.set(c.cd>BOAR_LOCK?.86+.1*Math.sin(t*18):1.12,1,(c.range||9)/9.4);
   root.rotation.x=.17;root.position.x+=.035*Math.sin(t*47);
 }else if(c.mode==='charge')root.rotation.x=.09;
 else if(c.mode==='skid')root.rotation.x=-.08;
}
