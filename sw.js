/* Pupuk Q – service worker: aplikasi tetap bisa dibuka tanpa internet */
const V='pupukq-v1';
const CORE=['./','index.html','manifest.webmanifest','logo.png','logo-full.jpg','kebun-bg.jpg','icon-192.png','icon-512.png'];
const LIBS=['https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js','https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js','https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js','https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js','https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(CORE);await Promise.all(LIBS.map(u=>c.add(new Request(u,{mode:'cors'})).catch(()=>{})));self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!=V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!='GET'||u.hostname.endsWith('script.google.com')||u.hostname.endsWith('googleusercontent.com'))return;
  if(r.mode=='navigate'){
    /* halaman: tampilkan versi tersimpan segera, perbarui di belakang saat ada sinyal */
    e.respondWith((async()=>{const c=await caches.open(V);const hit=await c.match('index.html');
      const net=fetch(r).then(res=>{if(res.ok)c.put('index.html',res.clone());return res}).catch(()=>null);
      if(hit){e.waitUntil(net);return hit}return (await net)||new Response('Offline',{status:503})})());
    return;
  }
  e.respondWith((async()=>{const c=await caches.open(V);const hit=await c.match(r,{ignoreSearch:u.origin==location.origin});
    const net=fetch(r).then(res=>{if(res.ok||res.type=='opaque')c.put(r,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}return (await net)||Response.error()})());
});
