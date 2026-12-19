import {restoreCompany,unlocked} from '../varda/gear.mjs';

// The spillway school shares rank rules and proof of earned equipment with
// Varda. Neither the old purse nor its travelling company enters this book.
export function verifiedTraining(raw){
 const p=restoreCompany(raw,raw?.varda);
 const keys=['job','active','trait','weapon','shield','xp','jp','learned',
  'cleared','trophies','varda','legacyHarvest','materials','crafted'];
 return Object.fromEntries(keys.map(key=>[key,p[key]]));
}

export const trainingReward=result=>result==='win'?24:result==='loss'?8:0;

function credit(p,job,amount){
 if(!amount||!unlocked(p,job))return p;
 const gain=Math.min(Number.MAX_SAFE_INTEGER-p.xp[job],amount);
 const add=bank=>({...bank,[job]:bank[job]+gain});
 return {...p,xp:add(p.xp),jp:add(p.jp)};
}

// A previous journal had no choice of job. Credit the starting job once
// for each distinct victory. Loading an old slot rebuilds that slot's own
// starting balance, independent of any progress made since it was saved.
export function inheritTraining(current,earlier,cleared){
 if(!current)return credit(verifiedTraining(earlier),'warden',cleared.length*trainingReward('win'));
 if(!earlier)return current;
 const source=verifiedTraining(earlier);
 const union=key=>[...new Set([...current[key],...source[key]])];
 // Returning to earn a missing seal must not reset the local loadout,
 // refund spent points or replace a formation that's already deployed.
 return verifiedTraining({...current,cleared:union('cleared'),trophies:union('trophies'),
  varda:union('varda'),crafted:union('crafted')});
}

export function settleTraining(p,deployed,result){
 return credit(p,deployed.training?.job??'warden',trainingReward(result));
}
