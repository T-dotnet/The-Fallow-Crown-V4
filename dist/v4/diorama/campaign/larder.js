// The campaign has more small files than one page may carry. The packager
// joins spoken lines into longer recordings and lays small paintings on
// contact sheets (js/packs.js lists them). This hands each one back under its
// own address.
(()=>{
 const root=document.currentScript.src.replace(/js\/larder\.js.*$/,''),shelves=window.__packs||{},where=new Map();
 for(const [pack,items] of Object.entries(shelves))for(const [name,...place] of items)where.set(name,{pack,place});
 const types={mp3:'audio/mpeg',webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml'};
 const type=name=>types[name.split('.').pop()]||'application/octet-stream';
 const name=u=>{try{const a=new URL(u,document.baseURI);a.search=a.hash='';return a.href.startsWith(root)?a.href.slice(root.length):''}catch{return ''}};
 const find=u=>{const k=name(u);return where.has(k)?k:''};
 const get=window.fetch.bind(window),packs={},made={};
 // Several images can share a request. Validate the whole response before
 // handing out any slices, and share one fresh attempt on interrupted loads.
 async function readPack(pack,reload=false){
  const pictures=pack.endsWith('.bin');
  let response;
  try{
   response=await get(root+pack,reload?{cache:'reload'}:undefined);
   if(!response.ok)throw Error(pack+' '+response.status);
   const bytes=await response.arrayBuffer();
   if(pictures){
    const [,offset,length]=shelves[pack].at(-1);
    if(bytes.byteLength!==offset+length)throw Error('Incomplete image pack '+pack);
   }
   return bytes;
  }catch(error){
   if(!pictures||reload)throw error;
   if(response&&!response.ok&&response.status<500&&response.status!==408)throw error;
   return readPack(pack,true);
  }
 }
 const open=pack=>packs[pack]||=readPack(pack).catch(e=>{delete packs[pack];throw e});
 const sheets={};
 const sheet=pack=>sheets[pack]||=(async()=>{const img=new Image();src.set.call(img,root+pack);await decode.call(img);return img})().catch(e=>{delete sheets[pack];throw e});
 const piece=async k=>{
  const {pack,place}=where.get(k);
  if(place.length===2)return new Blob([(await open(pack)).slice(place[0],place[0]+place[1])],{type:type(k)});
  const img=await sheet(pack),[x,y,w,h]=place,c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);
  return new Promise((yes,no)=>c.toBlob(b=>b?yes(b):no(Error(k)),'image/webp',.95));
 };
 const link=k=>made[k]||=piece(k).then(b=>URL.createObjectURL(b)).catch(e=>{delete made[k];throw e});

 window.fetch=(what,options)=>{
  const k=find(what?.url||what);if(!k)return get(what,options);
  const signal=options?.signal;
  return new Promise((yes,no)=>{
   const stop=()=>no(signal.reason||new DOMException('Aborted','AbortError'));
   if(signal?.aborted)return stop();signal?.addEventListener('abort',stop,{once:true});
   piece(k).then(b=>yes(new Response(b)),no);
  });
 };

 // Pictures. An image keeps the address it was given and counts as loading
 // until its pack is open.
 const I=HTMLImageElement.prototype,own=k=>Object.getOwnPropertyDescriptor(I,k),src=own('src'),complete=own('complete'),decode=I.decode,asked=new WeakMap();
 const show=(img,u)=>{
  const k=find(u);if(!k){asked.delete(img);return src.set.call(img,u)}
  const order={u:String(u),waiting:true};asked.set(img,order);
  order.done=link(k).catch(()=>u).then(real=>{order.waiting=false;if(asked.get(img)===order)src.set.call(img,real)});
 };
 Object.defineProperty(I,'src',{...src,get(){const o=asked.get(this);return o?new URL(o.u,document.baseURI).href:src.get.call(this)},set(u){show(this,u)}});
 Object.defineProperty(I,'complete',{...complete,get(){return !asked.get(this)?.waiting&&complete.get.call(this)}});
 I.decode=async function(){for(let o;(o=asked.get(this))?.waiting;)await o.done;return decode.call(this)};
 const set=Element.prototype.setAttribute,read=Element.prototype.getAttribute;
 I.setAttribute=function(k,v){k.toLowerCase()==='src'?show(this,v):set.call(this,k,v)};
 I.getAttribute=function(k){return k.toLowerCase()==='src'&&asked.has(this)?asked.get(this).u:read.call(this,k)};

 // Markup written as text would ask for its pictures at once.
 const mark=s=>typeof s==='string'&&s.includes('<img')?s.replace(/(<img\b[^>]*?\s)src=(["'])(.*?)\2/g,(m,a,q,u)=>find(u.replaceAll('&amp;','&'))?a+'data-larder='+q+u+q:m):s;
 const settle=box=>{for(const img of box?.querySelectorAll?.('img[data-larder]')||[]){const u=read.call(img,'data-larder');img.removeAttribute('data-larder');show(img,u)}};
 const inner=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
 Object.defineProperty(Element.prototype,'innerHTML',{...inner,set(s){const t=mark(s);inner.set.call(this,t);if(t!==s)settle(this.content||this)}});
 const beside=Element.prototype.insertAdjacentHTML;
 Element.prototype.insertAdjacentHTML=function(at,s){const t=mark(s);beside.call(this,at,t);if(t!==s)settle(/^(before|after)(begin|end)$/i.test(at)&&this.parentNode||this)};
})();
