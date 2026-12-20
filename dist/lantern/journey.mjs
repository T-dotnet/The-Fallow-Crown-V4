import {campaign3} from '../v3/routes.mjs';
import {byId,chapters} from './story.mjs';

export const pages=['map','atlas','battle','scene','prelude','ending','epilogue','diary','save','load','gems','relics','village','jobs'];

// The fitting room and Reliquary can link to one another and both lead
// to the Jeweller. Retracing a link should pop it rather than form a loop.
// Only local preparation screens can enter the return path.
const stops=['jobs','relics','village','map','battle','ending','diary','chapters','title'];
const flags=['back','via','origin','source','depart','home'];
const panels=['party','camp','shop','requests'];
// Keep only public recruit codes in the return path. These describe a
// preview, never a deployment. The fitting room checks the actual lineup.
const recruits=['archer','mage','guard','healer','smith','scout','torch','marshal'];
export const partyChoice=id=>recruits.includes(id)?id:'';
export const villagePanel=id=>panels.includes(id)?id:'';
export function preparePath(screen,to,query){
 const trail=[screen];
 for(const flag of flags){
  const step=query.get(flag);
  if(!stops.includes(step)||trail.includes(step))break;
  trail.push(step);
  if(['battle','ending','title','chapters'].includes(step))break;
 }
 const index=trail.indexOf(to);
 const left=to==='back'?trail.slice(2):index<0?trail:trail.slice(index+1);
 const result=Object.fromEntries(left.slice(0,flags.length).map((step,i)=>[flags[i],step]));
 // A trip to the Jeweller from the inn returns to the same counter.
 const panel=villagePanel(query.get('panel'));
 if(panel&&(to==='village'||to==='back'&&trail[1]==='village'||left.includes('village')))result.panel=panel;
 if(campaign3()){
  const person=partyChoice(query.get('companion'));
  if(result.panel==='party'&&person)result.companion=person;
  const fitting=query.get('fitting');
  if((to==='jobs'||to==='back'&&trail[1]==='jobs'||left.includes('jobs'))&&
    /^(?:bag|(?:gear|job|skills)-[a-z0-9-]{1,28})$/.test(fitting))result.fitting=fitting;
 }
 const battle=byId(query.get('returnBattle'));
 if(battle&&(left.includes('battle')||left.includes('ending')))result.returnBattle=battle.id;
 return result;
}

// Side commissions have no numbered pin and the campaign cannot advance
// while we deliver their epilogues. Return to the same act's last route.
export function mainRoad(id,profile={},held=[]){
 const act=byId(id)?.act||4;
 if(byId(id)&&!byId(id).contract)return id;
 const road=chapters.filter(c=>c.act===act);
 return (road.find(c=>held.includes(c.id))||road.find(c=>!profile.cleared?.includes(c.id))||road.at(-1)).id;
}
export const firstOfAct=id=>byId(id)?.act===5?'rampart':'quarry';

export function entry(request,id,{replay=false,capture=false,arrived=false,held=false}={}){
 const normal=pages.includes(request)&&request!=='atlas'?request:'map';
 if(normal==='epilogue')return {page:'epilogue',battle:'daybreak'};
 if(normal==='prelude')return {page:'prelude',battle:firstOfAct(id)};
 // A fresh fight can be opened from an old bookmark or a village shortcut.
 // Only a completed opening (or a real save) can enter its first turn.
 if(normal==='battle'&&!arrived&&!capture&&!held)
  return entry('scene',id);
 if(normal==='scene'&&!arrived&&!replay&&!capture&&id===firstOfAct(id)){
  return {page:'prelude',battle:id};
 }
 return {page:normal,battle:id};
}

export function afterFilm(screen,id,profile={},held=[]){
 const c=byId(id);
 if(screen==='prelude')return ['scene',id,{arrived:'1'}];
 if(screen==='scene')return ['battle',id];
 if(screen==='ending'&&id==='daybreak')return ['epilogue','daybreak'];
 if(screen==='epilogue')return ['map','daybreak',{from:'daybreak'}];
 if(c.contract)return ['village',mainRoad(id,profile,held)];
 return ['map',c.next||id,{from:id}];
}
