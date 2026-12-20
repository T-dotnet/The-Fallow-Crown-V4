// The four elemental surveys. A digit is a landing in steps of .38, zero
// sits at the waterline and a dash is open space outside the walkable grid.
// Ascents are explicit. Neighbours separated by a cliff can exchange arrows
// across that edge, but only a staircase or a ramp carries a walking figure.
import {buildRoadBoard} from '../shrine/road-board.mjs';
import {villages} from './village-maps.mjs';
import {heroicSurveys} from '../v3/heroic/boards.mjs';

const surveys={
 quarry:{
  home:'C10',party:['B10','D10'],spawns:{mire:'I6',extra:'F2',thorn:'C6'},
  sites:{J8:'Lower fault',C5:'Chalk fault',J2:'Crown fault'},
  types:{'.':'Chalk bench',r:'Quartz scree'},
  levels:[
   '--------8888-',
   '----66668888-',
   '--666666---7-',
   '-5555-----66-',
   '-55544444-65-',
   '--5----44444-',
   '--4---333333-',
   '--22223--33--',
   '-1111111111--',
   '11111---11---',
   '-11----------'
  ],
  marks:{'^':'K1 D3 K4','%':'D8 H6 L5',r:'G3 F5 H7 I9','+':'F8'},
  ramps:['J9 J8','H2 I2'],
  stairs:['D9 D8','F9 F8','F8 G8','C8 C7','C7 C6','H7 H6','K7 K6','L6 L5',
   'L5 L4','L4 L3','L3 L2','E5 D5','E5 E4','C4 C3','E4 E3']
 },
 rimeway:{
  home:'C9',party:['B9','D9'],spawns:{mire:'D4',extra:'J3',thorn:'J7'},
  sites:{C4:'West sluice',K7:'East sluice',B2:'West ice cutter',L3:'East ice cutter'},
  types:{'.':'Glacier bank','~':'Meltwater','=':'Ice crossing',r:'Hoarfrost'},
  levels:[
   '-44-------33-',
   '-4441----133-',
   '-22110--01111',
   '-22110000111-',
   '-1110----111-',
   '1111----01133',
   '1111000011133',
   '-1110--01111-',
   '-111---0111--',
   '--11----11---'
  ],
  marks:{'^':'C1 L1 M6','%':'B5 J4 K8',r:'E3 D6 I8 L5','+':'C7'},
  crossings:['F4 G4 H4 I4','E7 F7 G7 H7'],
  stairs:['B5 B4','C5 C4','D4 C4','D3 C3','B3 B2','C3 C2',
   'J2 K2','K3 K2','L3 L2','L5 L6','K7 L7','L8 L7']
 },
 stormlift:{
  home:'G10',party:['F10','H10'],spawns:{mire:'D5',extra:'J5',thorn:'G3'},
  sites:{G8:'Lower relay',C5:'West relay',K5:'East relay',G2:'Grounded hoist'},
  types:{'.':'Basalt platform','=':'Cable walk',r:'Loose wire'},
  levels:[
   '-----777-----',
   '----57775----',
   '--555555555--',
   '-553--5--355-',
   '-33333333333-',
   '-333--3--333-',
   '--3--333--3--',
   '--333333333--',
   '----11111----',
   '-----111-----',
   '------1------'
  ],
  marks:{'^':'F1 H1 B4 L4','%':'B6 L6 G9',r:'D6 J6','+':'G5'},
  cables:'D3 E3 I3 J3 G4 E5 F5 H5 I5 G6 C7 K7 D8 E8 I8 J8',
  conductors:'C3 G5 K3 C8 K8',
  stairs:['F9 F8','G9 G8','H9 H8','C5 C4','K5 K4','D4 C4','J4 K4','G5 G4',
   'E2 F2','I2 H2','F3 F2','G3 G2','H3 H2']
 },
 firebird:{
  home:'H10',party:['F10','J10'],
  spawns:{boss:'H3',left:'G3',right:'I3',sun:'C5',crescent:'M5',star:'H7'},
  sites:{C5:'Sun nest',M5:'Crescent nest',H7:'Star nest'},
  types:{'.':'Volcanic tuff','~':'Tidal spillway',r:'Banked ash'},
  levels:[
   '-----66666-----',
   '---666666666---',
   '--44666666644--',
   '--44443434444--',
   '-4444023204444-',
   '--44012221044--',
   '--44322222344--',
   '--44321112344--',
   '---331111133---',
   '----1111111----',
   '------111------'
  ],
  marks:{'^':'D3 L3 B5 N5','%':'D7 L7 F9 J9',r:'F4 J4 E8 K8','+':'H9'},
  lanes:['G4 G5 G6 G7 G8 G9 G10','H4 H5 H6 H7 H8 H9 H10 H11','I4 I5 I6 I7 I8 I9 I10'],
  stairs:['E10 E9','K10 K9','F9 E9','J9 K9','D9 D8','L9 L8','E8 D8','K8 L8',
   'F8 E8','J8 K8','F7 E7','J7 K7','E7 D7','K7 L7','G8 F8','I8 J8',
   'G8 G7','H8 H7','I8 I7','F6 F7','J6 J7','F6 G6','J6 I6',
   'H6 H5','G5 H5','I5 H5','G5 G4','I5 I4','H5 H4','G4 H4','I4 H4',
   'G4 F4','I4 J4','D3 E3','L3 K3','D3 D2','L3 L2',
   'E4 E3','F4 F3','H4 H3','J4 J3','K4 K3']
 }
};

export const ids=Object.freeze(Object.keys(surveys));
export const villageIds=Object.freeze(Object.keys(villages));
const kinds={'.':'stone','%':'shelter','^':'lookout','+':'rune','~':'water','=':'bridge',r:'reeds','*':'beacon','!':'beacon'};
const freeze=Object.freeze,list=(a=[])=>freeze([...a]);
const words=s=>list(s?s.split(' '):[]),rows=(a=[])=>list(a.map(words));
const cache=new Map();

export function board(id,heroic=false){
 const contract=villageIds.includes(id);
 const lord=heroic===true&&Object.hasOwn(heroicSurveys,id);
 if(!lord&&!contract&&!ids.includes(id))throw new RangeError('Unknown lantern encounter '+id);
 const key=lord?'heroic:'+id:id;
 if(cache.has(key))return cache.get(key);
 const d=lord?heroicSurveys[id]:contract?villages[id]:surveys[id],boss=lord||id==='firebird',width=d.levels[0].length,height=d.levels.length;
 const goals=list(Object.keys(d.sites)),goal=goals.at(-1);
 const controls=goals,ramps=rows(d.ramps),crossings=rows(d.crossings),lanes=rows(d.lanes);
 const marks={...d.marks};
 if(crossings.length)marks['=']=crossings.flat().join(' ');
 const raw=buildRoadBoard(id,{...d,levels:d.levels.map(s=>s.replaceAll('-',' ')),
  marks,stairs:[...d.stairs,...(d.ramps??[])],goals,goal,names:d.sites,
  object:d.sites[goal],centre:[(width-1)/2,(height-1)/2]});
 const causeway=list(raw.causeway),bridges=list([...causeway,...words(d.cables)]);
 const positions=Object.create(null);
 const cells=list(raw.field.map(t=>{
  const glyph=t.kind,kind=bridges.includes(t.id)?'bridge':kinds[glyph];
  return positions[t.id]=freeze({...t,glyph,kind,name:kind==='bridge'?d.types['=']:t.name,
   p:list([t.x,t.y,t.z]),edges:list(t.edges),links:list(t.links)});
 }));
 freeze(positions);
 const cell=key=>positions[key],marked=glyph=>list(cells.filter(c=>c.glyph===glyph).map(c=>c.id));
 const party=list(d.party),spawn=freeze({mara:d.home,ivo:party[0],sela:party[1],...d.spawns});
 const anchors=id==='quarry'?controls:list(),sluices=id==='rimeway'?list(controls.slice(0,2)):list();
 const workers=id==='rimeway'?list(controls.slice(2)):list(),relays=id==='stormlift'?list(controls.slice(0,3)):list();
 const map=freeze({...raw,revision:1,width,height,boss,contract,party,spawn,spawns:freeze(d.spawns),
  ...(lord?{heroic:true,dais:list(['F4','G4','H4'])}:{}),
  ...(d.races?{races:rows(d.races),wheels:list(controls.slice(0,2)),ferries:list()}:{}),
  ...(contract?{apprentices:id==='kiln'?list(controls.slice(0,-1)):list(),cargo:rows(d.cargo)}:{}),
  positions,cells,field:cells,cell,point:key=>cell(key)?.p,types:freeze(raw.types),plan:list(raw.plan),
  stairs:list(raw.stairs.map(list)),bridges,causeway,ramps,goals,controls,bells:controls,
  anchors,sluices,workers,crossings,relays,hoist:relays.length?goal:undefined,conductors:words(d.conductors),
  nests:id==='firebird'?goals:list(),lanes,charge:list(lanes.flat()),evacuees:list(),lanterns:list(),
  pools:marked('~'),reeds:marked('r'),rune:marked('+')[0],seaLevels:list([.032,.137,.335]),oldIds:freeze({})});
 cache.set(key,map);
 return map;
}
