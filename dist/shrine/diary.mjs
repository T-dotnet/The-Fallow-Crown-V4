import {route as editionURL,campaign3} from '../v3/routes.mjs';
// Mounted by the title ledger. Nothing in this view advances the campaign.
import {diaryStore,unlockedPages} from './diary-progress.mjs';
import {campaignPages,projectPages,selectPages,tally} from './diary-pages.mjs';
import * as draw from './diary-render.mjs';
import {diaryArt} from './diary-art.mjs';
import {glyph} from './diary-ink.mjs';
import {bossCalls} from './jobs.mjs';

export function diaryCounts(book,films){
 const record=diaryStore().discoveries(book),found=unlockedPages(record);
 return tally(campaignPages(films).map(page=>({
  found:found.has(page.id),unread:found.has(page.id)&&!record.read.includes(page.id)
 })));
}

const defaults=()=>({section:'all',act:0,filter:'all',query:'',search:false});
const compact='(max-width:720px), (max-height:499px)';
const gestureSpace=el=>!el.closest('a, button, input, select, dialog');
export const prologueReplay=(edition,complete=false)=>editionURL('/prologue/?v='+edition+'&replay=1'+(complete?'&edition=complete':''));

export function mountDiary(root,{book,films=[],onExit,onReplay,onTurn,
 store=diaryStore(),loadNotes=()=>import('./diary-notes.mjs')}){
 const {discoveries,markRead,toggleBookmark,isTemporary,key,complete,edition}=store;
 const controller=new AbortController(),{signal}=controller;
 const onePage=matchMedia(compact),less=matchMedia('(prefers-reduced-motion: reduce)');
 const reduced=()=>less.matches||document.body.classList.contains('still');
 const leaves=campaignPages(films);
 let notes={places:{},enemies:{},giants:{}},ready=false;
 let record=discoveries(book),pages=projectPages(leaves,record,notes);
 let view='home',state=defaults(),selected='',reading=false,playing=false;
 let queue=[],kept=0,noticeTimer,point,seq=0,fromChronicle=0;
 const page=id=>pages.find(p=>p.id===id);
 const listen=(el,event,handler,options={})=>{
  if(el===onePage&&!el.addEventListener){
   el.addListener?.(handler);
   signal.addEventListener('abort',()=>el.removeListener?.(handler),{once:true});
  }else el.addEventListener(event,handler,{...options,signal});
 };
 root.innerHTML=draw.shell();
 const host=root.querySelector('.diary'),$=selector=>host.querySelector(selector);
 const spread=$('.di-book'),glass=$('.di-glass');
 // A missing HD plate must never break the next page or loop on failure.
 listen(host,'error',({target})=>{
  const original=target.dataset?.original;
  if(!original)return;
  delete target.dataset.original;
  target.src=original;
 },{capture:true});
 listen(glass,'close',()=>{
  const image=$('.di-glass img');
  if(!glass.open&&image.dataset.original){
   delete image.dataset.original;
   image.removeAttribute('src');
  }
 });
 const focus=selector=>$(selector)?.focus({preventScroll:true});
 const project=next=>{
  record=next;pages=projectPages(leaves,record,notes);
 };
 function announce(message,visible=false){
  clearTimeout(noticeTimer);
  const el=$('.di-status');
  el.classList.toggle('di-show',visible);el.textContent=message;
  noticeTimer=setTimeout(()=>{el.textContent='';el.classList.remove('di-show')},2600);
 }
 function animate(el,dir=1){
  if(!el||reduced()||!el.animate)return;
  el.getAnimations().forEach(a=>a.cancel());
  el.style.transformOrigin=dir>0?'left center':'right center';
  el.animate([{transform:'perspective(950px) rotateY('+dir*13+'deg)',opacity:.32},
   {transform:'perspective(950px) rotateY(0deg)',opacity:1}],{duration:310,easing:'cubic-bezier(.16,.76,.23,1)'});
 }
 function header(){
  const short=view==='index'&&onePage.matches&&reading;
  host.dataset.view=view;host.classList.toggle('di-reading',reading);
  $('.di-back span').textContent=view==='home'?'Main menu':short?'Index':fromChronicle?'Chronicles':'Contents';
  $('.di-progress').innerHTML=draw.progress(pages,complete);
 }
 function home(){
  // Preserve the incoming link during the initial render. Clear it once
  // the reader explicitly returns from a film or act to Contents.
  const film=view==='index'&&(edition===1||campaign3())&&page(location.hash.slice(1))?.section==='cutscenes';
  const act=campaign3()&&view!=='home'&&/^#act-[1-5]$/.test(location.hash);
  if(film||act)
   history.replaceState(history.state,'',location.pathname+location.search);
  seq++;view='home';reading=false;selected='';state=defaults();fromChronicle=0;
  project(discoveries(book));header();
  // Diary discoveries survive switching saves. A first boss seal opens the gallery.
  const gallery=!globalThis.__place||complete||bossCalls({cleared:record.victories}).length>0;
  spread.innerHTML=draw.contents(pages,isTemporary(),complete,gallery);
  animate($('.di-contents'),-1);focus('.di-head h1');
 }
 function chronicles(index){
  seq++;view='chronicles';reading=false;fromChronicle=0;header();
  kept=Number.isInteger(index)&&index>=0&&index<5?index:0;
  if(campaign3())history.replaceState(history.state,'',location.pathname+location.search+'#act-'+(kept+1));
  spread.innerHTML=draw.chronicles(kept,complete);
  animate($('.di-chronicles article'));
  focus(index==null?'.di-chronicles h2':'.di-era[aria-pressed="true"]');
 }
 function pocket(index){
  seq++;view='pocket';header();
  const items=draw.mementos(record,pages);
  kept=index??items.findLastIndex(i=>i.earned);
  spread.innerHTML=draw.keepsakes(items,kept);
  animate($('.di-pocket article'));
  focus(index==null?'.di-pocket h2':'.di-token[aria-pressed="true"]');
 }
 function revealRow(){
  const row=$('.di-row[aria-current="true"]'),list=$('.di-list');
  if(!row||!list)return;
  const box=list.getBoundingClientRect(),at=row.getBoundingClientRect();
  if(at.top<box.top)list.scrollTop-=box.top-at.top+30;
  if(at.bottom>box.bottom)list.scrollTop+=at.bottom-box.bottom+4;
 }
 function redrawList(reset=false){
  const area=$('.di-list'),before=reset?0:area.scrollTop;
  const list=queue.map(page);
  area.innerHTML=draw.rows(list,selected)||draw.empty(state);
  area.scrollTop=before;
 }
 // Keep loaded thumbnails, focus and scroll position when an annotation or
 // selection changes. Rebuilding the list here would flash the illustrations.
 function updateRow(){
  const p=page(selected),row=$('.di-row[data-key="'+selected+'"]');
  if(!p||!row)return;
  $('.di-row[aria-current="true"]')?.setAttribute('aria-current','false');
  row.setAttribute('aria-current','true');
  row.title=draw.rowLabel(p);row.setAttribute('aria-label',row.title);
  row.querySelector('.di-bits').innerHTML=draw.rowMarks(p);
 }
 function moreState(){
  const area=$('.di-rollers'),more=$('.di-more');
  if(!area||!more)return;
  const max=area.scrollHeight-area.clientHeight;
  more.hidden=max<=5;
  const top=max-area.scrollTop<7;
  area.classList.toggle('di-scrolled',area.scrollTop>8);
  if(more.classList.contains('di-to-top')===top)return;
  more.classList.toggle('di-to-top',top);
  more.querySelector('span').textContent=top?'Top':'More';
  more.title=top?'Back to the top of this page':'Read further down this page';
  more.setAttribute('aria-label',more.title);
 }
 function more(){
  const area=$('.di-rollers');
  const top=$('.di-more').classList.contains('di-to-top')?0:area.scrollTop+area.clientHeight*.8;
  area.scrollTo({top,behavior:reduced()?'instant':'smooth'});
 }
 const resize=new ResizeObserver(moreState);
 function renderPage(dir=0){
  resize.disconnect();
  const pane=$('.di-pane'),p=page(selected);
  pane.innerHTML=draw.reader(p,pages);
  if(p){
   $('.di-pager').innerHTML=draw.pager(queue.indexOf(selected),queue.length);
   resize.observe($('.di-rollers'));resize.observe($('.di-rollers article'));
   moreState();
   if(dir)animate($('.di-rollers'),dir);
  }
 }
 function readSelected(){
  const p=page(selected);
  if(p?.unread&&(reading||!onePage.matches))project(markRead(selected));
 }
 // A filtered set of unread leaves is a reading queue. Keep it stable while
 // turning pages even as the book records them. Re-filter on returning to it.
 function filter({keep=false,reset=true,consume=true,reader=false}={}){
  queue=selectPages(pages,state).map(p=>p.id);
  if(!keep||!queue.includes(selected))selected=queue.find(id=>page(id).found)||queue[0]||'';
  reading=reader&&!!selected;if(consume)readSelected();header();redrawList(reset);renderPage();
  if(!onePage.matches||keep)revealRow();
 }
 function displayIndex(options={}){
  view='index';spread.innerHTML=draw.indexPanel(state)+draw.paper();
  filter(options);animate($('.di-index'),-1);
  focus('.di-tab[aria-pressed="true"]');
 }
 async function browse(scope='all',filter='all',target='',act=0){
  const token=++seq;
  // Description text is consulted only on opening a section. The menu and
  // its progress badge need no enemy statistics or film player.
  if(!ready){
   try{notes=await loadNotes();ready=true}
   catch{
    if(!signal.aborted&&token===seq)announce('Could not load the field notes. Try again.',true);
    return;
   }
  }
  if(signal.aborted||token!==seq)return;
  project(discoveries(book));
  state={...defaults(),section:scope,filter,act};
  if(view==='chronicles')fromChronicle=act;
  selected=target;
  displayIndex({keep:!!target});
  if(target)open(target);
 }
 function open(id,dir=1,control=''){
  if(!queue.includes(id))return;
  selected=id;reading=true;
  readSelected();header();updateRow();renderPage(dir);revealRow();
  if(control==='row'&&!onePage.matches)focus('.di-row[aria-current="true"]');
  else if(control==='prev'||control==='next')focus('.di-'+control);
  else focus('.di-rollers h2');
  announce(page(id).title+', page '+(queue.indexOf(id)+1)+' of '+queue.length);
 }
 function turn(dir,control=''){
  if(view==='chronicles'){onTurn?.('select');return chronicles((kept+dir+5)%5)}
  if(view==='pocket'){
   const n=draw.mementos(record,pages).length;
   return pocket((kept+dir+n)%n);
  }
  if(view!=='index'||queue.length<2)return;
  const i=queue.indexOf(selected);
  onTurn?.('select');
  open(queue[(i+dir+queue.length)%queue.length],dir,control);
 }
 function index(){
  const before=$('.di-list').scrollTop;
  if(onePage.matches||state.filter==='new'||state.filter==='pinned')filter({keep:true,reset:false});
  reading=false;header();
  $('.di-list').scrollTop=before;revealRow();
  focus(selected?'.di-row[aria-current="true"]':'.di-tab[aria-pressed="true"]');
 }
 function leave(){
  if(view==='index'&&reading&&onePage.matches)return index();
  if(view==='index'&&fromChronicle)return chronicles(fromChronicle-1);
  if(view==='home')return onExit?.();
  home();
 }
 function search(){
  state.search=!state.search;
  const input=$('.di-tools input');
  $('.di-selects').hidden=state.search;
  input.hidden=!state.search;
  const button=$('.di-search'),label=state.search?'Close search':'Search this section';
  button.innerHTML=glyph(state.search?'close':'search');
  button.title=label;button.setAttribute('aria-label',label);
  if(state.search)return input.focus();
  input.value=state.query='';filter();button.focus();
 }
 function pin(){
  if(!page(selected)?.found)return;
  readSelected();
  project(toggleBookmark(selected));
  const p=page(selected);
  $('.di-ribbon').outerHTML=draw.ribbon(p);
  focus('.di-ribbon');updateRow();
  announce((p.pinned?'Bookmark added':'Bookmark removed')+(isTemporary()?' · This session only':''),true);
 }
 function part(index){
  const parts=page(selected)?.parts;
  if(!parts?.[index])return;
  $('.di-chart').innerHTML=draw.partChart(parts,index);
  focus('.di-part[aria-pressed="true"]');
  const box=$('.di-chart').getBoundingClientRect(),area=$('.di-rollers');
  const excess=box.bottom-area.getBoundingClientRect().bottom+12;
  if(excess>0)area.scrollTop+=excess;
 }
 async function replay(){
  const p=page(selected);
  if(playing||!p?.found||p.section!=='cutscenes'||!onReplay)return;
  readSelected();updateRow();playing=true;
  try{
   if(p.id==='prologue')location.assign(prologueReplay(edition,complete));
   else await onReplay(p.id);
  }
  catch{if(!signal.aborted)announce('The scene could not play. Try again.',true)}
  finally{
   playing=false;
   if(!signal.aborted)focus('.di-screen');
  }
 }
 function zoom(active){
  const button=$('.di-zoom');
  glass.classList.toggle('di-zoomed',active);
  button.title=active?'Zoom out':'Zoom in';button.setAttribute('aria-label',button.title);
  button.innerHTML=glyph(active?'out':'in');
  const frame=$('.di-glass-image');
  frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;
  frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2;
 }
 function enlarge(plate=false){
  const p=plate?{found:true,src:'/shrine/art/diary.webp',title:'The kingfisher and the key'}:page(selected);
  if(!p?.found)return;
  const image=$('.di-glass img');
  const src=diaryArt(p.src);
  if(src!==p.src)image.dataset.original=p.src;
  else delete image.dataset.original;
  image.src=src;image.alt=p.title;
  $('.di-glass footer span').textContent=p.title;
  glass.showModal();zoom(false);focus('.di-close');
 }
 function act(action,value){
  if(playing)return;
  if(action==='prev'||action==='next')return turn(action==='prev'?-1:1,action);
  onTurn?.(action==='back'||action==='close'?'cancel':action==='pin'?'confirm':'select');
  switch(action){
   case 'back':return leave();
   case 'chronicles':return chronicles(value==null?undefined:Number(value));
   case 'act-films':if(campaign3()&&view==='chronicles'&&kept<2)return browse('cutscenes','all','',kept+1);return;
   case 'pocket':return pocket();
   case 'token':return pocket(Number(value));
   case 'section':return browse(value);
   case 'new':case 'pinned':return browse('all',action);
   case 'open':return open(value,queue.indexOf(value)<queue.indexOf(selected)?-1:1,'row');
   case 'related':if(page(value)?.found)return browse(page(value).section,'all',value);return;
   case 'list':return index();
   case 'more':return more();
   case 'pin':return pin();
   case 'part':return part(Number(value));
   case 'replay':return replay();
   case 'enlarge':return enlarge();
   case 'enlarge-cover':return enlarge(true);
   case 'zoom':return zoom(!glass.classList.contains('di-zoomed'));
   case 'close':return glass.close();
   case 'search':return search();
   case 'reset':return browse();
  }
 }
 listen(host,'click',e=>{
  const button=e.target.closest('button[data-d]');
  if(button&&!button.disabled)act(button.dataset.d,button.dataset.key);
  else if(e.target.closest('.di-glass-image img'))act('zoom');
  else if(e.target.matches('.di-glass-image'))act('close');
 });
 listen(host,'change',e=>{
  const {value,dataset}=e.target;
  if(dataset.d==='filter')state.filter=value;
  else if(dataset.d==='act')state.act=Number(value);
  else return;
  filter();
 });
 listen(host,'input',e=>{
  if(e.target.matches('.di-tools input')){
   state.query=e.target.value;filter({consume:false});
  }
 });
 listen(host,'scroll',e=>{if(e.target.matches('.di-rollers'))moreState()},{capture:true,passive:true});
 listen(window,'keydown',e=>{
  if(playing||document.querySelector('dialog[open]')||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'){
   e.preventDefault();
   return act(state.search&&(!reading||e.target.matches('input'))?'search':'back');
  }
  if(e.target.matches('input,select'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   if(view==='home'||(onePage.matches&&view==='index'&&!reading))return;
   e.preventDefault();
   turn(e.key==='ArrowRight'?1:-1);
  }
  if((e.key==='ArrowUp'||e.key==='ArrowDown')&&e.target.matches('.di-row')){
   e.preventDefault();
   const rows=[...host.querySelectorAll('.di-row')],i=rows.indexOf(e.target);
   rows[(i+(e.key==='ArrowUp'?-1:1)+rows.length)%rows.length]?.focus();
  }
 });
 listen(host,'pointerdown',e=>{
  point=e.isPrimary&&e.pointerType!=='mouse'&&e.target.closest('.di-rollers,.di-pocket,.di-illuminated')&&gestureSpace(e.target)?
   {x:e.clientX,y:e.clientY,id:e.pointerId}:null;
 });
 listen(host,'pointercancel',()=>point=null);
 listen(host,'pointerup',e=>{
  const p=point;point=null;
  if(playing||p?.id!==e.pointerId)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(Math.abs(dx)>Math.max(52,1.65*Math.abs(dy)))turn(dx<0?1:-1);
 });
 listen(onePage,'change',()=>{
  if(view==='index'){
   readSelected();redrawList();header();
   if(!onePage.matches)revealRow();
  }
 });
 listen(window,'storage',e=>{
  const prologue=!complete&&e.key==='fallow.prologue.seen.'+edition;
  if(playing||glass.open||e.key!==key&&!prologue)return;
  project(discoveries(book));
  if(view==='home')home();
  else if(view==='pocket')pocket(kept);
  else if(view==='chronicles')header();
  else{
   const focused=$('.di-rollers')?.contains(document.activeElement);
   filter({keep:true,reset:false,reader:reading});
   if(focused)focus('.di-rollers h2');
  }
 });
 home();
 // Film links reopen the same leaf and focus its heading, including in
 // the one-page mobile reader. A locked link still shows the sealed page.
 const film=location.hash.slice(1);
 if(campaign3()&&/^act-[1-5]$/.test(film))chronicles(Number(film.at(-1))-1);
 else if(page(film)?.section==='cutscenes')void browse('cutscenes','all',film);
 return ()=>{
  seq++;controller.abort();resize.disconnect();clearTimeout(noticeTimer);
  if(glass.open)glass.close();
  host.remove();
 };
}
