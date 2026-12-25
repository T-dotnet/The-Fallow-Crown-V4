import {guardTip,stepTip} from '../../v5/reactions.mjs';
// An activation belongs to one fighter. AP buy orders within it; Focus
// powers arts across rounds. Enemy warnings stay on their original tiles
// until that enemy's place in the line. There is no hidden retargeting.
import {weatherReport,weatherStop} from './arts.mjs';
const unit=(s,id)=>s.units.find(u=>u.id===id);
const party=s=>s.units.filter(u=>u.hp&&u.side==='hero');
const free=new Set(['undo','select','end','tonic','salt','balm','hour']);
const quick=new Set(['move','jump','lantern','repair','beacon','channel','relay']);
function price(s,id,u){
 if(free.has(id))return 0;
 if(id==='guard')return u.ap;
 if(s.loot&&id==='skin')return 1;
 return quick.has(id)?1:2;
}
const reject=(state,reason)=>({ok:false,state,summary:reason,reason,events:[]});
const accept=(state,events,summary)=>({ok:true,state,summary,reason:'',events});
const maxAP=3;
function forecastLine(s,after){
 return party(s).flatMap(u=>{
  const hp=unit(after,u.id).hp;
  if(!hp)return [u.name+' falls'];
  return hp===u.hp?[]:[u.name+' '+(hp>u.hp?'+':'−')+Math.abs(u.hp-hp)+' HP'];
 }).join(' · ')||'Party safe';
}

export function initiative(rules){
 const {turns}=rules;
 function begin(s){
  const allies=party(s);
  for(const u of allies){
   u.ap=u.maxAP=maxAP;
   u.usedLight=false;
  }
  // With more than one living limb, the giants can threaten each ally
  // from a different part. Each part can wind up only once per round.
  if(s.boss&&s.intents.length&&allies.length>1){
   const lead=s.intent,plans=s.intents.slice();
   for(const u of allies.slice(1)){
    turns.plan(s,plans.at(-1).actor,u.id);
    const attack=s.intents[0];
    if(!attack||plans.some(i=>i.actor===attack.actor))break;
    plans.push(attack);
   }
   if(plans.length>1)for(const attack of plans){
    attack.power=Math.max(1,Math.round(attack.power*(plans.length===2?.8:.68)));
    unit(s,attack.actor).power=attack.power;
   }
   s.intents=plans;s.intent=lead;
  }
  s.timeline=[];
  for(let i=0;i<Math.max(allies.length,s.intents.length);i++){
   if(allies[i])s.timeline.push(allies[i].id);
   if(s.intents[i])s.timeline.push(s.intents[i].actor);
  }
  s.active=s.timeline[0];
  return s;
 }
 // Missing profiles belong to the original free-order battles. Their
 // journals must still replay exactly, including the double-click shortcut.
 function start(profile){
  const s=rules.start(profile);
  return profile?begin(s):s;
 }
 function prune(s){
  if(s.result){s.timeline=[];return}
  s.timeline=s.timeline.filter(id=>{
   const u=unit(s,id);
   return u.hp&&(u.side==='hero'||s.intents.some(i=>i.actor===id&&(!i.interrupted||weatherStop(i))));
  });
 }
 function finishTurn(s,events){
  const u=unit(s,s.active);
  u.ap=0;u.moved=u.acted=true;
  s.undo=null;
  s.timeline.shift();
  prune(s);
  while(s.timeline.length){
   const id=s.timeline[0],actor=unit(s,id);
   if(actor.side==='hero'){s.active=id;return}
   const attack=s.intents.find(i=>i.actor===id);
   turns.resolve(s,events,attack);
   s.intents=s.intents.filter(i=>i.actor!==id);
   s.timeline.shift();
   if(turns.finish(s,events)){s.timeline=[];return}
   prune(s);
  }
  turns.advance(s,events,true);
  if(!s.result)begin(s);
 }
 const why=(s,u,id)=>id==='lantern'&&u.usedLight?'Already lit this turn.':
  price(s,id,u)>u.ap?'Needs '+price(s,id,u)+' AP.':'';
 function options(s,who=s.active){
  const list=rules.options(s,who);
  if(!s.timeline)return list;
  const u=unit(s,who);
  return list.map(o=>{
   const reason=why(s,u,o.id)||o.reason;
   const description=s.reactions&&o.id==='guard'?guardTip:s.reactions&&o.id==='move'?stepTip:
    o.id==='end'?'Pass remaining AP and let the next unit act.':o.description;
   return {...o,ap:price(s,o.id,u),description,reason,enabled:o.enabled&&!reason};
  });
 }
 function targets(s,id){
  if(!s.timeline)return rules.targets(s,id);
  const u=unit(s,s.active);
  if(s.result||why(s,u,id))return [];
  if(id==='select')return [u.at];
  return rules.targets(s,id);
 }
 function pass(state,round){
  const events=[],s=structuredClone({...state,undo:null});
  do{finishTurn(s,events)}while(round&&!s.result&&s.round===state.round);
  return accept(s,events,[forecastLine(state,s),...weatherReport(events)].join(' · '));
 }
 function apply(state,id,to){
  if(!state.timeline||state.result)return rules.apply(state,id,to);
  const actor=unit(state,state.active);
  if(id==='select'){
   if(to===actor.id||to===actor.at)return accept(state,[],actor.name);
   return reject(state,'It’s '+actor.name+'’s turn.');
  }
  if(id==='undo'&&state.undo)return accept(structuredClone(state.undo),[],'Move undone');
  if(id==='end')return pass(state,false);
  const reason=why(state,actor,id);
  if(reason)return reject(state,reason);
  const out=rules.apply(state,id,to);
  if(!out.ok)return out;
  const s=out.state,u=unit(s,state.active);
  u.ap-=price(state,id,actor);
  if(id==='lantern')u.usedLight=true;
  if(s.result){s.timeline=[];return out}
  // The underlying resolver also serves the legacy one-action format.
  // Here a quick order can leave enough AP for a second, distinct order.
  s.active=actor.id;
  if(!u.ap||!u.hp){
   finishTurn(s,out.events);
   out.summary=[out.summary,...weatherReport(out.events)].join(' · ');
  }
  else{u.acted=false;prune(s)}
  return out;
 }
 function preview(s,id,to){
  return s.timeline&&!s.result&&id==='round'?pass(s,true):apply(s,id,to);
 }
 function hint(s){
  if(!s.timeline||s.result)return rules.hint(s);
  const who=unit(s,s.active);
  if(who.ap===1){
   if(targets(s,'beacon').length)return rules.objective(s);
   if(!who.moved)return '1 AP left · Move to safety or Guard.';
   return '1 AP left · Guard or end '+who.name+'’s turn.';
  }
  const text=rules.hint(s);
  return text.includes('switch to Ivo')?'Guard or use an Art before the next attack.':text;
 }
 return {...rules,start,options,targets,preview,apply,hint};
}
