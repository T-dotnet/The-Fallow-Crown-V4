// Battles on hills cut out of the land. Every square is a column of
// ground at its own height. One step up or down can be walked. More is a cliff.
import {buildRoadBoard} from '../../shrine/road-board.mjs';
import {creatures} from '../../dungeon/bestiary.mjs';

export const middle=[5.5,5.2];
const freeze=Object.freeze,list=(a=[])=>freeze([...a]);
const kinds={'.':'stone','%':'shelter','^':'lookout','+':'rune','~':'water','=':'bridge',r:'reeds','*':'beacon','!':'beacon'};
const shell=' Until then every enemy wears a shell that takes a third off all damage. After round 10 the shells crumble on their own.';
const keys=['mire','extra','thorn','shade','relict'];
const name=(col,row)=>String.fromCharCode(65+col)+(row+1);

// A digit is a square to stand on, a letter is ground that carries scenery.
// Both give the height in steps, so 'c' is as high as 3. A space is open water.
// Foes are [creature, tile, threat, gift]. Threat is the dungeon floor whose
// strength they borrow.
const battles={
 swamp:{
  title:'Grandmother’s Island',kind:'Swamp',task:'sigils',element:'ice',fronts:'RCCRTC',limit:22,
  map:[
   '  dd eeeeee ',
   ' bcd3eeeeee4',
   ' b2334555554',
   '1c223344543 ',
   '11b200344321',
   ' 11100013221',
   '  1000001121',
   ' 11000001111',
   ' 1110000011 ',
   '  110  111  '],
  paved:'F3 G3 H3 I3 J3 K3 G4 H4 I4 H5 I5 J5 I6 J6 K6 J7 K7 K8 B8 C8 B9 C9 D9 C10 D10 D3',
  marks:{'=':'D8 E8 F8 G8 H8 F7 F6','%':'D5 K7 E3',r:'C6 K4 I9 B6','+':'H4','^':'K3'},
  home:'C9',party:['B9','C10'],order:['D3','K6','F3'],sites:{D3:'Owl post',K6:'Heron post',F3:'Hen post'},answer:['K6','D3','F3'],
  clue:'The heron wakes first and the hen wakes last.',
  foes:[['Drowned Bell','G4',8],['Tear Glass','J8',8],['Grave Heron','J4',8],['Rope Penitent','F6',8]],
  hazard:{name:'Marsh gas',power:5,element:'fire',note:'Gas burns above open water. The boardwalk and the banks are safe.',
   tiles:(b,s)=>b.cells.filter(c=>c.kind==='water'&&(c.col*2+c.row+s.round*3)%5<2)},
  words:{group:'Skull posts lit',solve:'Every skull post lights'},
  goal:'Light the three skull posts in order, then clear the marsh.',tip:'Standing in water leaves you wet. Stay on the boardwalk to keep dry.'+shell
 },
 forest:{
  title:'The Stag Gate',kind:'Forest',task:'rout',element:'earth',fronts:'CRCCRC',limit:18,
  map:[
   '  effffffe  ',
   ' d4566665dc ',
   ' 3455555544c',
   'c34444344433',
   '222333 33332',
   'b22232 33222',
   ' 122222222a ',
   ' 11122001221',
   '  1111001111',
   '  a111001a  '],
  paved:'D2 E2 F2 G2 H2 I2 D3 E3 F3 H3 I3 E4 F4 D4 H4 D5 E5 E6 E7 F7 H7 I7 I6 I5 I4 E8 D9 E9 D10 E10 J8 J9',
  spans:'G7',
  marks:{'~':'G3 G4','%':'E5 J6 D7',r:'B4 K5 C8 I9','+':'I7','^':'E2 H2'},
  home:'E9',party:['D9','E10'],sites:{F2:'Stag gate'},
  foes:[['Grave Heron','I6',9],['Bone Ploughman','E6',9],['Candle Hound','J8',9],['Drowned Bell','E4',9],['Winter Rook','I2',9]],
  hazard:{name:'Falling boughs',power:5,element:'earth',note:'Old branches come down on the marked squares.',
   tiles:(b,s)=>b.cells.filter(c=>c.kind!=='water'&&(c.col+2*c.row+s.round*3)%6===0)},
  goal:'Drive every enemy off the hill.',tip:'Blows from higher ground hit harder. Cross the stream by the log bridge, or wade it further down.'
 },
 desert:{
  title:'The Buried King',kind:'Desert ruins',task:'vault',element:'fire',fronts:'HCHHCH',limit:20,
  map:[
   ' cceeeeeedd ',
   ' c3eeee5554 ',
   'b23455555544',
   '123345554433',
   '1223 3443 32',
   '11222 332221',
   '1112222222b1',
   ' 1001122111 ',
   ' 100111c111 ',
   '  111 1111  '],
  paved:'E3 F3 G3 H3 I3 H2 I2 J2 F4 G4 H4 E4 G5 H5 F5 G6 H6 G7 H7 F7 G8 H8 F8 F9 G9 G10 K2 J3 D3 I4',
  marks:{'%':'I8 D6 H5',r:'K4 B6 J7 J9','+':'G7','^':'J2'},
  home:'F9',party:['E9','G10'],sites:{F3:'Tomb door'},
  foes:[['Anvil Beetle','G4',9,'keeper'],['Tithe Taker','J4',8],['Crucible Eye','H2',8],['Candle Hound','I6',9],['Bone Ploughman','C5',9]],
  hazard:{name:'Sand squall',power:6,element:'earth',note:'The squall blows across the ruins in diagonal bands.',
   tiles:(b,s)=>b.cells.filter(c=>(c.col-c.row+3*s.round+60)%7===0)},
  goal:'Defeat the tomb guard, then open the door at F3.',tip:'The Anvil Beetle carries the key. The door is under the fallen king’s chin.'
 },
 orangery:{
  title:'The Winter Orangery',kind:'Biodome',task:'braziers',element:'fire',fronts:'NCNCNC',limit:22,
  map:[
   '   deeeed   ',
   '  3444444c  ',
   ' 234d44d443 ',
   ' 2334334332 ',
   '122331133221',
   '112221122211',
   'a11222222111',
   ' 1111221111 ',
   ' 11b1111b11 ',
   '  11111111  '],
  paved:'D2 E2 F2 G2 H2 I2 F3 G3 E4 H4 E5 H5 E6 H6 D6 I6 E7 F7 G7 H7 F8 G8 F9 G9 F10 G10',
  marks:{'~':'F4 G4 F5 G5 F6 G6','%':'D7 I7 C5',r:'K5 C4 B6 J9','+':'F8','^':'G2'},
  home:'F9',party:['E10','G10'],order:['C6','F3','J4','I6'],lit:['F3'],sites:{C6:'West stove',F3:'Garden stove',J4:'East stove',I6:'Door stove'},
  foes:[['Winter Rook','G3',9],['Candle Hound','E5',8],['Wire Dancer','I3',8],['Tithe Taker','H6',8]],
  hazard:{name:'Falling glass',power:6,element:'ice',note:'The frost lifts panes out of the dome over the marked squares.',
   tiles:(b,s)=>b.cells.filter(c=>c.row<7&&(c.col*2+c.row+s.round*3)%7===0)},
  words:{group:'Stoves lit',solve:'Every stove burns at once'},
  goal:'Light all four stoves, then clear the garden.',tip:'Touching a stove also turns over the stoves next to it in the list.'+shell
 },
 tide:{
  title:'The Tide Garden',kind:'Biodome',task:'plates',element:'ice',fronts:'RCRTRC',limit:22,
  map:[
   '  cdeeeeed  ',
   ' c3455555d4 ',
   ' 2345555443 ',
   'b22344444332',
   '11200334 221',
   '110000223321',
   ' 10000012221',
   ' 111001111b ',
   '  1111 1111 ',
   '   111  11  '],
  paved:'E2 F2 G2 H2 I2 F3 G3 E3 H3 G4 H4 F4 F5 G5 H5 G6 H6 I6 J6 H7 D9 E9 E10 D8 E8',
  marks:{'%':'I4 C8 I8',r:'C5 K4 K7 J9','+':'G5','^':'H2'},
  home:'E9',party:['D9','F9'],sites:{C4:'Shell plate',K6:'Coral plate'},
  foes:[['Drowned Bell','G4',9],['Tear Glass','I6',8],['Grave Heron','D4',8],['Bellows Golem','J7',8]],
  hazard:{name:'Rip current',power:6,element:'ice',note:'The current runs along two rows of the garden.',
   tiles:(b,s)=>b.cells.filter(c=>c.row%5===(s.round*2)%5&&c.level<4)},
  words:{group:'Plates held',item:'plate',solve:'The shell opens'},
  goal:'Hold both plates at once, then clear the garden.',tip:'One plate is on each side of the lagoon, so the company has to split up.'+shell
 },
 moon:{
  title:'The Moon Garden',kind:'Biodome',task:'sigils',element:'storm',fronts:'CNCCNC',limit:22,
  map:[
   ' cc eeee dd ',
   ' c33455543c ',
   ' 2345665432 ',
   'a22345543322',
   '1122344322b1',
   '111223322111',
   '211 2222 112',
   ' 221122112a ',
   ' 3211111123 ',
   '  211  112  '],
  paved:'F2 G2 H2 E3 F3 G3 H3 F4 G4 F5 G5 F6 G6 E7 F7 G7 H7 F8 G8 F9 G9 E4 H4',
  marks:{'%':'E8 H6 C6',r:'D5 J6 B7 I9','+':'F8','^':'F3'},
  home:'F9',party:['E9','G9'],order:['D3','I3','K7'],sites:{D3:'Moth stone',I3:'Owl stone',K7:'Moon stone'},answer:['I3','K7','D3'],
  clue:'The owl calls the moon, and the moth comes last.',
  foes:[['Star Reader','G4',9],['Soot Wraith','H3',8],['Rope Penitent','E5',8],['Tear Glass','J5',8]],
  hazard:{name:'Falling stars',power:6,element:'storm',note:'A star falls on each marked square.',
   tiles:(b,s)=>b.cells.filter(c=>(c.col*3+c.row*5+s.round*4)%11===0)},
  words:{group:'Stones awake',solve:'The three stones answer'},
  goal:'Wake the three stones in order, then clear the garden.',tip:'A wrong stone shocks whoever touched it and puts the others back to sleep.'+shell
 }
};
export const playable=freeze(Object.keys(battles));

const roster=foes=>foes.map(([title,,threat,gift],i)=>{
 const c=creatures.find(c=>c.name===title),tier=Math.floor((threat-1)/5),step=(threat-1)%5;
 return freeze({...c,key:keys[i],affix:'',max:Math.round((c.max+Math.max(0,tier-c.depth)*6)*(1.4+.05*(threat-1))),
  power:c.power+3+2*tier+Math.floor(step/2)-(c.depth>tier?1:0),...(gift==='keeper'?{keeper:true}:{})});
});
const boards=new Map();
export function dioramaBoard(id){
 if(!Object.hasOwn(battles,id))id=playable[0];
 if(boards.has(id))return boards.get(id);
 const d=battles[id],width=d.map[0].length,height=d.map.length,at=(c,r)=>d.map[r]?.[c]??' ';
 const step=(c,r)=>/\d/.test(at(c,r))?+at(c,r):NaN,stairs=[],solids=[];
 for(let r=0;r<height;r++)for(let c=0;c<width;c++){
  const g=at(c,r);
  if(/[a-z]/.test(g)){const level=g.charCodeAt(0)-96;solids.push(freeze({id:name(c,r),col:c,row:r,level,x:c-middle[0],y:.102+.38*level,z:r-middle[1]}))}
  for(const [x,y] of [[c+1,r],[c,r+1]]){
   const a=step(c,r),b=step(x,y);
   if(Math.abs(a-b)===1&&Math.max(a,b)>1)stairs.push(a<b?name(c,r)+' '+name(x,y):name(x,y)+' '+name(c,r));
  }
 }
 const foes=roster(d.foes),spawns=Object.fromEntries(d.foes.map(([,q],i)=>[keys[i],q])),controls=list(d.order??Object.keys(d.sites));
 // The engine calls every one of these boards a dungeon hall.
 const raw=buildRoadBoard('dungeon',{levels:d.map.map(row=>row.replace(/[a-z]/g,' ')),marks:d.marks,stairs,home:d.home,goals:controls,goal:controls.at(-1),
  spawns,names:d.sites,object:d.sites[controls.at(-1)],centre:middle,types:{'.':'Ground','~':'Shallows',r:'Rough ground','=':'Boardwalk'}});
 const spans=new Set(d.spans?.split(' ')),paved=new Set(d.paved.split(' ')),positions=Object.create(null);
 const cells=list(raw.field.map(t=>{
  const kind=spans.has(t.id)?'bridge':kinds[t.kind];
  return positions[t.id]=freeze({...t,glyph:t.kind,kind,paved:paved.has(t.id),name:spans.has(t.id)?'Bridge':t.name,p:list([t.x,t.y,t.z]),edges:list(t.edges),links:list(t.links)});
 }));
 freeze(positions);
 const cell=q=>positions[q],marked=glyph=>list(cells.filter(c=>c.glyph===glyph).map(c=>c.id));
 const chapter=freeze({id:'dungeon',dungeon:true,place:id,act:5,number:1,element:d.element,title:d.title,subtitle:d.kind,goal:d.goal,
  tip:(d.clue?'The stone reads: “'+d.clue+'” ':'')+d.tip+' '+d.hazard.name+': '+d.hazard.note,opening:list()});
 const board=freeze({...raw,id:'dungeon',revision:1,width,height,aperture:.45,boss:false,contract:false,
  dungeon:freeze({seed:1,floor:1,place:id,task:d.task,theme:'crypt',shape:id,foes:list(foes),trial:null,limit:d.limit,hazard:freeze(d.hazard),words:freeze(d.words??{}),
   clue:d.clue??'',answer:list(d.answer),lit:list(),keeper:''}),
  solids:list(solids),chapter,fronts:d.fronts,party:list(d.party),spawn:freeze({mara:d.home,ivo:d.party[0],sela:d.party[1],...spawns}),spawns:freeze(spawns),
  positions,cells,field:cells,cell,point:q=>cell(q)?.p,types:freeze(raw.types),plan:list(raw.plan),stairs:list(raw.stairs.map(list)),
  bridges:list(cells.filter(c=>c.kind==='bridge').map(c=>c.id)),causeway:list(),ramps:list(),goals:controls,goal:controls.at(-1),controls,bells:controls,
  anchors:list(),sluices:list(),workers:list(),crossings:list(),relays:list(),conductors:list(),nests:list(),lanes:list(),charge:list(),evacuees:list(),lanterns:list(),
  pools:marked('~'),reeds:marked('r'),rune:marked('+')[0],seaLevels:list([.032,.137,.335]),oldIds:freeze({}),vista:[0,6.6,-6.3]});
 boards.set(id,board);
 return board;
}
