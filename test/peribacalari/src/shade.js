const CAP_STOPS=[{x:6,z:-24,radius:2.8},{x:-6,z:-53,radius:2.8},{x:5,z:-84,radius:2.8}];
const capPath=z=>6*Math.sin(-z*.107-.65);
const capWells=[[-4,-5],[-1,-29],[4,-46],[-6,-65],[-4,-82],[10,-79]];
function capWind(i,t){
 const z=8-i*10+1.8*Math.sin(t*.45+i);
 return {x:21*Math.sin(.145*t+i*2.75-2.4+(i===2?.58:0)),z}
}
function capCover(s,w){
 let shade=false;
 for(let i=0;i<13;i++){let p=capWind(i,s.t);if(Math.hypot(s.x-p.x,(s.z-p.z)*1.12)<3.45){shade=true;break}}
 if(shade&&!s.cloak&&s.notice<.6){s.toast='GÖLGEDE GİZLENDİN';s.notice=1.5}
 s.cloak=shade?1.6:Math.max(0,(s.cloak||0)-w);
}
