const fs=require('fs'),acorn=require('/tmp/ac/node_modules/acorn');
const D={};for(const l of fs.readFileSync('sozluk.txt','utf8').split('\n')){if(!l)continue;const i=l.indexOf(' = ');let k,v;if(i<0){k=l.replace(/ =\s*$/,'');v=''}else{k=l.slice(0,i);v=l.slice(i+3)}D[k.replace(/\\n/g,'\n')]=v.replace(/\\n/g,'\n')}
let h=fs.readFileSync('/home/claude/rushpaca/index.html','utf8');const m=/<script([^>]*)>([\s\S]*?)<\/script>/.exec(h);let src=m[2];
const rep=(a,b,n=1)=>{const c=src.split(a).length-1;if(c!==n)console.log('!! degisim',c,a);src=src.split(a).join(b)};
rep("I.bells + 1 + '. ÇAN'","__N(I.bells + 1,'. ÇAN','BELL ')");rep("I.tents + 1 + '. ÇADIR'","__N(I.tents + 1,'. ÇADIR','TENT ')");rep("I.tents + 1 + '. KERVAN'","__N(I.tents + 1,'. KERVAN','CARAVAN ')");rep("I.tents + 1 + '. DURAK'","__N(I.tents + 1,'. DURAK','STOP ')");rep("(I.boss.phase + 1) + '. AŞAMA'","__N(I.boss.phase + 1,'. AŞAMA','PHASE ')");
for(const [a,b] of [['DOMUZ','BOARS'],['VAŞAK','LYNXES'],['KURT','WOLVES'],['AYI','BEARS'],['KARTAL','EAGLES'],['ÇAKAL','JACKALS']]){const re=new RegExp('name: ?"'+a+'"');if(!re.test(src))console.log('!! hedef',a);src=src.replace(re,'name:__P("'+a+'","'+b+'")')}
src=src.replace(/toFixed\(1\)\.replace\("\.", ?","\)/g,()=>'toFixed(1).replace(".", __P(",","."))');
{let c=0;src=src.replace(/(["'])A(?:ç|\\xE7)(?:ı|\\u0131)k\1(?=\s*:\s*["'](?:Dene|Kilitli)["'])/g,()=>(c++,' __P("Açık","Open")'));console.log('acik',c)}
rep('"%" + X','__N(X,"","","%")',2);
const t=acorn.parse(src,{ecmaVersion:'latest',sourceType:/module/.test(m[1])?'module':'script'});const ed=[],used=new Set(),miss=new Set();const tr=/[çğıöşüÇĞİÖŞÜâ]/;
(function w(x,p,key){if(!x||typeof x!=='object')return;if(Array.isArray(x))return x.forEach(y=>w(y,p,key));
 if(x.type==='CallExpression'&&/^__[NP]$/.test(x.callee.name||''))return x.arguments.forEach(a=>a.type!=='Literal'&&w(a,x,''));
 if(x.type==='Literal'&&typeof x.value==='string'){if((p.type==='Property'&&key==='key'&&!p.computed))return;if(x.value in D){ed.push([x.start,x.end,'__L('+src.slice(x.start,x.end)+')']);used.add(x.value)}else if(tr.test(x.value))miss.add(x.value);return}
 if(x.type==='TemplateLiteral')for(const q of x.quasis)if(q.value.cooked in D){ed.push([q.start,q.end,'${__L('+JSON.stringify(q.value.cooked)+')}']);used.add(q.value.cooked)}else if(tr.test(q.value.cooked)&&q.value.cooked.length<300)miss.add('T:'+q.value.cooked);
 for(const k in x)if(k!=='type'&&x[k]&&typeof x[k]==='object')w(x[k],x,k)})(t,{},'');
ed.sort((a,b)=>b[0]-a[0]);for(const [a,b,c] of ed){const kw=/[a-z]$/.test(src.slice(a-1,a))&&c[0]==='_';src=src.slice(0,a)+(kw?' ':'')+c+src.slice(b)}
const pre=`(()=>{const D=${JSON.stringify(D)};let l=null;try{l=localStorage.getItem('rushpaca.lang')}catch{}if(l!=='tr'&&l!=='en')l=/^tr/i.test(window.__sysLang||(navigator.languages&&navigator.languages[0])||navigator.language||'')?'tr':'en';
const E=l==='en';window.__LANG=l;window.__L=E?s=>D[s]??s:s=>s;window.__P=(a,b)=>E?b:a;window.__N=(n,t,e,p='')=>E?e+n+(p?p:''):p+n+t;
window.__setLang=v=>{try{localStorage.setItem('rushpaca.lang',v)}catch{}location.reload()};
if(E){document.documentElement.lang='en';document.title='Rushpaca · Memory Kilim';const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentNode.nodeName;if(p==='SCRIPT'||p==='STYLE'||p==='NOSCRIPT')continue;const s=n.nodeValue,k=s.replace(/^[ \\n\\t]+|[ \\n\\t]+$/g,'');if(k&&D[k]!=null)n.nodeValue=s.replace(k,()=>D[k])}
for(const e of document.querySelectorAll('[aria-label]')){const k=e.getAttribute('aria-label');if(D[k])e.setAttribute('aria-label',D[k])}const p=document.getElementById('percent');if(p)p.textContent='100%'}
const b=document.getElementById('langBtn');for(const e of b.children)e.classList.toggle('on',e.dataset.l===l);b.addEventListener('click',()=>window.__setLang(l==='tr'?'en':'tr'))})();`;
// html kontrolu
const body=h.slice(h.indexOf('<body'),m.index).replace(/<style[\s\S]*?<\/style>/g,'').replace(/<noscript>[\s\S]*?<\/noscript>/,'');
for(const s of body.split(/<[^>]*>/)){const k=s.replace(/^[ \n\t]+|[ \n\t]+$/g,'');if(k in D)used.add(k);else if(/[A-Za-zçğıöşüÇĞİÖŞÜ]{2,}/.test(k))miss.add('H:'+k)}
for(const a of body.matchAll(/aria-label="([^"]*)"/g))if(a[1] in D)used.add(a[1]);else miss.add('A:'+a[1]);
console.log('EKSIK',[...miss]);console.log('KULLANILMAYAN',Object.keys(D).filter(k=>!used.has(k)));console.log('cevrilen',ed.length);
let H=h.slice(0,m.index);const at='<div id="logo">';if(H.split(at).length!==2)console.log('!! logo');
const sm='<small>TÜKÜR. ZIPLA. KAÇ!</small>';if(H.split(sm).length!==2)console.log('!! alt yazi');H=H.replace(sm,()=>sm+'<button id="langBtn" aria-label="Türkçe / English"><b data-l="tr">TR</b><b data-l="en">EN</b></button>');
const css='#langBtn{display:flex;width:max-content;margin:2.6cqw auto 0;gap:2px;padding:3px;border-radius:99px;background:#17252acc;font:italic 700 15px/1 Barlow,sans-serif;letter-spacing:.04em}#langBtn b{padding:8px 13px;border-radius:99px;color:#fff3d5a6}#langBtn b.on{background:#ff723f;color:#17252a}html[lang=en] #hud #toast,html[lang=en] #hud #tip{white-space:normal;width:max-content;max-width:92cqw;text-align:center;line-height:1.12}';
const si=H.indexOf('</style>');H=H.slice(0,si)+css+H.slice(si);
fs.writeFileSync(process.argv[2],H+'<script>'+pre+'</script>\n<script'+m[1]+'>'+src+h.slice(m.index+m[0].length-9));

if(process.argv[3]){let T=fs.readFileSync(process.argv[2],'utf8');const a='old.replace("sungate", "kilim")';console.log('test kaydi',T.split(a).length-1);T=T.replace(a,a+'+".dil"').replace('<script>(()=>{const D=',()=>`<script>try{for(const k of ['desert','valley'])if(!localStorage.getItem('rushpaca.kilim.'+k+'.1.dil'))localStorage.setItem('rushpaca.kilim.'+k+'.1.dil',JSON.stringify({chapter:1,introSeen:true,total:9,cleared:true,summit:true,plateau:true,salt:true,cap:true,kara:true}))}catch{}</script>\n<script>(()=>{const D=`);fs.mkdirSync(process.argv[3],{recursive:true});fs.writeFileSync(process.argv[3]+'/index.html',T)}
