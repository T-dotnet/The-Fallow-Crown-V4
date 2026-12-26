import {formation} from '../../company/formation.mjs';
import {icon} from '../../../shrine/icons.mjs';

// Keep changes local until Save. Use the same seat order and campaign guard
// as Join party / To reserve on an individual character's sheet.
export function editFormation({campaign,cast,face,person,saved,failed}){
 const draft=formation(campaign);
 let seat=Math.min(1,draft.party.length);
 if(draft.party.length===2)seat=0;
 const dialog=document.createElement('dialog');
 dialog.className='f-editor';dialog.setAttribute('aria-labelledby','f-title');
 const portrait=id=>id?face(id)+'<b>'+person(id).name+'</b>':'<i>'+icon('hire')+'</i><b>Open</b>';
 function draw(message=''){
  const was=dialog.querySelector(':focus')?.dataset;
  const party=draft.party,other=cast().filter(h=>h.id!=='mara'&&!party.includes(h.id));
  const position=(i,side)=>{
   const id=party[i],label=id?person(id).role:'Choose a reserve';
   if(i>party.length)return '<div class="f-later">'+portrait('')+'<small>Fill left first</small></div>';
   return '<button type="button" data-side="'+i+'" aria-pressed="'+(seat===i)+'"><small>'+side+'</small>'+portrait(id)+'<small>'+label+'</small></button>';
  };
  const id=party[seat],active=id?person(id).name:'';
  const actions=(party.length===2?'<button data-formation="swap">Swap sides</button>':'')+
   (id?'<button data-formation="bench">Move '+active+' to reserve</button>':'');
  const reserves=other.map(h=>'<button data-hero="'+h.id+'">'+face(h.id)+'<span><b>'+h.name+'</b><small>'+h.role+'</small></span></button>').join('');
  dialog.innerHTML='<header><h2 id="f-title">Edit formation</h2><strong>'+(1+party.length)+' of 3</strong></header>'+
   '<p>Mara leads the party. Select a side to change its companion.</p>'+
   '<div class="f-line">'+position(0,'Left')+'<div class="f-lead"><small>Captain</small>'+portrait('mara')+'<small>Fixed</small></div>'+position(1,'Right')+'</div>'+
   (actions?'<div class="f-actions">'+actions+'</div>':'')+
   (reserves?'<h3>Reserves</h3><p>'+(id?'Choose a replacement for '+active+'.':'Choose a companion for the open spot.')+'</p><div class="f-rest">'+reserves+'</div>':'<p>Recruit more companions at the village tavern.</p>')+
   '<p role="status">'+message+'</p><footer><button data-formation="cancel">Cancel</button><button data-formation="save"'+(draft.changed?'':' disabled')+'>Save formation</button></footer>';
  const again=was?.formation&&dialog.querySelector('[data-formation="'+was.formation+'"]');
  (again||dialog.querySelector('[data-side="'+seat+'"]'))?.focus({preventScroll:true});
 }
 dialog.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button||button.disabled)return;
  const {side,hero,formation:act}=button.dataset;
  if(act==='cancel')return dialog.close();
  if(act==='save'){
   if(!draft.changed)return;
   if(!draft.save())return draw(failed);
   dialog.close();saved();return;
  }
  if(side!==undefined)seat=Number(side);
  if(act==='swap')draft.seat(draft.party[0],1);
  if(act==='bench'){draft.bench(draft.party[seat]);seat=draft.party.length}
  if(hero)draft.seat(hero,seat);
  draw();
 });
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);draw();dialog.showModal();
 dialog.querySelector('[data-side="'+seat+'"]')?.focus({preventScroll:true});
}
