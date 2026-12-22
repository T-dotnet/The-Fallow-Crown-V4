// The village, job book and battlefield use one set of V2 descriptions.
// Prices, training, provenance and signature use limits belong to the V1 ledger.
import {assignCalls} from '../../v4/company/summons.mjs';
import {bonuses} from '../../v4/company/traits.mjs';
import {activeSkills,item,job,battleArt,skill,bossCalls} from '../../shrine/jobs.mjs';
import {rite} from '../../shrine/callings.mjs';
import {candidates,supplies} from '../../shrine/provisions.mjs';
import {start,options} from '../rules.mjs';

const perks={
 warden:'Take 1 less damage from attacks.',
 cantor:'Storm, Frost and Ember reach 1 tile farther.',
 duelist:'Move up to 6 tiles each round.',
 storm:'Storm deals 3 more damage on dry ground and 2 more through water or steam.',
 saint:'Recover 2 HP at the start of each new round.',
 founder:'Bash deals 3 extra damage.'
};
const skills={
 rally:'Heal 8 HP and cure venom in a cross around an ally within 2 tiles. Companions regain 1 Focus.',
 riposte:'While guarding, deal 4 extra damage when you parry an adjacent attacker.',
 reservoir:'Start with 4 Focus and raise your maximum to 4.',
 longlight:'Lantern lasts 5 rounds instead of 3.',
 vault:'Leap 2 tiles over a gap, cliff or occupied square in place of a normal move.',
 vengeance:'A guarded counter hits for 10 damage instead of 5.',
 grounded:'Your own Storm cannot hurt you.',
 deepfreeze:'Frost also freezes connected water up to 3 tiles from the target.',
 purity:'Venom cannot poison you or drain your Focus.',
 mercy:'Recover 4 HP for each foe you defeat.',
 aftertone:'While warded, Strike and Storm deal 2 extra damage.',
 watchlight:'While your lantern is lit, take 2 less damage from attacks.',
 axis:'Deal 2 extra damage with Storm and Pole Star.',
 whiteout:'Freeze a cross around a foe within 4 tiles. Deal 5 to the target, 9 if wet, and 3 to adjacent foes.'
};
const gear={
 sceptre:'Storm, Ember, Frost and offensive magic signatures deal 2 extra damage.',
 briar:'Guarded counters deal 4 extra damage.',
 rime:'Your Storm cannot hurt you. Take 4 less damage from attacks while on ice.',
 quill:'Storm deals 3 extra damage to each foe it hits.',
 comb:'Immune to venom and its Focus drain. Take 1 less damage from attacks.',
 nightstar:'While your lantern is lit, Strike and Storm deal 4 extra damage.'
};
const remedies={
 tonic:'Restore 10 HP to Mara.',
 balm:'Restore 6 HP to Mara and cure venom.',
 salt:'Restore 2 Focus to Mara.'
};
const signatures={
 rally:[3,2],sunburst:[3,4],lunge:[2,2],tempest:[3,0],sanctuary:[3,0],vesna:[3,0],harvest:[3,0]
};
import {affinityCopy} from '../../v3/affinity.mjs';
export const perkText=id=>(perks[id]??job(id)?.perk??'')+affinityCopy('job',id);
export const skillText=id=>(skills[id]??battleArt(id)?.description??'')+affinityCopy('skill',id);
export const gearText=id=>(gear[id]??item(id)?.description??'')+affinityCopy('weapon',id);
export const supplyText=id=>remedies[id]??'';
export const signatureCost=id=>rite(id)?.cost??signatures[id]?.[0]??0;

const base=start(),heroes=base.units.filter(u=>u.side==='hero');
const common=Object.fromEntries(heroes.flatMap(u=>options(base,u.id)
 .filter(o=>o.group!=='context')
 .map(({id,label,group,cost,range,description})=>[id,{id,label,group,cost,range,description}])));
const art=(id,label,cost,range,description)=>({id,label,cost,range,description,group:'art'});
const bash=art('bash','Bash',2,1,'Hit for 6 through a shield and interrupt the attack.');
const special={
 guard:art('oath','Ferryman’s Oath',2,3,'Ward an ally within 3 tiles against the next attack.'),
 healer:art('dressing','Field Dressing',1,3,'Heal an ally within 3 tiles for 6 HP and cure venom.'),
 smith:art('hammer','Mill Hammer',2,1,'Hit an adjacent foe for 7 and each foe beside it for 3.'),
 scout:art('hook','Ice Hook',2,2,'Hit a foe within 2 tiles for 4 and interrupt its attack.')
};
const role=({id,hp,move,range,power},arts,description=arts[0].description)=>
 ({id,hp,move,range,power,arts,description});
const roles={
 archer:role(heroes[1],[common.pin,common.ember],'Pin interrupts at range 6. Ember ignites dry ground or thaws ice.'),
 mage:role(heroes[2],[common.frost,common.storm],'Frost interrupts foes in a cross. Storm travels through water and steam.'),
 guard:role({id:'guard',hp:33,move:4,range:1,power:7},[special.guard,bash],
  'Ward an ally against the next attack or interrupt a foe with Bash.'),
 healer:role({id:'healer',hp:23,move:4,range:3,power:4},[special.healer]),
 smith:role({id:'smith',hp:32,move:4,range:1,power:7},[special.smith]),
 scout:role({id:'scout',hp:24,move:6,range:2,power:4},[special.scout])
};
export function companionInfo(candidateId){
 const candidate=candidates.find(c=>c.id===candidateId);
 if(!candidate)return;
 const kit=roles[candidateId];
 return {...kit,name:candidate.name.split(' ')[0],arts:kit.arts.map(o=>({...o}))};
}

const signatureArt=id=>art(id,battleArt(id).name,signatureCost(id),rite(id)?.range??signatures[id][1],skillText(id));
const lantern=art('lantern','Lantern',1,0,'Extend Storm, Frost and Ember by 1 tile for 3 rounds.');
const jump=art('jump','Leap',0,2,skillText('vault'));
const bag=supplies.map(({id,name})=>({id,label:name,group:'bag',range:0,cost:0,description:supplyText(id)+' One item per round. No action needed.'}));

// Snapshot only what a battle uses. Every object exposed through state is
// serializable, owned by this encounter and independent of future town edits.
export function deploy(board,profile){
 const {spawn,aim,goal}=board;
 const place=(u,slot)=>({...u,at:spawn[slot],face:aim(spawn[slot],goal)});
 if(!profile)return {units:heroes.map(u=>place(u,u.id))};
 const {job:calling,weapon,shield,trait,active}=profile;
 const learned=Array.isArray(profile.learned)?profile.learned:[];
 const loadout={
  job:job(calling)?.id||'warden',
  weapon:item(weapon)?.slot==='weapon'?weapon:'sword',
  shield:item(shield)?.slot==='shield'?shield:'sun',
  trait:learned.includes(trait)&&skill(trait)?.type==='trait'?trait:'',
  active:learned.includes(active)&&skill(active)?.type==='active'?active:''
 };
 const native=activeSkills({...loadout,learned});
 const uses=Object.fromEntries(native.map(k=>[k.id,k.uses]));
 // A Bellfounder and a trained secondary share the single trophy charge.
 for(const id of bossCalls(profile))uses[id]=battleArt(id).uses;
 const focus=loadout.trait==='reservoir'?4:3;
 const status={poison:0,ward:false};
 const mara=place({...heroes[0],...status,loadout,uses,focus,maxFocus:focus,light:0,travelled:false,
  move:loadout.job==='duelist'?6:heroes[0].move},'mara');
 const units=[mara];
 for(const recruit of new Set(Array.isArray(profile.party)?profile.party:['archer','mage'])){
  const info=companionInfo(recruit);
  if(!info)continue;
  const {id,name,hp,move,range,power}=info;
  const slot=heroes[units.length];
  units.push(place({...slot,...status,id,name,kind:id,recruit,hp,max:hp,move,range,power},slot.id));
  if(units.length===3)break;
 }
 bonuses(profile,units);
 assignCalls(profile,units,bossCalls(profile));
 return {units,bag:{...profile.bag},bagUsed:false};
}

const bossNotes={
 bash:'Hit for 6 and stagger a winding limb.',
 pin:'Hit for 5 and interrupt a winding limb.',
 ember:'Hit for 6. Ignite dry ground or melt ice into steam.',
 storm:'Hit for 7. Water carries Storm into connected mechanisms and hurts allies for 5.',
 frost:'Freeze a cross for 2 rounds. Hit for 4 and interrupt winding limbs. Fire becomes steam.'
};
// Common, mission-specific and legacy commands stay in the same order as
// before. The old three heroes still have their original uncapped arts when
// replaying journals written before the village was available.
export function book(u,boss=false){
 const {loadout}=u;
 const result=[{...common.move,range:u.move},{...common.strike,range:u.range,
  description:'Hit for '+u.power+' and regain 1 Focus. High ground adds 2 damage.'}];
 if(loadout){
  const extra=+(loadout.job==='cantor')+Number(!!u.light);
  result.push(bash,...Object.entries(u.uses).map(([id,uses])=>({...signatureArt(id),uses})));
  for(const id of ['ember','frost','storm']){
   const o=common[id];
   result.push({...o,range:o.range+extra});
  }
  result.push(loadout.trait==='longlight'?{...lantern,description:lantern.description.replace('3 rounds','5 rounds')}:lantern);
  if(loadout.trait==='vault')result.push(jump);
  result.push(...bag);
 }else if(u.recruit)result.push(...roles[u.recruit].arts);
 else if(u.id==='mara')result.push(bash,common.rally);
 else result.push(...roles[u.id==='ivo'?'archer':'mage'].arts);
 if(!loadout&&u.uses)for(const id of ['vesna','harvest']){
  if(Object.hasOwn(u.uses,id))result.push({...signatureArt(id),uses:u.uses[id]});
 }
 result.push(common.guard);
 return result.map(o=>{
  if(boss&&bossNotes[o.id])return {...o,description:bossNotes[o.id]};
  if(loadout&&o.id==='storm'){
   const safe=loadout.trait==='grounded'||loadout.shield==='rime';
   return {...o,description:'Base damage is 7, or 10 through water and steam. '+
    (safe?'Mara is insulated.':'A current through Mara costs her 5 HP.')};
  }
  return o;
 });
}
