import {lord} from './legend.mjs';

// A URL selects a mode, never a victory. Only the matching Standard
// win opens this branch. Other editions ignore the flag completely.
export function heroicEntry(q,id,record,v3){
 if(!v3||q.get('heroic')!=='1')return null;
 const screen=q.get('screen');
 if(!lord(id)||!record?.cleared?.includes(id)||!['scene','battle','ending'].includes(screen))
  return {page:'map',battle:id,heroic:false};
 const log=record.heroic,held=log?.pending?.includes(id);
 if(screen==='ending'&&!log?.cleared?.includes(id))return {page:'map',battle:id,heroic:false};
 const arrived=q.get('arrived')==='1'||q.has('capture');
 const page=screen==='battle'&&!arrived&&!held?'scene':screen;
 return {page,battle:id,heroic:true};
}

export function heroicReturn(log,id){
 if(log?.ending)return ['ending',log.ending];
 return [log?.pending?.includes(id)?'battle':'scene',id];
}
