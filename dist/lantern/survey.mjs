import {board,ids,villageIds} from './maps.mjs';
import {finalBoard,finalIds} from './finale-maps.mjs';
import {vista} from './land.mjs';
import {vista as end} from './finale-land.mjs';

const lordPeaks={quarry:[0,10.48,-4.5],rimeway:[0,11.12,-4.01],stormlift:[0,7.86,-4.55],daybreak:[0,10.48,-4.75]};

// The same camera and picking math is used in the UI, the films and combat.
export function survey(id,heroic=false){
 const final=finalIds.includes(id),known=ids.includes(id)||villageIds.includes(id);
 const b=heroic===true&&Object.hasOwn(lordPeaks,id)?board(id,true):final?finalBoard(id):known?board(id):board('quarry');
 const crest=b.heroic?lordPeaks[id]:id==='firebird'?[0,9.62,-3.24]:(final?end:vista)(b);
 return Object.freeze({...b,vista:crest});
}
