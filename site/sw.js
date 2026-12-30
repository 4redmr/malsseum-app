// 말씀 동행 — 오프라인으로도 열리고, 넣은 사진을 이 기기에서 꺼내 줘요
const APP='malsseum-app-v30', BL='malsseum-blobs';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==APP&&k!==BL).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin&&u.pathname.startsWith('/_blob/')){
    e.respondWith(caches.open(BL).then(c=>c.match(u.origin+u.pathname)).then(m=>m||new Response('',{status:404})));return}
  if(r.mode==='navigate'||(u.origin===location.origin)){
    // 새 버전을 먼저 받아 보고, 인터넷이 안 되면 저장해 둔 것으로 열어요
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(APP).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
  if(/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(u.host)){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(APP).then(c=>c.put(r,cp));return res})))}
});
