// Service worker for one edition of the web app. tools/stage-web.mjs copies it
// into v4a/, v4b/ and v5/ and fills in the two names below.
//
// The network comes first, so a player online never mixes files from two
// builds. The cache answers when the network can't.
const APP='__APP__',BUILD='__BUILD__',CACHE='fallow-web-'+APP;
const SHELL=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'];

self.addEventListener('install',event=>event.waitUntil(
 caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(url=>new Request(url,{cache:'no-cache'}))))
  .then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));

self.addEventListener('fetch',event=>{
 const {request}=event;
 if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
 event.respondWith(answer(event));
});

// Queries choose a battle or a screen. The file behind them is the same.
function keyFor(address){
 const url=new URL(address);url.search=url.hash='';
 if(url.pathname.endsWith('/'))url.pathname+='index.html';
 return url.href;
}
const stamp=response=>response.headers.get('etag')||response.headers.get('last-modified');

async function keep(key,response){
 try{
  const cache=await caches.open(CACHE),held=await cache.match(key);
  if(held&&stamp(held)&&stamp(held)===stamp(response))return;
  await cache.put(key,response);
 }catch{}// A full disk only costs offline play.
}

async function answer(event){
 const {request}=event,key=keyFor(request.url),range=request.headers.get('range');
 let response;
 try{
  response=await fetch(request,range?undefined:{cache:'no-cache'});
  if(!range&&response.status===200&&!response.redirected)event.waitUntil(keep(key,response.clone()));
  if(response.status<500)return response;
 }catch{}
 const held=await (await caches.open(CACHE)).match(key);
 if(!held)return response||Response.error();
 return range?part(held,range):held;
}

// Safari asks for recordings a piece at a time, offline too.
async function part(held,range){
 const data=await held.blob(),match=/^bytes=(\d*)-(\d*)$/.exec(range);
 if(!match||!match[1]&&!match[2])return new Response(data,{headers:held.headers});
 const from=match[1]?+match[1]:Math.max(0,data.size-+match[2]);
 const to=match[1]&&match[2]?Math.min(+match[2],data.size-1):data.size-1;
 if(from>to)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+data.size}});
 return new Response(data.slice(from,to+1),{status:206,headers:{
  'Content-Type':held.headers.get('content-type')||'application/octet-stream',
  'Content-Range':'bytes '+from+'-'+to+'/'+data.size,
  'Content-Length':String(to-from+1),'Accept-Ranges':'bytes'
 }});
}
