// Harrow Keep. One hand-drawn board, far larger than a hall under the river,
// so a castle fits on it at the figures' own scale. It climbs from the bank
// to the great tower, and every ward stands well above the last.
//
//   the bank        1, with the siege camp and the siege tower
//   the lower ward  3, behind a wall at 7 and towers at 10
//   the upper ward  7, behind an inner wall at 10 and gate towers at 12
//   the keep        a terrace at 11, the hall roof at 14, the great tower at 17
//
// Digits are terrace heights and letters go on from A, which is 10. A blank
// is open water or a solid prop. A flight of up to 2 is a stair. More is a ladder.
import {survey,furnish} from '../dungeon/generator.mjs';
import {creatures,courtiers} from '../dungeon/bestiary.mjs';
import {places} from './places.mjs';

export const scale=2;
const levels=[
 ' DDD     EEEEHHHHEEE  DDD ',
 ' DDD     EEEEHHHHEEE  DDD ',
 ' DDDBBBBBEEEEHHHHEEEBBDDD ',
 ' 9977777BBBBBBBBBBBB77799 ',
 ' 9977777BBBBBBBBBBBB77799 ',
 ' 997AAA777799997777777799 ',
 ' 997AAA7777777777AAAA7799 ',
 ' 997AAA7777777777AAAA7799 ',
 ' 997777777777777777777799 ',
 ' AAAAAAAACC77CCAAAAAAAAAA ',
 ' 773335555555555533333377 ',
 ' 773333333333333333333377 ',
 ' 773666333333333333555377 ',
 ' 77366633  33333333555377 ',
 ' 77333333  33333333333377 ',
 ' AAA333353333333353333AAA ',
 ' AAA733377AA22AA777777AAA ',
 ' AAA722277AA11AA777777AAA ',
 '     111    11     7      ',
 '     111    11     77     ',
 '      11    11     4      ',
 '  1111111111111111111111  ',
 ' 122211111111111111122211 ',
 ' 122211111111111111122211 ',
 '    111111111111111111    '
];
const stairs=[
 // The gate passage, the fallen wall, and the ladders up the siege tower.
 'M18 M17','N18 N17','M17 M16','N17 N16','F19 F18','G19 G18','H19 H18','F18 F17','G18 G17','H18 H17',
 'T22 T21','T21 T20','C22 C23','V22 V23','F24 E24','B23 C23',
 // The lower ward up to the front wall, and along it into the towers.
 'H16 I16','I16 I17','Q16 R16','R16 R17','J17 K17','Q17 P17','E17 D17','V17 W17','B15 B16','Y15 Y16',
 // Stable and smithy roofs.
 'F15 F14','T15 T14','S13 T13',
 // The long climb through the inner gate.
 'L12 L11','M12 M11','G12 G11','P12 P11','L11 L10','M11 M10',
 // The inner wall and the side walls.
 'F9 F10','U9 U10','I10 J10','P10 O10','B11 B10','Y11 Y10','B9 B10','Y9 Y10','D9 C9','W9 X9',
 // Chapel and barracks roofs.
 'H7 G7','Q8 R8','S9 S8',
 // The forebuilding, the keep, the hall roof and the great tower.
 'L7 L6','M7 M6','N6 N5','O6 O5','J4 J3','S4 S3','I3 J3','U3 T3','M2 N2','R2 Q2',
 'E3 D3','V3 W3','B4 B3','Y4 Y3','U4 U3'
];
const cables='F19 G19 H19 F20 G20 H20 G21 H21 M19 N19 M20 N20 M21 N21 T19';
const marks={'%':'K15 P13 E11 V11 J8 O9 L5 P5 K3','^':'B17 Y17 K18 P18 B1 Y1 J10 O10',r:'F18 G17 H18 F17 E16 I22','+':'I12'};
const home='M24',party=['K24','P24'],goal='O1';
// The siege works. Both stone throwers and the shut doors block their tiles.
const works={gate:['M18','N18'],own:'D23',enemy:'T5',cages:['W13','D7','X2'],oil:['M18','N18','M19','N19','M20','N20','M17','N17']};

// The garrison. watch is how near a hero may come before that guard leaves
// the post. Without it the whole castle would empty onto the bank at once.
const known=Object.fromEntries([...creatures,...courtiers].map(c=>[c.body,c]));
const guard=(key,at,body,name,max,power,watch,tactic,extra={})=>({...known[body],key,at,name,max,power,watch,affix:'',
 tactic:tactic+' Holds the post until a hero comes within '+watch+' squares or draws blood.',...extra});
const garrison=[
 guard('mire','P2','crownlessKnight','The Voivode',124,16,8,'His sweep takes a whole row. Move forward or back. He carries the key to the barred door.',{keeper:true}),
 guard('sentryWest','J18','tearGlass','West Sentry',36,10,12,'Its light falls down a whole column. Stand to one side of it.',{range:7}),
 guard('sentryEast','S18','graveHeron','East Sentry',36,10,12,'Hail lands on the diagonals of its target. Stand directly beside the marked square.',{range:7}),
 guard('oil','P17','crucibleEye','Oil Keeper',40,10,10,'Tips boiling oil over the gate on even rounds. Defeat the keeper to stop it.'),
 guard('extra','N15','royalGuard','Gate Warden',60,13,7,'His halberd falls down 5 squares of one column. Spread out in the gate.'),
 guard('thorn','G15','candleHound','Kennel Hound',44,11,8,'It hunts whoever is weakest and leaves the square burning.'),
 guard('gaoler','V12','ropePenitent','Gaoler',46,11,7,'The rope drags you toward him. Guard to hold your ground.'),
 guard('herald','O11','royalHerald','Ward Herald',48,11,7,'The horns blast a widening cone and heal the herald.'),
 guard('rook','M8','winterRook','Courtyard Rook',60,13,7,'It slides through its target to the far wall. Get off the line.'),
 guard('usher','F7','hollowUsher','Church Usher',46,11,7,'He mends and wards the others. Stop him first.'),
 guard('dancer','S7','wireDancer','Barracks Dancer',48,12,7,'She spins along her own row and column. Stand on a diagonal from her.'),
 guard('engineer','R5','anvilBeetle','Engine Beetle',56,12,7,'It charges its target and shakes every square around it. Leave the lane and the landing.'),
 guard('watcher','C3','starReader','Tower Watcher',46,12,10,'Falling stars land on alternate squares. Read the pattern and step between them.'),
 guard('sentinel','K4','royalGuard','Palace Warden',68,14,7,'His halberd falls down 5 squares of one column. Climb the other ladder.')
];

// The part of the castle that a tile belongs to. The scenery dresses each
// part in its own ground, and the tile card gives its name.
function part({row,col,level}){
 if(row>=18)return level>2?'engine':level===2?'camp':'bank';
 if(row>=16&&level<4)return col>9?'gate':'breach';
 if(row>=10){
  if(level===3)return 'yard';
  if(level===6)return 'stable';
  if(level===5)return row===10?'terrace':col>=19&&col<=21?'smithy':'steps';
  return level===7?'walk':'tower';
 }
 if(row===9)return level===7?'gate2':level===12?'tower':'walk';
 if(level===17)return 'great';
 if(level===14)return 'hall';
 if(level===13)return 'tower';
 if(level===11)return row===2?'walk':'keep';
 if(level===10)return col<8?'chapel':'barracks';
 if(level===9)return col>2&&col<23?'steps':'walk';
 return 'court';
}
const names={bank:'River bank',camp:'Siege camp',engine:'Siege tower',gate:'Gate passage',breach:'Fallen wall',yard:'Lower ward',stable:'Stable roof',
 smithy:'Smithy roof',terrace:'Rock terrace',steps:'Stair landing',walk:'Wall walk',tower:'Tower top',gate2:'Icon gate',great:'Great tower',hall:'Palace roof',
 keep:'Palace terrace',chapel:'Church roof',barracks:'Barracks roof',court:'Cathedral court'};
const spans={M:'Drawbridge',N:'Drawbridge',T:'Boarding bridge'};

const keep={title:'Harrow Keep',subtitle:'Castle siege',front:'CCRTRC',limit:40,keeper:'Voivode',taken:'Castle taken',scale,
 aim:'Defeat the Voivode, then open the barred door on the great tower.',
 tip:'Ram the shut gate, climb the fallen wall to the west, or take the siege tower onto the wall. Free the three captives and they fight for you. High ground adds 3 damage.',
 hint:'Ram the gate at M18, climb the fallen wall at F18, or take the ladder at T22.',climb:'Climb to the great tower and defeat the Voivode.',
 levels,stairs,cables,spans,span:'Fallen wall',marks,home,party,goal,door:'Barred door',works,guards:garrison,part,names,
 // Brick outside, limewash inside. The inner wall stands on the crag.
 brick:t=>t.row>=10||(t.col<3||t.col>22)&&t.row>2,crag:t=>t.level>=7&&t.row>=9&&t.row<11,
 // Round towers and the siege tower: x, z, radius and height. The camera looks past them.
 masses:[-1,1].flatMap(s=>[[s*2.02,5.55,1.1,4.35],[s*12.05,5.5,1.3,4.35],[s*12.35,-.2,1.12,3.6],[s*12.35,-6.4,1.12,4.5]]).concat([[7,7.1,1,3.6]]),
 peaks:[[2,15.5,-15.2],[-4.6,12.4,-14.5],[7,10.6,-14.1],[-11.6,11.2,-14.2],[11.6,11.2,-14.2]],size:[15.4,18.2,14.4],chamfer:2.3,table:2};
export const sites=Object.freeze({keep,...places});
export const placeOf=id=>Object.hasOwn(sites,id)?id:'keep';

const freeze=Object.freeze,list=(a=[])=>freeze([...a]);
const made={};
export function siegeBoard(id='keep'){
 id=placeOf(id);
 if(made[id])return made[id];
 const d=sites[id],{goal,home,party,works,limit}=d;
 const foes=d.guards.map(g=>Array.isArray(g)?guard(...g):g),spawns=Object.fromEntries(foes.map(g=>[g.key,g.at]));
 const raw=survey({home,spawns,levels:d.levels,marks:d.marks,stairs:d.stairs,sites:{[goal]:d.door},types:{'.':'Flagstone',r:'Rubble'}});
 // Every tile knows its part of the castle and what its walls are made of.
 const field=raw.field.map(t=>({...t,zone:d.part(t),brick:!!d.brick(t),crag:!!d.crag?.(t)}));
 const name={...names,...d.names};
 const {bridges,positions,cells}=furnish({...raw,field},d.cables,t=>t.name==='Flagstone'?name[t.zone]:t.name,t=>d.spans[t.id[0]]||d.span);
 const cell=q=>positions[q],marked=glyph=>list(cells.filter(c=>c.glyph===glyph).map(c=>c.id));
 const controls=list([goal]);
 const chapter=freeze({id:'dungeon',dungeon:true,siege:true,act:5,number:1,element:'earth',title:d.title,subtitle:d.subtitle,
  goal:d.aim,tip:d.tip,opening:list()});
 return made[id]=freeze({...raw,id:'dungeon',revision:1,width:d.levels[0].length,height:d.levels.length,...(d.scale?{scale:d.scale}:{}),boss:false,contract:false,
  dungeon:freeze({siege:true,place:id,reach:1.6,seed:1,floor:12,limit,task:'vault',theme:'keep',shape:'castle',foes:freeze(foes.map(freeze)),trial:null,
   clue:'',answer:list(),lit:list(),keeper:'mire',
   masses:freeze(d.masses||[]),
   words:freeze({keeper:d.keeper,hint:d.hint,climb:d.climb,taken:d.taken}),
   works:freeze({...works,gate:list(works.gate),cages:list(works.cages),oil:list(works.oil),flood:list(works.flood)})}),
  chapter,fronts:d.front,
  party:list(party),spawn:freeze({mara:home,ivo:party[0],sela:party[1],...spawns}),spawns:freeze(spawns),
  positions,cells,field:cells,cell,point:q=>cell(q)?.p,types:freeze(raw.types),plan:list(raw.plan),
  stairs:list(raw.stairs.map(list)),bridges,causeway:list(),ramps:list(),goals:controls,goal,controls,bells:controls,
  anchors:list(),sluices:list(),workers:list(),crossings:list(),relays:list(),conductors:list(),
  nests:list(),lanes:list(),charge:list(),evacuees:list(),lanterns:list(),pools:marked('~'),reeds:marked('r'),rune:marked('+')[0],
  seaLevels:list([.032,.137,.335]),oldIds:freeze({}),vista:undefined});
}
