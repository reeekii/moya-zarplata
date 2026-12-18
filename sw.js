const C='zp-v72';
const A=['./','index.html','./logo-icon.svg','./logo-full.svg','./rublyonych.svg','./excel-example.svg','./import-utils.js','./calculation-utils.js','./backup-utils.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('zp-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url),external=url.origin!==self.location.origin;
 const page=e.request.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname.endsWith('/');
 if(page&&!external){
  e.respondWith(fetch(e.request).then(res=>{
   if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp))}
   return res;
  }).catch(()=>caches.open(C).then(cache=>cache.match('./index.html').then(fallback=>fallback||Promise.reject(new Error('offline'))))));
  return;
 }
 e.respondWith(caches.open(C).then(cache=>cache.match(e.request,{ignoreSearch:true}).then(cached=>cached||fetch(e.request).then(res=>{
  if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}
  return res;
 }).catch(err=>{
  if(external)throw err;
  return caches.open(C).then(cache=>cache.match('./index.html').then(fallback=>fallback||Promise.reject(err)));
 }))));
});
