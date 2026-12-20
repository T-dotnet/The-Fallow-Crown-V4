import {heroes,sockets,opposite,gems,inventory,normalize,fit,damage,elementOf} from './gems-core.mjs';
import {gemArt,glyph,setting,engraving} from './gems-art.mjs';
import {arch,workshop} from './shop.mjs';
import {campaign3} from '../v3/routes.mjs';
import {normalizeRewards} from '../v3/heroic/rewards.mjs';
import {equipmentPlaces,fittingSeat,openPlaceHint,returnLabel} from './kit-seats.mjs';

const accents=globalThis.document?.documentElement?.dataset?.edition==='v3'?
 import('../v3/settlements/accent.mjs').catch(()=>null):null;
export * from './gems-core.mjs';
export {gemArt};

const places={quarry:'Sunstone Quarry',rimeway:'The Rimeway',stormlift:'Stormlift',firebird:'Lantern Gate'};
const name=id=>id==='armor'?'Armour':id[0].toUpperCase()+id.slice(1);
const stone=id=>gems.find(g=>g.id===id);
function holder(gear,id){
 for(const h of heroes)for(const s of sockets)if(gear[h][s]===id)return {h,s};
}
const button=(key,label,content,selected)=>'<button type="button" data-gem="'+key+'" aria-label="'+label+'" '+
 (selected==null?'':'aria-pressed="'+selected+'"')+'>'+content+'</button>';

// Every figure here follows the same calculation as a hit on the field.
// A changed resistance shows both the new protection and the one lost.
export function examples(before,slot,id){
 const next={...before,[slot]:id},e=elementOf(id);
 if(slot==='armor'){
  const other=elementOf(before.armor);
  return [e,other&&other!==e?other:opposite[e]].map(type=>({
   label:name(type)+' hit',now:damage(20,type,{},before),then:damage(20,type,{},next)
  }));
 }
 return [null,e,opposite[e]].map(affinity=>({
  label:affinity?'vs '+name(affinity):'Neutral',
  now:damage(20,null,before,{affinity}),then:damage(20,null,next,{affinity})
 }));
}

export function mountGems(root,{profile,loadout=profile?.gems,cleared=profile?.cleared||[],onChange,onClose,suspended=false,returnTo}={}){
 const available=new Set(inventory(cleared).map(g=>g.id));
 const third=campaign3(),members=equipmentPlaces(profile),heroic=third?normalizeRewards(profile?.heroic).gear:{};
 const holderLabel=({h,s})=>members[h].name+'’s '+name(s).toLowerCase();
 let gear=normalize(loadout,cleared),hero=fittingSeat(profile),slot='weapon',selected=gear[hero].weapon||gems[0].id;
 const dialog=root.ownerDocument.createElement('dialog');
 dialog.className='gem-bench';
 dialog.setAttribute('aria-label','The jeweller’s bench');
 const back=returnTo==='battle'?(suspended?'Resume':'Battle'):returnLabel(returnTo,'Done');
 const backLabel=returnTo==='battle'?(suspended?'Resume battle':'Return to battle'):back==='Done'?back:'Back to '+back.toLowerCase();
 dialog.innerHTML=workshop('jeweller')+'<div class="gb-board"><div class="gb-heading"><div><h1 tabindex="-1" autofocus>The Jeweller</h1>'+
  (suspended?'<small class="shop-note">Changes apply next battle.</small>':'')+'</div>'+
  button('done',backLabel,back)+'</div><div class="gb-work"></div></div>';
 const work=dialog.querySelector('.gb-work');
 function render(message=''){
  const current=gear[hero][slot],chosen=stone(selected),e=chosen.element,kind=name(e);
  const wearing=holder(gear,selected),locked=!available.has(selected),same=selected===current;
  const target=wearing?holderLabel(wearing):'';
  const who=heroes.map(h=>{
   const equipped=sockets.filter(s=>gear[h][s]).length,{name,portrait,place,empty}=members[h];
   const image=empty?'<b class="gb-open" aria-hidden="true">+</b>':'<img alt="" src="'+portrait+'">';
   return button(h,name+', '+(empty?'open':place)+', '+equipped+' of 2 sockets filled',
    image+'<span>'+name+'<small>'+(empty?'Open':place)+'</small></span>',h===hero);
  }).join('');
  const where=sockets.map(s=>{
   const id=gear[hero][s],label=stone(id)?.name||'Empty';
   return button(s,name(s)+', '+label,(gemArt(id)||glyph[s])+
    '<span>'+name(s)+'<small>'+label+'</small></span>',s===slot);
  }).join('');
  const tray=gems.map(g=>{
   const owner=holder(gear,g.id),open=available.has(g.id);
   const status=owner?holderLabel(owner):open?'Free':'Locked';
   return button(g.id,g.name+', '+name(g.element)+', '+status,
    '<i class="'+(open?'gb-free':'gb-locked')+'">'+gemArt(g.id)+(open?'':glyph.lock)+'</i>'+
    '<span>'+name(g.element)+'<small>'+(owner?members[owner.h].name:status)+'</small></span>',selected===g.id);
  }).join('');
  const info=slot==='weapon'?'Basic hits become '+kind+'. All '+kind+' damage dealt ×1.5.':'Take half damage from '+kind+' attacks.';
  const note=third&&message?message:locked?'Clear '+places[chosen.district]+' to unlock.':message||(same?'Fitted to '+target+'.':wearing?'Moves from '+target+'.':'Free to fit.');
  const table=examples({...gear[hero],heroic:heroic[hero]},slot,selected).map(row=>{
   const tone=row.now===row.then?'even':(row.then>row.now)===(slot==='weapon')?'gain':'loss';
   return '<div><small>'+row.label+'</small>'+row.now+' → <b class="gb-'+tone+'">'+row.then+'</b></div>';
  }).join('');
  const recipient=members[hero];
  const action=same?'Fitted':locked?'Locked':(wearing?'Move to ':'Fit to ')+recipient.name;
  work.innerHTML='<div class="gb-kit"><div role="group" aria-label="Hero" class="gb-heroes">'+who+
   '</div><div role="group" aria-label="Socket" class="gb-slots">'+where+
   '</div><div role="group" aria-label="Choose a stone to preview" class="gb-tray">'+tray+
   '</div></div><div class="gb-preview">'+arch+'<div class="gb-reading" aria-live="polite" aria-atomic="true">'+
   '<div class="gb-show"><div class="gb-sun"><i>'+engraving+'</i>'+setting+gemArt(selected)+'</div><div><small>'+kind+' · '+name(slot)+
   '</small><h2>'+chosen.name+'</h2><p>'+info+'</p></div></div>'+
   '<div class="gb-sample"><small>'+(slot==='weapon'?'Basic hit':'Damage taken')+' · base 20'+(heroic[hero]?' · Heroic gear included':'')+'</small>'+
   '<div class="gb-grid">'+table+'</div></div><p class="gb-note">'+note+(recipient.empty?' '+openPlaceHint:'')+'</p></div>'+
   '<div class="gb-actions">'+button('remove','Remove gem from '+recipient.name+'’s '+name(slot).toLowerCase(),'Remove')+
   button('fit',action,action)+'</div></div>';
  work.querySelector('[data-gem=remove]').disabled=!current;
  work.querySelector('[data-gem=fit]').disabled=same||locked;
 }
 function dispose(){
  dialog.removeEventListener('close',close);
  if(dialog.open)dialog.close();
  dialog.remove();
 }
 function close(){
  dispose();
  onClose?.();
 }
 dialog.addEventListener('close',close);
 dialog.addEventListener('click',event=>{
  const button=event.target.closest('button[data-gem]');
  if(!button||button.disabled)return;
  let key=button.dataset.gem,message='',fitted=false;
  if(key==='done')return close();
  if(heroes.includes(key)||sockets.includes(key)){
   if(heroes.includes(key))hero=key;else slot=key;
   selected=gear[hero][slot]||selected;
  }else if(stone(key))selected=key;
  else if(key==='remove'||key==='fit'){
   const next=fit(gear,hero,slot,key==='remove'?null:selected,cleared);
   let saved;
   try{saved=onChange?.(next)}catch(error){if(!third)throw error;saved=false}
   if(saved===false)message='Could not save this change.';
   else{
    if(key==='remove'){
     selected=gear[hero][slot];
     message=stone(selected).name+' returned to the case.';
    }
    fitted=key==='fit'&&!!onChange&&gear[hero][slot]!==selected&&next[hero][slot]===selected;
    gear=next;
   }
   key=selected;
  }else return;
  render(message);
  work.querySelector('[data-gem="'+key+'"]').focus({preventScroll:true});
  if(fitted)accents?.then(m=>m?.play(work,'gem'));
 });
 render();
 root.append(dialog);
 dialog.showModal();
 return dispose;
}
