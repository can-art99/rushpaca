// Bobcat by Poly by Google (bvsVdF1hLme), CC BY 3.0.
// Adapted from the supplied GLB: resized texture and procedural stride.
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
     fragmentShader:'varying vec2 coatUV;uniform sampler2D coatTex;\n'+Cw.fragmentShader.replace('vec3 base=rgb;', 'vec3 base=texture2D(coatTex,coatUV).rgb;')
   });
   capAsset={geo,mat};
 }
 const geo=capAsset.geo.clone(),mesh=new kw(geo,capAsset.mat);
 body.add(mesh);mesh.scale.setScalar(.49);
 const src=capAsset.geo.attributes.position.array,pos=geo.attributes.position,legs=[[],[],[],[]];
 for(let i=0;i<src.length;i+=3){
   const y=src[i+1],z=src[i+2];
   if(y<1.94&&Math.abs(z)>.58)legs[(z>0?2:0)+(src[i]>0?1:0)].push(i);
 }
 geo.computeBoundingSphere();geo.boundingSphere.radius+=.9;
 const trail=hA(root.parent);
 for(let j=0;j<6;j++){
 const x=j%2?.18:-.18,z=j*.16+.13;
 BL(trail,'9b3029',x,.058,z,.155,.024,.026,7,4);
 for(let k=-1;k<=1;k++)BL(trail,'ee5429',x+k*.094,.059,z+.036-Math.abs(k)*.008,.05,.023,.011,6,4)
 }
 sw(trail);trail.visible=false;

 return {root,trail,body,sample(name,t,b=0){
   if(name==='Idle_HitReact_Left'){body.rotation.x=.18*b;return}
   if(name==='Idle'&&this.running){this.running=false;return}
   this.running=name==='Gallop';
   const phase=t*2*Math.PI;
   body.position.y=(.016+.055*b)*Math.sin(phase*2);
   body.rotation.x=.04*b*Math.sin(phase);
   for(let k=0;k<4;k++){
     const a=phase+(k===0?0:k===1?3.45:k===2?3.14:.31);
     const swing=.38*b*Math.sin(a),lift=.34*b*Math.max(0,Math.cos(a));
     for(const i of legs[k]){
       const dy=1.94-src[i+1];
       pos.array[i+2]=src[i+2]+dy*swing;
       pos.array[i+1]=src[i+1]+dy*lift;
     }
   }
   pos.needsUpdate=true;
 }}
}
