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

// Aim when the round opens. The chosen strips are saved as ordinary
// intents, so the party can move, guard or light the last lamp before impact.
function tentacles(board,state,heroes){
 const {round}=state;
 const lanes=heroes.map(u=>board.cell(u.at)).filter(c=>c.kind!=='shelter').map(c=>c.col);
 const first=lanes.length?lanes[(round-2)%lanes.length]:[4,8,6][round%3];
 const columns=[first];
 if(round>=4){
  const next=lanes.find(col=>Math.abs(first-col)>1);
  // One clear lane between the blows, even if everyone stands together.
  columns.push(next??(first<6?first+3:first-3));
 }
 const power=round<4?10:round<7?12:14;
 return columns.map(col=>({cells:board.cells.filter(c=>c.col===col),power}));
}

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
   ' 12100013321',
   '  1000001231',
   ' 11000001221',
   ' 1110000012 ',
   '  110  122  '],
  paved:'F3 G3 H3 I3 J3 K3 G4 H4 I4 H5 I5 J5 I6 J6 K6 J7 K7 K8 B8 C8 B9 C9 D9 C10 D10 D3',
  marks:{'=':'D8 E8 F8 G8 H8 F7 F6','%':'D5 K7 E3',r:'C6 K4 I9 B6','+':'H4','^':'K3'},
  home:'C9',party:['B9','C10'],order:['D3','K6','F3'],sites:{D3:'Owl lamp',K6:'Heron lamp',F3:'Hen lamp'},answer:['K6','D3','F3'],
  clue:'The heron wakes first and the hen wakes last.',
  foes:[['Drowned Bell','G4',8],['Tear Glass','J8',8],['Grave Heron','J4',8],['Rope Penitent','F6',8]],
  hazard:{name:'Marsh gas',power:5,element:'fire',note:'Gas burns above open water. The boardwalk and the banks are safe.',
   tiles:(b,s)=>b.cells.filter(c=>c.kind==='water'&&(c.col*2+c.row+s.round*3)%5<2)},
  words:{group:'Icon lamps lit',solve:'Every icon lamp is lit'},
  goal:'Light the three icon lamps in order, then clear the marsh.',tip:'Standing in water leaves you wet. Stay on the boardwalk to keep dry.'+shell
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
  foes:[['Grave Heron','I6',9],['Bone Ploughman','E6',9],['Candle Hound','J8',9],['Drowned Bell','E4',9],['Wire Dancer','I2',9]],
  hazard:{name:'Falling boughs',power:5,element:'earth',note:'Old branches come down on the marked squares.',
   tiles:(b,s)=>b.cells.filter(c=>c.kind!=='water'&&(c.col+2*c.row+s.round*3)%6===0)},
  goal:'Drive every enemy off the hill.',tip:'Blows from higher ground hit harder. Cross the stream by the log bridge, or wade it further down.'
 },
 desert:{
  title:'The Buried King',kind:'Desert ruins',task:'vault',element:'fire',fronts:'HCHHCH',limit:20,
  map:[
   ' cceeeeeedd ',
   ' c3eeee5554 ',
   'b23455555566',
   '123345554456',
   '1223 3443 45',
   '11222 332234',
   '1112222222b3',
   ' 1001122112 ',
   ' 100111c111 ',
   '  111 1111  '],
  paved:'E3 F3 G3 H3 I3 H2 I2 J2 F4 G4 H4 E4 G5 H5 F5 G6 H6 G7 H7 F7 G8 H8 F8 F9 G9 G10 K2 J3 D3 I4 K3 L3 L4',
  marks:{'%':'I8 D6 H5',r:'K4 B6 J7 J9','+':'G7','^':'L3'},
  home:'F9',party:['E9','G10'],sites:{H2:'Church door'},
  foes:[['Anvil Beetle','H3',10],['Tithe Taker','L4',10,'keeper'],['Crucible Eye','I3',8],['Candle Hound','I6',9],['Bone Ploughman','C5',9]],
  hazard:{name:'Sand squall',power:6,element:'earth',note:'The squall blows across the ruins in diagonal bands.',
   tiles:(b,s)=>b.cells.filter(c=>(c.col-c.row+3*s.round+60)%7===0)},
  goal:'Take the key from the Tithe Taker, then open the church door at H2.',tip:'The Tithe Taker counts coins at the sun altar on the east ridge. Climb the dunes or take the church steps to reach the ridge.'
 },
 bloom:{
  title:'The Gullet Lily',kind:'Sunken orchard',task:'rout',element:'earth',fronts:'CCRCRC',limit:18,
  map:[
   '   a     a  ',
   ' 54321012345',
   ' 43211111234',
   ' 32111111123',
   ' 21111111112',
   ' 11111111111',
   ' 21111111112',
   ' 32111111123',
   ' 33211111233',
   ' 33321012333'],
  paved:'B2 C2 K2 L2 B3 C3 D3 J3 K3 L3 C4 D4 E4 I4 J4 K4 D5 E5 F5 G5 H5 I5 J5 C6 D6 E6 F6 G6 H6 I6 J6 K6 D7 E7 F7 G7 H7 I7 J7 C8 D8 E8 I8 J8 K8 B9 C9 D9 J9 K9 L9 B10 C10 K10 L10',
  marks:{'%':'C6 K6',r:'B6 L6 F2 H10','+':'G8','^':'C3 K3 C9 K9'},
  home:'B10',party:['B2','L2','L10'],sites:{G6:'Lily heart'},
  foes:[['Gullet Lily','G6'],['West leaf','D6'],['East leaf','J6']],
  hazard:{name:'Spiked roots',element:'earth',note:'Move off the cracks before the roots erupt. Toxic pollen damages heroes in the gold clouds at the end of the round.'},
  goal:'Kill the Gullet Lily at G6.',tip:'Cut a leaf to stop its sweep. The mouth can swallow one hero for up to two turns. Deal 12 damage to the heart to free them early.'
 },
 ship:{
  title:'The Pale Galleon',kind:'Ghost ship',task:'braziers',element:'storm',fronts:'RCRTRC',limit:22,
  map:[
   '   ec    5fg',
   ' 65533333567',
   '665543434567',
   ' 65533333567',
   '   533233567',
   ' 23b2111 123',
   '12321111 233',
   '112 001122b ',
   ' 11200111221',
   '  121 1121  '],
  paved:'J1 B2 C2 D2 E2 F2 G2 H2 I2 J2 K2 L2 A3 B3 C3 D3 E3 F3 G3 H3 I3 J3 K3 L3 B4 C4 D4 E4 F4 G4 H4 I4 J4 K4 L4 D5 E5 F5 G5 H5 I5 J5 K5 L5',
  marks:{'%':'C7 I9 E2',r:'B9 K7 H7 D10','+':'G7','^':'B3'},
  home:'G9',party:['H9','G10'],order:['C4','F2','K3','L6'],sites:{C4:'Bow lantern',F2:'Mast lantern',K3:'Stern lantern',L6:'Reef lantern'},
  foes:[['Crownless Knight','G4',9],['Rope Penitent','E4',8],['Soot Wraith','I4',8],['Tear Glass','J3',8],['Drowned Bell','J8',8]],
  hazard:{name:'Octopus slam',element:'ice',endsOnSolve:true,strikes:tentacles,
   note:'From round 2 the octopus aims down a column, even on the reef. From round 4 it strikes twice. Move off the marks or take shelter. Four lights drive it away.'},
  words:{group:'Lanterns lit',solve:'The octopus lets go'},
  goal:'Light all four lanterns to drive off the octopus, then clear the ship.',tip:'Lighting a lantern also turns over the lanterns next to it in the list.'+shell
 }
};
export const playable=freeze(Object.keys(battles));
// What the list of battles says about each one.
const aims={
 bloom:'Dodge the spiked roots and cut your companions out of a giant lily.',
 swamp:'Light three icon lamps in the right order under the chapel on hen’s legs.',
 forest:'Climb past the waterfall and drive five enemies away from the stag’s shrine.',
 desert:'Win the key on the east ridge, then open the church in the sand.',
 ship:'Light four lanterns on a ghost ship to make the octopus let go.'
};
export const fields=freeze(Object.fromEntries(playable.map(id=>[id,freeze({title:battles[id].title,subtitle:battles[id].kind,aim:aims[id]})])));

const lilyParts={
 'Gullet Lily':{body:'gulletLily',max:106,power:8,range:2,technique:'Swallow',tactic:'Guard or step out of the jaws. Destroy this heart to end the battle.'},
 'West leaf':{body:'westLeaf',max:23,power:8,range:8,technique:'Leaf scythe',tactic:'Cuts across the western steps. Sever it to stop the sweep.'},
 'East leaf':{body:'eastLeaf',max:23,power:8,range:8,technique:'Leaf scythe',tactic:'Cuts across the eastern steps. Sever it to stop the sweep.'}
};
const roster=foes=>foes.map(([title,,threat,gift],i)=>{
 if(Object.hasOwn(lilyParts,title))return freeze({name:title,key:keys[i],element:'earth',move:0,close:true,affix:'',...lilyParts[title]});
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
 const chapter=freeze({id:'dungeon',dungeon:true,diorama:id,act:5,number:1,element:d.element,title:d.title,subtitle:d.kind,goal:d.goal,
  tip:(d.clue?'The stone reads: “'+d.clue+'” ':'')+d.tip+' '+d.hazard.name+': '+d.hazard.note,opening:list()});
 const board=freeze({...raw,id:'dungeon',revision:1,width,height,aperture:.32,boss:false,contract:false,
  dungeon:freeze({seed:1,floor:1,diorama:id,task:d.task,theme:'crypt',shape:id,foes:list(foes),trial:null,limit:d.limit,hazard:freeze(d.hazard),words:freeze({taken:'Battle won',...d.words}),
   clue:d.clue??'',answer:list(d.answer),lit:list(d.lit),keeper:keys[d.foes.findIndex(f=>f[3]==='keeper')]??''}),
  solids:list(solids),chapter,fronts:d.fronts,party:list(d.party),spawn:freeze({mara:d.home,ivo:d.party[0],sela:d.party[1],...(d.party[2]?{guest:d.party[2]}:{}),...spawns}),spawns:freeze(spawns),
  positions,cells,field:cells,cell,point:q=>cell(q)?.p,types:freeze(raw.types),plan:list(raw.plan),stairs:list(raw.stairs.map(list)),
  bridges:list(cells.filter(c=>c.kind==='bridge').map(c=>c.id)),causeway:list(),ramps:list(),goals:controls,goal:controls.at(-1),controls,bells:controls,
  anchors:list(),sluices:list(),workers:list(),crossings:list(),relays:list(),conductors:list(),nests:list(),lanes:list(),charge:list(),evacuees:list(),lanterns:list(),
  pools:marked('~'),reeds:marked('r'),rune:marked('+')[0],seaLevels:list([.032,.137,.335]),oldIds:freeze({}),vista:[0,6.6,-6.3]});
 boards.set(id,board);
 return board;
}
