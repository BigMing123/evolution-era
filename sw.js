// 下过一次之后：网络 3 秒没回应，就先用手机里存的那份打开；有网时照常拿最新版。换新版时（网址带 v=）多等一会，不拿旧的顶替
const N='evo-page',H=new URL('./',self.location.href).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(N).then(c=>c.add(new Request(H,{cache:'no-cache'}))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.mode!=='navigate'||q.url.split('?')[0]!==H)return;
 e.respondWith((async()=>{const c=await caches.open(N),old=await c.match(H),net=fetch(new Request(q.url,{cache:'no-store',credentials:'same-origin'})).then(async r=>{if(r.ok)await c.put(H,r.clone()).catch(()=>{});return r});if(!old)return net;
  e.waitUntil(net.catch(()=>{}));return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(r=>setTimeout(r,/[?&]v=/.test(q.url)?20000:3000,old))])})())});
