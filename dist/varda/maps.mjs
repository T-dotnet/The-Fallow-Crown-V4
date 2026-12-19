// A Queen for an Hour. Chart first, scenery second. The same landings are
// used for movement, target previews and the stonework under each figure.
// Digits give the height of a terrace, 0 is a shoal and a blank is a drop.
// Narrow stairs are built only along the surveyed edges of the higher banks.
import {buildRoadBoard} from '../shrine/road-board.mjs';

const surveys={
 feast:{
  home:'G9',party:['F9','H9'],spawns:{mire:'F4',extra:'I3',thorn:'K6'},
  sites:{B4:'Gilders’ gate',L4:'Founders’ gate'},
  types:{'.':'Painted limestone','~':'Rain pool',r:'Rush mat'},
  levels:[
   '    33333    ',
   '  333333333  ',
   ' 33111111133 ',
   ' 33110001133 ',
   ' 11110001111 ',
   '1111111111111',
   ' 11111111111 ',
   '  331111133  ',
   '  33 111 33  ',
   '      1      '
  ],
  marks:{'^':'D2 J2','%':'C6 K7',r:'D4 J4 E7 I7','+':'G6','=':'G4 G5'},
  stairs:['E3 E2','I3 I2','D3 C3','J3 K3','B5 B4','L5 L4','D7 D8','J7 J8']
 },
 witness:{
  home:'C9',party:['B9','C10'],spawns:{mire:'E4',extra:'J2',thorn:'I6'},
  sites:{G4:'Rent ledger'},
  types:{'.':'Council steps','~':'Reflecting pool',r:'Scattered deeds'},
  levels:[
   '    55555    ',
   '  555555555  ',
   ' 33333333333 ',
   ' 33333333333 ',
   ' 33111111133 ',
   ' 11110001111 ',
   ' 11110001111 ',
   '1111111111111',
   '1111     1111',
   ' 11       11 '
  ],
  marks:{'^':'E1 I1','%':'C4 K4 J8',r:'D3 I4 D6 K6','+':'F5','=':'F7 G7 H7'},
  stairs:['B6 B5','D5 D4','F5 F4','G5 G4','H5 H4','J5 J4','L6 L5','D3 D2','F3 F2','H3 H2','J3 J2']
 },
 dye:{
  home:'C8',party:['B8','C9'],spawns:{mire:'D4',extra:'J2',thorn:'I6'},
  sites:{C3:'Madder vat',G6:'Indigo vat',L4:'Weld vat'},
  types:{'.':'Dyers’ walk','~':'Indigo wash',r:'Flax bales'},
  levels:[
   '        333  ',
   ' 333   33333 ',
   ' 33100011111 ',
   ' 111001110011',
   '1111001110011',
   ' 110001110011',
   ' 111000001111',
   ' 11100000133 ',
   '  11    1333 ',
   '         33  '
  ],
  marks:{'^':'D2 I1 K9','%':'B5 H4 K7',r:'C6 G5 L3 D8 J7','+':'H6','=':'E3 F3 D6 E6 F6 J5 K5 G7 H7 I7'},
  stairs:['B4 B3','D3 C3','H3 H2','J3 J2','L3 L2','J8 K8','L7 L8','I9 J9']
 },
 cistern:{
  home:'G10',party:['F10','H10'],spawns:{mire:'G5',extra:'H2',thorn:'J7'},
  sites:{B5:'West valve',L5:'East valve',G3:'Great outlet'},
  types:{'.':'Vault paving','~':'Drinking water',r:'Water mint'},
  levels:[
   '     333     ',
   '  111333111  ',
   ' 11111311111 ',
   ' 11000000011 ',
   ' 11000100011 ',
   ' 11001110011 ',
   ' 11001110011 ',
   ' 11111111111 ',
   '  331111133  ',
   '   3 111 3   '
  ],
  marks:{'^':'F1 H1 D10 J10','%':'C4 K4 G7',r:'C6 E3 I3 K6','+':'G8','=':'G4 D6 E6 I6 J6'},
  stairs:['F3 F2','H3 H2','F3 G3','H3 G3','D8 D9','J8 J9']
 },
 glass:{
  home:'G9',party:['F9','H9'],spawns:{mire:'H4',extra:'E2',thorn:'K6'},
  sites:{C4:'West mirror',L5:'East mirror',H2:'Ice gate'},
  types:{'.':'Garden promenade','~':'Broken ice',r:'Winter laurel'},
  levels:[
   '     5555     ',
   '   33555533   ',
   '  3333333333  ',
   ' 333 1111 333 ',
   ' 331011110133 ',
   ' 111001100111 ',
   '  1100110011  ',
   '  1111111111  ',
   '     1111     ',
   '      11      '
  ],
  marks:{'^':'F1 I1 B4 M4','%':'D7 G4 K7',r:'C3 F5 I5 L3 G8 J8','+':'H6','=':'E5 J5 E7 F7 I7 J7'},
  stairs:['C6 C5','D5 D4','K5 K4','L6 L5','F4 F3','I4 I3','F3 F2','G3 G2','H3 H2','I3 I2']
 },
 hospice:{
  home:'K9',party:['L9','K10'],spawns:{mire:'I6',extra:'G3',thorn:'D5'},
  sites:{B5:'River ward',G2:'Upper ward',M3:'Garden ward'},
  types:{'.':'Infirmary walk','~':'Rising river',r:'Healing herbs'},
  levels:[
   '     333     ',
   '    33333  11',
   ' 110133310011',
   '1110011100111',
   '1110011100011',
   '1110011110011',
   ' 110000110011',
   ' 110000011111',
   '  111  111111',
   '        1111 '
  ],
  marks:{'^':'F1 H1','%':'B4 F6 L6',r:'C6 I3 H5 K4 I9','+':'H7','=':'D3 D5 E5 J4 I4 J6 K6 D8 E8 F8 G8 H8'},
  stairs:['E3 E2','F4 F3','G4 G3','H4 H3','I3 I2']
 },
 // The foreshore encounter already has a hand-carved deck. Keep a pure
 // survey here so replays and atlas previews do not load Three.js. A parity
 // test compares every landing, every physical link and every fixture.
 lastkey:{
  home:'H9',party:['F10','J10'],spawns:{boss:'I4',mire:'E5',extra:'M5'},
  sites:{D6:'West winch',M7:'East winch',B3:'Chapel door'},
  types:{'.':'Granary Bridge'},
  levels:[
   '      2222      ',
   '    22222222    ',
   ' 222222222222   ',
   ' 22222222222222 ',
   ' 11112222221112 ',
   '  111 111111111 ',
   '   1  1111111   ',
   '   111111111    ',
   ' 11111111111    ',
   '  1111111111    ',
   '    11111111    ',
   '     1111111    '
  ],
  marks:{},stairs:[],evacuees:['B9','C10'],
  charge:[5,6,7,8].flatMap(row=>['H'+row,'I'+row])
 },
 courier:{
  home:'B7',party:['B8','C7'],spawns:{mire:'E3',extra:'K2',thorn:'I6'},
  sites:{B3:'West dovecote',K3:'East dovecote'},
  types:{'.':'Roof terrace',r:'Heather basket','=':'Roof plank'},
  levels:[
   '         55 ',
   ' 333    5555',
   ' 33333333555',
   ' 333   3333 ',
   ' 111   3333 ',
   ' 1111111133 ',
   '1111  111   ',
   ' 11    1    '
  ],
  marks:{'^':'C2 K1','%':'C6 H4',r:'B5 D4 H7 K5','+':'G6'},
  bridges:['E3','F3','G3','E6','F6'],stairs:['B5 B4','D5 D4','H6 H5','I6 I5','I3 J3','K4 K3']
 },
 salvage:{
  home:'G8',party:['F8','H8'],spawns:{mire:'D4',extra:'J3',thorn:'H6'},
  sites:{B6:'Sunken bell',E2:'Ship’s papers',K5:'Oak chest'},
  types:{'.':'Keel timber','~':'Shipyard shallows',r:'Coiled hemp'},
  levels:[
   '   33       ',
   '  333100111 ',
   '  1111001111',
   ' 0110000011 ',
   '110000110011',
   '110001110011',
   ' 1111111111 ',
   '  11 1111   '
  ],
  marks:{'^':'D1 L3','%':'C7 J4',r:'E3 G6 J7','+':'F6','=':'G2 H2 C6 D6 E6 I5 J5'},
  stairs:['C3 C2','E3 E2','F2 E2']
 },
 toll:{
  home:'B6',party:['B5','C7'],spawns:{mire:'F5',extra:'K2',thorn:'J6'},
  sites:{K4:'Penny gate'},
  types:{'.':'Customs yard','~':'Toll canal',r:'Split reeds'},
  levels:[
   '        333 ',
   '  1100003333',
   ' 11100001133',
   ' 11100001133',
   '111100001111',
   '111100001111',
   ' 1110000111 ',
   '  11    11  '
  ],
  marks:{'^':'J1 L3','%':'C3 J7',r:'D5 I3 I6','+':'I4','=':'E3 F3 G3 H3 E5 F5 G5 H5 E6 F6 G6 H6'},
  stairs:['I3 I2','J3 J2','J4 K4','L5 L4']
 }
};

// The original survey still owns the shoreline, doors and cliff faces.
// Each new terrace follows the same footprint. Existing journal entries
// without a terrain revision replay on their original heights.
const terraces={
 feast:[
  '    77777    ',
  '  555555555  ',
  ' 55331113355 ',
  ' 33110001133 ',
  ' 11110001111 ',
  '1111111111111',
  ' 11122122111 ',
  '  332212233  ',
  '  53 111 35  ',
  '      1      '
 ],
 witness:[
  '    88888    ',
  '  666666666  ',
  ' 44444444444 ',
  ' 44444444444 ',
  ' 44222222244 ',
  ' 22220001122 ',
  ' 11110001111 ',
  '1111111111111',
  '1111     1111',
  ' 11       11 '
 ],
 dye:[
  '        766  ',
  ' 446   45444 ',
  ' 44200022222 ',
  ' 332001110022',
  '3332001110022',
  ' 110001110011',
  ' 111000001111',
  ' 11100000133 ',
  '  11    1355 ',
  '         35  '
 ],
 cistern:[
  '     686     ',
  '  333464333  ',
  ' 33222422233 ',
  ' 11000000011 ',
  ' 11000100011 ',
  ' 11002220011 ',
  ' 11002220011 ',
  ' 11111111111 ',
  '  331111133  ',
  '   5 111 5   '
 ],
 glass:[
  '     8888     ',
  '   44666644   ',
  '  4444444444  ',
  ' 333 2222 333 ',
  ' 331011110133 ',
  ' 111001100111 ',
  '  1100110011  ',
  '  3311111133  ',
  '     1111     ',
  '      11      '
 ],
 hospice:[
  '     777     ',
  '    45554  45',
  ' 220244420023',
  '3310022200111',
  '3310011100011',
  '3310011110022',
  ' 110000110022',
  ' 110000011111',
  '  111  111111',
  '        1111 '
 ],
 courier:[
  '         88 ',
  ' 775    7777',
  ' 55333333555',
  ' 333   3333 ',
  ' 111   3333 ',
  ' 1111111155 ',
  '1111  111   ',
  ' 11    1    '
 ],
 salvage:[
  '   66       ',
  '  444200244 ',
  '  2222002335',
  ' 0110000011 ',
  '110000110013',
  '110001110013',
  ' 2221111111 ',
  '  22 1111   '
 ],
 toll:[
  '        678 ',
  '  4200004577',
  ' 44200002355',
  ' 22200002133',
  '111100001111',
  '111100001111',
  ' 1110000111 ',
  '  11    11  '
 ]
};
export const ids=Object.freeze(Object.keys(surveys));
const kinds={'.':'stone','%':'shelter','^':'lookout','+':'rune','~':'water','=':'bridge',r:'reeds','*':'beacon','!':'beacon'};
const freeze=Object.freeze, list=(values=[])=>freeze([...values]);
const cache=new Map();

export function board(id,legacy=false){
 const revision=legacy===true?1:2,key=id+'@'+revision;
 if(cache.has(key))return cache.get(key);
 if(!ids.includes(id))throw new RangeError('Unknown Varda encounter '+id);
 const def=surveys[id],boss=id==='lastkey';
 const width=def.levels[0].length,height=def.levels.length;
 const goals=list(Object.keys(def.sites)),goal=goals.at(-1),controls=boss?list(goals.slice(0,-1)):goals;
 const survey={...def,goal,goals,object:def.sites[goal],names:def.sites,centre:[(width-1)/2,(height-1)/2]};
 let raw=buildRoadBoard(id,survey);
 const levels=revision===2&&terraces[id];
 if(levels){
  // Raise the existing lanes as a unit. Only add steps where the old
  // survey permitted passage. Water and timber keep their own surfaces.
  const height=t=>Number(levels[t.row][t.col]),stairs=[];
  for(const a of raw.field)for(const next of a.links){
   const b=raw.cell(next);
   if(height(b)>1&&height(b)>height(a))stairs.push(a.id+' '+b.id);
  }
  raw=buildRoadBoard(id,{...survey,levels,stairs});
 }
 const causeway=list(raw.causeway),bridges=list(def.bridges??causeway);
 const positions=Object.create(null),party=list(def.party);
 const cells=list(raw.field.map(q=>{
  const glyph=q.kind,kind=bridges.includes(q.id)?'bridge':kinds[glyph];
  const y=boss?(q.level===2?2.63:2.13):q.y;
  return positions[q.id]=freeze({...q,y,glyph,kind,p:list([q.x,y,q.z]),
   name:kind==='bridge'?(def.types['=']??'Timber bridge'):q.name,
   links:list(boss?q.edges:q.links),edges:list(q.edges)});
 }));
 freeze(positions);
 const cell=key=>positions[key],marked=glyph=>list(cells.filter(c=>c.glyph===glyph).map(c=>c.id));
 const spawn=freeze({mara:def.home,ivo:party[0],sela:party[1],...def.spawns});
 // Only reserve skyline above the eastern jib when there is room to
 // spare. Small and short screens retain the full-size movement grid.
 if(id==='salvage'){
  const jib=list([6.266,cell('K2').y+3.73,-4.448]);
  raw={...raw,vista:(w,h)=>w>=1024&&h>=680?jib:undefined};
 }
 const map=freeze({...raw,revision,party,spawn,spawns:freeze(def.spawns),boss,contract:['courier','salvage','toll'].includes(id),
  width,height,plan:list(raw.plan),types:freeze(raw.types),cells,field:cells,positions,cell,point:key=>cell(key)?.p,
  goals,controls,bells:controls,exit:boss?goal:undefined,evacuees:list(def.evacuees),charge:list(def.charge),
  stairs:list(raw.stairs.map(list)),causeway,bridges,lanterns:list(),pools:marked('~'),reeds:marked('r'),
  rune:marked('+')[0],seaLevels:list([.032,.137,.335])});
 cache.set(key,map);
 return map;
}
