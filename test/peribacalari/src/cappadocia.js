function capMap(stage,parent){
 const seed=MQ(614),near=[],reserve=[],painters=[],inPool=(x,z,pad)=>capWells.some(([a,b])=>Math.hypot(x-a,z-b)<1.6+pad);
 // Keep the same world coordinates. Three can now reject separate pieces
 // of ground cover and cliff instead of drawing the entire valley at once.
 function tiles(size, material, layer){
   const groups=new Map();
   function at(x,z){
     const key=Math.floor(x/size)*1024+Math.floor(z/size);
     if(!groups.has(key))groups.set(key,hA(parent));
     return groups.get(key);
   }
   function finish(){
     for(const part of groups.values()){
       const mesh=sw(part);
       mesh.material=material;
       mesh.layers.set(layer);
       mesh.geometry.computeBoundingSphere();
     }
     groups.clear();
   }
   return {at,finish};
 }
 // Most of this plane never enters even the panoramic camera.
 const floor=new Ww(104,214,56,112);floor.translate(0,46,0);floor.rotateX(-Math.PI/2);
 const bed=ew(parent,floor,(x,y,z)=>{
 let n=.46+.2*Math.sin(.42*x+.3*z)+.14*Math.cos(.6*z-.27*x)+.08*Math.cos(1.6*x+z);
 return bw(bw('c6805b','edbc87',n),'f7ce99',XA((3.4-Math.abs(x-capPath(z))+.32*Math.sin(z*2+x))/1.65)*.81)
 });bed.material=stage.surface(1);bed.layers.set(1);
 // Open a soft, stippled sight line without moving scenery or its shadow.
 const sight=stage.surface(0),focus=vQ();
 // Four taps on the large static surfaces. Characters keep the full shader.
 for(const mat of [sight,bed.material]){
   mat.fragmentShader=mat.fragmentShader.replace(/float v=cmp[\s\S]*?return mask\*v\*\.1;/,
     'return .25*mask*(cmp(vec2(-.8,-.4),d)+cmp(vec2(.4,-.8),d)+cmp(vec2(.8,.4),d)+cmp(vec2(-.4,.8),d));');
 }
 sight.uniforms.capFocus={value:focus};
 sight.fragmentShader='uniform vec3 capFocus;\n'+sight.fragmentShader.replace('void main(){',`void main(){
   vec3 ray=normalize(cameraPosition-capFocus),offset=w-capFocus;
   float front=dot(offset,ray);
   if(front>0.0){
     float r=length(offset-front*ray);
     float pattern=fract(0.06711056*gl_FragCoord.x+0.00583715*gl_FragCoord.y);
     if(fract(52.982*pattern)<.86*(1.-smoothstep(.92,2.25,r))*smoothstep(0.,.8,front))discard;
   }`);
 function tower(x,z,r,h,house){
 const o=hA(parent,x,0,z),a=seed()*.6-.3;
 o.rotation.y=a;
 let y=0,off=0;
 const bands=[[.16,1,.86,'bf7959'],[.34,.88,.69,'df9e73'],[.38,.71,.674,'bd7859'],[.64,.68,.44,'edb785'],[.69,.455,.395,'d4956a'],[.79,.407,.345,'f5c696'],[.815,.56,.61,'784739'],[.9,.62,.42,'96523e'],[1,.43,.065,'ac6a49']];
 for(const [top,b,t,color] of bands){
 const yy=(top+y)*h/2;
 let mesh=Jw(o,color,0,yy,0,t*r,(top-y)*h,b*r,10),v=mesh.geometry.attributes.position;
 for(let j=0;j<v.count;j++){const px=v.getX(j),pz=v.getZ(j),py=v.getY(j)+yy,s=1+.047*Math.sin(3*Math.atan2(px,pz)+h);v.setXYZ(j,px*s+py*.052*Math.sin(h),py-yy+.034*Math.sin(px*2+pz),pz*s)}
 mesh.geometry.computeVertexNormals();y=top;
 }
 if(house){
 for(let k of [-1,0,1]){
 let angle=k*.57,win=hA(o,Math.sin(angle)*r*.69,h*.31,Math.cos(angle)*r*.69);win.rotation.y=angle;
 BL(win,'844332',0,0,0,.26,.395,.16,9);BL(win,'382738',0,-.01,.047,.193,.3,.15,9);
 mA(win,'af5937',0,-.28,.115,.52,.1,.25,0)
 }
 BL(o,'532f2b',0,.62,r*.88,.52,.94,.24);mA(o,'784331',0,.49,r*.98,.73,.98,.095,.035);
 for(let i=0;i<3;i++)mA(o,'d69561',0,.08+i*.13,r*1.2-i*.19,1.4-i*.13,.17,.5,0)
 }
 for(let j=0;j<4;j++){let b=j*1.6;BL(o,'d7956b',r*.91*Math.cos(b),.18,r*.91*Math.sin(b),r*.34,.3,r*.38,7,4)}
 sw(o).material=sight;reserve.push({x,z,r:r*.98,tower:true})
 }
 for(let j=0;j<23;j++)for(const side of [-1,1]){
 const z=4-j*5.1+seed()*1.5,x=capPath(z)+side*(j%4===2?3.68:5.8+seed()*3),r=1.5+seed()*.84;
 if(!inPool(x,z,r)&&!CAP_STOPS.some(p=>Math.hypot(x-p.x,z-p.z-1)<r+4))tower(x,z,r,4.4+seed()*4.2,j%3===1);
 }
 for(let side of [-1,1])for(let j=0;j<18;j++)tower(side*(16+seed()*6),7-j*6.5,2.3+seed(),6+seed()*7,j%3===0);
 const cliffs=tiles(18,sight,0);
 function cliff(x,z,side){
   const rim=cliffs.at(x,z);
   const h=(z>13?1.8:4.6)+seed()*1.5;
   for(const [y,r,c] of [[.28,1,'ad6246'],[.62,.89,'cd825d'],[.82,.8,'e7a676'],[.94,.72,'f4c18b']]){
     const m=Jw(rim,c,x,h*y,z,3.8*r,h*(y===.28?.65:.33),4.35*r,9);
     m.scale.set(side?1:1.3,1,side?1.3:1);
   }
 }
 for(let j=-110;j<=18;j+=6)for(const sign of [-1,1])cliff(sign*31,j,true);
 for(let j=-30;j<=30;j+=6){cliff(j,-109,false);cliff(j,17,false)}
 cliffs.finish();
 const cover=tiles(14,Cw,1);
 for(let j=0;j<490;j++){
 const z=12-seed()*124,x=seed()*54-27;if(Math.abs(x-capPath(z))<2.7)continue;
 const brush=cover.at(x,z);
 if(j%4===0)rpPlace(brush,'Wildflower',x,.01,z,.5+seed()*.5,seed()*6);else BL(brush,j%3?'b17a56':'929053',x,.09,z,.08+seed()*.29,.09+seed()*.18,.23,6,3)
 }
 for(const [x,z] of capWells){
 const brush=cover.at(x,z);
 Jw(brush,'a86646',x,.06,z,1.62,.12,1.73);Jw(brush,'f3cc95',x,.13,z,1.5,.09,1.57);Jw(brush,'34bfbb',x,.19,z,1.32,.04,1.36,28);
 for(let i=0;i<8;i++){let a=i*.78;BL(brush,'e1b381',x+1.5*Math.cos(a),.18,z+1.5*Math.sin(a),.29,.22,.24,7,4)}
 }
 cover.finish();
 const balloons=[];
 const mat=stage.surface(0);
 mat.transparent=true;mat.depthWrite=false;
 mat.fragmentShader=mat.fragmentShader.replace('min(fog,.96)),1.);','min(fog,.96)),.37);');
 for(let i=0;i<13;i++){
 const balloon=hA(parent),colors=i%2?['d93d2d','ffbd32']:['109d9d','d94330'];
 const prof=[[1,.32],[1.35,.46],[2.3,1.26],[3.3,1.77],[4.15,1.86],[4.93,1.57],[5.49,.93],[5.7,.03]];
 for(let k=0;k<16;k++){
 const pos=[],ids=[];
 for(let [y,r] of prof)for(let j=0;j<=2;j++){let a=(k+j/2)*Math.PI/8,R=r*(j===1?1.037:1);pos.push(R*Math.sin(a),y,R*Math.cos(a))}
 for(let j=0;j<prof.length-1;j++)for(let n=0;n<2;n++){let p=j*3+n;ids.push(p,p+1,p+3,p+1,p+4,p+3)}
 ew(balloon,lf(pos,ids),colors[k%2])
 }
 for(let k of [-1,1])for(let j of [-1,1])mA(balloon,'49332c',k*.24,.6,j*.24,.04,1,.04,0);
 mA(balloon,'955335',0,.15,0,.66,.49,.66,.05);mA(balloon,'ffcf86',0,.35,0,.72,.09,.72,0);
 Jw(balloon,'ffce6b',0,1.13,0,.43,.17,.34);
 const envelope=sw(balloon);envelope.material=sight;envelope.layers.set(1);
 const shadow=BL(parent,'544051',0,.041,0,3.46,.02,3.08,36,5);
 shadow.material=mat;shadow.layers.set(1);
 balloons.push({balloon,shadow})
 }
 const marker=pw(parent,'34fff5',0,.13,0,1,.088,36,5);marker.rotation.x=Math.PI/2;
 painters.push(s=>{
 marker.visible=s.cloak>0;marker.position.set(s.x,.13,s.z);
 focus.set(s.x,1+(s.lift||0),s.z);
 balloons.forEach(({balloon,shadow},i)=>{
 const {x,z}=capWind(i,s.t);shadow.position.set(x,.041,z);balloon.position.set(x+5,4.8+.64*Math.sin(s.t+i),z+5);
 balloon.rotation.z=.055*Math.sin(s.t+i);balloon.rotation.y=s.t*.12+i;


 })
 });
 function camp(root,big){
 Jw(root,'ab6143',0,1,-.9,1.36,2,2.04,9);Jw(root,'dd955e',0,2.32,-.9,1,.69,1.42,9);Jw(root,'84462e',0,2.98,-.9,.27,.72,1.6,9);
 BL(root,'382638',0,.72,.77,.57,1.02,.25);
 for(const s of [-1,1]){mA(root,'6f392b',s*1.42,1.27,1.35,.09,2.54,.09,0);BL(root,'ffca54',s*1.42,2.6,1.35,.16)}
 for(let j=0;j<7;j++)mA(root,['b93c31','f4bd63','158985','fff1c9'][j%4],0,2.38-j*.1,1.35,2.93,.11,.12,0);
 }
    const guides = CAP_STOPS.map(({x, z}, idx) => {
      const root = hA(parent, x, 0, z),
        fixed = hA(root),
        prize = hA(root, 0, 2.2, 3.1);
      camp(fixed, idx === 2);
      reserve.push({x, z: z - 1.1, r: 2});
      if (idx < 2) rpPlace(prize, 'Thread', 0, -.4, 0, 1.6);
      else {
        Jw(prize,'efab33',0,0,0,.42,1,.83,14);
        Jw(prize,'ffda65',0,-.5,0,.88,.13,.89,14);
        BL(prize,'84462e',0,-.65,0,.22);
        pw(prize,'ce7139',0,.63,0,.23,.082);
      }
      sw(fixed).material=sight;
      let glow = pw(root, 'ffc965', 0, .12, 3.1, 2.3, .1, 30, 5),
        halo = pw(root, 'fff5ae', 0, .13, 3.1, 1, .055, 30, 4);
      glow.rotation.x = halo.rotation.x = Math.PI / 2;
      return {root, prize, glow, halo};
    });
    const beam = hA(parent);
    for (let k = 0; k < 6; k++) rpChevron(beam, RP_K.ink, k * 1.72, 1.08, .26, .07), rpChevron(beam, k % 2 ? RP_K.cream : RP_K.gold, k * 1.72, 1, .15, .1);
    rpDiamond(beam, RP_K.teal, 0, .1, 6 * 1.72 + .2, .5, .06);
    sw(beam);
    const echoRing = rpEchoRing(parent);
    // kervan yolu kapisi: iki tuz tasi direk, uzerinde kilim kusak
    const exitGate = hA(parent);
    {
      const fixed = hA(exitGate);
      for (const sx of [-1.9, 1.9]) mA(fixed, 'e39b69', sx, 1.6, 0, .55, 3.2, .55, .08), BL(fixed, 'e2d8c6', sx, .2, 0, .8, .4, .7, 6, 3);
      mA(fixed, 'b66b4d', 0, 3.35, 0, 4.7, .4, .6, .06);
      for (let k = 0; k < 5; k++) mA(fixed, ['c8362b', 'f2c14e', '1f8e8a', 'f7eddc', 'c8362b'][k], 0, 3 - k * .2, .32, 3.2, .2, .05, 0);
      rpDiamond(fixed, RP_K.teal, 0, 2.6, .36, .34, .06);
      sw(fixed);
    }
    const exitGlow = pw(exitGate, 'ffc965', 0, .12, 0, 2.2, .1, 30, 5),
      exitHalo = pw(exitGate, 'fff5ae', 0, .13, 0, 1, .055, 30, 4);
    exitGlow.rotation.x = exitHalo.rotation.x = Math.PI / 2;
    exitGate.visible = false;
    let exitAt = null;
    const goalPoint = idx => idx === 3 ? exitAt && {x: exitAt.x, z: exitAt.z, radius: 2.2} : CAP_STOPS[idx] && {x: CAP_STOPS[idx].x, z: CAP_STOPS[idx].z + 3.1, radius: CAP_STOPS[idx].radius};
    const stops=CAP_STOPS.map(t=>({x:t.x,z:t.z+3.1,radius:t.radius}));
    stops.capValley=true;
    const loot=mf(parent,reserve,stops,stage.camera);
    return {
      reset() {
        loot.reset();
        exitAt = null;
        exitGate.visible = false;
      },
      openExit(s) {
        for (let w = 0; w < 120; w++) {
          const a = s.angle + w * 2.4, r = 13 + Math.floor(w / 24) * 3,
            x = s.x + r * Math.sin(a), z = s.z + r * Math.cos(a);
          if (Math.abs(x) > 24 || z > 8 || z < -98 || inPool(x, z, 2.5) || reserve.some(f => Math.hypot(f.x - x, f.z - z) < f.r + 3.2) || CAP_STOPS.some(t => Math.hypot(t.x - x, t.z - z) < 5)) continue;
          exitAt = {x, z};
          exitGate.position.set(x, 0, z);
          exitGate.rotation.y = Math.atan2(s.x - x, s.z - z);
          exitGate.visible = true;
          return exitAt;
        }
        exitAt = {x: s.x, z: s.z - 8};
        exitGate.position.set(exitAt.x, 0, exitAt.z), exitGate.visible = true;
        return exitAt;
      },
      goalPoint,
      around(s) {
        near.length = 0;
        // Include remote pursuers and projectiles as well as the player.
        for(const stone of reserve){
          if(stone.open)continue;
          const reach=29+stone.r;
          if(Math.abs(stone.x-s.x)<reach && Math.abs(stone.z-s.z)<reach){
            near.push(stone);continue;
          }
          for(const c of s.pursuers){
            if((c.live||c.flee>0)&&Math.abs(c.x-stone.x)<reach&&Math.abs(c.z-stone.z)<reach){
              near.push(stone);break;
            }
          }
        }
        return near;
      },
      update(s, t, collect) {
        for (let paint of painters) paint(s);
        if (!s.complete) loot.update(s, t, collect);
        const point = goalPoint(s.tents);
        guides.forEach(({root, prize, glow, halo}, j) => {
          root.visible = Math.abs(s.z - root.position.z) < 55;
          glow.visible = halo.visible = j === s.tents && !s.complete;
          halo.scale.setScalar(1 + t * .72 % 1 * 1.42);
          prize.visible = j >= s.tents && !(j === 2 && s.complete);
          prize.rotation.y = .5 * Math.sin(t * 1.7 + j);
          prize.position.y = 2.2 + .18 * Math.sin(t * 2.4 + j);
        });
        echoRing(s, t);
        if (exitGate.visible) exitHalo.scale.setScalar(1 + t * .72 % 1 * 1.42), exitGlow.visible = exitHalo.visible = !s.complete;
        beam.visible = s.echo > 0 && !!point && !s.complete;
        if (beam.visible) {
          const ang = Math.atan2(point.x - s.x, point.z - s.z);
          beam.position.set(s.x + Math.sin(ang) * 2.6, .045, s.z + Math.cos(ang) * 2.6);
          beam.rotation.y = ang;
          beam.scale.z = Math.min(1, Math.hypot(point.x - s.x, point.z - s.z) / 12);
        }
      }
    };
  }
