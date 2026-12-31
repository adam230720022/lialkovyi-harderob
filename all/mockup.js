'use strict';
/* ---------- макет книжки: картинка для покупців, щоб не виготовляти наперед ---------- */
let M=null,msel=null,MV={s:1,x:0,y:0},mraf=0,mpage=0;
const saveMocks=()=>put('kv','mocks',MOCKS).catch(fail);
const BGS={white:['#ffffff'],black:['#000000'],pink:['#ffd9ec','#d9c2ff'],sky:['#bfe6ff','#fff3c4'],mint:['#d6f7e4','#cfe8ff'],peach:['#ffe3cf','#ffd0d8']};
const BGN=[['white','Білий'],['black','Чорний'],['pink','Рожевий'],['sky','Небесний'],['mint','М’ятний'],['peach','Персиковий'],['img','Своя картинка']];
const ASP={square:1,portrait:.707,landscape:1.414,circle:1,star:1.05,heart:1.12,blot:1.15,pencil:.52};
const figured=m=>['star','heart','blot','pencil','own'].includes(m.shape);
// контури у квадраті 0…1
function unit(points){const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),a=Math.min(...xs),b=Math.min(...ys),w=Math.max(...xs)-a,h_=Math.max(...ys)-b;return points.map(([x,y])=>[(x-a)/w,(y-b)/h_])}
const FIG={star:unit(Array.from({length:10},(_,i)=>{const r=i%2?.56:1,a=-Math.PI/2+i*Math.PI/5;return[r*Math.cos(a),r*Math.sin(a)]})),
  heart:unit(Array.from({length:90},(_,i)=>{const t=i/90*2*Math.PI;return[16*Math.sin(t)**3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]})),
  blot:unit(Array.from({length:120},(_,i)=>{const a=i/120*2*Math.PI,r=1+.13*Math.sin(5*a)+.07*Math.sin(9*a+1)+.05*Math.sin(2*a+2);return[r*Math.cos(a),r*Math.sin(a)]})),
  pencil:[[.5,1],[.04,.8],[.04,.05],[.1,0],[.9,0],[.96,.05],[.96,.8]]};
const newMock=()=>({id:uid(),name:'Макет '+(MOCKS.length+1),format:1,bg:'sky',bgImg:null,two:true,shape:'square',bind:'metal',color:'#e8559a',lam:true,slot:'auto',frame:false,pages:[{img:null,title:''},{img:null,title:''}],els:[]});
const mockW=1000,mockH=m=>Math.round(1000*m.format);
// де лежать сторінки на картинці
function geom(m){const n=m.two?2:1,H=mockH(m),gap=n===2?34:0,a=m.shape==='auto'||m.shape==='own'?m.asp||1:ASP[m.shape];let pw=Math.min((mockW*(n===2?.93:.78)-gap)/n,H*.68*a),ph=pw/a;
  const x0=(mockW-(pw*n+gap))/2,y=(H-ph)/2;return{n,H,gap,pw,ph,y,x:[x0,x0+pw+gap]}}
function shapePath(x,m,X,Y,w,H,r){x.beginPath();const f=FIG[m.shape];if(f){f.forEach(([a,b],i)=>i?x.lineTo(X+a*w,Y+b*H):x.moveTo(X+a*w,Y+b*H));x.closePath()}else if(m.shape==='circle')x.ellipse(X+w/2,Y+H/2,w/2,H/2,0,0,7);else x.roundRect(X,Y,w,H,r)}
function contain(x,c,X,Y,w,H){const s=Math.min(w/c.width,H/c.height);x.drawImage(c,X+(w-c.width*s)/2,Y+(H-c.height*s)/2,c.width*s,c.height*s)}
function cover(x,c,X,Y,w,H){const s=Math.max(w/c.width,H/c.height),sw=w/s,sh=H/s;x.drawImage(c,(c.width-sw)/2,(c.height-sh)/2,sw,sh,X,Y,w,H)}

/* ---------- картка чи фігура з краєм-ламінацією (готується один раз і запам'ятовується) ---------- */
const sprites=new Map();
const figs=new Map();
const silhouette=(c,color)=>{const t=mk(c.width,c.height),x=t.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,t.width,t.height);return t};
// той самий контур, розширений на r точок
function grown(c,r,color,pad){const sil=mk(c.width+pad*2,c.height+pad*2),z=sil.getContext('2d');z.drawImage(silhouette(c,color),pad,pad);const g=mk(sil.width,sil.height),q=g.getContext('2d');for(let i=0;i<40;i++){const a=i*Math.PI/20;q.drawImage(sil,Math.cos(a)*r,Math.sin(a)*r)}q.drawImage(sil,0,0);return g}
function figure(id){let f=figs.get(id);if(f)return f;const src=A.get(id);if(!src)return null;let c=mk(src.width,src.height);c.getContext('2d').drawImage(src,0,0);
  if(!seeThrough(c)){const w=c.width,H=c.height,seeds=[];for(let X=0;X<w;X++)seeds.push(X,(H-1)*w+X);for(let y=1;y<H-1;y++)seeds.push(y*w,y*w+w-1);floodBg(c,seeds,[255,255,255],24,false)}
  const bb=bbox(c);if(bb)c=crop(c,bb);const pad=Math.ceil(Math.max(c.width,c.height)*.04);f={c,pad,halo:grown(c,pad*.9,'#fff',pad)};figs.set(id,f);return f}
// вирізана фігура (є прозорі місця) вміщається в картку цілою, суцільне фото заповнює її всю
function seeThrough(c){const t=mk(24,24),x=t.getContext('2d');x.drawImage(c,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]<200)n++;return n>24}
async function turn(e){const c=await asset(e.img),t=mk(c.height,c.width),x=t.getContext('2d');x.translate(t.width/2,t.height/2);x.rotate(Math.PI/2);x.drawImage(c,-c.width/2,-c.height/2);e.img=await addAsset(t);changed()}
// лице деталі: довша сторона res точок
function face(c,e,res){const card=e.shape==='card',cw=card?420:420*Math.min(1,c.width/c.height),ch=card?420:420*Math.min(1,c.height/c.width),q=res/420,t=mk(Math.round(cw*q),Math.round(ch*q)),x=t.getContext('2d');x.imageSmoothingQuality='high';x.scale(q,q);
  if(card){x.save();x.beginPath();x.roundRect(0,0,cw,ch,46);x.fillStyle='#fff';x.fill();x.clip();
    if(seeThrough(c)){const room=e.label?ch*.76:ch*.9,f=Math.min(cw*.9/c.width,room/c.height);x.drawImage(c,(cw-c.width*f)/2,ch*.05+(room-c.height*f)/2,c.width*f,c.height*f)}else cover(x,c,0,0,cw,ch);x.restore()}else x.drawImage(c,0,0,cw,ch);
  if(e.label){const f=Math.max(30,Math.min(48,cw*.11));x.font=`700 ${f}px Roboto,sans-serif`;const w=Math.min(cw-20,x.measureText(e.label).width+f);x.fillStyle='#ffffffd9';x.beginPath();x.roundRect((cw-w)/2,ch-f*1.75,w,f*1.35,f*.6);x.fill();x.fillStyle='#222';x.textAlign='center';x.textBaseline='middle';x.fillText(e.label,cw/2,ch-f*1.05,w-16)}
  return t}
function sprite(e){const c=A.get(e.img);if(!c)return null;const key=[e.img,e.shape,e.edge,e.label].join('|');let s=sprites.get(key);if(s)return s;
  const card=e.shape==='card',cw=card?420:Math.round(420*Math.min(1,c.width/c.height)),ch=card?420:Math.round(420*Math.min(1,c.height/c.width)),pad=40,t=mk(cw+pad*2,ch+pad*2),x=t.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(face(c,e,420),pad,pad);
  let out=t;
  if(e.edge!=='none'){out=mk(t.width,t.height);const y=out.getContext('2d'),grow=(r,color)=>{const sil=mk(t.width,t.height),z=sil.getContext('2d');z.drawImage(t,0,0);z.globalCompositeOperation='source-in';z.fillStyle=color;z.fillRect(0,0,t.width,t.height);
      const g=mk(t.width,t.height),q=g.getContext('2d');for(let i=0;i<40;i++){const a=i*Math.PI/20;q.drawImage(sil,Math.cos(a)*r,Math.sin(a)*r)}q.drawImage(sil,0,0);return g};
    const lam=grow(e.edge==='white'?34:28,'#fff');y.globalAlpha=.5;y.drawImage(lam,0,0);y.globalAlpha=1;if(e.edge==='white')y.drawImage(grow(14,'#fff'),0,0);y.drawImage(t,0,0)}
  s={c:out,cw,ch,pad};sprites.set(key,s);return s}
// розмір вмісту елемента на картинці
const boxOf=e=>{if(e.dot)return{w:44,h:44};if(e.ring)return{w:e.w,h:e.kind==='loop'?e.w*1.25:Math.max(40,e.w*.4)};const s=sprite(e);return s?{w:e.w,h:e.w*s.ch/s.cw}:{w:e.w,h:e.w}};
function dotDraw(x,X,Y,r){x.save();x.shadowColor='#0006';x.shadowBlur=r*.5;x.shadowOffsetY=r*.15;x.fillStyle='#ecebe6';x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.shadowColor='transparent';x.strokeStyle='#bdbcb6';x.lineWidth=r*.08;x.stroke();x.strokeStyle='#d8d7d1';x.beginPath();x.arc(X,Y,r*.6,0,7);x.stroke();x.restore()}
function elDraw(x,e,shadow){if(e.dot)return dotDraw(x,e.x,e.y,22*(e.size||1));const s=sprite(e);if(!s)return;const k=e.w/s.cw;x.save();x.translate(e.x,e.y);x.rotate(e.rot||0);
  if(shadow){x.shadowColor='#0007';x.shadowBlur=14*x.getTransform().a;x.shadowOffsetY=5*x.getTransform().a}
  x.drawImage(s.c,-(s.cw/2+s.pad)*k,-(s.ch/2+s.pad)*k,s.c.width*k,s.c.height*k);x.restore()}
// порожнє місце там, звідки деталь зняли
function slotDraw(x,m,e){const h_=e.home,s=sprite(e);if(!s)return;const w=e.w,H=w*s.ch/s.cw,mode=m.slot!=='auto'?m.slot:(m.pages[e.p]&&m.pages[e.p].img)?'dot':'box';x.save();x.translate(h_.x,h_.y);x.rotate(h_.rot||0);
  if(mode==='box'){x.fillStyle='#ffffff80';x.beginPath();x.roundRect(-w/2-w*.06,-H/2-w*.06,w*1.12,H+w*.12,w*.16);x.fill();x.fillStyle='#fff';x.strokeStyle='#0005';x.lineWidth=1.2;x.beginPath();x.roundRect(-w/2,-H/2,w,H,w*.11);x.fill();x.stroke()}
  else if(mode==='ghost'){x.globalAlpha=.35;x.drawImage(A.get(e.img),-w/2,-H/2,w,H);x.globalAlpha=1}
  dotDraw(x,0,0,Math.max(9,Math.min(24,w*.11)));x.restore()}

// найвища точка сторінки посередині: там і дірочка під кільце
function topAt(m,g){const t=mk(100,100),x=t.getContext('2d',{willReadFrequently:true}),f=m.shape==='own'&&m.pages[0].img&&figure(m.pages[0].img);
  if(f){const k=Math.min(g.pw/f.c.width,g.ph/f.c.height),H=f.c.height*k,d=f.c.getContext('2d').getImageData(f.c.width>>1,0,1,f.c.height).data;for(let y=0;y<f.c.height;y++)if(d[y*4+3]>128)return g.y+(g.ph-H)/2+y*k}
  else{shapePath(x,m,0,0,100,100,2);for(let y=0;y<100;y++)if(x.isPointInPath(50,y+.5))return g.y+g.ph*y/100}return g.y}
// кільце — окремий предмет: 'clip' — дужка крізь дві дірочки, 'loop' — кільце в одній дірочці
function ringDraw(x,e){const w=e.w,u=x.getTransform().a;x.save();x.translate(e.x,e.y);x.rotate(e.rot||0);x.lineCap='round';
  const hole=(X,Y,r)=>{x.fillStyle='#00000075';x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.strokeStyle='#ffffffb0';x.lineWidth=r*.3;x.stroke()};
  const wire=(path,t)=>{x.shadowColor='#0007';x.shadowBlur=w*.05*u;x.shadowOffsetY=w*.05*u;x.strokeStyle='#8a8578';x.lineWidth=t;path();x.stroke();x.shadowColor='transparent';x.strokeStyle='#d9d6cc';x.lineWidth=t*.6;path();x.stroke();x.strokeStyle='#fffdf5';x.lineWidth=t*.18;path();x.stroke()};
  if(e.kind==='loop'){const H=w*1.25;hole(0,H*.26,w*.17);wire(()=>{x.beginPath();x.ellipse(0,-H*.1,w*.36,H*.38,0,Math.PI*.56,Math.PI*2.44)},w*.085)}
  else{const a=w*.42;hole(-a,0,w*.07);hole(a,0,w*.07);wire(()=>{x.beginPath();x.moveTo(-a,0);x.bezierCurveTo(-a*.55,-w*.2,a*.55,-w*.2,a,0)},w*.06)}
  x.restore()}
function makeRings(m){const g=geom(m),k=m.bsize||1,ring=o=>({id:uid(),ring:true,p:0,rot:0,off:false,...o});
  if(m.bind==='one'){const w=80*k,H=w*1.25,top=figured(m),rot=top?0:-.8,X=top?g.x[0]+g.pw/2:g.x[0]+36,Y=top?topAt(m,g)+34:g.y+36;
    return[ring({kind:'loop',w,rot,x:X+Math.sin(rot)*H*.26,y:Y-Math.cos(rot)*H*.26})]}
  const n=m.rings||2,x=g.n===2?g.x[0]+g.pw+g.gap/2:g.x[0]+10;
  return Array.from({length:n},(_,i)=>ring({kind:'clip',w:100*k,x,y:g.y+g.ph*(n===1?.5:.2+.6*i/(n-1))}))}
// кільця з'являються один раз; далі їх рухають, копіюють і прибирають як завгодно
function ensureRings(m){if(m.ringsMade||(m.bind!=='rings'&&m.bind!=='one'))return;m.els.push(...makeRings(m));m.ringsMade=true}
const dropRings=m=>{m.els=m.els.filter(e=>!e.ring);m.ringsMade=false};
function binding(x,m,g){if(m.bind!=='metal'&&m.bind!=='plastic')return;
  const k=m.bsize||1,cx=g.n===2?g.x[0]+g.pw+g.gap/2:g.x[0]+22,n=Math.max(4,Math.round(g.ph/(36*k))),step=g.ph/n,half=(g.n===2?g.gap/2+17:26)*(.4+.6*k),metal=m.bind==='metal';
  for(let i=0;i<n;i++){const y=g.y+step*(i+.5);x.fillStyle='#0009';for(const d of g.n===1?[1]:[-1,1]){x.beginPath();x.arc(cx+d*(half-(g.n===1?8:3)),y,5*k,0,7);x.fill()}
    x.save();x.lineCap='round';x.shadowColor='#0006';x.shadowBlur=4*x.getTransform().a;x.shadowOffsetY=3*x.getTransform().a;
    for(const off of metal?[-5*k,5*k]:[0]){x.strokeStyle=metal?'#6f767d':m.color;x.lineWidth=(metal?5:12)*k;x.beginPath();x.moveTo(cx-half+2,y+off);x.quadraticCurveTo(cx,y+off-(metal?5:9)*k,cx+half-2,y+off);x.stroke();
      x.shadowColor='transparent';x.strokeStyle=metal?'#f2f4f6':'#ffffff70';x.lineWidth=(metal?1.6:3.5)*k;x.beginPath();x.moveTo(cx-half+6,y+off-k);x.quadraticCurveTo(cx,y+off-(metal?6:11)*k,cx+half-6,y+off-k);x.stroke()}
    x.restore()}}

function pageTitle(x,m,i,g){const p=m.pages[i];if(!p.title)return;const X=g.x[i],f=g.pw*.062,top=g.y+g.ph*(m.shape==='pencil'?.08:figured(m)?.4:.04);x.save();x.font=`700 ${f}px Roboto,sans-serif`;const w=Math.min(g.pw*.9,x.measureText(p.title).width+f*1.8);x.fillStyle='#fff';x.beginPath();x.roundRect(X+(g.pw-w)/2,top,w,f*1.8,f);x.fill();x.fillStyle='#222';x.textAlign='center';x.textBaseline='middle';x.fillText(p.title,X+g.pw/2,top+f*.95,w-f);x.restore()}
// сама сторінка: біле поле за формою, картинка, рамка, заголовок
function pageBody(x,m,i,g){const X=g.x[i],p=m.pages[i],im=p.img&&A.get(p.img);
  shapePath(x,m,X,g.y,g.pw,g.ph,14);x.fillStyle='#fff';x.fill();x.shadowColor='transparent';
  x.save();shapePath(x,m,X,g.y,g.pw,g.ph,14);x.clip();if(im)(m.shape==='auto'?contain:cover)(x,im,X,g.y,g.pw,g.ph);
  if(m.frame&&!figured(m)){x.strokeStyle=im?'#fff':'#9aa';x.lineWidth=3;x.setLineDash([12,9]);x.beginPath();x.roundRect(X+g.pw*.05,g.y+g.ph*.08,g.pw*.9,g.ph*.87,34);x.stroke();x.setLineDash([])}
  pageTitle(x,m,i,g);x.restore()}
function renderMock(m,x){ensureRings(m);const g=geom(m),bg=m.bg==='img'&&A.get(m.bgImg);x.imageSmoothingQuality='high';
  if(bg)cover(x,bg,0,0,mockW,g.H);else{const c=BGS[m.bg]||BGS.white;if(c.length>1){const gr=x.createLinearGradient(0,0,mockW,g.H);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);x.fillStyle=gr;x.fillRect(0,0,mockW,g.H);
      // м'які кружечки, щоб тло не було пласким
      let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<26;i++){x.fillStyle=`rgba(255,255,255,${.12+rnd()*.22})`;x.beginPath();x.arc(rnd()*mockW,rnd()*g.H,10+rnd()*46,0,7);x.fill()}}else{x.fillStyle=c[0];x.fillRect(0,0,mockW,g.H)}}
  for(let i=0;i<g.n;i++){const X=g.x[i],p=m.pages[i];
    if(m.shape==='own'&&p.img){const f=figure(p.img);if(f){const k=Math.min(g.pw/f.c.width,g.ph/f.c.height),w=f.c.width*k,H=f.c.height*k,l=X+(g.pw-w)/2,t=g.y+(g.ph-H)/2;
      x.save();x.shadowColor='#0008';x.shadowBlur=30*x.getTransform().a;x.shadowOffsetY=12*x.getTransform().a;if(m.lam){x.globalAlpha=.55;x.drawImage(f.halo,l-f.pad*k,t-f.pad*k,f.halo.width*k,f.halo.height*k);x.globalAlpha=1;x.shadowColor='transparent'}x.drawImage(f.c,l,t,w,H);x.restore();pageTitle(x,m,i,g);continue}}
    x.save();x.shadowColor='#0008';x.shadowBlur=30*x.getTransform().a;x.shadowOffsetY=12*x.getTransform().a;
    if(m.lam){if(figured(m)){shapePath(x,m,X,g.y,g.pw,g.ph,14);x.lineJoin='round';x.lineWidth=28;x.strokeStyle='#ffffff8c';x.stroke();x.shadowColor='transparent'}else{shapePath(x,m,X-13,g.y-13,g.pw+26,g.ph+26,26);x.fillStyle='#ffffff66';x.fill();x.shadowColor='transparent';x.strokeStyle='#ffffffcc';x.lineWidth=2;x.stroke()}}
    pageBody(x,m,i,g);x.restore()}
  for(const e of m.els)if(e.off&&e.home&&e.p<g.n)slotDraw(x,m,e);
  for(const e of m.els)if(!e.off&&!e.ring&&!(e.p>=g.n))elDraw(x,e,false);
  binding(x,m,g);
  for(const e of m.els)if(e.ring)ringDraw(x,e);
  for(const e of m.els)if(e.off&&!(e.p>=g.n))elDraw(x,e,true)}

/* ---------- екран макета ---------- */
document.body.insertAdjacentHTML('beforeend',`<div id="mk"><div class="top"><button class="ib" id="mback" aria-label="Назад">←</button><input type="text" id="mname" aria-label="Назва макета"></div><div id="mv"><canvas class="v" id="mc"></canvas></div><div id="mbar"></div></div>
<input type="file" id="mpick" accept="image/*" multiple hidden>`);
document.head.append(h('style',{},'#mk{position:fixed;inset:0;z-index:12;background:#fff;display:none;flex-direction:column}#mk.on{display:flex}#mname{flex:1;min-width:0;background:#0b4a46;color:#fff;border:0}#mv{flex:1;position:relative;min-height:0;background:#dfe9e8}#mbar{display:flex;gap:6px;overflow-x:auto;padding:8px;background:var(--soft)}#mbar .btn{flex:1 0 auto;background:#fff;font-size:14px;padding:8px 12px}#mbar .btn.p{background:var(--hot);color:#fff}#nav button{padding:0 4px}.pdfg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.pdfg button{border:3px solid var(--line);border-radius:10px;padding:2px;min-height:80px;position:relative}.pdfg button.on{border-color:var(--hot);background:var(--hot)}.pdfg img{width:100%;display:block}'));
const mc=$('#mc');
const turned=(e,x,y)=>{const c=Math.cos(e.rot||0),s=Math.sin(e.rot||0);return[e.x+x*c-y*s,e.y+x*s+y*c]};
// чотири кути й крапка обертання (у точках картинки)
const hand=(e,b)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>turned(e,i*b.w/2,j*b.h/2)).concat([turned(e,0,-b.h/2-30/MV.s)]);
function mockDraw(){if(!mraf)mraf=requestAnimationFrame(()=>{mraf=0;if(!M)return;const[w,H,k]=size(mc),x=mc.getContext('2d');x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,w,H);x.save();x.translate(MV.x,MV.y);x.scale(MV.s,MV.s);
  x.save();x.beginPath();x.rect(0,0,mockW,mockH(M));x.clip();renderMock(M,x);x.restore();
  if(msel&&!msel.dot){const e=msel,b=boxOf(e),hs=hand(e,b),u=1/MV.s;x.strokeStyle='#d6336c';x.lineWidth=2*u;x.beginPath();hs.slice(0,4).forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();x.stroke();x.beginPath();x.moveTo(...turned(e,0,-b.h/2));x.lineTo(...hs[4]);x.stroke();
    hs.forEach((q,i)=>{x.beginPath();x.arc(q[0],q[1],(i===4?10:8)*u,0,7);x.fillStyle=i===4?'#ff6b3d':'#fff';x.fill();x.strokeStyle='#0e4a43';x.stroke()})}
  if(msel&&msel.dot){const b=boxOf(msel);x.save();x.translate(msel.x,msel.y);x.rotate(msel.rot||0);x.strokeStyle='#d6336c';x.lineWidth=2/MV.s;x.setLineDash([8/MV.s,5/MV.s]);x.strokeRect(-b.w/2,-b.h/2,b.w,b.h);x.setLineDash([]);x.restore()}
  x.restore()})}
function mockFit(){const r=mc.getBoundingClientRect(),H=mockH(M),s=Math.min((r.width-12)/mockW,(r.height-12)/H);MV={s,x:(r.width-mockW*s)/2,y:(r.height-H*s)/2}}
const LOOK=['bind','color','bsize','rings','lam','bg','bgImg'];
const changed=()=>{if(M&&M.group)for(const m of MOCKS)if(m.group===M.group&&m!==M){for(const k of LOOK)m[k]=M[k];
    if(m.two===M.two&&Math.abs((m.asp||1)-(M.asp||1))<.02){m.els=m.els.filter(e=>!e.ring).concat(M.els.filter(e=>e.ring).map(e=>({...e,id:uid()})));m.ringsMade=M.ringsMade}}saveMocks();mockBar();mockDraw()};
const mockAssetsOf=m=>[m.bgImg,...m.pages.map(p=>p.img),...m.els.map(e=>e.img)].filter(Boolean);

async function openMock(m){await Promise.all(mockAssetsOf(m).map(asset));ensureRings(m);M=m;msel=null;mpage=0;$('#mk').classList.add('on');$('#mname').value=m.name;mockBar();mockFit();mockDraw()}
function closeMock(){saveMocks();M=null;msel=null;$('#mk').classList.remove('on');ADD='clothes';mockList()}
function mockList(){const c=sheet('Макети книжок',[hint('Картинка «як виглядатиме книжка», щоб показати покупцям і не друкувати наперед.'),h('div',{class:'pglist'},MOCKS.map(m=>{const t=h('canvas',{width:200,height:Math.round(200*m.format)});Promise.all(mockAssetsOf(m).map(asset)).then(()=>{const x=t.getContext('2d');x.scale(.2,.2);renderMock(m,x)});return h('button',{onclick:()=>{c();openMock(m).catch(fail)}},t,h('span',{},m.name))}))],[btn('📄 Макет із PDF',()=>{c();const m=newMock();MOCKS.push(m);saveMocks();return openMock(m).then(()=>openPdf())},1),btn('＋ Порожній',()=>{c();const m=newMock();MOCKS.push(m);saveMocks();return openMock(m)},1)])}

// нові картинки стають сіткою на вибраній сторінці
function arrange(m,page){const g=geom(m);if(page>=g.n)page=0;const list=m.els.filter(e=>e.p===page&&!e.dot&&!e.ring),n=list.length;if(!n)return;const cols=n<=1?1:n<=4?2:n<=12?3:4,rows=Math.ceil(n/cols),fg=figured(m),top=g.y+g.ph*(fg?(m.shape==='pencil'?.14:.3):m.pages[page].title?.17:.07),bh=g.y+g.ph*(fg?.76:.95)-top,bw=g.pw*(fg?.66:.86),cw=Math.min(bw/cols,bh/rows);
  list.forEach((e,i)=>{const s=sprite(e),ratio=s?s.ch/s.cw:1;e.w=cw*.82/Math.max(1,ratio);const x=g.x[page]+g.pw/2+(i%cols-(cols-1)/2)*(bw/cols),y=top+((i/cols|0)+.5)*(bh/rows);
    if(e.off){e.home={x,y,rot:0}}else{e.x=x;e.y=y;e.rot=0;delete e.home}})}
function detach(e){const g=geom(M);if(e.off){Object.assign(e,{x:e.home.x,y:e.home.y,rot:e.home.rot||0,off:false});delete e.home}else{const b=boxOf(e),p=g.x[e.p]!=null?e.p:0;e.home={x:e.x,y:e.y,rot:e.rot||0};e.off=true;
    const down=e.y>g.y+g.ph/2,used=M.els.filter(q=>q.off&&q!==e).length;e.y=clamp(down?g.y+g.ph+b.h*.3:g.y-b.h*.3,b.h*.6,g.H-b.h*.6);e.x=clamp(e.x+(used%2?1:-1)*b.w*.25,b.w*.6,mockW-b.w*.6);e.rot=(used%2?-1:1)*.14}
  M.els.splice(M.els.indexOf(e),1);M.els.push(e)}

/* ---------- картинки: окремі, аркуш із кількома, з PDF ---------- */
let WANT=null; // {kind:'items'|'page'|'bg'|'pdf', shape, split, page}
const white=(d,i)=>d[i]>236&&d[i+1]>236&&d[i+2]>236;
// аркуш із картинками: переважно білий, і по краях теж
function isSheet(c){const t=mk(80,80),x=t.getContext('2d');x.drawImage(c,0,0,80,80);const d=x.getImageData(0,0,80,80).data;let all_=0,edge=0,n=0;for(let y=0;y<80;y++)for(let X=0;X<80;X++){const w=white(d,(y*80+X)*4);if(w)all_++;if(!X||!y||X===79||y===79){n++;if(w)edge++}}return all_>80*80*.4&&edge>n*.6}
function splitSheet(src){let r;if(isSheet(src)){const c=mk(src.width,src.height),w=c.width,H=c.height;c.getContext('2d').drawImage(src,0,0);const seeds=[];for(let X=0;X<w;X++)seeds.push(X,(H-1)*w+X);for(let y=1;y<H-1;y++)seeds.push(y*w,y*w+w-1);floodBg(c,seeds,[255,255,255],24,false);r={c,how:'cut'}}else r=autoCut(src,22);
  if(r.how==='busy')return[];NOPAIR=true;try{return findPiecesPlain(r.c).map(p=>p.c)}finally{NOPAIR=false}}
async function addElements(canvases,want){const off=busy('Готую картинки…');await tick();let n=0;const page=want.page;
  let busy_=0;
  try{for(const src of canvases){let parts=[src];if(want.split){parts=splitSheet(src);if(!parts.length)busy_++}
      else if(want.shape==='cut'){const r=autoCut(src,26),bb=bbox(r.c);if(bb)parts=[crop(r.c,bb)]}
      for(const c of parts){M.els.push({id:uid(),img:await addAsset(c),p:page,x:500,y:500,w:100,rot:0,shape:want.shape,edge:'lam',label:'',off:false});n++}}
    arrange(M,page)}finally{off()}
  changed();toast(busy_?'Не вдалося розрізати: фон не білий і строкатий':'Додано картинок: '+n)}
async function pageImage(c,page){const id=await addAsset(c);M.pages[page].img=id;if(M.shape==='circle'||page&&M.pages[0].img)return changed();reshape(()=>{M.shape='auto';M.asp=c.width/c.height})}
$('#mpick').onchange=async e=>{const files=[...e.target.files],w=WANT;e.target.value='';if(!files.length||!M||!w)return;try{const list=[];for(const f of files.slice(0,40))list.push(await blobCanvas(f));
    if(w.kind==='bg'){M.bgImg=await addAsset(list[0]);M.bg='img';MYBG.unshift(M.bgImg);saveBgs();return changed()}if(w.kind==='page')return pageImage(list[0],w.page);await addElements(list,w)}catch(x){fail(x)}};
const pickFiles=w=>{WANT=w;$('#mpick').multiple=w.kind==='items';$('#mpick').click()};

// PDF відкриває сам Android: сторінка за номером приходить картинкою
let PDFSRC=N&&N.openPdf?{open:()=>N.openPdf(),url:(i,w)=>'/pdf/'+i+'?w='+w}:null;
let PDFJOB=null; // null — сторінки книжки; {page} — вирізати картинки на цю сторінку
window.pdfReady=n=>{if(!M)return;if(n<1)return toast('Не вдалося відкрити PDF');pdfSheet(n)};
const openPdf=job=>{if(!PDFSRC)return toast('PDF відкривається в застосунку на Android');PDFJOB=job&&job.page!=null?job:null;PDFSRC.open()};
async function pdfGet(i,w){if(PDFSRC.get)return PDFSRC.get(i,w);const r=await fetch(PDFSRC.url(i,w));if(!r.ok)throw new Error('сторінка не прочиталась');const c=await blobCanvas(await r.blob()),mm=(r.headers.get('X-Mm')||'').split(',').map(Number);if(mm[0]>0&&mm[1]>0)c.mm=mm;return c}
function pdfSheet(n){const job=PDFJOB,max=job?12:40,chosen=[],cells=[];let halve=false;
  const mark=i=>{const k=chosen.indexOf(i);if(k>=0)chosen.splice(k,1);else{if(chosen.length>=max)return toast('Не більше '+max+' за раз');chosen.push(i)}cells[i].className=chosen.includes(i)?'on':''};
  for(let i=0;i<Math.min(n,200);i++)cells.push(h('button',{'aria-label':'Сторінка '+(i+1),onclick:()=>mark(i)},PDFSRC.thumb?PDFSRC.thumb(i):h('img',{src:PDFSRC.url(i,220),loading:'lazy',alt:''})));
  const c=sheet(job?'Звідки вирізати картинки':'Які сторінки показати',[hint(job?'Кожну фігуру зі сторінки буде вирізано окремо.':'Сторінки ляжуть у книжку цілими. Дві сторінки — один розворот.'),
    !job&&n<=max&&btn('Вибрати всі ('+n+')',()=>{for(let i=0;i<n;i++)if(!chosen.includes(i))mark(i)}),!job&&check('Це подвійні сторінки (два А5 на А4): розділити кожну на 2',false,v=>halve=v),h('div',{class:'pdfg'},cells)],
    [btn(job?'Вирізати':'Показати макетом',async()=>{if(!chosen.length)return toast('Торкніться потрібної сторінки');c();const list=chosen.slice().sort((a,b)=>a-b);
      if(job){const got=[],off=busy('Читаю PDF…');try{for(const i of list)got.push(await pdfGet(i,1800))}finally{off()}await addElements(got,{kind:'items',shape:'cut',split:true,page:job.page})}else await bookFromPdf(list,halve)},1)])}
// перший розворот стає поточним макетом, решта — окремими макетами поруч у списку
async function bookFromPdf(list,halve){const off=busy('Складаю книжку…'),first=M,total=list.length*(halve?2:1),two=total>1,per=two?2:1,group=total>per?uid():null,base=first.name.replace(/ · \d+$/,''),queue=[];let k=0;
  const put_=async()=>{const pages=[{img:null,title:''},{img:null,title:''}],part=queue.splice(0,per),asp=part[0].c.width/part[0].c.height;
    for(let j=0;j<part.length;j++){pages[j].img=await addAsset(part[j].c);if(part[j].mm)pages[j].mm=part[j].mm}
    const m=k?{...first,id:uid(),els:[]}:first;dropRings(m);Object.assign(m,{two,shape:'auto',asp,pages,group,name:group?base+' · '+(k+1):base});if(k)MOCKS.splice(MOCKS.indexOf(first)+k,0,m);k++};
  try{for(const i of list){const c=await pdfGet(i,2000);if(halve){const dir=c.width>=c.height?'v':'h';for(const n of[0,1])queue.push({c:half(c,dir,n),mm:halfMm(c.mm,dir)})}else queue.push({c,mm:c.mm});while(queue.length>=per)await put_()}
    if(queue.length)await put_()}finally{off()}
  msel=null;$('#mname').value=first.name;mockFit();changed();toast(k>1?'Готово: розворотів '+k+'. Усі в «📘 Макет»':'Макет готовий')}

const big=(t,s,f)=>{const b=h('button',{onclick:f},h('b',{},t),h('small',{},s));b.className='big';return b};
const sel_=(value,opts,fn)=>{const s=h('select',{onchange:e=>fn(e.target.value)},opts.map(([v,t])=>h('option',{value:v},t)));s.value=value;return s};
const check=(t,on,fn)=>{const r=h('label',{},h('input',{type:'checkbox',checked:on,onchange:e=>fn(e.target.checked)}),h('span',{},t));r.className='row';return r};
const PAGEOPT=()=>M.two?[[0,'Ліва сторінка'],[1,'Права сторінка']]:[[0,'Сторінка']];
function picturesSheet(){let shape='card';if(!M.two)mpage=0;const go=split=>{c();pickFiles({kind:'items',shape:split?'cut':shape,split,page:mpage})};
  const c=sheet('Додати картинки',[lab('Куди',sel_(mpage,PAGEOPT(),v=>mpage=+v)),lab('Окремі картинки будуть',sel_(shape,[['card','Картками (квадрати)'],['cut','Вирізаними фігурами']],v=>shape=v)),
    h('div',{style:'height:10px'}),big('🖼 Окремі картинки','Одна картинка — одна деталь.',()=>go(false)),big('🧩 Аркуш із кількома','Розділю на окремі фігури. Найкраще на білому чи зеленому тлі.',()=>go(true)),big('✂️ Вирізати з PDF','Дістати окремі фігури зі сторінок-аркушів.',()=>{c();openPdf({page:mpage})})])}
// половина картинки: dir 'v' — ліва (0) і права (1), 'h' — верхня і нижня
function half(c,dir,n){const w=dir==='v'?c.width>>1:c.width,H=dir==='v'?c.height:c.height>>1,t=mk(w,H);t.getContext('2d').drawImage(c,dir==='v'?n*w:0,dir==='v'?0:n*H,w,H,0,0,w,H);return t}
const halfMm=(mm,dir)=>mm&&(dir==='v'?[mm[0]/2,mm[1]]:[mm[0],mm[1]/2]);
const wide=m=>m.pages.slice(0,m.two?2:1).map((p,i)=>[p,i]).filter(([p])=>{const c=p.img&&A.get(p.img);return c&&c.width/c.height>=1.2}).map(q=>q[1]);
// кожна розділена сторінка стає розворотом; деталі переїжджають разом зі своєю половиною
async function splitPages(which,dir){const off=busy('Розділяю…'),first=M,old={...first,pages:first.pages.slice(),els:first.els},a=geom(old),n=old.two?2:1,group=old.group||uid(),base=old.name.replace(/ · \d+$/,''),made=[];
  try{for(let i=0;i<n;i++){const p=old.pages[i],els=old.els.filter(e=>(e.p<n?e.p:0)===i);if(!p.img&&!els.length)continue;const cutIt=which.includes(i)&&p.img;let pages,asp,two=false;
      if(cutIt){const c=await asset(p.img),l=half(c,dir,0),r=half(c,dir,1);asp=l.width/l.height;two=true;pages=[{img:await addAsset(l),title:p.title,mm:halfMm(p.mm,dir)},{img:await addAsset(r),title:'',mm:halfMm(p.mm,dir)}]}
      else{const c=p.img&&await asset(p.img);asp=c?c.width/c.height:a.pw/a.ph;pages=[p,{img:null,title:''}]}
      const m={...old,id:uid(),group,two,shape:'auto',asp,pages,els:[],ringsMade:false},b=geom(m);
      for(const e of els.filter(e=>!e.ring)){const q=e.off?e.home:e;let u=(q.x-a.x[i])/a.pw,v=(q.y-a.y)/a.ph,pg=0;if(cutIt){const t=dir==='v'?u:v;pg=t<.5?0:1;if(dir==='v')u=u*2-pg;else v=v*2-pg}
        const x=b.x[pg]+u*b.pw,y=b.y+v*b.ph,ne={...e,p:pg};if(!e.dot)ne.w=e.w*b.pw/(cutIt&&dir==='v'?a.pw/2:a.pw);if(e.off){ne.home={...e.home,x,y};ne.x=clamp(x+(e.x-e.home.x),30,mockW-30);ne.y=clamp(y+(e.y-e.home.y),30,b.H-30)}else{ne.x=x;ne.y=y}m.els.push(ne)}
      made.push(m)}
    if(!made.length)return;made.forEach((m,k)=>m.name=made.length>1?base+' · '+(k+1):base);if(made.length===1)made[0].group=old.group||null;
    Object.assign(first,made[0],{id:first.id});MOCKS.splice(MOCKS.indexOf(first)+1,0,...made.slice(1))}finally{off()}
  msel=null;$('#mname').value=first.name;mockFit();changed();toast(made.length>1?'Розділено: розворотів '+made.length+'. Усі в «📘 Макет»':'Розділено на дві сторінки')}
function pagesDlg(){const g=geom(M),rows=[];for(let i=0;i<g.n;i++){const p=M.pages[i],t=h('input',{type:'text',value:p.title,placeholder:'Заголовок, якщо його немає на картинці',onchange:e=>{p.title=e.target.value.trim();changed()}});
    rows.push(h('b',{style:'display:block;margin-top:10px'},PAGEOPT()[i][1]),lab('Заголовок',t),h('div',{class:'stack'},p.img&&btn('Розділити навпіл: ліва і права',()=>{c();splitPages([i],'v').catch(fail)}),p.img&&btn('Розділити навпіл: верх і низ',()=>{c();splitPages([i],'h').catch(fail)}),btn('Сторінка з галереї',()=>{c();pickFiles({kind:'page',page:i})}),p.img&&btn('Прибрати сторінку',()=>{p.img=null;c();changed()})))}
  const c=sheet('Сторінки',rows)}
// після зміни форми книжки все, що на сторінках, лишається на своїх місцях
function reshape(fn){const a=geom(M);fn();const b=geom(M),f=(q,p)=>{if(p>=b.n||p>=a.n)return;q.x=b.x[p]+(q.x-a.x[p])*b.pw/a.pw;q.y=b.y+(q.y-a.y)*b.ph/a.ph};
  for(const e of M.els){if(e.off){f(e.home,e.p);e.x=clamp(e.x,30,mockW-30);e.y=clamp(e.y,30,b.H-30)}else f(e,e.p);if(e.w)e.w*=b.pw/a.pw}mockFit();changed()}
// повзунок: картинка міняється одразу, поки тягнете
function slide(t,value,min,max,step,show,set){const out=h('b',{style:'width:64px;text-align:right'},show(value)),r=h('div',{},h('input',{type:'range',min,max,step,value,'aria-label':t,oninput:e=>{const v=+e.target.value;set(v);out.textContent=show(v);mockDraw()},onchange:changed}),out);r.className='row';return h('div',{},h('b',{},t),r)}
async function setShape(v){let asp=M.asp;if(v==='own'||v==='auto'){const id=M.pages[0].img;if(!id){if(v==='own')return toast('Спершу додайте сторінку з фігурою на білому тлі')}else{await asset(id);const c=v==='own'?figure(id).c:A.get(id);asp=c.width/c.height}}
  reshape(()=>{const was=figured(M);M.shape=v;M.asp=asp;if(figured(M)&&!was){M.two=false;M.bind='one'}else if(!figured(M)&&was&&M.bind==='one'){M.bind='metal'}});dropRings(M);ensureRings(M);changed()}
function bookDlg(){const c=sheet('Книжка',[lab('Розмір картинки',sel_(M.format,[[1,'Квадрат'],[1.25,'Вертикальна 4:5']],v=>reshape(()=>M.format=+v))),lab('Сторінок на макеті',sel_(M.two?2:1,[[2,'Розворот'],[1,'Одна (гра на аркуші)']],v=>reshape(()=>M.two=+v===2))),
    lab('Форма сторінки',sel_(M.shape,[['auto','Як у сторінки'],['square','Квадрат'],['portrait','Вертикальна'],['landscape','Горизонтальна'],['circle','Кругла'],['star','Зірка'],['heart','Серце'],['blot','Клякса'],['pencil','Олівець'],['own','За контуром картинки']],v=>setShape(v).then(()=>{c();bookDlg()}).catch(fail))),
    lab('Скріплення',sel_(M.bind,[['metal','Металева пружина'],['plastic','Пластикова пружина'],['rings','Кільця'],['one','Одне кільце зверху'],['none','Без скріплення']],v=>{M.bind=v;dropRings(M);ensureRings(M);changed();c();bookDlg()})),
    M.bind!=='none'&&slide(M.bind==='rings'||M.bind==='one'?'Розмір кілець':'Розмір пружини',M.bsize||1,.5,2,.1,v=>Math.round(v*100)+' %',v=>{const f=v/(M.bsize||1);M.bsize=v;for(const e of M.els)if(e.ring)e.w*=f}),
    M.bind==='rings'&&slide('Кількість кілець',M.rings||2,1,8,1,v=>v+' шт.',v=>{M.rings=v;dropRings(M);ensureRings(M)}),
    (M.bind==='rings'||M.bind==='one')&&hint('Кільця можна пересувати пальцем прямо на макеті, повертати крапкою зверху й змінювати розмір за кути.'),
    M.bind==='plastic'&&lab('Колір пластикової пружини',h('input',{type:'color',value:M.color,onchange:e=>{M.color=e.target.value;changed()}})),
    lab('Там, де деталь знята',sel_(M.slot,[['auto','Само: віконце або липучка'],['box','Біле віконце з липучкою'],['ghost','Бліда картинка з липучкою'],['dot','Тільки липучка']],v=>{M.slot=v;changed()})),
    check('Ламінація сторінок',M.lam,v=>{M.lam=v;changed()}),check('Пунктирна рамка на сторінці',M.frame,v=>{M.frame=v;changed()})])}
const saveBgs=()=>put('kv','mybg',MYBG).catch(fail);
async function bgDlg(){await Promise.all(MYBG.map(asset));const mine=M.bg==='img'&&MYBG.includes(M.bgImg);
  const grid=h('div',{class:'pdfg'},MYBG.map((id,i)=>{const b=h('button',{'aria-label':'Мій фон '+(i+1),onclick:()=>{c();M.bg='img';M.bgImg=id;changed()}},h('img',{src:A.get(id).toDataURL(),alt:''}));if(mine&&id===M.bgImg)b.className='on';return b}));
  const c=sheet('Фон за книгою',[h('div',{class:'stack'},BGN.filter(q=>q[0]!=='img').map(([k,t])=>btn((M.bg===k?'✓ ':'')+t,()=>{c();M.bg=k;changed()}))),h('b',{style:'display:block;margin:12px 0 6px'},'Мої фони'),grid,
    h('div',{class:'stack'},btn('＋ Додати свій фон',()=>{c();pickFiles({kind:'bg'})}),mine&&btn('Прибрати вибраний зі збережених',()=>{MYBG=MYBG.filter(x=>x!==M.bgImg);saveBgs();M.bg='sky';c();changed()}))])}

function lookDlg(e){const all_=h('input',{type:'checkbox',checked:true}),row=h('label',{},all_,h('span',{},'Форму й край застосувати до всіх картинок'));row.className='row';let shape=e.shape,edge=e.edge;const t=h('input',{type:'text',value:e.label,placeholder:'Наприклад «Лев»'});
  const c=sheet('Вигляд деталі',[lab('Підпис',t),lab('Форма',sel_(shape,[['card','Картка'],['cut','Вирізана фігура']],v=>shape=v)),lab('Край',sel_(edge,[['lam','Ламінація (напівпрозорий)'],['white','Білий і ламінація'],['none','Без краю']],v=>edge=v)),row],
    [btn('Застосувати',()=>{c();e.label=t.value.trim();for(const q of all_.checked?M.els.filter(q=>!q.dot&&!q.ring):[e]){q.shape=shape;q.edge=edge}changed()},1)])}

const PRINT={size:'orig',marks:true,pieces:true,dot:15,edge:2};
// сторінка для друку: у міліметрах s за одиницю макета, з місцями для липучок
function printPage(m,i,g,s,dpi){const k=dpi/25.4*s,c=mk(Math.round(g.pw*k),Math.round(g.ph*k)),x=c.getContext('2d'),X=g.x[i];x.imageSmoothingQuality='high';x.scale(k,k);x.translate(-X,-g.y);
  const f=m.shape==='own'&&m.pages[i].img&&figure(m.pages[i].img);if(f){contain(x,f.c,X,g.y,g.pw,g.ph);pageTitle(x,m,i,g)}else pageBody(x,m,i,g);
  x.globalCompositeOperation='source-atop';
  const on=m.els.map(e=>({e,at:e.off?e.home:e})).filter(({e,at})=>!e.ring&&e.p===i&&at);
  for(const{e,at}of on){if(e.dot)continue;const sp=sprite(e);if(!sp)continue;const w=e.w,H=w*sp.ch/sp.cw,mode=m.slot!=='auto'?m.slot:m.pages[i].img?'dot':'box';x.save();x.translate(at.x,at.y);x.rotate(at.rot||0);
    if(mode==='box'){x.strokeStyle='#0006';x.lineWidth=1.5;x.beginPath();x.roundRect(-w/2,-H/2,w,H,w*.11);x.stroke()}else if(mode==='ghost'){x.globalAlpha=.3;x.drawImage(A.get(e.img),-w/2,-H/2,w,H)}x.restore()}
  if(PRINT.marks)on.forEach(({at},n)=>drawDot(x,at.x,at.y,PRINT.dot/2/s,n+1));
  return c}
function printSheets(list){const k0=PRINT,cut={style:'thin',off:k0.edge,color:'#8a8a8a'},pages=[],pieces=[],big=[];let longest=0;
  for(const m of list){const g=geom(m);for(let i=0;i<g.n;i++){if(!m.pages[i].img&&!m.els.some(e=>e.p===i))continue;
      const own=m.pages[i].mm,long=Math.max(g.pw,g.ph),want=k0.size==='orig'?(own?Math.max(...own):297):k0.size==='a4'?297:+k0.size;
      // не більше, ніж аркуш A4
      const s=Math.min(want/long,210/Math.min(g.pw,g.ph),297/long);longest=Math.max(longest,long*s);
      pages.push(bounds({iw:g.pw*s,ih:g.ph*s,rot:0,make:dpi=>printPage(m,i,g,s,dpi)}));
      if(k0.pieces)for(const e of m.els){if(e.dot||e.ring||e.p!==i)continue;const sp=sprite(e);if(!sp)continue;const src=A.get(e.img),iw=e.w*s,ih=iw*sp.ch/sp.cw;
        pieces.push(bounds({name:e.label||'деталь',iw,ih,rot:0,make:dpi=>face(src,e,Math.min(1600,Math.max(120,Math.round(Math.max(iw,ih)/25.4*dpi))))}))}}}
  const sheetOf=(pg,c)=>({render(dpi=300){for(const o of pg.o)o.c=o.make(dpi);const out=drawPage(pg,dpi,c);for(const o of pg.o)o.c=null;return out}});
  const fitted=pack(pages,gapOf(cut)).map(p=>sheetOf(p,cut));
  // сторінки на весь аркуш: без лінії різу, по центру
  const full=pages.filter(o=>o.big).map(o=>({render(dpi=300){const k=dpi/25.4,c=mk(PW*k,PH*k),x=c.getContext('2d'),turn=o.iw>PW,src=o.make(dpi);x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.translate(c.width/2,c.height/2);if(turn)x.rotate(Math.PI/2);x.drawImage(src,-o.iw*k/2,-o.ih*k/2,o.iw*k,o.ih*k);return c}}));
  const loose=pack(pieces,gapOf(cut)).map(p=>sheetOf(p,cut));for(const o of pieces)if(o.big)big.push(o.name);
  return{out:[...full,...fitted,...loose],nPages:full.length+fitted.length,nLoose:loose.length,big,longest}}
async function printDlg(){const list=M.group?MOCKS.filter(m=>m.group===M.group):[M];{const off=busy('Готую аркуші…');try{for(const m of list)await Promise.all(mockAssetsOf(m).map(asset))}finally{off()}}
  const pv=h('div'),info=hint('');pv.className='pg';let res={out:[]};const own=list[0].pages[0].mm;
  const go=async()=>{info.textContent='Готую аркуші…';await tick();res=printSheets(list);pv.replaceChildren(...res.out.slice(0,10).map(p=>p.render(30)));
    info.textContent=res.out.length?`Аркушів A4: ${res.out.length} (сторінки ${res.nPages}, деталі ${res.nLoose}). Довша сторона сторінки ${Math.round(res.longest)} мм.`+(res.big.length?` Не вміщається: ${res.big.join(', ')}.`:''):'Додайте сторінку чи картинки.'};
  const again=()=>go().catch(fail),tg=(k,t)=>check(t,PRINT[k],v=>{PRINT[k]=v;again()});
  const out=fn=>async b=>{if(!res.out.length)return toast('Немає чого друкувати');b.disabled=true;const off=busy('Готую файл…');await tick();try{await fn()}finally{off();b.disabled=false}};
  const file=mode=>out(async()=>send(await pdf(res.out,LINE),'knyzhka.pdf',mode));
  sheet('Друк книжки',[pv,info,lab('Розмір сторінки (довша сторона)',sel_(PRINT.size,[['orig',own?'Як у PDF ('+Math.round(own[0])+' × '+Math.round(own[1])+' мм)':'На весь аркуш A4'],['a4','На весь аркуш A4'],['200','200 мм'],['180','180 мм'],['150','150 мм'],['130','130 мм'],['100','100 мм']],v=>{PRINT.size=v;again()})),
    tg('marks','Місця для липучок'),tg('pieces','Аркуші зі знімними деталями'),hint('Друкуйте в масштабі 100 %, без «За розміром сторінки».')],
    [btn('Поділитися',file('share')),btn('PDF',file('save')),btn('Друк',file('print'),1)]);again()}

function saveDlg(){const make=type=>{const k=2,c=mk(mockW*k,mockH(M)*k),x=c.getContext('2d');x.scale(k,k);renderMock(M,x);return toBlob(c,type,.92)},nm=(M.name||'maket').replace(/[\\/:*?"<>|.]+/g,' ').trim()||'maket';
  const set=M.group?MOCKS.filter(m=>m.group===M.group):[];
  const all_=async()=>{c();const off=busy('Зберігаю розвороти…'),cur=M;try{for(const m of set){await Promise.all(mockAssetsOf(m).map(asset));M=m;await send(await make('image/jpeg'),(m.name||'maket').replace(/[\\/:*?"<>|.]+/g,' ').trim()+'.jpg','save')}}finally{M=cur;off()}};
  const b=(t,type,ext,mode,p)=>btn(t,async()=>{c();const off=busy('Готую картинку…');await tick();try{await send(await make(type),nm+ext,mode)}finally{off()}},p);
  const c=sheet('Зберегти макет',[hint('Картинка '+mockW*2+' × '+mockH(M)*2+'.'),h('div',{class:'stack'},b('Зберегти в галерею','image/jpeg','.jpg','save',1),set.length>1&&btn('Зберегти всі розвороти ('+set.length+')',all_),b('Поділитися','image/jpeg','.jpg','share'),b('PNG (без стискання)','image/png','.png','save'),btn('🖨 Друк аркушів',()=>{c();printDlg().catch(fail)}),btn('Видалити макет',()=>ask('Видалити «'+M.name+'»?','Видалити',()=>{MOCKS=MOCKS.filter(x=>x!==M);c();closeMock()})))])}

function mockBar(){if(!M)return;const e=msel,up=()=>{const i=M.els.indexOf(e);if(i<M.els.length-1){M.els.splice(i,1);M.els.push(e)}changed()};
  $('#mbar').replaceChildren(...(e&&e.ring?[btn(e.kind==='loop'?'Зробити дужкою':'Зробити круглим',()=>{e.kind=e.kind==='loop'?'clip':'loop';changed()},1),btn('Копія',()=>{const n={...e,id:uid(),x:e.x,y:e.y+80};M.els.push(n);msel=n;changed()}),btn('Прибрати',()=>{M.els.splice(M.els.indexOf(e),1);msel=null;changed()}),btn('Готово',()=>{msel=null;changed()})]:e?[e.dot?btn('Більша',()=>{e.size=(e.size||1)*1.2;changed()}):btn(e.off?'Причепити':'Відчепити',()=>{detach(e);changed()},1),e.dot&&btn('Менша',()=>{e.size=(e.size||1)/1.2;changed()}),!e.dot&&btn('Вигляд і підпис',()=>lookDlg(e)),
      !e.dot&&btn('Повернути 90°',()=>turn(e)),btn('Копія',()=>{const n={...e,id:uid(),x:e.x+30,y:e.y+30,off:false};delete n.home;M.els.push(n);msel=n;changed()}),btn('Вище',up),btn('Прибрати',()=>{const i=M.els.indexOf(e);M.els.splice(i,1);msel=null;changed();toast('Прибрано','Повернути',()=>{M.els.splice(i,0,e);changed()})}),btn('Готово',()=>{msel=null;changed()})]
    :[btn('📄 PDF',()=>openPdf(),1),btn('Фон за книгою',bgDlg),btn('Книжка',bookDlg),btn('＋ Картинки',picturesSheet),btn('Сторінки',pagesDlg),btn('Рівно сіткою',()=>{arrange(M,0);if(M.two)arrange(M,1);changed()}),btn('＋ Кільце',()=>{const g=geom(M),r={id:uid(),ring:true,kind:'clip',p:0,x:g.n===2?g.x[0]+g.pw+g.gap/2:g.x[0]+g.pw/2,y:g.y+g.ph/2,w:100*(M.bsize||1),rot:0,off:false};M.els.push(r);msel=r;changed()}),btn('＋ Липучка',()=>{const d={id:uid(),dot:true,p:0,x:500,y:mockH(M)/2,size:1,off:false};M.els.push(d);msel=d;changed()}),wide(M).length&&btn('✂ Розділити на 2',()=>splitPages(wide(M),'v').catch(fail)),btn('🖨 Друк',()=>printDlg().catch(fail)),btn('Зберегти',saveDlg,1)]).filter(Boolean))}

gestures(mc,{min:.15,max:6,view:()=>MV,draw:mockDraw,start(p){const at=q=>[(q[0]-MV.x)/MV.s,(q[1]-MV.y)/MV.s],a=at(p),local=(e,q)=>{const dx=q[0]-e.x,dy=q[1]-e.y,c=Math.cos(-(e.rot||0)),s=Math.sin(-(e.rot||0));return[dx*c-dy*s,dx*s+dy*c]};
  if(msel&&!msel.dot){const e=msel,b=boxOf(e),hs=hand(e,b),i=near(hs,a,24/MV.s),o={w:e.w,x:e.x,y:e.y,rot:e.rot||0},back={end:changed,cancel(){Object.assign(e,o);mockDraw()}};
    // на дрібній деталі дотик ближче до середини означає «перетягнути»
    if(i===4)return{...back,move(q){const c=at(q);let r=o.rot+Math.atan2(c[1]-o.y,c[0]-o.x)-Math.atan2(a[1]-o.y,a[0]-o.x);const n=Math.round(r/(Math.PI/2))*(Math.PI/2);if(Math.abs(r-n)<.05)r=n;e.rot=r;mockDraw()}};
    if(i>=0&&Math.hypot(hs[i][0]-a[0],hs[i][1]-a[1])<Math.hypot(e.x-a[0],e.y-a[1])){const[sx,sy]=[[-1,-1],[1,-1],[1,1],[-1,1]][i],g0=local(e,a);
      return{...back,move(q){const l=local(o,at(q)),dx=(l[0]-g0[0])*sx,dy=(l[1]-g0[1])*sy,w=clamp(o.w*(1+(dx*b.w+dy*b.h)/(b.w*b.w+b.h*b.h)),30,900),k=w/o.w,lx=sx*b.w*(k-1)/2,ly=sy*b.h*(k-1)/2,c=Math.cos(o.rot),s=Math.sin(o.rot);e.w=w;e.x=o.x+lx*c-ly*s;e.y=o.y+lx*s+ly*c;mockDraw()}}}}
  const lv=e=>e.ring?2:e.off?1:0,found=[...M.els].sort((p_,q)=>lv(p_)-lv(q)).reverse().find(e=>{const b=boxOf(e),l=local(e,a);return Math.abs(l[0])<b.w/2&&Math.abs(l[1])<b.h/2});
  if(!found)return{end(){msel=null;mockBar();mockDraw()}};
  const o={x:found.x,y:found.y};msel=found;mockBar();mockDraw();return{move(q){const c=at(q);found.x=o.x+c[0]-a[0];found.y=o.y+c[1]-a[1];mockDraw()},end:changed,cancel(){Object.assign(found,o);mockDraw()}}}});
new ResizeObserver(()=>{if(M){mockFit();mockDraw()}}).observe(mc);
$('#mback').onclick=closeMock;$('#mname').onchange=e=>{M.name=e.target.value.trim()||M.name;saveMocks()};
const beforeMockBack=window.goBack;window.goBack=()=>{if(!ovs.length&&!E&&M){if(msel){msel=null;mockBar();mockDraw()}else closeMock();return true}return beforeMockBack()};
$('#nav').insertBefore(h('button',{id:'nmock',onclick:mockList},'📘 Макет'),$('#npages'));
