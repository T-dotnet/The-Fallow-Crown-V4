import {jobs,unlocked,equip} from './gear.mjs';

// Both profiles have already been validated by their own save adapters.
// Old saves can have fewer spendable points than their recorded purchases
// explain. Retain that difference without charging it twice.
function reserved(p,{id,skills}){
 const spent=skills.reduce((sum,s)=>sum+(p.learned.includes(s.id)?s.cost:0),0);
 return Math.max(0,p.xp[id]-p.jp[id]-spent);
}

export function carryTraining(local,source,firstFitting=false){
 const next={...local,xp:{...local.xp},jp:{...local.jp},learned:[...local.learned]};
 let advanced=false;
 // Jobs are in prerequisite order. Boss seals and district victories have
 // already been checked, and must be present in both branches.
 for(const school of jobs){
  const {id,skills}=school,earned=source.xp[id];
  if(!(earned>local.xp[id])||!unlocked(source,id)||!unlocked(next,id))continue;
  advanced=true;
  const gain=earned-local.xp[id];
  next.xp[id]=earned;
  let credit=gain-Math.max(0,reserved(source,school)-reserved(local,school));
  // Existing purchases and banked JP are untouchable. Import paid arts
  // in the player's purchase order using only the newly earned points.
  for(const key of source.learned){
   const art=skills.find(s=>s.id===key);
   if(!art||art.cost>credit||next.learned.includes(key))continue;
   next.learned.push(key);
   credit-=art.cost;
  }
  // A paid art too costly to bring across is not a cash refund.
  next.jp[id]+=Math.max(0,Math.min(credit,source.jp[id]));
 }
 // Only a film-only Lantern book can follow the original outfit. Adopt
 // a whole, legal kit or keep the one the player already has.
 if(!firstFitting||!advanced||jobs.some(j=>source.xp[j.id]<local.xp[j.id]))return next;
 let fitted=next;
 for(const key of ['job','active','trait','weapon','shield']){
  fitted=equip(fitted,key,source[key]);
  if(fitted[key]!==source[key])return next;
 }
 return fitted;
}
