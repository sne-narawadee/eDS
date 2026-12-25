const C='dhats-v4',F=['./','index.html','jsQR.js','mobile.js','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('dhats-')&&n!==C).map(n=>caches.delete(n))))));
// โหลดจากเครือข่ายก่อน ถ้าออฟไลน์จึงใช้แคช (ไม่แคชการเรียก API)
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(s=>{if(s.ok){const k=s.clone();caches.open(C).then(c=>c.put(r,k));}return s;}).catch(()=>caches.match(r)));});
