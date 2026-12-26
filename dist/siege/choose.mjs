// Both groups share one list, with a shortcut over each row. Returning to a
// battle in progress focuses its card even when it is on the lower bank.
import {sites} from './board.mjs';
import {waiting} from './run.mjs';
import {fields} from './fields/battles.mjs';
import {shelf} from './fields/record.mjs';

const card=({href,mark,image,small,title,aim,on,won})=>'<li><a href="'+href+'" '+mark+'><img src="'+image+'" alt="" width="960" height="720">'+
 '<span class="words"><small>'+small+(won?' · Won':'')+'</small><strong>'+title+'</strong><span class="aim">'+aim+'</span>'+
 '<b>'+(on?'Continue':won?'Play again':'Start')+' <span aria-hidden="true">→</span></b></span></a></li>';
const row=(label,target,back)=>'<div class="row"><h2 id="'+label+'">'+(back?'Field battles':'Strongholds')+'</h2>'+
 '<button type="button" data-jump="'+target+'">'+(back?'Strongholds ↑':'Field battles ↓')+'</button></div>';
export function mountSieges(root,{title,open,enter,selected,view}){
 const held=shelf(),art=path=>new URL(path,import.meta.url).href;
 root.className='sieges';root.setAttribute('aria-labelledby','sieges-title');
 const switchView=view?'<a class="back view" href="'+view.href+'">Switch to '+(view.flat?'3D':'2D')+'</a>':'';
 root.innerHTML='<header><h1 id="sieges-title">Castle Siege</h1><nav>'+switchView+'<a class="back" href="'+title+'">Title</a></nav></header>'+
  row('forts','fields',false)+'<ul class="strongholds" aria-labelledby="forts">'+
  Object.entries(sites).map(([id,d])=>card({href:open(id),mark:'data-place="'+id+'"',image:art('./art/'+id+'.webp'),small:d.subtitle+(id==='keep'?' · Grand map':''),title:d.title,aim:d.aim,on:waiting(id)})).join('')+
  '</ul>'+row('fields','forts',true)+'<ul class="fields" aria-labelledby="fields">'+
  Object.entries(fields).map(([id,d])=>card({href:enter(id),mark:'data-field="'+id+'"',image:art('./art/'+id+'.webp'),small:d.subtitle,title:d.title,aim:d.aim,on:!!held.battles[id],won:held.won.includes(id)})).join('')+'</ul>';
 const place=Object.keys(sites).find(id=>waiting(id)),field=Object.keys(held.battles)[0];
 const focus=(id,field)=>root.querySelector(field?'a[data-field="'+id+'"]':'a[data-place="'+id+'"]');
 // A direct link or a returning player takes priority over unrelated saves.
 const requested=Object.hasOwn(fields,selected)?focus(selected,true):
  Object.hasOwn(sites,selected)?focus(selected,false):null;
 const chosen=requested||focus(place||field||'keep',!place&&field);
 chosen?.focus({preventScroll:true});
 if(requested||place||field)chosen?.scrollIntoView({block:'center'});
 for(const button of root.querySelectorAll('[data-jump]'))button.onclick=()=>{
  const toFields=button.dataset.jump==='fields';
  focus(toFields?'swamp':'keep',toFields)?.focus({preventScroll:true});
  if(toFields)root.querySelector('#fields').scrollIntoView({block:'start'});
  else root.scrollTop=0;
 };
}
