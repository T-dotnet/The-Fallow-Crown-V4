import {icon} from '../shrine/icons.mjs';
import {cell,bells} from './board.mjs';
import {options,danger,hint,preview,objective,targets} from './rules.mjs';
const $=q=>document.querySelector(q);
const portrait=id=>'../shrine/art/'+({mara:'mara.webp',ivo:'ally-archer.jpg',sela:'ally-mage.jpg'})[id];
const hp=a=>'style="--hp:'+100*a.hp/a.max+'%"';
const keys={pin:'arrow',ring:'chime',repair:'mallet',arts:'ember',storm:'lightning',menu:'options',list:'targets',back:'left',view:'inspect',guide:'info'};
const sigil=k=>icon(keys[k]||k);
const btn=(id,label,pic=id)=>'<button class="mini" data-do="'+id+'" title="'+label+'" aria-label="'+label+'">'+sigil(pic)+'</button>';
const row=(id,label,pic=id,tail='')=>'<button class="row" data-do="'+id+'">'+sigil(pic)+label+(tail?'<span>'+tail+'</span>':'')+'</button>';
const tide=['Low water','Rising tide','High water'];
const name=(s,id)=>s.units.find(a=>a.id===id);
export function createHud(send){
 const top=$('#top'),tools=$('#tools'),dock=$('#dock'),paper=$('#paper'),markers=$('#marks'),beats=$('#beats'),notice=$('#voice');
 const actions=e=>{
  const button=e.target.closest('button[data-do]');
  if(!button||button.disabled)return;
  const {do:id,key}=button.dataset;
  if(paper.open)paper.close();
  send(id,key);
 };
 $('#play').addEventListener('click',actions);paper.addEventListener('click',actions);
 paper.addEventListener('click',e=>{if(e.target===paper)paper.close()});
 const positions=new Map();
 function mark(key,klass){
  let m=positions.get(key);
  if(!m){m=document.createElement(klass==='damage'?'span':'button');positions.set(key,m);markers.append(m)}
  m.hidden=false;m.className=klass;return m;
 }
 const position=(m,v)=>{m.style.left=v[0]+'px';m.style.top=v[1]+'px'};
 function place(vm,scene,s,clip){
  for(const a of positions.values())a.hidden=true;
  const p=scene.art.project;
  if(clip){
   const t=clip.progress;
   if(t>.435&&t<.96)for(const h of clip.event.hits){
    const c=cell(h.at);if(!c)continue;
    const m=mark(h.id+'-hit','damage');
    m.textContent=h.dodged?'Dodge':h.heal?'+'+h.heal:h.damage?'−'+h.damage:
     clip.event.kind==='rally'?(h.id==='mara'||name(s,h.id)?.focus>=name(s,h.id)?.maxFocus?'Full':'+1 Focus'):
     h.sealed?'Sealed':'Shield';
    position(m,p([c.x,c.y+1.4+(t-.43)*.94,c.z]));
   }
   return;
  }
  if(vm.clean||s.result)return;
  const legal=targets(s,vm.mode),enemy=a=>a.side==='enemy';
  for(const u of s.units){
   if(!u.hp)continue;
   const cellPoint=cell(u.at),chosen=u.id===s.active;
   const cut=s.intents.some(x=>x.actor===u.id&&x.interrupted);
   const m=mark(u.id,'marker'+(enemy(u)?'':' friend')+(chosen?' chosen':'')+(cut?' interrupted':''));
   m.dataset.do='tile';m.dataset.key=u.at;
   const text=u.name+', '+u.hp+' of '+u.max+' HP. '+u.at+(cut?', interrupted':'');
   if(text!==m.title){
    m.title=text;m.setAttribute('aria-label',text);
    m.innerHTML='<span>'+(cut?'Quiet':u.hp)+'</span><b class="line" '+hp(u)+'></b><i></i>';
   }
   position(m,p([cellPoint.x,cellPoint.y+(u.id==='knight'?2.04:1.55),cellPoint.z]));
  }
  for(const id of bells){
   if(s.bells.includes(id))continue;
   const c=cell(id),m=mark(id,'tile ring');
   m.textContent='♢ '+id;m.dataset.do='tile';m.dataset.key=id;m.setAttribute('aria-label','Bell '+id);
   position(m,p([c.x,c.y+.38,c.z+.52]));
  }
  const cue=vm.target||(vm.mode==='move'?hint(s).match(/\b[A-M]\d{1,2}\b/)?.[0]:null);
  if(cue&&legal.includes(cue)){
   const a=cell(cue),m=mark('cursor','tile focus');
   m.dataset.do='tile';m.dataset.key=cue;m.textContent=cue;
   position(m,p([a.x,Math.max(a.y,scene.art.u.sea.value)+.075,a.z]));
  }
 }
 function render(vm){
  const {state:s,mode,target}=vm;
  const a=name(s,s.active);
  const items=options(s),arts=items.filter(o=>o.group==='art'),extra=items.filter(o=>o.group==='context');
  const party=s.units.filter(u=>u.side==='hero').map(u=>
   '<button class="party '+(a===u?'picked':'')+(u.moved&&u.acted?' spent':'')+'" data-do="select" data-key="'+u.id+'" aria-label="Select '+u.name+', '+u.hp+' HP" '+(!u.hp?'disabled':'')+'><img alt="" src="'+portrait(u.id)+'"><b '+hp(u)+'></b></button>').join('');
  top.innerHTML='<div><button class="seal" data-do="guide" aria-label="How to play">'+icon('crown')+'</button><div class="oath"><h1>The Sunken Choir</h1><p>◇ '+objective(s)+'</p></div></div>'+
   '<div class="order">'+party+'<button class="round" data-do="forecast"><strong>Round '+s.round+'</strong><span>'+tide[s.tide]+'</span></button>'+btn('menu','Options')+'</div>';
  tools.innerHTML=btn('in','Zoom in')+btn('out','Zoom out')+btn('reset','Recenter')+btn('forecast','Enemy plans','enemy')+btn('list','Choose by square');
  const choice=items.find(o=>o.id===mode);
  const actions=['move','strike','arts','guard'].map(id=>{
   const obj=id==='arts'?{label:'Arts',enabled:arts.some(o=>o.enabled)}:items.find(o=>o.id===id);
   if(!obj)return '';
   const on=id===mode||id==='arts'&&choice?.group==='art';
   return '<button data-do="'+id+'" aria-disabled="'+!obj.enabled+'" class="act'+(on?' on':'')+'"><i class="gem">'+sigil(id)+'</i>'+obj.label+'</button>';
  }).join('');
  let pre='',message=vm.message||hint(s);
  if(vm.pending){
   const q=preview(s,mode,target||undefined);
   const label=target||choice?.label||'';
   const lastOrder=mode==='end';
   const fallen=lastOrder&&s.units.some(u=>u.hp&&u.side==='hero'&&!name(q.state,u.id)?.hp);
   const summary=target?q.summary.replace(' · '+target+' · ',' · ').replace(' → '+target,'').replace(/ · [A-M]\d+$/,''):q.summary;
   const body=summary===label?'':summary;
   pre='<div class="aim'+(fallen?' lethal':'')+'">'+btn('cancel','Cancel','close')+'<span><b>'+label+'</b>'+body+'</span><button class="confirm" data-do="confirm">'+(fallen?'End anyway':'Confirm')+'</button></div>';
   message=q.summary;
  }else if(mode==='arts'){
   pre='<div class="arts">'+arts.map(o=>'<button data-do="'+o.id+'" aria-disabled="'+!o.enabled+'">'+sigil(o.id)+'<span><strong>'+o.label+' <small>'+o.cost+' ◆</small></strong>'+(o.reason||o.description)+'</span></button>').join('')+'</div>';
  }else if(!s.result){
   pre='<div class="hint">'+extra.map(o=>'<button data-do="'+o.id+'">'+sigil(o.id)+o.label+'</button>').join('')+'<span>'+message+'</span></div>';
  }
  dock.innerHTML=pre+'<div class="stack"><button class="cap" data-do="details"><img class="portrait" src="'+portrait(a.id)+'" alt="">'+
   '<span class="meter"><strong>'+a.name+'</strong><span>'+icon('health')+a.hp+' / '+a.max+'</span><i class="life" '+hp(a)+'></i><span class="focus" aria-label="'+a.focus+' focus">'+'◆'.repeat(a.focus)+'<small>'+'◇'.repeat(3-a.focus)+'</small></span></span></button>'+
   '<div class="tray">'+actions+'</div><button class="end" data-do="'+(s.result?'conclusion':'end')+'">'+(s.result?'Result':'End turn')+'</button></div>';
  notice.textContent=a.name+'. '+message;
 }
 function overlay(key,vm,who){
  const s=vm.state,a=name(s,who||s.active),intents=s.intents,action=options(s).find(o=>o.id===vm.mode);
  let title='',body='';
  if(key==='list'){
   if(!action||!targets(s,vm.mode).length){
    title='Orders for '+a.name;body=options(s).filter(x=>x.enabled).map(o=>row(o.id,o.label,o.id,o.cost?o.cost+' ◆':'')).join('');
   }else{
    title=action.label+' · '+a.name;
    const warnings=danger(s);
    body='<p>'+action.description+' Red tiles are threatened.</p><div class="tile-list">'+targets(s,vm.mode).map(id=>
     '<button class="'+(warnings[id]?'danger':'')+'" data-do="tile" data-key="'+id+'">'+id+'</button>').join('')+'</div>';
   }
  }else if(key==='forecast'){
   title='Enemy plans';body='<p>'+preview(s,'end').summary+'</p>';
   for(const i of intents){
    const u=name(s,i.actor);if(!u?.hp)continue;
    body+='<h3>'+u.name+' · '+u.hp+' HP</h3><p>'+(i.interrupted?'Interrupted for this round.':'<b>'+i.label+'</b> · '+i.power+' damage<br>'+i.tiles.join(' · ')+'<br>'+i.description)+'</p>';
   }
   body+='<p>Next tide · '+tide[s.nextTide]+'. '+(s.nextTide===2?'Unfrozen low ground takes 4 damage.':'High water floods the court every third round.')+'</p>';
  }else if(key==='guide'){
   title='How to play';
   body='<p><b>Ring both bells, then defeat the Knight.</b> Reach a square beside each brass wheel at D4 and J4. Choose Ring bell to break a seal.</p>'+
    '<h3>One move and one action</h3><p>Choose any portrait. Tap a lit tile, then Confirm. Select Arts to spend focus. A basic attack or Guard restores one focus. End turn lets the enemy act.</p>'+
    '<h3>Read the red crosses</h3><p>Tap the round number for enemy plans. Mara’s Bash, Ivo’s Pin and Sela’s Frost can interrupt an attack. Guard halves damage and counters the Knight up close.</p>'+
    '<h3>Control the water</h3><p>Fire breaks wooden bridges. Repair one from an adjacent square. Freeze water to cross, thaw ice into steam to evade arrows, or send Storm through connected water. Every third round, reach dry ground or freeze a safe square.</p>'+
    '<p>Drag to rotate. Pinch to zoom. Use the target button to pick squares by name. This standalone battle is separate from campaign saves.</p>';
  }else if(key==='details'){
   title=a.name+' · '+a.at;body='<p>'+a.hp+' of '+a.max+' HP · '+a.focus+' focus · '+a.move+' movement · '+a.range+' range</p>'+
    options(s,a.id).filter(o=>['main','art'].includes(o.group)).map(o=>'<p><b>'+o.label+'</b> '+o.description+'</p>').join('');
  }else if(key==='conclusion'){
   title=s.result==='win'?'The bells answer':'The Choir fell silent';
   body='<p>'+(s.result==='win'?'Mara lets the river through. Beyond the pale arches, a hundred little boats turn for home.':'The Knight still guards the crossing. Interrupt the Cantors or ring a wheel before they loose their arrows.')+'</p>'+
    '<p>Round '+s.round+' · '+s.bells.length+' of 2 bells · '+s.units.filter(u=>u.side==='hero'&&u.hp).length+' heroes standing</p>'+
    row('restart','Play again','replay')+'<a href="../visit/">The Fallow Crown</a>';
  }else if(key==='restart-check'){
   title='Restart the encounter?';body='<p>Your orders from this battle will be cleared. Campaign saves are separate.</p>'+row('restart','Restart','replay');
  }else{
   title='The Sunken Choir';body='<p>Version 2 · Standalone encounter</p>'+row('guide','How to play','guide')+row('sound','Sound',vm.sound?'sound':'muted',vm.sound?'On':'Off')+
    row('cinema','Action camera','video',vm.cinema?'On':'Off')+row('fast','Quick actions','charge',vm.fast?'On':'Off')+
    row('quality','Detail','sun',vm.high?'High':'Balanced')+row('reset','Recenter camera','reset')+row('restart-check','Restart encounter','replay')+'<a href="../visit/">Return to the mini-site</a>';
  }
  paper.innerHTML='<div class="read"><h2 id="modal-name">'+title+'</h2>'+btn('close','Close')+'</div>'+body;
  paper.setAttribute('aria-labelledby','modal-name');
  if(!paper.open)paper.showModal();
  paper.scrollTop=0;
 }
 function bounds(w,h){
  if($('#play').classList.contains('busy')||!dock.querySelector('.stack'))return null;
  const stack=dock.querySelector('.stack').getBoundingClientRect();
  const bar=tools.getBoundingClientRect();
  const short=h<=510;
  const left=top.getBoundingClientRect().left;
  // Keep the frame still when an order expands into a confirmation. The
  // extra row can occupy the same space as the hint and undo controls.
  return {top:Math.ceil(top.getBoundingClientRect().bottom+3),
   left:Math.max(6,left),right:Math.max(6,w-(w<=535?top:tools).getBoundingClientRect().right)+(w<=535?0:bar.width),
   bottom:Math.ceil(h-stack.top+(short?33:w<=535?51:50))};
 }
 function busy(e){
  $('#play').classList.toggle('busy',!!e);
  beats.innerHTML=e?'<span class="banner">'+e.text+'</span><button data-do="skip">Skip</button>':'';
 }
 return {render,overlay,busy,place,paper,bounds};
}
