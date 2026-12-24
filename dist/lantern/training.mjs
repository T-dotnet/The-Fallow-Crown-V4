import {restoreCompany,unlocked,jobs,rank,rankSteps} from '../varda/gear.mjs';
import {carryTraining} from '../varda/training-transfer.mjs';

// The spillway school shares rank rules and proof of earned equipment with
// Varda. Neither the old purse nor its travelling company enters this book.
export function verifiedTraining(raw){
 const p=restoreCompany(raw,raw?.varda);
 const keys=['job','active','trait','weapon','shield','xp','jp','learned',
  'cleared','trophies','varda','legacyHarvest','materials','crafted'];
 for(const key of ['branches','finalSkill','workbench'])if(Object.hasOwn(p,key))keys.push(key);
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
export function inheritTraining(current,earlier,cleared,firstFitting=false,haul={}){
 if(!current)return credit(verifiedTraining(earlier),'warden',cleared.length*trainingReward('win'));
 if(!earlier)return current;
 const source=verifiedTraining(earlier);
 const union=key=>[...new Set([...current[key],...source[key]])];
 // Returning to earn a missing seal must not reset the local loadout,
 // refund spent points or replace a formation that's already deployed.
 // Captured gear can be consumed at the forge. Mirror the remaining
 // stock from Varda so reopening an old slot never restores spent gear.
 const materials={...source.materials};
 for(const key of Object.keys(materials))materials[key]=Math.min(Number.MAX_SAFE_INTEGER,materials[key]+(haul[key]||0));
 const local={...current,cleared:union('cleared'),trophies:union('trophies'),
  varda:union('varda'),crafted:union('crafted'),materials};
 return verifiedTraining(carryTraining(local,source,firstFitting));
}

// Old battles predate training and always credit the starting job.
const deployedJob=deployed=>deployed.training?.job??'warden';
export function settleTraining(p,deployed,result){
 return credit(p,deployedJob(deployed),trainingReward(result));
}

// The player can change jobs, spend JP or finish another fight while the
// original formation is held. Compare the live balances at settlement.
export function trainingSummary(before,after,deployed){
 const id=deployedJob(deployed);
 const gain=after.xp[id]-before.xp[id];
 const from=rank(before,id),to=rank(after,id);
 const opened=gain>0&&to>from?jobs.filter(j=>!unlocked(before,j.id)&&unlocked(after,j.id)).map(j=>j.id):[];
 const remaining=rankSteps[to]==null?0:rankSteps[to]-after.xp[id];
 return {id,gain,from,to,remaining,opened};
}
