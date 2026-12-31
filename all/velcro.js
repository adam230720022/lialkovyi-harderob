'use strict';
/* Гардероб Всі: усе з Pro, плюс основа будь-якого виду та друк книжки на липучках */

const baseItem=()=>items.find(i=>i.id===curDoll());
const isThing=d=>!!d&&d.kind==='thing';
SEC.splice(SEC.findIndex(s=>s[0]==='set'),0,['part','Деталі']);RANK.part=7;

/* ---------- нова основа: машина, ліжко, звірятко… ---------- */
async function newBase(src){const off=busy('Готую основу…');await tick();const r=autoCut(src,26),bb=bbox(r.c);off();if(!bb)return toast('На картинці нічого не лишилося');
  const c=crop(r.c,bb),asp=c.width/c.height,nm=h('input',{type:'text',value:'Основа '+(items.filter(isThing).length+1)}),pv=h('img',{src:c.toDataURL(),class:'preview',alt:'Нова основа'});
  const size=h('input',{type:'number',min:30,max:270,inputMode:'numeric',value:Math.max(30,Math.round(Math.min(150,190/asp)))});
  const save=async()=>{close();const it={id:uid(),name:nm.value.trim()||'Основа',kind:'thing',g:'f',sec:'doll',d:null,img:await addAsset(c),o:await addAsset(src),ox:bb.x,oy:bb.y,w:asp,h:1,dx:0,dy:0,rot:0,flip:false,t:Date.now(),mm:clamp(Math.round(+size.value)||150,30,270)};
    await put('items',it.id,it);items.push(it);await pickDoll(it);tab='part';ui();toast('Тепер додайте деталі кнопкою «＋»')};
  const close=sheet('Нова основа',[pv,r.how==='busy'&&hint('Фон строкатий, я його не прибрав. Після збереження: «Ще» → «Вирізати».'),lab('Назва',nm),lab('Висота на папері, мм',size)],[btn('Зберегти',save,1)])}

const proImport=importBlobs;
importBlobs=async function(bs){if(ADD!=='thing')return proImport(bs);let c;try{c=await blobCanvas(bs[0])}catch(e){return toast('Цей файл не відкрився як картинка')}return newBase(c)};

addSheet=function(){const big=(t,s,f)=>{const b=h('button',{onclick:()=>{c();f()}},h('b',{},t),h('small',{},s));b.className='big';return b};
  const d=baseItem(),any=items.some(i=>i.sec==='doll');
  const c=sheet('Що додати?',[any&&big(isThing(d)?'🧩 Деталі':'👗 Одяг і речі','Для «'+(d?d.name:'основи')+'». Можна кілька картинок одразу: фон приберу, речі розділю.',()=>pick('clothes')),
    big('🧍 Ляльку','Фігура на весь зріст, спереду.',()=>pick('doll')),big('🚗 Іншу основу','Машина, ліжко, звірятко, будь-який предмет, на який чіпляти деталі.',()=>pick('thing')),big('✨ Промпт для ШІ','Текст, щоб згенерувати ляльку чи набір одягу.',aiSheet)])};
$('#nadd').onclick=()=>addSheet();
$('#welcome').replaceChildren(h('b',{},'Почнімо з основи'),h('span',{},'Це лялька, машина, ліжко чи звірятко: те, на що дитина чіплятиме деталі.'),h('button',{id:'wadd',onclick:()=>addSheet()},'＋ Додати'));

/* ---------- деталі для предметів: без розділів одягу й без ліній тіла ---------- */
const proFind=findPieces;const findPiecesPlain=proFind;
findPieces=function(c){const thing=isThing(baseItem());NOPAIR=thing;try{const a=proFind(c);if(thing)for(const p of a)p.sec='part';return a}finally{NOPAIR=false}};
const proKeep=keep;
keep=async function(list){const d=baseItem();if(!isThing(d))return proKeep(list);const off=busy('Розкладаю деталі…');await tick();const origs=new Map(),made=[],H=d.mm;
  try{const f=.4*H*Math.sqrt(Math.max(1,d.w))/Math.max(...list.map(p=>Math.max(p.c.width,p.c.height))),n0=items.filter(i=>i.sec==='part'&&i.d===d.id).length,cols=Math.min(3,list.length),rows=Math.ceil(list.length/cols);
    for(let i=0;i<list.length;i++){const p=list[i];if(!origs.has(p.src))origs.set(p.src,await addAsset(p.src));
      const it={id:uid(),name:'Деталь '+(n0+i+1),g:G,sec:'part',d:d.id,img:await addAsset(p.c),o:origs.get(p.src),ox:p.x,oy:p.y,w:p.c.width*f/H,h:p.c.height*f/H,
        dx:(i%cols-(cols-1)/2)*.32*Math.min(d.w,1.6),dy:((i/cols|0)-(rows-1)/2)*Math.min(.3,.8/rows),rot:0,flip:false,t:Date.now()+i};
      await put('items',it.id,it);items.push(it);made.push(it)}
    for(const it of made)await wear(it,true,true)}finally{off()}
  tab='part';sel=null;done();fit();toast('Розставте деталі по місцях: там будуть липучки')};

// куди перетягнули деталь, там вона й лишається (і там буде липучка)
const proDone=done;
done=function(){for(const l of L()){if(l.sec!=='part'||!l.item||l.aside)continue;const it=items.find(i=>i.id===l.item),b=base(),H=D().H;if(!it||it.d!==curDoll())continue;
    const n={dx:(l.x-b.x)/H,dy:(l.y-b.y)/H,w:l.w/H,h:l.h/H,rot:l.rot,flip:l.flip,img:l.img,o:l.o||null,ox:l.ox|0,oy:l.oy|0};
    if(Object.keys(n).some(k=>it[k]!==n[k])){Object.assign(it,n);put('items',it.id,it).catch(fail)}}proDone()};

const proDollMenu=dollMenu;
dollMenu=function(d){if(!isThing(d))return proDollMenu(d);const nm=h('input',{type:'text',value:d.name});
  const c=sheet('Основа',[lab('Назва',nm),h('div',{class:'stack'},btn('Розмір на папері',()=>{c();heightSheet()}),btn('Виправити вирізку',async()=>{c();const l=doll();sel=l.id;ui();await openEd('bg')}),btn('Видалити основу',()=>{c();ask('Видалити «'+d.name+'»? Її деталі залишаться.','Видалити',async()=>{await rm('items',d.id);items=items.filter(x=>x!==d);for(const[s,l]of[['items',items],['sets',sets]])for(const q of l)if(q.d===d.id){q.d=null;await put(s,q.id,q)}D().layers=L().filter(x=>x.item!==d.id);done()})}))],[btn('Зберегти',async()=>{d.name=nm.value.trim()||d.name;await put('items',d.id,d);c();done()},1)])};
const proHeight=heightSheet;
heightSheet=function(){const d=baseItem();if(!isThing(d))return proHeight();const i=h('input',{type:'number',value:D().H,min:30,max:270,inputMode:'numeric'});
  const c=sheet('Розмір основи «'+d.name+'»',[lab('Висота в міліметрах, від 30 до 270',i),hint('Деталі зміняться разом з основою.')],[btn('Застосувати',async()=>{d.mm=clamp(Math.round(+i.value)||150,30,270);await put('items',d.id,d);const k=d.mm/D().H,b=base();mark();D().H=d.mm;for(const l of L()){l.w*=k;l.h*=k;l.x=b.x+(l.x-b.x)*k;l.y=b.y+(l.y-b.y)*k}c();fit();done()},1)])};

const proScreen=ui;
ui=function(){const thing=isThing(baseItem());proScreen();
  const count=k=>items.filter(i=>i.sec===k&&mine(i)).length,tabs=[...$('#tabs').children];
  SEC.forEach(([k],i)=>{if(!tabs[i]||k==='doll')return;tabs[i].hidden=k==='set'?false:thing?k!=='part'&&!count(k):k==='part'&&!count(k)});
  const i=SEC.findIndex(s=>s[0]===tab);if(tabs[i]&&tabs[i].hidden){tab=thing?'part':'top';ui();return}
  const e=$('#shelf').querySelector('.empty');if(e&&thing&&tab==='part')e.textContent='Деталей ще немає. Натисніть «＋ Додати» → «Деталі».'};

// широкий предмет має вміщатися на екрані і по ширині
const proFit=fit;
fit=function(){proFit();const d=baseItem();if(!isThing(d))return;const r=cv.getBoundingClientRect(),w=d.w*D().H,s=Math.min(V.s,(r.width-40)/(w*1.1));if(s<V.s){const p=base();V.s=s;V.x=r.width/2+8-p.x*s;V.y=r.height/2+10-p.y*s}};

/* ---------- книжка на липучках ---------- */
const BOOK={marks:true,shadow:false,dot:15,edge:3,store:true,memo:true,bg:''};
// точки всередині деталі, куди лягає липучка: найдалі від країв, по одній на кожну окрему частину
function spots(o){const k=2,t=renderItem({...o,turn:false},k,1),w=t.width,H=t.height,d=t.getContext('2d').getImageData(0,0,w,H).data,dist=new Float32Array(w*H);
  for(let i=0;i<w*H;i++)dist[i]=d[i*4+3]>100?1e9:0;
  const relax=(i,j,c)=>{if(dist[j]+c<dist[i])dist[i]=dist[j]+c};
  for(let y=1;y<H-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;relax(i,i-1,1);relax(i,i-w,1);relax(i,i-w-1,1.41);relax(i,i-w+1,1.41)}
  for(let y=H-2;y>0;y--)for(let x=w-2;x>0;x--){const i=y*w+x;relax(i,i+1,1);relax(i,i+w,1);relax(i,i+w+1,1.41);relax(i,i+w-1,1.41)}
  const{lab,res}=comps(t),big=Math.max(0,...res.map(r=>r.n)),parts=res.filter(r=>r.n>Math.max(30,big*.2)).sort((a,b)=>b.n-a.n).slice(0,3);
  const sum=new Map(parts.map(r=>[r.id,[0,0]]));for(let i=0;i<w*H;i++){const s=sum.get(lab[i]);if(s){s[0]+=i%w;s[1]+=i/w|0}}
  const best=new Map();for(let i=0;i<w*H;i++){const r=parts.find(p=>p.id===lab[i]);if(!r)continue;const s=sum.get(r.id),v=dist[i]-.08*Math.hypot(i%w-s[0]/r.n,(i/w|0)-s[1]/r.n),b=best.get(r.id);if(!b||v>b.v)best.set(r.id,{v,i})}
  return{list:[...best.values()].map(({i})=>({x:(i%w+.5-w/2)/k,y:((i/w|0)+.5-H/2)/k,r:dist[i]/k})),
    // відстань до краю в точці (мм відносно центра деталі)
    at:(x,y)=>{const X=Math.round(x*k+w/2),Y=Math.round(y*k+H/2);return X<0||Y<0||X>=w||Y>=H?0:dist[Y*w+X]/k}}}
// на аркуші основи одна липучка обслуговує всі деталі, що чіпляються в те саме місце
function placeMarks(pieces,dot){const marks=[];
  for(const p of[...pieces].sort((a,b)=>a.iw*a.ih-b.iw*b.ih)){p.marks=[];
    for(const s of p.sp.list){const x=p.cx+s.x,y=p.cy+s.y,need=Math.min(dot*.4,s.r*.8);
      let m=marks.filter(m=>!p.marks.includes(m)&&Math.hypot(m.x-x,m.y-y)<dot*1.6&&p.sp.at(m.x-p.cx,m.y-p.cy)>=need).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
      if(!m){m={x,y};marks.push(m)}p.marks.push(m)}}
  marks.sort((a,b)=>a.y-b.y||a.x-b.x).forEach((m,i)=>m.n=i+1);return marks}
const shade=(c,color)=>{const t=mk(c.width,c.height),x=t.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,t.width,t.height);return t};
function drawDot(x,X,Y,r,n){x.save();x.fillStyle='rgba(255,255,255,.85)';x.strokeStyle='#d6336c';x.lineWidth=Math.max(1,r*.09);x.setLineDash([r*.35,r*.22]);x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.stroke();x.setLineDash([]);
  x.fillStyle='#d6336c';x.font=`700 ${r*.95}px Roboto,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(n,X,Y);x.restore()}
function sheetCanvas(dpi,title){const k=dpi/25.4,c=mk(PW*k,PH*k),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';return{c,x,k,title:()=>{if(!title)return;x.fillStyle='#555';x.font=`${3.4*k}px Roboto,sans-serif`;x.textAlign='left';x.textBaseline='alphabetic';x.fillText(title,8*k,6*k)}}}

function basePage(b,pieces,marks,opt){return{render(dpi=300){const s=sheetCanvas(dpi,b.it.name),{x,k}=s;if(opt.page)renderPage(opt.page,x,k);
  x.save();x.translate(PW/2*k,PH/2*k);if(b.turn)x.rotate(Math.PI/2);
  x.drawImage(b.c,-b.w/2*k,-b.h/2*k,b.w*k,b.h*k);
  if(opt.shadow){x.globalAlpha=.16;for(const p of pieces){const t=renderItem({...p,turn:false},Math.min(k,6),0);x.drawImage(shade(t,'#000'),(p.cx-p.w/2)*k,(p.cy-p.h/2)*k,p.w*k,p.h*k)}x.globalAlpha=1}
  if(opt.marks)for(const m of marks)drawDot(x,m.x*k,m.y*k,opt.dot/2*k,m.n);x.restore();s.title();return s.c}}}

function storePages(list,opt){const ob=list.map(p=>({...p}));return pack(ob,2).map((pg,i)=>({render(dpi=300){const s=sheetCanvas(dpi,'Комора: сюди дитина складає деталі'),{x,k}=s;
  for(const o of pg.o){x.save();x.translate((o.px+o.pw/2)*k,(o.py+o.ph/2)*k);if(o.turn)x.rotate(Math.PI/2);const t=renderItem({...o,turn:false},Math.min(k,6),0);x.globalAlpha=.18;x.drawImage(shade(t,'#000'),-o.w/2*k,-o.h/2*k,o.w*k,o.h*k);x.globalAlpha=1;
      if(opt.marks)for(const q of o.sp.list)drawDot(x,q.x*k,q.y*k,Math.min(opt.dot/2,Math.max(3,q.r))*k,'');x.restore()}
  s.title();return s.c}}))}

// пам'ятка: кожна деталь зі звороту з номерами місць на сторінці
function memoPages(groups,opt){const cells=[];for(const g of groups)for(const p of g.pieces)cells.push({g,p});const per=12,out=[];
  for(let i=0;i<cells.length;i+=per)out.push({render(dpi=300){const s=sheetCanvas(dpi,''),{x,k}=s;x.fillStyle='#000';x.textAlign='left';x.font=`700 ${4.5*k}px Roboto,sans-serif`;x.fillText('Куди клеїти липучки (вигляд деталі зі звороту)',8*k,11*k);
    x.font=`${3.2*k}px Roboto,sans-serif`;x.fillText(groups.map(g=>`${g.name}: на сторінку ${g.marks.length}, на деталі ${g.pieces.reduce((a,p)=>a+p.marks.length,0)}`).join(';  '),8*k,17*k,(PW-16)*k);
    cells.slice(i,i+per).forEach(({g,p},j)=>{const cw=(PW-16)/3,ch=(PH-30)/4,X=8+(j%3)*cw,Y=22+(j/3|0)*ch;x.strokeStyle='#ccc';x.lineWidth=.2*k;x.strokeRect(X*k,Y*k,cw*k,ch*k);
      const f=Math.min(1,(cw-8)/p.w,(ch-14)/p.h),cx=X+cw/2,cy=Y+(ch-8)/2,t=renderItem({...p,turn:false},Math.max(1,k*f),0);
      x.save();x.translate(cx*k,cy*k);x.scale(-1,1);x.globalAlpha=.55;x.drawImage(t,-p.w*f/2*k,-p.h*f/2*k,p.w*f*k,p.h*f*k);x.restore();
      for(const m of p.marks)drawDot(x,(cx-(m.x-p.cx)*f)*k,(cy+(m.y-p.cy)*f)*k,3.2*k,m.n);
      x.fillStyle='#000';x.textAlign='center';x.textBaseline='alphabetic';x.font=`${3.2*k}px Roboto,sans-serif`;x.fillText(p.name+' · '+g.name,cx*k,(Y+ch-2.5)*k,(cw-4)*k)});return s.c}});
  return out}

async function buildBook(ids,skip){const list=items.filter(i=>i.sec==='doll'&&ids.has(i.id)).sort((a,b)=>a.t-b.t),only=items.filter(i=>i.sec==='doll').length===1,out=[],groups=[],all_=[],small=[],big=[];
  const page=PAGES.find(p=>p.id===BOOK.bg);if(page)await loadPage(page);
  for(const d of list){const H=d.mm||docs.f.H,b={it:d,c:await asset(d.img),w:d.w*H,h:H,turn:false};if(!b.c)continue;
    if(b.w>PW-10){if(b.w<=PH-10&&b.h<=PW-10)b.turn=true;else big.push(d.name)}else if(b.h>PH-10)big.push(d.name);
    const pieces=[];for(const i of items)if(i.sec!=='doll'&&!skip.has(i.id)&&(i.d===d.id||i.d==='*'||(!i.d&&only))){const c=await asset(i.img);if(!c)continue;
      const p=bounds({id:i.id,name:i.name,c,iw:i.w*H,ih:i.h*H,rot:i.rot||0,flip:!!i.flip,cx:(i.dx||0)*H,cy:(i.dy||0)*H,sec:i.sec});p.sp=spots(p);pieces.push(p);if(Math.min(p.w,p.h)<20)small.push(p.name)}
    const marks=placeMarks(pieces,BOOK.dot);out.push(basePage(b,pieces,marks,{...BOOK,page}));groups.push({name:d.name,pieces,marks});all_.push(...pieces);await tick()}
  // деталі: білий край під ламінування, тонка лінія різу
  const cut={style:'thin',off:BOOK.edge,color:'#8a8a8a'},sheets=pack(all_.map(p=>({...p})),gapOf(cut));
  const tooBig=all_.filter(p=>Math.min(p.w,p.h)+BOOK.edge*2+1.2>PW-2*MG||Math.max(p.w,p.h)+BOOK.edge*2+1.2>PH-2*MG).map(p=>p.name);
  for(const pg of sheets)out.push({render:(dpi=300)=>drawPage(pg,dpi,cut)});
  if(BOOK.store&&all_.length)out.push(...storePages(all_,BOOK));
  if(BOOK.memo&&all_.length)out.push(...memoPages(groups,BOOK));
  return{pages:out,groups,small,big:[...big,...tooBig],sheets:sheets.length}}

async function bookSheet(){const bases=items.filter(i=>i.sec==='doll').sort((a,b)=>a.t-b.t);if(!bases.length)return toast('Спершу додайте основу');
  if(!baseItem())await pickDoll(bases[0]);
  const ids=new Set([curDoll()]),skip=new Set(),pv=h('div'),info=hint('Готую аркуші…'),list=h('div');pv.className='pg';let res={pages:[]},run=0;
  const go=async()=>{const me=++run;info.textContent='Готую аркуші…';await tick();const r=await buildBook(ids,skip);if(me!==run)return;res=r;
    pv.replaceChildren(...r.pages.slice(0,14).map(p=>p.render(40)));
    info.textContent=`Аркушів A4: ${r.pages.length} (деталі на ${r.sheets}). `+r.groups.map(g=>`${g.name}: липучок на сторінці ${g.marks.length}, деталей ${g.pieces.length}.`).join(' ')+(r.small.length?` Дуже дрібні: ${r.small.join(', ')}. Їх важко чіпляти, а дитині до 3 років вони небезпечні.`:'')+(r.big.length?` Не вміщається на аркуш: ${r.big.join(', ')}. Зменшіть розмір основи.`:'')};
  const again=()=>go().catch(fail);
  const tg=(t,set,id,on,img)=>{const r=h('label',{},h('input',{type:'checkbox',checked:on,onchange:e=>{(set===skip?!e.target.checked:e.target.checked)?set.add(id):set.delete(id);fill();again()}}),img&&thumb(img),h('span',{},t));r.className='row';return r};
  const fill=()=>list.replaceChildren(h('b',{},'Сторінки (основи)'),...bases.map(b=>tg(b.name,ids,b.id,ids.has(b.id),b.img)),h('b',{style:'display:block;margin-top:12px'},'Деталі'),...items.filter(i=>i.sec!=='doll'&&[...ids].some(id=>i.d===id||i.d==='*'||(!i.d&&bases.length===1))).map(i=>tg(i.name,skip,i.id,!skip.has(i.id),i.img)));
  const check=(k,t)=>{const r=h('label',{},h('input',{type:'checkbox',checked:BOOK[k],onchange:e=>{BOOK[k]=e.target.checked;again()}}),h('span',{},t));r.className='row';return r};
  const range=(k,t,a,b)=>{const v=h('b',{style:'width:56px;text-align:right'},BOOK[k]+' мм'),r=h('div',{},h('span',{style:'width:110px'},t),h('input',{type:'range',min:a,max:b,value:BOOK[k],'aria-label':t,oninput:e=>{BOOK[k]=+e.target.value;v.textContent=BOOK[k]+' мм'},onchange:again}),v);r.className='row';return r};
  const bg=h('select',{'aria-label':'Фон сторінки',onchange:e=>{BOOK.bg=e.target.value;again()}},h('option',{value:''},'Білий'),PAGES.map(p=>h('option',{value:p.id},p.name)));bg.value=BOOK.bg;
  const out=fn=>async b=>{if(!res.pages.length)return toast('Ще готую, зачекайте');b.disabled=true;const off=busy('Готую файл…');await tick();try{await fn()}finally{off();b.disabled=false}};
  const file=m=>out(async()=>send(await pdf(res.pages,LINE),'knyzhka.pdf',m));
  const png=out(async()=>{const n=res.pages.length;for(let i=0;i<n;i++){const c=res.pages[i].render(300);await send(await withDpi(await toBlob(c),300),`knyzhka-${i+1}.png`,'save');c.width=1}});
  fill();sheet('Книжка на липучках',[pv,info,hint('Порядок: сторінки з основою, деталі, комора, пам’ятка. Друкуйте в масштабі 100 %, заламінуйте, виріжте деталі по лінії й наклейте липучки.'),
    check('marks','Місця для липучок'),check('shadow','Тіні деталей на основі (підказка дитині)'),check('store','Аркуш-комора для деталей'),check('memo','Пам’ятка, куди клеїти'),
    range('dot','Липучка',8,25),range('edge','Білий край',2,6),lab('Фон сторінки з основою (з розділу «Сторінки»)',bg),list],
    [btn('Поділитися',file('share')),btn('PDF',file('save')),btn('PNG',png),btn('Друк',file('print'),1)]);again()}

$('#nprint').onclick=()=>{const big=(t,s,f)=>{const b=h('button',{onclick:()=>{c();Promise.resolve(f()).catch(fail)}},h('b',{},t),h('small',{},s));b.className='big';return b};
  const c=sheet('Що друкувати?',[big('📘 Книжка на липучках','Сторінки з основою, деталі під ламінування, комора й пам’ятка.',bookSheet),big('✂ Звичайний друк','Лялька й речі в справжньому розмірі.',printSheet)])};
