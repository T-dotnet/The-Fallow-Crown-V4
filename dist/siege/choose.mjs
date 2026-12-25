// The four sieges on one page, four battles in the open under them, and the
// one fought by candlelight.
// A battle that waits is offered first by name.
import {sites} from './board.mjs';
import {waiting} from './run.mjs';
import {basilicaBoard,waiting as vigil} from '../dungeon/basilica.mjs';
import {fields} from '../v4/dioramas/battles.mjs';
import {shelf} from '../v4/dioramas/record.mjs';

const wide='Four times the size of the others';
const card=({href,mark,image,small,title,aim,on,won})=>'<li><a href="'+href+'" '+mark+'><img src="'+image+'" alt="" width="960" height="720">'+
 '<span class="words"><small>'+small+(won?' · Won':'')+'</small><strong>'+title+'</strong><span class="aim">'+aim+'</span>'+
 '<b>'+(on?'Continue':won?'Play again':'Start')+'</b></span></a></li>';
export function mountSieges(root,{title,open,enter,kneel}){
 const held=shelf(),{title:glass,goal,subtitle}=basilicaBoard().chapter,art=path=>new URL(path,import.meta.url).href;
 root.className='sieges';root.setAttribute('aria-labelledby','sieges-title');
 root.innerHTML='<header><h1 id="sieges-title">Castle Siege</h1><a class="back" href="'+title+'">Title</a></header><ul class="strongholds">'+
  Object.entries(sites).map(([id,d])=>card({href:open(id),mark:'data-place="'+id+'"',image:art('./art/'+id+'.webp'),small:d.subtitle+(id==='keep'?' · '+wide:''),title:d.title,aim:d.aim,on:waiting(id)})).join('')+
  '</ul><h2>Field battles</h2><ul class="fields">'+
  Object.entries(fields).map(([id,d])=>card({href:enter(id),mark:'data-field="'+id+'"',image:art('../v4/dioramas/art/'+id+'.webp'),small:d.subtitle,title:d.title,aim:d.aim,on:!!held.battles[id],won:held.won.includes(id)})).join('')+'</ul>'+
  '<h2>By candlelight</h2><ul class="strongholds">'+card({href:kneel,mark:'data-vigil',image:art('../dungeon/art/basilica.webp'),small:subtitle,title:glass,aim:goal,on:vigil()})+'</ul>';
 const place=Object.keys(sites).find(id=>waiting(id)),field=Object.keys(held.battles)[0];
 root.querySelector(!place&&field?'a[data-field="'+field+'"]':'a[data-place="'+(place||'gate')+'"]')?.focus({preventScroll:!!place||!field});
}
