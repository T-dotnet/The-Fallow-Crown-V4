import {board,ids,villageIds} from './maps.mjs';
import {finalBoard,finalIds} from './finale-maps.mjs';
import {vista} from './land.mjs';
import {vista as end} from './finale-land.mjs';

// The same camera and picking math is used in the UI, the films and combat.
export function survey(id){
 const final=finalIds.includes(id),b=final?finalBoard(id):board(ids.includes(id)||villageIds.includes(id)?id:'quarry');
 const crest=id==='firebird'?[0,9.62,-3.24]:(final?end:vista)(b);
 return Object.freeze({...b,vista:crest});
}
