// Shared by the crossing, the roads and both colossi. The encounter
// supplies its vulnerable units, damage resolver and terrain survey.
import {addForce,armour,rite,ritePower,selfRite} from './callings.mjs';
import {winterBonus} from './winter-gear.mjs';

export function artTargets(s,key,foes,dist){
 if(selfRite(key))return {[s.at]:[s.at]};
 const out={},range=rite(key).range;
 for(const f of foes)if(f.hp&&dist(s.at,f.at)<=range)out[f.at]=[f.at];
 return out;
}

export function performArt(s,e,{foes,cell,dist,wet,damage,report,power}){
 const key=e.kind,art=rite(key),notes=[];
 // Freeze the area before a seal falls. Never paint fire or ice on a
 // protected core that was not a legal target at the start of the order.
 const locked=s.boss&&s.foes.find(f=>f.id==='heart'&&!foes.includes(f))?.at;
 if(art.area==='cross')e.tiles=[e.to,...cell(e.to).edges.filter(id=>id!==locked)];
 if(art.area==='ring')e.tiles=[s.at,...foes.filter(f=>f.hp&&dist(s.at,f.at)<=2).map(f=>f.at)];
 const bonus=art.area==='cross'?power(s):0;
 for(const f of foes){
  if(!f.hp||!e.tiles.includes(f.at))continue;
  const base=ritePower(key,{primary:f.at===e.to,distance:dist(s.at,f.at),wet:wet(s,f.at),wounded:f.hp<f.max});
  damage(s,e,f.id,base+bonus);
 }
 if(e.damage.length)notes.push(report(e));
 if(key==='pyre'){
  delete s.ice[e.to];delete s.steam[e.to];s.fire[e.to]=s.turn+2;
  notes.push('Fire at '+e.to);
 }
 if(key==='whiteout'){
  for(const id of e.tiles){
   delete s.fire[id];delete s.steam[id];s.ice[id]=s.turn+2;
  }
  notes.push('Ice for 2 turns');
 }
 if(art.heal){
  const n=Math.min(art.heal,s.max-s.hp);
  s.hp+=n;
  e.heal=(e.heal||0)+n;
  // The boss resolver announces its own Last Rites independently.
  const gain=e.heal-(e.rites||0);
  if(gain)notes.push('+'+gain+' HP');
 }
 if(art.cure){s.poison=0;notes.push('Cure venom')}
 if(art.ward){s.ward=true;notes.push('Block the next attack')}
 if(art.light){
  s.light=Math.max(s.light||0,s.turn+art.light);
  notes.push('Lantern for '+(s.light-s.turn)+' turns');
 }
 e.text=notes.join(' · ');
}

export function force(s,e,target,dist){
 // The mill's spray also carries Mara's actor id. It is a hazard.
 if(!s.loadout||e.actor!=='mara'||['weather','burn','poison'].includes(e.kind))return 0;
 const {hp,max,ward,light}=s;
 const kind=e.kind==='parry'?'counter':e.kind==='storm'?'lightning':e.kind;
 return winterBonus(s,e,target)+addForce(s.loadout,{kind,hp,max,ward,light,
  distance:dist(e.from,target.at),targetHP:target.hp,targetMax:target.max});
}

export const counterPower=s=>s.loadout?.trait==='vengeance'?10:7;
// The ready stance precedes its attacker. Preview can replace this range
// with the exact reaction once it has simulated the whole enemy turn.
export function counterOffer(s,dist=()=>1){
 const targets=s.foes.filter(f=>f.hp&&(s.boss?f.id==='hammer':f.id!=='extra'));
 const e={kind:'counter',actor:'mara',from:s.at};
 const powers=targets.map(f=>counterPower(s)+force(s,e,f,dist));
 if(!powers.length)return counterPower(s)+(s.loadout?.shield==='briar'?4:0);
 const min=Math.min(...powers),max=Math.max(...powers);
 return min===max?min:min+'–'+max;
}

// Base Frost is a bridge, not an attack. Only a specific elemental bonus
// (or an Ember cast with the sceptre) gives the terrain spell a direct hit.
export function elemental(s,e,foes,damage,report,power=0){
 const {job,trait}=s.loadout??{};
 const strike=e.kind==='frost'?job==='scribe'||trait==='rimebite':job==='censer'||trait==='incense';
 if(!strike&&!power)return '';
 for(const f of foes)if(f.hp&&e.tiles.includes(f.at))damage(s,e,f.id,power);
 return e.damage.length?' · '+report(e):'';
}

const attacks=new Set(['spear','charge','arrow','slam','incense','toll','judgment']);
export function incoming(s,e,source,amount){
 if(!attacks.has(source))return amount;
 const ranged=!['spear','charge','slam'].includes(source);
 const {hp,max,light}=s;
 const n=amount-(s.loadout?armour(s.loadout,{ranged,hp,max,light}):0);
 return e.kind==='counter'?Math.ceil(n/2):n;
}
