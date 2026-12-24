function karaMap(stage,parent){
 const seed=MQ(717),near=[],reserve=[],movers=[];
 function tiles(size,material,layer){
   const groups=new Map();
   return {
     at(x,z){const key=Math.floor(x/size)*1024+Math.floor(z/size);if(!groups.has(key))groups.set(key,hA(parent));return groups.get(key)},
     finish(){for(const part of groups.values()){const mesh=sw(part);mesh.material=material;mesh.layers.set(layer);mesh.geometry.computeBoundingSphere()}groups.clear()}
   };
 }
 const floor=new Ww(104,214,72,140);floor.translate(0,46,0);floor.rotateX(-Math.PI/2);
 const bed=ew(parent,floor,(x,y,z)=>{
   const n=.5+.2*Math.sin(.41*x+.27*z)+.14*Math.cos(.63*z-.3*x)+.09*Math.cos(1.5*x+1.1*z);
   let g=bw('41754a','83aa59',n);
   g=bw(g,'8a6a44',XA((Math.sin(x*.9+z*.35)+Math.cos(z*.8-x*.2)-.9)*.7)*.55);
   const w=karaWater(x,z);
   if(w<2.4)g=bw(g,w<.5?'5b5140':'4c5b3d',XA((2.4-w)/2)*.8);
   return bw(g,bw('8d6a45','b98f5e',n),XA((3-Math.abs(x-karaPath(z))+.35*Math.sin(z*1.9+x))/1.5)*.85);
 });
 bed.material=stage.surface(1);bed.layers.set(1);
 // Onde kalan agaclar alpakanin ustunde noktali olarak acilir (Peribacalari ile ayni yontem).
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
 const trees=tiles(18,sight,0),cover=tiles(14,Cw,1);
 // ladin: katmanli koyu tac, ust uclari acik
 function spruce(x,z,s,edge){
   const o=hA(trees.at(x,z),x,0,z),h=(edge?6.6:4.7)*s,r=(edge?1.75:1.22)*s,k=seed();
   o.rotation.y=seed()*6;
   Jw(o,'5b4030',0,h*.17,0,.15*s,h*.36,.24*s,6);
   for(let i=0;i<4;i++){
     const c=Jw(o,[['1f4a39','27573f','33684a','4a8157'],['24503a','2f6042','3f744a','5b8c55']][k>.5?1:0][i],0,h*(.36+i*.175),0,.04,h*.31,r*(1-i*.215),7);
     c.rotation.y=i*.7;
   }
   reserve.push({x,z,r:edge?.8:.5,tree:true});
 }
 // kayin: acik yesil yuvarlak tac
 function beech(x,z,s){
   const o=hA(trees.at(x,z),x,0,z);
   Jw(o,'8b8473',0,1.1*s,0,.14*s,2.2*s,.2*s,6);
   for(const [a,b,c,d,e] of [[0,2.9,0,1.15,'5f9048'],[.65,2.5,.3,.8,'78a852'],[-.6,2.6,-.25,.82,'4e7f42']])BL(o,e,a*s,b*s,c*s,d*s,d*.82*s,d*s,7,5);
   reserve.push({x,z,r:.5,tree:true});
 }
 const free=(x,z,pad)=>Math.abs(x-karaPath(z))>pad+1.6&&karaWater(x,z)>pad&&
   !KARA_STOPS.some(p=>Math.hypot(x-p.x,z-p.z-1.4)<5.6)&&Math.hypot(x-KARA_FALL.x,z-KARA_FALL.z)>8&&
   !reserve.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+(pad>1?2.7:1.1));
 for(let j=0;j<420&&reserve.length<82;j++){
   const x=seed()*46-23,z=9-seed()*112;
   if(!free(x,z,1.15))continue;
   if(seed()<.2)beech(x,z,.85+seed()*.35);else spruce(x,z,.85+seed()*.4,false);
 }
 for(let z=14;z>-110;z-=3.4)for(const side of [-1,1]){
   for(const off of [28.3,31.4]){const x=side*(off+seed()*1.4),zz=z+seed()*2;if(karaWater(x,zz)>1)spruce(x,zz,.95+seed()*.5,true)}
 }
 for(let x=-27;x<=27;x+=3.6){spruce(x,-108.4-seed()*2,1+seed()*.4,true);spruce(x+1.6,16+seed()*1.5,.72+seed()*.2,true)}
 trees.finish();
 // dereler
 function ribbon(rows){
   const pos=[],ids=[],n=rows[0].length;
   for(const r of rows)for(const p of r)pos.push(...p);
   for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j;ids.push(a,a+1,a+n,a+1,a+n+1,a+n)}
   return lf(pos,ids);
 }
 const waterMat=stage.surface(2);
 for(let i=0;i<2;i++){
   const rows=[];
   for(let x=i?-46:KARA_FALL.x;x<=46;x+=1.5)rows.push([-2.35,0,2.35].map(o=>[x,.035,karaZ(i,x)+o]));
   const s=ew(parent,ribbon(rows),(x,y,z)=>Math.abs(z-karaZ(i,x))>1?'5fb0ac':'2b7f92');
   s.material=waterMat;s.layers.set(1);
   for(let x=(i?-27:-12);x<28;x+=1.15+seed()*.8)for(const side of [-1,1]){
     if(Math.abs(x-karaBridge(i).x)<2.4)continue;
     const z=karaZ(i,x)+side*(2.35+seed()*.4),r=.2+seed()*.34;
     BL(cover.at(x,z),['7b8378','5f6a62','8f9584'][Math.floor(seed()*3)],x,r*.3,z,r*1.2,r*.75,r,6,4);
   }
 }
 const pool=Jw(parent,'3b94a2',KARA_FALL.x,.03,-42.4,3.8,.03,3.8,26);pool.material=waterMat;pool.layers.set(1);
 // selale: kaya duvar + asagi akan su
 {
   const rock=hA(parent),{x,z}=KARA_FALL;
   for(const [a,b,r,h,c] of [[-5.4,-1.2,3.1,5.6,'56645c'],[-2.7,-2.6,3,7.4,'67756a'],[2.8,-2.5,3,7,'5d6b62'],[5.2,-1,2.7,5,'6d7b6d'],[0,-3.4,3.4,7,'4b584f'],[-3.4,.9,1.3,1.8,'78866f'],[3.5,.8,1.4,2.1,'6d7b6d']]){
     Jw(rock,c,x+a,h*.36,z+b,r*.82,h*.72,r,8).rotation.y=a;
     Jw(rock,'7d9a5c',x+a,h*.8,z+b,r*.5,h*.2,r*.8,8).rotation.y=a+.4;
     reserve.push({x:x+a,z:z+b,r:r*.92});
   }
   sw(rock).material=sight;
   const fall=stage.surface(2);
   fall.fragmentShader=fall.fragmentShader.replace('vec2 uv=w.xz*vec2(.018,.1)+vec2(time*.012,0.);','vec2 uv=vec2(w.x*.055,w.y*.0055+time*.05);')
     .replace('sin(w.z*1.86+w.x*.64+time*1.5+foam*2.)','sin(w.x*3.+foam*3.)').replace('.73*smoothstep(.75,.91,a*.8+foam*.2)','.8*smoothstep(.44,.66,a*.75+foam*.25)');
   const rows=[];
   for(let j=0;j<=8;j++){const y=6.3*(1-j/8),bow=.9*Math.sqrt(j/8);rows.push([1.7,.6,-.6,-1.7].map(o=>[x+o*(1+.12*j/8),y+.05,z+.35+bow+.12*Math.cos(o*2)]))}
   const m=ew(parent,ribbon(rows),(a,y)=>bw('8fd3da','4aa3b5',y/6.4));m.material=fall;m.layers.set(1);
   for(let j=0;j<6;j++){const b=BL(parent,'eefcfb',x-1.7+j*.7,.12,z+1.7+.35*Math.sin(j*2),.5,.24,.42,8,5);b.layers.set(1);movers.push((s,t)=>b.scale.set(.5+.1*Math.sin(t*5+j*1.7),.24+.09*Math.sin(t*6.3+j),.42))}
 }
 // ahsap kopruler
 for(let i=0;i<2;i++){
   const b=karaBridge(i),o=hA(parent,b.x,0,b.z);
   for(let k=-6;k<=6;k++)mA(o,k%2?'a57445':'b98552',0,.05,k*.56,3,.1,.5,.03);
   for(const sx of [-1.5,1.5]){
     for(const k of [-3.3,-1.1,1.1,3.3])Jw(o,'6b472c',sx,.62,k,.075,1.15,.09,6);
     mA(o,'8a5c38',sx,1.12,0,.1,.12,7,0);
     mA(o,['c8362b','1f8e8a'][i],sx*1.04,.98,0,.04,.24,1.1,0);
   }
   sw(o);
   // korkuluk uclari: suya yandan girilebilir, korkuluktan gecilmez
   for(const sx of [-1.75,1.75])for(const k of [-2.4,-.8,.8,2.4])reserve.push({x:b.x+sx,z:b.z+k,r:.16,low:.9});
 }
 // orman ortusu
 for(let j=0;j<560;j++){
   const x=seed()*56-28,z=13-seed()*122;
   if(Math.abs(x-karaPath(z))<2.6||karaWater(x,z)<.7||KARA_STOPS.some(p=>Math.hypot(x-p.x,z-p.z-1)<4)||reserve.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.3))continue;
   const at=cover.at(x,z),k=j%14;
   if(k<4)rpPlace(at,'Fern',x,.01,z,.75+seed()*.6,seed()*6);
   else if(k===4)rpPlace(at,'Mushrooms',x,.01,z,.7+seed()*.4,seed()*6);
   else if(k===5||k===6){ // orman gulu
     const s=.55+seed()*.35;BL(at,'2f6b43',x,.34*s,z,.85*s,.55*s,.8*s,7,4);
     for(let q=0;q<6;q++){const a=q*1.05+x;BL(at,q%3?'c86fb0':'e79acb',x+Math.sin(a)*.6*s,(.6+.16*(q%2))*s,z+Math.cos(a)*.55*s,.2*s,.17*s,.2*s,6,3)}
   }else BL(at,['3f6b3c','557f45','7a6238','64563a'][k%4],x,.06,z,.12+seed()*.32,.08+seed()*.13,.24,6,3);
 }
 for(const [x,z,s] of [[-14,-8,1.2],[15,-29,1.1],[-19,-58,1.2],[14,-55,1.3],[-13,-77,1.1],[17,-80,1.2],[-20,-93,1.2]]){
   rpPlace(cover.at(x,z),'MossRock',x,0,z,s,seed()*6);reserve.push({x,z,r:.62*s});
 }
 for(const [x,z] of [[13,-7],[-20,-25],[18,-72],[-15,-98]]){rpPlace(cover.at(x,z),'MossLog',x,0,z,1.25,seed()*6);reserve.push({x,z,r:.85,low:.7})}
 // yol fenerleri
 for(let z=2;z>-100;z-=13){
   const x=karaPath(z)+3.3;if(karaWater(x,z)<1||reserve.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.8))continue;
   const at=cover.at(x,z);Jw(at,'5b3d28',x,.8,z,.05,1.6,.07,5);mA(at,'3a281d',x-.18,1.6,z,.5,.07,.07,0);BL(at,'ffcf5e',x-.38,1.38,z,.15,.2,.15,7,5);
 }
 cover.finish();
 function gable(o,color,y,w,d,h){ // dik cati
   for(const s of [-1,1]){const p=mA(o,color,s*w*.27,y+h*.42,0,w*.66,.13,d,0);p.rotation.z=-s*Math.atan2(h,w*.55)}
   mA(o,'4a3223',0,y+h*.93,0,.2,.16,d+.1,0);
 }
 function camp(o,idx){
   if(idx===0){ // serander: direkler ustunde ambar
     for(const a of [-1.15,1.15])for(const b of [-2.1,.1]){Jw(o,'6b472c',a,.85,b,.12,1.7,.16,6);Jw(o,'cfc4a8',a,1.62,b,.36,.09,.36,10)}
     mA(o,'8a5c38',0,1.8,-1,3.1,.18,2.9,.03);
     mA(o,'a57445',0,2.65,-1,2.6,1.6,2.4,.03);
     for(let k=0;k<5;k++)mA(o,'6b472c',-1.1+k*.55,2.65,.22,.08,1.6,.05,0);
     gable(o,'6d4a35',3.35,3.6,3.2,1.25);
     mA(o,'8a5c38',.8,.85,.95,.5,.08,2,0).rotation.x=.72;
   }else if(idx===1){ // su degirmeni
     mA(o,'8c9087',0,.75,-1.1,3,1.5,2.5,.06);mA(o,'a57445',0,1.95,-1.1,2.8,1,2.3,.03);
     gable(o,'5f4332',2.35,3.7,3,1.25);
     BL(o,'2b1d17',0,.75,.16,.5,.75,.1,9,6);
   }else{ // yayla evi
     mA(o,'8c9087',0,.5,-1.3,4.1,1,2.9,.06);mA(o,'b98552',0,1.8,-1.3,3.9,1.7,2.7,.03);
     for(let k=0;k<6;k++)mA(o,'8a5c38',0,1.1+k*.29,.07,3.9,.05,.05,0);
     gable(o,'6d4a35',2.6,4.9,3.6,1.6);
     mA(o,'5b3d28',0,1.05,.1,.95,1.6,.12,0);
     for(const a of [-1.3,1.3]){mA(o,'fff1c9',a,1.85,.1,.72,.72,.1,0);mA(o,'ffcf5e',a,1.85,.13,.56,.56,.1,0)}
     mA(o,'8c9087',1.35,3.7,-1.8,.55,1.3,.55,.04);
   }
   for(const s of [-1,1]){Jw(o,'6b472c',s*1.75,1.2,1.3,.07,2.4,.09,6);BL(o,'ffca54',s*1.75,2.5,1.3,.17)}
   for(let j=0;j<6;j++)mA(o,['b93c31','f4bd63','158985','fff1c9'][j%4],0,2.3-j*.1,1.3,3.5,.1,.08,0);
 }
 const guides=KARA_STOPS.map(({x,z},idx)=>{
   const root=hA(parent,x,0,z),fixed=hA(root),prize=hA(root,0,2.2,3.1);
   camp(fixed,idx);reserve.push({x,z:z-1.1,r:idx===2?2.25:1.9});
   if(idx===1){ // donen cark
     const wheel=hA(root,1.95,1.25,-1.2);
     for(let k=0;k<8;k++){const a=k*Math.PI/4;const p=mA(wheel,k%2?'8a5c38':'a57445',0,Math.cos(a)*.6,Math.sin(a)*.6,.5,1.2,.09,0);p.rotation.x=a}
     for(const s of [-.22,.22])pw(wheel,'6b472c',s,0,0,1.12,.07,18,5).rotation.y=Math.PI/2;
     sw(wheel);movers.push((s,t)=>{wheel.rotation.x=-t*.8});
   }
   if(idx<2)rpPlace(prize,'Thread',0,-.4,0,1.6);
   else{
     const textile=hA(prize);textile.rotation.x=-.51;
     mA(textile,'1f8e8a',0,0,0,2.15,1.83,.12,0);
     for(const side of [-1,1])mA(textile,'ffd885',side*.94,0,.071,.074,1.83,.03,0);
     for(let j=0;j<3;j++){const v=1.01-j*.23;mA(textile,['153d50','edca72','df5c33'][j],0,0,.09+j*.02,v,v,.034,0).rotation.z=.785}
     sw(textile);
   }
   sw(fixed).material=sight;
   const glow=pw(root,'ffc965',0,.12,3.1,2.3,.1,30,5),halo=pw(root,'fff5ae',0,.13,3.1,1,.055,30,4);
   glow.rotation.x=halo.rotation.x=Math.PI/2;
   return {root,prize,glow,halo};
 });
 const beam=hA(parent);
 for(let k=0;k<6;k++)rpChevron(beam,RP_K.ink,k*1.72,1.08,.26,.07),rpChevron(beam,k%2?RP_K.cream:RP_K.gold,k*1.72,1,.15,.1);
 rpDiamond(beam,RP_K.teal,0,.1,6*1.72+.2,.5,.06);sw(beam);
 const echoRing=rpEchoRing(parent);
 // orman yolu kapisi: iki kutuk direk, fenerler, kilim kusak
 const exitGate=hA(parent);
 {
   const f=hA(exitGate);
   for(const s of [-1.9,1.9]){Jw(f,'5b4030',s,1.7,0,.24,3.4,.3,8);BL(f,'6f8f52',s,.16,0,.62,.3,.55,7,4);BL(f,'ffcf5e',s*.72,2.75,.1,.16,.21,.16,7,5)}
   Jw(f,'6b472c',0,3.4,0,.2,4.8,.22,8).rotation.z=Math.PI/2;
   for(let k=0;k<5;k++)mA(f,['c8362b','f2c14e','1f8e8a','f7eddc','c8362b'][k],0,3.05-k*.18,.2,2.5,.18,.05,0);
   rpDiamond(f,RP_K.teal,0,2.65,.26,.32,.06);sw(f);
 }
 const exitGlow=pw(exitGate,'ffc965',0,.12,0,2.2,.1,30,5),exitHalo=pw(exitGate,'fff5ae',0,.13,0,1,.055,30,4);
 exitGlow.rotation.x=exitHalo.rotation.x=Math.PI/2;exitGate.visible=false;
 let exitAt=null;
 const goalPoint=i=>i===3?exitAt&&{x:exitAt.x,z:exitAt.z,radius:2.2}:KARA_STOPS[i]&&{x:KARA_STOPS[i].x,z:KARA_STOPS[i].z+3.1,radius:KARA_STOPS[i].radius};
 const stops=KARA_STOPS.map(t=>({x:t.x,z:t.z+3.1,radius:t.radius}));stops.capValley=true;
 // esya dagitici derelere bir sey koymasin: gecici engeller
 const wet=[];for(let i=0;i<2;i++)for(let x=-27;x<=27;x+=2.4)wet.push({x,z:karaZ(i,x),r:2.6});
 reserve.push(...wet);
 const loot=mf(parent,reserve,stops,stage.camera);
 for(let j=reserve.length;j--;)if(wet.includes(reserve[j]))reserve.splice(j,1);
 return {
   reset(){loot.reset();exitAt=null;exitGate.visible=false},
   openExit(s){
     for(let w=0;w<160;w++){
       const a=s.angle+w*2.4,r=12+Math.floor(w/24)*3,x=s.x+r*Math.sin(a),z=s.z+r*Math.cos(a);
       if(Math.abs(x)>23||z>8||z<-99||karaWater(x,z)<2||reserve.some(f=>Math.hypot(f.x-x,f.z-z)<f.r+2.3)||KARA_STOPS.some(t=>Math.hypot(t.x-x,t.z-z)<5))continue;
       exitAt={x,z};break;
     }
     exitAt=exitAt||{x:s.x,z:s.z+7};
     exitGate.position.set(exitAt.x,0,exitAt.z);exitGate.rotation.y=Math.atan2(s.x-exitAt.x,s.z-exitAt.z);exitGate.visible=true;
     return exitAt;
   },
   goalPoint,
   around(s){
     near.length=0;
     for(const o of reserve){
       if(o.open)continue;
       const reach=26+o.r;
       if(Math.abs(o.x-s.x)<reach&&Math.abs(o.z-s.z)<reach){near.push(o);continue}
       for(const c of s.pursuers)if((c.live||c.flee>0)&&Math.abs(c.x-o.x)<8+o.r&&Math.abs(c.z-o.z)<8+o.r){near.push(o);break}
     }
     return near;
   },
   update(s,t,collect){
     focus.set(s.x,1+(s.lift||0),s.z);
     for(const move of movers)move(s,t);
     if(!s.complete)loot.update(s,t,collect);
     const point=goalPoint(s.tents);
     guides.forEach(({root,prize,glow,halo},j)=>{
       root.visible=Math.abs(s.z-root.position.z)<55;
       glow.visible=halo.visible=j===s.tents&&!s.complete;
       halo.scale.setScalar(1+t*.72%1*1.42);
       prize.visible=j>=s.tents&&!(j===2&&s.complete);
       prize.rotation.y=.5*Math.sin(t*1.7+j);prize.position.y=2.2+.18*Math.sin(t*2.4+j);
     });
     echoRing(s,t);
     if(exitGate.visible)exitHalo.scale.setScalar(1+t*.72%1*1.42),exitGlow.visible=exitHalo.visible=!s.complete;
     beam.visible=s.echo>0&&!!point&&!s.complete;
     if(beam.visible){
       const a=Math.atan2(point.x-s.x,point.z-s.z);
       beam.position.set(s.x+Math.sin(a)*2.6,.045,s.z+Math.cos(a)*2.6);beam.rotation.y=a;
       beam.scale.z=Math.min(1,Math.hypot(point.x-s.x,point.z-s.z)/12);
     }
   }
 };
}
