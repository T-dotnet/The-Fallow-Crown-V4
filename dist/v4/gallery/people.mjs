import {fields,summons} from './world.mjs';
import {heroes} from '../../v2/show/rehearsal.mjs';
import {crew} from '../../lantern/economy.mjs';
import {village} from '../../lantern/village.mjs';
import {paintedPortrait,enemyFamily} from '../../shrine/portraits.mjs';
import {enemies,giants} from '../../shrine/diary-notes.mjs';
import {chapters as prologue} from '../../prologue/story.mjs';
import {acts,chapters as flood} from '../../shrine/chronicle.mjs';
import {northernChapters as winter} from '../../shrine/winter-story.mjs';
import {chapters as capital} from '../../varda/story.mjs';
import {chapters as heights,contracts,ending} from '../../lantern/story.mjs';
import {legend} from '../../v3/heroic/legend.mjs';
import {exchanges} from '../../v3/heroic/dialogue.mjs';
import {start as choir} from '../../v2/rules.mjs';
import * as fen from '../../v2/glassfen/rules.mjs';
import {freshCompany} from '../../v2/acts/profile.mjs';
import {initiative} from '../../v2/acts/initiative.mjs';
import {campaignBoard} from '../../v2/acts/boards.mjs';
import {roadRules} from '../../v2/acts/roads.mjs';
import {bossRules} from '../../v2/acts/bosses.mjs';
import {board} from '../../varda/maps.mjs';
import {rules} from '../../varda/combat.mjs';
import {survey} from '../../lantern/survey.mjs';
import {encounter} from '../../lantern/roster.mjs';

const character={category:'Characters'};
const slug=s=>s.toLowerCase().replaceAll(' ','-');
const summonImage=id=>summons.find(s=>s.id===id)?.image;
const storyField=c=>fields.find(f=>!f.heroic&&f.battle===c.id&&f.name===c.title);
// The V4 route is normally selected by the page. Keep a headless build on
// the same portrait set when it has no document to identify the edition.
const portrait=name=>paintedPortrait(name)||(enemyFamily(name)&&'/v4/art/diary/'+enemyFamily(name)+'.webp');

function company(){
 return heroes.map(h=>({
  ...character,id:h.id,heroId:h.id,group:'Company',name:h.fullName,
  description:h.bio||acts[0].summary,image:paintedPortrait(h.recruit||h.id)||'/v4/art/'+(h.recruit||h.id)+'.webp',
  href:'/v4/show/?hero='+h.id,tags:[h.role,h.technique],
  details:[['Role',h.role],['Attack',h.technique],['Arts',h.arts.map(a=>a.label).join(' · ')],
   ['Tactics',h.description],...(h.oath?[['Oath',h.oath]]:[])]
 })).concat(crew.map(c=>({
  ...character,id:'crew-'+c.id,group:'Crew',name:c.name,description:c.bio,
  image:'./previews/crew-'+c.id+'.webp',fullImage:'/v4/art/hd/crew-'+c.id+'.webp',tags:[c.role,village(c.act).name],
  details:[['Role',c.role],['Village',village(c.act).name],['Hire',c.price+' silver'],['Bonus',c.description]]
 })));
}

// Prologue and later chapters use dialogue tuples. The middle acts use objects.
// Index each speaker once, retaining every scene in which they have a line.
function speakers(){
 const cast=new Map();
 const companyNames=new Set(heroes.map(h=>h.name));
 function scene(title,lines,field){
  for(const l of lines||[]){
   const speaker=l.speaker||l[0];
   if(companyNames.has(speaker))continue;
   if(!cast.has(speaker))cast.set(speaker,{quote:l.line||l[1],scenes:new Set(),field});
   const record=cast.get(speaker);
   record.scenes.add(title);
   record.field??=field;
  }
 }
 for(const [,title,lines] of prologue)scene(title,lines);
 for(const c of [...flood,...winter,...capital,...heights,...contracts]){
  const field=storyField(c);
  scene(c.title,c.opening,field);
  scene(c.title,c.closing||ending[c.id],field);
 }
 for(const [battle,e] of Object.entries(exchanges)){
  const field=fields.find(f=>f.heroic&&f.battle===battle);
  for(const [title,lines] of [e.in,e.out])scene(title,lines,field);
 }
 const names={Vesna:'Queen Vesna',Dask:'Oran Dask',Veyra:'Captain Veyra'};
 return Array.from(cast,([speaker,{quote,scenes,field}])=>{
  let image=portrait(speaker);
  if(['Sima','Councillor','Surveyor','Petar'].includes(speaker))image='/shrine/art/portrait-'+slug(speaker)+'.webp';
  if(speaker==='Boatman')image='/prologue/home.webp';
  if(speaker==='The bell')image='/v4/art/bell.webp';
  if(field?.heroic)image=summonImage(legend[field.battle].order);
  return {...character,id:'story-'+slug(speaker),name:names[speaker]||speaker,group:'Story',
   description:'“'+quote+'”',image:image||field?.painting,field:field?.id,
   fullImage:image?.startsWith('/shrine/art/portrait-')?image.replace('/shrine/art/','/v4/art/hd/'):undefined,
   tags:[speaker,...scenes],details:[['Scenes',[...scenes].join(' · ')]]};
 });
}

function townsfolk(){
 const out=[{...character,id:'anka',group:'Villages',name:'Anka Kova',image:portrait('Anka'),
  description:'Anka crafts equipment for Mara in Varda.',tags:['Armorer','Workshop'],details:[['Role','Armorer'],['City','Varda']]}];
 for(const c of contracts){
  const town=village(c.act),field=storyField(c);
  const [name,role]=town.patron.split(' · ');
  const local={...character,group:'Villages',field:field.id,image:field.painting};
  out.push({...local,id:'patron-'+slug(name),name,description:'“'+town.plea+'”',
   tags:[role,town.name],details:[['Role',role],['Village',town.name],['Request',field.name]]});
 }
 // Rescues in the heights are map positions, separate from the unit list.
 for(const c of [...heights,...contracts]){
  const map=survey(c.id),field=storyField(c);
  for(const [role,sites] of [['Apprentice',map.apprentices],['Ice cutter',map.workers]]){
   for(const tile of sites||[]){
    const name=map.cell(tile).name;
    out.push({...character,id:'rescue-'+slug(name),group:'Villages',field:field.id,image:field.painting,
     name,description:c.tip||field.description,tags:[role,field.name],
     details:[['Role',role],['Battlefield',field.name],['Rescue tile',tile]]});
   }
  }
 }
 const [scene,lines]=exchanges.quarry.out;
 const witness=lines.find(([,text])=>text.startsWith('Yakov,'));
 if(witness)out.push({...character,id:'story-yakov',name:'Yakov',group:'Story',field:'heroic-quarry',
  image:'/v3/heroic/portraits/quarry.webp',description:'“'+witness[1]+'”',tags:[scene,'Kamen','Luka'],
  details:[['Scene',scene],['Named by',witness[0]]]});
 return out;
}

// Only use fresh deployments. Never open a journal, select a slot or make an order.
function units({encounter:kind,battle,heroic}){
 if(kind==='glassfen')return initiative(fen).start(freshCompany()).units;
 if(kind==='campaign'){
  const map=campaignBoard(battle);
  return initiative((map.boss?bossRules:roadRules)(map)).start(freshCompany()).units;
 }
 if(kind==='varda')return rules(board(battle)).start().units;
 if(kind==='lantern')return encounter(survey(battle,heroic)).units;
 const sanctuary=choir();
 return sanctuary.units.map(u=>{
  const attack=sanctuary.intents.find(i=>i.actor===u.id);
  return attack?{...u,weapon:attack.label,tactic:attack.description}:u;
 });
}

function residents(f){
 const out=[],deployment=units(f);
 const giant=giants[f.id];
 const boss=deployment.find(u=>u.id==='boss');
 const title=f.heroic?f.tags[1]:f.name;
 const base={category:'Enemies',field:f.id,tags:[f.group,...f.tags]};
 const location=['Battlefield',f.group+' · '+title];
 // The first two giants have individual targets but no separate body unit.
 if(giant)out.push({...base,id:f.id+'-boss',group:'Bosses',name:f.name,description:giant.lore,
  image:f.image,details:[location,['Parts',giant.parts.map(p=>p.name).join(' · ')],['Tactics',giant.tactic]]});
 for(const u of deployment){
  if(u.side==='hero')continue;
  const id=f.id+'-'+u.id;
  const details=[location,['Starting tile',u.at]];
  if(u.side==='neutral'){
   out.push({...character,id,group:'Story',field:f.id,name:u.name,image:f.painting,description:f.description,details});
   continue;
  }
  const part=giant||boss&&u!==boss&&f.encounter==='lantern';
  const group=u===boss?'Bosses':part?'Boss parts':f.group;
  if(part)details.push(['Boss',boss?.name||f.name]);
  const note=enemies[id]?.name===u.name?enemies[id]:giant?.parts.find(p=>p.name===u.name);
  const tactic=u.tactic||note?.tactic;
  const description=note?.lore||tactic||u.name+' starts on '+u.at+' in '+title+'.';
  const image=f.heroic&&u===boss?summonImage(legend[f.battle].order):portrait(u.name);
  details.push(['Health',u.hp===u.max?u.hp+' HP':u.hp+' / '+u.max+' HP']);
  if(u.weapon)details.push(['Attack',u.weapon]);
  if(u.affinity)details.push(['Element',u.affinity]);
  if(u.power)details.push(['Power',String(u.power)]);
  if(u.range)details.push(['Range',String(u.range)]);
  if(u.move)details.push(['Move',String(u.move)]);
  // Transformations keep the same target and remaining health.
  if(giant&&u.id==='heart')details.push(['After the seals break',u.name.replace('Sealed','Exposed')]);
  if(u.egg)details.push(['Hatches',u.name.replace('egg','chick')+' · After '+u.hatch+' rounds'],['After hatching','Spark · 5 power']);
  if(tactic&&tactic!==description)details.push(['Tactics',tactic]);
  out.push({...base,id,group,name:u.name,description,image:image||f.image,details});
 }
 return out;
}

export async function people(){
 return [...company(),...speakers(),...townsfolk(),...fields.flatMap(residents)];
}
