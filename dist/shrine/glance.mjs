import {icon} from './icons.mjs';

// A look at a fighter is transient. It must not enter the model viewer,
// change the active order, allocate an animation or modify camera targeting.
export function makeGlance(parent,hud,inspect){
 const bar=document.createElement('aside');
 bar.id='unit-glance';bar.setAttribute('aria-label','Fighter on the field');
 bar.hidden=true;
 bar.innerHTML='<span class="wg-mark" aria-hidden="true"></span>'+
  '<div role="status"><strong></strong><span></span></div>'+
  '<button type="button" data-glance="details">Details</button>'+
  '<button type="button" data-glance="close" aria-label="Dismiss fighter information">'+icon('close')+'</button>';
 parent.append(bar);
 let expiry;
 function close(){
  clearTimeout(expiry);bar.hidden=true;delete bar.dataset.unit;
 }
 function show(unit,friend){
  const area=hud.insets(),bottom=area.bottom+5;
  const left=Math.max(6,area.left),right=Math.max(6,area.right);
  bar.style.left=left+'px';bar.style.right=right+'px';bar.style.bottom=bottom+'px';
  bar.dataset.unit=unit.id;bar.classList.toggle('friendly',friend);
  bar.querySelector('.wg-mark').innerHTML=icon(friend?'crown':'enemy');
  bar.querySelector('strong').textContent=unit.name;
  bar.querySelector('div span').textContent=unit.at+'  ·  '+unit.hp+' / '+unit.max+' HP';
  bar.hidden=false;
  clearTimeout(expiry);expiry=setTimeout(()=>{if(!bar.matches(':focus-within,:hover'))close()},5200);
 }
 function open(){
  const id=bar.dataset.unit;
  if(!id)return;
  close();inspect(id);
 }
 bar.addEventListener('click',event=>{
  const action=event.target.closest('button')?.dataset.glance;
  if(action==='details')open();
  if(action==='close')close();
 });
 // Let the original pointer event continue all the way to its intended
 // target, even on the tap immediately after this information appeared.
 const outside=event=>{if(!bar.hidden&&!bar.contains(event.target))close()};
 window.addEventListener('pointerdown',outside,{capture:true,passive:true});
 window.addEventListener('wheel',outside,{capture:true,passive:true});
 window.addEventListener('resize',close);
 window.addEventListener('blur',close);
 return {show,close,open,get visible(){return !bar.hidden}};
}
