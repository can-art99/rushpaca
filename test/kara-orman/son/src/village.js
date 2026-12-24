const SON_STORM=["454f66","2b3247","8fe3ff","1d2233","fff6e2"],SON_FLASH=["b9c6da","8d9ab5","e9fbff","5b6680","ffffff"];
// Ayinin cizimi: iki ayak ustune kalkma, hucum egimi, firtina halkalari; firtina dininca kucuk, sakin bir ayi kalir.
function sonBear(m,c,t,dt,root){
 if(!m.storm){
   const g=hA(root);
   for(let i=0;i<3;i++)for(let j=0;j<7;j++){const a=j*.9+i*2,r=1.35+i*.22;const b=BL(g,['9fb4cf','c8d8ea','7c90ad'][i],Math.sin(a)*r,.35+i*.62,Math.cos(a)*r*1.15,.1+.03*(j%3),.05,.24,6,3);b.rotation.y=a+1.57}
   m.storm=g;sw(g);m.rear=0;m.lit=false;
 }
 const want=c.mode==='rear'?XA((c.cd>.16?1:c.cd/.16)*1.1):c.mode==='intro'&&c.cd<2.1&&c.cd>.8||c.mode==='roar'&&c.cd>.5?.8:0;
 m.rear+=(want-m.rear)*(1-Math.exp(-dt*(want<m.rear?26:7)));
 const s=1-.52*(c.shrink||0),k=.658*3.05*s*(c.flee>0&&!c.live?XA(c.flee/.4):XA((c.appear+.01)/.5));
 root.rotation.order='YXZ';root.scale.setScalar(k);
 root.position.y=.017+m.rear*1.15*s;root.rotation.x=-.78*m.rear+(c.mode==='charge'?.07:0);
 root.rotation.z=c.daze>0?.1*Math.sin(t*5):c.mode==='fall'?.05*Math.sin(t*9)*(1-(c.shrink||0)):0;
 if(c.mode==='mark')root.position.x+=.05*Math.sin(t*41);
 m.storm.visible=!(c.shrink>.5)&&c.mode!=='calm';m.storm.rotation.y=-t*(c.daze>0?.8:3.4);m.storm.scale.setScalar(1+.05*Math.sin(t*6));
 const lit=c.hurt>0;if(lit!==m.lit){m.lit=lit;m.swap(lit?SON_FLASH:SON_STORM)}
 if(c.shrink>0&&!m.clean){m.clean=true;m.swap(["9a6b47","6f4a31","141019","2c2430","fff6e2"])}
 const lane=m.trail;lane.visible=c.live&&c.mode==='mark';
 if(lane.visible){lane.position.set(c.x,.06,c.z);lane.rotation.y=c.aim||0;lane.scale.set(1.75*(c.cd>.3?.88+.08*Math.sin(t*18):1),1,(c.range||10)/9.4)}
 m.ring.visible=c.daze>0&&c.live;
}
function sonFamily(parent,x,z,look,scale,angle){
 const mix=(c,to,k)=>{let o='';for(let i=0;i<6;i+=2)o+=Math.round(parseInt(c.substr(i,2),16)*(1-k)+parseInt(to.substr(i,2),16)*k).toString(16).padStart(2,'0');return o};
 const pal=sL.hero.palette.map(c=>{
   const [r,g,b]=[0,2,4].map(i=>parseInt(c.substr(i,2),16));
   if(!(r>150&&g>90&&r>g&&g>b))return c; // yalniz turuncu-krem yun
   return look==='anne'?mix(c,'fff0dc',.62):mix(c,'6b3620',.55);
 });
 const m=PM(parent,'hero',pal);m.root.position.set(x,0,z);m.root.rotation.y=angle;m.root.scale.set(1.57*scale,1.34*scale,1.34*scale);
 xI(m.root,0,0,0,.62,1.11,.58);
 return m;
}
function sonMap(stage,parent){
 const seed=MQ(818),near=[],reserve=[],movers=[];
 function tiles(size,material,layer){
   const groups=new Map();
   return {
     at(x,z){const key=Math.floor(x/size)*1024+Math.floor(z/size);if(!groups.has(key))groups.set(key,hA(parent));return groups.get(key)},
     finish(){for(const part of groups.values()){const mesh=sw(part);mesh.material=material;mesh.layers.set(layer);mesh.geometry.computeBoundingSphere()}groups.clear()}
   };
 }
 const A=SON_ARENA,inArena=(x,z,pad=0)=>Math.hypot(x-A.x,z-A.z)<A.r+pad;
 const floor=new Ww(104,214,72,140);floor.translate(0,46,0);floor.rotateX(-Math.PI/2);
 const bed=ew(parent,floor,(x,y,z)=>{
   const n=.5+.2*Math.sin(.4*x+.31*z)+.14*Math.cos(.57*z-.29*x)+.09*Math.cos(1.5*x+1.2*z);
   let g=bw('7c9148','bcb965',n);g=bw(g,'c9a45f',XA((n-.62)*3)*.5);
   const r=Math.hypot(x-A.x,z-A.z);
   g=bw(g,bw('b98d5c','dcb987',n),XA((2.9-Math.abs(x-sonPath(z))+.4*Math.sin(z*1.7+x))/1.4)*.92*(r<A.r?0:1));
   if(r<A.r+1.2){ // tezgah meydani: tas doseme, kilim gibi halkalar
     g=bw(g,bw('bfa583','dbc7a2',n),XA((A.r+1.2-r)/1.1));
   }
   return g;
 });
 bed.material=stage.surface(1);bed.layers.set(1);
 const sight=stage.surface(0),focus=vQ();
 for(const mat of [sight,bed.material])mat.fragmentShader=mat.fragmentShader.replace(/float v=cmp[\s\S]*?return mask\*v\*\.1;/,
   'return .25*mask*(cmp(vec2(-.8,-.4),d)+cmp(vec2(.4,-.8),d)+cmp(vec2(.8,.4),d)+cmp(vec2(-.4,.8),d));');
 sight.uniforms.capFocus={value:focus};
 sight.fragmentShader='uniform vec3 capFocus;\n'+sight.fragmentShader.replace('void main(){',`void main(){
   vec3 ray=normalize(cameraPosition-capFocus),offset=w-capFocus;
   float front=dot(offset,ray);
   if(front>0.0){
     float r=length(offset-front*ray);
     float pattern=fract(0.06711056*gl_FragCoord.x+0.00583715*gl_FragCoord.y);
     if(fract(52.982*pattern)<.9*(1.-smoothstep(1.3,3.1,r))*smoothstep(0.,.8,front))discard;
   }`);
 const big=tiles(18,sight,0),cover=tiles(14,Cw,1);
 function gable(o,color,y,w,d,h){
   for(const s of [-1,1])mA(o,color,s*w*.27,y+h*.42,0,w*.66,.14,d,0).rotation.z=-s*Math.atan2(h,w*.55);
   mA(o,'5b3524',0,y+h*.93,0,.2,.16,d+.1,0);
 }
 const RUG=['c8362b','f2c14e','1f8e8a','f7eddc','7d2026'];
 function house(x,z,a,s,k){
   const o=hA(big.at(x,z),x,0,z);o.rotation.y=a;o.scale.setScalar(s);
   mA(o,'a99a82',0,.65,0,4,1.3,3.2,.06);mA(o,['e8d3ac','dcbf92','f0dfbe'][k%3],0,1.95,0,3.8,1.5,3,.03);
   for(const px of [-1.85,0,1.85])mA(o,'7a5236',px,1.95,1.5,.12,1.5,.08,0);
   gable(o,['a9502f','8f4229','b9623a'][k%3],2.65,4.8,3.8,1.5);
   mA(o,'5b3d28',.85,.95,1.62,.85,1.6,.1,0);
   mA(o,'fff1c9',-.95,1.95,1.53,.7,.7,.08,0);mA(o,'ffcf5e',-.95,1.95,1.57,.54,.54,.08,0);
   mA(o,'8c8578',-1.2,3.7,-.6,.5,1.2,.5,.04);
   for(let j=0;j<4;j++)mA(o,RUG[(j+k)%5],-.95,1.2-j*.16,1.66,.95,.16,.05,0);
   reserve.push({x,z,r:2.15*s});
 }
 [[-14.5,-7,.5,1,0],[14,-10,-.5,1.05,1],[-17,-27,.75,1.05,2],[16.5,-25,-.7,1,0],[-15.5,-43,.6,1,1],[17.5,-48,-.7,1.1,2],[15,-63,-.8,1,0],[-17.5,-67,.8,1.05,1],[20.5,-80,-1,1,1],[-20.5,-82,1,1,2],[19.5,-98,-1,1.05,0],[-19.5,-99,1,1,1]].forEach(q=>house(...q));
 // kavaklar ve meyve agaclari
 function poplar(x,z,s){const o=hA(big.at(x,z),x,0,z);Jw(o,'7a6248',0,.8*s,0,.1*s,1.6*s,.16*s,6);BL(o,'8aa445',0,3*s,0,.72*s,2.3*s,.72*s,7,6);BL(o,'a9b954',.18*s,3.6*s,.16*s,.5*s,1.5*s,.5*s,7,5);reserve.push({x,z,r:.45})}
 function orchard(x,z,s){const o=hA(big.at(x,z),x,0,z);Jw(o,'6f4e36',0,.7*s,0,.13*s,1.4*s,.19*s,6);BL(o,'7f9a3f',0,2*s,0,1.15*s,.95*s,1.15*s,8,5);BL(o,'98ad4c',.4*s,2.4*s,.3*s,.7*s,.6*s,.7*s,7,5);for(let j=0;j<6;j++)BL(o,'d9452f',Math.sin(j*1.1)*s*1.02,(1.75+.3*(j%3))*s,Math.cos(j*1.1)*s*1.02,.13,.13,.13,6,4);reserve.push({x,z,r:.5})}
 const free=(x,z,p)=>Math.abs(x-sonPath(z))>p+2&&!inArena(x,z,2.5)&&!SON_STOPS.some(q=>Math.hypot(x-q.x,z-q.z-1.4)<5.4)&&!SON_WELLS.some(q=>Math.hypot(x-q[0],z-q[1])<3)&&!reserve.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+2.2);
 for(let j=0,n=0;j<300&&n<34;j++){const x=seed()*48-24,z=8-seed()*112;if(!free(x,z,1))continue;n++;seed()<.45?poplar(x,z,.9+seed()*.4):orchard(x,z,.85+seed()*.35)}
 for(let z=15;z>-110;z-=3.7)for(const s of [-1,1]){poplar(s*(26.5+seed()*1.2),z+seed()*2,1+seed()*.5);if(seed()<.6)orchard(s*(30+seed()),z,1.1)}
 for(let x=-26;x<=26;x+=3.4){poplar(x,-109+seed()*1.5,1.1+seed()*.5);orchard(x+1.5,16+seed(),.8)}
 // meydandaki dikili taslar: ayi bunlara carpinca sersemler
 for(const [x,z] of SON_STONES){
   const o=hA(big.at(x,z),x,0,z);o.rotation.y=seed()*.6-.3;
   mA(o,'8f8a80',0,1.25,0,1.35,2.5,1.05,.12).rotation.z=seed()*.1-.05;mA(o,'a39d90',0,2.5,0,1.05,.35,.85,.1);
   for(let j=0;j<3;j++)rpRhombusUp(o,['c8362b','f2c14e','1f8e8a'][j],.55+j*.62);
   reserve.push({x,z,r:.98,stone:true});
 }
 function rpRhombusUp(o,color,y){const m=mA(o,color,0,y,.56,.4,.4,.06,0);m.rotation.z=Math.PI/4}
 big.finish();
 // cesmeler: tukuruk burada hizla dolar
 for(const [x,z] of SON_WELLS){
   const at=cover.at(x,z);
   Jw(at,'8f8a7a',x,.32,z,1.05,.64,1.15,10);Jw(at,'d3c7ab',x,.66,z,1.14,.1,1.14,10);Jw(at,'46bfe0',x,.7,z,.88,.06,.88,16);
   mA(at,'b9b8a6',x,1.1,z-.95,.8,2,.3,.04);BL(at,'c99a3c',x,1.55,z-.74,.1,.1,.14,6,4);
   const flow=mA(parent,'c9f4fb',x,1.1,z-.62,.09,.8,.09,0);movers.push((s,t)=>flow.scale.x=.8+.25*Math.sin(t*9+x));
   reserve.push({x,z,r:1.05,low:.7});
 }
 // camasir ipinde kilimler, saman, kazik cit, cicek, fener
 function line(x,z,a,k){
   const o=hA(cover.at(x,z),x,0,z);o.rotation.y=a;
   for(const s of [-2,2])Jw(o,'6b472c',s,1.05,0,.07,2.1,.09,6);mA(o,'e8dcc0',0,2,0,4,.04,.04,0);
   for(let j=0;j<2;j++)for(let r=0;r<6;r++)mA(o,RUG[(r+j*2+k)%5],-.95+j*1.9,1.86-r*.21,0,1.45,.21,.06,0);
   for(const s of [-1,1])reserve.push({x:x+s*2*Math.cos(a),z:z-s*2*Math.sin(a),r:.2});
 }
 line(-13.5,-20,.5,0);line(13,-19,-.4,1);line(-14,-35,.3,2);line(14.5,-55,-.5,3);line(12.5,-71,-.5,0);line(-13.5,-73,.5,1);
 for(const [x,z] of [[-19,-14],[20,-17],[-21,-52],[20,-37],[-12,-8.5],[10,-52]]){const at=cover.at(x,z);for(const [a,b,y] of [[0,0,.5],[1.1,.2,.5],[.5,.1,1.35]]){const m=Jw(at,y>1?'e6c25c':'d4ab48',x+a,y,z+b,.5,1.1,.5,10);m.rotation.x=Math.PI/2}reserve.push({x:x+.5,z:z+.1,r:1})}
 for(let z=6;z>-70;z-=9){const x=sonPath(z)-3.3;if(reserve.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.6)||SON_STOPS.some(q=>Math.hypot(x-q.x,z-q.z-3)<3))continue;const at=cover.at(x,z);Jw(at,'5b3d28',x,.8,z,.05,1.6,.07,5);BL(at,'ffcf5e',x,1.72,z,.16,.21,.16,7,5)}
 for(let j=0;j<16;j++){const a=j*Math.PI/8+.2,x=A.x+Math.sin(a)*(A.r+1.3),z=A.z+Math.cos(a)*(A.r+1.3);if(Math.abs(x)<3.4)continue;const at=cover.at(x,z);Jw(at,'5b3d28',x,.75,z,.06,1.5,.08,5);BL(at,'ffb84a',x,1.62,z,.18,.24,.18,7,5)}
 for(let j=0;j<420;j++){
   const x=seed()*54-27,z=12-seed()*120;if(Math.abs(x-sonPath(z))<2.5||inArena(x,z,.6)||reserve.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.25))continue;
   const at=cover.at(x,z);
   if(j%5===0)rpPlace(at,'Wildflower',x,.01,z,.6+seed()*.5,seed()*6);
   else BL(at,['8a9c45','a5a850','c9a95c','6f8a3e'][j%4],x,.07,z,.12+seed()*.26,.09+seed()*.15,.22,6,3);
 }
 cover.finish();
 // meydan dosemesi: ic ice kilim halkalari ve ortada sekiz koseli motif
 {
   const o=hA(parent,A.x,0,A.z);
   for(const [r,c,w] of [[11.9,'7d2026',.2],[11.4,'f2c14e',.1],[8.1,'1f7f7c',.17],[4.2,'b3432e',.17]]){const m=pw(o,c,0,0,0,r,w,72,3);m.rotation.x=Math.PI/2;m.scale.z=.12}
   for(let j=0;j<24;j++){const a=j*Math.PI/12;rpDiamond(o,j%2?'c8362b':'1f8e8a',Math.sin(a)*9.8,.02,Math.cos(a)*9.8,.62,.03)}
   for(let j=0;j<8;j++){const a=j*Math.PI/4;rpDiamond(o,j%2?'f2c14e':'c8362b',Math.sin(a)*2.5,.02,Math.cos(a)*2.5,.95,.03).rotation.y=a+Math.PI/4}
   rpDiamond(o,'1f8e8a',0,.02,0,1.5,.03);
   const m=sw(o);m.layers.set(1);
 }
 // ---- tezgah ----
 const loom=hA(parent,0,0,-101.4);
 {
   const f=hA(loom);
   for(const s of [-2.9,2.9]){Jw(f,'6b4429',s,2.6,0,.2,5.2,.27,8);mA(f,'8a5c38',s,.25,.35,.55,.5,1.7,.05);BL(f,'ffca54',s,5.35,0,.27)}
   Jw(f,'8a5c38',0,5,0,.19,6.4,.19,8).rotation.z=Math.PI/2;Jw(f,'8a5c38',0,.62,0,.22,6.2,.22,8).rotation.z=Math.PI/2;
   for(let k=0;k<27;k++)mA(f,'f3e6c8',-2.34+k*.18,2.8,0,.035,4.3,.03,0);
   sw(f);reserve.push({x:-2,z:-101.4,r:1.3},{x:0,z:-101.6,r:1.3},{x:2,z:-101.4,r:1.3});
 }
 const cloth=hA(loom),ROWS=16,COLS=13;
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
   const d=Math.abs(c-6)+Math.abs((r%8)-3.5);
   mA(cloth,r===0||r===ROWS-1?'7d2026':d<1.6?'fff1d2':d<3?'f2c14e':d<4.6?'1f8e8a':d<6.1?'c8362b':'7d2026',-2.28+c*.38,.95+r*.25,.05,.38,.25,.07,0);
 }
 const woven=sw(cloth);woven.frustumCulled=false;
 let shown=-1;
 function weave(s){
   const n=s.complete?ROWS:s.tents===5?14:s.boss&&s.tents===4?6+Math.floor(8*(1-s.boss.hp/SON_HP)):Math.min(3,s.tents)*2;
   if(n!==shown)shown=n,woven.visible=n>0,woven.geometry.setDrawRange(0,n*COLS*36);
 }
 const mother=sonFamily(parent,-2.1,-98.7,'anne',1.17,-.25),father=sonFamily(parent,2.2,-98.8,'baba',1.32,.25);
 mother.root.visible=father.root.visible=false;
 const bell=hA(father.root,0,0,0);
 // ---- duraklar ----
 function camp(o,idx){
   if(idx===0){ // koy cesmesi
     mA(o,'b9ab8e',0,1.4,-1.1,3.6,2.8,.6,.06);mA(o,'d3c7ab',0,2.9,-1.1,4,.35,.8,.05);mA(o,'8f8a7a',0,.35,-.35,3.4,.7,1.1,.05);mA(o,'46bfe0',0,.7,-.35,3,.06,.8,0);
     for(const s of [-.8,.8])BL(o,'c99a3c',s,1.5,-.76,.13,.13,.18,6,4);for(let j=0;j<5;j++){const m=mA(o,RUG[j],-1.2+j*.6,2.15,-.78,.34,.34,.05,0);m.rotation.z=Math.PI/4}
   }else if(idx===1){ // boyahane kazanlari
     mA(o,'7a5236',0,1.55,-1.7,4.2,.14,.14,0);for(const s of [-2,2])Jw(o,'6b472c',s,1.1,-1.7,.1,2.2,.13,6);
     [['c8362b',-1.35,-.5],['1f8e8a',0,-1],['f2c14e',1.35,-.5]].forEach(([c,x,z],j)=>{Jw(o,'4b4038',x,.45,z,.62,.9,.46,12);Jw(o,c,x,.89,z,.54,.06,.54,14);for(let r=0;r<3;r++)mA(o,c,x,1.42-r*.02,-1.7+r*.01,.8,.9,.06,0)});
   }else{ // yun ambari
     mA(o,'8a5c38',0,1.1,-1.2,3.8,2.2,2.4,.04);for(let k=0;k<7;k++)mA(o,'6b472c',-1.65+k*.55,1.1,.02,.08,2.2,.05,0);gable(o,'a9502f',2.2,4.6,3.2,1.4);
     mA(o,'3a271c',0,.95,.04,1.4,1.8,.08,0);for(const [x,y,r] of [[-.35,.35,.42],[.4,.32,.38],[.05,.8,.36]])BL(o,'fff4e2',x,y,.3,r,r*.8,r*.8,8,6);
   }
   for(const s of [-1,1]){Jw(o,'6b472c',s*2,1.2,1.3,.07,2.4,.09,6);BL(o,'ffca54',s*2,2.5,1.3,.17)}
   for(let j=0;j<6;j++)mA(o,RUG[j%5],0,2.3-j*.1,1.3,4,.1,.08,0);
 }
 const guides=SON_STOPS.map(({x,z},idx)=>{
   const root=hA(parent,x,0,z),fixed=hA(root),prize=hA(root,0,2.2,3.1);
   camp(fixed,idx);reserve.push({x:x-1,z:z-1.1,r:1.35},{x:x+1,z:z-1.1,r:1.35});
   rpPlace(prize,'Thread',0,-.4,0,1.6);sw(fixed).material=sight;
   const glow=pw(root,'ffc965',0,.12,3.1,2.3,.1,30,5),halo=pw(root,'fff5ae',0,.13,3.1,1,.055,30,4);
   glow.rotation.x=halo.rotation.x=Math.PI/2;return {root,prize,glow,halo};
 });
 const last=hA(parent),lastGlow=pw(last,'ffc965',0,.12,0,2.1,.1,30,5),lastHalo=pw(last,'fff5ae',0,.13,0,1,.055,30,4);
 lastGlow.rotation.x=lastHalo.rotation.x=Math.PI/2;last.visible=false;
 const beam=hA(parent);
 for(let k=0;k<6;k++)rpChevron(beam,RP_K.ink,k*1.72,1.08,.26,.07),rpChevron(beam,k%2?RP_K.cream:RP_K.gold,k*1.72,1,.15,.1);
 rpDiamond(beam,RP_K.teal,0,.1,6*1.72+.2,.5,.06);sw(beam);
 const echoRing=rpEchoRing(parent);
 // ---- firtina duvari, dalga halkalari, yildirimlar ----
 const wall=hA(parent,A.x,0,A.z);
 for(let j=0;j<54;j++){const a=j*Math.PI/27,r=A.r+1.6+.5*Math.sin(j*2.3);const b=BL(wall,['8ea1b8','b5c5d6','6f8099'][j%3],Math.sin(a)*r,.35+.45*(j%4),Math.cos(a)*r,.35+.12*(j%3),.17,1.1,7,4);b.rotation.y=a+1.57}
 sw(wall);wall.visible=false;
 const rings=[0,1].map(()=>{const g=hA(parent),a=pw(g,'ff7a48',0,.14,0,1,.045,56,4),b=pw(g,'fff0c4',0,.2,0,.955,.018,56,4);a.rotation.x=b.rotation.x=Math.PI/2;g.visible=false;return g});
 const slamMark=pw(parent,'ff5a3c',0,.1,0,1.9,.1,36,5);slamMark.rotation.x=Math.PI/2;slamMark.visible=false;
 const bolts=[0,1,2,3].map(()=>{const g=hA(parent),r=pw(g,'8fe3ff',0,.1,0,1.7,.09,34,5),c=pw(g,'fff6d8',0,.11,0,1,.06,30,4),f=hA(g);r.rotation.x=c.rotation.x=Math.PI/2;
   let px=0,pz=0;for(let k=0;k<6;k++){const nx=k===5?0:(k%2?.5:-.5),m=mA(f,k%2?'dff6ff':'a9e6ff',(px+nx)/2,8.4-k*1.5,0,.24,1.75,.24,0);m.rotation.z=Math.atan2(px-nx,1.5)*-1;px=nx}
   sw(f);g.visible=false;return {g,c,f}});
 const goalPoint=i=>i<3?{x:SON_STOPS[i].x,z:SON_STOPS[i].z+3.1,radius:2.8}:i===3?{x:0,z:-79,radius:3}:i===5?{x:0,z:-96.2,radius:2.4}:{x:A.x,z:A.z,radius:0};
 const stops=[...SON_STOPS.map(t=>({x:t.x,z:t.z+3.1})),{x:0,z:-96}];stops.capValley=true;
 const loot=mf(parent,reserve,stops,stage.camera);
 return {
   family:{mother,father},
   reset(){loot.reset();shown=-1;mother.root.visible=father.root.visible=last.visible=wall.visible=false;for(const r of rings)r.visible=false;for(const b of bolts)b.g.visible=false},
   goalPoint,
   around(s){
     near.length=0;
     for(const o of reserve){
       if(o.open)continue;
       if(o.stone||Math.abs(o.x-s.x)<26+o.r&&Math.abs(o.z-s.z)<26+o.r){near.push(o);continue}
       for(const c of s.pursuers)if((c.live||c.flee>0)&&Math.abs(c.x-o.x)<8+o.r&&Math.abs(c.z-o.z)<8+o.r){near.push(o);break}
     }
     return near;
   },
   update(s,t,collect){
     focus.set(s.x,1+(s.lift||0),s.z);
     for(const move of movers)move(s,t);
     if(!s.complete)loot.update(s,t,collect);
     weave(s);
     guides.forEach(({root,prize,glow,halo},j)=>{
       root.visible=Math.abs(s.z-root.position.z)<55;glow.visible=halo.visible=j===s.tents;halo.scale.setScalar(1+t*.72%1*1.42);
       prize.visible=j>=s.tents;prize.rotation.y=.5*Math.sin(t*1.7+j);prize.position.y=2.2+.18*Math.sin(t*2.4+j);
     });
     const fam=s.tents===5&&s.calm>2.4;
     last.visible=(s.tents===3||fam)&&!s.complete;
     if(last.visible){const p=goalPoint(s.tents);last.position.set(p.x,0,p.z);lastHalo.scale.setScalar(1+t*.72%1*1.42)}
     mother.root.visible=father.root.visible=fam;
     if(fam){
       const pop=XA((s.calm-2.4)/.6),hop=s.complete?.16*Math.abs(Math.sin(t*5)):0;
       [[mother,1.17,0],[father,1.32,.7]].forEach(([m,k,o])=>{
         m.sample('Idle',t+o);m.root.scale.set(1.57*k*pop,1.34*k*pop,1.34*k*pop);m.root.position.y=hop*(o?.8:1);
         const a=Math.atan2(s.x-m.root.position.x,s.z-m.root.position.z);m.root.rotation.y=TL(a,-1.1,1.1);
       });
     }
     const b=s.boss,fight=s.tents===4;
     wall.visible=fight&&s.storm>.2;if(wall.visible){wall.rotation.y=-t*.9;wall.scale.y=XA((s.storm-.2)*3)}
     rings.forEach((g,i)=>{const q=fight&&b.waves[i];g.visible=!!q;if(q){g.position.set(q.x,0,q.z);g.scale.set(q.r,1,q.r)}});
     const e=s.pursuers[4];slamMark.visible=fight&&e.mode==='rear';
     if(slamMark.visible){slamMark.position.set(e.x+1.2*Math.sin(e.angle),.1,e.z+1.2*Math.cos(e.angle));slamMark.scale.setScalar(.7+.35*XA(1-e.cd))}
     bolts.forEach((o,i)=>{const q=fight&&b.bolts[i];o.g.visible=!!q;if(q){o.g.position.set(q.x,0,q.z);o.c.visible=q.t>0;o.c.scale.setScalar(Math.max(.05,1.6*q.t/1.05));o.f.visible=q.t<=0&&q.t>-.2}});
     echoRing(s,t);
     const point=goalPoint(s.tents);
     beam.visible=s.echo>0&&!fight&&!s.complete;
     if(beam.visible){const a=Math.atan2(point.x-s.x,point.z-s.z);beam.position.set(s.x+Math.sin(a)*2.6,.045,s.z+Math.cos(a)*2.6);beam.rotation.y=a;beam.scale.z=Math.min(1,Math.hypot(point.x-s.x,point.z-s.z)/12)}
   }
 };
}
