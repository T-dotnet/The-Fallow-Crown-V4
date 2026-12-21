import {isV4} from '../../v3/routes.mjs';
import {elementOf} from '../../v3/weather.mjs';
import {callFor} from '../../lantern/honours.mjs';
import {unitPortrait} from '../../shrine/portraits.mjs';
import {impactBar} from './impact.mjs';

const escape=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const signed=n=>(n<0?'−':n>0?'+':'')+Math.abs(n);
const health=(unit,to)=>({from:unit.hp,to,max:unit.max,name:unit.name});

// Use the order, not its animation alias. A summon can look like Storm,
// and rain can suppress the element of a socketed weapon for this hit.
function attackType(order,actor,target,action){
 if(action.kind==='summon'||callFor(order))return 'summon';
 if(target&&target.side!=='enemy')return 'support';
 const hit=target&&action.hits.find(h=>h.id===target.id);
 const element=hit&&'element' in hit?hit.element:action.element;
 if(['fire','ice','storm','earth','water'].includes(element))return element;
 // Spears and extended blades have two squares of reach. Pin is a
 // physical arrow in the early acts and carries Storm in the north.
 if(order==='strike')return actor.range>2?'ranged':'melee';
 if(order==='pin'||order==='reedshot')return 'ranged';
 if(order==='sunburst'||order==='nightreel')return 'art';
 return elementOf(order)||'melee';
}

function attackIcon(order,actor){
 if(order!=='strike'||actor.range<=2)return order;
 if(actor.id==='sela')return 'sceptre';
 if(actor.id==='healer'||actor.id==='torch')return 'lantern';
 return 'arrow';
}

// Mirrored cuts on either side of the type name survive a monochrome display.
const ornaments={
 melee:['Melee','M0 6 8 4H30V1L33 3V5H40V7H33V9L30 11V8H8Z'],
 ranged:['Ranged','M0 1H8L13 5H31L28 1 40 6 28 11 31 7H13L8 11H0L5 6Z'],
 fire:['Fire','M0 9Q7 9 12 4L11 8Q17 8 21 0L21 6Q30 6 33 2L31 7 40 9Q28 13 18 10Q7 12 0 9M25 4 26 1 29 0Z'],
 ice:['Ice','M0 6 14 4 22 6 14 8ZM18 3 25 5 29 0 32 5 40 6 32 7 29 12 25 7 18 9 23 6Z'],
 water:['Water','M0 7Q7 1 16 6T31 5Q37 0 40 5Q37 3 32 8T16 8Q7 4 0 7M8 10Q12 7 20 11Z'],
 storm:['Lightning','M0 8 18 1 15 6 32 2 29 6 40 5 23 11 25 6 8 11 12 6Z'],
 earth:['Earth','M0 8 10 2 17 8 26 0 35 8 40 10H0L10 5 7 8H13L10 5ZM19 8H31L26 3Z'],
 art:['Art','M0 6 17 5 20 1 23 5 30 6 23 7 20 11 17 7ZM30 6 35 2 40 6 35 10Z'],
 summon:['Summon','M0 0 23 4 27 7 9 5ZM10 7 28 9 22 11ZM27 6Q33 5 34 0Q35 5 40 6Q35 7 34 12Q33 7 27 6'],
 support:['Support','M0 7Q20 4 40 8Q16 6 0 7M7 0Q17 0 20 6Q11 6 7 0M17 7Q12 13 6 11Q10 7 17 7M22 5Q29 0 36 2Q30 7 22 5']
};
function typeMark(type,motif){
 const [name]=ornaments[type],path=ornaments[motif][1];
 const cut='<svg viewBox="0 0 40 12" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+path+'"/></svg>';
 return '<span class="v4-flight">'+cut+name+cut+'</span>';
}

// Take the hit from the action itself. The final board may already include
// enemy attacks, a retreat, a death or a new round. A cross or chain can
// also hit someone beside the selected square, and Lunge starts with a move.
export function matchup(s,order,tile,events,after){
 if(!isV4()||['move','jump','guard','end','undo','use','hour','channel'].includes(order))return;
 const actor=s.units.find(u=>u.id===s.active);
 const action=events?.find(e=>e.actor===s.active&&e.kind!=='move'&&(e.order||e.kind)===order);
 if(!action||!actor)return;
 const hits=new Map();
 for(const hit of action.hits||[]){
  const unit=s.units.find(u=>u.id===hit.id);
  if(unit&&!unit.safe&&unit.max>0&&Number.isFinite(hit.hp))hits.set(unit,hit.hp);
 }
 const others=[...hits.keys()].filter(u=>u!==actor);
 const target=others.find(u=>u.at===tile&&(u.side==='enemy'||hits.get(u)!==u.hp))||
  others.find(u=>u.side==='enemy'&&hits.get(u)!==u.hp)||
  others.find(u=>u.side==='enemy')||others.find(u=>hits.get(u)!==u.hp);
 const actorHP=after?.units.find(u=>u.id===actor.id)?.hp??hits.get(actor)??actor.hp;
 const type=attackType(order,actor,target,action);
 // Keep terrain-only casts in the same bar while the player cycles squares.
 if(!target){
  if(tile&&['ember','frost','storm','hammer'].includes(order))return {actor,actorHP,tile,type};
  return;
 }
 const extra=others.filter(u=>u!==target&&hits.get(u)!==u.hp).map(u=>health(u,hits.get(u)));
 return {actor,target,actorHP,targetHP:hits.get(target),extra,tile,type,miss:hits.get(target)===target.hp&&
  action.hits.some(h=>h.id===target.id&&h.dodged)};
}

function fighter(u,hp,role,which,picture){
 const src=unitPortrait(u);
 const face=src?'<img src="'+src+'" alt="" draggable="false">':picture(u);
 const meter=hp===u.hp?'<span class="v4-impact" style="--v4-from:'+100*u.hp/u.max+'%;--v4-to:var(--v4-from)">'+
  '<i aria-hidden="true"></i><span>'+u.hp+' / '+u.max+' HP</span></span>':
  impactBar({impact:{...health(u,hp),only:true},detail:u.name});
 return '<div class="v4-fighter" data-role="'+which+'" data-side="'+u.side+'"'+(hp<u.hp?' data-hurt':'')+'>'+
  '<span class="v4-bust" aria-hidden="true">'+face+'</span>'+
  '<div class="v4-standing"><div class="v4-identity"><span>'+role+'</span><span>'+escape(u.at)+'</span></div>'+
  '<span class="v4-fighter-name">'+escape(u.name)+'</span>'+meter+'</div></div>';
}

// Retain resolver notices (interruptions, weather chances, special effects
// and subsequent turns). The main hit already has a number and an HP bar.
function notes(m,label,detail,line){
 const {actor,target,targetHP,actorHP,tile,extra=[]}=m;
 const repeated=[label,tile];
 if(target){
  const change=signed(targetHP-target.hp);
  repeated.push(target.name+' '+change,target.name+' '+change+' HP');
  if(detail.includes(target.name+' · '+change+' HP'))repeated.push(target.name,change+' HP');
 }
 const info=detail.split(' · ').filter(x=>x&&!repeated.includes(x));
 if(tile&&target&&tile!==target.at)info.unshift('Aim '+tile);
 for(const h of extra){
  if(!detail.includes(h.name))info.push(h.name+' '+signed(h.to-h.from)+' HP');
 }
 if(targetHP===0&&!/falls|Defeat|Victory|yields/i.test(detail))info.push('Knockout');
 if(actorHP<actor.hp&&!detail.includes(actor.name))info.push(actor.name+(actorHP?' '+signed(actorHP-actor.hp)+' HP':' falls'));
 if(line)info.push(line);
 return info.join(' · ');
}

export function matchupBar(m,{choice,picture,glyph,detail='',line='',format=text=>text,ap=choice.ap,focus=choice.cost}){
 const {actor,target,actorHP,targetHP,miss,type}=m;
 // The river calls keep their summon label and gold halo. Waves are
 // decorative and don't imply a new damage weakness or resistance.
 const motif=['river','deluge','harbour'].includes(choice.id)?'water':type;
 const enemy=!target||target.side==='enemy',amount=target?targetHP-target.hp:0;
 const result=!target?'No hit':miss?'Miss':signed(amount)+' HP';
 const summary=notes(m,choice.label,detail,line);
 const fee=(ap!=null?ap+' AP':'')+(focus?' · <span>'+focus+'<span class="v4-focus-word"> Focus</span><span class="v4-gem" aria-hidden="true">◆</span></span>':'');
 const receiver=target?fighter(target,targetHP,enemy?'Target':'Ally','recipient',picture):
  '<div class="v4-fighter" data-role="recipient" data-side="ground">'+
  '<span class="v4-bust" aria-hidden="true">'+glyph('tiles')+'</span>'+
  '<div class="v4-standing"><div class="v4-identity">Target</div><span class="v4-fighter-name">Tile '+escape(m.tile)+'</span></div></div>';
 return '<section class="v4-matchup" data-attack="'+type+'" data-motif="'+motif+'" aria-label="'+(enemy?'Attack':'Support')+' preview">'+
  '<div class="v4-pair">'+fighter(actor,actorHP,enemy?'Attacker':'Caster','source',picture)+
  '<div class="v4-technique" data-effect="'+(amount<0?'loss':amount>0?'gain':'none')+'">'+
   typeMark(type,motif)+'<span class="v4-spell">'+glyph(attackIcon(choice.id,actor))+escape(choice.label)+'</span>'+
   '<span class="v4-power">'+result+'</span>'+
   (fee?'<span class="v4-price">'+fee+'</span>':'')+'</div>'+receiver+'</div>'+
  (summary?'<div class="v4-effects">'+format(escape(summary)).replace(/\bInterrupted\b/g,'<em>Interrupted</em>')+'</div>':'')+'</section>';
}
