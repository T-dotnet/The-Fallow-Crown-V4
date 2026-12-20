// A damage-only call needs something it can reach. The Phoenix can
// still bring back a fallen friend even while a boss is out of reach.
const aimed=['harvest','river','summon','veyrahour'];
export function callReason(s,id,exposed){
 if(!aimed.includes(id)||s.weatherVersion!==1||s.legacyCall===id)return '';
 if(id==='veyrahour'){
  const pending=s.intents.some(x=>x.actor!=='field'&&x.kind!=='launch'&&(x.kind!=='dive'||x.power));
  return pending?'':'No enemy orders to stop this round.';
 }
 if(exposed||id==='summon'&&s.units.some(u=>u.side==='hero'&&!u.hp))return '';
 return 'No exposed foes';
}

// Old V3 journals could spend one of these charges against an empty
// field. Reproduce its costs and initiative without weakening validation
// of the target tile, AP, Focus or ownership, or the next live order.
export function replayCast(rules,s,id,to){
 const out=rules.apply(s,id,to);
 if(out.ok||s.weatherVersion!==1||!aimed.includes(id))return out;
 // Heroic always protected its damage-only calls, even in old journals.
 if(s.heroic&&id!=='veyrahour')return out;
 const prior=rules.apply({...s,legacyCall:id},id,to);
 delete prior.state.legacyCall;
 return prior;
}
