// The campaign has more small files than one page may carry. The packager
// joins some of them end to end (js/packs.js lists them). This hands each one
// back under its own address.
(()=>{
 const root=document.currentScript.src.replace(/js\/larder\.js.*$/,''),shelves=window.__packs||{},where=new Map();
 for(const [pack,items] of Object.entries(shelves))for(const [name,from,size] of items)where.set(name,{pack,from,size});
 const types={mp3:'audio/mpeg',webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml'};
 const type=name=>types[name.split('.').pop()]||'application/octet-stream';
 const find=u=>{try{const a=new URL(u,document.baseURI);a.search=a.hash='';const k=a.href.startsWith(root)?a.href.slice(root.length):'';return where.has(k)?k:''}catch{return ''}};
 const get=window.fetch.bind(window),packs={},made={};
 const open=pack=>packs[pack]||=get(root+pack).then(r=>{if(!r.ok)throw Error(pack+' '+r.status);return r.arrayBuffer()}).catch(e=>{delete packs[pack];throw e});
 const piece=async k=>{const {pack,from,size}=where.get(k);return new Blob([(await open(pack)).slice(from,from+size)],{type:type(k)})};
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

 // Backgrounds set on an element, whether in markup or by script. The address
 // is swapped for a blank before the browser asks for it, then for the picture.
 let blank=0;
 const dress=el=>{
  const style=el.getAttribute?.('style');if(!style?.includes('url('))return;
  const waiting=[];
  const next=style.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/g,(m,q,u)=>{
   const k=find(u);if(!k)return m;
   const mark='data:,larder-'+blank++;waiting.push([mark,k]);return 'url("'+mark+'")';
  });
  if(!waiting.length)return;
  set.call(el,'style',next);
  for(const [mark,k] of waiting)link(k).then(real=>{
   const now=read.call(el,'style');if(now?.includes(mark+'"'))set.call(el,'style',now.replace(mark+'"',real+'"'));
  },()=>{});
 };
 new MutationObserver(changes=>{
  for(const {type,target,addedNodes} of changes){
   if(type==='attributes'){dress(target);continue}
   for(const node of addedNodes)if(node.nodeType===1){dress(node);node.querySelectorAll('[style*="url("]').forEach(dress)}
  }
 }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});

 // Markup written as text would ask for its pictures at once.
 const mark=s=>typeof s==='string'&&s.includes('<img')?s.replace(/(<img\b[^>]*?\s)src=(["'])(.*?)\2/g,(m,a,q,u)=>find(u.replaceAll('&amp;','&'))?a+'data-larder='+q+u+q:m):s;
 const settle=box=>{for(const img of box?.querySelectorAll?.('img[data-larder]')||[]){const u=read.call(img,'data-larder');img.removeAttribute('data-larder');show(img,u)}};
 const inner=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
 Object.defineProperty(Element.prototype,'innerHTML',{...inner,set(s){const t=mark(s);inner.set.call(this,t);if(t!==s)settle(this.content||this)}});
 const beside=Element.prototype.insertAdjacentHTML;
 Element.prototype.insertAdjacentHTML=function(at,s){const t=mark(s);beside.call(this,at,t);if(t!==s)settle(/^(before|after)(begin|end)$/i.test(at)&&this.parentNode||this)};
})();
