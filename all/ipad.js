'use strict';
/* iPad: те, що на Android робить оболонка застосунку */
document.addEventListener('gesturestart',e=>e.preventDefault());

// Safari на iPad не має події contextmenu, тому довгий дотик рахуємо самі
let hold=0,from=null;const stop=()=>clearTimeout(hold);
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.card');stop();if(!b)return;from=[e.clientX,e.clientY];hold=setTimeout(()=>b.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true})),550)},true);
document.addEventListener('pointermove',e=>{if(from&&Math.hypot(e.clientX-from[0],e.clientY-from[1])>10)stop()},true);
for(const n of['pointerup','pointercancel','scroll'])document.addEventListener(n,stop,true);

/* Готові файли збираються в одне віконце: меню iPad відкривається лише прямо з дотику */
let outbox=[],closeOut=null;
send=async function(blob,name,mode){const d=new Date(),st=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'-'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')+String(d.getSeconds()).padStart(2,'0');
  outbox.push(new File([blob],name.replace(/\.(?=[^.]*$)/,'-'+st+'.'),{type:blob.type}));
  if(closeOut)closeOut(true);const files=outbox.slice(),can=!!(navigator.canShare&&navigator.canShare({files}));
  const share=async()=>{try{await navigator.share({files})}catch(e){if(e.name!=='AbortError')throw e}};
  const down=()=>files.forEach((f,i)=>setTimeout(()=>{const a=h('a',{href:URL.createObjectURL(f),download:f.name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)},i*700));
  const tip=mode==='print'?'Відкрийте меню iPad і виберіть «Друк». Масштаб 100 %.':'У меню iPad виберіть «Зберегти зображення», «Зберегти у Файли», «Друк» або кому надіслати.';
  const close=sheet(files.length>1?'Готово файлів: '+files.length:'Файл готовий',[hint(can?tip:'Збережіть файл кнопкою нижче: він буде в програмі «Файли».'),...files.map(f=>hint(f.name))],[btn('У «Файли»',down,!can),can&&btn(mode==='print'?'Друк / меню iPad':'Меню iPad',share,true)].filter(Boolean));
  const ov=[...document.querySelectorAll('.ov')].pop(),mine=keep=>{closeOut=null;close();if(!keep)outbox=[]};closeOut=mine;
  // закриття віконця будь-яким способом очищає чергу
  new MutationObserver((_,m)=>{if(!ov.isConnected){m.disconnect();if(closeOut===mine){closeOut=null;outbox=[]}}}).observe(document.body,{childList:true})};

if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(e=>console.error(e));

/* PDF: на Android його читає система, тут — бібліотека pdf.js з теки pdfjs (працює без інтернету) */
let pdfLib=null,pdfDoc=null,pdfTasks=Promise.resolve();
const pdfLoad=async()=>pdfLib||(pdfLib=await import('./pdfjs/pdf.min.mjs').then(m=>{m.GlobalWorkerOptions.workerSrc='pdfjs/pdf.worker.min.mjs';return m}));
// сторінки малюються по черзі: кілька великих полотен одночасно iPad не тримає
const pdfDraw=(i,w)=>{const doc=pdfDoc,job=pdfTasks.then(async()=>{const page=await doc.getPage(i+1),one=page.getViewport({scale:1}),v=page.getViewport({scale:w/one.width}),c=mk(Math.round(v.width),Math.round(v.height));
    await page.render({canvasContext:c.getContext('2d'),canvas:c,viewport:v,background:'#fff'}).promise;page.cleanup();c.mm=[one.width*25.4/72,one.height*25.4/72];return c});
  pdfTasks=job.catch(()=>{});return job};
const pdfPick=h('input',{type:'file',accept:'application/pdf,.pdf',hidden:true,onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{await pdfLoad()}catch(x){console.error(x);return toast('Модуль PDF не завантажився. Відкрийте застосунок з інтернетом.')}
  try{if(pdfDoc)await pdfDoc.loadingTask.destroy();pdfDoc=null;pdfDoc=await pdfLib.getDocument({data:await f.arrayBuffer(),wasmUrl:new URL('pdfjs/',location.href).href}).promise;pdfReady(pdfDoc.numPages)}catch(x){console.error(x);pdfReady(0)}}});
document.body.append(pdfPick);
PDFSRC={open:()=>pdfPick.click(),get:pdfDraw,thumb:i=>{const box=h('canvas',{width:220,height:300,style:'width:100%','aria-label':'Сторінка '+(i+1)});pdfDraw(i,220).then(c=>{box.width=c.width;box.height=c.height;box.getContext('2d').drawImage(c,0,0)}).catch(x=>console.error(x));return box}};
