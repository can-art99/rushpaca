// ---- kavusma sahnesi: kosu, burun buruna selam, sarilma, kilime dogru uzaklasma ----
// Zaman iki turlu akar: r gercek saniye (kamera, yazi), a sahne saniyesi (hayvanlar; yavas cekimde geri kalir).
const CINE={
 mom:[[-2.1,-98.7],[-1.02,-98.45],[-1.45,-97.98,.3]],dad:[[2.2,-98.8],[2.25,-98.95],[1.44,-98.1,-.32]], // yer: baslangic, selam, sarilma (son sayi yon)
 meet:[1.08,-95.32],kid:[0,-97.3],greet:1.35,turn:.8,hug:1.5,part:1.7};
function cineEase(a,b,v){return XA((v-a)/(b-a))}
function cineNew(s,watch){
 const d=Math.hypot(CINE.meet[0]-s.x,CINE.meet[1]-s.z);
 return {watch,r:0,a:0,x0:s.x,z0:s.z,a0:s.angle,run:Math.max(.55,Math.min(2.4,d/5.4)),mark:0,done:false,walk:0};
}
// Yavas cekim: kosunun sonunda yavaslar, sarilmada en yavas, uzaklasirken biraz acilir.
function cineRate(c){
 const u=c.a-c.run;
 return 1-.48*cineEase(-.5,.05,u)-.1*cineEase(CINE.greet,CINE.greet+CINE.turn,u)+.22*cineEase(cineHugEnd()-.1,cineHugEnd()+.5,u);
}
function cineHugEnd(){return CINE.greet+CINE.turn+CINE.hug}
function cineOver(c){return c.a-c.run>cineHugEnd()+CINE.part}
// Yavrunun yeri ve yonu: s.vx/vz kosu adimini, lift ziplamayi suruyor.
function cineKid(s,dt){
 const c=s.cine,k=Math.min(1,c.a/c.run),e=k<1?k*(1.35-.35*k*k):1,u=c.a-c.run,px=s.x,pz=s.z;
 const turn=cineEase(CINE.greet,CINE.greet+CINE.turn,u);
 s.x=c.x0+(CINE.meet[0]-c.x0)*e+(CINE.kid[0]-CINE.meet[0])*turn;
 s.z=c.z0+(CINE.meet[1]-c.z0)*e+(CINE.kid[1]-CINE.meet[1])*turn;
 if(dt>0&&k<1)s.vx=(s.x-px)/dt,s.vz=(s.z-pz)/dt;else{const f=Math.exp(-dt*9);s.vx*=f;s.vz*=f}
 const far=Math.hypot(CINE.meet[0]-c.x0,CINE.meet[1]-c.z0)>.6,mom=CINE.mom[1],see=Math.atan2(mom[0]-CINE.meet[0],mom[1]-CINE.meet[1]);
 const go=far?Math.atan2(CINE.meet[0]-c.x0,CINE.meet[1]-c.z0):see,face=c.a0+fg(go-c.a0)*XA(c.a/.3);
 const near=face+fg(see-face)*cineEase(-.6,0,u);
 s.angle=near+(near<0?-near:Math.PI*2-near)*turn;
 s.lift=.62*Math.sin(Math.PI*TL((u-CINE.greet)/CINE.turn,0,1))+.3*Math.max(0,Math.sin(Math.PI*TL((u-cineHugEnd()-.35)/.55,0,1)));
 s.turn=0;
}
// Boynu egmek: 1.25 ustundeki noktalar gogus hizasindan doner; one (pitch), yana (tilt), saga sola (yaw).
function cineNeck(p,pitch,tilt=0,yaw=0,up=0){
 for(let e=0;e<p.length;e+=3){
   const y=p[e+1]-up;if(y<1.2||y<1.55&&p[e+2]<.05)continue;
   const w=XA((y-1.2)/.75)*(y<1.55?XA((p[e+2]-.05)/.4):1),P=pitch*w,T=tilt*w,Y=yaw*w;
   let x=p[e],a=y-1.25,b=p[e+2]-.62;
   let q=a*Math.cos(P)-b*Math.sin(P);b=a*Math.sin(P)+b*Math.cos(P);a=q;
   q=x*Math.cos(T)+a*Math.sin(T);a=a*Math.cos(T)-x*Math.sin(T);x=q;
   q=x*Math.cos(Y)+b*Math.sin(Y);b=b*Math.cos(Y)-x*Math.sin(Y);x=q;
   p[e]=x;p[e+1]=1.25+a+up;p[e+2]=.62+b;
 }
}
function cineKidPose(s,p){
 const c=s.cine,u=c.a-c.run,G=CINE.greet,look=cineEase(-.3,.25,u)*(1-cineEase(G-.1,G+.4,u)),hug=cineEase(G+CINE.turn*.6,G+CINE.turn+.6,u),t=c.a;
 cineNeck(p,(-.12+.07*Math.sin(u*5))*look+.03*hug,.1*Math.sin(u*3.1)*look+(.07*Math.sin(t*2.1)-.05)*hug,(.1+.1*Math.sin(u*4))*look,s.lift/1.34);
}
// Once anne burun buruna selamlar, sonra baba da gelir; ikisi iki yandan boynunu dolar.
function cineParents(s,mother,father,t){
 const c=s.cine,u=c.a-c.run,G=CINE.greet,HE=cineHugEnd();
 [[mother,CINE.mom,1.17,-1,0],[father,CINE.dad,1.32,1,.7]].forEach(([m,P,k,side,o])=>{
   const go=cineEase(-.6*c.run,.15,u),join=side<0?cineEase(G+.05,G+CINE.turn,u):cineEase(G-.45,G+CINE.turn,u),hug=cineEase(G+CINE.turn*.35,G+CINE.turn+.3,u);
   const greet=side<0?cineEase(-.25,.3,u)*(1-cineEase(G-.05,G+.4,u)):0,r=m.root;
   const [x,z]=[0,1].map(j=>P[0][j]+(P[1][j]-P[0][j])*go+(P[2][j]-P[1][j])*join);
   const step=Math.min(1,(side<0?1.8:.5)*go*(1-go)*4+3.4*join*(1-join)*(side<0?.8:1));
   m.sample('Idle',t+o);if(step>.02)m.sample('Walk',c.a*1.3+o,step);
   const sway=Math.sin(c.a*2.3+o*2);
   cineNeck(m.p,(.27+.06*Math.sin(u*5+1))*greet+(side<0?.1:.2)*hug+.02*sway*hug+(side>0?.12*cineEase(0,.5,u)*(1-hug):0),(.08*Math.sin(u*3.1+2))*greet+(side<0?.26:-.31)*hug+.02*sway*hug,side*.1*hug);
   const base=TL(Math.atan2(s.x-x,s.z-z),-1.1,1.1);
   r.rotation.y=base+(P[2][2]-base)*join;
   r.position.set(x,.2*Math.max(0,Math.sin(Math.PI*TL((u-HE-.35-(side>0?.18:0))/.55,0,1))),z);
   r.scale.set(1.57*k,1.34*k,1.34*k);
 });
}
// Kamera anahtarlari: [sahne aninin yeri, konum, bakis noktasi, dikey aci]. Dar telefonda yatay kadraj sabit kalir.
const CINE_CAM=[
 [-2,[-4.4,2.3,-90.6],[1,1.9,-90],47],
 [-.5,[-5,2.7,-92],[.45,2.4,-96.6],41],
 [.4,[-5,3,-92.6],[.42,2.72,-96.6],35],
 [1.35,[-4.3,3.1,-91.4],[.36,2.76,-96.65],34],
 [2.35,[-.7,3.15,-87.9],[.03,2.85,-97],32],
 [3.65,[.45,3.2,-88.7],[.03,2.98,-97],30.5],
 [5.35,[0,3.9,-82.6],[0,2.75,-98.4],33]];
function cineCamera(c,kid,aspect,tmp){
 const u=c.a-c.run,K=CINE_CAM;let i=0;while(i<K.length-2&&u>K[i+1][0])i++;
 const A=K[i],B=K[i+1],T=TL((u-A[0])/(B[0]-A[0]),0,1),pre=K[Math.max(0,i-1)],post=K[Math.min(K.length-1,i+2)],h=B[0]-A[0];
 // sureye gore egimli Hermite: anahtarlarda durup kalkma olmaz
 const f=(g)=>{const p0=g(pre),p1=g(A),p2=g(B),p3=g(post),m1=i?(p2-p0)/(B[0]-pre[0])*h:0,m2=i<K.length-2?(p3-p1)/(post[0]-A[0])*h:0,t2=T*T,t3=t2*T;return (2*t3-3*t2+1)*p1+(t3-2*t2+T)*m1+(3*t2-2*t3)*p2+(t3-t2)*m2};
 const fov=f(q=>q[3])*Math.PI/180,wide=aspect<.462?.462/aspect:1;
 tmp.pos=[0,1,2].map(j=>f(q=>q[1][j]));tmp.look=[0,1,2].map(j=>f(q=>q[2][j]));
 const run=1-cineEase(-.95,.05,u);tmp.look=tmp.look.map((v,j)=>v+((j===1?2.15:j?kid[1]-1.15:kid[0]-.1)-v)*run);
 tmp.fov=360/Math.PI*Math.atan(Math.tan(fov/2)*wide);
 return tmp;
}
// Kilim dilinde kucuk kalpler: yavasca yukselir.
function cineHearts(parent){
 const pool=Array.from({length:7},(_,i)=>{const g=hA(parent),c=i%3===1?'f2c14e':'ef472d';const d=mA(g,c,0,0,0,.2,.2,.07,0);d.rotation.z=Math.PI/4;for(const s of [-1,1])BL(g,c,s*.072,.074,0,.104,.104,.05,10,6);sw(g);g.visible=false;return g});
 return (s,t,cam)=>{
   const c=s.cine,u=c?c.a-c.run-CINE.greet-.15:-1;
   pool.forEach((g,i)=>{
     const v=(u-i*.42)/1.9;g.visible=v>0&&v<1&&!!c;if(!g.visible)return;
     const x=[-.35,.5,.05,-.75,.8,-.15,.4][i];
     g.position.set(x+.13*Math.sin(v*6+i),3.55+1.2*v+(i%2)*.18,-96.4-.12*i);g.rotation.y=.35*Math.sin(v*5+i*2);g.scale.setScalar(.85*XA(v*5)*(1-XA((v-.72)/.28)));
   });
 };
}
