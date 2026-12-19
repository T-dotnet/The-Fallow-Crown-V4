// The same seven completed milestones, from the first route decision to
// the first usable frame. Never advance on a timer or wait for a painting.
export const milestones=['entry','hud','scene','paint','cast','effects','ready'];
const captions=['','','','Gathering the company','Kindling the lamps','Raising the standard','Ready'];
const progress=new WeakMap();
export function step(load,event){
 const i=typeof event==='string'?milestones.indexOf(event):event;
 if(!Number.isInteger(i)||i<0||i>=milestones.length||load.hidden)return;
 const bar=load.querySelector('#progress');
 if(bar.hidden||i<=(progress.get(bar)??-1))return;
 progress.set(bar,i);
 bar.setAttribute('aria-valuemax',milestones.length);
 bar.setAttribute('aria-valuenow',i+1);
 bar.firstElementChild.style.width=100*(i+1)/milestones.length+'%';
 if(captions[i])load.querySelector('#loading').textContent=captions[i];
}
export function saveData(view=globalThis){
 return view.navigator?.connection?.saveData===true||!!view.matchMedia?.('(prefers-reduced-data: reduce)')?.matches;
}
export function painting(load,{image,crop,folio=false,fallback},holder=load){
 const doc=load.ownerDocument;
 if(load.hidden)return;
 if(saveData(doc.defaultView??globalThis)){
  load.dataset.saver='';
  return;
 }
 const plate=doc.createElement('img');
 plate.className='battle-paint';plate.alt='';
 plate.fetchPriority='high';plate.decoding='async';
 function show({image,crop,folio}){
  if(crop)plate.style.objectPosition=crop;
  if(folio)load.dataset.folio='';
  plate.src=image;
 }
 plate.onerror=()=>{
  if(load.hidden||!plate.isConnected||load.querySelector('#progress').hidden)return;
  if(fallback){
   const next=fallback;fallback=null;
   show(next);
  }else{
   plate.remove();delete load.dataset.folio;
  }
 };
 holder.prepend(plate);
 show({image,crop,folio});
}
export function fail(load,message,back){
 load.hidden=false;
 const play=load.ownerDocument.getElementById('play');
 if(play)play.inert=true;
 load.querySelector('#progress').hidden=true;
 load.querySelector('#loading').textContent=message;
 const rescue=load.querySelector('#rescue');
 if(back){
  const link=rescue.querySelector('a');
  link.textContent=back.title;link.href=back.href;
 }
 rescue.hidden=false;
 rescue.querySelector('button').onclick=()=>location.reload();
}
