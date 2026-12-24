// ---- Firtina Orangutani: govde, bas, iki parcali kollar ve bacaklar; eller ve ayaklar hedefe IK ile gider ----
// Gercek bir model gelirse yalniz sonApe() degisir: {root, animate(c,dt,t)} dondurmesi yeter.
const APE_FUR=['c9581f','b84a18','dd6f2a','a53f14'],APE_SKIN='4b3a35',APE_THREADS=['d8342c','1f9e98','f2c14e'];
const APE_SEAT={x:-5.5,z:-97.4,a:.75};
function sonYarn(parent,color,r){
 const o=hA(parent),dark={d8342c:'a3231f','1f9e98':'14706c',f2c14e:'c8922c'}[color];
 BL(o,color,0,0,0,r,r,r,12,8);
 for(let j=0;j<7;j++){const m=pw(o,j%2?dark:color,0,0,0,r*1.0,r*.1,18,4);m.rotation.set(j*.9,j*1.7,j*.5)}
 return sw(o);
}
function sonApe(parent){
 const root=hA(parent),rig=hA(root),rnd=MQ(4242),hit={value:0};
 const mat=new iw({vertexColors:true,uniforms:Object.assign({},Cw.uniforms,{apeHit:hit}),
   vertexShader:Cw.vertexShader.replace('vec3 localNormal=normal;','vec3 localNormal=vec3(0.,1.,0.);'),
   fragmentShader:'uniform float apeHit;\n'+Cw.fragmentShader.replace('vec3 n=normalize(wn)','vec3 n=normalize(cross(dFdx(w),dFdy(w)))').replace('vec3 base=rgb;','vec3 base=mix(rgb,vec3(1.,.96,.88),apeHit);')});
 const DOWN=vQ(0,-1,0),furC=()=>APE_FUR[rnd()*APE_FUR.length|0];
 const bake=o=>{const m=sw(o);m.material=mat;m.frustumCulled=false;return m};
 // tutam: kokunden disari ve asagi sarkan sivri tuy
 function tuft(o,x,y,z,dx,dy,dz,len,w,color=furC()){
   const d=vQ(dx,dy,dz).normalize(),m=Jw(o,color,x+d.x*len*.42,y+d.y*len*.42,z+d.z*len*.42,w,len,.006,5);
   m.quaternion.setFromUnitVectors(DOWN,d);return m;
 }
 // --- govde (kalca merkezli, +y omuzlara)
 const torso=hA(rig),tb=hA(torso);
 BL(tb,'b84a18',0,.1,0,.36,.3,.33,9,6);BL(tb,'c05019',0,.42,.0,.44,.42,.36,10,7);BL(tb,'c9581f',0,.66,-.02,.47,.22,.3,10,6);
 BL(tb,'8d6a55',0,.44,.22,.27,.27,.17,8,6); // seyrek tuylu gogus
 for(let r=0;r<7;r++)for(let j=0;j<13;j++){
   const y=.76-r*.115,a=(j+(r%2)*.5)/13*Math.PI*2,front=Math.cos(a)>.74;
   if(front&&r>0&&r<5)continue;
   const q=Math.sqrt(Math.max(.08,1-((y-.4)/.52)**2)),x=Math.sin(a)*.43*q,z=Math.cos(a)*.34*q-.01;
   tuft(tb,x,y,z,Math.sin(a)*.24,-1,Math.cos(a)*.24-.02,.34+rnd()*.12,.1+rnd()*.03);
 }
 for(const s of [-1,1])for(let j=0;j<9;j++){const a=j/9*Math.PI*2;tuft(tb,s*(.4+.06*Math.cos(a)),.72,.0+.16*Math.sin(a),s*.8,-.8,.5*Math.sin(a),.26,.09)}
 bake(tb);
 // --- bas
 const head=hA(rig),hb=hA(head);
 BL(hb,'b84a18',0,.1,-.05,.27,.28,.27,9,7);
 for(const s of [-1,1]){
   const p=BL(hb,APE_SKIN,s*.17,-.015,.15,.2,.33,.08,10,7);p.rotation.y=s*.3;p.rotation.z=s*.1;
   const q=BL(hb,'6b544c',s*.165,-.01,.185,.15,.255,.065,9,6);q.rotation.y=s*.3;q.rotation.z=s*.1;
   for(let j=0;j<8;j++){const a=-.5+j*.33;tuft(hb,s*(.2+.13*Math.cos(a)),-.02+.29*Math.sin(a),.06,s*.75,-.75+.3*Math.sin(a),.1,.22,.075)}
   BL(hb,APE_SKIN,s*.095,.135,.262,.09,.04,.06,7,5).rotation.z=-s*.12;
   BL(hb,'2c1d1b',s*.032,-.035,.408,.017,.014,.014,5,4);
 }
 BL(hb,'7d6258',0,.04,.2,.175,.21,.12,8,6);BL(hb,'c39a7c',0,-.1,.265,.17,.125,.15,9,6);BL(hb,'a47b62',0,-.02,.34,.06,.045,.07,6,4);
 for(let j=0;j<11;j++){const a=-1.5+j*.3;tuft(hb,Math.sin(a)*.17,-.17,.1+Math.cos(a)*.14,Math.sin(a)*.35,-1,Math.cos(a)*.35,.26+rnd()*.08,.055)}
 for(let j=0;j<16;j++){const a=Math.PI*.5+j/15*Math.PI,q=.24;tuft(hb,Math.sin(a+Math.PI/2)*0+Math.cos(a)*q,.16+.1*rnd(),Math.sin(a)*-q*.6-.04,Math.cos(a)*.7,-.7,-.5,.25+rnd()*.08,.08)}
 for(let j=0;j<9;j++){const a=j/9*Math.PI*2;tuft(hb,Math.sin(a)*.09,.36,-.04+Math.cos(a)*.09,Math.sin(a)*.7,.2,Math.cos(a)*.5-.5,.2,.065)}
 bake(hb);
 const angry=hA(head),calm=hA(head),maw=hA(head),lips=hA(head);
 for(const s of [-1,1]){
   BL(angry,'c8f6ff',s*.082,.068,.292,.044,.034,.03,7,5);BL(angry,'14282d',s*.076,.066,.318,.017,.022,.012,5,4);
   const b=mA(angry,'2f2220',s*.088,.112,.305,.12,.032,.06,0);b.rotation.z=s*.42;
   BL(calm,'2a1812',s*.082,.068,.292,.036,.038,.03,7,5);BL(calm,'fff6e2',s*.072,.08,.32,.011,.011,.008,5,4);
   const c=mA(calm,'3a2a26',s*.086,.128,.3,.09,.018,.04,0);c.rotation.z=-s*.2;
 }
 BL(lips,'5a3a30',0,-.135,.4,.115,.014,.03,8,4);
 BL(maw,'3a1512',0,-.165,.33,.125,.1,.1,9,6);BL(maw,'c9584f',0,-.2,.375,.07,.035,.05,7,4);
 for(const s of [-1,1]){tuft(maw,s*.07,-.09,.405,0,-1,0,.07,.02,'fff3d9');tuft(maw,s*.062,-.235,.4,0,1,.05,.05,.016,'fff3d9')}
 for(const g of [angry,calm,maw,lips])bake(g);
 // --- uzuv parcalari: yerel -y boyunca uzanir
 function limb(len,r0,r1,hair,back,seg=7){
   const o=hA(rig),b=hA(o);
   Jw(b,'b84a18',0,-len/2,0,r0,len,r1,seg);BL(b,'c9581f',0,0,0,r0*1.12,r0*1.12,r0*1.12,8,6);
   for(let r=0;r<6;r++)for(let j=0;j<8;j++){const a=(j+(r%2)*.5)/8*Math.PI*2,q=r0+(r1-r0)*r/6;
     tuft(b,Math.sin(a)*q*.9,-len*(r/6.4),Math.cos(a)*q*.9,Math.sin(a)*.3,-1,Math.cos(a)*.3-back*.34,hair*(.95+rnd()*.4)*(Math.cos(a)<0?1.5:1),.06+rnd()*.024)}
   o.matrixAutoUpdate=false;return {o,b,len};
 }
 const arms=[-1,1].map(s=>{
   const up=limb(.6,.15,.12,.22,.9),low=limb(.6,.125,.085,.24,.9);bake(up.b);
   const h=low.b;BL(h,APE_SKIN,0,-.62,.03,.115,.12,.115,8,6);
   for(let k=0;k<4;k++)BL(h,k%2?'57443e':APE_SKIN,-.08+k*.053,-.7,.075,.031,.062,.05,6,4);
   BL(h,APE_SKIN,-s*.12,-.6,.07,.034,.07,.036,6,4).rotation.z=s*.5;
   bake(h);return {s,up,low};
 });
 const legs=[-1,1].map(s=>{
   const up=limb(.36,.16,.12,.17,.2),low=limb(.34,.12,.08,.15,.2),foot=hA(rig),fb=hA(foot);bake(up.b);bake(low.b);
   BL(fb,APE_SKIN,0,.07,.07,.1,.075,.19,8,5);for(let k=0;k<4;k++)BL(fb,'57443e',-.07+k*.047,.05,.24,.027,.035,.06,5,4);BL(fb,APE_SKIN,-s*.11,.05,.12,.035,.035,.07,5,4);
   bake(fb);return {s,up,low,foot};
 });
 // --- calinti iplikler: her asamada bir renk cozulur
 const threads=APE_THREADS.map((c,i)=>{
   const list=[],ring=(p,y,rx,rz,tilt,w=.024)=>{const m=pw(p,c,0,y,0,1,w/rx,22,5);m.rotation.set(Math.PI/2+tilt,0,0);m.scale.set(rx,rz,rx);return m};
   const a=hA(torso);
   for(let k=0;k<3;k++)ring(a,.2+i*.2+k*.045,.53-.03*Math.abs(i-1),.45,[.35,-.3,.22][i]+k*.05);
   list.push(bake(a));
   const seg=[arms[1].low,arms[0].low,arms[1].up][i],b=hA(seg.o);
   for(let k=0;k<4;k++)ring(b,-.16-k*.075,.19,.19,.12*(k%2?1:-1),.022);
   list.push(bake(b));return list;
 });
 const ball=APE_THREADS.map(c=>{const o=hA(rig);sonYarn(o,c,.24);o.visible=false;return o});
 // --- firtina halkasi
 const storm=hA(rig);{const g=hA(storm);
   for(let i=0;i<3;i++)for(let j=0;j<6;j++){const a=j*1.05+i*2,r=.92+i*.14,b=BL(g,['9fb4cf','c8d8ea','7c90ad'][i],Math.sin(a)*r,.18+i*.34,Math.cos(a)*r,.075+.02*(j%3),.035,.17,6,3);b.rotation.y=a+1.57}
   sw(g)}
 // --- poz
 const P={hy:.66,hz:-.16,pitch:.85,roll:0,hp:.1,hr:0,hyaw:0,LX:-.46,LY:.05,LZ:.6,RX:.46,RY:.05,RZ:.6,lx:-.3,ly:0,lz:-.12,rx:.3,ry:0,rz:-.12};
 const a0=vQ(),dir=vQ(),pole=vQ(),el=vQ(),end=vQ(),X=vQ(),Y=vQ(),Z=vQ();
 function place(o,from,to){
   Y.copy(from).sub(to).normalize();X.set(1,0,0).addScaledVector(Y,-Y.x);if(X.lengthSq()<.02)X.set(0,0,-1).addScaledVector(Y,Y.z);
   X.normalize();Z.crossVectors(X,Y);o.matrix.makeBasis(X,Y,Z).setPosition(from);o.matrixWorldNeedsUpdate=true;
 }
 function reach(up,low,from,x,y,z,px,py,pz){
   dir.set(x,y,z).sub(from);const max=(up.len+low.len)*.995,d=Math.min(max,Math.max(.12,dir.length()));dir.normalize();
   end.copy(from).addScaledVector(dir,d);
   const c=TL((up.len*up.len+d*d-low.len*low.len)/(2*up.len*d),-1,1);
   pole.set(px,py,pz);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
   el.copy(from).addScaledVector(dir,up.len*c).addScaledVector(pole,up.len*Math.sqrt(1-c*c));
   place(up.o,from,el);place(low.o,el,end);
 }
 let ph=0,seat=null,was='',since=0,flash=0;
 const goal={};
 function pose(o){Object.assign(goal,{hy:.66,hz:-.16,pitch:.85,roll:0,hp:.1,hr:0,hyaw:0,LX:-.46,LY:.05,LZ:.6,RX:.46,RY:.05,RZ:.6,lx:-.3,ly:0,lz:-.12,rx:.3,ry:0,rz:-.12},o)}
 function gait(speed,run){
   const a=Math.sin(ph),b=Math.cos(ph),k=Math.min(1,speed/3),up=v=>Math.max(0,v);
   if(run)pose({hy:.68+.1*b,pitch:1.02-.16*a,hp:.02,hz:-.2,LZ:.62+.5*a,LY:.05+.42*up(b),RZ:.62+.5*Math.sin(ph-.5),RY:.05+.42*up(Math.cos(ph-.5)),lz:-.12-.36*a,ly:.22*up(-b),rz:-.12-.36*Math.sin(ph-.5),ry:.22*up(-Math.cos(ph-.5))});
   else pose({hy:.66+.03*k*Math.sin(ph*2),roll:.07*k*a,hr:-.05*k*a,LZ:.6+.27*k*a,LY:.05+.2*k*up(b),RZ:.6-.27*k*a,RY:.05+.2*k*up(-b),lz:-.12-.2*k*a,ly:.12*k*up(-b),rz:-.12+.2*k*a,ry:.12*k*up(b)});
 }
 const sit=o=>pose(Object.assign({hy:.3,hz:-.12,pitch:.22,hp:.05,LX:-.62,LY:.05,LZ:.3,RX:.62,RY:.05,RZ:.3,lx:-.38,lz:.42,rx:.38,rz:.42},o));
 return {
   root,
   animate(c,dt,t){
     const s=c.world,mode=c.mode;if(mode!==was){was=mode;since=0;if(mode!=='calm')seat=null}since+=dt;
     const live=c.live||mode==='calm',shrink=c.shrink||0,k=2.6*(1-.4*shrink)*(live?XA((c.appear+.01)/.5):XA(c.flee/.4));
     let speed=Math.hypot(c.vx,c.vz),fast=9,open=0,held=-1,roll=0;
     root.scale.setScalar(k);root.position.set(c.x,.017,c.z);
     let ang=c.angle;
     if(mode==='calm'){
       // sakinlesti: tezgahin yanina gidip oturur, kalan yumagi geri verir
       if(!seat)seat={x:c.from.x,z:c.from.z,a:c.from.a,done:false};
       const dx=APE_SEAT.x-seat.x,dz=APE_SEAT.z-seat.z,d=Math.hypot(dx,dz);
       speed=seat.done?0:Math.min(6.8,d*3+.8);
       if(!seat.done){const w=Math.atan2(dx,dz);seat.a+=fg(w-seat.a)*(1-Math.exp(-dt*7));seat.x+=dx/(d||1)*Math.min(d,speed*dt);seat.z+=dz/(d||1)*Math.min(d,speed*dt);
         for(const [x,z] of SON_STONES){const q=Math.hypot(seat.x-x,seat.z-z);if(q<1.9&&q>.01)seat.x+=(seat.x-x)/q*(1.9-q),seat.z+=(seat.z-z)/q*(1.9-q)}
         if(d<.12)seat.done=true}
       else seat.a+=fg(APE_SEAT.a-seat.a)*(1-Math.exp(-dt*5));
       ang=seat.a;root.position.set(seat.x,.017,seat.z);
     }
     root.rotation.y=ang+(c.daze>0?.1*Math.sin(t*5):0);
     if(mode==='mark')root.position.x+=.04*Math.sin(t*41);
     ph+=dt*(mode==='charge'?15:1.2+speed*2.1);
     if(mode==='rear'){
       fast=11;
       if(c.cd>.13){const u=XA(since/.4);open=.6;pose({hy:.8,hz:-.06,pitch:-.12,hp:-.25+.1*u,LX:-.34,LY:2.55,LZ:.12,RX:.34,RY:2.55,RZ:.12,lx:-.34,lz:.02,rx:.34,rz:.02})}
       else{fast=34;pose({hy:.6,pitch:1.05,hp:.25,LX:-.3,LY:.1,LZ:1,RX:.3,RY:.1,RZ:1})}
     }else if(mode==='mark'){
       const q=Math.sin(t*13);open=.35;pose({hy:.52,hz:-.3,pitch:1.12,hp:-.12,LX:-.6,LZ:.62,RX:.6,RZ:.62+.16*q,RY:.05+.12*Math.max(0,Math.cos(t*13)),lz:-.34,rz:-.34});
     }else if(mode==='charge'){gait(8,true);fast=22;open=1}
     else if(mode==='dazed'){sit({roll:.1*Math.sin(t*4),hr:.32*Math.sin(t*3.1),hp:.12+.16*Math.cos(t*3.1)});open=.2}
     else if(mode==='bolt'){
       const n=s?.boss?.throws||4,v=s?.boss?.volley||0,u=1-Math.max(0,c.cd)/.55,more=v<n;fast=17;
       if(v>0&&u<.3){fast=30;open=.8;pose({hy:.76,pitch:.42,hp:0,RX:.24,RY:1.2,RZ:1.2,LX:-.6,LY:1,LZ:-.1,lz:.22,rz:-.24})}
       else if(more){held=v%3;open=.2;pose({hy:.8,hz:-.05,pitch:-.05,hp:-.05,roll:-.1,RX:.56,RY:1.95,RZ:-.42,LX:-.42,LY:1.42,LZ:.86,lz:.24,rz:-.2})}
       else pose({hy:.74,pitch:.4});
     }else if(mode==='roar'||mode==='intro'&&c.cd<2.3){
       const q=Math.sin(t*19);fast=26;open=1;pose({hy:.82,hz:-.04,pitch:-.14,hp:-.3,LX:-.2-.24*Math.max(0,q),LY:1.36,LZ:.36+.34*Math.max(0,q),RX:.2+.24*Math.max(0,-q),RY:1.36,RZ:.36+.34*Math.max(0,-q),lx:-.33,rx:.33,lz:.02,rz:.02});
     }else if(mode==='rest'&&since<.42&&!(speed>3)){pose({hy:.58,pitch:1.05,hp:.2,LX:-.3,LY:.08,LZ:1,RX:.3,RY:.08,RZ:1})}
     else if(mode==='fall')sit({hy:.3,pitch:.45,hp:.55,hr:.08*Math.sin(t*2)});
     else if(mode==='calm'&&seat.done){
       held=2;const joy=s?.complete;
       joy?sit({hp:-.12,hr:.14*Math.sin(t*6),roll:.06*Math.sin(t*6),LX:-.3,LY:1.35+.12*Math.sin(t*10),LZ:.4,RX:.3,RY:1.35+.12*Math.sin(t*10),RZ:.4})
          :sit({hp:.12+.05*Math.sin(t*1.8),hr:.06*Math.sin(t*1.3),LX:-.2,LY:.5,LZ:.62,RX:.2,RY:.5,RZ:.62});
     }else gait(speed,false),goal.hp+=.02*Math.sin(t*2);
     const w=1-Math.exp(-dt*fast);for(const q in P)P[q]+=(goal[q]-P[q])*w;
     torso.position.set(0,P.hy,P.hz);torso.rotation.set(P.pitch,0,P.roll);
     torso.scale.setScalar(1+.012*Math.sin(t*2.4));
     head.position.copy(a0.set(0,.86,.1).applyQuaternion(torso.quaternion).add(torso.position));head.rotation.set(P.hp,P.hyaw,P.hr);head.scale.setScalar(1.12);
     arms.forEach(({s:q,up,low})=>{
       a0.set(q*.41,.68,.02).applyQuaternion(torso.quaternion).add(torso.position);
       const L=q<0;reach(up,low,a0,L?P.LX:P.RX,(L?P.LY:P.RY)+.13,L?P.LZ:P.RZ,q*1.1,.15,-.8);
     });
     legs.forEach(({s:q,up,low,foot})=>{
       a0.set(q*.19,-.02,.02).applyQuaternion(torso.quaternion).add(torso.position);
       const L=q<0,x=L?P.lx:P.rx,y=L?P.ly:P.ry,z=L?P.lz:P.rz;reach(up,low,a0,x,y+.09,z,q*.8,.1,1);foot.position.set(end.x,end.y-.09,end.z);foot.rotation.set(0,q*.3,0);
     });
     const soft=mode==='calm'||mode==='fall';
     angry.visible=!soft;calm.visible=soft;maw.visible=open>.5;lips.visible=!maw.visible;
     storm.visible=shrink<.5&&mode!=='calm';storm.rotation.y=-t*(c.daze>0?.8:3.2);storm.scale.setScalar(1+.05*Math.sin(t*6));
     const left=s?.boss?(soft?0:3-s.boss.phase):3;threads.forEach((l,i)=>l.forEach(m=>m.visible=i<left));
     ball.forEach((o,i)=>{o.visible=i===held;if(o.visible){
       if(mode==='calm')o.position.set((P.LX+P.RX)/2,(P.LY+P.RY)/2+.16,(P.LZ+P.RZ)/2+.06),o.scale.setScalar(1.15);
       else o.position.set(P.RX,P.RY+.34,P.RZ),o.scale.setScalar(XA((1-c.cd/.55-.3)*4));
       o.rotation.set(t,t*.7,0)}});
     flash+=((c.hurt>0?.75:0)-flash)*(1-Math.exp(-dt*28));hit.value=flash;
     const lane=this.trail;lane.visible=c.live&&mode==='mark';
     if(lane.visible){lane.position.set(c.x,.06,c.z);lane.rotation.y=c.aim||0;lane.scale.set(1.75*(c.cd>.3?.88+.08*Math.sin(t*18):1),1,(c.range||10)/9.4)}
     this.ring.visible=c.daze>0&&c.live;this.ring.scale.setScalar(1+.086*Math.sin(t*7));
   }
 };
}
