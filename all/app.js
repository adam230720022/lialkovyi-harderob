'use strict';
const $=s=>document.querySelector(s), N=window.Native||null;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function h(tag,o,...kids){const e=document.createElement(tag);for(const k in o||{}){const v=o[k];if(v==null||v===false)continue;
  if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k in e&&k!=='style'&&k!=='list')e[k]=v;else e.setAttribute(k,v===true?'':v)}
  for(const c of kids.flat(9))if(c!=null&&c!==false)e.append(c);return e}
const P={undo:'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',redo:'m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',print:'M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2M7 14h10v7H7z',
menu:'M4 7h16M4 12h16M4 17h16',x:'M6 6l12 12M18 6 6 18',ok:'m5 13 4 4L19 7',photo:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01',ai:'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16v4M17 18h4',
hang:'M12 8V7a2 2 0 1 1 2 2c-1 0-2 .6-2 2M12 11 3 17c-1 .8-.6 2 .6 2h16.8c1.2 0 1.6-1.2.6-2z',set:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.5 13v7M13 16.5h7',copy:'M8 8h12v12H8zM16 8V4H4v12h4',flip:'M12 3v18M9 7 3 17h6zM15 7l6 10h-6z',
cut:'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.5 7.7 20 18M8.5 16.3 20 6',warp:'M4 5c5 3 11 3 16 0M4 19c5-3 11-3 16 0M4 5c2 5 2 9 0 14M20 5c-2 5-2 9 0 14M12 7v10',split:'M4 6h6v12H4zM14 6h6v12h-6z',
up:'m6 14 6-6 6 6',down:'m6 10 6 6 6-6',del:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',eye:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',off:'M4 4l16 16M9 6.5A10 10 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3 3.4M6 8a17 17 0 0 0-4 4s4 6 10 6a10 10 0 0 0 4-.9',
lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',unlock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 7.5-2',save:'M12 4v11M7 11l5 5 5-5M4 20h16',share:'M12 15V4M8 7l4-4 4 4M5 12v8h14v-8',load:'M4 20h16M12 16V5M7 9l5-5 5 5',new:'M6 3h8l4 4v14H6zM12 10v7M8.5 13.5h7'};
const ic=n=>{const d=document.createElementNS('http://www.w3.org/2000/svg','svg');d.setAttribute('viewBox','0 0 24 24');d.setAttribute('class','i');const p=document.createElementNS(d.namespaceURI,'path');p.setAttribute('d',P[n]);d.append(p);return d};
const mk=(w,hh)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(hh));return c};

/* ---------- сховище ---------- */
let db;const openDB=()=>new Promise((ok,no)=>{const r=indexedDB.open('lialka-all',1);r.onupgradeneeded=()=>['kv','assets','items','sets'].forEach(s=>r.result.createObjectStore(s));r.onsuccess=()=>{db=r.result;ok()};r.onerror=()=>no(r.error)});
const tx=(s,m,f)=>new Promise((ok,no)=>{const t=db.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error||new Error('db'))});
const put=(s,k,v)=>tx(s,'readwrite',o=>o.put(v,k)),get=(s,k)=>tx(s,'readonly',o=>o.get(k)),rm=(s,k)=>tx(s,'readwrite',o=>o.delete(k)),all=s=>tx(s,'readonly',o=>o.getAll()),keys=s=>tx(s,'readonly',o=>o.getAllKeys());

const SEC=[['doll','Ляльки'],['top','Верх'],['bot','Низ'],['dress','Сукні й комбінезони'],['outer','Верхній одяг'],['shoes','Взуття'],['acc','Аксесуари'],['set','Комплекти']];
const RANK={doll:0,shoes:1,bot:2,top:3,dress:4,outer:5,acc:6};
function mockAssets(){return MOCKS.flatMap(m=>[m.bgImg,...m.pages.map(p=>p.img),...m.els.map(e=>e.img)]).concat(MYBG).filter(Boolean)}
const secName=s=>(SEC.find(x=>x[0]===s)||['','Без розділу'])[1];
let MOCKS=[],MYBG=[],PAGES=[],MULTI=false,items=[],sets=[],G='f',tab='top',sel=null;
const docs={f:{H:180,layers:[]},m:{H:180,layers:[]}},hist={f:{u:[],r:[]},m:{u:[],r:[]}},views={f:null,m:null};
const D=()=>docs[G],L=()=>D().layers,S=()=>L().find(l=>l.id===sel);

/* ---------- чия річ ----------
   o.d — ляльки-власниці (id), '*' — для всіх; без d річ теж видно всім */
const curDoll=()=>{const l=L().find(x=>x.sec==='doll');return l&&l.item||null};
const mine=(o,id=curDoll())=>!id||!o.d||o.d==='*'||o.d===id;
const dolls=g=>items.filter(i=>i.g===g&&i.sec==='doll').sort((a,b)=>b.t-a.t);
// речі, додані до появи окремих гардеробів: якщо лялька одна, вони її
async function assignOwners(){for(const g of'fm'){const a=dolls(g);if(a.length!==1)continue;for(const[s,list]of[['items',items],['sets',sets]])for(const o of list)if(o.g===g&&o.sec!=='doll'&&!o.d){o.d=a[0].id;await put(s,o.id,o)}}}
// зняти зі сцени речі інших ляльок
const keepOwn=id=>{D().layers=L().filter(l=>{if(l.sec==='doll'||!l.item)return true;const i=items.find(x=>x.id===l.item);return!i||mine(i,id)})};
function copyFor(o){const c=sheet('Копія для іншої ляльки',[hint('Копія стане в такому самому місці й розмірі відносно зросту. Оригінал не зміниться. За потреби поправте «Підгонкою» й натисніть «У гардероб» → «Оновити».'),dolls(o.g).filter(d=>d.id!==o.d).map(d=>{const b=h('button',{style:'width:100%;text-align:left',onclick:()=>{c();(async()=>{const n={...o,id:uid(),d:d.id,t:Date.now()};await put('items',n.id,n);items.push(n);G=o.g;await need();await wear(d,true);await wear(n);tab=n.sec;done();sel=L().find(l=>l.item===n.id)?.id||null;ui()})().catch(fail)}},thumb(d.img),h('span',{},d.name));b.className='row';return b})])}

/* ---------- картинки ---------- */
const A=new Map(),urls=new Map();
const toBlob=(c,t='image/png',q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('Не вистачило пам’яті')),t,q));
async function addAsset(c){const id=uid(),blob=await toBlob(c);await put('assets',id,{blob,w:c.width,h:c.height});A.set(id,c);return id}
async function asset(id){if(A.has(id))return A.get(id);const r=await get('assets',id);if(!r)return null;const c=await blobCanvas(r.blob,1e9);A.set(id,c);return c}
async function blobCanvas(b,max=2048){const m=await createImageBitmap(b),k=Math.min(1,max/Math.max(m.width,m.height)),c=mk(m.width*k,m.height*k),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(m,0,0,c.width,c.height);m.close();return c}
async function url(id){if(!urls.has(id)){const c=await asset(id);if(!c)return'';const k=Math.min(1,200/Math.max(c.width,c.height)),t=mk(c.width*k,c.height*k),x=t.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,t.width,t.height);urls.set(id,t.toDataURL())}return urls.get(id)}
const thumb=id=>{const i=h('img',{alt:''});url(id).then(u=>i.src=u);return i};
function bbox(c,min=12){const w=c.width,hh=c.height,d=c.getContext('2d').getImageData(0,0,w,hh).data;let a=w,b=hh,e=-1,f=-1;for(let y=0,i=3;y<hh;y++)for(let x=0;x<w;x++,i+=4)if(d[i]>min){if(x<a)a=x;if(x>e)e=x;if(y<b)b=y;if(y>f)f=y}return e<0?null:{x:a,y:b,w:e-a+1,h:f-b+1}}
const crop=(c,b)=>{const o=mk(b.w,b.h);o.getContext('2d').drawImage(c,-b.x,-b.y);return o};
// нова картинка шару, піксели лишаються на тих самих місцях сцени
function place(l,b,W,H){const lx=((b.x+b.w/2)/W-.5)*l.w*(l.flip?-1:1),ly=((b.y+b.h/2)/H-.5)*l.h,c=Math.cos(l.rot),s=Math.sin(l.rot);return{x:l.x+lx*c-ly*s,y:l.y+lx*s+ly*c,w:l.w*b.w/W,h:l.h*b.h/H}}

/* ---------- фон ---------- */
function floodBg(c,seeds,ref,tol,global){const w=c.width,H=c.height,x=c.getContext('2d'),im=x.getImageData(0,0,w,H),d=im.data,n=w*H,m=new Uint8Array(n),t2=tol*tol*3;
  const near=i=>{const k=i*4;if(d[k+3]<8)return true;const a=d[k]-ref[0],b=d[k+1]-ref[1],e=d[k+2]-ref[2];return a*a+b*b+e*e<=t2};
  if(global){for(let i=0;i<n;i++)if(near(i))m[i]=1}else{const st=new Int32Array(n);let p=0;for(const s of seeds)if(!m[s]&&near(s)){m[s]=1;st[p++]=s}
    while(p){const i=st[--p],X=i%w;if(X>0&&!m[i-1]&&near(i-1)){m[i-1]=1;st[p++]=i-1}if(X<w-1&&!m[i+1]&&near(i+1)){m[i+1]=1;st[p++]=i+1}if(i>=w&&!m[i-w]&&near(i-w)){m[i-w]=1;st[p++]=i-w}if(i<n-w&&!m[i+w]&&near(i+w)){m[i+w]=1;st[p++]=i+w}}}
  // кант: відновлюємо справжній колір краю і м'яку прозорість
  const ring=[],r=new Uint8Array(n);let cur=[];
  for(let i=0;i<n;i++)if(!m[i]&&d[i*4+3]>8){const X=i%w;if((X&&m[i-1])||(X<w-1&&m[i+1])||(i>=w&&m[i-w])||(i<n-w&&m[i+w])){cur.push(i);r[i]=1}}
  for(const i of cur)ring.push(i);
  for(const i of cur){const X=i%w;for(const j of [X?i-1:-1,X<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&!m[j]&&!r[j]){r[j]=1;ring.push(j)}}
  const out=[];for(const i of ring){const X=i%w,Y=(i/w)|0;let a=0,b=0,e=0,q=0;for(let v=-3;v<4;v++)for(let u=-3;u<4;u++){const xx=X+u,yy=Y+v;if(xx<0||yy<0||xx>=w||yy>=H)continue;const j=yy*w+xx;if(m[j]||r[j]||d[j*4+3]<200)continue;a+=d[j*4];b+=d[j*4+1];e+=d[j*4+2];q++}
    if(!q)continue;a/=q;b/=q;e/=q;const k=i*4,fa=a-ref[0],fb=b-ref[1],fe=e-ref[2],l2=fa*fa+fb*fb+fe*fe;if(l2<900)continue;const al=clamp(((d[k]-ref[0])*fa+(d[k+1]-ref[1])*fb+(d[k+2]-ref[2])*fe)/l2,0,1);if(al<.97)out.push(k,a,b,e,al*d[k+3])}
  for(let i=0;i<n;i++)if(m[i])d[i*4+3]=0;
  for(let i=0;i<out.length;i+=5){const k=out[i];d[k]=out[i+1];d[k+1]=out[i+2];d[k+2]=out[i+3];d[k+3]=out[i+4]}
  x.putImageData(im,0,0)}
function borderInfo(c){const w=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,w,H).data,ix=[];for(let x=0;x<w;x++)ix.push(x,(H-1)*w+x);for(let y=1;y<H-1;y++)ix.push(y*w,y*w+w-1);
  let tr=0;const R=[],Gg=[],B=[];for(const i of ix){if(d[i*4+3]<20)tr++;R.push(d[i*4]);Gg.push(d[i*4+1]);B.push(d[i*4+2])}const md=a=>a.slice().sort((p,q)=>p-q)[a.length>>1],ref=[md(R),md(Gg),md(B)];
  let ok=0;for(let i=0;i<ix.length;i++)if(Math.abs(R[i]-ref[0])+Math.abs(Gg[i]-ref[1])+Math.abs(B[i]-ref[2])<48)ok++;
  return{seeds:ix,ref,clear:tr/ix.length>.5,flat:ok/ix.length>.85,vivid:Math.max(...ref)-Math.min(...ref)>150}}
function autoBg(c,tol=26){const b=borderInfo(c);if(b.clear)return'clear';if(!b.flat)return'busy';floodBg(c,b.seeds,b.ref,b.vivid?60:tol,b.vivid);return'done'}
function comps(c,barrier){const w=c.width,H=c.height,n=w*H,d=c.getContext('2d').getImageData(0,0,w,H).data,lab=new Int32Array(n),st=new Int32Array(n),res=[];
  for(let s=0;s<n;s++){if(lab[s]||d[s*4+3]<=40||(barrier&&barrier[s]))continue;const id=res.length+1,o={id,n:0,x0:w,y0:H,x1:0,y1:0,touch:false};res.push(o);let p=0;st[p++]=s;lab[s]=id;
    while(p){const i=st[--p],X=i%w,Y=(i/w)|0;o.n++;if(X<o.x0)o.x0=X;if(X>o.x1)o.x1=X;if(Y<o.y0)o.y0=Y;if(Y>o.y1)o.y1=Y;
      const go=j=>{if(barrier&&barrier[j]){o.touch=true;return}if(!lab[j]&&d[j*4+3]>40){lab[j]=id;st[p++]=j}};if(X)go(i-1);if(X<w-1)go(i+1);if(Y)go(i-w);if(Y<H-1)go(i+w)}}
  return{lab,res}}

/* ---------- інтерфейс ---------- */
let tt;function toast(m,act,fn){clearTimeout(tt);const d=h('div',{role:'status'},h('span',{},m));if(act)d.append(h('button',{onclick:()=>{$('#toast').textContent='';fn()}},act));$('#toast').replaceChildren(d);tt=setTimeout(()=>$('#toast').textContent='',act?7000:3500)}
const fail=e=>{console.error(e);toast(/quota|space/i.test(e&&e.name+e.message)?'На iPad закінчилося місце':'Не вийшло: '+(e&&e.message||e))};
const ovs=[];
function sheet(title,body,foot){$('#toast').textContent='';const close=()=>{o.remove();const i=ovs.indexOf(close);if(i>=0)ovs.splice(i,1)};
  const o=h('div',{class:'ov',onclick:e=>{if(e.target===o)close()}},h('div',{class:'sheet',role:'dialog','aria-label':title},h('header',{},h('h2',{},title),h('button',{class:'ib x','aria-label':'Закрити',onclick:close},ic('x'))),h('div',{class:'body'},body),foot&&h('div',{class:'foot'},foot)));
  o.firstChild.className='sheet';o.className='ov';document.body.append(o);ovs.push(close);return close}
const btn=(t,f,p)=>{const b=h('button',{onclick:()=>Promise.resolve(f(b)).catch(fail)},t);b.className='btn'+(p?' p':'');return b};
const lab=(t,...k)=>{const l=h('label',{},t);l.className='f';return[l,...k]};
const hint=t=>{const p=h('p',{},t);p.className='hint';return p};
function ask(q,yes,fn){const c=sheet(q,[],[btn('Скасувати',()=>c()),btn(yes,()=>{c();return fn()},1)])}
const secSel=(v,noDoll)=>{const s=h('select',{},SEC.filter(x=>x[0]!=='set'&&!(noDoll&&x[0]==='doll')).map(x=>h('option',{value:x[0]},x[1])));s.value=v||'top';return s};
window.goBack=()=>{if(ovs.length){ovs[ovs.length-1]();return true}if(E){closeEd();return true}if(W){leave();return true}if(sel){sel=null;ui();return true}return false};

/* ---------- історія ---------- */
const snap=()=>JSON.stringify(D());let saveT;
const persist=()=>{clearTimeout(saveT);saveT=setTimeout(flush,400)};
const flush=()=>put('kv','state',{docs:JSON.parse(JSON.stringify(docs)),G}).catch(fail);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&db)flush()});
function mark(){const q=hist[G];q.u.push(snap());if(q.u.length>80)q.u.shift();q.r=[]}
async function step(a,b){const q=hist[G];if(!q[a].length)return;q[b].push(snap());docs[G]=JSON.parse(q[a].pop());await need();if(!S())sel=null;ui();persist()}
const need=()=>Promise.all(L().map(l=>asset(l.img)));
let done=()=>{ui();persist()};

/* ---------- сцена ---------- */
const cv=$('#cv'),cx=cv.getContext('2d');let V={s:2,x:0,y:0},W=null,raf=0;
const redraw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})};
const doll=()=>L().find(l=>l.sec==='doll');
const base=()=>{const d=doll();return d?{x:d.x,y:d.y}:{x:0,y:0}};
function fit(){const r=cv.getBoundingClientRect(),H=D().H;V={s:Math.min((r.height-50)/(H*1.06),r.width/(H*.75)),x:r.width/2,y:r.height/2+10};const b=base();V.x-=b.x*V.s;V.y-=b.y*V.s;views[G]=V}
function size(c){const r=c.getBoundingClientRect(),k=devicePixelRatio||1,w=Math.round(r.width*k),hh=Math.round(r.height*k);if(c.width!==w||c.height!==hh){c.width=w;c.height=hh}return[r.width,r.height,k]}
function drawLayer(x,l){const c=A.get(l.img);if(!c)return;x.save();if(W&&W.id===l.id&&!W.cmp&&x===cx){const k=devicePixelRatio||1,g=field(c,W.P,layM(l,V.s*k,V.x*k,V.y*k),cv.width,cv.height);x.setTransform(1,0,0,1,0,0);if(FOPT.see)x.globalAlpha=.55;x.drawImage(g,0,0)}else{x.translate(l.x,l.y);x.rotate(l.rot);if(l.flip)x.scale(-1,1);x.drawImage(c,-l.w/2,-l.h/2,l.w,l.h)}x.restore()}
function draw(){const[w,H,k]=size(cv);cx.setTransform(k,0,0,k,0,0);cx.fillStyle='#f4eef8';cx.fillRect(0,0,w,H);
  const st=V.s>1.1?10:50,a0=Math.floor(-V.x/V.s/st)*st,b0=Math.floor(-V.y/V.s/st)*st;cx.lineWidth=1;cx.font='10px Roboto,sans-serif';
  for(let m=a0;m<(w-V.x)/V.s;m+=st){const X=Math.round(m*V.s+V.x)+.5;cx.strokeStyle=m%50?'#7a4a9014':'#7a4a902e';cx.beginPath();cx.moveTo(X,0);cx.lineTo(X,H);cx.stroke()}
  for(let m=b0;m<(H-V.y)/V.s;m+=st){const Y=Math.round(m*V.s+V.y)+.5;cx.strokeStyle=m%50?'#7a4a9014':'#7a4a902e';cx.beginPath();cx.moveTo(0,Y);cx.lineTo(w,Y);cx.stroke()}
  cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
  cx.save();cx.translate(V.x,V.y);cx.scale(V.s,V.s);for(const l of L())if(!l.hide)drawLayer(cx,l);cx.restore();
  cx.fillStyle='#e6dbee';cx.fillRect(0,0,w,18);cx.fillRect(0,0,24,H);cx.fillStyle='#5b3a6e';cx.textAlign='center';const ns=V.s>2.6?10:V.s>.7?50:100;
  for(let m=Math.ceil((24-V.x)/V.s/ns)*ns;m<(w-V.x)/V.s;m+=ns)cx.fillText(m,m*V.s+V.x,13);cx.textAlign='right';for(let m=Math.ceil((28-V.y)/V.s/ns)*ns;m<(H-V.y)/V.s;m+=ns)cx.fillText(m,m*V.s+V.y>0?21:0,m*V.s+V.y+4);cx.textAlign='left';
  const l=S();if(!l||l.hide)return;
  if(W){drawFit(l);return}
  const hs=handles(l),c=hs.slice(0,4);cx.strokeStyle='#d6336c';cx.lineWidth=2;cx.setLineDash(l.lock?[2,5]:[]);cx.beginPath();c.forEach((p,i)=>i?cx.lineTo(...p):cx.moveTo(...p));cx.closePath();cx.stroke();cx.setLineDash([]);
  if(!l.lock){cx.beginPath();cx.moveTo(...hs[4]);cx.lineTo(...hs[8]);cx.stroke();hs.forEach((p,i)=>dot(cx,p,i<4?8:i===8?9:6,i===8))}
  const t=`${l.w.toFixed(1)} × ${l.h.toFixed(1)} мм`;cx.font='500 13px Roboto,sans-serif';const tw=cx.measureText(t).width+16,yy=clamp(Math.max(...c.map(p=>p[1]))+14,22,H-30),xx=clamp(l.x*V.s+V.x-tw/2,26,w-tw-4);cx.fillStyle='#0a2b27';cx.beginPath();cx.roundRect(xx,yy,tw,24,7);cx.fill();cx.fillStyle='#fff';cx.fillText(t,xx+8,yy+17)}
const dot=(x,p,r,f)=>{x.beginPath();x.arc(p[0],p[1],r,0,7);x.fillStyle=f?'#ff6b3d':'#fff';x.fill();x.lineWidth=2;x.strokeStyle='#0e4a43';x.stroke()};
const loc=(l,x,y)=>{const c=Math.cos(l.rot),s=Math.sin(l.rot);return[(l.x+x*c-y*s)*V.s+V.x,(l.y+x*s+y*c)*V.s+V.y]};
const scr=(l,p)=>loc(l,(p[0]-.5)*l.w*(l.flip?-1:1),(p[1]-.5)*l.h);
const un=(l,X,Y)=>{const x=(X-V.x)/V.s-l.x,y=(Y-V.y)/V.s-l.y,c=Math.cos(l.rot),s=Math.sin(l.rot);return[x*c+y*s,-x*s+y*c]};
function handles(l){const a=l.w/2,b=l.h/2,o=30/V.s;return[[-a,-b],[a,-b],[a,b],[-a,b],[0,-b],[a,0],[0,b],[-a,0],[0,-b-o]].map(p=>loc(l,...p))}
function hit(X,Y){for(let i=L().length-1;i>=0;i--){const l=L()[i];if(l.hide)continue;const[x,y]=un(l,X,Y);if(Math.abs(x)>l.w/2||Math.abs(y)>l.h/2)continue;const c=A.get(l.img);if(!c)continue;const u=((l.flip?-x:x)/l.w+.5)*c.width,v=(y/l.h+.5)*c.height,r=Math.max(1,Math.round(5/V.s/l.w*c.width));
  const d=c.getContext('2d').getImageData(clamp(u-r,0,c.width-1)|0,clamp(v-r,0,c.height-1)|0,r*2,r*2).data;for(let k=3;k<d.length;k+=4)if(d[k]>40)return l}return null}

/* жести: один палець — дія, два — масштаб */
function gestures(el,o){const ps=new Map();let two=null,act=null;const at=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(_){}ps.set(e.pointerId,at(e));if(ps.size===1)act=o.start(at(e))||{};else if(ps.size===2){if(act&&act.cancel)act.cancel();act=null;const[a,b]=[...ps.values()];two={d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2],v:{...o.view()}}}});
  el.addEventListener('pointermove',e=>{if(!ps.has(e.pointerId))return;ps.set(e.pointerId,at(e));if(two&&ps.size>=2){const[a,b]=[...ps.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],v=o.view(),s=clamp(two.v.s*d/Math.max(20,two.d),o.min,o.max),k=s/two.v.s;v.s=s;v.x=m[0]-(two.m[0]-two.v.x)*k;v.y=m[1]-(two.m[1]-two.v.y)*k;o.draw()}else if(act&&act.move)act.move(at(e))});
  const up=e=>{if(!ps.delete(e.pointerId))return;if(two){if(!ps.size)two=null}else if(act){const a=act;act=null;if(e.type==='pointercancel'?a.cancel:a.end)(e.type==='pointercancel'?a.cancel:a.end)()}};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();const p=at(e),v=o.view(),s=clamp(v.s*Math.exp(-e.deltaY/500),o.min,o.max),k=s/v.s;v.x=p[0]-(p[0]-v.x)*k;v.y=p[1]-(p[1]-v.y)*k;v.s=s;o.draw()},{passive:false})}
const panning=(v,p,dr,tap)=>{const o={x:v.x,y:v.y};let mv=false;return{move(q){if(!mv&&Math.hypot(q[0]-p[0],q[1]-p[1])<7)return;mv=true;v.x=o.x+q[0]-p[0];v.y=o.y+q[1]-p[1];dr()},end(){if(!mv&&tap)tap()}}};
gestures(cv,{min:.4,max:60,view:()=>V,draw:redraw,start(p){
  const l=S();
  if(W)return warpStart(p);
  const edit=(t,fn)=>{const before=snap(),o={...t};let ch=false;return{move(q){if(!ch&&Math.hypot(q[0]-p[0],q[1]-p[1])<4)return;ch=true;fn(q,o,t);redraw()},end(){if(ch){const z=hist[G];z.u.push(before);z.r=[];done()}},cancel(){Object.assign(t,o);redraw()}}};
  if(l&&!l.hide&&!l.lock){const i=near(handles(l),p,26);
    if(i===8)return edit(l,(q,o,t)=>{const X=o.x*V.s+V.x,Y=o.y*V.s+V.y;let r=o.rot+Math.atan2(q[1]-Y,q[0]-X)-Math.atan2(p[1]-Y,p[0]-X);const n=Math.round(r/(Math.PI/2))*(Math.PI/2);if(Math.abs(r-n)<.05)r=n;t.rot=r});
    if(i>=0){const a=[[-1,-1],[1,-1],[1,1],[-1,1],[0,-1],[1,0],[0,1],[-1,0]][i],g=un(l,...p);return edit(l,(q,o,t)=>{const b=un(o,...q),dx=(b[0]-g[0])*a[0],dy=(b[1]-g[1])*a[1];let w=o.w,H=o.h;if(i<4){const k=Math.max(.03,1+(dx*o.w+dy*o.h)/(o.w*o.w+o.h*o.h));w*=k;H*=k}else if(a[0])w=Math.max(2,o.w+dx);else H=Math.max(2,o.h+dy);
      const lx=a[0]*(w-o.w)/2,ly=a[1]*(H-o.h)/2,c=Math.cos(o.rot),s=Math.sin(o.rot);t.w=w;t.h=H;t.x=o.x+lx*c-ly*s;t.y=o.y+lx*s+ly*c})}}
  const m=hit(...p),pick=()=>{sel=m?m.id:null;ui()};
  if(!m||m.lock)return panning(V,p,redraw,pick);
  const e=edit(m,(q,o,t)=>{if(sel!==m.id){sel=m.id;ui()}t.x=o.x+(q[0]-p[0])/V.s;t.y=o.y+(q[1]-p[1])/V.s}),en=e.end;e.end=()=>{en();pick()};return e}});
const near=(a,p,r)=>{let b=-1,m=r;a.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<m){m=d;b=i}});return b};
new ResizeObserver(()=>{if(db)redraw()}).observe(cv);

const qb=t=>[(1-t)*(1-2*t),4*t*(1-t),t*(2*t-1)];
/* ---------- підгонка по фігурі ----------
   Усі режими змінюють одне поле P (щільна сітка вершин), тож їх можна перемикати й поєднувати. */
const FN=48,FV=FN+1,MODES=[['grid','Сітка'],['line','Контур'],['brush','Пензель'],['auto','Авто'],['sl','Повзунки']];
const rest=()=>{const p=new Float32Array(FV*FV*2);for(let j=0,k=0;j<FV;j++)for(let i=0;i<FV;i++){p[k++]=i/FN;p[k++]=j/FN}return p};
const FOPT={k:7,sym:false,see:false,soft:14,cnt:18,br:22,bm:'push',pow:50,ease:15,hug:80};
function samp(P,u,v){const x=clamp(u,0,1)*FN,y=clamp(v,0,1)*FN,i=Math.min(FN-1,x|0),j=Math.min(FN-1,y|0),a=x-i,b=y-j,q=(j*FV+i)*2,r=q+FV*2,f=o=>(P[q+o]*(1-a)+P[q+2+o]*a)*(1-b)+(P[r+o]*(1-a)+P[r+2+o]*a)*b;return[f(0),f(1)]}
let glc=null,gl=null,glu=null,glTex=null,glFor=null;
function glInit(){if(glc)return gl;glc=mk(4,4);gl=glc.getContext('webgl2',{antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return null;
  glc.addEventListener('webglcontextlost',e=>{e.preventDefault();glc=gl=glFor=null;redraw()});
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 p;attribute vec2 t;uniform vec3 a,b;varying vec2 v;void main(){v=t;vec3 q=vec3(p,1.);gl_Position=vec4(dot(a,q),dot(b,q),0.,1.);}'));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 v;uniform sampler2D s;void main(){gl_FragColor=texture2D(s,v);}'));gl.linkProgram(p);gl.useProgram(p);
  const ix=new Uint16Array(FN*FN*6);let k=0;for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){const a=j*FV+i;ix.set([a,a+1,a+FV,a+1,a+FV+1,a+FV],k);k+=6}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
  const at=(n,b)=>{const l=gl.getAttribLocation(p,n);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0)},pb=gl.createBuffer(),tb=gl.createBuffer();at('t',tb);gl.bufferData(gl.ARRAY_BUFFER,rest(),gl.STATIC_DRAW);at('p',pb);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);glu={a:gl.getUniformLocation(p,'a'),b:gl.getUniformLocation(p,'b'),pb,n:ix.length};return gl}
// M: [xx,xy,x0, yx,yy,y0] — з координат речі (0..1) у пікселі полотна w×h
function field(c,P,M,w,H){w=Math.round(w);H=Math.round(H);
  if(glInit()){if(glc.width!==w||glc.height!==H){glc.width=w;glc.height=H}
    if(glFor!==c){if(glTex)gl.deleteTexture(glTex);glTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,glTex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);glFor=c}
    gl.viewport(0,0,w,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,glu.pb);gl.bufferData(gl.ARRAY_BUFFER,P,gl.DYNAMIC_DRAW);
    gl.uniform3f(glu.a,M[0]*2/w,M[1]*2/w,M[2]*2/w-1);gl.uniform3f(glu.b,-M[3]*2/H,-M[4]*2/H,1-M[5]*2/H);gl.drawElements(gl.TRIANGLES,glu.n,gl.UNSIGNED_SHORT,0);return glc}
  const o=mk(w,H),x=o.getContext('2d'),n=12;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const g=(a,b)=>{const p=samp(P,a/n,b/n);return[M[0]*p[0]+M[1]*p[1]+M[2],M[3]*p[0]+M[4]*p[1]+M[5]]},t=(a,b)=>[a/n*c.width,b/n*c.height];tri2(x,c,g(i,j),g(i+1,j),g(i,j+1),t(i,j),t(i+1,j),t(i,j+1));tri2(x,c,g(i+1,j),g(i+1,j+1),g(i,j+1),t(i+1,j),t(i+1,j+1),t(i,j+1))}return o}
function tri2(x,c,a,b,d,ua,ub,ud){const mx=(a[0]+b[0]+d[0])/3,my=(a[1]+b[1]+d[1])/3,ex=q=>{const dx=q[0]-mx,dy=q[1]-my,l=Math.hypot(dx,dy)||1;return[q[0]+dx/l*.7,q[1]+dy/l*.7]},D2=(ub[0]-ua[0])*(ud[1]-ua[1])-(ud[0]-ua[0])*(ub[1]-ua[1]);x.save();x.beginPath();x.moveTo(...ex(a));x.lineTo(...ex(b));x.lineTo(...ex(d));x.closePath();x.clip();
  const A1=((b[0]-a[0])*(ud[1]-ua[1])-(d[0]-a[0])*(ub[1]-ua[1]))/D2,B1=((b[1]-a[1])*(ud[1]-ua[1])-(d[1]-a[1])*(ub[1]-ua[1]))/D2,C1=((d[0]-a[0])*(ub[0]-ua[0])-(b[0]-a[0])*(ud[0]-ua[0]))/D2,E1=((d[1]-a[1])*(ub[0]-ua[0])-(b[1]-a[1])*(ud[0]-ua[0]))/D2;x.transform(A1,B1,C1,E1,a[0]-A1*ua[0]-C1*ua[1],a[1]-B1*ua[0]-E1*ua[1]);x.drawImage(c,0,0);x.restore()}
// матриця «річ → сцена», помножена на масштаб s і зсув
function layM(l,s,ox,oy){const c=Math.cos(l.rot),n=Math.sin(l.rot),f=l.flip?-1:1,a=c*l.w*f*s,b=-n*l.h*s,d=n*l.w*f*s,e=c*l.h*s;return[a,b,l.x*s+ox-(a+b)/2,d,e,l.y*s+oy-(d+e)/2]}
const nrm=(l,X,Y)=>{const q=un(l,X,Y);return[q[0]*(l.flip?-1:1)/l.w+.5,q[1]/l.h+.5]};

/* контур речі: обхід межі по зменшеній масці */
function outline(c){const k=Math.min(1,260/Math.max(c.width,c.height)),w=Math.round(c.width*k)+2,H=Math.round(c.height*k)+2,t=mk(w,H),x=t.getContext('2d');x.drawImage(c,1,1,w-2,H-2);const{lab,res}=comps(t),mx=Math.max(0,...res.map(r=>r.n)),D8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],out=[];
  for(const r of res){if(r.n<mx*.08||r.n<12)continue;let s=-1;for(let i=0;i<lab.length;i++)if(lab[i]===r.id){s=i;break}const sx=s%w,sy=(s/w)|0,at=(a,b)=>a>=0&&b>=0&&a<w&&b<H&&lab[b*w+a]===r.id,q=[];let X=sx,Y=sy,d=6;
    for(let g=0;g<6000;g++){q.push([(X-.5)/(w-2),(Y-.5)/(H-2)]);let m=0;for(;m<8;m++){const e=(d+m)%8;if(at(X+D8[e][0],Y+D8[e][1])){X+=D8[e][0];Y+=D8[e][1];d=(e+5)%8;break}}if(m===8||(X===sx&&Y===sy&&g>2))break}
    if(q.length>8)out.push(q)}return out}
function spread(){const l=S(),len=q=>{let s=0;const a=[0];for(let i=1;i<=q.length;i++){const p=q[i-1],r=q[i%q.length];s+=Math.hypot((r[0]-p[0])*l.w,(r[1]-p[1])*l.h);a.push(s)}return a},ls=W.out.map(len),tot=ls.reduce((s,a)=>s+a[a.length-1],0);W.gap=tot/FOPT.cnt;W.c=[];
  W.out.forEach((q,z)=>{const a=ls[z],T=a[a.length-1],n=Math.max(4,Math.round(FOPT.cnt*T/tot));for(let i=0,k=0;i<n;i++){const t=T*i/n;while(a[k+1]<t)k++;W.c.push({u:q[k][0],v:q[k][1],lock:false})}})}

function startWarp(m){const l=S();if(!l)return;W={id:l.id,P:rest(),pins:[],u:[],mode:m||'grid',c:[],out:outline(A.get(l.img)),was:{...V}};spread();W.base=W.P.slice();W.sl={t:0,m:0,b:0,at:0,ab:0};
  $('#toast').textContent='';ui();const r=cv.getBoundingClientRect(),s=clamp(Math.min((r.width-60)/(l.w*1.25),(r.height-70)/(l.h*1.25)),.4,14);V.s=s;V.x=r.width/2+8-l.x*s;V.y=r.height/2+6-l.y*s;if(W.mode==='auto')autoFit();redraw()}
const push=()=>{W.u.push(W.P.slice());if(W.u.length>60)W.u.shift();$('#wun').disabled=false};
async function endWarp(ok){if(!W)return;const w=W,l=S(),ch=w.u.length>0;W=null;$('#warp').replaceChildren();if(ok&&ch)toast('Зберігаю…');views[G]=V=w.was;if(ok&&l&&ch){const c=A.get(l.img);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<w.P.length;i+=2){x0=Math.min(x0,w.P[i]);x1=Math.max(x1,w.P[i]);y0=Math.min(y0,w.P[i+1]);y1=Math.max(y1,w.P[i+1])}
    const k=Math.min(1,2600/Math.max((x1-x0)*c.width,(y1-y0)*c.height)),sx=c.width*k,sy=c.height*k,ox=2-x0*sx,oy=2-y0*sy,g=field(c,w.P,[sx,0,ox,0,sy,oy],(x1-x0)*sx+4,(y1-y0)*sy+4),o=mk(g.width,g.height);o.getContext('2d').drawImage(g,0,0);const b=bbox(o);
    if(b){const id=await addAsset(crop(o,b));let orig=null;const src=l.o&&await asset(l.o);
      if(src){const s=mk(c.width,c.height);s.getContext('2d').drawImage(src,-(l.ox|0),-(l.oy|0));const t=field(s,w.P,[sx,0,ox,0,sy,oy],(x1-x0)*sx+4,(y1-y0)*sy+4),q=mk(t.width,t.height);q.getContext('2d').drawImage(t,0,0);orig=await addAsset(q)}
      mark();Object.assign(l,place(l,{x:(b.x-ox)/k,y:(b.y-oy)/k,w:b.w/k,h:b.h/k},c.width,c.height),{img:id,o:orig,ox:b.x,oy:b.y})}persist()}ui()}

const leave=()=>!W?undefined:W.u.length?ask('Закрити без збереження підгонки?','Закрити',()=>endWarp(false)):endWarp(false);
const pinW=(u,v,l)=>{let k=1;for(const p of W.pins)k*=1-ss(Math.abs(u-p.u)/p.r)*ss(Math.abs(v-p.v)/p.r);for(const p of W.c)if(p.lock){const d=Math.hypot((u-p.u)*l.w,(v-p.v)*l.h)/(W.gap*1.3);if(d<1)k*=1-(1-d*d)**2}return k};
// перетягування з вагами; sym — дзеркально відносно середини речі
function puller(wt){const l=S(),P0=W.P.slice(),n=FV*FV,a=new Float32Array(n),b=new Float32Array(n);for(let j=0,k=0;j<FV;j++)for(let i=0;i<FV;i++,k++){const u=i/FN,v=j/FN,p=pinW(u,v,l);a[k]=wt(u,v)*p;if(FOPT.sym)b[k]=wt(1-u,v)*p}
  let first=true;return{move(dx,dy){if(first){push();first=false}for(let k=0;k<n;k++){W.P[k*2]=P0[k*2]+dx*(a[k]-b[k]);W.P[k*2+1]=P0[k*2+1]+dy*Math.max(a[k],b[k])}redraw()},cancel(){if(!first){W.u.pop();W.P=P0;redraw()}},moved:()=>!first}}
const ss=t=>{t=clamp(1-t,0,1);return t*t*(3-2*t)},bump=d=>d<1?(1-d*d)**2:0;
const pinAt=(u,v)=>W.pins.findIndex(p=>Math.abs(p.u-u)<1e-6&&Math.abs(p.v-v)<1e-6);
function gridPts(){const k=FOPT.k,o=[];for(let j=0;j<k;j++)for(let i=0;i<k;i++)o.push([i/(k-1),j/(k-1)]);return o}
function warpStart(p){const l=S(),n0=nrm(l,...p),drag=(pl,tap)=>({move(q){if(!pl.moved()&&Math.hypot(q[0]-p[0],q[1]-p[1])<4)return;const n=nrm(l,...q);pl.move(n[0]-n0[0],n[1]-n0[1])},end(){if(!pl.moved()&&tap)tap()},cancel:pl.cancel});
  if(W.mode==='grid'){const g=gridPts(),i=near(g.map(q=>scr(l,samp(W.P,...q))),p,30);if(i<0)return panning(V,p,redraw);const[u,v]=g[i],k=FOPT.k-1,pin=pinAt(u,v);
    if(pin>=0)return panning(V,p,redraw,()=>{W.pins.splice(pin,1);redraw()});
    return drag(puller((a,b)=>ss(Math.abs(a-u)*k)*ss(Math.abs(b-v)*k)),()=>{W.pins.push({u,v,r:1/k});redraw()})}
  if(W.mode==='line'){const i=near(W.c.map(q=>scr(l,samp(W.P,q.u,q.v))),p,28);
    if(i>=0){const c=W.c[i],R=W.gap*(.6+FOPT.soft/10);return c.lock?panning(V,p,redraw,()=>{c.lock=false;redraw()}):drag(puller((a,b)=>bump(Math.hypot((a-c.u)*l.w,(b-c.v)*l.h)/R)),()=>{c.lock=true;redraw()})}
    return panning(V,p,redraw,()=>{let b=null,m=26;for(const q of W.out)for(const r of q){const s=scr(l,samp(W.P,...r)),d=Math.hypot(s[0]-p[0],s[1]-p[1]);if(d<m){m=d;b=r}}if(b){W.c.push({u:b[0],v:b[1],lock:false});redraw()}})}
  if(W.mode==='brush'){let prev=p,on=false,P0=null,tm=0;const dab=(q,dx,dy)=>{const c=nrm(l,...q),R=FOPT.br,st=FOPT.pow/100,one=(cx0,mx)=>{for(let i=0;i<W.P.length;i+=2){const ex=(W.P[i]-cx0)*l.w,ey=(W.P[i+1]-c[1])*l.h,d=Math.hypot(ex,ey)/R;if(d>=1)continue;const w=bump(d)*pinW((i/2%FV)/FN,((i/2/FV)|0)/FN,l);
        if(FOPT.bm==='push'){W.P[i]+=dx*mx*w*(.4+st*.6);W.P[i+1]+=dy*w*(.4+st*.6)}else{const s=(FOPT.bm==='in'?-1:1)*w*st*.05;W.P[i]+=ex*s/l.w;W.P[i+1]+=ey*s*.35/l.h}}};one(c[0],1);if(FOPT.sym&&Math.abs(c[0]-.5)*l.w>R*.25)one(1-c[0],-1)};
    const begin=()=>{if(!on){on=true;P0=W.P.slice();push()}};W.cur=p;redraw();
    if(FOPT.bm!=='push')tm=setInterval(()=>{if(!W)return clearInterval(tm);begin();dab(prev,0,0);redraw()},33);
    return{move(q){begin();if(FOPT.bm==='push'){const a=nrm(l,...prev),b=nrm(l,...q);dab(prev,b[0]-a[0],b[1]-a[1])}prev=q;W.cur=q;redraw()},end(){clearInterval(tm);if(W)W.cur=null;redraw()},cancel(){clearInterval(tm);if(on){W.u.pop();W.P=P0}W.cur=null;redraw()}}}
  return panning(V,p,redraw)}

/* автопосадка: у кожному рядку край речі тягнеться до краю тіла + запас */
function autoFit(){const l=S(),d=doll();if(!d){toast('На сцені немає ляльки');return}
  const pts=[];for(let i=0;i<W.base.length;i+=2)pts.push([W.base[i],W.base[i+1]]);const M1=layM(l,1,0,0),sc=pts.map(p=>[M1[0]*p[0]+M1[1]*p[1]+M1[2],M1[3]*p[0]+M1[4]*p[1]+M1[5]]),k=Math.min(4,900/Math.max(l.w,l.h)),pad=20,x0=Math.min(...sc.map(p=>p[0]))-pad,y0=Math.min(...sc.map(p=>p[1]))-2,w=Math.ceil((Math.max(...sc.map(p=>p[0]))+pad-x0)*k),H=Math.ceil((Math.max(...sc.map(p=>p[1]))+2-y0)*k);
  if(!W.seg){const rows=c=>{const a=c.getImageData(0,0,w,H).data,o=[];for(let y=0;y<H;y+=Math.max(1,Math.round(k))){const s=[];let st=-1;for(let x=0;x<=w;x++){const f=x<w&&a[(y*w+x)*4+3]>90;if(f&&st<0)st=x;if(!f&&st>=0){const q=s[s.length-1];if(q&&st-q[1]<k*.8)q[1]=x;else s.push([st,x]);st=-1}}o.push({y,s:s.filter(q=>q[1]-q[0]>k*1.5)})}return o};
    const a=mk(w,H),ax=a.getContext('2d');ax.drawImage(field(A.get(l.img),W.base,layM(l,k,-x0*k,-y0*k),w,H),0,0);const b=mk(w,H),bx=b.getContext('2d');bx.scale(k,k);bx.translate(-x0,-y0);const keep=W;W=null;drawLayer(bx,d);W=keep;const g=rows(ax),e=rows(bx);W.seg=g.map((r,i)=>({y:r.y,g:r.s,d:e[i].s}))}
  const ease=FOPT.ease/10*D().H/180,lim=14*D().H/180,sm=[];W.seg.forEach((r,ri)=>{for(const g of r.g){const nb=(e,z)=>[-2,-1,1,2].every(o=>{const t=W.seg[ri+o];return t&&t.g.some(a=>Math.abs(a[z]-e)<k*1.6*Math.abs(o)+1)}),okL=nb(g[0],0),okR=nb(g[1],1);const ov=r.d.filter(q=>{const o=Math.min(q[1],g[1])-Math.max(q[0],g[0]);return o>.45*(q[1]-q[0])||o>.7*(g[1]-g[0])});if(!ov.length)continue;const flare=ov.length===2&&(g[1]-g[0]-(Math.max(...ov.map(q=>q[1]))-Math.min(...ov.map(q=>q[0]))))/k>7*D().H/180;if(flare){sm.push([g[0]/k,r.y/k,0],[g[1]/k,r.y/k,0]);continue}const L0=Math.min(...ov.map(q=>q[0]))/k-ease,R0=Math.max(...ov.map(q=>q[1]))/k+ease;if(okL)sm.push([g[0]/k,r.y/k,clamp(L0-g[0]/k,-lim,lim)]);if(okR)sm.push([g[1]/k,r.y/k,clamp(R0-g[1]/k,-lim,lim)])}});
  if(!sm.length){toast('Річ лежить поза лялькою. Спершу покладіть її на ляльку');return}
  const c=Math.cos(l.rot),n=Math.sin(l.rot),f=l.flip?-1:1,q=FOPT.hug/100,s2=30;for(let i=0;i<sc.length;i++){const X=sc[i][0]-x0,Y=sc[i][1]-y0;let a=0,b=0;for(const s of sm){const e=(s[0]-X)**2+(s[1]-Y)**2+s2,t=1/(e*e);a+=t*s[2];b+=t}const dx=a/b*q;W.P[i*2]=W.base[i*2]+dx*c*f/l.w;W.P[i*2+1]=W.base[i*2+1]-dx*n/l.h}redraw()}
function sliders(){const s=W.sl;for(let i=0;i<W.P.length;i+=2){const u=(i/2%FV)/FN,v=((i/2/FV)|0)/FN,b=qb(v),k=1+(s.t*b[0]+s.m*b[1]+s.b*b[2])/100,a=1-(2*u-1)**2;W.P[i]=.5+(W.base[i]-.5)*k;W.P[i+1]=W.base[i+1]+(s.at*a*(1-v)**3-s.ab*a*v**3)/250}redraw()}

function drawFit(l){const q=(p,r,f,lk)=>{dot(cx,p,r,f);if(lk){cx.fillStyle='#0e4a43';cx.beginPath();cx.arc(p[0],p[1],r*.55,0,7);cx.fill()}};
  if(W.cmp)return;
  if(W.mode==='grid'){const g=gridPts().map(p=>scr(l,samp(W.P,...p))),k=FOPT.k;for(const[st,lw]of[['#0e4a43aa',3],['#ffd34e',1.3]]){cx.strokeStyle=st;cx.lineWidth=lw;cx.beginPath();for(let j=0;j<k;j++)for(let i=0;i<k;i++){const a=g[j*k+i];if(i<k-1){cx.moveTo(...a);cx.lineTo(...g[j*k+i+1])}if(j<k-1){cx.moveTo(...a);cx.lineTo(...g[(j+1)*k+i])}}cx.stroke()}const r=k>11?4:6;gridPts().forEach((p,i)=>pinAt(...p)>=0?q(g[i],r+2,false,true):q(g[i],r))}
  if(W.mode==='line'){cx.strokeStyle='#ffd34e';cx.lineWidth=1.6;for(const o of W.out){cx.beginPath();o.forEach((p,i)=>{const s=scr(l,samp(W.P,...p));i?cx.lineTo(...s):cx.moveTo(...s)});cx.closePath();cx.stroke()}W.c.forEach(c=>q(scr(l,samp(W.P,c.u,c.v)),c.lock?8:7,false,c.lock))}
  if(W.mode==='brush'){const r=FOPT.br*V.s,p=W.cur||W.demo;if(p){cx.beginPath();cx.arc(p[0],p[1],r,0,7);cx.lineWidth=3;cx.strokeStyle='#0e4a43';cx.stroke();cx.lineWidth=1.5;cx.strokeStyle='#ffd34e';cx.stroke()}}
  if(FOPT.sym&&W.mode!=='auto'&&W.mode!=='sl'){cx.setLineDash([3,6]);cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(...scr(l,[.5,-.06]));cx.lineTo(...scr(l,[.5,1.06]));cx.stroke();cx.setLineDash([])}}

function fitUI(){const box=$('#warp');if(!W){box.replaceChildren();return}const l=S(),row=(...k)=>{const r=h('div',{},...k);r.className='l';return r},tog=(t,on,f)=>{const b=h('button',{onclick:()=>{f();fitUI();redraw()},'aria-pressed':String(!!on)},t);b.className='tg'+(on?' on':'');return b};
  const rng=(t,o,k,a,b,fn,start)=>{const e=h('input',{type:'range',min:a,max:b,'aria-label':t});e.value=o[k];let first=true;e.oninput=()=>{if(start&&first){push();first=false}o[k]=+e.value;out.textContent=o[k];fn&&fn()};e.onchange=()=>{first=true;W&&(W.demo=null);redraw()};const out=h('span',{style:'width:30px;text-align:right'},String(o[k]));return row(h('span',{style:'width:112px'},t),e,out)};
  const sym=tog('Симетрично',FOPT.sym,()=>FOPT.sym=!FOPT.sym),m=W.mode;let body;
  const rsz=()=>{const r=cv.getBoundingClientRect();W.demo=[r.width/2,r.height/2];redraw()};
  if(m==='grid')body=[hint('Тягніть точку. Дотик закріплює її (ще дотик — відпускає). Два пальці — масштаб.'),row(btn('−',()=>{FOPT.k=Math.max(2,FOPT.k-1);fitUI();redraw()}),h('b',{style:'min-width:56px;text-align:center'},FOPT.k+' × '+FOPT.k),btn('+',()=>{FOPT.k=Math.min(17,FOPT.k+1);fitUI();redraw()}),sym)];
  if(m==='line')body=[hint('Тягніть край. Дотик до точки закріплює її, дотик до лінії додає нову.'),rng('М’якість',FOPT,'soft',2,34),rng('Точок',FOPT,'cnt',8,40,()=>{spread();redraw()}),row(sym)];
  if(m==='brush')body=[row(...[['push','Зсунути'],['in','Звузити'],['out','Розширити']].map(([k,t])=>tog(t,FOPT.bm===k,()=>FOPT.bm=k)),sym),rng('Розмір, мм',FOPT,'br',5,60,rsz),rng('Сила',FOPT,'pow',10,100)];
  if(m==='auto')body=[hint('Річ має вже лежати на ляльці. Результат можна доправити іншим режимом.'),rng('Облягання, %',FOPT,'hug',0,100,autoFit,true),rng('Запас, 0,1 мм',FOPT,'ease',0,80,autoFit,true)];
  if(m==='sl')body=[['Ширина верху','t'],['Ширина талії','m'],['Ширина низу','b'],['Дуга верху','at'],['Дуга низу','ab']].map(([t,k])=>rng(t,W.sl,k,k[0]==='a'?-60:-40,k[0]==='a'?60:40,sliders,true));
  const md=h('div',{},MODES.map(([k,t])=>{const b=h('button',{onclick:()=>{if(W.mode===k)return;W.mode=k;W.base=W.P.slice();W.seg=null;W.sl={t:0,m:0,b:0,at:0,ab:0};if(k==='auto'){push();autoFit()}fitUI();redraw()}},t);b.className=k===m?'on':'';return b}));md.className='md';
  const cmp=h('button',{},'Було');cmp.className='tg';cmp.onpointerdown=()=>{W.cmp=true;redraw()};cmp.onpointerup=cmp.onpointercancel=cmp.onpointerleave=()=>{if(W&&W.cmp){W.cmp=false;redraw()}};
  const un1=h('button',{id:'wun','aria-label':'Скасувати дію',disabled:!W.u.length,onclick:()=>{const p=W.u.pop();if(p){W.P=p;W.base=p.slice();W.seg=null;W.sl={t:0,m:0,b:0,at:0,ab:0};fitUI();redraw()}}},ic('undo'));un1.className='tg';
  box.replaceChildren(md,...body,row(un1,cmp,tog('Просвіт',FOPT.see,()=>FOPT.see=!FOPT.see),btn('Закрити',leave),btn('Готово',()=>endWarp(true),1)))}

/* ---------- дії з шарами ---------- */
const act={
 dup(){const l=S();mark();const n={...l,id:uid(),x:l.x+8,y:l.y+8,item:null,lock:false,sec:l.sec==='doll'?'':l.sec};L().push(n);sel=n.id;done()},
 flip(){const l=S();mark();l.flip=!l.flip;l.rot=-l.rot;done()},
 del(){const l=S();mark();D().layers=L().filter(x=>x!==l);sel=null;done();toast('Прибрано зі сцени','Повернути',()=>step('u','r'))},
 z(d){const a=L(),i=a.findIndex(l=>l.id===sel),j=i+d;if(j<0||j>=a.length)return;mark();[a[i],a[j]]=[a[j],a[i]];done()},
 merge(){const l=S(),o=L().filter(x=>x!==l&&x.sec!=='doll'&&!x.hide);if(!o.length)return toast('На сцені немає іншої речі для об’єднання');const c=sheet('Об’єднати з…',[hint('Дві речі стануть однією. Зручно для пари взуття.'),o.map(x=>{const b=h('button',{style:'width:100%;text-align:left',onclick:()=>{c();join(l,x).catch(fail)}},thumb(x.img),h('span',{},x.name||secName(x.sec)));b.className='row';return b})])},
 lock(){const l=S();mark();l.lock=!l.lock;done()},
 async split(){const l=S(),c=A.get(l.img),{lab,res}=comps(c),mx=Math.max(0,...res.map(r=>r.n)),big=res.filter(r=>r.n>mx*.01&&r.n>60).slice(0,24);if(big.length<2)return toast('Тут одна суцільна річ. Розріжте її лінією або приберіть фон');
   const W0=c.width,H0=c.height,src=c.getContext('2d').getImageData(0,0,W0,H0),out=[];
   for(const r of big){const b={x:Math.max(0,r.x0-1),y:Math.max(0,r.y0-1)};b.w=Math.min(W0,r.x1+2)-b.x;b.h=Math.min(H0,r.y1+2)-b.y;const o=mk(b.w,b.h),ox=o.getContext('2d'),im=ox.createImageData(b.w,b.h);
     for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const i=(y+b.y)*W0+x+b.x,g=lab[i];if(g===r.id||(!g&&src.data[i*4+3]&&touch(lab,i,W0,H0,r.id))){const k=(y*b.w+x)*4;for(let q=0;q<4;q++)im.data[k+q]=src.data[i*4+q]}}
     ox.putImageData(im,0,0);out.push({...l,...place(l,b,W0,H0),id:uid(),img:await addAsset(o),o:l.o||l.img,ox:(l.o?l.ox|0:0)+b.x,oy:(l.o?l.oy|0:0)+b.y,item:null,name:''})}
   mark();const i=L().indexOf(l);L().splice(i,1,...out);sel=out[0].id;done();toast('Розділено на речі: '+out.length)}};
async function join(p,q){const two=L().filter(x=>x===p||x===q);let a=1e9,b=1e9,c=-1e9,d=-1e9,k=1;for(const l of two){const u=Math.abs(Math.cos(l.rot)),s=Math.abs(Math.sin(l.rot)),w=(l.w*u+l.h*s)/2,H=(l.w*s+l.h*u)/2;a=Math.min(a,l.x-w);c=Math.max(c,l.x+w);b=Math.min(b,l.y-H);d=Math.max(d,l.y+H);k=Math.max(k,A.get(l.img).width/l.w)}
  k=Math.min(k,2048/Math.max(c-a,d-b));const o=mk((c-a)*k,(d-b)*k),x=o.getContext('2d');x.imageSmoothingQuality='high';x.scale(k,k);x.translate(-a,-b);for(const l of two)drawLayer(x,l);const img=await addAsset(o);mark();const n={id:uid(),img,x:(a+c)/2,y:(b+d)/2,w:c-a,h:d-b,rot:0,flip:false,sec:p.sec||q.sec||'',item:null,name:p.name||q.name||''};L().splice(L().indexOf(two[1]),1,n);L().splice(L().indexOf(two[0]),1);sel=n.id;done()}
const touch=(lab,i,w,H,id)=>{const x=i%w;return(x&&lab[i-1]===id)||(x<w-1&&lab[i+1]===id)||lab[i-w]===id||lab[i+w]===id};
async function wear(it,quiet,keep){const c=await asset(it.img);if(!c)return;const d=D(),on=L().find(l=>l.item===it.id);if(!quiet)mark();
  if(on&&!quiet){if(it.sec==='doll')return;d.layers=L().filter(l=>l!==on);if(sel===on.id)sel=null;return done()}
  if(it.sec==='doll'){const old=doll(),b=base(),n={id:uid(),img:it.img,o:it.o,ox:it.ox,oy:it.oy,x:b.x,y:b.y,w:it.w*d.H,h:it.h*d.H,rot:0,flip:false,lock:true,sec:'doll',item:it.id,name:it.name};if(old)L().splice(L().indexOf(old),1,n);else L().unshift(n);keepOwn(it.id);return done()}
  // «Кілька»: стару річ не знімаємо, а нову такого ж розділу кладемо поруч із лялькою
  const aside=MULTI&&!keep&&it.sec!=='acc'&&it.sec!=='part'&&L().some(l=>l.item&&l.sec===it.sec);
  if(it.sec!=='acc'&&it.sec!=='part'&&!keep&&!MULTI)d.layers=L().filter(l=>!(l.item&&l.sec===it.sec));
  const b=base(),n={id:uid(),img:it.img,o:it.o,ox:it.ox,oy:it.oy,x:b.x+it.dx*d.H,y:b.y+it.dy*d.H,w:it.w*d.H,h:it.h*d.H,rot:it.rot||0,flip:!!it.flip,sec:it.sec,item:it.id,name:it.name};
  if(aside){const dl=doll(),half=(dl?dl.w:d.H*.45)/2;let lo=b.x-half,hi=b.x+half;for(const q of L())if(q.aside){lo=Math.min(lo,q.x-q.w/2);hi=Math.max(hi,q.x+q.w/2)}n.x=hi-b.x<=b.x-lo?hi+n.w/2+4:lo-n.w/2-4;n.aside=true}
  let i=L().length;const R=RANK[it.sec];while(i>0&&L()[i-1].item&&RANK[L()[i-1].sec]>R)i--;L().splice(i,0,n);sel=null;if(aside)fitAll();done()}
// масштаб так, щоб було видно все, що лежить на полотні
function fitAll(){fit();const r=cv.getBoundingClientRect(),b=base();let m=0;for(const l of L())m=Math.max(m,Math.abs(l.x-b.x)+l.w/2);const s=Math.min(V.s,(r.width-50)/(2*m+4));V.x=r.width/2+10-b.x*s;V.y=r.height/2+10-b.y*s;V.s=s}
async function wearSet(s){mark();D().layers=L().filter(l=>l.sec==='doll'||!l.item);for(const id of s.items){const it=items.find(x=>x.id===id);if(it)await wear(it,true,true)}done()}
function toItem(l,id,name,sec){const old=items.find(i=>i.id===l.item),b=base(),H=D().H,isD=sec==='doll';return{id,name,g:G,sec,a:old?old.a:undefined,mm:old?old.mm:undefined,d:isD?null:old?old.d:curDoll(),img:l.img,o:l.o||null,ox:l.ox|0,oy:l.oy|0,w:l.w/(isD?l.h:H),h:isD?1:l.h/H,dx:isD?0:l.aside&&old?old.dx:(l.x-b.x)/H,dy:isD?0:l.aside&&old?old.dy:(l.y-b.y)/H,rot:l.rot,flip:l.flip,t:Date.now()}}
function saveSheet(ls,asSet){if(!ls.length)return toast('Спершу додайте на сцену хоча б одну річ');const nm=h('input',{type:'text',value:'Комплект '+(sets.filter(s=>s.g===G).length+1)});
  const rows=ls.map(l=>{const old=items.find(i=>i.id===l.item),n=h('input',{type:'text',value:l.name||old&&old.name||'',placeholder:'Назва, наприклад «Синій светр»'}),s=secSel(l.sec||'top',asSet);const g=h('div',{},n,h('div',{style:'height:6px'}),s);g.className='g';const r=h('div',{},thumb(l.img),g);r.className='row';return{l,old,n,s,r}});
  const save=async(fresh)=>{mark();const ids=[];for(const r of rows){const id=r.old&&!fresh?r.old.id:uid(),it=toItem(r.l,id,r.n.value.trim()||secName(r.s.value),r.s.value);await put('items',id,it);items=items.filter(x=>x.id!==id);items.push(it);Object.assign(r.l,{item:id,sec:it.sec,name:it.name});if(it.sec==='doll'){D().layers=L().filter(x=>x===r.l||x.sec!=='doll');const b=base();Object.assign(r.l,{x:b.x,y:b.y,w:it.w*D().H,h:it.h*D().H,rot:0,lock:true});D().layers=[r.l,...L().filter(x=>x!==r.l)];keepOwn(id);sel=null}ids.push(id)}
    if(asSet){const s={id:uid(),name:nm.value.trim()||'Комплект',g:G,d:curDoll(),items:ids,t:Date.now()};await put('sets',s.id,s);sets.push(s);tab='set'}else tab=rows[0].s.value;c();done();if(asSet)toast('Комплект у гардеробі');else{const r=ofLayer(rows[0].l);toast('Річ у гардеробі','Зберегти на пристрій',()=>itemSheet(r).catch(fail))}};
  const old=!asSet&&rows[0].old;const c=sheet(asSet?'Зберегти комплект':'Зберегти в гардероб',[asSet?lab('Назва комплекту',nm):hint('Збережеться і розмір, і місце на ляльці.'),rows.map(r=>r.r)],old?[btn('Як нову',()=>save(true)),btn('Оновити',()=>save(false),1)]:[btn(asSet?'Зберегти комплект':'Зберегти',()=>save(false),1)])}
function cardMenu(o,isSet){const n=h('input',{type:'text',value:o.name}),s=isSet?null:secSel(o.sec),own=!isSet&&o.sec!=='doll'&&dolls(o.g).length?h('select',{},h('option',{value:'*'},'Для всіх ляльок'),dolls(o.g).map(d=>h('option',{value:d.id},d.name))):null;if(own)own.value=o.d||'*';const c=sheet(isSet?'Комплект':'Річ у гардеробі',[lab('Назва',n),s&&lab('Розділ',s),own&&lab('Чия річ',own),own&&dolls(o.g).length>1&&h('div',{style:'display:flex;margin-top:12px'},btn('Копія для іншої ляльки',()=>{c();copyFor(o)})),s&&h('div',{style:'display:flex;margin-top:12px'},btn('Зберегти на пристрій',()=>{c();return itemSheet(ofItem(o))}))],[btn('Видалити',()=>{c();ask('Видалити «'+o.name+'» назавжди?','Видалити',async()=>{await rm(isSet?'sets':'items',o.id);if(isSet)sets=sets.filter(x=>x!==o);else{items=items.filter(x=>x!==o);if(o.sec==='doll')for(const[st,list]of[['items',items],['sets',sets]])for(const q of list)if(q.d===o.id){q.d=null;await put(st,q.id,q)}for(const g of'fm')for(const l of docs[g].layers)if(l.item===o.id)l.item=null}done()})}),btn('Зберегти',async()=>{o.name=n.value.trim()||o.name;if(s)o.sec=s.value;if(own){o.d=own.value;keepOwn(curDoll())}await put(isSet?'sets':'items',o.id,o);c();done()},1)])}

/* ---------- імпорт фото ---------- */
async function importBlobs(bs){let last;for(const b of bs){let c;try{c=await blobCanvas(b)}catch(e){toast('Цей файл не відкрився як картинка');continue}
    const bb=bbox(c);let k=c;if(bb&&(bb.w<c.width||bb.h<c.height))k=crop(c,bb);const clear=borderInfo(c).clear;const img=await addAsset(k);mark();const H=D().H*.5,p=base(),l={id:uid(),img,h:H,w:H*k.width/k.height,x:p.x,y:p.y,rot:0,flip:false,sec:'',item:null,name:''};const mw=D().H*.6;if(l.w>mw){l.h*=mw/l.w;l.w=mw}L().push(l);sel=l.id;last={clear,k}}
  if(!last)return;done();if(!last.clear)return toast('Фото додано','Вирізати фон',()=>openEd('bg'));
  const{res}=comps(last.k),mx=Math.max(1,...res.map(q=>q.n)),n=res.filter(q=>q.n>mx*.05).length;if(n>1)toast('Окремих речей на фото: '+n,'Розділити',()=>act.split().catch(fail));else toast('Додано. Підженіть розмір на ляльці')}
$('#pick').onchange=e=>{const f=[...e.target.files];e.target.value='';importBlobs(f).catch(fail)};
window.sharedIn=async n=>{try{const a=[];for(let i=0;i<n;i++)a.push(await(await fetch('/shared/'+i+'?'+Date.now())).blob());if(ready)await importBlobs(a);else pend=a}catch(e){fail(e)}};let ready=false,pend=null;

/* ---------- редактор картинки ---------- */
let E=null;const ec=$('#ec'),ex=ec.getContext('2d');
// l.o — незайманий оригінал, l.ox/oy — де в ньому лежить поточна картинка; звідси щітка повертає стерте
async function openEd(m){const l=S();if(!l)return;const c=A.get(l.img);let src=l.o?await asset(l.o):null,ox=l.ox|0,oy=l.oy|0;if(!src){src=c;ox=oy=0}
  const w=mk(src.width,src.height),o=mk(src.width,src.height);w.getContext('2d').drawImage(c,ox,oy);o.getContext('2d').drawImage(src,0,0);E={l,c:w,orig:o,oid:src===c?l.img:l.o,iw:c.width,ih:c.height,ox,oy,m,u:[],v:{s:1,x:0,y:0},tol:26,br:28,doll:l.sec!=='doll',arc:0,pts:[],cut:null};$('#toast').textContent='';$('#ed').classList.add('on');edFit();edUI()}
function closeEd(){E=null;$('#ed').classList.remove('on')}
function edFit(){const r=ec.getBoundingClientRect(),s=Math.min(r.width/E.iw,r.height/E.ih)*.85;E.v.s=s;E.v.x=r.width/2-(E.ox+E.iw/2)*s;E.v.y=r.height/2-(E.oy+E.ih/2)*s;edDraw()}
const edSnap=()=>{const c=mk(E.c.width,E.c.height);c.getContext('2d').drawImage(E.c,0,0);E.u.push(c);if(E.u.length>8)E.u.shift()};
let er=0;const edDraw=()=>{if(!er)er=requestAnimationFrame(()=>{er=0;if(E)edPaint()})};
let chk;function edPaint(){const[w,H,k]=size(ec);if(!chk){const t=mk(24,24),x=t.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,24,24);x.fillStyle='#dfe8e6';x.fillRect(0,0,12,12);x.fillRect(12,12,12,12);chk=ex.createPattern(t,'repeat')}
  ex.setTransform(k,0,0,k,0,0);ex.fillStyle=chk;ex.fillRect(0,0,w,H);ex.save();ex.translate(E.v.x,E.v.y);ex.scale(E.v.s,E.v.s);ex.imageSmoothingEnabled=E.v.s<4;ex.imageSmoothingQuality='high';if(E.doll&&doll()){const l=E.l;ex.save();ex.translate(E.ox+E.iw/2,E.oy+E.ih/2);ex.scale(E.iw/l.w*(l.flip?-1:1),E.ih/l.h);ex.rotate(-l.rot);ex.translate(-l.x,-l.y);drawLayer(ex,doll());ex.restore()}if(E.m==='br'){ex.globalAlpha=.3;ex.drawImage(E.orig,0,0);ex.globalAlpha=1}ex.drawImage(E.c,0,0);if(E.cut)ex.drawImage(E.cut.ov,0,0);
  if(E.m==='cut'&&E.pts.length>1){const q=smooth(E.pts);for(const[c,lw]of[['#fff',4.5],['#d6336c',2.2]]){ex.strokeStyle=c;ex.lineWidth=lw/E.v.s;ex.beginPath();q.forEach((p,i)=>i?ex.lineTo(...p):ex.moveTo(...p));ex.stroke()}}ex.restore();
  if(E.m==='cut')E.pts.forEach(p=>dot(ex,[p[0]*E.v.s+E.v.x,p[1]*E.v.s+E.v.y],7));
  if((E.m==='er'||E.m==='br')&&E.cur){ex.beginPath();ex.arc(E.cur[0],E.cur[1],E.br/2,0,7);ex.lineWidth=2;ex.strokeStyle='#d6336c';ex.stroke()}}
function smooth(p){if(p.length<3)return p;const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let t=0;t<1;t+=.08){const t2=t*t,t3=t2*t,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3);o.push([f(0),f(1)])}}o.push(p[p.length-1]);return o}
// дуга по верхньому (або нижньому) краю: заготовка, яку лишається підтягнути
function arc(top){const w=E.c.width,H=E.c.height,b=bbox(E.c,60),d=E.c.getContext('2d').getImageData(0,0,w,H).data,al=(x,y)=>d[(y*w+x)*4+3]>60,band=Math.max(3,Math.round(b.h*.05)),runs=[];let st=-1;
  for(let x=b.x;x<=b.x+b.w;x++){let f=false;if(x<b.x+b.w)for(let i=0;i<band&&!f;i++)f=al(x,top?b.y+i:b.y+b.h-1-i);if(f&&st<0)st=x;if(!f&&st>=0){if(x-st>b.w*.05)runs.push([st,x-1]);st=-1}}if(!runs.length)return;
  const[a,c]=runs[E.arc++%runs.length],L0=c-a,edge=x=>{x=clamp(x,a,c)|0;for(let i=0;i<H;i++){const y=top?b.y+i:b.y+b.h-1-i;if(y<0||y>=H)break;if(al(x,y))return y}return top?b.y:b.y+b.h},ya=edge(a+L0*.03),yc=edge(c-L0*.03),s=L0*.1*(top?1:-1);
  E.pts=[-.06,.2,.5,.8,1.06].map(t=>[a+L0*t,ya+(yc-ya)*t+s*(1-(2*clamp(t,0,1)-1)**2)+(t<0||t>1?s*.2:0)]);edUI()}
function findCut(){const w=E.c.width,H=E.c.height,t=mk(w,H),x=t.getContext('2d');x.lineWidth=2.4;x.lineJoin='round';x.beginPath();smooth(E.pts).forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();const d=x.getImageData(0,0,w,H).data,bar=new Uint8Array(w*H);for(let i=0;i<bar.length;i++)if(d[i*4+3]>60)bar[i]=1;
  const{lab,res}=comps(E.c,bar),tch=res.filter(r=>r.touch&&r.n>20).sort((a,b)=>b.n-a.n);if(tch.length<2)return toast('Лінія має перетнути річ від краю до краю: перша й остання точки — за її межами');
  E.cut={lab,bar,off:new Set(tch.slice(1).map(r=>r.id)),all:new Set(res.map(r=>r.id))};cutOv();edUI()}
function cutOv(){const w=E.c.width,H=E.c.height,o=mk(w,H),x=o.getContext('2d'),im=x.createImageData(w,H);for(let i=0;i<w*H;i++)if(E.cut.off.has(E.cut.lab[i])){im.data[i*4]=255;im.data[i*4+1]=60;im.data[i*4+2]=40;im.data[i*4+3]=165}x.putImageData(im,0,0);E.cut.ov=o;edDraw()}
function doCut(){edSnap();const w=E.c.width,H=E.c.height,x=E.c.getContext('2d'),im=x.getImageData(0,0,w,H),d=im.data,{lab,off,bar}=E.cut,n=w*H;
  for(let i=0;i<n;i++){if(off.has(lab[i])){d[i*4+3]=0;continue}if(lab[i]||!d[i*4+3])continue;let keep=0,kill=0;const X=i%w;for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const j=i+v*w+u;if(X+u<0||X+u>=w||j<0||j>=n||!lab[j])continue;off.has(lab[j])?kill++:keep++}if(kill&&keep)d[i*4+3]*=clamp(keep/(keep+kill)*1.4-.2,0,1);else if(kill)d[i*4+3]=0}
  x.putImageData(im,0,0);E.pts=[];E.cut=null;edUI()}
function edUI(){document.querySelectorAll('#em button').forEach(b=>b.classList.toggle('on',b.dataset.m===E.m));const c=$('#ectl');const row=(...k)=>{const r=h('div',{},...k);r.className='l';return r};
  const rng=(t,k,a,b)=>row(h('span',{},t),h('input',{type:'range',min:a,max:b,value:E[k],'aria-label':t,oninput:e=>{E[k]=+e.target.value}}));
  if(E.m==='bg')c.replaceChildren(hint('Натисніть «Вирізати авто» або торкайтеся фону частинами. Два пальці — масштаб.'),rng('Чутливість','tol',4,90),row(btn('Вирізати авто',()=>{edSnap();const r=autoBg(E.c,E.tol);if(r!=='done'){E.u.pop();toast(r==='clear'?'По краях фону вже немає. Торкніться решток':'Фон строкатий: торкайтеся його частинами або беріть гумку')}edUI()},1)));
  else if(E.m==='er'||E.m==='br')c.replaceChildren(hint(E.m==='er'?'Гумка: проведіть по тому, що треба прибрати.':'Щітка: проведіть там, де зайве видалилось, і воно повернеться.'),rng('Розмір','br',6,90));
  else if(E.cut)c.replaceChildren(hint('Червоне буде відрізано. Торкніться частини, щоб змінити вибір.'),row(btn('Назад до лінії',()=>{E.cut=null;edUI()}),btn('Відрізати',doCut,1)));
  else c.replaceChildren(hint('Проведіть лінію по передньому краю: усе за нею зникне. Почніть із готової дуги або ставте точки самі.'),row(btn('Дуга: пояс, комір',()=>arc(true)),btn('Дуга: низ, манжет',()=>arc(false))),row(btn('− Точка',()=>{E.pts.pop();edUI()}),btn('Заново',()=>{E.pts=[];edUI()}),btn('Далі',findCut,E.pts.length>1)));
  $('#eun').disabled=!E.u.length;$('#edd').textContent=E.doll?'Сховати ляльку':'Показати ляльку';edDraw()}
gestures(ec,{min:.05,max:30,view:()=>E.v,draw:edDraw,start(p){const v=E.v,im=q=>[(q[0]-v.x)/v.s,(q[1]-v.y)/v.s];
  if(E.m==='bg')return panning(v,p,edDraw,()=>{const q=im(p).map(Math.floor);if(q[0]<0||q[1]<0||q[0]>=E.c.width||q[1]>=E.c.height)return;const d=E.c.getContext('2d').getImageData(q[0],q[1],1,1).data;if(d[3]<10)return;edSnap();floodBg(E.c,[q[1]*E.c.width+q[0]],[d[0],d[1],d[2]],E.tol,false);edUI()});
  if(E.m==='cut'){if(E.cut)return panning(v,p,edDraw,()=>{const q=im(p).map(Math.floor),i=q[1]*E.c.width+q[0],g=q[0]>=0&&q[0]<E.c.width?E.cut.lab[i]:0;if(g){E.cut.off.has(g)?E.cut.off.delete(g):E.cut.off.add(g);cutOv()}});
    const i=near(E.pts.map(q=>[q[0]*v.s+v.x,q[1]*v.s+v.y]),p,24);if(i>=0){const o=E.pts[i];return{move(q){const a=im(p),b=im(q);E.pts[i]=[o[0]+b[0]-a[0],o[1]+b[1]-a[1]];edDraw()},cancel(){E.pts[i]=o;edDraw()}}}return panning(v,p,edDraw,()=>{E.pts.push(im(p));edUI()})}
  // гумка: перший мазок відкладаємо, щоб два пальці не залишали плям
  let prev=p,on=false;const x=E.c.getContext('2d'),seg=(a,b)=>{const A1=im(a),B1=im(b),r=E.br/v.s;x.save();x.lineCap='round';x.lineWidth=r;x.beginPath();if(E.m==='er'){x.globalCompositeOperation='destination-out';x.moveTo(...A1);x.lineTo(B1[0]+.01,B1[1]);x.stroke()}else{const n=Math.max(1,Math.ceil(Math.hypot(B1[0]-A1[0],B1[1]-A1[1])/(r/3)));for(let i=0;i<=n;i++){const X=A1[0]+(B1[0]-A1[0])*i/n,Y=A1[1]+(B1[1]-A1[1])*i/n;x.moveTo(X+r/2,Y);x.arc(X,Y,r/2,0,7)}x.clip();x.clearRect(0,0,E.c.width,E.c.height);x.drawImage(E.orig,0,0)}x.restore()};
  return{move(q){if(!on&&Math.hypot(q[0]-p[0],q[1]-p[1])<5)return;if(!on){edSnap();on=true}seg(prev,q);prev=q;E.cur=q;edDraw()},end(){if(!on){edSnap();seg(p,p)}E.cur=null;edUI()},cancel(){if(on){E.c.getContext('2d').clearRect(0,0,E.c.width,E.c.height);E.c.getContext('2d').drawImage(E.u.pop(),0,0)}E.cur=null;edUI()}}}});
document.querySelectorAll('#em button').forEach(b=>b.onclick=()=>{E.m=b.dataset.m;E.cut=null;E.pts=[];edUI()});
$('#edd').onclick=()=>{E.doll=!E.doll;edUI()};
$('#ecl').onclick=()=>E.u.length?ask('Закрити без збереження змін?','Закрити',closeEd):closeEd();
$('#eun').onclick=()=>{const c=E.u.pop();if(c){E.c=c;E.cut=null;edUI()}};
$('#eok').onclick=async()=>{try{if(E.m==='cut'&&E.pts.length>1&&!E.cut)return toast('Лінію ще не застосовано: натисніть «Далі»');if(E.cut)return toast('Натисніть «Відрізати» або поверніться до лінії');if(!E.u.length)return closeEd();const b=bbox(E.c);if(!b)return toast('Нічого не залишилося. Скасуйте останню дію');const e=E,id=await addAsset(crop(e.c,b));mark();Object.assign(e.l,place(e.l,{x:b.x-e.ox,y:b.y-e.oy,w:b.w,h:b.h},e.iw,e.ih),{img:id,o:e.oid,ox:b.x,oy:b.y});closeEd();done()}catch(x){fail(x)}};

/* ---------- друк ---------- */
const PW=210,PH=297,MG=8;
function pack(list,gap){const pages=[];for(const o of list){const fits=(w,H)=>w<=PW-2*MG&&H<=PH-2*MG;let w=o.w+gap*2,H=o.h+gap*2;if(!fits(w,H)&&fits(H,w)){[w,H]=[H,w];o.turn=true}if(!fits(w,H)){o.big=true;continue}o.pw=w;o.ph=H}
  for(const o of list.filter(o=>!o.big).sort((a,b)=>b.ph-a.ph)){let ok=false;for(const p of pages){for(const s of p.free.sort((a,b)=>a.w*a.h-b.w*b.h)){if(o.pw<=s.w&&o.ph<=s.h){o.px=s.x;o.py=s.y;p.free.splice(p.free.indexOf(s),1);const rw=s.w-o.pw-2,bh=s.h-o.ph-2;if(rw>bh){p.free.push({x:s.x+o.pw+2,y:s.y,w:rw,h:s.h},{x:s.x,y:s.y+o.ph+2,w:o.pw,h:bh})}else{p.free.push({x:s.x+o.pw+2,y:s.y,w:rw,h:o.ph},{x:s.x,y:s.y+o.ph+2,w:s.w,h:bh})}p.o.push(o);ok=true;break}}if(ok)break}
    if(!ok){const p={o:[],free:[{x:MG,y:MG,w:PW-2*MG,h:PH-2*MG}]};pages.push(p);const s=p.free.pop();o.px=s.x;o.py=s.y;p.free.push({x:s.x+o.pw+2,y:s.y,w:s.w-o.pw-2,h:o.ph},{x:s.x,y:s.y+o.ph+2,w:s.w,h:s.h-o.ph-2});p.o.push(o)}}
  return pages}
/* обводка: біле поле на відступі off мм і, за бажанням, лінія по його краю */
const LINE={style:'thin',off:2,color:'#8a8a8a'};
const STYLES=[['none','Без обводки'],['white','Біла'],['thin','Біла з тонкою лінією'],['dash','Біла з пунктиром']];
const COLORS=[['#111111','Чорна'],['#8a8a8a','Сіра'],['#d6336c','Малинова'],['#1c6dd0','Синя']];
const gapOf=o=>o.style==='none'?.3:o.off+.6;
// t — полотно з річчю та порожнім запасом по краях; повертає те саме полотно з обводкою під річчю
function decorate(t,k,o){if(o.style==='none')return t;const w=t.width,H=t.height,m=mk(w,H),x=m.getContext('2d');
  const sil=mk(w,H),z=sil.getContext('2d');z.drawImage(t,0,0);z.globalCompositeOperation='source-in';z.fillStyle='#fff';z.fillRect(0,0,w,H);
  for(let r=o.off*k;r>0;r-=Math.max(1,k*.8)){const n=Math.max(24,Math.min(72,Math.round(r*1.5)));for(let i=0;i<n;i++){const a=i*2*Math.PI/n;x.drawImage(sil,Math.cos(a)*r,Math.sin(a)*r)}}x.drawImage(sil,0,0);
  const out=mk(w,H),y=out.getContext('2d');y.drawImage(m,0,0);
  if(o.style!=='white'){y.strokeStyle=o.color;y.lineWidth=Math.max(1,.3*k);y.lineJoin=y.lineCap='round';if(o.style==='dash')y.setLineDash([2*k,1.3*k]);
    for(const q of trace(m)){y.beginPath();q.forEach((p,i)=>i?y.lineTo(...p):y.moveTo(...p));y.closePath();y.stroke()}}
  y.drawImage(t,0,0);return out}
// зовнішні контури непрозорих плям, трохи згладжені
function trace(c){const f=Math.min(1,1400/Math.max(c.width,c.height)),w=Math.round(c.width*f)+2,H=Math.round(c.height*f)+2,t=mk(w,H),x=t.getContext('2d');x.drawImage(c,1,1,w-2,H-2);
  const{lab,res}=comps(t),first=new Int32Array(res.length+1).fill(-1),D8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],out=[];for(let i=0;i<lab.length;i++)if(lab[i]&&first[lab[i]]<0)first[lab[i]]=i;
  for(const r of res){if(r.n<30)continue;const sx=first[r.id]%w,sy=(first[r.id]/w)|0,at=(a,b)=>lab[b*w+a]===r.id,q=[];let X=sx,Y=sy,d=6,d0=-1;
    for(let g=0;g<w*H;g++){let m=0,e=0;for(;m<8;m++){e=(d+m)%8;if(at(X+D8[e][0],Y+D8[e][1]))break}if(m===8||(X===sx&&Y===sy&&e===d0))break;if(d0<0)d0=e;q.push([X,Y]);X+=D8[e][0];Y+=D8[e][1];d=(e+5)%8}
    const n=q.length;if(n<8)continue;out.push(q.map((_,i)=>{let a=0,b=0;for(let j=-3;j<=3;j++){const p=q[(i+j+n)%n];a+=p[0];b+=p[1]}return[(a/7-.5)*c.width/(w-2),(b/7-.5)*c.height/(H-2)]}))}
  return out}
function lineOpts(fn){const sel_=h('select',{'aria-label':'Обводка',onchange:e=>{LINE.style=e.target.value;sync();fn()}},STYLES.map(([k,t])=>h('option',{value:k},t)));sel_.value=LINE.style;
  const col=h('select',{'aria-label':'Колір лінії',onchange:e=>{LINE.color=e.target.value;sync();fn()}},COLORS.map(([k,t])=>h('option',{value:k},t)));col.value=LINE.color;
  const val=h('span',{style:'width:56px;text-align:right'}),rg=h('input',{type:'range',min:.5,max:5,step:.5,value:LINE.off,'aria-label':'Відступ',oninput:e=>{LINE.off=+e.target.value;sync()},onchange:()=>fn()});rg.value=LINE.off;
  const off=h('div',{},h('span',{},'Відступ'),rg,val);off.className='row';const cw=h('div',{},lab('Колір лінії',col));
  const sync=()=>{val.textContent=LINE.off+' мм';off.hidden=LINE.style==='none';cw.hidden=LINE.style==='none'||LINE.style==='white';if(db)put('kv','line',{...LINE}).catch(fail)};sync();
  return[lab('Обводка',sel_),off,cw]}
// річ на прозорому тлі з полем pad мм; o: {c, iw, ih (мм), rot, flip, w, h (мм після повороту)}
function renderItem(o,k,pad){const t=mk((o.w+pad*2)*k,(o.h+pad*2)*k),y=t.getContext('2d');y.imageSmoothingQuality='high';y.translate(t.width/2,t.height/2);if(o.turn)y.rotate(Math.PI/2);y.scale(k,k);y.rotate(o.rot);if(o.flip)y.scale(-1,1);y.drawImage(o.c,-o.iw/2,-o.ih/2,o.iw,o.ih);return t}
const bounds=o=>{const c=Math.abs(Math.cos(o.rot)),s=Math.abs(Math.sin(o.rot));o.w=o.iw*c+o.ih*s;o.h=o.iw*s+o.ih*c;return o};
function drawPage(p,dpi,opt){const k=dpi/25.4,c=mk(PW*k,PH*k),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';
  for(const o of p.o){const t=mk(o.pw*k,o.ph*k),y=t.getContext('2d');y.imageSmoothingQuality='high';y.translate(t.width/2,t.height/2);if(o.turn)y.rotate(Math.PI/2);y.scale(k,k);y.rotate(o.rot);if(o.flip)y.scale(-1,1);y.drawImage(o.c,-o.iw/2,-o.ih/2,o.iw,o.ih);
    x.drawImage(decorate(t,k,opt),o.px*k,o.py*k)}return c}
// записує щільність у PNG, щоб картинка пам'ятала свій розмір у міліметрах
async function withDpi(blob,dpi){const a=new Uint8Array(await blob.arrayBuffer()),ch=new Uint8Array(21),v=new DataView(ch.buffer),ppm=Math.round(dpi/.0254);v.setUint32(0,9);ch.set([112,72,89,115],4);v.setUint32(8,ppm);v.setUint32(12,ppm);ch[16]=1;
  let crc=~0;for(let i=4;i<17;i++){crc^=ch[i];for(let j=0;j<8;j++)crc=(crc>>>1)^(0xEDB88320&-(crc&1))}v.setUint32(17,~crc>>>0);return new Blob([a.slice(0,33),ch,a.slice(33)],{type:'image/png'})}
async function pdf(pages,opt){const enc=new TextEncoder(),parts=[],off=[];let n=0;const add=b=>{if(typeof b==='string')b=enc.encode(b);parts.push(b);n+=b.length},obj=(i,s)=>{off[i]=n;add(i+' 0 obj\n'+s+'\nendobj\n')},pt=v=>(v*72/25.4).toFixed(3);add('%PDF-1.4\n');
  obj(1,'<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>');obj(2,`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
  for(let i=0;i<pages.length;i++){const c=pages[i].render?pages[i].render():drawPage(pages[i],300,opt),j=new Uint8Array(await(await toBlob(c,'image/jpeg',.94)).arrayBuffer()),a=3+i*3,s=`q ${pt(PW)} 0 0 ${pt(PH)} 0 0 cm /I Do Q`;obj(a,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pt(PW)} ${pt(PH)}]/Resources<</XObject<</I ${a+1} 0 R>>>>/Contents ${a+2} 0 R>>`);
    off[a+1]=n;add(`${a+1} 0 obj\n<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`);add(j);add('\nendstream\nendobj\n');obj(a+2,`<</Length ${s.length}>>\nstream\n${s}\nendstream`);c.width=1}
  const x0=n,cnt=3+pages.length*3;add(`xref\n0 ${cnt}\n0000000000 65535 f \n`);for(let i=1;i<cnt;i++)add(String(off[i]).padStart(10,'0')+' 00000 n \n');add(`trailer\n<</Size ${cnt}/Root 1 0 R>>\nstartxref\n${x0}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
async function printSheet(){let src='scene',run=0;const skip=new Set(),pv=h('div'),info=hint(''),list=h('div');pv.className='pg';let pages=[];
  const pool=()=>src==='scene'?L().filter(l=>!l.hide).map(l=>({k:l.id,img:l.img,iw:l.w,ih:l.h,rot:l.rot,flip:l.flip,name:l.name||secName(l.sec)})):items.filter(i=>i.g===G&&(i.sec==='doll'?!curDoll()||i.id===curDoll():mine(i))).map(i=>({k:i.id,img:i.img,iw:i.w*D().H,ih:i.h*D().H,rot:i.rot||0,flip:i.flip,name:i.name}));
  const go=async()=>{const me=++run,ob=[];for(const o of pool())if(!skip.has(o.k)){o.c=await asset(o.img);if(o.c)ob.push(bounds(o))}if(me!==run)return;pages=pack(ob,gapOf(LINE));const big=ob.filter(o=>o.big);pv.replaceChildren(...pages.slice(0,12).map(p=>drawPage(p,50,LINE)));info.textContent=`Аркушів A4: ${pages.length}. Лялька ${D().H} мм.`+(big.length?` Не вміщається на аркуш: ${big.map(o=>o.name).join(', ')}. Зменшіть зріст ляльки.`:'')};
  const fill=()=>list.replaceChildren(...pool().map(o=>{const r=h('label',{},h('input',{type:'checkbox',checked:!skip.has(o.k),onchange:e=>{e.target.checked?skip.delete(o.k):skip.add(o.k);go().catch(fail)}}),thumb(o.img),h('span',{},o.name));r.className='row';return r}));
  const ss_=h('select',{onchange:e=>{src=e.target.value;fill();go().catch(fail)}},h('option',{value:'scene'},'Те, що на сцені'),h('option',{value:'all'},'Увесь гардероб цієї ляльки'));
  const out=fn=>async b=>{if(!pages.length)return toast('Немає чого друкувати');b.disabled=true;try{await fn()}finally{b.disabled=false}};
  const file=m=>out(async()=>send(await pdf(pages,LINE),'lialka.pdf',m));
  const png=out(async()=>{const n=pages.length;for(let i=0;i<n;i++){const c=drawPage(pages[i],300,LINE);await send(await withDpi(await toBlob(c),300),`lialka-${i+1}.png`,'save');c.width=1}if(n>1)toast('Збережено картинок: '+n)});
  sheet('Друк у справжньому розмірі',[pv,info,lab('Що друкувати',ss_),lineOpts(()=>go().catch(fail)),hint('У вікні друку виберіть масштаб 100 %, без «За розміром сторінки».'),list],[btn('Поділитися',file('share')),btn('PDF',file('save')),btn('PNG',png),btn('Друк',file('print'),1)]);fill();await go()}

/* ---------- збереження однієї речі ---------- */
// r: {img, iw, ih (мм), rot, flip, name}
async function itemSheet(r){const c=await asset(r.img);if(!c)return;const o=bounds({...r,c}),pv=h('canvas'),info=hint('');let fmt='png',white=false;
  const make=dpi=>{const k=Math.min(dpi/25.4,4000/(Math.max(o.w,o.h)+12)),t=decorate(renderItem(o,k,gapOf(LINE)),k,LINE);if(!white)return{c:t,k};const w=mk(t.width,t.height),x=w.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w.width,w.height);x.drawImage(t,0,0);return{c:w,k}};
  const draw=()=>{const t=make(100).c;pv.width=t.width;pv.height=t.height;const x=pv.getContext('2d');x.drawImage(t,0,0);info.textContent=`Розмір речі: ${o.w.toFixed(0)} × ${o.h.toFixed(0)} мм.`+(fmt==='pdf'?' Аркуш A4, друкуйте в масштабі 100 %.':'')};
  const fs=h('select',{'aria-label':'Формат',onchange:e=>{fmt=e.target.value;bgw.hidden=fmt==='pdf';draw()}},h('option',{value:'png'},'PNG (картинка)'),h('option',{value:'pdf'},'PDF (для друку)'));
  const bs=h('select',{'aria-label':'Тло',onchange:e=>{white=e.target.value==='w';draw()}},h('option',{value:'t'},'Без фону'),h('option',{value:'w'},'Біле'));const bgw=h('div',{},lab('Тло',bs));
  pv.className='prev';
  const save=m=>async b=>{b.disabled=true;try{const nm=(r.name||'rich').replace(/[\\/:*?"<>|.]+/g,' ').trim()||'rich';
    if(fmt==='pdf'){const p=bounds({...r,c}),pages=pack([p],gapOf(LINE));if(!pages.length)return toast('Річ не вміщається на аркуш A4. Зменшіть зріст ляльки');await send(await pdf(pages,LINE),nm+'.pdf',m)}
    else{const t=make(300);await send(await withDpi(await toBlob(t.c),Math.round(t.k*25.4)),nm+'.png',m)}}finally{b.disabled=false}};
  sheet('Зберегти на пристрій',[pv,info,lab('Формат',fs),bgw,lineOpts(draw)],[btn('Поділитися',save('share')),btn('Зберегти',save('save'),1)]);draw()}
const ofLayer=l=>({img:l.img,iw:l.w,ih:l.h,rot:l.rot,flip:l.flip,name:l.name||secName(l.sec)});
let ofItem=i=>{const H=docs[i.g].H;return{img:i.img,iw:i.w*H,ih:i.h*H,rot:i.rot||0,flip:i.flip,name:i.name}};

/* ---------- файли ---------- */
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=()=>no(r.error);r.readAsDataURL(b)});
async function send(blob,name,mode){const d=new Date(),st=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'-'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')+String(d.getSeconds()).padStart(2,'0');name=name.replace('.','-'+st+'.');
  if(!N){const a=h('a',{href:URL.createObjectURL(blob),download:name});a.click();return}
  if(!N.begin(name,blob.type))throw new Error('немає місця для файлу');const z=786432;for(let i=0;i<blob.size;i+=z)if(!N.chunk(await b64(blob.slice(i,i+z))))throw new Error('файл не записався');N.finish(mode)}
window.saved=(ok,m)=>toast(m);
async function lookPng(only){const ls=only?[only]:L().filter(l=>!l.hide);if(!ls.length)throw new Error('сцена порожня');let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const l of ls){const q=Math.abs(Math.cos(l.rot)),s=Math.abs(Math.sin(l.rot)),w=(l.w*q+l.h*s)/2,H=(l.w*s+l.h*q)/2;a=Math.min(a,l.x-w);c=Math.max(c,l.x+w);b=Math.min(b,l.y-H);d=Math.max(d,l.y+H)}
  const m=only?0:5,k=Math.min(300/25.4,4000/(Math.max(c-a,d-b)+2*m)),o=mk((c-a+2*m)*k,(d-b+2*m)*k),x=o.getContext('2d');if(!only){x.fillStyle='#fff';x.fillRect(0,0,o.width,o.height)}x.imageSmoothingQuality='high';x.scale(k,k);x.translate(m-a,m-b);for(const l of ls)drawLayer(x,l);return toBlob(o)}
async function backup(mode){const out=['LIALKA1\n'],ks=await keys('assets'),used=new Set([...items,...docs.f.layers,...docs.m.layers].flatMap(i=>[i.img,i.o]).concat(pageAssets(),mockAssets()));out.push(JSON.stringify({t:'mocks',v:MOCKS})+'\n');out.push(JSON.stringify({t:'mybg',v:MYBG})+'\n');out.push(JSON.stringify({t:'pages',v:PAGES})+'\n');out.push(JSON.stringify({t:'state',docs,G})+'\n');items.forEach(v=>out.push(JSON.stringify({t:'items',v})+'\n'));sets.forEach(v=>out.push(JSON.stringify({t:'sets',v})+'\n'));
  for(const k of ks)if(used.has(k)){const r=await get('assets',k);out.push(new Blob([JSON.stringify({t:'asset',k,w:r.w,h:r.h,b:await b64(r.blob)})+'\n']))}await send(new Blob(out,{type:'application/octet-stream'}),'garderob.lialka',mode)}
$('#pickb').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(await f.slice(0,7).text()!=='LIALKA1')return toast('Це не резервна копія гардероба');
  ask('Додати речі з копії до гардероба?','Додати',async()=>{let buf='',st=null,ni=0;const rd=f.stream().pipeThrough(new TextDecoderStream()).getReader();const eat=async s=>{if(!s||s==='LIALKA1')return;const o=JSON.parse(s);if(o.t==='asset')await put('assets',o.k,{blob:await(await fetch('data:image/png;base64,'+o.b)).blob(),w:o.w,h:o.h});else if(o.t==='state')st=o;else if(o.t==='mocks'){const have=new Set(MOCKS.map(m=>m.id));MOCKS.push(...o.v.filter(m=>!have.has(m.id)));await put('kv','mocks',MOCKS)}else if(o.t==='mybg'){MYBG=[...new Set([...MYBG,...o.v])];await put('kv','mybg',MYBG)}else if(o.t==='pages'){const have=new Set(PAGES.map(p=>p.id));PAGES.push(...o.v.filter(p=>!have.has(p.id)));await put('kv','pages',PAGES)}else{await put(o.t,o.v.id,o.v);ni++}};
    for(;;){const{done:dn,value}=await rd.read();if(value)buf+=value;let i;while((i=buf.indexOf('\n'))>=0){await eat(buf.slice(0,i));buf=buf.slice(i+1)}if(dn){await eat(buf);break}}
    items=await all('items');sets=await all('sets');if(st)for(const g of'fm'){hist[g]={u:[JSON.stringify(docs[g])],r:[]};docs[g]=st.docs[g]}sel=null;await need();done();toast('Відновлено речей і комплектів: '+ni)})}catch(x){fail(x)}};

/* ---------- промпти ---------- */
const PR={
 ref:()=>'Image 1 is a paper doll. Image 2 is a clothing reference. Create paper doll clothes for this exact doll based on the outfit in image 2.\nShow every garment as a SEPARATE item: top, bottoms, each shoe. Items must not touch or overlap.\nFront view, flat, symmetrical, empty garments only: no body, no doll, no mannequin, no hanger. Match the doll\'s pose, arm angle, proportions and illustration style, so each garment fits over the doll at the same scale.\nSoft digital illustration, clean crisp edges, no drop shadows, no text labels.\nBackground: perfectly flat solid pure green #00FF00, no gradient.',
 txt:d=>'The attached image is a paper doll. Create paper doll clothes for this exact doll: '+(d||'a cozy knitted sweater, denim trousers and white sneakers')+'.\nShow every garment as a SEPARATE item. Items must not touch or overlap.\nFront view, flat, symmetrical, empty garments only: no body, no doll, no mannequin, no hanger. Match the doll\'s pose, arm angle, proportions and illustration style, so each garment fits over the doll at the same scale.\nSoft digital illustration, clean crisp edges, no drop shadows, no text labels.\nBackground: perfectly flat solid pure green #00FF00, no gradient.',
 doll:d=>'Full-body paper doll character for a printable dress-up craft: '+(d||'a cheerful storybook child with short wavy hair')+'.\nWearing a plain white t-shirt and plain white knee-length shorts, barefoot. Front view, standing straight, legs slightly apart, arms held slightly away from the body, palms open, friendly smile.\nSoft digital storybook illustration, clean crisp edges, whole figure visible from head to toes, centered, no drop shadow, no text.\nBackground: perfectly flat solid pure green #00FF00, no gradient.'};
function aiSheet(){let k='ref';const d=h('input',{type:'text',placeholder:'Опис, можна англійською',oninput:()=>up()}),dl=h('div',{},lab('Що створити',d)),pre=h('pre'),up=()=>{dl.hidden=k==='ref';pre.textContent=PR[k](d.value.trim())};
  const s=h('select',{onchange:e=>{k=e.target.value;up()}},h('option',{value:'ref'},'Одяг за фото-референсом'),h('option',{value:'txt'},'Одяг за описом'),h('option',{value:'doll'},'Нова лялька'));up();
  sheet('Промпт для генерації',[hint('Самі картинки створює ваш ШІ (Gemini, ChatGPT чи інший). Тут — готовий промпт і лялька для нього.'),lab('Завдання',s),dl,pre,hint('Готову картинку відкрийте кнопкою «Фото» або «Поділитися → Ляльковий гардероб». Щоб прибрати зелений фон, натисніть «Вирізати фон». Для зеленого одягу замініть #00FF00 на #FF00FF.')],
   [btn('Надіслати ляльку',async()=>{const l=doll();if(!l)return toast('На сцені немає ляльки');await send(await lookPng({...l,x:0,y:0}),'doll.png','share')}),btn('Копіювати промпт',async()=>{if(N)N.copy(pre.textContent);else await navigator.clipboard.writeText(pre.textContent);toast('Промпт скопійовано')},1)])}

/* ---------- панелі ---------- */
function layersSheet(){const box=h('div'),fill=()=>box.replaceChildren(...(L().length?[...L()].reverse().map(l=>{const nm=h('button',{style:'flex:1;text-align:left;min-width:0;min-height:44px',onclick:()=>{sel=l.id;c();ui()}},l.name||secName(l.sec)),q=(i,t,f)=>{const b=h('button',{'aria-label':t,onclick:()=>{f();done();fill()}},ic(i));b.className='ib';return b},mv=d=>()=>{const a=L(),i=a.indexOf(l),j=i+d;if(j>=0&&j<a.length){mark();[a[i],a[j]]=[a[j],a[i]]}};
  const r=h('div',{},thumb(l.img),nm,q('up','Вище',mv(1)),q('down','Нижче',mv(-1)),q(l.hide?'off':'eye','Видимість',()=>{mark();l.hide=!l.hide}),q(l.lock?'lock':'unlock','Замок',()=>{mark();l.lock=!l.lock}));r.className='row';return r}):[hint('Сцена порожня.')]));const c=sheet('Шари',box);fill()}
function heightSheet(){const i=h('input',{type:'number',value:D().H,min:60,max:270,inputMode:'numeric'});const c=sheet('Зріст ляльки',[lab('Міліметри, від 60 до 270',i),hint('Увесь одяг зміниться разом із лялькою.')],[btn('Застосувати',()=>{const v=clamp(Math.round(+i.value)||180,60,270),k=v/D().H,b=base();mark();D().H=v;for(const l of L()){l.w*=k;l.h*=k;l.x=b.x+(l.x-b.x)*k;l.y=b.y+(l.y-b.y)*k}c();fit();done()},1)])}
function menuSheet(){const mi=(i,t,s,f)=>{const b=h('button',{onclick:()=>{c();Promise.resolve(f()).catch(fail)}},ic(i),h('span',{},t,s&&h('small',{},s)));b.className='mi';return b};
  const c=sheet('Меню',[mi('share','Поділитися картинкою образу','PNG на білому тлі',async()=>send(await lookPng(),'obraz.png','share')),mi('save','Зберегти картинку в галерею','',async()=>send(await lookPng(),'obraz.png','save')),mi('new','Роздягти ляльку','Гардероб залишиться',()=>{mark();D().layers=L().filter(l=>l.sec==='doll');sel=null;done()}),
   mi('save','Резервна копія','Усі ляльки, речі й комплекти в один файл',()=>backup('save')),mi('load','Відновити з копії','',()=>$('#pickb').click())])}
function ui(){const l=S();document.querySelectorAll('#gen button').forEach(b=>b.classList.toggle('on',b.dataset.g===G));$('#undo').disabled=!hist[G].u.length||!!W;$('#redo').disabled=!hist[G].r.length||!!W;$('#hgt').textContent='Зріст '+D().H+' мм';const who=items.find(i=>i.id===curDoll()),wb=$('#who');wb.textContent=who?'Гардероб: '+who.name:'';wb.hidden=!who||!!W;const mb=$('#multi');mb.textContent='Кілька: '+(MULTI?'так':'ні');mb.classList.toggle('on',MULTI);mb.setAttribute('aria-pressed',String(MULTI));
  $('#warp').style.display=W?'flex':'none';fitUI();$('#ward').hidden=!!W;$('#tools').hidden=!!W;for(const i of['gen','undo','redo','print','menu'])$('#'+i).style.visibility=W?'hidden':'';$('#hgt').hidden=$('#lay').hidden=$('#multi').hidden=!!W;
  const T=(i,t,f,c)=>{const b=h('button',{onclick:()=>Promise.resolve(f()).catch(fail)},ic(i),t);if(c)b.className=c;return b};
  const key=l?'s'+l.id+!!l.lock:'n';const tb=$('#tools'),keep=tb.dataset.k===key?tb.scrollLeft:0;tb.dataset.k=key;
  tb.replaceChildren(...(l?[T('hang','У гардероб',()=>saveSheet([l]),'main'),!l.lock&&T('warp','Підгонка',()=>startWarp(),'main'),T('save','Зберегти',()=>itemSheet(ofLayer(l))),T('cut','Вирізати',()=>openEd('bg')),T('split','Розділити',act.split),T('copy','Об’єднати',act.merge),!l.lock&&T('flip','Дзеркало',act.flip),T('copy','Копія',act.dup),T('up','Вище',()=>act.z(1)),T('down','Нижче',()=>act.z(-1)),T(l.lock?'lock':'unlock',l.lock?'Відімкнути':'Замкнути',act.lock),T('del','Прибрати',act.del,'warn')].filter(Boolean):
   [T('photo','Фото',()=>$('#pick').click(),'main'),T('ai','Промпт ШІ',aiSheet),T('set','Комплект',()=>saveSheet(L().filter(x=>x.sec!=='doll'&&!x.hide),true)),T('print','Друк',printSheet),T('new','Роздягти',()=>{mark();D().layers=L().filter(x=>x.sec==='doll');done()})]));tb.scrollLeft=keep;
  $('#tabs').replaceChildren(...SEC.map(([k,n])=>{const c=k==='set'?sets.filter(s=>s.g===G&&mine(s)).length:items.filter(i=>i.g===G&&i.sec===k&&(k==='doll'||mine(i))).length,b=h('button',{onclick:()=>{tab=k;ui();$('#shelf').scrollLeft=0}},n+(c?' '+c:''));b.className=k===tab?'on':'';return b}));
  const a=(tab==='set'?sets:items.filter(i=>i.sec===tab)).filter(i=>i.g===G&&(tab==='doll'||mine(i))).sort((p,q)=>q.t-p.t),sh=$('#shelf'),sl=sh.scrollLeft;
  sh.replaceChildren(...(a.length?a.map(o=>{const is=tab==='set',first=is?items.find(i=>i.id===o.items[0]):o,b=h('button',{onclick:()=>{if(b.lp){b.lp=false;return}(is?wearSet(o):wear(o)).catch(fail)},oncontextmenu:e=>{e.preventDefault();b.lp=true;setTimeout(()=>b.lp=false,600);cardMenu(o,is)}},first?thumb(first.img):null,h('span',{},o.name));b.className='card'+(!is&&L().some(l=>l.item===o.id)?' on':'');return b}):[(()=>{const p=h('div',{},tab==='set'?'Одягніть ляльку й натисніть «Комплект» угорі.':tab==='doll'?'Тут ще немає ляльок. Натисніть «Фото», а потім «У гардероб» і розділ «Ляльки».':'Тут ще порожньо. Додайте фото, підженіть на ляльці й натисніть «У гардероб».');p.className='empty';return p})()]));sh.scrollLeft=sl;redraw()}
document.querySelectorAll('#gen button').forEach(b=>b.onclick=async()=>{G=b.dataset.g;sel=null;await need();V=views[G];if(!V)fit();done()});
for(const[i,n]of[['undo','undo'],['redo','redo'],['print','print'],['menu','menu'],['ecl','x'],['eun','undo'],['eok','ok']])$('#'+i).append(ic(n));
$('#undo').onclick=()=>step('u','r').catch(fail);$('#redo').onclick=()=>step('r','u').catch(fail);$('#print').onclick=()=>printSheet().catch(fail);$('#menu').onclick=menuSheet;$('#lay').onclick=layersSheet;$('#who').onclick=()=>{tab='doll';ui();$('#shelf').scrollLeft=0;toast('Торкніться іншої ляльки, щоб перейти до її гардероба')};$('#multi').onclick=()=>{MULTI=!MULTI;put('kv','multi',MULTI).catch(fail);ui();toast(MULTI?'Нова річ не знімає попередню, а лягає поруч':'Нова річ замінює попередню')};$('#hgt').onclick=heightSheet;

/* ---------- прибирання стартового набору з попередніх версій ---------- */
// Видаляються лише намальовані програмою ляльки й речі під їхніми початковими назвами
const STD=new Set(['Лялька-дівчинка','Лялька-хлопчик','Светр у смужку','Футболка із зіркою','Спідниця','Штани','Шорти','Сукня в горошок','Пальто','Куртка','Кросівки','Бантик','Кепка','Проба: широкі штани','Проба: широкий світшот']);
async function dropStarter(){const gone=new Set(items.filter(i=>/^(std|try)-/.test(i.id)&&STD.has(i.name)).map(i=>i.id));if(!gone.size)return;
  for(const id of gone)await rm('items',id);items=items.filter(i=>!gone.has(i.id));
  for(const g of'fm')docs[g].layers=docs[g].layers.filter(l=>!gone.has(l.item));
  for(const s of sets.slice()){const left=s.items.filter(id=>!gone.has(id));if(left.length===s.items.length)continue;s.items=left;if(left.length)await put('sets',s.id,s);else{await rm('sets',s.id);sets.splice(sets.indexOf(s),1)}}}

(async()=>{if(document.readyState==='loading')await new Promise(ok=>document.addEventListener('DOMContentLoaded',ok,{once:true}));await openDB();try{navigator.storage&&navigator.storage.persist&&await navigator.storage.persist()}catch(_){}
  items=await all('items');sets=await all('sets');Object.assign(LINE,await get('kv','line'));MULTI=!!await get('kv','multi');PAGES=await get('kv','pages')||[];MOCKS=await get('kv','mocks')||[];MYBG=await get('kv','mybg')||[...new Set(MOCKS.map(m=>m.bgImg).filter(Boolean))];const st=await get('kv','state');if(st){for(const g of'fm')docs[g]=st.docs[g];G=st.G}
  await dropStarter();await assignOwners();
  await flush();const used=new Set([...items,...docs.f.layers,...docs.m.layers].flatMap(i=>[i.img,i.o]).concat(pageAssets(),mockAssets()));for(const k of await keys('assets'))if(!used.has(k))await rm('assets',k);
  await need();ui();fit();redraw();ready=true;if(pend){const p=pend;pend=null;await importBlobs(p)}})().catch(fail);
