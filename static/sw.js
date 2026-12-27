const PREFIX = 'blog-do-edu-pwa-';
const CACHE = PREFIX + 'v3';
const SCOPE = new URL(self.registration.scope);
const resolve = path => new URL(path,SCOPE).href;
const offline = resolve('offline.html');
const shell = ['','offline.html','manifest.webmanifest','icons/edu-192.png','icons/edu-512.png','icons/edu-180.png','icons/edu-mark.svg','js/reader-tools.js','js/install-journal.js','js/share-article.js','js/contrast.js'].map(resolve);
self.addEventListener('install',event => event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);await cache.addAll(shell);
  const home=await cache.match(resolve(''));
  if(home){const html=await home.text();const urls=[];for(const match of html.matchAll(/(?:href|src)=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)){const src=match[1]||match[2]||match[3];try{const url=new URL(src,SCOPE);if(url.origin===SCOPE.origin&&url.pathname.startsWith(SCOPE.pathname)&&/\.(css|js|svg|png)$/.test(url.pathname))urls.push(url.href);}catch(_){}}await Promise.allSettled([...new Set(urls)].map(url=>cache.add(url)));}
  await self.skipWaiting();
})()));
self.addEventListener('activate',event => event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function store(cache,request,response){ if(response.ok && response.type !== 'opaque'){await cache.put(request,response.clone()); const keys=await cache.keys();const dynamic=keys.filter(k=>!shell.includes(k.url));if(dynamic.length>130){await Promise.all(dynamic.slice(0,dynamic.length-130).map(k=>cache.delete(k)));}} return response; }
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==SCOPE.origin||!url.pathname.startsWith(SCOPE.pathname)||url.href===resolve('sw.js'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(request.mode==='navigate'){
      // A normal refresh gets the newest content. Offline access only uses previously opened pages.
      try { const response=await fetch(request);try{await store(cache,request,response);}catch(_){}return response; }
      catch(_) { return (await cache.match(request,{ignoreSearch:true})) || (await cache.match(offline)) || Response.error(); }
    }
    if(['script','style','image','font'].includes(request.destination)){
      // Fingerprinted resources may be loaded safely from cache; others refresh on every online request.
      const cached=await cache.match(request);
      if(cached && /\.[a-f0-9]{32,}\./i.test(url.pathname))return cached;
      try{const response=await fetch(request);try{await store(cache,request,response);}catch(_){}return response;}catch(_){return cached||Response.error();}
    }
    try{return await fetch(request);}catch(_){return (await cache.match(request))||Response.error();}
  })());
});
