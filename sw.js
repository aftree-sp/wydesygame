// 仅存储本游戏目录的静态文件。下载描述文件时保留 .mobileconfig 文件名和配置类型。
const root=new URL('./',self.location.href);
const tag='after-study:'+root.pathname+':',version=tag+'936d92331f95e3';
const assets=['index.html','icon.png','points.bin.gz','faces.bin.gz','map.json.gz','ao.bin.gz','install.html','AfterStudy.mobileconfig'];
const address=name=>new URL(name,root).href;
const permitted=new Set(assets.map(address));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(version);
 await store.addAll(assets.map(n=>new Request(address(n),{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const old=await caches.keys();
 await Promise.all(old.filter(k=>k.startsWith(tag)&&k!==version).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 let u=new URL(request.url);u.search='';u.hash='';
 let url=u.href===root.href?address('index.html'):u.href;
 if(!permitted.has(url))return;
 event.respondWith((async()=>{
    const c=await caches.open(version);
    let r=await c.match(url);
    if(!r)r=await fetch(request);
    if(url===address('AfterStudy.mobileconfig')&&r.ok){
      return new Response(await r.arrayBuffer(),{headers:{'Content-Type':'application/x-apple-aspen-config','Content-Disposition':'attachment; filename="AfterStudy.mobileconfig"','Cache-Control':'no-store'}})
    }
    return r
 })())
});
