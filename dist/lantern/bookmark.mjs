import {route as editionURL} from '../v3/routes.mjs';
// Title Continue and manual loads should agree on the destination. Visiting
// either menu must leave the company, deployed orders and discoveries alone.
import {byId,chapters} from './story.mjs';
import {journey,keyFor,wins,inBattle,validOrders} from './progress.mjs';
import {mainRoad} from './journey.mjs';

export function pendingFilm({active,ending,screen},won,deployed){
 const chapter=byId(active);
 if(!chapter)return '';
 if(won&&!deployed){
  if(ending===active)return 'ending';
  if(screen==='epilogue'&&active==='daybreak')return screen;
 }
 return screen==='scene'||screen==='prelude'&&chapter.number===1?screen:'';
}

export function resumePoint(record){
 const cleared=wins(record.profile?.cleared);
 const active=byId(record.active);
 const chapter=active||chapters.find(c=>!cleared.includes(c.id))||chapters.at(-1);
 const {id}=chapter,held=record.battles?.[id];
 const page=active&&record.screen;
 const film=pendingFilm(record,cleared.includes(id),!!held);
 if(film)return {screen:film,id};
 if(['village','jobs','gems','relics'].includes(page))return {screen:page,id};
 if(inBattle(held))return {screen:'battle',id};
 return {screen:chapter.contract?'village':'map',id};
}

export function lanternBookmark(edition,storage){
 const v=String(edition)==='1'?'1':'2',key=keyFor(v);
 const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
 function read(suffix=''){
  try{
   const data=JSON.parse((storage||globalThis.localStorage).getItem(key+suffix));
   if(!journey(data)||String(data.edition)!==v||!object(data.profile)||!object(data.battles)||
      !Number.isSafeInteger(data.updated)||data.updated<=0||data.updated>8640000000000000)return null;
   if(data.active&&!byId(data.active))return null;
   for(const [id,battle] of Object.entries(data.battles)){
    if(!byId(id)||!object(battle?.formation)||!validOrders(battle.orders))return null;
   }
   return data;
  }catch{return null}
 }
 const data=read(),base=editionURL('/lantern/?v='+v+'&screen=');
 const url=(page,id)=>base+page+(id?'&battle='+id:'')+'&back=title';
 // Older film-only records are discoveries with no return location. A
 // manual copy can also exist before a player has started an autosave.
 if(!data||data.filmOnly&&!data.active){
  return [1,2,3,4].some(i=>read('.slot.'+i))?{load:url('load')}:null;
 }
 const {screen,id}=resumePoint(data),chapter=byId(id);
 const selected=chapter.contract?mainRoad(id,data.profile,Object.keys(data.battles).filter(k=>inBattle(data.battles[k]))):id;
 const film={ending:'Ending',epilogue:'Epilogue',prelude:'Introduction',scene:'Opening'}[screen];
 return {updated:data.updated,save:url('save',id),load:url('load',id),
  chapter:selected,map:url('map',selected),
  href:base+screen+'&battle='+id+(screen==='scene'?'&arrived=1':''),
  title:'Act '+(chapter.act===5?'V':'IV')+' · '+chapter.title+(film?' · '+film:'')};
}
