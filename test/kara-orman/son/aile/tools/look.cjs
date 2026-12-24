// node look.cjs SAYFA.html CIKTI_ONEKI [w h] : sahnenin anlarini PNG olarak yazar
const H=require('./har.cjs');const [,,f,o,w=390,h=844,mode='watch']=process.argv;
(async()=>{const g=await H(f,{w:+w,h:+h,dpr:+(process.env.DPR||1)});g.step(16.7,4);
if(mode==='watch')g.click('famBtn');else{g.click('chooseSon');g.click('startSon');g.run(1.4);const I=g.W.__I;Object.assign(I,{started:true,tents:5,calm:9,music:10,x:+(process.argv[7]||1),z:-94.4,immune:9});I.pursuers.forEach(p=>{p.live=false;p.again=Infinity});g.run(.05)}
const at=(process.argv[8]||'0.3,1.2,2,2.8,3.6,4.6,5.6,6.8,8,9.2,10.4').split(',').map(Number);let I=g.W.__I;console.log(!!I.cine,g.W.__h(),g.errs.slice(0,3));
let r=0;for(const t of at){g.run(t-r-.0167);r=t;if(!I.cine||g.W.__h()[1])break;g.shot(o+t.toFixed(1).padStart(4,'0')+'.png');console.log(t,'u',(I.cine.a-I.cine.run).toFixed(2),g.text('cineLine'),I.x.toFixed(2),I.z.toFixed(2),(I.angle).toFixed(2))}
while(!g.W.__h()[1]&&r<30){g.run(.1);r+=.1}console.log('bitis',r.toFixed(1),g.W.__h(),g.errs.slice(0,3))})().catch(e=>{console.error(e);process.exit(1)})
