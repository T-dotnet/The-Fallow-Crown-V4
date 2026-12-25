// The four looks, one press apart, over the live battle and its briefing.
import {looks,opening} from './looks.mjs';
const play=document.getElementById('play'),court=document.getElementById('court');
const veil=document.createElement('div');veil.className='look-veil';court.after(veil);
const bar=document.createElement('div');
bar.className='look-bar';bar.setAttribute('role','group');bar.setAttribute('aria-label','Art direction');
for(const {id,name,note} of looks){
 const b=document.createElement('button');
 b.type='button';b.id='look-'+id;b.dataset.id=id;b.title=note;b.textContent=name;bar.append(b);
}
function mark(id){for(const b of bar.children)b.setAttribute('aria-pressed',String(b.dataset.id===id))}
function wear(id){
 mark(id);
 dispatchEvent(new CustomEvent('looks:wear',{detail:id}));
 if(location.hash!=='#'+id)location.hash=id;
}
// Keep presses away from the battle's own pointer and key handling.
for(const type of ['pointerdown','keydown','wheel'])bar.addEventListener(type,e=>e.stopPropagation(),{passive:true});
bar.addEventListener('click',e=>{const id=e.target.dataset?.id;if(id)wear(id)});
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(looks.some(l=>l.id===id)&&!document.getElementById('look-'+id).matches('[aria-pressed=true]'))wear(id)});
mark(opening());play.append(bar);
// A modal briefing blocks everything beneath it, so the bar moves inside.
new MutationObserver(()=>{
 const dialog=document.getElementById('battle-intro'),home=dialog?.open?dialog:play;
 if(bar.parentElement!==home)home.append(bar);
}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
