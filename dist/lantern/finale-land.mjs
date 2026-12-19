// The Fallow Crown. The same water, lighting and obstruction test as the
// quarry, with separate masons and machines for the last three districts.
import {makeLand} from './land.mjs';
import {paving} from './finale-craft.mjs';

const districts={
 rampart:{
  workshop:()=>import('./finale-rampart.mjs'),peak:[0,6.4,-7.9],kind:'stormlift',
  dusk:.395,mist:.059,horizon:'193550',sunrise:'924e51',sky:'212a51',deep:'081731',shoal:'2c6366',
  stone:['828699','898394','756f80','90858b','73758b'],wall:['43435e','4c4864','313652','665366'],
  lacquer:'771729',leaf:'f6c27c',flame:[-2.73,2.33,-1.64]
 },
 seedvault:{
  workshop:()=>import('./finale-seedvault.mjs'),peak:[0,7.32,-6.4],kind:'quarry',
  dusk:.572,mist:.048,horizon:'103b4f',sunrise:'246074',sky:'131932',deep:'071725',shoal:'197578',
  stone:['7d978e','638482','618283','73928f','878f84'],wall:['343243','203443','25424d','405364'],
  lacquer:'12496a',leaf:'8bffe7',flame:[5.11,2.42,-2.51]
 },
 daybreak:{
  workshop:()=>import('./finale-daybreak.mjs'),peak:[0,9.45,-5.82],kind:'quarry',skyDistance:17.4,
  dusk:.084,mist:.037,horizon:'1d565c',sunrise:'f6aa65',sky:'5d5178',deep:'1c3042',shoal:'277b80',
  stone:['b59178','bc9e89','b69783','af8371','a89285'],wall:['6b5260','57516a','815e61','77575a'],
  lacquer:'194056',leaf:'ffde75',flame:[1.19,2.42,-3.12]
 }
};
export function vista(board){return districts[board.id].peak}
export async function buildLand(art,board){
 return makeLand(art,board,{...districts[board.id],paving,act:'The Fallow Crown'});
}
