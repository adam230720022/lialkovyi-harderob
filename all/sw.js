// спершу мережа (щоб приходили оновлення), без неї — збережена копія
const CACHE='lialka-all-2fc565fb',FILES=['./','index.html','app.js','pro.js','velcro.js','mockup.js','ipad.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','pdfjs/LICENSE','pdfjs/LICENSE_JBIG2','pdfjs/LICENSE_OPENJPEG','pdfjs/LICENSE_PDFJS_JBIG2','pdfjs/LICENSE_PDFJS_OPENJPEG','pdfjs/jbig2.wasm','pdfjs/openjpeg.wasm','pdfjs/pdf.min.mjs','pdfjs/pdf.worker.min.mjs'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('lialka-all-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
