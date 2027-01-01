// 말씀 동행 — 오프라인으로도 열리고, 넣은 사진을 이 기기에서 꺼내 줘요
const APP='malsseum-app-v37', BL='malsseum-blobs';
const SHELL=['./','index.html','manifest.webmanifest','icon-192-lamp.png','icon-512-lamp.png'];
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
// 휴대폰 알림창에 "지금 성경 읽어볼까요?" 같은 알림을 띄워요
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'말씀 동행',{body:d.body||'',tag:d.tag,icon:'icon-192-lamp.png',badge:'icon-192-lamp.png',data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL(e.notification.data?.url||'./',self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if('focus'in w){w.navigate?.(u);return w.focus()}}return clients.openWindow(u)}))});
