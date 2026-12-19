import {films,playFilm} from '../shrine/cinema.mjs';

const $=q=>document.querySelector(q);
const reel=$('#reel'),viewer=$('#viewer'),stage=$('.stage'),wish=$('#wish');
const film=(title,file,poster=file,captions=true)=>({title,kind:'Gameplay',video:'screens/'+file+'.mp4',
 poster:'screens/'+poster+'.jpg',captions:captions?'screens/'+file+'.vtt':null});
const painting=(title,poster,kind='Illustration')=>({title,poster,kind});
const concept=(title,id)=>painting(title,'screens/'+id+'.jpg','Concept art');
const trailer=film('Candle Row','story-trailer');
trailer.kind='Story trailer';
const collections={
 gameplay:{label:'Gameplay',items:[
  film('Glassfen','combat','glassfen',false),
  film('Reedmarket','village','town'),
  film('The Drowned Bell','bell','bell-face',false),
  film('The Crossing','gameplay-1'),
  film('The Company','gameplay-2','recruits-in-glassfen'),
  film('The Eastern Shrine','gameplay-teaser'),
  film('The Flood Ledger','map-motion','first-road',false),
  film('The East Light','story-teaser'),
  trailer
 ]},
 cutscenes:{label:'Cutscenes',items:films.map(f=>({...f,kind:'Cutscene'}))},
 art:{label:'Art',items:[
  painting('The Queen','shrine/art/queen.webp'),
  painting('Candle Row','shrine/art/flood.webp'),
  painting('Mara Venn','visit/halo.webp'),
  painting('The Lanterns','shrine/art/rescue.webp'),
  painting('A Winter Road','shrine/art/winter-atlas.webp','Map painting'),
  painting('The Ledger','shrine/art/ledger.webp'),
  concept('The Sunken Choir','sunken-choir'),
  concept('The Last Key','last-key'),concept('The Seventh Tooth','seventh-tooth'),
  concept('The Keeper of Grain','keeper-of-grain')
 ]}
};
let tab='',active=-1,current=[],focusBefore,toast;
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
function bringIntoView(){
 const shelf=$('.library'),box=shelf.getBoundingClientRect();
 const move=box.top-22;
 if(box.bottom>innerHeight||box.top<0)scrollBy({top:move,behavior:motion()});
}
function shelve(id,scroll=false){
 const key=Object.hasOwn(collections,id)?id:'gameplay';
 if(tab!==key){
  tab=key;
  const {label,items}=collections[tab];
  $('#label').textContent=label;
  for(const a of document.querySelectorAll('nav a')){
   if(a.dataset.shelf===key)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
  }
  reel.replaceChildren();
  items.forEach((card,i)=>{
   const item=document.createElement('button');
   item.className='item';
   const hint=card.act?'Act '+(card.act===1?'I':'II')+' · '+card.place+' · ':'';
   item.setAttribute('aria-label',(card.video||card.id?'Play ':'View ')+hint+card.title);
   const still=document.createElement('span');still.className='still';
   const cover=new Image();cover.src=card.poster;cover.alt='';cover.decoding='async';cover.loading=i<3?'eager':'lazy';
   still.append(cover);
   if(card.video||card.id)still.append(document.createElement('i'));
   const caption=document.createElement('span');caption.className='art-name';caption.textContent=card.title;
   item.append(still,caption);item.addEventListener('click',()=>open(items,i));reel.append(item);
  });
  reel.scrollTo({left:0,behavior:'instant'});
 }
 if(scroll)requestAnimationFrame(bringIntoView);
}
function turn(delta){
 const width=reel.children[1].offsetLeft-reel.children[0].offsetLeft;
 const last=reel.scrollWidth-reel.clientWidth;
 const pos=reel.scrollLeft;
 const next=delta>0&&pos>last-3?0:delta<0&&pos<3?last:Math.round(pos/width+delta)*width;
 reel.scrollTo({left:next,behavior:motion()});
}
$('.prev').onclick=()=>turn(-1);
$('.next').onclick=()=>turn(1);
function clear(){
 const old=stage.querySelector('video');
 if(old){old.pause();old.removeAttribute('src');old.load()}
 stage.replaceChildren();
}
async function open(list,index){
 current=list; active=(index+list.length)%list.length;
 const card=current[active];
 if(!viewer.open)focusBefore=document.activeElement;
 if(card.id){
  try{
   document.body.dataset.replay='true';
   const result=await playFilm(card.id,{replay:true,prefs:{sound:true}});
   if(result==='unavailable')throw Error('Film unavailable');
  }catch{
   open([painting(card.title,card.poster,'Cutscene artwork')],0);
  }finally{delete document.body.dataset.replay;focusBefore?.focus({preventScroll:true})}
  return;
 }
 clear();
 $('#caption').textContent=card.title;$('#kind').textContent=card.kind;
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
   if(!v.isConnected||!v.hasAttribute('src'))return;
   const link=document.createElement('a');link.textContent='Open film directly';link.href=v.src;stage.append(link);
  });
  stage.append(v);v.play().catch(()=>{});
 }else{
  const art=new Image();art.alt=card.title;art.src=card.poster;stage.append(art);
 }
 if(!viewer.open)viewer.showModal();
}
$('.dismiss').onclick=()=>viewer.close();
viewer.addEventListener('close',()=>{clear();focusBefore?.focus({preventScroll:true})});
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
$('.backward').onclick=()=>open(current,active-1);
$('.forward').onclick=()=>open(current,active+1);
viewer.addEventListener('keydown',e=>{
 if(e.target.tagName==='VIDEO'||current.length<2)return;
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
for(const a of document.querySelectorAll('nav a'))a.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();const next=a.dataset.shelf;
 if(location.hash!=='#'+next)history.pushState(null,'',a.href);
 shelve(next,true);
});
function route(){
 const [category,film]=location.hash.slice(1).split('/');
 if(category==='vesna'){
  shelve('gameplay');
  requestAnimationFrame(()=>$('#vesna').scrollIntoView({block:'center',behavior:'instant'}));
  return;
 }
 shelve(category,!!category);
 if(category==='cutscenes'&&film){
  const index=films.findIndex(f=>f.id===film);if(index>=0)open(collections.cutscenes.items,index);
 }
}
addEventListener('popstate',route);route();
