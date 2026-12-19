import {autoOrder as choose} from '../v2/autoplay.mjs';

// Pass only for a delivery within the recipient's current activation.
// Check the actual route, including broken rooftops and occupied stairs.
function delivery(s,rules,board){
 const carrier=s.units.find(u=>u.id===s.carrier&&u.hp);
 if(!carrier||carrier.acted||s.broken.includes(board.goal)||
    s.units.some(u=>u.hp&&u.side==='enemy'&&u.at===board.goal))return;
 const byGate=p=>p===board.goal||board.cell(p).links.includes(board.goal);
 function finish(u){
  if(u.acted)return;
  if(byGate(u.at))return {id:'beacon',tile:board.goal};
  if(u.moved||s.timeline&&u.ap<2)return;
  const tile=rules.targets({...s,active:u.id},'move').find(byGate);
  if(tile)return {id:'move',tile};
 }
 if(carrier.id!==s.active){
  if(!s.timeline&&finish(carrier))return {id:'select',tile:carrier.at};
  return;
 }
 const immediate=finish(carrier);
 if(immediate)return immediate;
 for(const tile of rules.targets(s,'relay')){
  const receiver=s.units.find(u=>u.at===tile&&u.side==='hero'&&u.hp);
  if(receiver&&finish(receiver))return {id:'relay',tile};
 }
}

function seal(s,rules,board){
 const open=board.controls.filter(p=>!s.bells.includes(p));
 const targets=rules.targets(s,'frost').filter(p=>open.includes(p));
 if(!targets.length||rules.targets(s,'beacon').length)return;
 const vial=s.intents.find(i=>i.order==='vial'&&!i.interrupted)?.device;
 return {id:'frost',tile:targets.includes(vial)?vial:targets[0]};
}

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
 if(s.contracts===2&&board.id==='courier'&&s.carrier){
  const handoff=delivery(s,rules,board);
  if(handoff)return handoff;
 }
 // Leave the hourglass for a human decision, just like consumables.
 const plan={...rules,objectiveTiles:q=>rules.aiGoals(q).map(g=>g.at),
  options:(...args)=>rules.options(...args).filter(o=>!['hour','relay','steal','sunder','skin'].includes(o.id))};
 const frost=s.contracts===2&&board.id==='dye'&&(active.moved||s.bells.length===board.controls.length-1)&&seal(s,rules,board);
 let order=frost||choose(s,plan,{...board,bells:[]});
 // Don't burn a span under a target the bow can hit directly. The
 // carrier would have to stop and spend their next action on repairs.
 if(s.contracts===2&&board.id==='courier'&&s.carrier&&order?.id==='ember'&&
    board.bridges.includes(order.tile)&&rules.targets(s,'strike').includes(order.tile)){
  order={id:'strike',tile:order.tile};
 }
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
