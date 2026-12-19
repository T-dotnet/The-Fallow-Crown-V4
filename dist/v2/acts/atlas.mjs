import {acts,chapters} from '../../shrine/chronicle.mjs';
import {winterRoute,contracts} from '../../shrine/winter-story.mjs';
import {winterTown} from '../../shrine/winter-index.mjs';

import {travel,readProfile} from './profile.mjs';
import {icon} from '../../shrine/icons.mjs';
const $=q=>document.querySelector(q);
const art='/shrine/art/';
const books=[
 {...acts[0],label:'Act I',list:chapters},
 {...acts[1],label:'Act II',list:winterRoute},
 {title:winterTown.tavern,label:'Tavern contracts',list:contracts,
  summary:winterTown.description}
];
const all=books.flatMap(b=>b.list);
const bosses=['bell','thresh'];
const numeral=i=>['I','II','III','IV','V','VI','VII','VIII'][i];
const read=key=>{
 try{
  const list=JSON.parse(localStorage.getItem('fallow.v2.'+key));
  return Array.isArray(list)?list:[];
 }catch{return []}
};
const unfinished=c=>read('orders.'+c.id).length>0;
const backdrop=c=>art+(c.id==='glassfen'?'first-light.webp':bosses.includes(c.id)?'cinema-'+c.id+'-in.webp':'diary/'+c.id+'.webp');
const launch=c=>c.id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+c.id;
const entries=$('.entries'),scene=$('dialog');
$('#map').innerHTML=icon('targets')+'<span>Campaign</span> Map';
let complete,current,volume;
function buildList(book){
 volume=book;
 const tally=book.list.filter(c=>complete.has(c.id)).length;
 $('#act').textContent=book.title;
 $('#volume').textContent=book.label;
 $('#progress').textContent=tally+' / '+book.list.length+' complete';
 document.querySelectorAll('nav button').forEach((el,i)=>el.setAttribute('aria-pressed',books[i]===book));
 $('.seals').innerHTML=book.list.map(c=>'<i'+(complete.has(c.id)?' class="won"':'')+'></i>').join('');
 entries.replaceChildren(...book.list.map((c,i)=>{
  const row=document.createElement('button');
  const won=complete.has(c.id),boss=bosses.includes(c.id),saved=unfinished(c);
  const icon=saved?'book':won?'win':boss?'crown':'star';
  row.dataset.id=c.id;
  row.className=won?'won':boss?'boss':'';
  row.setAttribute('aria-label',c.title+(boss?', boss battle':'')+(saved?', in progress':won?', complete':''));
  row.innerHTML='<span class="roman">'+numeral(i)+'</span><span class="mini"><img src="'+art+'diary/'+c.id+'.webp" alt=""></span><strong>'+c.title+'</strong><svg><use href="#'+icon+'"/></svg>';
  row.onclick=()=>select(c,true);
  return row;
 }));
}
function select(c,reveal=false){
 const book=books.find(b=>b.list.includes(c));
 if(volume!==book)buildList(book);
 current=c;
 const boss=bosses.includes(c.id);
 const index=book.list.indexOf(c);
 const marker=boss?'Boss battle':(c.contract?'Contract ':'Battle ')+numeral(index);
 const row=entries.children[index];
 for(const item of entries.children)item.setAttribute('aria-pressed',item===row);
 if(entries.scrollHeight>entries.clientHeight){
  const y=row.offsetTop-entries.scrollTop;
  if(y<0||y+row.offsetHeight>entries.clientHeight)entries.scrollTop=row.offsetTop-entries.clientHeight/2;
 }
 const img=new Image();img.alt='';img.dataset.id=c.id;
 img.onload=()=>{
  if(current!==c)return;
  $('.art').replaceChildren(img);
 };
 img.src=backdrop(c);
 $('#number').textContent=marker;
 $('#place').textContent=c.location;
 $('#title').textContent=c.title;
 $('#title').className=c.title.length>15?'long':'';
 $('#objective').textContent=c.brief;
 const routes=travel(c.id,'atlas');
 $('#map').href=routes.map;
 $('#village').href=routes.town;
 $('#village').innerHTML=icon('home')+(routes.north?'Loafbridge':'Reedmarket');
 $('#jobs').href=routes.jobs;
 $('#jobs').innerHTML=icon('jobs')+'Jobs &amp; gear';
 $('#purse').textContent=readProfile().silver+' silver';
 document.querySelectorAll('.enter').forEach(a=>{
  a.href=launch(c);
  a.querySelector('span').textContent=unfinished(c)?'Resume':complete.has(c.id)?'Replay battle':'Enter battle';
 });
 document.title=c.title+' · The Fallow Crown';
 if(reveal){
  history.replaceState(null,'','#'+c.id);
  if(matchMedia('(max-width: 760px)').matches)window.scrollTo(0,0);
 }
}
function first(list){
 return list.find(unfinished)||list.find(c=>!complete.has(c.id))||list[0];
}
function restore(){
 complete=new Set(read('victories'));
 volume=null;
 select(all.find(c=>c.id===location.hash.slice(1))||first(all));
}
document.querySelectorAll('nav button').forEach((btn,i)=>{
 btn.onclick=()=>select(first(books[i].list),true);
});
entries.addEventListener('keydown',e=>{
 const d={ArrowDown:1,ArrowUp:-1,Home:-Infinity,End:Infinity}[e.key];
 if(!d)return;
 e.preventDefault();
 const i=Math.min(volume.list.length-1,Math.max(0,volume.list.indexOf(current)+d));
 select(volume.list[i],true);entries.children[i].focus({preventScroll:true});
});
$('#read').onclick=()=>{
 const c=current;
 $('#scene-act').textContent=volume.label+' · '+volume.title;
 $('#scene-title').textContent=c.title;
 $('.watch').href='/v2/scene/?battle='+c.id+'&when=in';
 $('#preface').textContent=volume.list[0]===c?volume.summary:volume.epigraph||volume.summary;
 const shots=c.contract?'diary/'+c.id:'cinema-'+c.id+'-in';
 $('.plate').style.backgroundImage='url('+art+shots+'.webp)';
 $('dl').replaceChildren(...c.opening.flatMap(({speaker,line})=>{
  const dt=document.createElement('dt'),dd=document.createElement('dd');
  dt.textContent=speaker;dd.textContent=line;return [dt,dd];
 }));
 scene.showModal();scene.scrollTop=0;
};
$('#close').onclick=()=>scene.close();
scene.addEventListener('click',e=>{
 if(e.target!==scene)return;
 const {left,right,top,bottom}=scene.getBoundingClientRect();
 if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)scene.close();
});
addEventListener('pageshow',e=>{if(e.persisted){if(scene.open)scene.close();restore()}});
addEventListener('hashchange',restore);
addEventListener('storage',e=>{if(!e.key||e.key.startsWith('fallow.v2.'))restore()});
restore();
