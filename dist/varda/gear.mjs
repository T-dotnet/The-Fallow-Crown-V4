// Varda's campaign adds to the existing catalogue. Keep its rules independent
// of both save adapters, so the fitting room and a replay see the same kit.
import {restorePaths,ledger} from '../v4/company/traits.mjs';
import {normalize} from '../lantern/gems-core.mjs';
import * as old from '../shrine/jobs.mjs';
import {candidates as visitors,trade,tradeNote,profileField} from '../shrine/provisions.mjs';
import {companionInfo} from '../v2/acts/kit.mjs';
import {chapters} from './story.mjs';
export {headshot} from './town-faces.mjs';

export const marks={
 torch:'lantern',marshal:'hook'
};
const art=(id,label,uses,description)=>({id,label,cost:3,range:0,group:'art',uses,description});
export const calls=[
 art('vesna',old.skill('vesna').name,1,old.skill('vesna').description),
 art('harvest','Gilded Thresher',1,'Strike every foe for 7 damage. Veyra takes 5.'),
 art('deluge','Rain Crown',1,'Heal each living ally for 8 HP, cure venom and ward Mara against the next attack.'),
 art('veyrahour','Veyra’s Hour',1,'Stop all remaining enemy orders this round, even the captain’s. The tide and hazards continue.')
];
export const writ=art('writ','Royal Writ',2,'Heal each living ally, including Mara, for 6 HP.');
export const regent={
 id:'regent',name:'Hour Regent',requirement:'Clear The Covered Wells',
 description:'Wear the circlet of earth. Send aid to every ward.',
 perk:'Begin battle with 2 more HP and raise maximum HP by 2.',
 skills:[
  {id:'writ',name:writ.label,type:'active',cost:32,uses:writ.uses,description:writ.description},
  {id:'valor',name:'Royal Standard',type:'trait',cost:20,description:'Strike deals 1 extra damage.'},
  {id:'raiment',name:'Coronation Robe',type:'trait',cost:28,description:'Begin battle with 3 more HP and raise maximum HP by 3.'}
 ]
};
// One catalogue supplies both the workshop and the equipment list. A stolen
// weapon or shield stays in the stash while worn, until the smith uses it.
export const labels={hide:'Beast hide',horn:'Ram horn',blade:'Watch sword',shield:'Guard shield'};
export const recipes=[
 {id:'fenhide',slot:'shield',name:'Houndskin Mantle',needs:{hide:1},cost:12,
  description:'Begin battle with 4 extra HP. Poison cannot harm you.'},
 {id:'ringguard',slot:'shield',name:'Gilded Buckler',needs:{hide:1,shield:1},cost:20,
  description:'Begin battle warded. Take 3 less damage from ranged attacks.'},
 {id:'hornblade',slot:'weapon',name:'Rainfang',needs:{horn:1,blade:1},cost:24,
  description:'Strike reaches 1 tile farther and deals 3 extra damage.'}
];
export const workshopGear=[
 ...recipes.map(r=>({...r,drop:'workshop',requirement:'Craft at The Gilt Hide'})),
 {id:'watchblade',slot:'weapon',name:labels.blade,material:'blade',drop:'spoils',
  requirement:'Steal a Watch sword and win the battle',description:'Strike deals 2 extra damage.'},
 {id:'watchshield',slot:'shield',name:labels.shield,material:'shield',drop:'spoils',
  requirement:'Steal a Guard shield and win the battle',description:'Take 1 less damage from direct attacks.'}
];
export const capitalGear=[
 {id:'edict',name:'Writ of Bronze',slot:'weapon',drop:'courier',requirement:'Complete The Last Delivery',
  description:'Strike deals 3 extra damage.'},
 {id:'rainshield',name:'Rain Glass',slot:'shield',drop:'salvage',requirement:'Complete The Salvage Bell',
  description:'Take 2 less damage from attacks.'},
 {id:'keylance',name:'Veyra’s Lance',slot:'weapon',drop:'lastkey',requirement:'Defeat Veyra in The Last Key',
  description:'Strike reaches 2 tiles and deals 2 extra damage.'},
 ...workshopGear
];
export const allGear=[...old.allGear,...capitalGear];
export const jobs=[...old.jobs.filter(j=>!j.secret),regent,...old.jobs.filter(j=>j.secret)];
export const job=id=>id==='regent'?regent:old.job(id);
export const skillJob=id=>regent.skills.some(s=>s.id===id)?regent:old.skillJob(id);
export const skill=id=>skillJob(id)?.skills.find(s=>s.id===id);
export const item=id=>allGear.find(g=>g.id===id);
export const {rankSteps}=old;
export const rank=(p,id=p.job)=>id==='regent'?rankSteps.filter(x=>(p.xp[id]||0)>=x).length:old.rank(p,id);
const locals=[
 {id:'torch',name:'Lida Wick',title:'Hospital lamplighter',cost:46,hp:22,move:5,range:4,power:4,
  bio:'At dusk Lida trims the lamps above the hospital beds. Tonight she has hung them in the windows, one for each patient who needs a boat.',
  oath:'If a light goes out, take the next boat there.',
  description:'Ignite a tile with Ember or mend a wound with Field Dressing.',
  arts:[companionInfo('archer').arts[1],companionInfo('healer').arts[0]]},
 {id:'marshal',name:'Marko Quay',title:'Bridge watch',cost:48,hp:31,move:4,range:1,power:7,
  bio:'Marko has spent thirty years collecting bridge pennies. Last night he filed a notch in every coin, so a child could buy the return crossing by touch.',
  oath:'There’s a boat tied to the west pier. Let the little ones board first.',
  description:'Interrupt a nearby attack with Bash or catch a foe at range with Ice Hook.',
  arts:[companionInfo('guard').arts[1],companionInfo('scout').arts[0]]}
];
export const candidates=[...locals,...visitors];
export function newcomer(id){
 const r=locals.find(c=>c.id===id);
 if(r)return {...r,name:r.name.split(' ')[0],arts:r.arts.map(a=>({...a}))};
}

// Before the seals, Eighteen Answers granted the Thresher. Keep that
// reward in old saves, including replays of a battle in progress. New
// companies set the flag on creation, before any district has been won.
export function summons(p){
 const ids=old.bossCalls(p);
 if(p?.legacyHarvest===true&&p.varda?.includes('witness')&&!ids.includes('harvest'))ids.push('harvest');
 if(p?.varda?.includes('glass'))ids.push('deluge');
 if(p?.varda?.includes('lastkey'))ids.push('veyrahour');
 return ids;
}

const victories=chapters.map(c=>c.id);
const unique=(values,ok)=>Array.isArray(values)?[...new Set(values.filter(ok))]:[];
const points=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const plus=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
const materials=source=>Object.fromEntries(Object.keys(labels).map(k=>[k,points(profileField(source,k))]));
const extended=id=>locals.some(c=>c.id===id);
const member=id=>candidates.find(c=>c.id===id);
export const unlocked=(p,id)=>id==='regent'?p.varda.includes('cistern'):old.unlocked(p,id);
export const totalJP=p=>plus(old.totalJP(p),unlocked(p,'regent')?p.xp.regent:0);
export function available(p,id){
 const i=item(id);
 if(!i)return false;
 if(i.material)return points(profileField(p.materials,i.material))>0;
 if(i.drop==='workshop')return Array.isArray(p.crafted)&&p.crafted.includes(id);
 if(i.drop)return capitalGear.includes(i)?p.varda.includes(i.drop):old.available(p,id);
 return totalJP(p)>=i.threshold;
}
export function train(p,id){
 const s=skill(id),j=skillJob(id);
 if(!s||!unlocked(p,j.id)||p.learned.includes(id)||p.jp[j.id]<s.cost)return p;
 if(j!==regent)return old.train(p,id);
 return {...p,learned:[...p.learned,id],jp:{...p.jp,regent:p.jp.regent-s.cost}};
}
export function equip(p,slot,id){
 if(p[slot]===id)return p;
 if(slot==='job'){
  if(!unlocked(p,id))return p;
 }else if(slot==='active'||slot==='trait'){
  if(id!==''&&(!p.learned.includes(id)||skill(id)?.type!==slot))return p;
 }else if(!['weapon','shield'].includes(slot)||item(id)?.slot!==slot||!available(p,id))return p;
 return {...p,[slot]:id};
}

// Start with the checked purse, job prerequisites and trophies from Acts I–II.
// Only the save adapter's victory list authorizes a capital drop or rank.
// Restore the full party in original slot order after the old parser has
// discarded IDs it doesn't know. Loading a profile never spends JP again.
export function restoreCompany(raw,wins=[]){
 const source=profileField(raw,'profile')??raw;
 const p=old.restoreProfile(source),field=k=>profileField(source,k);
 p.varda=unique(wins,id=>victories.includes(id));
 const kept=field('legacyHarvest'),previous=field('varda');
 p.legacyHarvest=p.varda.includes('witness')&&Array.isArray(previous)&&previous.includes('witness')&&
  (kept===undefined||kept===true);
 if(field('workbench'))p.workbench=ledger(field('workbench'));
 if(field('gems'))p.gems=normalize(field('gems'));
 p.materials=materials(field('materials'));
 p.crafted=unique(field('crafted'),id=>recipes.some(r=>r.id===id));
 p.roster=unique(field('roster'),member);
 p.party=unique(field('party'),id=>p.roster.includes(id)).slice(0,2);
 const open=unlocked(p,'regent');
 const bank=profileField(field('jp'),'regent'),xp=profileField(field('xp'),'regent');
 p.xp.regent=open?Math.max(points(bank),points(xp)):0;
 let left=p.xp.regent;
 if(open)for(const id of unique(field('learned'),id=>skillJob(id)===regent)){
  if(skill(id).cost>left)continue;
  left-=skill(id).cost;
  p.learned.push(id);
 }
 p.jp.regent=bank===undefined?left:Math.min(points(bank),left);
 let next=p;
 for(const k of ['job','active','trait','weapon','shield'])next=equip(next,k,field(k));
 return restorePaths(next,source,jobs,rank);
}

export function purseFor(id,repeat){
 return id==='lastkey'?(repeat?48:80):id==='toll'?(repeat?44:88):(repeat?24:36);
}
export function rewardCompany(p,id,result,jobId,earnedJP,loot={}){
 const win=result==='win';
 const rewards={jp:0,silver:0,loot:{...materials(),silver:0},items:[],jobs:[],summons:[],job:job(jobId)?.name||''};
 if(!victories.includes(id)||!win&&result!=='loss'||!unlocked(p,jobId))return {profile:p,rewards};
 const amount=plus(points(earnedJP),win?16:4);
 rewards.jp=Math.min(Number.MAX_SAFE_INTEGER-p.xp[jobId],amount);
 const add=counts=>({...counts,[jobId]:counts[jobId]+rewards.jp});
 const profile={...p,legacyHarvest:p.legacyHarvest===true,jp:add(p.jp),xp:add(p.xp)};
 if(win){
  const repeat=p.varda.includes(id);
  const purse=plus(p.silver,purseFor(id,repeat));
  profile.silver=plus(purse,points(profileField(loot,'silver')));
  rewards.loot.silver=profile.silver-purse;
  rewards.silver=profile.silver-p.silver;
  const haul=materials(loot);
  profile.materials=materials(p.materials);
  for(const [key,amount] of Object.entries(haul)){
   const held=profile.materials[key];
   profile.materials[key]=plus(held,amount);
   rewards.loot[key]=profile.materials[key]-held;
  }
  if(!repeat)profile.varda=[...p.varda,id];
 }
 // The victory sheet already lists captured equipment in its haul.
 rewards.items=allGear.filter(g=>!g.material&&!available(p,g.id)&&available(profile,g.id)).map(g=>g.name);
 rewards.jobs=jobs.filter(j=>!unlocked(p,j.id)&&unlocked(profile,j.id)).map(j=>j.name);
 const before=summons(p);
 rewards.summons=summons(profile).filter(id=>!before.includes(id)).map(id=>calls.find(a=>a.id===id).label);
 return {profile,rewards};
}

// The legacy purse validates its original recruit IDs before every trade.
// Project only those IDs for its quote, keeping the capital roster intact.
export function exchange(p,action,id,out){
 const reject=note=>({next:p,note});
 const accept=(fields,note)=>({next:{...p,...fields},note});
 if(action==='buy'||action==='sell'){
  const base={...p,roster:p.roster.filter(id=>!extended(id)),party:p.party.filter(id=>!extended(id))};
  const tradeResult=trade(base,action,id),note=tradeNote(base,action,id);
  if(tradeResult===base)return reject(note);
  return accept({silver:tradeResult.silver,bag:tradeResult.bag},note);
 }
 const c=member(id);
 if(!c)return reject('Choose a companion.');
 const active=p.party.includes(id),hired=p.roster.includes(id),room=p.party.length<2;
 if(action==='hire'){
  if(hired)return reject(c.name+' is already hired.');
  if(p.silver<c.cost)return reject('Need '+(c.cost-p.silver)+' more silver.');
  return accept({silver:p.silver-c.cost,roster:[...p.roster,id],party:room?[...p.party,id]:p.party},
   c.name+(room?' joined the party.':' hired and waiting in reserve.'));
 }
 if(!hired)return reject('Hire '+c.name+' first.');
 if(action==='bench'&&active)return accept({party:p.party.filter(v=>v!==id)},c.name+' moved to reserve.');
 if(active)return reject(c.name+' is already deployed.');
 if(action==='swap'&&p.party.includes(out))return accept({party:p.party.map(v=>v===out?id:v)},
  c.name+' replaces '+member(out).name+'.');
 if(action==='deploy'&&room)return accept({party:[...p.party,id]},c.name+' joined the party.');
 return reject('Choose a deployed companion to replace.');
}
