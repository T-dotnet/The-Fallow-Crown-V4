// One set of names, study addresses and card filenames for the play build
// and the offline gallery. A study of a named floor uses its listed seed.
import {fields} from '../dist/v4/gallery/world.mjs';
import {sites} from '../dist/siege/board.mjs';
import {fields as outdoors} from '../dist/siege/fields/battles.mjs';
import {hall} from '../dist/dungeon/run.mjs';
import {lastFloor} from '../dist/dungeon/bestiary.mjs';

const campaign=fields.map(({id,battle,heroic,name,group,kind,description})=>({
 id:id==='firebird'?'phoenix':id==='broken-kiln'?'pottery':heroic?battle+'-heroic':id,name,group,kind,description
}));

function extra(id,params,group,kind){
 const query=new URLSearchParams(params),{chapter}=hall(query);
 return {id,name:chapter.title,group,kind,description:chapter.goal,query:query.toString()};
}
export const excursions=[
 ...Object.keys(sites).map(siege=>extra('siege-'+siege,{siege},'Sieges','Stronghold')),
 ...Object.entries(outdoors).map(([diorama,field])=>extra('field-'+diorama,{diorama},'Fields',field.subtitle)),
 // A named floor without a party opens the chapter deployment screen.
 // Studies go straight to the map with the same allies as the battle checks.
 ...Array.from({length:lastFloor},(_,i)=>extra('floor-'+(i+1),{floor:i+1,party:'archer,mage'},'Dungeon','Floor '+(i+1)))
];
export const records=[...campaign,...excursions];
export function studyGroups(){
 return ['Sieges','Fields','Dungeon'].map(group=>[group,excursions.filter(r=>r.group===group).map(
  ({id,name,description,query})=>[id,name,description,'dungeon','',0,query]
 )]);
}
