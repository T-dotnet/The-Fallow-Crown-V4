import {films,playFilm} from '../shrine/cinema.mjs';

const $=q=>document.querySelector(q);
const reel=$('#reel'),viewer=$('#viewer'),stage=$('.stage'),wish=$('#wish');
const film=(title,file,poster=file,captions=true)=>({title,kind:'Gameplay',video:'screens/'+file+'.mp4',
 poster:'screens/'+poster+'.jpg',captions:captions?'screens/'+file+'.vtt':null});
const painting=(title,poster,kind='Illustration')=>({title,poster,kind});
const concept=(title,id)=>painting(title,'screens/'+id+'.jpg','Concept art');
const cinema='https://fallow-crown-cinema.lagpostadi.chatgpt.site/';
const published=location.hostname.endsWith('.chatgpt.site');
const trailer=film('Homecoming','homecoming');
trailer.kind='Story and gameplay';
if(published)trailer.video=cinema+'homecoming.mp4';
const scene=id=>({...films.find(f=>f.id===id),kind:'Cutscene'});
const capture=(title,file,kind,alt,anchor)=>({title,kind,alt,anchor,
 poster:(published&&file==='ledger-hd'?cinema+'field/':'screens/')+file+'.jpg'});
const gallery=[
 {...film('Glassfen','combat','glassfen',false),duration:19.375},
 scene('bell-in'),
 capture('The Flood Ledger','ledger-hd','World map','The painted campaign map and its route through the flooded kingdom','world'),
 capture('The Warden’s Blade','warden-blade','Armour','The gold guard of Mara’s silver blade in front of the queen’s mosaic','blade'),
 capture('Vesna’s Reprieve','vesna-icon','Summon','A luminous gold halo opens around Vesna above the winter battlefield','vesna'),
 {...film('The Drowned Bell','bell','bell-face',false),duration:26.75},
 scene('thresh-in'),
 capture('Ivo Ash','portraits-ash','Company','Ivo Ash in green with Mara and Sela at his shoulders','ivo'),
 capture('Vesper Cantor','cantor-mac','Job preview','Mara in the blue-green vestments of a Vesper Cantor with the Sunburst ability','cantor'),
 painting('The Queen','shrine/art/queen.webp'),
 painting('Candle Row','shrine/art/flood.webp'),
 painting('Mara Venn','visit/halo.webp'),
 painting('The Lanterns','shrine/art/rescue.webp'),
 painting('A Winter Road','shrine/art/winter-atlas.webp','Map painting'),
 painting('The Ledger','shrine/art/ledger.webp'),
 concept('The Sunken Choir','sunken-choir'),
 concept('The Last Key','last-key'),concept('The Seventh Tooth','seventh-tooth'),
 concept('The Keeper of Grain','keeper-of-grain')
];
let active=-1,current=[],focusBefore,toast;
const zoom=$('.zoom'),folio=$('#folio');
const digits=n=>String(n).padStart(2,'0');
const lengthOf=card=>Math.floor(Math.round(card.duration)/60)+':'+digits(Math.round(card.duration)%60);
const wishKey='fallow.visit.wishlist.1';
function message(str){
 const status=$('#notice');
 status.textContent=str;clearTimeout(toast);
 toast=setTimeout(()=>{status.textContent=''},5200);
}
function setWish(on){
 wish.setAttribute('aria-pressed',String(on));
 wish.querySelector('span').textContent=on?'Wishlisted':'Wishlist';
 $('#wish-info').textContent=on?'Saved in this browser. Press to remove.':'Add The Fallow Crown to this browser’s wishlist.';
}
try{setWish(localStorage.getItem(wishKey)==='yes')}catch{}
wish.addEventListener('click',()=>{
 const on=wish.getAttribute('aria-pressed')!=='true';
 try{
  if(on)localStorage.setItem(wishKey,'yes');else localStorage.removeItem(wishKey);
  setWish(on);
  message(on?'Saved to your wishlist in this browser.':'Removed from your wishlist.');
 }catch{message('Browser storage is off. Bookmark this page to keep it.')}
});
addEventListener('storage',e=>{if(e.key===wishKey||!e.key)setWish(e.newValue==='yes')});
const prefersSlow=matchMedia('(prefers-reduced-motion: reduce)');
const motion=()=>prefersSlow.matches?'instant':'smooth';
function position(){
 const stride=reel.children[1].offsetLeft-reel.children[0].offsetLeft;
 return Math.max(0,Math.round(reel.scrollLeft/stride));
}
function updateFolio(){
 if(!reel.clientWidth||!reel.children.length)return;
 const first=position()+1;
 const visible=Math.round(reel.clientWidth/reel.children[0].offsetWidth);
 const last=Math.min(first+visible-1,gallery.length);
 const range=first===last?digits(first):digits(first)+'–'+digits(last);
 const label=range+' / '+digits(gallery.length);
 if(folio.textContent!==label)folio.textContent=label;
}
function mountGallery(items){
  // The original stills can each exceed a megabyte. Only request the
  // next one as it approaches the visible edge of this single collection.
  const wake='IntersectionObserver' in window?new IntersectionObserver(entries=>{
   for(const {isIntersecting,target} of entries)if(isIntersecting){
    target.src=target.dataset.src;wake.unobserve(target);
   }
  },{root:reel,rootMargin:'0px 28%'}):null;
  reel.replaceChildren();
  items.forEach((card,i)=>{
   const item=document.createElement('button');
   item.className='item';item.dataset.kind=card.kind;
   item.setAttribute('aria-haspopup','dialog');
   if(card.anchor)item.id=card.anchor;
   const hint=card.act?'Act '+(card.act===1?'I':'II')+' · '+card.place+' · English · ':'';
   item.setAttribute('aria-label',(card.video||card.id?'Play ':'View ')+hint+card.title+', '+(i+1)+' of '+items.length);
   const still=document.createElement('span');still.className='still';
   const cover=new Image();cover.alt='';cover.decoding='async';cover.loading='lazy';
   still.append(cover);
   if(wake&&i>=3){cover.dataset.src=card.poster;wake.observe(cover)}
   else cover.src=card.poster;
   if(card.video||card.id){
    const time=document.createElement('span');time.className='length';
    time.textContent=lengthOf(card);
    still.append(document.createElement('i'),time);
   }
   const caption=document.createElement('span');caption.className='art-name';caption.textContent=card.title;
   const type=document.createElement('span');type.className='media-type';type.textContent=card.id?'Cutscene · English':card.kind;
   item.append(still,type,caption);item.addEventListener('click',()=>open(items,i));reel.append(item);
  });
  reel.scrollTo({left:0,behavior:'instant'});
  updateFolio();
}
function turn(delta){
 const width=reel.children[1].offsetLeft-reel.children[0].offsetLeft;
 const last=reel.scrollWidth-reel.clientWidth;
 const pos=reel.scrollLeft;
 const next=delta>0&&pos>last-3?0:delta<0&&pos<3?last:(position()+delta)*width;
 reel.scrollTo({left:next,behavior:motion()});
}
$('.prev').onclick=()=>turn(-1);
$('.next').onclick=()=>turn(1);
reel.addEventListener('scroll',updateFolio,{passive:true});
reel.addEventListener('keydown',e=>{
 const i=Array.prototype.indexOf.call(reel.children,e.target);
 if(i<0)return;
 const n=gallery.length;
 const next=({ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:n-1})[e.key];
 if(next===undefined)return;
 e.preventDefault();
 const target=reel.children[(next+n)%n];
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'nearest',inline:'nearest',behavior:motion()});
});

let pointer=null,ignoreTap=0;
function fit(){
 viewer.classList.remove('enlarged');
 zoom.setAttribute('aria-pressed','false');
 zoom.setAttribute('aria-label',zoom.title='Zoom in');
 stage.querySelector('img')?.style.removeProperty('width');
 stage.scrollTo(0,0);
}
function enlarge(point){
 const image=stage.querySelector('img');
 if(!image?.naturalWidth||viewer.classList.contains('enlarged'))return;
 const rect=image.getBoundingClientRect();
 const x=point?(point.clientX-rect.left)/rect.width:.5;
 const y=point?(point.clientY-rect.top)/rect.height:.5;
 viewer.classList.add('enlarged');
 zoom.setAttribute('aria-pressed','true');
 zoom.setAttribute('aria-label',zoom.title='Fit entire image');
 const width=Math.max(2*rect.width,Math.min(3.2*rect.width,image.naturalWidth));
 image.style.width=Math.round(width)+'px';
 stage.scrollTo(x*image.clientWidth-stage.clientWidth*.5,y*image.clientHeight-stage.clientHeight*.5);
}
function toggleZoom(point){
 if(viewer.classList.contains('enlarged'))fit();
 else enlarge(point);
}
zoom.onclick=()=>toggleZoom();
stage.addEventListener('click',e=>{
 if(e.target.tagName==='IMG'&&performance.now()>ignoreTap)toggleZoom(e);
});
stage.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.tagName!=='IMG'){pointer=null;return}
 pointer={x:e.clientX,y:e.clientY,left:stage.scrollLeft,top:stage.scrollTop,
          pan:viewer.classList.contains('enlarged'),mouse:e.pointerType==='mouse'};
});
stage.addEventListener('pointermove',e=>{
 if(!pointer?.pan||!pointer.mouse||!e.buttons)return;
 if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>4){
  stage.setPointerCapture(e.pointerId);
  stage.scrollTo(pointer.left+pointer.x-e.clientX,pointer.top+pointer.y-e.clientY);
  ignoreTap=performance.now()+350;
 }
});
stage.addEventListener('pointerup',e=>{
 if(!pointer)return;
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
 if(!pointer.pan&&Math.abs(dx)>48&&Math.abs(dx)>1.4*Math.abs(dy)&&current.length>1){
  ignoreTap=performance.now()+350;
  open(current,active+(dx>0?-1:1));
 }
 pointer=null;
});
stage.addEventListener('pointercancel',()=>{pointer=null});
addEventListener('resize',()=>{updateFolio();if(viewer.open)fit()});
function clear(){
 const old=stage.querySelector('video');
 if(old){old.pause();old.removeAttribute('src');old.load()}
 pointer=null;zoom.hidden=true;
 stage.removeAttribute('aria-busy');
 fit();stage.replaceChildren();
 viewer.style.removeProperty('--aspect');
}
function retry(card,media){
 if(!media.isConnected)return;
 stage.removeAttribute('aria-busy');
 const button=document.createElement('button');
 button.className='retry';button.textContent=card.video?'Retry film':'Retry image';
 button.onclick=()=>open(current,active);
 stage.replaceChildren(button);
}
async function open(list,index){
 current=list; active=(index+list.length)%list.length;
 const card=current[active];
 if(list===gallery){
  focusBefore=reel.children[active];
  if(viewer.open)focusBefore.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 }else if(!viewer.open)focusBefore=document.activeElement;
 if(card.id){
  // When paging from footage to an interactive cutscene the old player
  // must be paused and closed before the story acquires keyboard focus.
  if(viewer.open){clear();viewer.close()}
  if(document.body.dataset.replay)return;
  try{
   document.body.dataset.replay='true';
   const result=await playFilm(card.id,{replay:true,prefs:{sound:true}});
   if(result==='unavailable')throw Error('Film unavailable');
  }catch{
   open([painting(card.title,card.poster,'Cutscene artwork')],0);
  }finally{
   delete document.body.dataset.replay;
   const source=reel.children[active];
   if(!viewer.open&&source&&list===gallery)source.focus({preventScroll:true});
  }
  return;
 }
 // Keep keyboard paging inside the dialog while the new image loads.
 if(viewer.open&&document.activeElement===zoom)$('.dismiss').focus({preventScroll:true});
 clear();
 $('#caption').textContent=card.title;
 $('#kind').textContent=current.length===1?card.kind:card.kind+' · '+digits(active+1)+' / '+digits(current.length);
 $('.forward').disabled=$('.backward').disabled=current.length===1;
 for(const el of [$('.forward'),$('.backward')])el.style.visibility=el.disabled?'hidden':'visible';
 if(card.video){
  const v=document.createElement('video');v.playsInline=true;v.controls=true;v.preload='metadata';v.poster=card.poster;
  v.setAttribute('aria-label',card.title);v.src=card.video;
  if(card.captions){
   const t=document.createElement('track');
   t.kind='captions';t.label='English';t.srclang='en';t.src=card.captions;v.append(t);
  }
  v.addEventListener('error',()=>{
   if(v.hasAttribute('src'))retry(card,v);
  },{once:true});
  stage.append(v);v.play().catch(()=>{});
 }else{
  const art=new Image();
  art.alt=card.alt||card.title;art.draggable=false;art.decoding='async';
  stage.setAttribute('aria-busy','true');
  const thumb=list===gallery&&focusBefore?.querySelector('img');
  if(thumb?.naturalWidth)viewer.style.setProperty('--aspect',thumb.naturalWidth/thumb.naturalHeight);
  art.onload=()=>{
   if(!art.isConnected)return;
   viewer.style.setProperty('--aspect',art.naturalWidth/art.naturalHeight);
   stage.removeAttribute('aria-busy');
   zoom.hidden=false;
  };
  art.onerror=()=>retry(card,art);
  stage.append(art);art.src=card.poster;
 }
 if(!viewer.open)viewer.showModal();
}
$('.dismiss').onclick=()=>viewer.close();
viewer.addEventListener('close',()=>{
 if(viewer.open)return;
 clear();
 if(!document.body.dataset.replay)focusBefore?.focus({preventScroll:true});
});
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
$('.backward').onclick=()=>open(current,active-1);
$('.forward').onclick=()=>open(current,active+1);
viewer.addEventListener('keydown',e=>{
 if(e.target.tagName==='VIDEO'||e.altKey||e.ctrlKey||e.metaKey)return;
 if(!zoom.hidden){
  if(e.key==='+'||e.key==='='){e.preventDefault();enlarge();return}
  if(e.key==='-'||e.key==='0'){e.preventDefault();fit();return}
  const delta={ArrowLeft:[-94,0],ArrowRight:[94,0],ArrowUp:[0,-94],ArrowDown:[0,94]}[e.key];
  if(viewer.classList.contains('enlarged')&&delta){
   e.preventDefault();
   stage.scrollBy(...delta);
   return;
  }
 }
 if(current.length<2)return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();open(current,active+(e.key==='ArrowRight'?1:-1))}
});
$('#watch').onclick=()=>open([trailer],0);
$('#share').onclick=async()=>{
 const url=new URL('visit/',document.baseURI).href;
 try{if(navigator.share){await navigator.share({title:'The Fallow Crown',url});return}}
 catch(e){if(e.name==='AbortError')return}
 const box=$('#copy'),input=box.querySelector('input');input.value=url;
 box.querySelector('button').onclick=()=>box.close();box.showModal();input.select();
 try{await navigator.clipboard.writeText(url);box.querySelector('h2').textContent='Link copied'}catch{}
};
function route(){
 const [category,id]=location.hash.slice(1).split('/');
 if(['story','company'].includes(category)){document.getElementById(category).scrollIntoView({block:'start',behavior:'instant'});return}
 let target=category==='cutscenes'?gallery.findIndex(c=>c.id===(id||'bell-in')):
  category==='art'?gallery.findIndex(c=>c.kind==='Illustration'):
  gallery.findIndex(c=>c.anchor===category);
 if(target<0)target=0;
 if(category){
  reel.children[target].scrollIntoView({block:'center',inline:'center',behavior:'instant'});
  if(category==='cutscenes'&&gallery[target].id===id)open(gallery,target);
 }
}
mountGallery(gallery);
addEventListener('hashchange',route);
requestAnimationFrame(route);
