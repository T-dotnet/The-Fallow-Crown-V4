import {reactionPreview} from './reactions.mjs';

const unit=(s,id)=>s.units.find(u=>u.id===id);

// In free order End discards the AP of every ready hero. A fighter that
// already guarded can still be hit but must not be counted as passing.
export function planRound(rules,s){
 if(s.result||s.turnOrder!=='party')return;
 const play=rules.project||rules.apply;
 const {ok,state}=play(s,'end');
 if(!ok)return;
 const party=s.units.filter(u=>u.side==='hero'&&u.hp&&!u.safe);
 const heroes=party.map(u=>{
  const hp=unit(state,u.id).hp;
  return {name:u.name,from:u.hp,max:u.max,hp,loss:u.hp-hp};
 });
 const ready=party.filter(u=>u.ap&&s.timeline.includes(u.id));
 return {heroes,ready:ready.length,ap:ready.reduce((sum,u)=>sum+u.ap,0),
  next:!state.result&&unit(state,state.active)?.name,result:state.result,
  lethal:state.result==='loss'||heroes.some(u=>!u.hp)};
}

// Use exactly the orders available at the table. On the initiative timeline
// End hands off to one hero. In party order it can advance the whole round.
// Stop at the first new round even when the same hero is first again.
function finishRound(rules,start,first){
 let state=start;
 const events=[];
 const play=rules.project||rules.apply;
 for(let i=0;i<start.units.length&&!state.result&&state.round===start.round;i++){
  const order=i?'end':first;
  // The initiative resolver can finish the remaining turns on one copy.
  const out=order==='end'&&state.timeline&&rules.turns?rules.preview(state,'round'):play(state,order);
  if(!out.ok)return;
  events.push(...out.events);
  state=out.state;
 }
 if(state.result||state.round!==start.round)return {state,events};
}

function report(before,{state,events}){
 const actor=unit(before,before.active);
 const hp=unit(state,actor.id).hp;
 const others=[];
 for(const ally of before.units){
  if(ally===actor||!ally.hp||ally.side==='enemy')continue;
  const next=unit(state,ally.id);
  if(next&&!next.safe&&next.hp<ally.hp)others.push({name:ally.name,hp:next.hp,loss:ally.hp-next.hp});
 }
 return {hp,loss:actor.hp-hp,others,result:state.result,
  reaction:reactionPreview(events,actor.id),
  lethal:!hp||state.result==='loss'||others.some(u=>!u.hp)};
}

// A repeatable comparison for a selected destination and for the square
// the hero actually occupies after committing the move.
export function holdPosition(rules,s,orders,compare=true,before=s){
 if(s.result)return;
 const pass=finishRound(rules,s,'end');
 if(!pass)return;
 const guard=compare&&orders.some(o=>o.id==='guard'&&o.enabled)&&finishRound(rules,s,'guard');
 return {pass:report(before,pass),guard:guard?report(before,guard):null};
}

// A movement preview is never a journal entry. A spent last AP already
// includes the enemy reply, so do not pass another hero's turn in that case.
export function planMove(rules,s,order,to,compare=true){
 if(!to||s.result||order!=='move'&&order!=='jump')return;
 const play=rules.project||rules.apply;
 const out=play(s,order,to);
 if(!out.ok)return;
 const next=out.state,actor=unit(s,s.active),moved=unit(next,s.active);
 const handoff=!!next.result||next.round!==s.round||!!s.timeline&&next.active!==s.active;
 const ready=!handoff&&next.active===s.active&&moved.hp>0;
 const choices=ready?(rules.option?['use','strike','guard'].map(id=>rules.option(next,id)):rules.options(next)):[];
 const orders=choices.filter(o=>o?.enabled);
 const hold=handoff?{pass:report(s,out),guard:null}:holdPosition(rules,next,orders,compare,s);
 if(!hold)return;
 const context=orders.find(o=>o.id==='use'||o.group==='context'&&o.id!=='undo');
 const attack=orders.find(o=>o.id==='strike');
 const strike=attack?(attack.tiles||rules.targets(next,'strike')):[];
 return {
  to,order,from:actor.hp,max:actor.max,actor:actor.name,handoff,
  next:handoff&&!next.result?unit(next,next.active)?.name:'',
  ap:s.timeline?(ready?moved.ap:0):null,
  focus:ready?moved.focus-actor.focus:0,
  dodge:ready&&moved.reaction==='step',action:context?.label,technique:attack?.label,
  strike:strike.map(at=>next.units.find(u=>u.hp&&u.side==='enemy'&&u.at===at)?.name||at),
  ...hold
 };
}
