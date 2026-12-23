// Bobcat by Poly by Google (bvsVdF1hLme), CC BY 3.0.
// Adapted from the supplied GLB: resized texture and procedural stride.
// Bake a small shared bank of poses in the model's native coordinates.
// Feet move backwards at near-constant speed on contact. Fore and hind
// pairs land separately, with a small lead between left and right paws.
function capPoses(src){
 const tau=2*Math.PI;
 function pose(time,kind){
   const run=kind==='run', jump=kind==='jump', hit=kind==='hit';
   const a=time*tau, flex=run?Math.cos(a):0;
   const flight=jump?Math.sin(Math.PI*time):0;
   const load=jump?1-XA(time/.32):kind==='crouch'?1:0;
   const recoil=hit?Math.sin(a)*.22:0;
   const bob=run?.13*Math.sin(2*a-.7):jump?0:.045*Math.sin(a);
   const points=new Float32Array(src.length);
   for(let leg=0;leg<4;leg++){
     const front=leg>=2,sign=front?1:-1;
     const p=(time+(leg%2)*.125+(front?0:.50))%1;
     const contact=.30, swing=uw((p-contact)/(1-contact));
     const lift=run?Math.sin(swing*Math.PI)**2:0;
     const step=run?(p<contact?1-2*p/contact:-Math.cos(swing*Math.PI)):0;
     const reach=step*1.14+sign*(1.22*flight-.17*load);
     const up=lift*.78+flight*(front?.56:.80);
     for(let i=0;i<src.length;i+=3){
       const x=src[i],y=src[i+1],z=src[i+2];
       if((z>0?2:0)+(x>0?1:0)!==leg)continue;
       const head=XA((z-1.65)/.75), tail=XA((-z-2.35)/.64)*XA(y-1.3);
       const limb=XA((2.37-y)/.78)*XA((Math.abs(z)-.52)/.47);
       const foot=XA((1.48-y)/1.22),joint=XA((2.22-y)/1.1)*(1-foot);
       // Shoulder and hip follow the spine. Opposing elbow and knee
       // bends keep the paws tucked during recovery and clear of the floor.
       const spine=bob-.50*load-.36*(hit?1:0)-.12*flex*Math.tanh(z*1.4)
         +.08*flex*(1-Math.min(1,Math.abs(z)/2))-.18*flight*Math.tanh(z*1.4);
       const fold=.46*lift+.35*load+.24*flight;
       const bend=joint*(.47*reach-sign*fold)+foot*reach;
       const pitch=head*(.12*load+recoil+.065*flex+.05*Math.sin(a));
       points[i]=x+(1-limb)*(head*recoil+tail*.27*Math.sin(a)+.05*flex);
       points[i+1]=y+spine*(1-limb*foot)+limb*(foot*up+joint*up*.42)
                    -pitch*(z-1.65)+tail*.17*Math.sin(a+.5);
       points[i+2]=z+limb*bend+(1-limb)*z*(.06*flex+.08*flight-.04*load)
                    +pitch*(y-2.65);
     }
   }
   return points;
 }
 function clip(kind,n){
   const frames=[];
   for(let i=0;i<=n;i++)frames.push(pose(i/n,kind));
   return frames;
 }
 return {idle:clip('idle',6),run:clip('run',24),jump:clip('jump',8),
         crouch:pose(0,'crouch'),hit:clip('hit',10)};
}
let capAsset;
function capCat(parent){
 const root=hA(parent),body=hA(root);
 if(!capAsset){
// @asset bobcatMesh
   const geo=new ow(),image=new Image(),texture=new IQ(image);
   texture.flipY=false;
   image.onload=()=>{texture.needsUpdate=true};
// @asset bobcatTexture
   geo.setAttribute('position',new jw(new Float32Array(data,0,6318),3));
   geo.setAttribute('normal',new jw(new Float32Array(data,25272,6318),3));
   geo.setAttribute('uv',new jw(new Float32Array(data,50544,4212),2));
   geo.setIndex(new jw(new Uint16Array(data,67392,3102),1));
   const mat=new iw({
     uniforms:{...Cw.uniforms,coatTex:{value:texture}},
     vertexShader:'varying vec2 coatUV;\n'+Cw.vertexShader.replace('rgb=color;', 'coatUV=uv;rgb=vec3(1.);'),
     fragmentShader:'varying vec2 coatUV;uniform sampler2D coatTex;\n'+Cw.fragmentShader
       .replace('vec3 n=normalize(wn)', 'vec3 n=normalize(cross(dFdx(w),dFdy(w)))')
       .replace('vec3 base=rgb;', 'vec3 base=texture2D(coatTex,coatUV).rgb;')
   });
   capAsset={geo,mat,poses:capPoses(geo.attributes.position.array)};
 }
 const geo=new ow(),mesh=new kw(geo,capAsset.mat);
 body.add(mesh);mesh.scale.setScalar(.49);
 const base=capAsset.geo, poses=capAsset.poses;
 const pos=base.attributes.position.clone();
 pos.setUsage(kQ);
 geo.setAttribute('position',pos);
 geo.setAttribute('normal',base.attributes.normal);
 geo.setAttribute('uv',base.attributes.uv);
 geo.setIndex(base.index);
 geo.computeBoundingSphere();geo.boundingSphere.radius+=2;
 // Keep the cue on the ground. Space individual paw prints without
 // stretching their toes or drawing the warning into the far distance.
 const trail=hA(parent),prints=[];
 for(let j=0;j<6;j++){
   const pad=hA(trail,j%2?.16:-.16,.065,0);
   BL(pad,'9b3029',0,0,0,.145,.026,.13,6,3);
   for(let k=-1;k<=1;k++)BL(pad,'ee5429',k*.10,.008,.165-Math.abs(k)*.035,.049,.024,.065,5,3);
   sw(pad).layers.set(1);prints.push(pad);
 }
 trail.visible=false;
 const dst=pos.array;
 function sample(clip,t,weight=1){
   const n=clip.length-1,frame=uw(t)*n,idx=Math.min(n-1,Math.floor(frame)),frac=frame-idx;
   const a=clip[idx],b=clip[idx+1];
   for(let i=0;i<dst.length;i++){
     const p=a[i]+(b[i]-a[i])*frac;
     dst[i]+=weight*(p-dst[i]);
   }
 }
 let stride=0,blend=0,landing=0,wasAir=false,hitTime=0,prevX,prevZ;
 function animate(c,dt,t,index){
   const speed=Math.hypot(c.vx,c.vz), stunned=c.daze>0||(c.stun>0&&!c.recovering);
   const air=c.mode==='leap'&&!stunned&&c.live;
   const warn=c.mode==='mark'&&!stunned&&c.live;
   const phase=air?uw(1-c.cd*CAP_LEAP/c.range):0;
   const height=air?4*phase*(1-phase)*Math.min(.85,c.range*.16):0;
   trail.visible=warn;
   if(warn){
     trail.position.set(c.x,0,c.z);trail.rotation.y=c.aim;
     const n=TL(Math.floor(c.range/.64),2,prints.length);
     for(let i=0;i<prints.length;i++){
       prints[i].visible=i<n;
       prints[i].position.z=(i+1)*c.range/n;
     }
   }
   if(c.appear<=dt+.001||prevX===undefined){
     landing=blend=hitTime=0;stride=index*.13;wasAir=false;
   }else if(!air&&!wasAir){
     const dx=c.x-prevX,dz=c.z-prevZ;
     const direction=dx*Math.sin(c.angle)+dz*Math.cos(c.angle)<0?-1:1;
     stride=(1+stride+direction*Math.min(dt*17,Math.hypot(dx,dz))/3.75)%1;
   }
   prevX=c.x;prevZ=c.z;
   if(wasAir&&!air)landing=.19;
   else landing=Math.max(0,landing-dt);
   wasAir=air;
   blend=Rw(blend,stunned||air?0:XA(speed/5),1-Math.exp(-dt*19));
   hitTime=stunned?hitTime+dt:0;
   const load=warn?XA(1-c.cd/CAP_MARK):(c.mode==='hide'&&c.live ? .72*XA(c.cd/.24) : 0);
   const compression=landing>0?Math.sin(landing/.19*Math.PI)*.78:0;
   if(air)sample(poses.jump,phase);
   else{
     sample(poses.idle,(t*.73+index*.21)%1);
     if(blend>.005)sample(poses.run,stride,blend);
     const squat=Math.max(load,compression);
     if(squat>0)for(let i=0;i<dst.length;i++)dst[i]+=(poses.crouch[i]-dst[i])*squat;
     if(stunned)sample(poses.hit,(hitTime*1.65)%1,Math.min(1,hitTime*14,Math.max(c.stun,c.daze)*5));
   }
   pos.needsUpdate=true;
   body.position.y=height;
   body.rotation.x=air?-.15*Math.sin(tau*phase):0;
   body.rotation.z=stunned?.09*Math.sin(hitTime*12):0;
   // The contact shadow stays on the floor while the body rises.
   shadow.material.opacity=.65-height*.38;
   shadow.scale.setScalar(1-height*.22);
 }
 const tau=2*Math.PI,shadow=xI(root,0,0,0,1.12,2.06,.65);
 return {root,body,trail,animate};
}
