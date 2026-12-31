'use strict';
/* Гардероб Pro: той самий рушій, що й у app.js, з простішим шляхом «додав → готово» */

/* ---------- лінії тіла ляльки ----------
   Частки від картинки ляльки: шия, талія, коліна (по висоті); центр, голова, стопи (по ширині) */
function detectBody(c){const k=Math.min(1,600/c.height),t=mk(c.width*k,c.height*k),x=t.getContext('2d');x.drawImage(c,0,0,t.width,t.height);
  const w=t.width,H=t.height,d=x.getImageData(0,0,w,H).data,on=(X,Y)=>d[(Y*w+X)*4+3]>60;
  let sx=0,n=0;for(let y=0;y<H*.2;y++)for(let X=0;X<w;X++)if(on(X,y)){sx+=X;n++}const cx=n?Math.round(sx/n):w>>1;
  const run=y=>{if(!on(cx,y))return 0;let a=cx,b=cx;while(a>0&&on(a-1,y))a--;while(b<w-1&&on(b+1,y))b++;return b-a+1};
  const narrow=(a,b,def)=>{let best=def,m=1e9;for(let y=Math.round(H*a);y<H*b;y++){const r=run(y);if(r>2&&r<m){m=r;best=y/H}}return best};
  const neck=narrow(.14,.34,.22),waist=narrow(Math.max(.36,neck+.14),.5,.43);
  let crotch=.53;for(let y=Math.round(H*.45);y<H*.7;y++)if(!on(cx,y)){crotch=y/H;break}
  const span=(a,b)=>{let l=w,r=0;for(let y=Math.round(H*a);y<H*b;y++)for(let X=0;X<w;X++)if(on(X,y)){if(X<l)l=X;if(X>r)r=X}return r>l?(r-l+1)/w:.4};
  let head=0;for(let y=0;y<H*neck*.8;y++)head=Math.max(head,run(y)/w);
  const hip=Math.min(.75,run(Math.round(H*(crotch-.04)))/w)||.45;return{hip,cx:cx/w,neck,waist,knee:crotch+(1-crotch)*.42,head:head||.4,feet:span(.95,1)}}
async function bodyOf(d){if(!d.a){d.a=detectBody(await asset(d.img));await put('items',d.id,d)}return d.a}

// дві «ноги» внизу речі: штани чи шорти
function twoLegs(c){const w=c.width,H=c.height,d=c.getContext('2d').getImageData(0,(H*.88)|0,w,1).data;let runs=0,len=0;for(let x=0;x<=w;x++){const f=x<w&&d[x*4+3]>60;if(f)len++;else{if(len>w*.12)runs++;len=0}}return runs===2&&d[(w>>1)*4+3]<=60}

// спідниця чи сукня: донизу помітно ширша, ніж угорі
function flares(c){const w=c.width,d=c.getContext('2d').getImageData(0,0,w,c.height).data,row=f=>{const y=(c.height*f)|0;let n=0;for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>60)n++;return n};return row(.9)>row(.1)*1.5&&row(.9)>w*.7}

// місце й розмір речі на ляльці, у частках її зросту
function placeOn(dollIt,a,sec,c){const asp=c.width/c.height,tall=1/asp,dw=dollIt.w,cx=(a.cx-.5)*dw,max=dw*1.3;let y0,h,w;
  const span=(top,bottom)=>{y0=top;h=bottom-top;w=h*asp;if(w>max){w=max;h=w/asp}};
  // ширину можна трохи підтиснути під фігуру, не спотворюючи річ
  const narrow=t=>{w=clamp(t,w*.72,w*1.12)};
  if(sec==='top'){span(a.neck+.012,a.waist+.1);narrow(dw*1.08)}
  else if(sec==='dress')span(a.neck+.012,tall>1.9?.96:a.knee);
  else if(sec==='outer')span(a.neck-.02,a.knee+.04);
  else if(sec==='bot'){const legs=twoLegs(c);span(a.waist-.01,legs?(tall>1.25?.975:(a.waist+a.knee)/2+.04):a.knee-.01);if(legs)narrow((a.hip||.45)*dw*1.6)}
  else if(sec==='shoes'){w=a.feet*dw*1.15;h=w/asp;y0=1.005-h}
  else{w=a.head*dw*.8;h=w/asp;if(h>.2){h=.2;w=h*asp}y0=-.015}
  return{dx:cx,dy:y0+h/2-.5,w,h}}

/* ---------- вирізання ---------- */
// сам прибирає рівний фон; повертає, що вийшло: clear | cut | busy
function autoCut(src,tol){const c=mk(src.width,src.height);c.getContext('2d').drawImage(src,0,0);const b=borderInfo(c);
  if(b.clear)return{c,how:'clear'};if(!b.flat)return{c,how:'busy'};floodBg(c,b.seeds,b.ref,b.vivid?60:tol,b.vivid);return{c,how:'cut'}}
// окремі речі на картинці; пару взуття лишає разом
function findPieces(c){const{lab,res}=comps(c),mx=Math.max(0,...res.map(r=>r.n)),big=res.filter(r=>r.n>Math.max(mx*.02,150)).sort((a,b)=>b.n-a.n).slice(0,30);
  const g=big.map(r=>({ids:[r.id],x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1,n:r.n,pair:false}));
  for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){const a=g[i],b=g[j];if(!a||!b||a.pair||b.pair)continue;
    const wa=a.x1-a.x0,ha=a.y1-a.y0,hb=b.y1-b.y0,gap=Math.max(b.x0-a.x1,a.x0-b.x1),ov=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);
    if(ha<c.height*.22&&hb<c.height*.22&&ov>.7*Math.min(ha,hb)&&gap<wa*.7&&Math.min(a.n,b.n)>.6*Math.max(a.n,b.n)){a.ids.push(...b.ids);a.x0=Math.min(a.x0,b.x0);a.y0=Math.min(a.y0,b.y0);a.x1=Math.max(a.x1,b.x1);a.y1=Math.max(a.y1,b.y1);a.n+=b.n;a.pair=true;g[j]=null}}
  const list=g.filter(Boolean),W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data,big1=Math.max(1,...list.map(p=>p.n));
  return list.map(p=>{const b={x:Math.max(0,p.x0-1),y:Math.max(0,p.y0-1)};b.w=Math.min(W,p.x1+2)-b.x;b.h=Math.min(H,p.y1+2)-b.y;const ids=new Set(p.ids),o=mk(b.w,b.h),ox=o.getContext('2d'),im=ox.createImageData(b.w,b.h);
    for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const i=(y+b.y)*W+x+b.x,l=lab[i];if(ids.has(l)||(!l&&d[i*4+3]&&[i-1,i+1,i-W,i+W].some(j=>ids.has(lab[j])))){const k=(y*b.w+x)*4;for(let q=0;q<4;q++)im.data[k+q]=d[i*4+q]}}
    ox.putImageData(im,0,0);const tall=b.h/b.w,sec=p.pair?'shoes':twoLegs(o)?'bot':(list.length>1&&p.n<big1*.22)?'acc':tall>1.35||(tall>1.1&&flares(o))?'dress':'top';
    return{c:o,x:b.x,y:b.y,sec,use:true}})}

/* ---------- майстер додавання ---------- */
let ADD='clothes';
const pick=kind=>{ADD=kind;$('#pick').multiple=kind!=='doll';$('#pick').click()};
function addSheet(){if(!dolls('f').length&&!dolls('m').length)return pick('doll');
  const big=(t,s,f)=>{const b=h('button',{onclick:()=>{c();f()}},h('b',{},t),h('small',{},s));b.className='big';return b};
  const c=sheet('Що додати?',[big('👗 Одяг і речі','Можна кілька картинок одразу. Фон приберу, речі розділю й одягну.',()=>pick('clothes')),big('🧍 Нову ляльку','Фігура на весь зріст, спереду.',()=>pick('doll')),big('✨ Промпт для ШІ','Текст, щоб згенерувати ляльку чи набір одягу.',aiSheet)])}

const busy=t=>{const o=h('div',{class:'wait'},h('div',{},t));document.body.append(o);return()=>o.remove()};
const tick=()=>new Promise(r=>setTimeout(r,30));

importBlobs=async function(bs){const imgs=[];for(const b of bs){try{imgs.push(await blobCanvas(b))}catch(e){toast('Цей файл не відкрився як картинка')}}if(!imgs.length)return;
  if(ADD==='page')return pageAddImages(imgs);if(ADD==='bg')return pageSetBg(imgs[0]);
  if(ADD==='doll')return newDoll(imgs[0]);return reviewClothes(imgs)};

async function newDoll(src){const off=busy('Готую ляльку…');await tick();const r=autoCut(src,26),bb=bbox(r.c);off();if(!bb)return toast('На картинці нічого не лишилося');
  const c=crop(r.c,bb),nm=h('input',{type:'text',value:'Лялька '+(dolls('f').length+dolls('m').length+1)}),pv=h('img',{src:c.toDataURL(),class:'preview',alt:'Нова лялька'});
  const save=async()=>{close();const it={id:uid(),name:nm.value.trim()||'Лялька',g:'f',sec:'doll',d:null,img:await addAsset(c),o:await addAsset(src),ox:bb.x,oy:bb.y,w:c.width/c.height,h:1,dx:0,dy:0,rot:0,flip:false,t:Date.now(),a:detectBody(c)};
    await put('items',it.id,it);items.push(it);await pickDoll(it);linesSheet(it)};
  const close=sheet('Нова лялька',[pv,r.how==='busy'&&hint('Фон строкатий, я його не прибрав. Після збереження торкніться ляльки в меню «Ще» → «Виправити вирізку».'),lab('Ім’я',nm)],[btn('Зберегти',save,1)])}

async function reviewClothes(srcs){if(!curDoll()){const a=[...dolls('f'),...dolls('m')];if(!a.length){toast('Спершу додайте ляльку');return}await pickDoll(a[0])}
  let tol=26,pieces=[];const box=h('div',{class:'pieces'}),note=hint('');
  const run=async()=>{const off=busy('Вирізаю речі…');await tick();pieces=[];let busyN=0;for(const src of srcs){const r=autoCut(src,tol);if(r.how==='busy'){busyN++;pieces.push({src,c:src,x:0,y:0,sec:'top',use:true,busy:true})}else for(const p of findPieces(r.c))pieces.push({...p,src})}off();
    note.textContent=`Знайдено речей: ${pieces.length}.`+(busyN?' Там, де фон строкатий, вирізати треба вручну: відкриється редактор.':' Перевірте розділ під кожною.');
    box.replaceChildren(...pieces.map(p=>{const s=secSel(p.sec,true);s.onchange=()=>p.sec=s.value;const chk=h('input',{type:'checkbox',checked:true,'aria-label':'Додати',onchange:e=>{p.use=e.target.checked;card.classList.toggle('no',!p.use)}});const card=h('div',{class:'piece'},chk,h('img',{src:p.c.toDataURL(),alt:''}),s);return card}))};
  const tl=h('input',{type:'range',min:6,max:80,value:tol,'aria-label':'Сила вирізання',onchange:e=>{tol=+e.target.value;run().catch(fail)}});
  const close=sheet('Перевірте речі',[note,box,lab('Лишився фон — вправо, з’їло річ — вліво',tl)],[btn('Зберегти й одягнути',async()=>{const chosen=pieces.filter(p=>p.use);if(!chosen.length)return toast('Не вибрано жодної речі');close();await keep(chosen)},1)]);
  await run()}

async function keep(list){const d=items.find(i=>i.id===curDoll()),a=await bodyOf(d),off=busy('Складаю гардероб…');await tick();const origs=new Map(),made=[];
  try{for(const p of list){if(!origs.has(p.src))origs.set(p.src,await addAsset(p.src));const n=items.filter(i=>i.sec===p.sec&&mine(i)).length+1;
      const it={id:uid(),name:secName(p.sec)+' '+n,g:G,sec:p.sec,d:d.id,img:await addAsset(p.c),o:origs.get(p.src),ox:p.x,oy:p.y,...placeOn(d,a,p.sec,p.c),rot:0,flip:false,t:Date.now()+made.length};await put('items',it.id,it);items.push(it);made.push({it,p})}
    const seen=new Set(),dress=made.some(m=>m.it.sec==='dress');for(const m of made){if(m.p.busy||seen.has(m.it.sec)||(dress&&(m.it.sec==='top'||m.it.sec==='bot')))continue;seen.add(m.it.sec);await wear(m.it,false,false)}}finally{off()}
  tab=made[0].it.sec;sel=null;done();fit();const bad=made.find(m=>m.p.busy);
  if(bad){await wear(bad.it);sel=L().find(l=>l.item===bad.it.id)?.id||null;ui();if(sel)await openEd('bg');return toast('Виріжте річ вручну, потім «✓» і «Запам’ятати місце»')}
  toast('Додано речей: '+made.length+'. Торкніться речі, щоб поправити')}

/* ---------- лінії на ляльці ---------- */
async function linesSheet(it){const c=await asset(it.img),a={...await bodyOf(it)},cv_=h('canvas',{class:'lines'}),H=520,k=H/c.height;cv_.height=H;cv_.width=Math.max(220,Math.round(c.width*k)+120);const x=cv_.getContext('2d'),ox=(cv_.width-c.width*k)/2;
  const L_=[['neck','Шия','#d6336c'],['waist','Талія','#7048e8'],['knee','Коліна','#1c7ed6']];
  const draw=()=>{x.clearRect(0,0,cv_.width,H);x.drawImage(c,ox,0,c.width*k,H);x.font='600 15px Roboto,sans-serif';for(const[key,t,col]of L_){const y=a[key]*H;x.strokeStyle=x.fillStyle=col;x.lineWidth=3;x.beginPath();x.moveTo(0,y);x.lineTo(cv_.width,y);x.stroke();x.fillText(t,4,y-6)}};
  let cur=null;const Y=e=>{const r=cv_.getBoundingClientRect();return(e.clientY-r.top)/r.height};
  cv_.onpointerdown=e=>{cv_.setPointerCapture(e.pointerId);cur=L_.map(l=>l[0]).sort((p,q)=>Math.abs(a[p]-Y(e))-Math.abs(a[q]-Y(e)))[0]};
  cv_.onpointermove=e=>{if(!cur)return;a[cur]=clamp(Y(e),.03,.97);draw()};cv_.onpointerup=cv_.onpointercancel=()=>cur=null;draw();
  const close=sheet('Де в ляльки шия, талія й коліна',[hint('Перетягніть лінії. За ними нові речі самі стають на місце.'),cv_],[btn('Готово',async()=>{it.a=a;await put('items',it.id,it);close();toast('Тепер додайте одяг кнопкою «＋»')},1)])}

/* ---------- ляльки вгорі ---------- */
async function pickDoll(d){if(G!==d.g){G=d.g;sel=null;await need()}if(curDoll()!==d.id)await wear(d);sel=null;if(tab==='doll')tab='top';ui();fit();redraw()}
function dollMenu(d){const nm=h('input',{type:'text',value:d.name});const c=sheet('Лялька',[lab('Ім’я',nm),h('div',{class:'stack'},btn('Лінії: шия, талія, коліна',()=>{c();return linesSheet(d)}),btn('Виправити вирізку',async()=>{c();await pickDoll(d);const l=doll();sel=l.id;ui();await openEd('bg')}),btn('Видалити ляльку',()=>{c();ask('Видалити «'+d.name+'»? Її речі залишаться.','Видалити',async()=>{await rm('items',d.id);items=items.filter(x=>x!==d);for(const[s,l]of[['items',items],['sets',sets]])for(const q of l)if(q.d===d.id){q.d=null;await put(s,q.id,q)}D().layers=L().filter(x=>x.item!==d.id);done()})}))],[btn('Зберегти',async()=>{d.name=nm.value.trim()||d.name;await put('items',d.id,d);c();done()},1)])}

/* ---------- екран ---------- */
const baseUI=ui;
ui=function(){baseUI();proUI()};
function proUI(){const all=[...dolls('f'),...dolls('m')].sort((a,b)=>a.t-b.t),cur=curDoll();
  $('#dolls').replaceChildren(...all.map(d=>{const b=h('button',{onclick:()=>{if(d.id===cur)return dollMenu(d);pickDoll(d).catch(fail)},'aria-label':d.name},thumb(d.img),h('span',{},d.name));b.className='who'+(d.id===cur?' on':'');return b}));
  $('#welcome').hidden=!!all.length||L().length>0;
  const on=$('#dolls .on');if(on)on.scrollIntoView({inline:'nearest',block:'nearest'});
  [...$('#tabs').children].forEach((b,i)=>b.hidden=SEC[i][0]==='doll');if(tab==='doll'){tab='top';return ui()}
  const l=S(),tb=$('#tools');tb.hidden=!l||!!W;if(!l||W)return;
  const T=(i,t,f,c)=>{const b=h('button',{onclick:()=>Promise.resolve(f()).catch(fail)},ic(i),t);if(c)b.className=c;return b};
  const it=items.find(i=>i.id===l.item),isDoll=l.sec==='doll';
  tb.replaceChildren(...[!isDoll&&T('hang',it?'Запам’ятати місце':'У гардероб',()=>it?remember(l,it):saveSheet([l]),'main'),!l.lock&&T('warp','Підігнати',()=>startWarp(),'main'),T('cut','Вирізати',()=>openEd('bg')),!l.lock&&T('flip','Дзеркало',act.flip),!isDoll&&T('del','Зняти',act.del,'warn'),T('menu','Ще',()=>moreSheet(l,it))].filter(Boolean))}
async function remember(l,it){const n=toItem(l,it.id,it.name,it.sec);Object.assign(it,n,{t:it.t});await put('items',it.id,it);done();toast('Запам’ятав: річ одягатиметься саме так')}
function moreSheet(l,it){const b=(t,f)=>btn(t,()=>{c();return f()});
  const c=sheet(l.name||'Ще',h('div',{class:'stack'},it&&l.sec!=='doll'&&b('Назва, розділ, чия річ',()=>cardMenu(it,false)),b('Зберегти на пристрій',()=>itemSheet(ofLayer(l))),b('Розділити на окремі речі',act.split),b('Об’єднати з іншою',act.merge),b('Копія на сцені',act.dup),b('Вище',()=>act.z(1)),b('Нижче',()=>act.z(-1)),b(l.lock?'Відімкнути':'Замкнути',act.lock)))}
function proMenu(){const mi=(t,s,f)=>{const b=h('button',{onclick:()=>{c();Promise.resolve(f()).catch(fail)}},h('span',{},t,s&&h('small',{},s)));b.className='mi';return b};
  const c=sheet('Меню',[mi('Поділитися образом','Картинка ляльки в одязі',async()=>send(await lookPng(),'obraz.png','share')),mi('Зберегти образ без фону','PNG-картинка без білого тла',async()=>send(await lookPng(null,true),'obraz.png','save')),mi('Зберегти образ як комплект','',()=>saveSheet(L().filter(x=>x.sec!=='doll'&&!x.hide),true)),mi('Роздягти ляльку','',()=>{mark();D().layers=L().filter(x=>x.sec==='doll');sel=null;done()}),mi('Шари','',layersSheet),mi('Зріст ляльки',D().H+' мм',heightSheet),mi('Промпт для ШІ','',aiSheet),mi('Резервна копія','Усе в один файл',()=>backup('save')),mi('Відновити з копії','Сюди ж переносять гардероб із версії 0.5',()=>$('#pickb').click())])}

/* ---------- сторінки А4 ---------- */
let PG=null,psel=null,PV={s:2,x:0,y:0},praf=0;const pc=$('#pc');
const savePages=()=>put('kv','pages',PAGES).catch(fail);
const pageAssets=()=>PAGES.flatMap(p=>[p.bg,...p.els.map(e=>e.img)]).filter(Boolean);
function pagesSheet(){const c=sheet('Сторінки А4',[hint('Обкладинка, кімната, дзеркало з полицями: фон на весь аркуш, а зверху речі в справжньому розмірі.'),h('div',{class:'pglist'},PAGES.map(p=>{const t=h('canvas',{width:105,height:149});loadPage(p).then(()=>renderPage(p,t.getContext('2d'),.5));const b=h('button',{onclick:()=>{c();openPage(p).catch(fail)}},t,h('span',{},p.name));return b}))],[btn('＋ Нова сторінка',()=>{c();const p={id:uid(),name:'Сторінка '+(PAGES.length+1),bg:null,els:[]};PAGES.push(p);savePages();return openPage(p)},1)])}
const loadPage=p=>Promise.all([p.bg,...p.els.map(e=>e.img)].filter(Boolean).map(asset));
function renderPage(p,x,k,clear){if(!clear){x.fillStyle='#fff';x.fillRect(0,0,210*k,297*k)}x.imageSmoothingQuality='high';const bg=p.bg&&A.get(p.bg);
  if(bg){const s=Math.max(210/bg.width,297/bg.height);x.save();x.beginPath();x.rect(0,0,210*k,297*k);x.clip();x.drawImage(bg,(210-bg.width*s)/2*k,(297-bg.height*s)/2*k,bg.width*s*k,bg.height*s*k);x.restore()}
  for(const e of p.els){if(e.text!=null){x.font=`700 ${e.h*k}px Roboto,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=e.h*k*.18;x.strokeStyle='#fff';x.strokeText(e.text,e.x*k,e.y*k);x.fillStyle='#8a2c6b';x.fillText(e.text,e.x*k,e.y*k);e.w=x.measureText(e.text).width/k;x.textAlign='left';x.textBaseline='alphabetic'}
    else{const c=A.get(e.img);if(c)x.drawImage(c,(e.x-e.w/2)*k,(e.y-e.h/2)*k,e.w*k,e.h*k)}}}
function pageDraw(){if(!praf)praf=requestAnimationFrame(()=>{praf=0;if(!PG)return;const[w,H,k]=size(pc),x=pc.getContext('2d');x.setTransform(k,0,0,k,0,0);x.fillStyle='#e9e2ee';x.fillRect(0,0,w,H);x.save();x.translate(PV.x,PV.y);renderPage(PG,x,PV.s);
  const e=psel;if(e){x.strokeStyle='#d6336c';x.lineWidth=2;x.setLineDash([6,4]);x.strokeRect((e.x-e.w/2)*PV.s,(e.y-e.h/2)*PV.s,e.w*PV.s,e.h*PV.s);x.setLineDash([]);dot(x,[(e.x+e.w/2)*PV.s,(e.y+e.h/2)*PV.s],11,true)}x.restore()})}
function pageBar(){const b=(t,f,p)=>btn(t,f,p);$('#pbar').replaceChildren(...(psel?[b('Вище',()=>{const i=PG.els.indexOf(psel);if(i<PG.els.length-1){PG.els.splice(i,1);PG.els.splice(i+1,0,psel);savePages();pageDraw()}}),b('Копія',()=>{const n={...psel,id:uid(),x:psel.x+8,y:psel.y+8};PG.els.push(n);psel=n;savePages();pageDraw()}),b('Прибрати',()=>{const i=PG.els.indexOf(psel),e=psel;PG.els.splice(i,1);psel=null;savePages();pageBar();pageDraw();toast('Прибрано','Повернути',()=>{PG.els.splice(i,0,e);savePages();pageDraw()})}),b('Готово',()=>{psel=null;pageBar();pageDraw()},1)]
  :[b('Фон',()=>pick('bg')),b('Речі',fromWardrobe),b('Фото',()=>pick('page')),b('Напис',addText),b('Зберегти',exportPage,1)]))}
async function openPage(p){await loadPage(p);PG=p;psel=null;$('#pg').classList.add('on');$('#pname').value=p.name;pageBar();const r=pc.getBoundingClientRect(),s=Math.min((r.width-16)/210,(r.height-16)/297);PV={s,x:(r.width-210*s)/2,y:(r.height-297*s)/2};pageDraw()}
function closePage(){PG=null;psel=null;$('#pg').classList.remove('on');ADD='clothes';savePages();pagesSheet()}
function addEl(e){PG.els.push(e);psel=e;savePages();pageBar();pageDraw()}
async function pageSetBg(c){if(!PG)return;PG.bg=await addAsset(c);await savePages();pageDraw()}
async function pageAddImages(imgs){for(const src of imgs){const r=autoCut(src,26),bb=bbox(r.c);if(!bb)continue;const c=crop(r.c,bb),w=Math.min(90,c.width/c.height*90),img=await addAsset(c);addEl({id:uid(),img,x:105,y:148,w,h:w*c.height/c.width})}}
function fromWardrobe(){const list=items.slice().sort((a,b)=>b.t-a.t);if(!list.length)return toast('Гардероб порожній');
  const c=sheet('Покласти на сторінку',h('div',{class:'grid'},list.map(i=>h('button',{onclick:()=>{c();asset(i.img).then(im=>{const H=heightOf(i);let ht=i.h*H,w=i.w*H;const k=Math.min(1,200/w,287/ht);addEl({id:uid(),img:i.img,x:105,y:148,w:w*k,h:ht*k});if(k<1)toast('Річ більша за аркуш, зменшив')}).catch(fail)}},thumb(i.img),h('span',{},i.name)))))}
function addText(){const i=h('input',{type:'text',placeholder:'Наприклад «Цей світ належить»'});const c=sheet('Напис',lab('Текст',i),[btn('Додати',()=>{const t=i.value.trim();if(!t)return;c();addEl({id:uid(),text:t,x:105,y:270,w:80,h:10})},1)])}
function exportPage(){const make=clear=>{const k=300/25.4,c=mk(210*k,297*k);renderPage(PG,c.getContext('2d'),k,clear===true);return c},nm=(PG.name||'storinka').replace(/[\\/:*?"<>|.]+/g,' ').trim()||'storinka';
  const doc=()=>pdf([{render:make}],LINE),b=(t,f,p)=>btn(t,async()=>{c();const off=busy('Готую аркуш…');await tick();try{await f()}finally{off()}},p);
  const c=sheet('Зберегти сторінку',[hint('Друкуйте в масштабі 100 %.'),h('div',{class:'stack'},b('Друк',async()=>send(await doc(),nm+'.pdf','print'),1),b('PDF у файл',async()=>send(await doc(),nm+'.pdf','save')),b('Картинка PNG',async()=>send(await withDpi(await toBlob(make()),300),nm+'.png','save')),b('PNG без білого фону',async()=>send(await withDpi(await toBlob(make(true)),300),nm+'.png','save')),b('Поділитися',async()=>send(await doc(),nm+'.pdf','share')),b('Видалити сторінку',()=>ask('Видалити «'+PG.name+'»?','Видалити',()=>{PAGES=PAGES.filter(x=>x!==PG);closePage()})))])}
gestures(pc,{min:.5,max:12,view:()=>PV,draw:pageDraw,start(p){const at=q=>[(q[0]-PV.x)/PV.s,(q[1]-PV.y)/PV.s],a=at(p),e=psel;
  if(e&&Math.hypot(p[0]-PV.x-(e.x+e.w/2)*PV.s,p[1]-PV.y-(e.y+e.h/2)*PV.s)<26){const o={...e};return{move(q){const b=at(q),k=Math.max(.08,Math.max((b[0]-o.x+o.w/2)/o.w,(b[1]-o.y+o.h/2)/o.h));e.w=o.w*k;e.h=o.h*k;e.x=o.x-o.w/2+e.w/2;e.y=o.y-o.h/2+e.h/2;pageDraw()},end:savePages}}
  const hit_=[...P.els].reverse().find(q=>Math.abs(a[0]-q.x)<q.w/2&&Math.abs(a[1]-q.y)<q.h/2);
  if(!hit_)return panning(PV,p,pageDraw,()=>{psel=null;pageBar();pageDraw()});
  const o={x:hit_.x,y:hit_.y};psel=hit_;pageBar();pageDraw();return{move(q){const b=at(q);hit_.x=o.x+b[0]-a[0];hit_.y=o.y+b[1]-a[1];pageDraw()},end:savePages,cancel(){Object.assign(hit_,o);pageDraw()}}}});
$('#pback').onclick=closePage;$('#pname').onchange=e=>{PG.name=e.target.value.trim()||PG.name;savePages()};

/* ---------- кнопки ---------- */
const baseBack=window.goBack;window.goBack=()=>{if(!ovs.length&&!E&&PG){closePage();return true}return baseBack()};
for(const n of['menu'])$('#'+n).onclick=proMenu;
$('#nadd').onclick=addSheet;$('#nprint').onclick=()=>printSheet().catch(fail);$('#npages').onclick=pagesSheet;$('#wadd').onclick=()=>pick('doll');

/* ---------- без поділу на дівчаток і хлопчиків; у кожної ляльки свій зріст ---------- */
async function unify(){let moved=false;for(const[s,l]of[['items',items],['sets',sets]])for(const o of l)if(o.g!=='f'){o.g='f';moved=true;await put(s,o.id,o)}if(G!=='f'){G='f';await need();moved=true}if(moved){fit();done()}}
const heightOf=i=>{const d=items.find(x=>x.id===(i.sec==='doll'?i.id:i.d));return d&&d.mm||docs.f.H};
ofItem=i=>{const H=heightOf(i);return{img:i.img,iw:i.w*H,ih:i.h*H,rot:i.rot||0,flip:i.flip,name:i.name}};
const baseWear=wear;
wear=function(it,quiet,keep){if(it.sec==='doll'){const v=it.mm||180,k=v/D().H;if(k!==1){const b=base();D().H=v;for(const l of L()){l.w*=k;l.h*=k;l.x=b.x+(l.x-b.x)*k;l.y=b.y+(l.y-b.y)*k}}}return baseWear(it,quiet,keep)};
const baseHeight=heightSheet;
heightSheet=function(){const d=items.find(i=>i.id===curDoll()),i=h('input',{type:'number',value:D().H,min:60,max:270,inputMode:'numeric'});if(!d)return baseHeight();
  const c=sheet('Зріст ляльки «'+d.name+'»',[lab('Міліметри, від 60 до 270',i),hint('Одяг цієї ляльки зміниться разом із нею.')],[btn('Застосувати',async()=>{d.mm=clamp(Math.round(+i.value)||180,60,270);await put('items',d.id,d);const k=d.mm/D().H,b=base();mark();D().H=d.mm;for(const l of L()){l.w*=k;l.h*=k;l.x=b.x+(l.x-b.x)*k;l.y=b.y+(l.y-b.y)*k}c();fit();done()},1)])};
const uiNoSplit=ui;ui=function(){uiNoSplit();if(items.some(i=>i.g!=='f'))unify().catch(fail)};
