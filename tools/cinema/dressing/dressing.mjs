import {jobs,company,views,source,miniature,fittingHref} from './portraits.mjs';
import guide from './guide.mjs';

const $=selector=>document.querySelector(selector);
const groups={jobs,company},angles=$('#views'),minis=$('#minis'),pair=$('#pair');
const first=$('figure'),second=first.cloneNode(true);
first.after(second);
const panes=[first,second].map(figure=>{
 const find=s=>figure.querySelector(s);
 return {figure,frame:find('.frame'),image:find('.shot'),title:find('h2'),select:find('select'),
  tag:find('.tag'),position:find('.position'),caption:find('.caption'),prev:find('.prev'),next:find('.next')};
});
const saved={jobs:[jobs[0],jobs[1]],company:[company[0],company[1]]};
const guideButton=$('#skills'),book=$('#guide'),sheets=book.querySelector('.sheets');
let group,angle='face',paired=false,active=0;
const list=()=>groups[group],current=()=>saved[group],people=()=>group==='company';
const offset=(item,delta)=>list()[(list().indexOf(item)+delta+list().length)%list().length];
function route(key,items,compare=paired,view=angle){
 const parts=[key,items[0].id];
 if(compare)parts.push(items[1].id);
 if(key==='company'&&view!=='face')parts.push(view);
 return '#'+parts.join('/');
}
function enter(){
 if(book.open)book.close();
 const [which,id,other,view]=location.hash.slice(1).split('/');
 group=Object.hasOwn(groups,which)?which:'jobs';
 const a=list().find(i=>i.id===id)||list()[0];
 const b=list().find(i=>i.id===other&&i!==a);
 saved[group]=[a,b||offset(a,1)];
 paired=!!b;
 if(people()){
  const lens=b?view:other;
  angle=Object.hasOwn(views,lens)?lens:'face';
 }
 active=0;
 draw();
 if(which==='jobs'&&a.id===id&&(b?view==='skills':other==='skills'))guideButton.click();
}
function mark(link,on){
 if(on)link.setAttribute('aria-current','true');
 else link.removeAttribute('aria-current');
}
function target(side){
 active=side;
 const selected=people()?null:current()[side];
 const play=$('#play');
 play.href=fittingHref(selected);
 if(selected)play.setAttribute('aria-label','Open fitting room · '+selected.name);
 else play.removeAttribute('aria-label');
 for(const [n,pane] of panes.entries())pane.figure.toggleAttribute('data-active',n===side);
}
function setItem(side,item){
 const row=current();
 if(!paired)row[1]=offset(item,1);
 else if(item===row[1-side])row[1-side]=row[side];
 row[side]=item;
 target(side);draw();
}
function step(side,delta){
 // In a comparison, stepping through one column keeps the other still.
 const next=offset(current()[side],delta);
 setItem(side,paired&&next===current()[1-side]?offset(next,delta):next);
}
function buildIndex(){
 for(const {select} of panes)select.replaceChildren(...list().map(i=>new Option(i.name,i.id)));
 minis.setAttribute('aria-label',people()?'Choose a portrait':'Choose an outfit');
 minis.replaceChildren(...list().map(item=>{
  const link=document.createElement('a'),img=new Image(),rim=document.createElement('span');
  link.title=item.name;
  link.setAttribute('aria-label',item.name);
  img.alt='';img.src=miniature(item);
  rim.append(img);link.append(rim);
  return link;
 }));
}
function draw(){
 const row=current(),hash=route(group,row);
 if(hash!==location.hash)history.replaceState(null,'',hash);
 if(document.body.dataset.group!==group)buildIndex();
 document.body.dataset.group=group;
 document.body.toggleAttribute('data-pair',paired);
 pair.setAttribute('aria-pressed',paired);
 angles.hidden=!people();
 guideButton.hidden=people();
 for(const [key,items] of Object.entries(saved)){
  const tab=$('#'+key);
  tab.href=route(key,items);mark(tab,key===group);
 }
 for(const link of angles.children){
  link.href=route(group,row,paired,link.dataset.angle);mark(link,link.dataset.angle===angle);
 }
 second.hidden=!paired;
 minis.hidden=paired;
 for(const [i,link] of [...minis.children].entries()){
  link.href=route(group,[list()[i]],false);mark(link,list()[i]===row[0]);
 }
 target(paired?active:0);
 const lens=people()?angle:'';
 for(const [i,pane] of panes.entries()){
  if(i&&!paired)break;
  const item=row[i],position=list().indexOf(item)+1;
  const noun=people()?'portrait':'job',side=paired?(i?'right ':'left '):'';
  const number=String(position).padStart(2,'0')+' / '+String(list().length).padStart(2,'0');
  pane.prev.setAttribute('aria-label','Previous '+side+noun);
  pane.next.setAttribute('aria-label','Next '+side+noun);
  pane.select.hidden=!paired;
  pane.select.setAttribute('aria-label','Choose '+side+noun);
  pane.select.value=item.id;
  pane.title.textContent=item.name;
  pane.position.textContent=(paired?'':people()?'The company  ·  ':'Mara Venn  ·  ')+number;
  pane.tag.textContent=item.detail;
  pane.caption.textContent=item.caption;
  const alt=people()?item.name+' · '+views[lens]:'Mara Venn as '+item.name;
  const src=source(item,lens);
  pane.frame.setAttribute('aria-label','Open full-size image in a new tab · '+alt);
  pane.frame.href=src;
  pane.image.alt=alt;
  if(pane.image.getAttribute('src')!==src)pane.image.src=src;
 }
 const title=row.slice(0,paired?2:1).map(i=>i.name).join(' and ')+(lens?' · '+views[lens]:'');
 $('#spoken').textContent=title;
 document.title=title+' · The Wardrobe · The Fallow Crown';
}
for(const [id,text] of Object.entries(views)){
 const link=document.createElement('a');
 link.dataset.angle=id;link.textContent=text;angles.append(link);
}
// A quick tap immediately after a swipe can arrive without a synthetic
// click on touch browsers. Commit on release inside Compare, once only.
let tapped=false;
pair.addEventListener('pointerdown',()=>{tapped=false});
pair.addEventListener('pointerup',e=>{
 if(e.pointerType!=='touch'||!e.isPrimary||!pair.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
 tapped=true;
 pair.click();
});
pair.addEventListener('click',e=>{
 if(tapped&&e.detail)return;
 paired=!paired;
 active=paired?1:0;
 draw();
});
for(const [i,pane] of panes.entries()){
 const {figure,frame,select}=pane;
 for(const event of ['pointerdown','focusin'])figure.addEventListener(event,()=>target(i));
 pane.prev.addEventListener('click',()=>step(i,-1));
 pane.next.addEventListener('click',()=>step(i,1));
 select.addEventListener('change',()=>setItem(i,list()[select.selectedIndex]));
 // A tap opens the original. Only a deliberate horizontal swipe turns
 // the page. Vertical scroll, zoom and native select behaviour stay intact.
 let origin,ignoreUntil=0;
 frame.addEventListener('pointerdown',e=>{
  origin=e.isPrimary&&e.button===0?e:null;
  ignoreUntil=0;
 });
 frame.addEventListener('pointercancel',()=>{origin=null});
 frame.addEventListener('pointerup',e=>{
  if(!origin||origin.pointerId!==e.pointerId)return;
  const dx=e.clientX-origin.clientX,dy=e.clientY-origin.clientY;origin=null;
  if(Math.abs(dx)<35||Math.abs(dx)<1.4*Math.abs(dy))return;
  ignoreUntil=performance.now()+450;
  step(i,dx<0?1:-1);
 });
 frame.addEventListener('click',e=>{if(e.detail&&performance.now()<ignoreUntil)e.preventDefault()});
}
window.addEventListener('keydown',e=>{
 if(book.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('select'))return;
 if(e.key==='Escape'&&paired){pair.click();pair.focus();return}
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 step(paired&&e.shiftKey?1-active:active,e.key==='ArrowRight'?1:-1);
});

// The portraits remain selected when returning from a single or paired guide.
function leaf(item){
 const entry=guide[item.id];
 const sheet=document.createElement('section');
 sheet.className='leaf';
 sheet.setAttribute('aria-label',item.name);
 const title=document.createElement('div');
 title.className='guide-name';
 const img=new Image(),h=document.createElement('h3');
 img.src=miniature(item);img.alt='';
 h.textContent=item.name;
 const portrait=document.createElement('span');
 portrait.className='portrait';
 portrait.append(img);
 title.append(portrait,h);
 sheet.append(title);
 const field=(k,body,meta)=>{
  const box=document.createElement('div'),key=document.createElement('p'),value=document.createElement('p');
  key.className='guide-label';
  key.textContent=k;
  value.textContent=body;
  box.append(key,value);
  if(meta){
   const note=document.createElement('p');
   note.className='guide-cost';note.textContent=meta;
   box.append(note);
  }
  sheet.append(box);
 };
 field('Unlock',entry.gate);
 field('Job bonus',entry.bonus);
 for(const [i,skill] of entry.skills.entries()){
  const cost=skill.jp+' JP';
  const orders=entry.focus+' Focus · '+entry.uses+(entry.uses===1?' use':' uses');
  field(skill.name,skill.info,i?'Trait · '+cost:orders+' · '+cost);
 }
 const link=document.createElement('a');
 link.className='try';
 link.textContent='Try on';
 link.setAttribute('aria-label','Try on '+item.name);
 link.href=fittingHref(item);
 sheet.append(link);
 return sheet;
}
guideButton.addEventListener('click',()=>{
 if(people())return;
 $('#guide-title').textContent=paired?'Compare battle skills':'Battle skills';
 sheets.replaceChildren(...current().slice(0,paired?2:1).map(leaf));
 book.showModal();
 history.replaceState(null,'',route(group,current())+'/skills');
 sheets.scrollTop=0;
});
book.querySelector('.guide-top button').onclick=()=>book.close();
book.addEventListener('click',e=>{if(e.target===book)book.close()});
book.addEventListener('close',()=>{
 const path=route(group,current());
 if(!book.open&&location.hash===path+'/skills')history.replaceState(null,'',path);
});
window.addEventListener('hashchange',enter);
enter();
