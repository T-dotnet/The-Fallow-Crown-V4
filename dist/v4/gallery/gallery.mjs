import {fields,paintings,summons} from './world.mjs';
import {paintingThumbnail} from '../../shrine/campaign-art.mjs';
import {portraitDetail} from '../../shrine/portraits.mjs';

const $=selector=>document.querySelector(selector);
function element(tag,style,text){
 const el=document.createElement(tag);
 if(style)el.className=style;
 if(text!=null)el.textContent=text;
 return el;
}
function button(label,handler){
 const el=element('button','',label);
 el.onclick=handler;
 return el;
}
const categories=['Battlefields','Characters','Enemies','Summons','Items','Jobs','Arts','Paintings'];
const catalogue=[...fields,...summons,...paintings];
const cards=$('#cards'),search=$('input'),detail=$('#detail'),film=$('#film'),video=$('video');
const media=$('.media'),actions=$('.actions'),filters=$('#filters');
const fieldById=new Map(fields.map(f=>[f.id,f]));
let category,filter='All',list=false,visible=[],index=0,loaded=false,failed=false,frame;

for(const name of categories){
 const link=element('a','',name);
 link.href='#'+name;
 link.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();
  if(location.hash!==link.hash)history.pushState(null,'',link.hash);
  navigate();
 };
 $('nav').append(link);
}
function navigate(){
 if(detail.open)detail.close();
 category=categories.find(c=>location.hash==='#'+c)||categories[0];
 search.value='';
 filter='All';
 filters.scrollLeft=0;
 render();
 const link=$('nav a[aria-current]');
 $('nav').scrollLeft=link.offsetLeft-$('nav').offsetLeft-12;
 scrollTo(0,0);
}
window.addEventListener('popstate',navigate);
function picture(record,large=false){
 if(record.icon){
  const el=element('span','glyph');
  el.setAttribute('aria-hidden','true');
  el.innerHTML=record.icon;
  return el;
 }
 const img=element('img');
 img.alt='';
 const source=large?(record.fullImage||portraitDetail(record.image)):paintingThumbnail(record.image);
 if(!large&&!list){
  const card=portraitDetail(record.image,'cards');
  if(card!==record.image)img.srcset=card+' 2x';
 }
 if(source!==record.image||img.srcset)img.onerror=()=>{
  img.onerror=null;
  img.removeAttribute('srcset');
  img.src=record.image;
 };
 img.src=source;
 return img;
}
function labelOf(r){
 const field=r.category==='Enemies'&&fieldById.get(r.field);
 return field?field.name:r.category==='Battlefields'?[r.group,r.kind].join(' · '):r.group;
}
function card(r,i,all){
 const el=button('',()=>inspect(i));
 el.className=list?'row':'card';
 const model=filter==='3D models'&&r.heroId;
 const figure=element('span','figure'),img=picture(model?{image:'./previews/hero-'+r.heroId+'.webp'}:r);
 if(i>7&&img.tagName==='IMG')img.loading='lazy';
 figure.append(img);
 const cap=element('span','caption');
 cap.append(element('small','',all?r.category:labelOf(r)),element('strong','',r.name));
 el.append(figure,cap);
 if(list)el.append(element('span','summary',r.description));
 return el;
}
const normal=str=>str.toLocaleLowerCase().replace(/[’']/g,'').trim();
function relevance(record,query){
 const name=normal(record.name);
 if(name===query)return 0;
 if(name.startsWith(query))return 1;
 return name.includes(query)?2:3;
}
function render(){
 const query=normal(search.value),all=!!query;
 const entries=all?catalogue.filter(r=>{
  const words=normal([r.name,r.group,r.category,...(r.tags||[]),r.description,labelOf(r),...(r.details||[]).flat()].join(' '));
  return query.split(/\s+/).every(word=>words.includes(word));
 }).sort((a,b)=>relevance(a,query)-relevance(b,query)):catalogue.filter(r=>r.category===category);
 const groups=all?categories.filter(c=>entries.some(r=>r.category===c)):[...new Set(entries.map(r=>r.group))];
 if(!all&&category==='Battlefields')groups.push('Heroic','Contract');
 if(!all&&category==='Characters')groups.splice(1,0,'3D models');
 if(!groups.includes(filter))filter='All';
 const current=all?'Results':category;
 $('h1').textContent=current;
 document.title=current+' · The Fallow Crown Version 4a Gallery';
 for(const a of $('nav').children){
  if(a.textContent===current)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 }
 const options=['All',...groups];
 const oldScroll=filters.scrollLeft;
 filters.replaceChildren(...options.map((name,i)=>{
  const b=button(name,()=>{
   filter=name;render();filters.children[i].focus({preventScroll:true});
   filters.children[i].scrollIntoView({inline:'nearest',block:'nearest'});
  });
  b.setAttribute('aria-pressed',filter===name);
  return b;
 }));
 filters.scrollLeft=oldScroll;
 visible=entries.filter(r=>filter==='All'||(all?r.category===filter:r.group===filter||r.kind===filter||filter==='3D models'&&r.heroId));
 const busy=!loaded&&(all||!['Battlefields','Paintings','Summons'].includes(category));
 cards.className=(filter==='3D models'?'models':all?filter:category)+(list?' rows':'');
 cards.setAttribute('aria-busy',busy);
 cards.replaceChildren(...visible.map((r,i)=>card(r,i,all)));
 $('output').textContent=failed?'Some entries could not load':busy?'Loading…':visible.length+(visible.length===1?' entry':' entries');
 $('#empty').hidden=busy||!!visible.length||failed;
}
function stopStage(){
 frame=null;
 media.replaceChildren();
}
function stage(r){
 stopStage();
 frame=element('iframe');
 frame.title=r.name+' · Live view';
 const options=r.heroId?{hero:1}:r.stage==='summon'?{summon:1}:{battle:r.battle};
 frame.src='./stage.html?'+new URLSearchParams({id:r.heroId||r.id,...options});
 media.append(frame);
}
function playLabel(r){
 return r.heroId?'Strike':r.stage==='summon'?'Play summon':'Animate';
}
function controls(r){
 const post=(action,ratio)=>frame?.contentWindow.postMessage({action,ratio},location.origin);
 const panel=element('div','controls');
 panel.append(button(playLabel(r),()=>post('play')));
 if(r.stage!=='summon'){
  for(const [label,title,ratio] of [['−','Zoom out',.8],['+','Zoom in',1.25],['Reset','Reset camera',0]]){
   const b=button(label,()=>post(ratio?'zoom':'reset',ratio));
   b.setAttribute('aria-label',title);
   panel.append(b);
  }
  frame.title+=' · Drag to rotate';
 }
 media.append(panel);
 if(r.stage==='summon')post('play');
}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||!frame||e.source!==frame.contentWindow)return;
 const r=visible[index];
 const event=e.data?.event;
 if(event==='close')detail.close();
 if(event==='ready')controls(r);
 if(event==='playing'||event==='ended')$('.controls button').textContent=e.data.play?'Pause':playLabel(r);
});
function navigateToField(id){
 const field=fieldById.get(id);
 if(!field)return;
 history.pushState(null,'','#Battlefields');
 navigate();
 const i=visible.indexOf(field);
 cards.children[i].focus();
 inspect(i);
}
function showMedia(r,mode){
 stopStage();
 actions.replaceChildren();
 if(mode==='stage')stage(r);
 else{
  const art=picture(mode==='painting'?{image:r.painting}:r,true);
  if(art.tagName==='IMG')art.alt=r.name;
  media.append(art);
 }
 const switchTo=(label,next)=>actions.append(button(label,()=>showMedia(r,next)));
 if(mode!=='preview')switchTo(r.heroId?'Portrait':'Still','preview');
 if(mode!=='stage'&&(r.stage||r.heroId))switchTo(r.stage==='summon'?'Play summon':'View in 3D','stage');
 if(r.painting&&mode!=='painting')switchTo('View painting','painting');
 if(r.field)actions.append(button('View battlefield',()=>navigateToField(r.field)));
 if(r.href){
  const a=element('a','','Open theatre ↗');
  a.href=r.href;a.target='_blank';a.rel='noopener';
  actions.append(a);
 }
}
function inspect(i){
 index=(i+visible.length)%visible.length;
 const r=visible[index];
 $('.step span').textContent=(index+1)+' / '+visible.length;
 for(const el of document.querySelectorAll('.step button:not(.close)'))el.disabled=visible.length===1;
 $('.copy .kicker').textContent=r.category+' · '+r.group;
 $('#name').textContent=r.name;
 $('.copy p').textContent=r.description||'';
 $('dl').replaceChildren(...(r.details||[]).flatMap(([key,value])=>[element('dt','',key),element('dd','',value)]));
 showMedia(r,filter==='3D models'?'stage':'preview');
 if(!detail.open)detail.showModal();
 $('.info').scrollTop=0;
}
$('.step button').onclick=()=>inspect(index-1);
$('.step span + button').onclick=()=>inspect(index+1);
detail.onclose=()=>{if(!detail.open)stopStage()};
for(const popup of [detail,film]){
 popup.querySelector('.close').onclick=()=>popup.close();
 popup.onclick=e=>{if(e.target===popup)popup.close()};
}
$('#reel').onclick=()=>{
 film.showModal();
 if(!video.src)video.src='./reel.mp4';
 video.play().catch(()=>{});
};
film.onclose=()=>video.pause();
document.addEventListener('keydown',e=>{
 if(film.open)return;
 if(detail.open){
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();
   inspect(index+(e.key==='ArrowRight'?1:-1));
  }
 }else if(e.key==='/'&&document.activeElement!==search){
  e.preventDefault();search.focus();
 }
});
for(const id of ['grid','list'])$('#'+id).onclick=()=>{
 list=id==='list';
 $('#grid').setAttribute('aria-pressed',!list);
 $('#list').setAttribute('aria-pressed',list);
 render();
};
search.oninput=()=>{filter='All';filters.scrollLeft=0;render()};
$('#empty button').onclick=()=>{search.value='';search.oninput();search.focus()};
navigate();
const sources=await Promise.allSettled([
 import('./people.mjs').then(m=>m.people()),
 import('./collection.mjs').then(m=>m.collection())
]);
for(const source of sources){
 if(source.status==='fulfilled')catalogue.push(...source.value);
 else{failed=true;console.error(source.reason)}
}
loaded=true;
if(!detail.open)render();
else detail.addEventListener('close',render,{once:true});
