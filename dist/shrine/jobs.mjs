import {schools} from './callings.mjs';
import {freshPurse,restorePurse,profileField} from './provisions.mjs';
import {winterDrops} from './winter-gear.mjs';
export {protection as aegis} from './winter-gear.mjs';
// The first skill is native to each job. Training that signature unlocks
// it as a secondary art, while traits must always be learned and equipped.
const active=(id,name,cost,uses,description)=>({id,name,cost,uses,description,type:'active'});
const trait=(id,name,cost,description)=>({id,name,cost,description,type:'trait'});

export const jobs=[
 {
  id:'warden',name:'Crown Warden',description:'Hold the crossing. Turn a parried blow against its owner.',
  perk:'Take 1 less damage from weapons.',
  skills:[
   active('rally','Rally',12,2,'Recover 8 HP and cure venom.'),
   trait('riposte','Gilded Riposte',12,'A successful parry deals 4 damage to the attacker.'),
   trait('fireproof','Ashen Mantle',28,'Stand in fire without taking damage.')
  ]
 },{
  id:'cantor',name:'Vesper Cantor',description:'Cast from the terraces. Catch clustered foes in a sunburst.',
  perk:'Lightning, Frost and Ember reach 1 tile farther.',
  skills:[
   active('sunburst','Sunburst',24,2,'Hit a foe within 4 tiles for 6 damage and adjacent foes for 4.'),
   trait('reservoir','Deep Chorus',32,'Start with 1 extra charge each of Lightning, Frost and Ember.'),
   trait('longlight','Vigil',12,'Lantern light lasts 2 extra turns.')
  ]
 },{
  id:'duelist',name:'Ash Duelist',description:'Close a gap in one thrust. Leap past a blocked stair.',
  perk:'Move up to 4 tiles per turn.',
  skills:[
   active('lunge','Lunge',24,2,'Rush through an open tile to strike a foe 2 tiles away for 10 damage.'),
   trait('vault','Vault',16,'Leap from low ground as well as heights and water.'),
   trait('vengeance','Reprisal',32,'Deal 10 damage on a counter instead of 7.')
  ]
 },{
  id:'storm',name:'Tempest Oracle',description:'Call down a storm. Freeze a path through the flood.',
  perk:'Lightning deals 10 damage on dry land and 12 in water.',
  skills:[
   active('tempest','Tempest',40,1,'Strike every foe for 6 damage, or 10 in water.'),
   trait('grounded','Grounding',20,'Your own Lightning can cross your tile without harming you.'),
   trait('deepfreeze','Deep Freeze',24,'Frost spreads 3 tiles through connected water instead of 2.')
  ]
 },{
  id:'saint',name:'Icon Saint',description:'Call on the queen’s protection. Recover while the enemy advances.',
  perk:'Recover 2 HP at the start of each new turn.',
  skills:[
   active('sanctuary','Sanctuary',44,1,'Recover 12 HP and block the next attack.'),
   trait('purity','Purity',20,'Venom cannot poison you.'),
   trait('mercy','Last Rites',32,'Recover 4 HP for each foe you defeat.')
  ]
 },{
  id:'founder',name:'Bellfounder',description:'Recast the bronze of the broken seals. Call Vesna to the field.',
  perk:'Shield bash deals 3 extra damage to its target.',
  skills:[
   active('vesna','Vesna’s Reprieve',48,1,'Deal 5 to each foe or 4 to each exposed boss part. Ward Mara. Heal each living hero for 5 HP, or 7 as Bellfounder or with Vesna equipped.'),
   trait('aftertone','Aftertone',24,'While a ward protects you, Strike and Lightning deal 2 extra damage.'),
   trait('watchlight','Watchlight',32,'While your lantern is lit, take 2 less damage from attacks.')
  ]
 }
];
jobs.push(...schools);
const gates={
 warden:[],cantor:[['warden',2]],duelist:[['warden',3]],
 storm:[['cantor',3]],saint:[['duelist',3],['cantor',2]],founder:[],
 ...Object.fromEntries(schools.map(j=>[j.id,j.need]))
};
export const rankSteps=Object.freeze([0,24,48,80,120]);
export const job=id=>jobs.find(j=>j.id===id);
export const skillJob=id=>jobs.find(j=>j.skills.some(s=>s.id===id));
export const skill=id=>skillJob(id)?.skills.find(s=>s.id===id);
export const signature=id=>job(id)?.skills.find(s=>s.type==='active');
for(const j of jobs){
 j.need=gates[j.id];
 j.requirement=j.id==='founder'?'Defeat the Drowned Bell':
  (j.secret?(j.secret.trophy==='bell'?'Defeat the Drowned Bell':'Defeat the Gilded Thresher')+' + ':'')+
  gates[j.id].map(([id,r])=>job(id).name+' rank '+r).join(' + ')||'Starting job';
}
export const equipment=[
 ['sword','Dawnblade','weapon',0,'The Warden’s ceremonial sword.'],
 ['sabre','Ash sabre','weapon',16,'Strike deals 2 extra damage.'],
 ['sceptre','Gilt sceptre','weapon',40,'Spells deal 2 extra damage.'],
 ['sun','Sun disk','shield',0,'The bronze disk of the royal guard.'],
 ['kite','Procession shield','shield',28,'Take 2 less damage from melee attacks.'],
 ['mirror','Moon mirror','shield',52,'Take 2 less damage from ranged attacks.']
].map(([id,name,slot,threshold,description])=>({id,name,slot,threshold,description,
 requirement:threshold?'Earn '+threshold+' JP across all jobs':'Starting gear'}));
// These two pieces are forged from the queen's broken seals. They can be
// inspected in the wardrobe, but no amount of JP or silver buys them.
export const relics=[
 {id:'vesper',name:'Vesperbrand',slot:'weapon',description:'Strike deals 2 extra damage and restores 2 HP.'},
 {id:'reliquary',name:'Heart Reliquary',slot:'shield',description:'Immune to burning. Below half health, take 3 less damage from attacks.'}
].map(r=>({...r,drop:'bell',requirement:'Defeat the Drowned Bell'}));
export const allGear=[...equipment,...relics,...winterDrops];
export const item=id=>allGear.find(i=>i.id===id);
export function mend(p,e){
 if(p.loadout?.weapon!=='vesper'||e.kind!=='strike'||!e.damage.length)return '';
 const gain=Math.min(2,p.max-p.hp);
 if(!gain)return '';
 p.hp+=gain;e.heal=(e.heal||0)+gain;
 return ' · Vesperbrand +'+gain+' HP';
}
const defaults={job:'warden',active:'',trait:'',weapon:'sword',shield:'sun'};
const counters=()=>Object.fromEntries(jobs.map(j=>[j.id,0]));
const points=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const plus=(n,amount)=>Math.min(Number.MAX_SAFE_INTEGER,n+amount);

export function createProfile(){
 return {...defaults,...freshPurse(),learned:[],trophies:[],xp:counters(),jp:counters()};
}

// Partial legacy saves can have balances without the preceding ranks.
// Retain those balances, but only count them once that job opens.
export const totalJP=p=>jobs.reduce((sum,j)=>unlocked(p,j.id)?plus(sum,points(p.xp[j.id])):sum,0);
const hasClear=(p,id)=>Array.isArray(p.cleared)&&p.cleared.includes(id)||
 (id==='bell'||id==='thresh')&&Array.isArray(p.trophies)&&p.trophies.includes(id);

// The seals are permanent first-clear rewards. Derive them from the same
// records as the weapons so old saves work without another boss kill. The
// Thresher is an order, never a skill that can be bought with job points.
export const seals=Object.freeze([
 Object.freeze({...skill('vesna'),drop:'bell'}),
 Object.freeze({id:'harvest',drop:'thresh',name:'Gilded Thresher',uses:1,
  description:'Deal 7 damage to every foe or 5 to each exposed boss part.'})
]);
export const bossCalls=(p={})=>seals.filter(a=>hasClear(p??{},a.drop)).map(a=>a.id);
export const battleArt=id=>id==='harvest'?seals[1]:skill(id);
export const artIds=Object.freeze([...jobs.map(j=>signature(j.id).id),'harvest']);
export const knowsArt=(kit,id)=>!!kit&&(signature(kit.job)?.id===id||kit.active===id||!!kit.calls?.includes(id));
export const vesnaHeal=kit=>kit?.job==='founder'||kit?.active==='vesna'?7:5;
export function available(p,id){
 const k=item(id);
 return !!k&&(k.drop?hasClear(p,k.drop):totalJP(p)>=k.threshold);
}
export function rank(p,id=p.job){
 if(!job(id))return 0;
 const total=points(p.xp[id]);
 return rankSteps.filter(mark=>total>=mark).length;
}
export function rankProgress(p,id=p.job){
 const r=rank(p,id);
 return {rank:r,xp:points(p.xp[id]),floor:rankSteps[r-1]??0,next:rankSteps[r]??null};
}
export function unlocked(p,id){
 if(id==='founder')return hasClear(p,'bell');
 const secret=job(id)?.secret;
 if(secret&&!hasClear(p,secret.trophy))return false;
 return !!job(id)&&gates[id].every(([branch,needed])=>unlocked(p,branch)&&rank(p,branch)>=needed);
}
export function mastered(p,id=p.job){
 return unlocked(p,id)&&rank(p,id)===rankSteps.length&&job(id).skills.every(s=>p.learned.includes(s.id));
}
export function canTrain(p,id){
 const owner=skillJob(id);
 return !!owner&&unlocked(p,owner.id)&&!p.learned.includes(id)&&p.jp[owner.id]>=skill(id).cost;
}
export function train(p,id){
 if(!canTrain(p,id))return p;
 const owner=skillJob(id).id;
 return {...p,learned:[...p.learned,id],jp:{...p.jp,[owner]:p.jp[owner]-skill(id).cost}};
}
export function equip(p,slot,id){
 if(!Object.hasOwn(defaults,slot))return p;
 if(id==='')id=defaults[slot];
 if(p[slot]===id)return p;
 if(slot==='job'){
  if(!unlocked(p,id))return p;
 }else if(slot==='active'||slot==='trait'){
  if(id!==''&&(skill(id)?.type!==slot||!p.learned.includes(id)))return p;
 }else if(item(id)?.slot!==slot||!available(p,id))return p;
 return {...p,[slot]:id};
}
export function activeSkills(p){
 const native=signature(p.job),second=skill(p.active);
 if(second?.type==='active'&&second!==native&&p.learned.includes(p.active))return [native,second];
 return [native];
}

// Rebuild only the recognized fields. Older saves may contain only a balance
// and learned arts, or only lifetime earnings. Neither migration spends JP
// again, and an explicitly saved lifetime total remains a lower bound.
export function restoreProfile(raw){
 if(typeof raw==='string'){try{raw=JSON.parse(raw)}catch{return createProfile()}}
 const saved=profileField(raw,'profile')??raw;
 let p=createProfile();
 if(!saved||typeof saved!=='object'||Array.isArray(saved))return p;
 const field=key=>profileField(saved,key);
 const counter=(key,id)=>profileField(field(key),id);
 const arts=field('learned'),trophies=field('trophies');
 // Rebuild chapter records before testing whether a learned Bellfounder
 // art is legit. The old standalone encounters recorded only a trophy.
 Object.assign(p,restorePurse(saved));
 if(Array.isArray(trophies))p.trophies=[...new Set(trophies.filter(id=>id==='bell'||id==='thresh'))];
 const learned=Array.isArray(arts)?[...new Set(arts.filter(id=>skill(id)))]:[];
 const accepted=new Set();
 // Jobs are listed in prerequisite order. A malformed record cannot turn
 // unknown or locked arts into credit toward another job or item.
 for(const {id} of jobs){
  const oldRank=points(counter('ranks',id)??counter('rank',id));
  const floor=rankSteps[Math.min(oldRank,rankSteps.length)-1]??0;
  const bank=counter('jp',id),total=counter('xp',id);
  const hasTotal=Number.isSafeInteger(total)&&total>=0;
  const confirmed=Math.max(points(total),points(bank),floor);
  let spent=0;
  if(unlocked(p,id))for(const art of learned){
   if(skillJob(art).id!==id)continue;
   const cost=skill(art).cost;
   if(hasTotal&&spent+cost>confirmed)continue;
   accepted.add(art);
   spent+=cost;
  }
  const earned=hasTotal?confirmed:Math.max(floor,plus(points(bank),spent));
  p.xp[id]=earned;
  p.jp[id]=Number.isSafeInteger(bank)&&bank>=0?Math.min(bank,earned-spent):earned-spent;
 }
 p.learned=learned.filter(id=>accepted.has(id));
 for(const slot of Object.keys(defaults))p=equip(p,slot,field(slot));
 return p;
}

const actions=new Set(['strike','bash','lightning','ember','frost','lantern','guard','beacon',
 ...artIds]);
const reactions=new Set(['parry','dodge','counter']);
export function rewardAmount(e){
 if(!e||e.preview||e.cancelled||e.canceled||e.undone||e.committed===false)return 0;
 if(e.kind==='win')return 16;
 if(e.kind==='loss')return 4;
 if(e.actor!=='mara')return 0;
 const base=e.kind==='move'||e.kind==='jump'?4:actions.has(e.kind)?8:reactions.has(e.kind)?4:0;
 if(!base)return 0;
 const fallen=Array.isArray(e.defeated)?new Set(e.defeated.filter(id=>['extra','mire','thorn','hammer','censer','halo','heart'].includes(id))).size:0;
 return base+4*fallen;
}
// Commit only confirmed event frames. Keeping a reference to the pre-order
// profile alongside the tactical state restores both in a single undo.
export function reward(p,event){
 const amount=rewardAmount(event);
 if(!amount||!unlocked(p,p.job))return p;
 // Credit exactly the same gain to both counters, even at their upper limit.
 const gain=Math.min(amount,Number.MAX_SAFE_INTEGER-p.xp[p.job]);
 const add=counts=>({...counts,[p.job]:plus(counts[p.job],gain)});
 const trophy=event.thresher===true?'thresh':'bell';
 const first=event.kind==='win'&&event.boss===true&&!p.trophies.includes(trophy);
 return {...p,trophies:first?[...p.trophies,trophy]:p.trophies,jp:add(p.jp),xp:add(p.xp)};
}
