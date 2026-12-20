import {elementOf} from '../../lantern/gems-core.mjs';
import {grounded} from './rules.mjs';

// Evaluate the declared lane, including the guard a stationary attacker
// can still buy. A melee company should not kite away from an exposed
// heart forever just because the only approach carries an amber mark.
export function lordTactics(s,r,h,allies,foes,menu,danger){
 const b=r.board,body=foes.find(f=>f.id==='boss');
 const cost=Object.fromEntries(menu.filter(x=>x.enabled).map(x=>[x.id,x.cost]));
 const urgent=s.round>=s.limit-2;
 function priority(u){
  if(u===body)return s.phase===2?24:17;
  if(b.id==='stormlift'&&grounded(b,s,u.id==='right'?1:0))return 1;
  return 7;
 }
 function risk(q,shot,capacity,raw){
  if(!raw)return 0;
  if(shot&&body&&shot.to===body.at&&s.round===s.limit)return 0;
  let loss=raw;
  const shelter=b.cell(q).kind==='shelter'?2:0;
  const armour=elementOf(h.armor),bracing=capacity>(shot?cost[shot.order]:0);
  let ward=h.ward;
  for(const x of s.intents)if(x.tiles.includes(q)&&x.power){
   loss-=x.power;
   if(ward){ward=false;continue}
   if(x.drain)loss+=x.drain;
   const base=armour===x.element?Math.round(x.power/2):x.power;
   const protection=shelter+(h.relic==='rampart'?3:0);
   loss+=Math.max(0,(bracing?Math.ceil(base*.38):base)-protection);
  }
  if(loss>=h.hp)return loss+45;
  if(!shot)return loss*1.35;
  return loss*(urgent?0.38:loss<h.hp*.65?0.9:1.55);
 }
 function closeAttack(shot){
  if(shot.order!=='strike'||!Object.hasOwn(cost,'hammer')||!r.targets(s,'hammer').includes(shot.to))return shot;
  const power=id=>r.preview(s,id,shot.to).damage;
  return power('hammer')>power('strike')?{order:'hammer',to:shot.to}:shot;
 }
 function cover(){
  for(const order of ['oath','dressing']){
   if(!Object.hasOwn(cost,order))continue;
   const reach=r.targets(s,order);
   const value=u=>{
    const threat=(danger[u.at]||0)*(u.guard?0.38:1);
    const saved=order==='oath'?threat:Math.min(10,u.max-u.hp);
    return saved+(threat>=u.hp&&saved>0?100:0);
   };
   const choices=allies.filter(v=>reach.includes(v.at)&&value(v)>=4);
   const [target]=choices.sort((a,c)=>value(c)-value(a)||a.hp-c.hp);
   if(target)return {order,to:target.at};
  }
 }
 function call(){
  if(!foes.length||!s.calls.length)return;
  const wounded=allies.filter(v=>v.max-v.hp>=8);
  const ready=id=>Object.hasOwn(cost,id);
  if(ready('summon')&&s.units.some(v=>!v.hp&&v.side==='hero'))return 'summon';
  if(b.races&&body&&ready('river')&&(!danger[h.at]||body.hp<=16))return 'river';
  if(ready('hunger')&&(wounded.length||body||foes.length>1))return 'hunger';
  if(ready('iney')&&wounded.length>=2)return 'iney';
  if(ready('kamen')&&foes.length>1&&s.intents.some(x=>x.power&&allies.some(v=>x.tiles.includes(v.at))))return 'kamen';
  if(ready('volnya')&&(foes.length>1||body))return 'volnya';
  if(ready('iney')&&(body||foes.length>1&&wounded.length))return 'iney';
  if(ready('kamen')&&body)return 'kamen';
  if(ready('deluge')&&wounded.length>=2)return 'deluge';
 }
 return {priority,risk,call,closeAttack,cover};
}
