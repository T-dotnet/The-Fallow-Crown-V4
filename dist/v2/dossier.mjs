// Keep inspection read-only. Looking at a companion must not select them,
// consume a move undo or change the forecast for the current hero.
import * as edition from './edition.mjs';
import {job,skill,item} from '../shrine/jobs.mjs';
import {candidates} from '../shrine/provisions.mjs';
import {perkText,skillText,gearText} from './acts/kit.mjs';

const roles={mara:'Crown Warden',ivo:'Ranger',sela:'Tidecaller',
 mire:'Shield bearer',extra:'Archer',thorn:'Beast',knight:'Armoured knight',cantor:'Cantor'};
const water=['Low water','Rising tide','High water'];
const count=(n,word)=>n+' '+word+(n===1?'':'s');
const row=(label,value)=>({label,value});
const section=(title,...rows)=>({title,rows:rows.filter(Boolean)});
const find=(s,id)=>s.units.find(u=>u.id===id);
const roleOf=u=>job(u.loadout?.job)?.name||candidates.find(c=>c.id===u.recruit)?.title||roles[u.kind];
function equipment(u){
 if(!u.loadout)return null;
 const {job:calling,weapon,shield,trait,active}=u.loadout;
 return section('In the field',row('Job',job(calling).name+' · '+perkText(calling)),
  row('Weapon',item(weapon).name+' · '+gearText(weapon)),
  row('Shield',item(shield).name+' · '+gearText(shield)),
  trait&&row('Trait',skill(trait).name+' · '+skillText(trait)),
  active&&row('Secondary',skill(active).name));
}
const previewHP=(s,u,rules)=>{
 if(!u.hp||s.result)return null;
 const end=rules.preview(s,s.timeline?'round':'end');
 if(!end.ok)return null;
 const next=find(end.state,u.id);
 const move=next.at===u.at?'':' · '+next.at;
 return row(s.timeline?'If all pass':'If turn ends',next.hp?next.hp+' HP'+move:s.boss&&u.side==='enemy'?'Broken':'Falls');
};

function orders(s,u,rules){
 const actions=rules.options(s,u.id);
 const view=u.id===s.active?s:{...s,active:u.id,undo:null};
 const movement=actions.find(a=>a.id==='move');
 const reach=movement?.enabled?rules.targets(view,'move').length:0;
 const position=s.timeline?.indexOf(u.id);
 const state=!u.hp?'Fallen':s.result?'Battle over':u.guard?'Guarding':
  s.timeline?(position===0?'In command':position>0?'Turn '+(position+1):'Turn over'):u.acted&&u.moved?'Orders spent':
  u.acted?'Move left':u.moved?'Action left':u.id===s.active?'In command':'Ready';
 const stats=section('Status',row('Health',u.hp+' / '+u.max+' HP'),
  u.maxAP&&row('Action points',u.ap+' / '+u.maxAP+' AP'),row('Focus',u.focus+' / '+u.maxFocus),
  row('Orders',state),row('Movement',count(u.move,'step')+(reach?' · '+reach+' reachable':u.moved?' · Spent':'')),
  u.ward&&row('Ward','Blocks the next attack'),u.light&&row('Lantern',count(u.light,'round')),
  u.poison&&row('Venom',count(u.poison,'round')),
  previewHP(s,u,rules));
 const list=actions.filter(a=>!['end','undo'].includes(a.id)&&(a.id!=='move'||a.ap!=null)).map(a=>{
  const reach=a.range?'Range '+a.range:'Self';
  const price=[a.ap!=null&&a.ap+' AP',a.cost&&a.cost+' Focus',a.group==='bag'&&s.bag[a.id]+' in bag',
   a.uses!=null&&a.uses+' left'].filter(Boolean).join(' · ')||'Free';
  const status=a.enabled?'Ready':a.reason.replace(/\.$/,'');
  let description=a.description;
  if(a.id==='guard'&&s.boss)description='Halve damage, block the slam and regain 1 Focus. Ends orders.';
  if(a.id==='storm'&&s.boss)description='7 damage. Currents deal 5 to limbs and allies, 9 to the exposed core.';
  return row(a.label,[price,reach,status].join(' · ')+'. '+description);
 });
 return [stats,list.length&&section('Commands & Arts',...list),equipment(u)];
}

function enemy(s,u,board,rules){
 const warning=s.intents.find(i=>i.actor===u.id);
 const sealed=s.boss&&u.id==='heart'&&s.sealed;
 const jammed=s.thresher&&u.id==='halo'&&s.ice.H5;
 const status=!u.hp?s.boss?'Broken':'Fallen':s.result?'Battle over':sealed?'Sealed':
  jammed?'Intake frozen':warning?.interrupted?'Interrupted':warning?'Preparing attack':'Waiting';
 const stats=section('Status',row('Health',u.hp+' / '+u.max+' HP'),row('Orders',status),
  row('Movement',u.move?count(u.move,'step'):'Stationary'),
  u.range>0&&row('Attack range',count(u.range,'tile')+(u.id==='extra'?' · +1 downhill':'')),
  previewHP(s,u,rules));
 if(!u.hp)return [stats];
 const intent=warning&&section('Enemy plan',row('Attack',warning.label),
  warning.interrupted?row('Result','Stopped this round'):row('Power',warning.power+' base damage'),
  !warning.interrupted&&row('Aim',warning.to+' · '+count(warning.tiles.length,'tile')),
  !warning.interrupted&&row('In zone',s.units.filter(v=>v.side==='hero'&&v.hp&&warning.tiles.includes(v.at)).map(v=>v.name).join(', ')||'No heroes'),
  !warning.interrupted&&row('Response',warning.description));
 const tactics=[];
 // Forecast only a legal strike by the hero already in command. The
 // resolver accounts for elevation, facing, seals and remaining HP.
 if(rules.targets(s,'strike').includes(u.at)){
  const strike=rules.preview(s,'strike',u.at);
  const hit=strike.events[0]?.hits.find(h=>h.id===u.id);
  if(hit)tactics.push(row(find(s,s.active).name+'’s strike',hit.damage+' damage · '+(hit.dead?'Lethal':hit.hp+' HP left')));
 }
 if(s.boss){
  if(sealed)tactics.push(row('Break first',s.units.filter(v=>v.side==='enemy'&&v.id!=='heart'&&v.hp).map(v=>v.name+' '+v.at).join(' · ')));
  else if(u.id==='heart'){
   tactics.push(row('Core','Cannot be interrupted. Steam hides heroes from its attack.'));
   if(s.thresher)tactics.push(row('Last Measure','New attacks at half health or less cover eight rays.'));
  }else{
   tactics.push(row('Pattern',u.tactic),row('Interrupt','Bash, Pin or Frost during the windup.'));
   if(s.thresher&&u.id==='halo')tactics.push(row('Intake','Freeze H5 to stop the fan.'));
  }
 }else{
  if(u.id==='knight'||u.id==='mire'){
   tactics.push(row('Front shield',warning?.interrupted?'Open this round':'Blocks '+(u.id==='knight'?4:3)+' physical damage. Strike from the side or rear.'));
   if(u.id==='knight'){
    const seals=board.bells.filter(p=>!s.bells.includes(p));
    tactics.push(row('Bell seals',seals.length?'Ring '+seals.join(' and ')+'. The Knight cannot fall while sealed.':'Broken · +2 attack power'));
   }else tactics.push(row('Water','Can wade through high water without flood damage.'));
  }
  if(u.kind==='cantor'){
   const bell=board.bells[u.id==='west'?0:1];
   tactics.push(row('Linked bell',bell+(s.bells.includes(bell)?' · Rung':' · Ring to interrupt')),row('Cover','Steam conceals heroes from arrows.'));
  }
  if(u.id==='extra')tactics.push(row('Cover','Steam and stone shelters conceal heroes from arrows.'));
  if(u.id==='thorn')tactics.push(row('Fire','Burning ground deals 5 damage.'),row('Water',u.swim?'Can cross water.':'Cannot enter open water. Ice allows passage.'));
 }
 return [stats,intent,tactics.length&&section('Counterplay',...tactics)];
}

function field(s,u,board,rules){
 const at=u.at,c=board.cell(at),wet=rules.wet(s,at);
 const surface=s.ice[at]?'Ice':s.steam[at]?'Steam':s.fire[at]?'Fire':wet?'Water':'Dry';
 const rounds=s.ice[at]||s.steam[at]||s.fire[at];
 const effects=s.ice[at]?'Breaks Storm circuits':wet||s.steam[at]?'Conducts Storm':
  s.fire[at]?'Burning ground':c.kind==='shelter'?'Arrow cover':null;
 const zones=u.hp?(rules.danger(s)[at]||[]).filter(i=>u.side==='hero'||!i.actor):[];
 return section('Battlefield',row('Position',at+' · '+c.name),
  row('Surface',surface+(rounds?' · '+count(rounds,'round'):'')+(effects?' · '+effects:'')),
  row('Tide',water[s.tide]+' → '+water[s.nextTide]),
  zones.length&&row('Threats',zones.map(i=>i.label).join(' · ')),
  s.carrier===u.id&&u.hp&&row('Ledger','Return to '+board.home));
}

// The optional encounter lets the campaign inspect another survey without
// changing the board bound to the current page.
export function dossier(state,unit,{board,rules}=edition){
 const u=find(state,typeof unit==='string'?unit:unit?.id);
 if(!u)throw new RangeError('Unknown combatant');
 const hero=u.side==='hero';
 const role=state.boss&&!hero?(u.id==='heart'?'Boss core':'Boss part'):roleOf(u)||'Enemy';
 const panels=hero?orders(state,u,rules):enemy(state,u,board,rules);
 return {title:u.name,subtitle:role+' · '+u.at,
  sections:[...panels,field(state,u,board,rules)].filter(Boolean)};
}
