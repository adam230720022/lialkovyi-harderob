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
