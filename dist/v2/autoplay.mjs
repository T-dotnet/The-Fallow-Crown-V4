import {safeCounter} from '../v5/reactions.mjs';
// One decision at a time. Use the legal targets and forecasts the player can
// see, then discard the plan. A new warning, casualty or manual order can
// change the route before the same hero spends their remaining AP.
import {weather,raining,elementOf} from '../v3/weather.mjs';
const actor=(s,id)=>s.units.find(u=>u.id===id);
const living=(s,side)=>s.units.filter(u=>u.side===side&&u.hp);
const movement=id=>id==='move'||id==='jump';
const prohibited=new Set(['undo','select','end','tonic','salt','balm']);
const interrupts=new Set(['pin','bash','frost','hook']);

// A reverse search gives a cost to every possible landing, including
// detours around cliffs. A broken span is expensive, but can be repaired.
function distances(s,rules,board,goals,foes){
 const queue=[...goals],cost=new Map(goals.map(p=>[p,0]));
 const occupied=new Set(foes.map(u=>u.at));
 for(let i=0;i<queue.length;i++){
  const p=queue[i],n=cost.get(p);
  const next=n+1+(s.broken.includes(p)?4:rules.wet(s,p)?1:0)+(n&&occupied.has(p)?3:0);
  for(const q of board.cell(p).links){
   if((cost.get(q)??Infinity)<=next)continue;
   cost.set(q,next);
   queue.push(q);
  }
 }
 return p=>cost.get(p)??100;
}

function mission(s,rules,b,u,allies,foes){
 const id=b.id,knight=foes.find(f=>f.id==='knight');
 const marks=rules.objectiveTiles?.(s)??[b.goal];
 const holding=id==='gate'&&u.at===b.goal;
 const escort=id==='saltroad',cart=escort&&b.convoy[s.wagon];
 const carrier=id==='archive'&&actor(s,s.carrier)?.hp;
 const defending=id==='scales';
 const unlit=b.bells.filter(p=>!s.bells.includes(p));
 const target=foes.filter(f=>marks.includes(f.at));
 let goals,advance=true,priority=[];
 if(escort){
  goals=[b.convoy[Math.min(b.convoy.length-1,s.wagon+2)]];
  priority=foes.filter(f=>b.convoy.slice(s.wagon,s.wagon+4).includes(f.at));
 }else if(unlit.length){
  goals=unlit.flatMap(p=>b.cell(p).edges);
 }else if(knight){
  advance=false;priority=[knight];goals=[knight.at];
 }else if(defending){
  priority=foes.filter(f=>f.store);
  advance=false;
  goals=foes.map(f=>f.at);
 }else if(s.boss||id==='ford'||id==='mill'&&s.bells.length){
  advance=false;
  goals=foes.map(f=>f.at);
 }else if(carrier&&s.carrier!==u.id){
  advance=false;
  goals=foes.length?foes.map(f=>f.at):[actor(s,s.carrier).at];
 }else if(target.length===marks.length&&target.length){
  priority=target;goals=marks;advance=false;
 }else{
  goals=marks;
 }
 // Send separate runners to distant objectives. Avoid abandoning a second
 // seal because a companion already within a step is headed for the first.
 if(advance&&goals.length>1){
  const open=goals.filter(p=>!allies.some(a=>a!==u&&b.dist(a.at,p)+2<b.dist(u.at,p)));
  if(open.length)goals=open;
 }
 return {advance,priority,goals,holding,cart,carrier,defending};
}

function hazards(s,rules,b,u){
 const zones=rules.danger(s);
 return p=>{
  let loss=0;
  for(const i of zones[p]||[]){
   if((s.steam[p]||b.cell(p).kind==='shelter')&&(i.kind==='volley'||i.kind==='fire'))continue;
   if(i.kind==='incense'&&s.ice[p]||i.kind==='judgment'&&s.steam[p])continue;
   loss+=i.power;
  }
  if(u.ward)loss=Math.max(0,loss-9);
  if(s.fire[p]&&u.loadout?.trait!=='fireproof'&&u.loadout?.shield!=='reliquary')loss+=3;
  if(s.nextTide===2&&!s.ice[p]&&['water','court','bridge'].includes(b.cell(p).kind))loss+=4;
  return loss;
 };
}

// Compare the likely firing position, unspent movement and the safest way
// to advance. The resolver still decides which hits land.
function position(s,rules,b,u,allies,foes,plan,menu,risk){
 if(!menu.some(o=>o.enabled&&(movement(o.id)||o.id==='repair')))return {};
 const distance=distances(s,rules,b,plan.goals,foes);
 const canAttack=!u.acted&&(u.ap??3)>=3;
 const reach=Math.max(u.range,...menu.filter(o=>o.group==='art'&&u.focus>=o.cost&&o.uses!==0&&
   !['oath','rally','dressing'].includes(o.id)).map(o=>o.range));
 const mustEscort=plan.cart&&!allies.some(a=>a!==u&&b.dist(a.at,plan.cart)<=3);
 const intercept=plan.defending&&Math.max(0,...menu.filter(o=>interrupts.has(o.id)).map(o=>o.range+(o.id==='frost'?1:0)));
 const grade=p=>{
  const loss=risk(p);
  let score=plan.advance?-3.9*distance(p):-1.5*Math.max(0,distance(p)-(s.boss?Math.max(1,u.range-1):0));
  if(plan.advance&&plan.goals.includes(p))score+=25;
  if(plan.carrier&&u.id!==s.carrier&&p===b.home)score-=120;
  if(mustEscort&&b.dist(p,plan.cart)>3)score-=24;
  if(plan.defending){
   // A single sentry can hold both lanes from a central firing position.
   // Preserve their last AP for Guard to recharge the next interruption.
   if(intercept)for(const f of plan.priority)if(b.dist(p,f.at)<=intercept)score+=12;
   if(intercept&&u.at===p&&loss<u.hp&&plan.priority.length&&plan.priority.every(f=>f.store!==f.at&&b.dist(p,f.at)<=intercept))score+=25;
   if(plan.priority.some(f=>f.at===f.store&&b.dist(p,f.at)<=u.range))score+=17;
   if(b.goals.includes(p))score+=5;
  }
  if(s.boss&&u.range>1){
   // Leave room for a melee fighter to reach the next limb. A spaced
   // formation is less vulnerable to the giant's broad windups.
   for(const v of allies)if(u!==v)score-=Math.max(0,3-b.dist(v.at,p))*1.65;
  }
  if(loss>=u.hp)score-=40;
  score-=loss*(plan.advance?.82:1.1);
  let attack=0;
  for(const f of foes){
   const d=b.dist(p,f.at);
   const melee=d===1&&b.cell(p).links.includes(f.at);
   if(!melee&&d>Math.max(reach,u.range))continue;
   let value=canAttack?5:1;
   if(melee||d<=u.range)value+=canAttack?3:.5;
   if(b.cell(p).y>b.cell(f.at).y+.2)value+=1.8;
   if(plan.priority.includes(f))value+=3;
   if(u.range>1&&d>1)value+=1;
   if(f.hp<=u.power)value+=2;
   attack=Math.max(attack,value);
  }
  return score+attack;
 };
 let best=grade(u.at)+.5,move=null;
 for(const o of menu)if(o.enabled&&movement(o.id)){
  for(const tile of rules.targets(s,o.id)){
   const score=grade(tile);
   if(score>best){
    best=score;
    move={id:o.id,tile};
   }
  }
 }
 return {move,distance};
}

// Ignore empty patches of stone, but keep indirect Frost hits and Storm
// circuits. The same water may have dozens of equally good entry points.
function aim(s,rules,b,foes,id){
 const targets=rules.targets(s,id);
 const on=p=>foes.some(f=>f.at===p);
 if(id==='ember')return targets.filter(on);
 if(id==='frost')return targets.filter(p=>on(p)||b.cell(p).edges.some(on)||s.thresher&&p==='H5');
 if(id==='storm'&&targets.length>9)return [...new Set([...targets.filter(on),...targets.slice(0,5),...targets.slice(-2)])];
 return targets;
}

// A kill cancels a warning just as surely as an interrupt. Give priority
// to threats due before the victim can take a turn or step clear.
function prevention(s,allies,foe){
 const threat=s.intents.find(i=>i.actor===foe.id&&!i.interrupted);
 if(!threat)return 0;
 if(foe.store&&foe.at!==foe.store)return threat.tiles.includes(foe.store)?28:18+foe.move;
 let value=1;
 for(const v of allies){
  if(!threat.tiles.includes(v.at)||v.ward)continue;
  const turn=s.timeline?.indexOf(v.id);
  const canDodge=s.timeline?turn>0&&turn<s.timeline.indexOf(foe.id):!v.moved;
  const damage=v.guard?threat.power*.5:threat.power+(foe.effect==='venom'?5:0);
  value+=canDodge?1:damage>=v.hp?24:damage*.8;
 }
 return value;
}
function utility(s,u,allies,foes,plan,o,tile,outcome){
 const {events,state}=outcome;
 if(state.result==='win')return 10000;
 if(state.result==='loss')return -10000;
 let value=-.5*o.cost;
 if(o.id==='lantern')return plan.defending||s.intents.some(i=>!i.interrupted&&i.tiles.includes(u.at))?-1:1;
 if(o.id==='repair')return 2;
 if(o.id==='channel')return 4+allies.reduce((n,a)=>n+Math.min(2,a.maxFocus-a.focus),0);
 if(o.id==='oath')return s.intents.some(i=>!i.interrupted&&i.tiles.includes(tile))?8:2;
 if(o.id==='sanctuary')value+=4;
 if((o.id==='masonward'||o.id==='nightreel')&&!u.ward&&
    s.intents.some(i=>!i.interrupted&&i.tiles.includes(u.at)))value+=6;
 if(o.id==='poultice'&&u.poison)value+=4;
 for(const e of events){
  if(e.kind==='interrupt'){
   value+=prevention(s,allies,actor(s,e.actor));
  }
  if(e.actor!==u.id||e.kind==='parry')continue;
  for(const h of e.hits){
   const foe=foes.find(f=>f.id===h.id);
   if(foe){
    value+=h.damage*(foe.store===foe.at?4:plan.priority.includes(foe)?1.8:1);
    if(h.dead)value+=7+prevention(s,allies,foe);
    // A frozen actor can be several initiative places away. Its lost
    // action only appears in this forecast if its turn has arrived.
    // Score that interruption once, even when it follows the cast.
    if(h.frozen&&!foe.frozen&&!h.dead){
     value+=2;
     if(!events.some(e=>e.kind==='interrupt'&&e.actor===h.id))value+=prevention(s,allies,foe);
    }
    if(!h.soaked&&(o.id==='ember'||o.id==='pyre')&&state.fire[foe.at]&&!s.fire[foe.at])value+=2.3;
   }else{
    const patient=actor(s,h.id);
    value+=h.heal*(patient.hp<=patient.max*.45?1.1:.52)+(h.focus||0)*.6;
    if(patient.poison&&h.heal)value+=2;
    value-=h.damage+(h.dead?35:0);
   }
  }
 }
 if(o.id==='strike'&&u.focus<u.maxFocus)value+=.8;
 if(interrupts.has(o.id)&&s.intents.some(i=>i.from===tile&&i.interrupted))value-=.3;
 return value;
}

export function autoOrder(s,rules,board){
 if(!s||s.result)return null;
 const u=actor(s,s.active);
 if(!u?.hp)return null;
 const allies=living(s,'hero'),foes=living(s,'enemy').filter(f=>!s.sealed||f.id!=='heart');
 // Range estimates consider orders that could open after a move. A wet
 // bow may still fire, but moving closer cannot relight a fire spell.
 const damp=raining(weather(s,board));
 const menu=rules.options(s).filter(o=>!damp||elementOf(o.id)!=='fire');
 const possible=menu.filter(o=>o.enabled&&!prohibited.has(o.id)&&o.group!=='bag');
 const has=id=>possible.some(o=>o.id===id);
 const end={id:'end',tile:u.at},guard=has('guard')?{id:'guard',tile:u.at}:end;
 for(const id of ['beacon','ring'])if(has(id)){
  const tile=rules.targets(s,id)[0];
  if(tile)return {id,tile};
 }
 const plan=mission(s,rules,board,u,allies,foes);
 const risk=hazards(s,rules,board,u);
 if(has('guard')&&safeCounter(s,rules,u))return guard;
 if(plan.holding&&risk(u.at)>0&&!u.acted)return guard;
 const {move,distance}=position(s,rules,board,u,allies,foes,plan,menu,risk);
 if(move&&!plan.holding)return move;
 let best=guard,score=0;
 for(const o of possible){
  if(movement(o.id)||o.id==='guard')continue;
  for(const tile of aim(s,rules,board,foes,o.id)){
   const out=rules.preview(s,o.id,tile);
   if(!out.ok)continue;
   let value=utility(s,u,allies,foes,plan,o,tile,out);
   if(o.id==='repair'&&distance(tile)<distance(u.at))value+=8;
   if(value>score){
    best={id:o.id,tile};
    score=value;
   }
  }
 }
 if(!s.timeline&&best.id==='end'){
  const next=allies.find(a=>a!==u&&!a.acted);
  if(next)return {id:'select',tile:next.at};
 }
 return best;
}
