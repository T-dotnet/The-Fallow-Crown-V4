import {byId,chapters} from './story.mjs';

export const pages=['map','atlas','battle','scene','prelude','ending','diary','save','load','gems','relics','village'];

// Side commissions have no numbered pin and the campaign cannot advance
// while we deliver their epilogues. Return to the same act's last route.
export function mainRoad(id,profile={},held=[]){
 const act=byId(id)?.act||4;
 if(byId(id)&&!byId(id).contract)return id;
 const road=chapters.filter(c=>c.act===act);
 return (road.find(c=>held.includes(c.id))||road.find(c=>!profile.cleared?.includes(c.id))||road.at(-1)).id;
}
export const firstOfAct=id=>byId(id)?.act===5?'rampart':'quarry';

export function entry(request,id,{replay=false,capture=false,arrived=false}={}){
 const normal=pages.includes(request)&&request!=='atlas'?request:'map';
 if(normal==='prelude')return {page:'prelude',battle:firstOfAct(id)};
 if(normal==='scene'&&!arrived&&!replay&&!capture&&id===firstOfAct(id)){
  return {page:'prelude',battle:id};
 }
 return {page:normal,battle:id};
}

export function afterFilm(screen,id,profile={},held=[]){
 const c=byId(id);
 if(screen==='prelude')return ['scene',id,{arrived:'1'}];
 if(screen==='scene')return ['battle',id];
 if(c.contract)return ['village',mainRoad(id,profile,held)];
 return ['map',c.next||id,{from:id}];
}
