import {autoOrder as choose} from '../v2/autoplay.mjs';

// Use the same danger and reach forecasts as the rest of the campaign.
// Here the brass markers can be winches, witnesses or a place to escort
// a patient. They are not the two bells of the Sunken Choir.
export function autoOrder(s,rules,board){
 if(!s||s.result)return null;
 const active=s.units.find(u=>u.id===s.active);
 if(!active?.hp)return null;
 const goals=rules.aiGoals(s);
 if(goals.some(g=>g.role==='hold'&&g.at===active.at)&&!active.acted&&rules.options(s).some(o=>o.enabled&&o.id==='guard'))return {id:'guard'};
 if(!s.timeline&&s.units.every(u=>u.side!=='hero'||!u.hp||u.moved&&u.acted))return {id:'end'};
 // Leave the hourglass for a human decision, just like consumables.
 const plan={...rules,objectiveTiles:q=>rules.aiGoals(q).map(g=>g.at),
  options:(...args)=>rules.options(...args).filter(o=>!['hour','relay','steal','sunder','skin'].includes(o.id))};
 const order=choose(s,plan,{...board,bells:[]});
 if(!order||['move','jump','beacon','end','guard','select','repair'].includes(order.id))return order;
 if(!rules.options(s).some(o=>o.id==='guard'&&o.enabled))return order;
 // The last initiative position can be hit by both the archers and the
 // fumes before another hero can help. Check the actual end of the round.
 const forecast=q=>{
  const next=rules.preview(s,q.id,q.tile);
  if(!next.ok)return;
  const a=next.state;
  const settled=a.result||a.round!==s.round?a:rules.preview(a,'round').state;
  const hero=settled.units.find(u=>u.id===s.active);
  const survivors=settled.units.filter(u=>u.side==='hero'&&u.hp).length;
  return {survivors,hp:hero.hp,poison:hero.poison,win:settled.result==='win'};
 };
 const after=forecast(order);
 if(after&&!after.win&&(after.hp<active.max*.32||after.poison&&after.hp<active.max*.55)){
  const guard={id:'guard',tile:active.at},safe=forecast(guard);
  if(safe&&safe.survivors>=after.survivors&&safe.hp>after.hp)return guard;
 }
 return order;
}
