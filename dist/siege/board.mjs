// Harrow Keep. One hand-drawn board, twice as wide and twice as deep as a
// hall under the river, so a castle fits on it at the figures' own scale.
//
//   the bank      level 1, where the company lands
//   the moat      open water, crossed by the drawbridge, the fallen wall
//                 and the siege tower
//   the walls     level 5, with a walk along the top and towers at level 7
//   the courtyard level 3
//   the keep      terraces at 5 and 7, a roof at 9 and the great tower at
//                 B, which is 11, with the barred door
//
// Digits are terrace heights. A blank is open water or a solid prop.
import {survey,furnish} from '../dungeon/generator.mjs';
import {creatures,courtiers} from '../dungeon/bestiary.mjs';

export const scale=2;
const levels=[
 '         99BBBB99         ',
 '         99BBBB99         ',
 '       779999999977       ',
 ' 997   777777777777   799 ',
 ' 997555777777777777555799 ',
 ' 777335555555555555533777 ',
 ' 553335555555555555533355 ',
 ' 553333333333333333333355 ',
 ' 553335553333333355533355 ',
 ' 55 33555333  33355533 55 ',
 ' 55 33333333  33333333 55 ',
 ' 55 333333333333333333 55 ',
 ' 777333337773377733333777 ',
 ' 777533357771177755555777 ',
 ' 777511157771177755555777 ',
 '     111    11     5      ',
 '    1111    11     5      ',
 '  1111111 11111111 3 111  ',
 ' 111111111111111111111111 ',
 ' 112221111111111111122211 ',
 '  12221111111111111122211 ',
 '     1111111111111111     '
];
const stairs=[
 // The gate passage climbs into the courtyard, and the fallen wall is a ramp.
 'M14 M13','N14 N13','F15 F14','G15 G14','H15 H14',
 // The siege tower and the two knolls on the bank.
 'T19 T18','T18 T17','G20 F20','T20 U20',
 // Up to the wall-walk, then from the walk into each tower.
 'E13 E14','I13 I14','S13 S14','V13 V14',
 'E14 D14','I14 J14','R14 Q14','V14 W14','D9 C9','W9 X9','B12 B13','Y12 Y13','B7 B6','Y7 Y6',
 // The chapel and the barracks.
 'G11 G10','S11 S10',
 // Three terraces of the keep, and the north wall that joins it.
 'H8 H7','M8 M7','N8 N7','S8 S7','J6 J5','Q6 Q5','M4 M3','N4 N3','L3 L2','O3 O2','E5 D5','V5 W5','C6 C5','X6 X5'
];
const cables='F16 G16 H16 M16 N16 M17 N17 T17 T16';
const marks={'%':'K12 P12 E9 V11 J17 Q18 L6 O6','^':'B14 X14 K14 P14 B5 X5',r:'F14 G15 H14 F17 G17 E18','+':'M20'};
const home='M21',party=['K21','P21'],goal='M1';

// The garrison. watch is how near a hero may come before that guard leaves
// the post. Without it the whole castle would empty onto the bank at once.
const known=Object.fromEntries([...creatures,...courtiers].map(c=>[c.body,c]));
const guard=(key,at,body,name,max,power,watch,tactic,extra={})=>({...known[body],key,at,name,max,power,watch,affix:'',
 tactic:tactic+' Holds the post until a hero comes within '+watch+' squares or draws blood.',...extra});
const garrison=[
 guard('mire','M2','crownlessKnight','The Castellan',96,14,6,'His sweep takes a whole row. Move forward or back. He carries the key to the barred door.',{keeper:true}),
 guard('extra','M12','royalGuard','Gate Warden',54,12,7,'His halberd falls down 5 squares of one column. Spread out in the gate.'),
 guard('thorn','G13','candleHound','Kennel Hound',38,10,7,'It hunts whoever is weakest and leaves the square burning.'),
 guard('shade','K13','starReader','Tower Watcher',38,10,8,'Falling stars land on alternate squares. Read the pattern and step between them.'),
 guard('relict','T14','royalHerald','Wall Herald',46,10,7,'The horns blast a widening cone and heal the herald.'),
 guard('rook','S8','winterRook','Courtyard Rook',52,12,6,'It slides through its target to the far wall. Get off the line.'),
 guard('usher','H6','hollowUsher','Chapel Usher',40,9,6,'He mends and wards the others. Stop him first.'),
 guard('sentinel','Q4','royalGuard','Keep Warden',60,12,6,'His halberd falls down 5 squares of one column. Climb the other stair.')
];

const region=t=>{
 const {row,col,level}=t;
 if(row>=17)return level===2?'Siege camp':level===3?'Siege tower':'River bank';
 if(level===11)return 'Great tower';
 if(level===9)return col>=7&&col<=18?'Keep roof':'Watchtower';
 if(level===7)return col>=7&&col<=18&&row<=4?'Upper keep':row>=12&&col>=9&&col<=16?'Gate tower':'Corner tower';
 if(level===5){
  const inner=col>=5&&col<=20;
  return inner&&row<=6?'Keep terrace':inner&&row<=9?col<13?'Chapel roof':'Barracks roof':'Wall walk';
 }
 if(row>=13)return col>=12&&col<=13?'Gate passage':'Fallen wall';
 return level===1?'Causeway':'Courtyard';
};
const spans={M:'Drawbridge',N:'Drawbridge',T:'Boarding bridge'};

const freeze=Object.freeze,list=(a=[])=>freeze([...a]);
let made;
export function siegeBoard(){
 if(made)return made;
 const spawns=Object.fromEntries(garrison.map(g=>[g.key,g.at]));
 const raw=survey({home,spawns,levels,marks,stairs,sites:{[goal]:'Barred door'},types:{'.':'Flagstone',r:'Rubble'}});
 const {bridges,positions,cells}=furnish(raw,cables,t=>t.name==='Flagstone'?region(t):t.name,t=>spans[t.id[0]]||'Fallen wall');
 const cell=q=>positions[q],marked=glyph=>list(cells.filter(c=>c.glyph===glyph).map(c=>c.id));
 const controls=list([goal]);
 const chapter=freeze({id:'dungeon',dungeon:true,siege:true,act:5,number:1,element:'earth',title:'Harrow Keep',subtitle:'Castle siege',
  goal:'Defeat the Castellan, then open the barred door on the great tower.',
  tip:'Storm the drawbridge, climb the fallen wall to the west, or cross from the siege tower to the wall walk. Each guard holds a post until you come close.',opening:list()});
 made=freeze({...raw,id:'dungeon',revision:1,width:levels[0].length,height:levels.length,scale,boss:false,contract:false,
  dungeon:freeze({siege:true,seed:1,floor:12,limit:30,task:'vault',theme:'keep',shape:'castle',foes:freeze(garrison.map(freeze)),trial:null,
   clue:'',answer:list(),lit:list(),keeper:'mire'}),
  chapter,fronts:'CCRTRC',
  party:list(party),spawn:freeze({mara:home,ivo:party[0],sela:party[1],...spawns}),spawns:freeze(spawns),
  positions,cells,field:cells,cell,point:q=>cell(q)?.p,types:freeze(raw.types),plan:list(raw.plan),
  stairs:list(raw.stairs.map(list)),bridges,causeway:list(),ramps:list(),goals:controls,goal,controls,bells:controls,
  anchors:list(),sluices:list(),workers:list(),crossings:list(),relays:list(),conductors:list(),
  nests:list(),lanes:list(),charge:list(),evacuees:list(),lanterns:list(),pools:marked('~'),reeds:marked('r'),rune:marked('+')[0],
  seaLevels:list([.032,.137,.335]),oldIds:freeze({}),vista:undefined});
 return made;
}
