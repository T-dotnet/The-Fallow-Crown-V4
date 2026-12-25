// The Queen's Glass. The winter after the flood, the wards swear in their
// gatekeepers under Vesna's mosaic in the royal basilica. The nave is dark.
// Eighteen candles must burn together, and something lives in the dark.
// This is one fixed hall above the dungeon. It uses the dungeon's rules and
// the creatures that climbed out of the Drowned Crypt.
import {raise} from './generator.mjs';
import {creatures,themes} from './bestiary.mjs';

export const drawer='fallow.basilica.1';
// Numbers are terraces. The altar step is at the back and the porch in front.
// Zero is water still standing in the two aisles.
const levels=[
 '-----444-----',
 '---4444444---',
 '-33444444433-',
 '-33333333333-',
 '-33333333333-',
 '--110111011--',
 '-11001110011-',
 '-11001110011-',
 '-11111111111-',
 '---1111111---',
 '----11111----'
];
const stairs=['F6 F5','G6 G5','H6 H5','C6 C5','K6 K5','E4 E3','I4 I3','G4 G3'];
// Six stands of three candles, from left to right. Eighteen candles, one for
// each house on Candle Row. The first three were lit before anything stirred.
const stands={B8:'The ferry candles',D4:'The mill candles',E2:'The kiln candles',I2:'The quarry candles',J4:'The orchard candles',L8:'The harbour candles'};
const names=['Candle Hound','Rope Penitent','Drowned Bell','Tear Glass'];
const keys=['mire','extra','thorn','shade'],spots=['G5','C6','G2','K5'];
const nave=Object.freeze({
 id:'basilica',name:'The Royal Basilica',label:'Bonus battle',over:'The winter after the flood',floor:'Nave tile',
 vista:[0,8.1,-7.2],
 // Rain stays outside. The candles keep the air dry.
 fronts:'CC',
 words:Object.freeze({solve:'Eighteen candles, eighteen windows · The queen’s glass wakes',win:'The queen’s glass is lit',
  won:'Eighteen small windows shine along Vesna’s hem, one for each house on Candle Row. At dawn the gatekeepers take their oath under them.',
  lost:'The last taper has gone out, and dawn is still an hour away. Try again.'})
});
const foes=()=>names.map((name,i)=>{
 const c=creatures.find(c=>c.name===name);
 return {...c,key:keys[i],affix:'',max:Math.round(c.max*3),power:c.power+6,
  ...(name==='Candle Hound'?{snuffs:true,tactic:'It runs for the nearest lit stand and snuffs it, then burns whoever is close. Stand beside the candles to shield them.'}:{})};
});
let board=null;
export function basilicaBoard(){
 return board??=raise({
  seed:1551,floor:4,theme:themes[0],task:'candles',nave,foes:foes(),
  def:{home:'G10',party:['F9','H9'],spots,shape:'basilica',levels,stairs,
   marks:{'%':'E6 I6 C4 K4','^':'D3 J3',r:'C9 K9 E9','+':'G8'}},
  puzzle:{sites:stands,order:Object.keys(stands),lit:['I2']},
  title:'The Queen’s Glass',
  goal:'Light all eighteen candles, then clear the nave.',
  tip:'Stand beside a candle stand to light it. A creature beside it, ice or a cold draught puts it out, and the Candle Hound hunts them. Fire lights a stand from afar. Creatures in the dark take a third less damage, hit half as hard again and reach one square further.'
 });
}
export function waiting(memory){
 try{return !!JSON.parse((memory??globalThis.localStorage).getItem(drawer))?.record}catch{return false}
}
