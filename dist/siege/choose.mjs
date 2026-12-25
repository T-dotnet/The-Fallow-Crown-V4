// The four sieges on one page. A battle that waits is offered first by name.
import {sites} from './board.mjs';
import {waiting} from './run.mjs';

const wide='Four times the size of the others';
export function mountSieges(root,{title,open}){
 root.className='sieges';root.setAttribute('aria-labelledby','sieges-title');
 root.innerHTML='<header><h1 id="sieges-title">Castle Siege</h1><a class="back" href="'+title+'">Title</a></header><ul>'+
  Object.entries(sites).map(([id,d])=>{
   const on=waiting(id);
   return '<li><a href="'+open(id)+'" data-place="'+id+'"><img src="'+new URL('./art/'+id+'.webp',import.meta.url).href+'" alt="" width="960" height="720">'+
    '<span class="words"><small>'+d.subtitle+(id==='keep'?' · '+wide:'')+'</small><strong>'+d.title+'</strong><span class="aim">'+d.aim+'</span>'+
    '<b>'+(on?'Continue':'Start')+'</b></span></a></li>';
  }).join('')+'</ul>';
 (root.querySelector('a[data-place="'+(Object.keys(sites).find(id=>waiting(id))||'gate')+'"]'))?.focus({preventScroll:true});
}
