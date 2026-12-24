// Read the rule books directly. Local, disposable encounters supply warning
// names and tactics even for players who haven't opened a campaign yet.
import {icon} from '../../shrine/icons.mjs';
import {supplies} from '../../shrine/provisions.mjs';
import {createProfile} from '../../shrine/jobs.mjs';
import {jobs,allGear,recipes,labels,writ,candidates,newcomer} from '../../varda/gear.mjs';
import {fieldArts} from '../../varda/plunder.mjs';
import {book,companionInfo,signatureCost,perkText,gearText,skillText,supplyText} from '../../v2/acts/kit.mjs';
import {companions} from '../../lantern/companions.mjs';
import {goods} from '../../lantern/economy.mjs';
import {gems,opposite} from '../../lantern/gems-core.mjs';
import {spoils,honours} from '../../lantern/honours.mjs';
import {byId,chapters,contracts} from '../../lantern/story.mjs';
import {sets,rewardSlots,rewardNote} from '../../v3/heroic/rewards.mjs';
import {catalogue} from '../../v3/summons/catalogue.mjs';
import {affinityCopy} from '../../v3/affinity.mjs';
import {spiritName} from '../../v3/spirits.mjs';
import * as glass from '../../v2/glassfen/rules.mjs';
import * as choir from '../../v2/rules.mjs';
import {campaignBoard,campaignIds} from '../../v2/acts/boards.mjs';
import {roadRules} from '../../v2/acts/roads.mjs';
import {bossRules} from '../../v2/acts/bosses.mjs';
import {board,ids} from '../../varda/maps.mjs';
import {rules} from '../../varda/combat.mjs';
import {encounter} from '../../lantern/roster.mjs';
import {survey} from '../../lantern/survey.mjs';
import {ways} from '../../lantern/steps.mjs';

const glyph={earth:'mason',fire:'ember',ice:'frost',storm:'storm',dressing:'balm',mend:'health',pin:'arrow',
 hammer:'mallet',jump:'vault',hour:'regent',sunder:'bash',steal:'coin',skin:'sickle',boot:'move',targets:'arrow',
 relay:'book',channel:'tide',repair:'mallet',ring:'vesna'};
const seal=(key,alias)=>[key,glyph[key],alias,'crown'].filter(Boolean).map(icon).find(svg=>svg!==icon('info'));
const join=values=>[...new Set(values.filter(Boolean))].join(' · ');
const silver=price=>price+' silver';
const cost=(ap,focus,range)=>join([ap+' AP',focus&&focus+' Focus',range&&'Range '+range]);
function entry(category,id,name,group,description,mark,details={},tags=[]){
 return {category,id,name,group,description,icon:seal(mark,category==='Arts'?'arts':'bag'),
  details:Object.entries(details).filter(([,value])=>value!=null&&value!=='').map(([k,v])=>[k,String(v)]),
  tags:tags.filter(Boolean)};
}

function items(add){
 const uses=id=>join(recipes.filter(r=>r.needs[id]).map(r=>r.name));
 for(const g of allGear){
  const parts=g.needs&&join([...Object.entries(g.needs).map(([id,n])=>n+' × '+labels[id]),silver(g.cost)]);
  // Some capital weapons have a spirit bonus but no entry in the early ledger.
  const bonus=affinityCopy('weapon',g.id);
  const text=gearText(g.id);
  add(entry('Items',g.id,g.name,g.slot==='weapon'?'Weapons':'Shields',
   text&&text!==bonus?text:g.description+bonus,g.id,{Unlock:g.requirement,Recipe:parts,'Used in':uses(g.material)},
   [g.material&&'Crafting material',g.needs&&'Workshop']));
 }
 for(const [id,name] of Object.entries(labels)){
  if(allGear.some(g=>g.material===id))continue;
  add(entry('Items',id,name,'Materials',id==='horn'?'Use Take hide on a fallen ram to collect its horn and hide.':
   'Use Take hide on or beside a fallen beast. Win the battle to keep the hide.',id==='horn'?'lance':'fenhide',
   {Source:'Act III · The Gilt Hide','Used in':uses(id)},['Workshop']));
 }
 for(const s of supplies)add(entry('Items',s.id,s.name,'Supplies',supplyText(s.id)||s.description,s.id,
  {Buy:silver(s.cost),Sell:silver(s.sell),Use:'Acts I–III · Once per round · Free action'}));
 add(entry('Items','field-tonic','Tonic','Supplies','Restore up to 16 HP to a wounded ally within 2 tiles.','tonic',
  {Use:'Acts IV–V · 1 AP',Stock:'2 per battle, plus 1 per Spare flask'}));
 for(const g of goods)add(entry('Items',g.id,g.name,'Village goods',g.description,g.mark,
  {Shop:g.id==='flask'?'Acts IV–V':g.act===4?'Act IV':'Act V',Buy:silver(g.price),Sell:silver(g.sale),Limit:g.limit}));
 for(const g of gems)add(entry('Items',g.id,g.name,'Gems',
  'In a weapon, adds '+g.element+' to ordinary strikes and increases '+g.element+' damage by 50%. In armour, halves incoming '+g.element+' damage.',g.element,
  {Element:g.element,'Strong against':opposite[g.element],Source:g.district?'Clear '+byId(g.district).title:'Act III · Royal Vestry'}));
 for(const r of spoils)add(entry('Items','relic-'+r.id,r.relic,'Relics',r.perk,r.mark,
  {Source:byId(r.id).title,Summon:r.label}));
 for(const s of sets)for(const slot of rewardSlots)add(entry('Items','heroic-'+slot+'-'+s.id,s[slot],
  'Heroic rewards',rewardNote(s.id,slot),slot==='armour'?'guard':slot==='weapon'?s.mark:s.element,
  {Slot:slot,Element:s.element,Source:s.title,Battlefield:byId(s.id).title},['Heroic',slot]));
}

function orders(job){
 const b=survey('quarry'),profile={training:{job}};
 const state=honours(encounter(b,profile),profile);
 return ways(b,()=>false).options(state);
}
function training(add){
 for(const j of jobs){
  const signature=j.skills.find(k=>k.type==='active');
  const traits=j.skills.filter(k=>k.type==='trait').map(k=>k.name);
  add(entry('Jobs',j.id,j.name,j.secret?'Secret jobs':j.id==='regent'||j.id==='founder'?'Story jobs':'Standard jobs',
   j.description,j.id,{Unlock:j.requirement,Bonus:perkText(j.id)||j.perk,Signature:signature.name,Traits:join(traits),
    Verse:j.secret?.verse},[signature.name,...traits]));
  const late=orders(j.id).find(a=>a.id===signature.id);
  for(const skill of j.skills){
   const active=skill.type==='active',focus=skill.id==='writ'?writ.cost:signatureCost(skill.id);
   const summon=catalogue.find(s=>s.order===skill.id);
   add(entry('Arts',skill.id,skill.name,active?'Signatures':'Traits',skillText(skill.id)||skill.description,skill.id,{
    Job:j.name,Training:skill.cost+' JP'+(active?' · Secondary signature':''),
    [skill.id==='writ'?'Act III':'Acts I–III']:active?cost(2,focus):'',
    'Acts IV–V':active&&late?cost(late.cost,late.focus,late.range):summon&&cost(summon.ap,summon.focus),
    'Uses per battle':skill.uses,Summon:summon?.source},[j.name,skill.type]));
  }
 }
}

function commands(add){
 const pool=new Map();
 function learn(name,arts){
  for(const a of arts){
   if(a.group==='bag'||a.uses!=null)continue;
   if(!pool.has(a.id))pool.set(a.id,{art:a,owners:[]});
   pool.get(a.id).owners.push(name);
  }
 }
 const mara=glass.start(createProfile()).units.find(u=>u.id==='mara');
 learn('Mara Venn',book({...mara,loadout:{...mara.loadout,trait:'vault'}}));
 for(const c of candidates)learn(c.name,(newcomer(c.id)||companionInfo(c.id)).arts);
 const late=new Map(companions.flatMap(c=>c.arts.map(a=>[a.id,a])));
 for(const [id,a] of late)if(!pool.has(id))pool.set(id,{art:a,owners:companions.filter(c=>c.arts.some(x=>x.id===id)).map(c=>c.fullName)});
 const captain=orders('warden');
 for(const [id,{art:a,owners}] of pool){
  const member=late.get(id),hero=captain.find(o=>o.id===id);
  const main=a.group==='main',early=id!=='mend';
  const ap=id==='guard'?'Remaining':['move','jump','lantern'].includes(id)?1:2;
  add(entry('Arts',id,a.label,main?'Orders':owners.includes('Mara Venn')?'Battle arts':'Companion arts',
   a.description+affinityCopy('action',id),id,{
    Users:main?'All heroes':join(owners),
    'Other weapons':id==='strike'?join(companions.map(c=>c.technique)):'',
    'Acts I–III':early?cost(ap,a.cost,a.range):'',
    'Mara · IV–V':hero&&!main?cost(hero.cost,hero.focus,hero.range):'',
    'Companions · IV–V':member?cost(member.cost,member.focus,member.range):'',
    'Late effect':member&&early?member.description:'',Requires:id==='jump'?'Vault':''},owners));
 }
 add(entry('Arts','counter','Counter','Orders','Parry an adjacent melee attacker while guarding. A counter deals 5 base damage.','riposte',
  {Trigger:'Guard',Traits:'Gilded Riposte · Reprisal'},['Parry']));
 const actions=[
  ...fieldArts,
  {id:'hour',label:'Turn the Hour',description:'Return one fighter to their previous square and cancel a pending enemy attack. Once per battle, shared by all heroes.'},
  {id:'relay',label:'Pass packet',range:5,description:'Pass the names to another hero to deliver them to the council.'},
  {id:'channel',label:'Still water',description:'Read the rune to restore 2 Focus to every hero and hold back the tide. Once per battle.'},
  {id:'repair',label:'Repair',range:1,description:'Rebuild a fallen span from an adjacent tile.'},
  {id:'ring',label:'Ring bell',range:1,description:'Break a seal and interrupt the Cantor. Ring both bells to stun the Knight.'},
  {id:'beacon',label:'Light beacon',description:'Raise the amber flame at K6 to guide the boats home.'}
 ];
 for(const a of actions)add(entry('Arts',a.id,a.label,'Field arts',a.description,a.id,{
  Cost:cost(a.id==='hour'?0:['ring','sunder','steal'].includes(a.id)?2:1,0,a.range),
  Source:({channel:'Acts I–III',repair:'Acts I–III',ring:'The Sunken Choir',beacon:'Glassfen',relay:'The Last Delivery'})[a.id]||(fieldArts.includes(a)?'Acts III–V':'Act III')}));
 for(const s of catalogue){
  if(s.order==='vesna'||pool.has(s.order))continue;
  add(entry('Arts',s.order,s.label,'Summon arts',s.effect,s.mark,
   {Cost:cost(s.ap,s.focus),Source:'Act '+s.act+' · '+s.source,Unlock:s.unlock},[s.kind]));
 }
 for(const [element,trigger] of Object.entries({fire:'Aim fire at a burning tile outside rain or storm.',
  ice:'Aim ice at water, ice or a soaked fighter.',storm:'Cast a storm art in a thunderstorm.'})){
  add(entry('Arts','spirit-'+element,spiritName(element),'Spirits',
   'Strikes the nearest fighter for 3 base damage. Friendly spirits target enemies only.',element,
   {Trigger:trigger,Duration:'3 rounds','Base chance':'10%'}));
 }
}

function attacks(add){
 const entries=new Map();
 function record(name,owner,note,mark,area){
  const key=name.toLowerCase().replace(/’/g,'').replace(/[^a-z0-9]+/g,'-');
  if(!entries.has(key))entries.set(key,{name,note,mark,owners:new Set(),areas:new Set()});
  const attack=entries.get(key);
  attack.owners.add(owner);
  attack.areas.add(area);
 }
 function read(s,area){
  for(const i of s.intents){
   const u=s.units.find(v=>v.id===i.actor);
   if(!u)continue;
   const mark={fire:'ember',volley:'arrow',slam:'mallet',cleave:'spear',toll:'vesna',incense:'censer',judgment:'sunburst'}[i.kind];
   record(i.label.replace(/ · (row|column)$/,''),u.name,i.description,mark,area);
  }
 }
 // Ask each planner for its regular and alternate telegraphs. Giving the
 // archers a target in range exposes shots hidden by an opening advance.
 const archer=s=>s.units.find(u=>u.id==='extra');
 function volley(r,s,area){
  read(s,area);
  archer(s).range=Infinity;
  s.round=2;
  r.turns.plan(s);
  read(s,area);
 }
 const profile={...createProfile(),weatherVersion:1,spiritVersion:1};
 volley(glass,glass.start(profile),'Act I');
 for(const id of campaignIds){
  const b=campaignBoard(id),area=campaignIds.indexOf(id)<=campaignIds.indexOf('bell')?'Act I':'Act II';
  if(id==='bell'||id==='thresh'){
   const r=bossRules(b),s=r.start(profile);
   for(const previous of ['halo','hammer','censer']){
    r.turns.plan(s,previous);
    read(s,area);
   }
   for(const u of s.units)if(u.side==='enemy'&&u.id!=='heart')u.hp=0;
   r.turns.plan(s,'halo');
   read(s,area);
  }else{
   const r=roadRules(b);
   volley(r,r.start(profile),area);
  }
 }
 const choirState=choir.start();
 read(choirState,'The Sunken Choir');
 record('Gilt sweep','The Choir Knight','Hits every hero within two steps. Guard beside him to parry.','sword','The Sunken Choir');
 for(const cantor of choirState.units.filter(u=>u.id==='west'||u.id==='east')){
  for(const i of choirState.intents.filter(i=>i.actor!=='knight')){
   record(i.label,cantor.name,i.description,i.kind==='fire'?'ember':'arrow','The Sunken Choir');
  }
 }
 for(const id of ids){
  const b=board(id),r=rules(b,'1'),s=r.start(profile);
  volley(r,s,'Act III');
  // Shut the apparatus to reveal the ordinary weapon behind a district warning.
  s.bells=[...b.controls];
  archer(s).purse=0;
  r.turns.plan(s);
  read(s,'Act III');
 }
 const notes={
  Sunfall:'Dives through three columns on even rounds. Leave the shadow before the phoenix lands.',
  Judgment:'Strikes a hero’s tile and its neighbours. Break both shields to expose Dask.',
  Floodgate:'Covers the low ground on the target’s row and the tiles beside the target.',
  'The Crown':'Threatens the central lane and a cross around the chosen hero.',
  Bastion:'Sweeps the lane below the shield and the targeted tile.',
  Winch:'Strikes one side of the target’s row. Break the corresponding hoist to stop it.',
  Reaper:'Alternates between the inner and outer lanes. Break the arm to stop the sweep.',
  Whiteout:'Strikes low ground and the marked row or column. The band widens in fury.',
  Devour:'Pursues the most wounded hero. After the seal breaks, its bite drains 8 HP, or 12 in fury.'
 };
 for(const c of [...chapters,...contracts,...sets]){
  const heroic=!!c.weapon,b=survey(c.id,heroic),area=c.title;
  for(const u of encounter(b).units.filter(u=>u.side==='enemy')){
   record(u.technique,u.name,notes[u.technique]||u.tactic,u.affinity,area);
  }
 }
 const lord=id=>sets.find(s=>s.id===id).title;
 record('Take flight','The Phoenix','Takes flight on odd rounds in preparation for Sunfall.','fire',byId('firebird').title);
 record('Rebirth','The Phoenix','Consumes an intact egg to rekindle its heart with 22 HP.','fire',byId('firebird').title);
 record('Spark','Sun, Crescent and Star chicks','A young firebird attacks the closest hero from its perch.','fire',byId('firebird').title);
 record('Double quake',lord('quarry'),'In fury, the shock reaches nearby elevations as well as the marked terrace. Seek shelter.','earth',lord('quarry'));
 record('Crown vortex',lord('stormlift'),'In fury, the tempest reaches every conductor and a wider area around the highest hero.','storm',lord('stormlift'));
 record('Residual arc','West and East coils','Ground a coil to limit its attack to one tile for 5 base damage.','storm',lord('stormlift'));
 record('Pinned claw','West and East scythe claws','Turn the corresponding wheel to shorten the sweep to a single row for 9 base damage.','sickle',lord('daybreak'));
 for(const [key,a] of entries)add(entry('Arts','enemy-'+key,a.name,'Enemy arts',a.note,a.mark,
  {'Used by':join([...a.owners]),Seen:join([...a.areas])},[...a.owners,...a.areas]));
}

export async function collection(){
 const records=[];
 for(const section of [items,training,commands,attacks])section(record=>records.push(record));
 return records;
}
