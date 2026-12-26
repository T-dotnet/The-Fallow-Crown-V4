// Read-only content for the battle dialog. A forecast reports the plan
// as drawn on the board. Guard, movement and other orders can still change it.
import {swallowTime} from '../siege/fields/bloom-rules.mjs';
import {goods,crew} from './economy.mjs';
import {unit,birdParts,squad} from './roster.mjs';
import {gems,opposite} from './gems-core.mjs';
import {gemArt} from './gems-art.mjs';
import {names,colours} from './story.mjs';
import {prize,callFor} from './honours.mjs';
import {heroicSet,rewardSlots,rewardNote} from '../v3/heroic/rewards.mjs';
import {rewardPlate} from '../v3/heroic/rewards-plates.mjs';
import {portrait,glyph} from './hud-signs.mjs';
import {esc,parts,life,price,help} from './hud-orders.mjs';
import {job,item,skill} from '../varda/gear.mjs';
import {gearText,perkText,skillText} from '../v2/acts/kit.mjs';
import {fireproof} from './callings.mjs';
import {condition as exposure,artCopy} from '../v3/command/weather.mjs';

const heading=text=>'<h3>'+text+'</h3>';
const stat=(label,value)=>'<div><dt>'+label+'</dt><dd>'+esc(value)+'</dd></div>';
const chip=(type,text)=>'<b class="ld-element" style="--tone:'+colours[type]+'">'+esc(text)+'</b>';
const entry=(symbol,title,detail,right='')=>'<div class="ld-entry">'+symbol+'<span><b>'+esc(title)+'</b>'+
 (detail?'<small>'+esc(detail)+'</small>':'')+'</span>'+right+'</div>';
const note=(text,risk=false)=>text?'<p class="ld-note'+(risk?' risk':'')+'">'+esc(text)+'</p>':'';
const rank=(s,u)=>{
 if(!u.hp)return 'Fallen';
 if(u.egg)return 'Hatches in '+u.hatch+(u.hatch===1?' round':' rounds');
 if(s.result)return 'Battle over';
 if(u.swallowed)return 'Swallowed · '+swallowTime(s,u)+' left';
 if(u.side==='captive')return 'Captive';
 const turn=s.timeline.indexOf(u.id);
 if(s.turnOrder==='party'){
  if(turn===-1)return 'Turn finished';
  if(u.side==='enemy')return 'Enemy phase';
  return u.id===s.active?'In command':'Ready this round';
 }
 return turn===-1?'Turn finished':turn===0?'Acting now':turn===1?'Next to act':'Turn '+(turn+1);
};
function condition(s,u,board,rules){
 const cell=board.cell(u.at);
 const airborne=s.airborne&&birdParts.includes(u.id);
 const climate=exposure(s,board,u,rules.wet);
 const statuses=parts(climate==='Frozen'?'Frozen · Misses next turn':climate,u.guard&&'Guarding',u.ward&&'Ward · Next hit blocked',u.light&&'Lantern · '+u.light+' turns',airborne&&'In flight · Out of reach',
  u.id==='boss'&&rules.sealed(s)&&'Protected',u.moved&&!u.acted&&'Already moved');
 const ground=parts(u.at,cell?.name,cell?.kind==='shelter'&&u.side==='hero'&&'2 less damage per hit',
  s.ice[u.at]&&'Ice',s.steam[u.at]&&'Steam',s.frozen.includes(u.at)&&'Frozen crossing');
 const fire=u.hp&&s.fire[u.at]&&u.side==='hero';
 return '<div class="ld-ground">'+esc(ground)+(statuses?'<strong>'+esc(statuses)+'</strong>':'')+'</div>'+
  (fire?note(fireproof(u)?'Standing fire cannot harm this hero.':'Standing fire burns this hero at turn end.',!fireproof(u)):'');
}

function inbound(s,u){
 const threats=s.intents.filter(i=>i.tiles.includes(u.at));
 if(!threats.length)return '';
 return heading('Incoming at '+esc(u.at))+threats.map(i=>entry(glyph('enemy'),i.name,
  unit(s,i.actor)?.name||'Field hazard',chip(i.element,parts(i.power+' power',names[i.element])))).join('');
}
function plan(s,u){
 if(s.result||!u.hp||u.egg)return '';
 const intent=s.intents.find(i=>i.actor===u.id);
 if(!intent)return s.timeline.includes(u.id)?note('No attack queued this turn.'):'';
 const {tiles,name,power,to,element}=intent;
 const victims=squad(s).filter(a=>tiles.includes(a.at)).map(a=>a.name);
 const route=parts(intent.from!==to&&intent.from+' → '+to,victims.join(', '));
 const marks=tiles.length?'<details class="ld-tiles"><summary>Marked squares · '+tiles.length+'</summary>'+
  '<div>'+tiles.map(q=>'<span>'+esc(q)+'</span>').join('')+'</div></details>':'';
 return heading('Next order')+entry(glyph('enemy'),name,route,power?chip(element,parts(power+' power',names[element])):'')+marks;
}

function calling(u){
 const k=u.loadout;
 if(!k)return '';
 const school=job(k.job),trait=skill(k.trait);
 const native=school.skills.find(o=>o.type==='active');
 const signatures=[native,skill(k.active)].filter((o,i)=>o&&(!i||o!==native)).map((o,i)=>
  entry(glyph(o.id),parts(i?'Secondary':'Signature',o.name),parts(u.uses[o.id]+' / '+o.uses+' uses',skillText(o.id)||o.description))).join('');
 return heading('Job')+entry(glyph('job-'+school.id),school.name,perkText(k.job)||school.perk)+
  (trait?entry(glyph(trait.id),trait.name,skillText(trait.id)||trait.description):'')+signatures;
}
function equipment(u){
 const sockets=['weapon','armor'].map(key=>{
  const gem=gems.find(g=>g.id===u[key]),weapon=key==='weapon';
  const label=u.loadout||u.heroic?(weapon?'Weapon gem':'Armour gem'):(weapon?'Weapon':'Armour');
  const detail=gem&&(names[gem.element]+(weapon?' strikes · Matching attacks ×1.5':' damage taken ×0.5'));
  return entry(gem?'<i class="ld-gem">'+gemArt(gem.id)+'</i>':glyph(weapon?'strike':'armor'),
   label+' · '+(gem?.name||'Empty socket'),detail);
 }).join('');
 const relic=prize(u.relic);
 const heirlooms=u.loadout?['weapon','shield'].map(slot=>{
  const g=item(u.loadout[slot]);
  return entry(glyph(g.id),g.name,gearText(g.id)||g.description);
 }).join(''):'';
 const special=u.heroic&&rewardSlots.map(slot=>{
  const item=heroicSet(u.heroic[slot]);
  if(!item)return '';
  return entry('<i class="ld-gem">'+rewardPlate(item.id,slot)+'</i>',item[slot],rewardNote(item.id,slot));
 }).join('');
 return heading('Equipment')+heirlooms+sockets+entry(glyph(relic?.mark||'crown'),'Relic · '+(relic?.relic||'None'),relic?.perk)+
  (special?heading('Heroic equipment')+special:'');
}

function skills(s,u,rules,board){
 if(!u.hp||s.result)return '';
 // Inspecting an ally must never alter the queue or grant that unit AP.
 const options=rules.options(u.id===s.active?s:{...s,active:u.id});
 const group=art=>options.filter(o=>(o.group==='art')===art&&!['end','undo'].includes(o.id));
 const moves=group(false).map(o=>'<span>'+esc(o.label)+' <b>'+(o.id==='guard'?'All AP':price(o))+'</b></span>').join('');
 const arts=group(true).map(o=>{
  const summon=callFor(o.id);
  const reason=u.id===s.active&&o.reason;
  const detail=artCopy(s,board,o,reason||o.description||summon?.effect||help[o.id]);
  return entry(glyph(o.id),o.label,detail,'<b class="ld-fee">'+esc(price(o))+'</b>');
 }).join('');
 return heading('Orders')+'<div class="ld-orders">'+moves+'</div>'+arts;
}
function companySupport(s){
 const kit=goods.filter(g=>s.goods?.[g.id]>0).map(g=>entry(glyph(g.mark),
  g.name+(s.goods[g.id]>1?' ×'+s.goods[g.id]:''),g.description));
 const active=crew.flatMap((c,i)=>s.party?.includes(c.id)?
  [entry('<i class="ld-support" style="background-position:'+i%2*100+'% '+Math.floor(i/2)*100+'%" aria-hidden="true"></i>',
   parts(c.name,c.role),c.description)]:[]);
 return active.length||kit.length?heading('Travelling company')+active.join('')+kit.join(''):'';
}
export function details(s,id,board,rules){
 const u=unit(s,id);
 if(!u)return '<p>No fighter here.</p>';
 const hero=u.side!=='enemy',type=u.affinity;
 const intro='<header class="portrait-row">'+portrait(u)+'<div><small>'+esc(parts(hero?u.role||'Company':names[type],rank(s,u)))+
  '</small><h2>'+esc(u.name)+'</h2><b>'+glyph('health')+u.hp+' / '+u.max+' HP</b>'+life(u)+'</div></header>';
 const stats='<dl class="ld-stats">'+(hero?stat('AP',u.ap+' / '+u.maxAP)+stat('Focus',u.focus+' / '+u.maxFocus):'')+
  stat('Power',u.power)+stat('Range',u.range)+stat('Move',u.move)+'</dl>';
 if(u.swallowed)return '<article class="ld-sheet">'+intro+stats+
  note('Inside the Gullet Lily. Returns with full AP at the start of round '+u.swallowed.until+'.',true)+'</article>';
 const defence=hero?'':'<div class="ld-defence">'+chip(type,'Resists '+names[type]+' ×0.5')+
  chip(opposite[type],'Weak to '+names[opposite[type]]+' ×1.5')+'</div>';
 const info=hero?(u.hp&&!s.result?inbound(s,u):''):plan(s,u);
 const active=unit(s,s.active);
 const turn=!s.result&&active&&u!==active?note(active.name+' remains in command · '+active.ap+' AP'):'';
 return '<article class="ld-sheet">'+intro+stats+turn+condition(s,u,board,rules)+defence+info+note(u.tactic)+
  (hero?calling(u)+equipment(u)+companySupport(s)+skills(s,u,rules,board):'')+'</article>';
}
