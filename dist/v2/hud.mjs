import {icon} from '../shrine/icons.mjs';
import {afterOrder,describe,forecast,terrain,orderState,waterLevel} from './tactics.mjs';
import {cell,bells} from './board.mjs';
import {options,danger,hint,objective,targets} from './rules.mjs';
const $=q=>document.querySelector(q);
const portrait=id=>'../shrine/art/'+({mara:'mara.webp',ivo:'ally-archer.jpg',sela:'ally-mage.jpg'})[id];
const hp=a=>'style="--hp:'+100*a.hp/a.max+'%"';
const keys={controls:'info',focus:'targets','rotate-left':'replay','rotate-right':'replay',pin:'arrow',ring:'chime',repair:'mallet',arts:'ember',storm:'lightning',menu:'options',list:'quill',back:'left',view:'inspect',guide:'info'};
const sigil=k=>icon(keys[k]||k);
const btn=(id,label,pic=id)=>'<button class="mini" data-do="'+id+'" title="'+label+'" aria-label="'+label+'">'+sigil(pic)+'</button>';
const row=(id,label,pic=id,tail='')=>'<button class="row" data-do="'+id+'">'+sigil(pic)+label+(tail?'<span>'+tail+'</span>':'')+'</button>';
const tide=waterLevel;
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
 let seenCursor='',readout=null;
 function read(vm,s){
  if(!readout||seenCursor===vm.cursor)return;
  seenCursor=vm.cursor;
  const report=describe(s,vm.cursor);
  readout.textContent=report;
  readout.hidden=!report;
 }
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
  read(vm,s);
  const legal=targets(s,vm.mode),enemy=a=>a.side==='enemy';
  for(const u of s.units){
   if(!u.hp)continue;
   const cellPoint=cell(u.at),chosen=u.id===s.active;
   const destination=vm.mode==='move'&&(vm.target||vm.cursor);
   if(chosen&&destination&&legal.includes(destination))continue;
   const cut=s.intents.some(x=>x.actor===u.id&&x.interrupted);
   const m=mark(u.id,'marker'+(enemy(u)?'':' friend')+(chosen?' chosen':'')+(cut?' interrupted':''));
   m.dataset.do='tile';m.dataset.key=u.at;
   const text=u.name+', '+u.hp+' of '+u.max+' HP. '+u.at+(cut?', interrupted':'');
   if(text!==m.title){
    m.title=text;m.setAttribute('aria-label',text);
    m.innerHTML='<span>'+(cut?'Quiet':u.hp)+'</span><b class="line" '+hp(u)+'></b><i></i>';
   }
   const pos=p([cellPoint.x,cellPoint.y+(u.id==='knight'?2.04:1.55),cellPoint.z]);
   if(destination&&legal.includes(destination)&&innerWidth<=720){
    const t=cell(destination),xy=p(t.p);
    if(Math.abs(xy[0]-pos[0])<35&&Math.abs(xy[1]-pos[1]+13)<32){m.hidden=true;continue}
   }
   position(m,pos);
  }
  for(const id of bells){
   if(s.bells.includes(id))continue;
   const c=cell(id),m=mark(id,'tile ring');
   m.textContent='♢ '+id;m.dataset.do='tile';m.dataset.key=id;m.setAttribute('aria-label','Bell '+id);
   position(m,p([c.x,c.y+.38,c.z+.52]));
  }
  const cueHint=vm.mode==='move'?hint(s).match(/\b[A-M]\d{1,2}\b/)?.[0]:null;
  const cue=vm.target||vm.cursor||cueHint;
  if(cue&&legal.includes(cue)&&!bells.includes(cue)&&!s.units.some(u=>u.hp&&u.at===cue)){
   const a=cell(cue),m=mark('cursor','tile focus');
   m.dataset.do='tile';m.dataset.key=cue;m.textContent=cue;
   const xy=p([a.x,Math.max(a.y,scene.art.u.sea.value)+.075,a.z]);
   m.classList.toggle('candidate',!vm.target&&cue===cueHint);
   // The small pennant must leave the centre of the tile touchable.
   position(m,[xy[0],xy[1]]);
  }
 }
 function render(vm){
  const {state:s,mode,target}=vm;
  const a=name(s,s.active);
  const items=options(s),arts=items.filter(o=>o.group==='art'),extra=items.filter(o=>o.group==='context');
  const party=s.units.filter(u=>u.side==='hero').map((u,i)=>
   '<button class="party '+(a===u?'picked':'')+(u.moved&&u.acted?' spent':'')+'" data-do="select" data-key="'+u.id+'" aria-label="Select '+u.name+', '+u.hp+' HP, '+orderState(u)+'" aria-pressed="'+(a===u)+'" title="'+(i+1)+' · '+u.name+' · '+u.hp+' HP · '+orderState(u)+'" '+(!u.hp?'disabled':'')+'><img alt="" src="'+portrait(u.id)+'"><b '+hp(u)+'></b><small aria-hidden="true" class="allowance"><i class="'+(u.moved?'empty':'')+'"></i><i class="'+(u.acted?'empty':'')+'"></i></small></button>').join('');
  top.innerHTML='<div><button class="seal" data-do="guide" aria-label="How to play">'+icon('crown')+'</button><div class="oath"><h1>The Sunken Choir</h1><p>◇ '+objective(s)+'</p></div></div>'+
   '<div class="order">'+party+'<button class="round" data-do="forecast" title="Enemy plans and tide forecast (T)"><strong>Round '+s.round+'</strong><span>'+tide[s.tide]+'</span><i class="wave-meter" aria-hidden="true">'+[0,1,2].map(n=>'<i class="'+(n<=s.tide?'full':'')+'"></i>').join('')+'</i></button>'+btn('menu','Options')+'</div>';
  tools.innerHTML=btn('in','Zoom in (+)')+btn('out','Zoom out (−)')+btn('rotate-left','Rotate left (Q)')+btn('rotate-right','Rotate right (E)')+
    btn('reset','Full battlefield (Home)')+btn('focus','Focus on a hero or target (F)')+btn('forecast','Enemy plans (T)','enemy')+btn('list','Choose by square (L)');
  const choice=items.find(o=>o.id===mode);
  const actions=['move','strike','arts','guard'].map(id=>{
   const obj=id==='arts'?{label:'Arts',enabled:arts.some(o=>o.enabled)}:items.find(o=>o.id===id);
   if(!obj)return '';
   const on=id===mode||id==='arts'&&choice?.group==='art';
   const key={move:'M',strike:'X',arts:'C',guard:'G'}[id],label=id==='arts'&&choice?.group==='art'?choice.label:obj.label;
   return '<button data-do="'+id+'" title="'+(obj.reason||obj.label)+' ('+key+')" aria-disabled="'+!obj.enabled+'" aria-pressed="'+on+'" class="act'+(on?' on':'')+'"><i class="gem">'+sigil(id==='arts'&&choice?.group==='art'?choice.id:id)+'</i><span>'+label+'</span><kbd aria-hidden="true">'+key+'</kbd></button>';
  }).join('');
  let pre='',message=vm.message||hint(s);
  if(vm.pending){
   const q=afterOrder(s,mode,target);
   const confirm=mode==='end'?(q.lethal?'End anyway':'End turn'):choice?.label||'Confirm';
   pre='<div class="aim'+(q.lethal?' lethal':q.warning?' risky':'')+'">'+btn('cancel','Cancel order (Esc)','close')+
    '<span class="outlook"><b>'+q.title+'</b>'+q.copy+'</span><button title="Confirm order (Enter)" class="confirm" data-do="confirm">'+confirm+'</button></div>';
   message=q.title+'. '+q.copy;
  }else if(mode==='arts'){
   pre='<div class="arts">'+arts.map(o=>'<button data-do="'+o.id+'" aria-disabled="'+!o.enabled+'">'+sigil(o.id)+'<span><strong>'+o.label+' <small>'+o.cost+' ◆</small></strong>'+(o.reason||o.description)+'</span></button>').join('')+'</div>';
  }else if(!s.result){
   const orders=s.units.filter(u=>u.hp&&u.side==='hero'&&(!u.moved||!u.acted));
   const other=orders.some(u=>u.id!==s.active);
   const next=other&&(a.moved||a.acted)?'<button data-do="next-hero" class="next-hero" title="Next hero with orders left">Next hero'+icon('right')+'</button>':'';
   pre='<div class="hint">'+extra.map(o=>'<button class="'+(o.id==='undo'?'undo':'call')+'" data-do="'+o.id+'">'+sigil(o.id)+o.label+'</button>').join('')+
    '<span class="advice">'+message+'</span>'+next+'</div>';
  }
  dock.innerHTML=pre+'<div class="stack"><button class="cap" data-do="details"><img class="portrait" src="'+portrait(a.id)+'" alt="">'+
   '<span class="meter"><strong>'+a.name+' <small>'+a.at+'</small></strong><span>'+icon('health')+a.hp+' / '+a.max+'</span><i class="life" '+hp(a)+'></i><span class="focus" aria-label="'+a.focus+' focus">'+'◆'.repeat(a.focus)+'<small>'+'◇'.repeat(3-a.focus)+'</small></span></span></button>'+
   '<div class="tray">'+actions+'</div><button class="end" data-do="'+(s.result?'conclusion':'end')+'">'+(s.result?'Result':'End turn')+'</button></div>';
  readout=$('#inspect-tile');seenCursor=null;read(vm,s);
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
   const outcome=forecast(s);
   title='Enemy plans';
   body='<div class="forecast-head"><strong>If you end now</strong><span>Round '+s.round+' · '+tide[s.tide]+'</span></div>'+
    '<div class="prophecy">'+outcome.reports.map(r=>'<div class="'+(r.falls?'fatal':r.loss?'cost':'')+'"><img alt="" src="'+portrait(r.id)+'"><span><b>'+r.name+' · '+r.at+'</b><br>'+r.from+' → '+r.to+' HP</span><strong>'+(r.falls?'Falls':r.loss?'−'+r.loss+' HP':'Safe')+'</strong></div>').join('')+'</div>';
   for(const i of intents){
    const u=name(s,i.actor);if(!u?.hp)continue;
    body+='<h3>'+u.name+' <small>'+u.at+' · '+u.hp+' HP</small></h3><p>'+(i.interrupted?'Interrupted for this round.':'<b>'+i.label+'</b> · '+i.power+' damage<br>'+i.description+'</p><div class="zones">'+i.tiles.map(id=>'<span>'+id+'</span>').join('')+'</div>')+(i.interrupted?'</p>':'');
   }
   body+='<p>Next tide · '+tide[s.nextTide]+'. '+(s.nextTide===2?'Unfrozen low ground takes 4 damage.':'High water floods the court every third round.')+'</p>';
  }else if(key==='guide'){
   title='How to play';
   body='<p><b>Ring both bells, then defeat the Knight.</b> Reach a square beside each brass wheel at D4 and J4. Choose Ring bell to break a seal.</p>'+
    '<h3>One move and one action</h3><p>Choose any portrait. Tap a lit tile, then Confirm. Select Arts to spend focus. A basic attack or Guard restores one focus. End turn lets the enemy act.</p>'+
    '<h3>Read the red crosses</h3><p>Tap the round number for enemy plans. Mara’s Bash, Ivo’s Pin and Sela’s Frost can interrupt an attack. Guard halves damage and counters the Knight up close.</p>'+
    '<h3>Control the water</h3><p>Fire breaks wooden bridges. Repair one from an adjacent square. Freeze water to cross, thaw ice into steam to evade arrows, or send Storm through connected water. Every third round, reach dry ground or freeze a safe square.</p>'+
    '<p>Each portrait has two marks. Jade means the hero can still move. Gold means they can still act. This battle is separate from campaign saves.</p>'+row('controls','Controls and shortcuts','move');
  }else if(key==='controls'){
   title='Controls';
   body='<h3>Touch and mouse</h3><p>Choose a portrait or a hero. Tap a lit square to see the outcome. Tap the square again or use the green button to commit. Use × to cancel. The quill opens a list of reachable squares.</p>'+
    '<p>Drag to turn the battlefield. Once you zoom in, drag to pan. Pinch or scroll to zoom around a square. The reticle finds your hero or target. The circular arrow resets the view.</p>'+
    '<h3>Keyboard</h3><div class="bindings">'+[
     ['1 · 2 · 3','Choose Mara, Ivo or Sela'],['Arrows','Move the cursor'],['[  ]','Cycle legal targets'],['Enter','Choose or confirm'],['Esc','Cancel or skip'],['M · X','Move or strike'],['C · G','Arts or guard'],['4 · 5','First or second Art'],['PgUp · PgDn','Cycle heroes'],['B','Ring a bell or repair'],['Z','Undo last move'],['L · T','Square list or forecast'],['End','Review the end of the turn'],['Q · E','Rotate'],['W A S D','Pan'],['+  −','Zoom'],['F · Home','Find target or reset view'],['H · ?','Controls or how to play']
    ].map(([k,v])=>'<div><kbd>'+k+'</kbd><span>'+v+'</span></div>').join('')+'</div>'+row('guide','How to play','guide');
  }else if(key==='details'){
   title=a.name+' · '+a.at;body='<div class="retainer"><img src="'+portrait(a.id)+'" alt=""><div><b>'+({mara:'Crown Warden',ivo:'Ranger',sela:'Tidecaller'}[a.id])+' · '+orderState(a)+'</b><br>'+terrain(s,a.at)+' · '+a.hp+'/'+a.max+' HP<br>'+a.focus+' focus · '+a.move+' move · '+a.range+' range</div></div>'+
    options(s,a.id).filter(o=>['main','art'].includes(o.group)).map(o=>'<p class="tech">'+sigil(o.id)+'<span><b>'+o.label+(o.cost?' · '+o.cost+' focus':'')+'</b> '+o.description+'</span></p>').join('')+row('focus','Find '+a.name,'targets');
  }else if(key==='conclusion'){
   title=s.result==='win'?'The bells answer':'The Choir fell silent';
   body='<p>'+(s.result==='win'?'Mara lets the river through. Beyond the pale arches, a hundred little boats turn for home.':'The Knight still guards the crossing. Interrupt the Cantors or ring a wheel before they loose their arrows.')+'</p>'+
    '<p>Round '+s.round+' · '+s.bells.length+' of 2 bells · '+s.units.filter(u=>u.side==='hero'&&u.hp).length+' heroes standing</p>'+
    row('restart','Play again','replay')+'<a href="../visit/">The Fallow Crown</a>';
  }else if(key==='restart-check'){
   title='Restart the encounter?';body='<p>Your orders from this battle will be cleared. Campaign saves are separate.</p>'+row('restart','Restart','replay');
  }else{
   title='The Sunken Choir';body='<p>Version 2 · Standalone encounter</p>'+row('guide','How to play','guide')+row('controls','Controls and shortcuts','move')+row('sound','Sound',vm.sound?'sound':'muted',vm.sound?'On':'Off')+
    row('cinema','Action camera','video',vm.cinema?'On':'Off')+row('fast','Quick actions','charge',vm.fast?'On':'Off')+
    row('quality','Detail','sun',vm.high?'High':'Balanced')+row('focus','Focus on a hero or target','targets')+row('reset','Full battlefield','reset')+row('restart-check','Restart encounter','replay')+'<a href="../visit/">Return to the mini-site</a>';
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
  if(e&&readout)readout.hidden=true;
  beats.innerHTML=e?'<span class="banner">'+e.text+'</span><button data-do="skip">Skip</button>':'';
 }
 return {render,overlay,busy,place,paper,bounds};
}
