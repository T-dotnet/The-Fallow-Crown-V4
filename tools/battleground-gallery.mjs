// Compile game-rendered PNGs into the existing V5 Battlefields gallery.
// By default this is a single offline file. --folder writes small, lazy
// image files for a web server. --play expects a sibling play/ build.
// Pass --cards as the first argument to use the included game renders.
// node tools/battleground-gallery.mjs path/to/frames path/to/Maps.html
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {records} from './battlegrounds.mjs';
const [frames,out,...flags]=process.argv.slice(2);
if(!frames||!out)throw Error('Provide a folder of rendered frames and an output HTML file');
const included=frames==='--cards';
const web=flags.includes('--folder'),play=flags.includes('--play');
const compare=flags.find(f=>f.startsWith('--original='))?.slice(11);
const detailFile=flags.find(f=>f.startsWith('--details='))?.slice(10);
const tabletop=flags.find(f=>f.startsWith('--tabletop='))?.slice(11);
const details=detailFile?JSON.parse(fs.readFileSync(detailFile,'utf8')):{};
const sharp=included&&!compare&&!detailFile&&!tabletop?null:createRequire(import.meta.url)('sharp');
const dist=new URL('../dist/',import.meta.url),read=f=>fs.readFileSync(new URL(f,dist));
const images=path.join(path.dirname(out),'maps');
if(web)fs.mkdirSync(images,{recursive:true});
function asset(name,bytes,mime='image/webp'){
 if(!web)return 'data:'+mime+';base64,'+bytes.toString('base64');
 fs.writeFileSync(path.join(images,name),bytes);
 return 'maps/'+name;
}
const uri=(file,mime)=>asset(path.basename(file),read(file),mime);
const css=read('v4/gallery/gallery.css').toString()
 .replaceAll("url('../art/cover.webp')",'url('+uri('v4/art/cover.webp','image/webp')+')')
 .replace(/url\(\/(.*?\.woff2)\)/g,(_,f)=>'url('+uri(f,'font/woff2')+')');

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cards=[],sheets=[],data=[];
for(const record of records){
 const {id,name,group,kind,description}=record;
 const file=path.join(frames,id+'.png');
 if(!included&&!fs.existsSync(file))continue;
 const full=asset(id+'.webp',included?read('v4/diorama/campaign/cards/'+id+'.webp'):
  await sharp(file).webp({quality:94,effort:4}).toBuffer());
 const thumb=included?full:asset(id+'-sm.webp',await sharp(file).resize({width:560,withoutEnlargement:true}).webp({quality:86}).toBuffer());
 const before=compare&&path.join(compare,id+'.png');
 const original=before&&fs.existsSync(before)?asset(id+'-before.webp',await sharp(before).webp({quality:94}).toBuffer()):'';
 const subtitle=esc(group+' · '+kind);
 cards.push(`<a class="card" href="#map-${id}" id="tile-${id}"><span class="figure"><img alt="" ${cards.length>7?'loading="lazy"':''} src="${thumb}"></span><span class="caption"><small>${subtitle}</small><strong>${esc(name)}</strong></span><span class="summary">${esc(description)}</span></a>`);
 // Basic links and :target still open the full-size map without scripts.
 sheets.push(`<article class="sheet" id="map-${id}"><a href="#tile-${id}">Back to maps</a><h2>${esc(name)}</h2><img loading="lazy" src="${full}" alt="${esc(name)}"><p>${esc(description)}</p></article>`);
 const shots=[];
 for(const [index,{title,updated,original:old}] of (details[id]||[]).entries()){
  const closeup=async(file,tag)=>asset(id+'-'+index+tag+'.webp',
   await sharp(path.resolve(path.dirname(detailFile),file)).webp({quality:96}).toBuffer());
  shots.push({title,updated:await closeup(updated,'-detail'),original:await closeup(old,'-before')});
 }
 if(tabletop){
  const file=path.join(tabletop,id+'.png');
  if(!fs.existsSync(file))throw Error('Missing tabletop capture for '+id);
  shots.push({title:'Tabletop gameplay',tabletop:true,updated:asset(id+'-tabletop.webp',
   await sharp(file).webp({quality:90}).toBuffer())});
 }
 data.push({...record,original,shots});
}
if(!data.length)throw Error('No rendered battlefields found');
if(play&&data.length!==records.length)throw Error('The playable gallery needs all '+records.length+' maps');

function showMaps(maps,play){
 const $=selector=>document.querySelector(selector),search=$('input'),dialog=$('dialog'),cards=$('#cards');
 if(typeof dialog.showModal!=='function')return;
 const el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
 const canPlay=play&&location.protocol.startsWith('http');
 if(canPlay){
  const campaign=el('a','Play campaign');
  campaign.href='play/index.html';campaign.id='campaign';
  $('.banner .wrap').append(campaign);
 }else if(play){
  const hint=el('p','To play, run Start.cmd on Windows, Start.command on macOS, or python3 Play.py in this folder.');
  hint.className='launcher';
  $('.banner .wrap').append(hint);
 }
 const normalize=s=>s.toLowerCase().replace(/[’']/g,'').replaceAll('-',' ');
 let group='All',listed=false,visible=maps,current=0;
 const groups=['All',...new Set(maps.map(r=>r.group))];
 if(maps.some(r=>r.kind==='Heroic'))groups.push('Heroic');
 if(maps.some(r=>r.original))groups.push('Compare');
 const filters=groups.map(name=>{
  const b=el('button',name);b.onclick=()=>{group=name;render()};return b;
 });
 $('#filters').append(...filters);
 for(const r of maps){
  r.tile=$('#tile-'+r.id);
  r.terms=normalize([r.name,r.id,r.kind,r.group,r.description].join(' '));
  r.tile.onclick=e=>{
   if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();inspect(visible.indexOf(r),'pushState');
  };
 }
 function render(){
  const query=normalize(search.value),floor=/\bfloor\s*0*(\d+)\b/.exec(query);
  const terms=(floor?query.replace(floor[0],' '):query).trim().split(/\s+/);
  for(const b of filters)b.setAttribute('aria-pressed',b.textContent===group);
  visible=maps.filter(r=>{
   if(floor&&r.id!=='floor-'+floor[1])return false;
   const included=group==='All'||r.group===group||r.kind===group||group==='Compare'&&r.original;
   return included&&terms.every(t=>r.terms.includes(t));
  });
  cards.className=listed?'rows':'Battlefields';
  $('#list').setAttribute('aria-pressed',listed);$('#grid').setAttribute('aria-pressed',!listed);
  cards.replaceChildren(...visible.map(r=>{r.tile.className=listed?'row':'card';return r.tile}));
  $('output').textContent=visible.length+(visible.length===1?' map':' maps');
  $('#empty').hidden=visible.length>0;
 }
 // Map the tap through object-fit: contain, including the letterbox.
 // The button uses the centre. Touch screens can scroll the enlarged image
 // directly, and mouse users can drag without picking up a file.
 function magnifier(img){
  const media=$('.media'),button=el('button','Enlarge');
  let drag,moved=false;
  img.draggable=false;
  dialog.classList.remove('zoomed');
  button.setAttribute('aria-pressed','false');
  function toggle(event){
   const rect=img.getBoundingClientRect(),w=img.naturalWidth,h=img.naturalHeight;
   const scale=Math.min(rect.width/w,rect.height/h);
   const fx=.5+(event&&w?(event.clientX-rect.left-rect.width/2)/(w*scale):0);
   const fy=.5+(event&&h?(event.clientY-rect.top-rect.height/2)/(h*scale):0);
   const large=dialog.classList.toggle('zoomed');
   button.textContent=large?'Fit map':'Enlarge';
   button.setAttribute('aria-pressed',large);
   if(large){
    const centre=()=>media.scrollTo(img.clientWidth*fx-media.clientWidth/2,img.clientHeight*fy-media.clientHeight/2);
    if(w)centre();else img.addEventListener('load',centre,{once:true});
   }else media.scrollTo(0,0);
  }
  button.onclick=()=>toggle();
  img.onclick=e=>{if(!moved)toggle(e)};
  img.onpointerdown=e=>{
   moved=false;
   if(!dialog.classList.contains('zoomed')||e.pointerType!=='mouse'||e.button!==0)return;
   img.setPointerCapture(e.pointerId);
   drag={x:e.clientX,y:e.clientY,left:media.scrollLeft,top:media.scrollTop};
  };
  img.onpointermove=e=>{
   if(!drag)return;
   const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
   if(Math.hypot(dx,dy)>3)moved=true;
   if(moved)media.scrollTo(drag.left+dx,drag.top+dy);
  };
  img.onlostpointercapture=()=>{drag=null};
  return button;
 }
 function inspect(i,update='replaceState'){
  current=(i+visible.length)%visible.length;
  const r=visible[current],img=document.createElement('img');
  if(update)try{history[update](null,'','#map-'+r.id)}catch{}
  const full=$('#map-'+r.id+' img').src;
  const views=[{title:'Whole map in 3D',updated:full,original:r.original},...r.shots];
  let view=0,old=false;
  $('.media').replaceChildren(img);$('.step span').textContent=(current+1)+' / '+visible.length;
  $('.copy .kicker').textContent=r.group+' · '+r.kind;$('#name').textContent=r.name;
  $('.copy p').textContent=r.description;
  const download=el('a','Save map'),swap=el('button','Show original');
  function photo(){
   const v=views[view];
   if(!v.original)old=false;
   img.src=old?v.original:v.updated;
   swap.hidden=!v.original;
   swap.textContent=old?'Show update':'Show original';
   img.alt=r.name+(view?' · '+v.title:'')+(old?' · Original V5':' · Updated V5');
   download.href=img.src;download.download=r.id+(v.tabletop?'-tabletop':view?'-detail-'+view:'')+(old?'-original':'')+'.webp';
   $('.copy .kicker').textContent=old?'Original V5':r.group+' · '+r.kind;
  }
  photo();
  const zoom=magnifier(img);
  const actions=$('.actions');actions.replaceChildren(zoom,download);
  $('.copy select')?.remove();
  if(views.length>1){
   const select=el('select','');select.setAttribute('aria-label','Camera view');
   for(const v of views)select.append(el('option',v.title));
   select.onchange=()=>{
    view=select.selectedIndex;
    if(dialog.classList.contains('zoomed'))zoom.click();
    photo();
   };
   actions.before(select);
  }
  if(r.original){
   swap.onclick=()=>{old=!old;photo()};
   actions.append(swap);
  }
  if(canPlay){
   const launch=el('a','Play this map');launch.href='play/index.html#'+r.id;
   launch.className='play';
   actions.append(launch);
  }
  if(!dialog.open)dialog.showModal();
  $('.media').scrollTo(0,0);$('.info').scrollTo(0,0);
 }
 $('#grid').onclick=()=>{listed=false;render()};$('#list').onclick=()=>{listed=true;render()};
 const [prev,next,close]=dialog.querySelectorAll('.step button');
 prev.onclick=()=>inspect(current-1);next.onclick=()=>inspect(current+1);close.onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onclose=()=>{
  if(dialog.open)return;
  $('.media').replaceChildren();
  if(location.hash.startsWith('#map-'))try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 };
 function followLink(){
  const r=maps.find(r=>'#map-'+r.id===location.hash);
  if(!r){if(dialog.open)dialog.close();return}
  if(!visible.includes(r)){search.value='';group='All';render()}
  inspect(visible.indexOf(r),null);
 }
 addEventListener('hashchange',followLink);
 $('#empty button').onclick=()=>{search.value='';group='All';render()};
 document.onkeydown=e=>{
  if(dialog.open){
   if(e.target.tagName==='SELECT')return;
   if(e.key==='ArrowLeft')prev.click();
   if(e.key==='ArrowRight')next.click();
  }else if(e.key==='/'&&document.activeElement!==search){e.preventDefault();search.focus()}
 };
 search.oninput=render;render();document.documentElement.classList.add('interactive');followLink();
}

const extra=`
.top{justify-content:space-between}.brand img{width:78px}
.banner .launcher{max-width:36em;color:var(--paper);line-height:1.45;text-shadow:0 1px 4px #06191f}
html:not(.interactive) :is(.toolbar,.search),.sheet,.card .summary{display:none}
html:not(.interactive) #cards{padding-top:26px}
html:not(.interactive) .sheet:target{display:flex;flex-direction:column;align-items:center;position:fixed;inset:0;z-index:100;background:var(--ink);padding:3vh 3vw;gap:12px;overflow:auto}
.sheet:target a{color:var(--gold);padding:8px}.sheet:target img{max-width:100%;max-height:68vh;object-fit:contain}
.card,.row{scroll-margin:100px}
.figure{aspect-ratio:1.6}.media img{cursor:zoom-in}
.zoomed .media{overflow:auto;display:flex;align-items:flex-start;overscroll-behavior:contain}
.zoomed .media img{position:static;display:block;flex:none;margin:auto;width:auto;min-width:150%;height:auto;user-select:none;cursor:grab}
.zoomed .media img:active{cursor:grabbing}
.actions{gap:8px;flex-wrap:wrap}.layout output{white-space:nowrap}
.copy select{font:inherit;width:100%;padding:8px 12px;background:#061b1e;border:1px solid #f2c8796b;color:var(--paper);border-radius:2px}
.step .close{position:static;background:none}
#campaign,.actions .play{display:inline-flex;align-items:center;background:#752e20;color:#fff3cd;border:1px solid #e7b465;padding:7px 16px;border-radius:2px}
#campaign:hover,.actions .play:hover{background:#963c23}
@media(max-width:820px){.toolbar{flex-wrap:wrap;gap:12px}.layout{margin-left:auto}#filters{max-width:100%;overflow-x:auto}.top{padding-block:7px}}
@media(max-width:420px){.search kbd{display:none}}
@media(min-width:568px) and (max-height:520px){
 .inside{display:grid;grid-template-columns:minmax(0,1fr) clamp(234px,38vw,340px);height:90dvh}
 .media{height:auto}
}
@media(max-width:567px) and (max-height:740px){
 .media{height:min(60vw,36dvh)}
}
@media(max-height:520px),(max-width:567px) and (max-height:740px){
 .step{padding:2px 8px}
 .copy{padding:10px 14px}
 .copy h2{font-size:19px;margin:4px 0}
 .copy p{font-size:15px;line-height:1.3;margin:8px 0}
 .copy select{font-size:15px;padding:5px 8px}
 .actions{margin:10px 0 0;gap:6px}
 .actions>*,.actions .play{font-size:15px;padding:6px 10px}
}
`;
const script='('+showMaps.toString()+')('+JSON.stringify(data).replaceAll('<','\\u003c')+','+play+')';
const licences=['cinzel','source'].map(font=>read('shrine/vendor/'+font+'.LICENSE.txt').toString()).join('\n');
const html=read('v4/gallery/index.html').toString()
 .replace('../ui/wheat-crown.png',uri('v4/ui/wheat-crown.png','image/png'))
 .replace('../ui/wordmark.svg',uri('v4/ui/wordmark.svg','image/svg+xml'))
 .replace('<link rel="stylesheet" href="./gallery.css">',()=>'<style>'+css+extra+'</style>')
 .replace(/<nav .*?<\/nav>/,'').replaceAll('Search all categories','Search maps').replaceAll('Search all','Search maps')
 .replace(/<button id="reel".*?<\/button>/,'')
 .replace('aria-busy="true"></section>',()=>'aria-busy="false">'+cards.join('\n')+'</section>')
 .replace(/<dialog id="film"[^]*?<\/script>/,()=>sheets.join('\n')+'<script>'+script+'</script>')
 .replace('</body>',()=>'<pre hidden>'+esc(licences)+'</pre>\n</body>');
fs.writeFileSync(out,html);
console.log(data.length+' maps in '+out+' ('+(Buffer.byteLength(html)/1e6).toFixed(2)+' MB)');
