// The Price of Bread. Each digit places one tile at that terrace height.
// A space is a sheer drop. Zero is water unless decked with a causeway.
// Raised wooden spans cross the ravines without flooding at high tide.
import {buildRoadBoard} from './road-board.mjs';

const layouts={
 scales:{
  home:'H8',party:['G8','I8'],goal:'E7',goals:['E7','K7'],object:'Grain store',
  spawns:{mire:'E3',extra:'H2',thorn:'K3'},
  types:{'.':'Snow terrace',r:'Straw', '~':'Meltwater'},
  levels:[
   '    44   44    ',
   '   444434444   ',
   '  33311111333  ',
   ' 3333111113333 ',
   ' 3300111110033 ',
   '111001111100111',
   '111111111111111',
   ' 1111111111111 ',
   '  33311111333  ',
   '  33311111333  ',
   '     11111     '
  ],
  marks:{'^':'C4 L3 D9 M9','%':'C7 G5 I5 M7',r:'C6 D7 F6 G6 I6 J6 M6 L7','+':'H9','=':'D5 E5 K5 L5'},
  stairs:['D3 D2','L3 L2','F3 E3','J3 K3','H3 H2','H2 G2','H2 I2','F4 E4','J4 K4',
   'C6 C5','M6 M5','D8 D9','F9 E9','L8 L9','J9 K9']
 },
 furrow:{
  home:'H10',party:['G10','I10'],goal:'H2',goals:['H2','C5','N5'],object:'Sixth harvest',
  names:{C5:'West wheel',N5:'East wheel'},spawns:{mire:'G4',extra:'J3',thorn:'L7'},
  types:{'.':'Ploughland',r:'Winter wheat','~':'Irrigation ditch'},
  levels:[
   '      4444      ',
   '    33444433    ',
   '  333333333333  ',
   '  331111111133  ',
   ' 33310011001333 ',
   ' 33310011001333 ',
   ' 11111111111111 ',
   '1111111111111111',
   ' 1111111111111  ',
   '   111111111    ',
   '     1111       '
  ],
  marks:{'^':'B5 E2 L2 O5','%':'C8 F3 K3 N8',
   r:'D4 E4 F4 G4 J4 K4 L4 M4 E5 H5 I5 L5 E6 H6 I6 L6 D7 E7 F7 G7 J7 K7 L7 M7 D8 E8 F8 G8 J8 K8 L8 M8 D9 E9 L9 M9',
   '+':'H7','=':'F6 G6 J6 K6'},
  stairs:['F2 G2','K2 J2','H3 H2','I3 I2','E4 E3','H4 H3','I4 I3','L4 L3',
   'E5 D5','L5 M5','C7 C6','D7 D6','M7 M6','N7 N6']
 },
 orchard:{
  home:'B8',party:['B7','C9'],goal:'L2',object:'Palace seal',
  spawns:{mire:'K4',extra:'D3',thorn:'I7'},
  types:{'.':'Root path',r:'Fallen leaves','~':'Black marsh'},
  levels:[
   '         555   ',
   '    33  55555  ',
   '   33300333333 ',
   '  111100111133 ',
   '  1100000111133',
   '111100110011111',
   '11111111111111 ',
   '11110001110011 ',
   ' 1110011100111 ',
   '  11111111111  ',
   '     111 11    '
  ],
  marks:{'^':'E2 M3 J1','%':'C5 F7 I9 L5',r:'C6 D7 D9 F4 G7 H7 I8 K6 L6 N4 N7','+':'H6','=':'G4 H4 E6 F6 I6 J6 K8 L8'},
  stairs:['D4 D3','F4 F3','I4 I3','K4 K3','L4 M4','N6 N5','I3 I2','K3 K2','M3 M2']
 },
 weir:{
  home:'C8',party:['B9','D8'],goal:'N2',object:'North sluice',
  spawns:{mire:'F5',extra:'M3',thorn:'L8'},
  types:{'.':'Frosted basalt','~':'Millrace','=':'Sluice bridge',r:'Driftwood'},
  levels:[
   '            444 ',
   '          334444',
   '   11  00333333 ',
   '  1111000111133 ',
   '111111000111111 ',
   '111100000011111 ',
   '3311000000011111',
   '3311100000111333',
   ' 11111111111133 ',
   ' 1111  11  111  ',
   '  3333    111   ',
   '    33          '
  ],
  marks:{'^':'A7 D11 O3 P8','%':'D5 F9 L5 M8',r:'C6 D9 K5 M7 N6 N10','+':'J4','=':'G5 H5 I5 F8 G8 H8 I8 J8'},
  stairs:['C7 B7','B9 B8','D10 D11','K4 K3','M4 M3','N5 N4','L2 M2','N3 N2',
   'M8 N8','N7 N8','P7 P8','M9 N9','N10 N9']
 },
 mill:{
  home:'N7',party:['M7','N6'],goal:'D2',object:'Mill brake',
  spawns:{mire:'H5',extra:'K2',thorn:'D7'},
  types:{'.':'Red brick','~':'Rapids','=':'Mill bridge',r:'Dry chaff'},
  levels:[
   '  555    444   ',
   '  55533334444  ',
   '  33311111133  ',
   '  33001110033  ',
   ' 1110011100111 ',
   '111100111001111',
   ' 1111111111111 ',
   ' 3311100011133 ',
   '  33111111133  ',
   '  33111111133  ',
   '     11111     '
  ],
  marks:{'^':'C1 L2 C8 M8','%':'C5 H4 H10 M5',r:'D5 D6 G4 I4 G6 I6 L5 L6 F8 J8','+':'H7','=':'E5 F5 J5 K5 G8 H8 I8'},
  stairs:['C3 C2','E3 E2','F2 E2','I2 J2','F3 F2','H3 H2','K3 L3','F3 E3',
   'C5 C4','D5 D4','L5 L4','M5 M4','C7 C8','D8 C8','E9 D9','K9 L9','L8 M8','M7 M8']
 },
 letter:{
  home:'H10',party:['G10','I10'],goal:'C3',goals:['C3','M3'],object:'Queen’s letter',
  names:{M3:'Rent receipts'},spawns:{mire:'H5',extra:'H2',thorn:'K8'},
  types:{'.':'Jade court','~':'Star pool','=':'Garden bridge',r:'Laurel'},
  levels:[
   '    5555555    ',
   '  33333533333  ',
   ' 3333333333333 ',
   ' 3311111111133 ',
   ' 1100111110011 ',
   '111001131100111',
   ' 1100111110011 ',
   ' 1111111111111 ',
   '  33111111133  ',
   '  33111111133  ',
   '      111      '
  ],
  marks:{'^':'B3 N3 H6 D9 L9','%':'C7 F5 J5 M7',r:'B6 D4 E4 K4 L4 N6 E8 K8','+':'H8','=':'D6 E6 K6 L6'},
  stairs:['F2 F1','J2 J1','H3 H2','G2 H2','I2 H2','D4 D3','G4 G3','I4 I3','L4 L3',
   'C5 C4','M5 M4','G6 H6','I6 H6','C8 C9','E9 D9','M8 M9','K9 L9']
 },
 rope:{
  home:'C10',party:['B10','C11'],goal:'L2',object:'Pay record',
  spawns:{mire:'C4',extra:'L3',thorn:'L7'},bridges:['G3','H3','I3','J3','F6','G6','H6','I6','J6'],
  types:{'.':'Bell path','~':'Ravine pool',r:'Pine needles'},
  levels:[
   '    55    777   ',
   '   5555   7777  ',
   '  3333333335555 ',
   ' 33333    55555 ',
   ' 3333     33333 ',
   '1111333333333333',
   '1111       11111',
   '111100 33  11111',
   ' 11100333300111 ',
   ' 11111111111111 ',
   '  11113333111   ',
   '    113333      '
  ],
  marks:{'^':'F1 N3 B4 J11','%':'C7 E3 H9 M8',r:'B5 D4 E6 K6 M5 O5 O8 K10','+':'I9','=':'E9 F9 K9 L9'},
  stairs:['B6 B5','D6 D5','D6 E6','D3 D2','F3 F2','K3 L3','L5 L4','O5 O4',
   'L3 L2','N3 N2','M7 M6','O7 O6','G10 G9','J10 J9','F11 G11','K11 J11']
 },
 honey:{
  home:'G10',party:['F10','H10'],goal:'G2',goals:['G2','C5','M6'],object:'Hive',
  spawns:{mire:'I6',extra:'E3',thorn:'E7'},
  types:{'.':'Almond grove','~':'Spring',r:'Dry clover'},
  levels:[
   '   33    33   ',
   '  3333333333  ',
   '  3333113333  ',
   ' 111111111111 ',
   '11111001111111',
   ' 111100111133 ',
   '  33111111133 ',
   '  3311100111  ',
   '  33111001111 ',
   '  1111111111  ',
   '     1111     '
  ],
  marks:{'^':'D1 K1 C7 L7','%':'C4 J4 F8 K9',r:'D5 E5 H5 I5 J6 F7 G7 J7 K7 E9 F9','+':'H4','=':'F6 G6 H8 I8'},
  stairs:['D4 D3','F4 F3','G3 G2','H3 H2','I4 I3','K4 K3','C6 C7','E7 D7',
   'D10 D9','K6 L6','L5 L6','M5 M6','L8 L7']
 },
 saltroad:{
  home:'B7',party:['B6','C7'],goal:'O4',goals:['O4','F7','K6'],object:'Caravan gate',
  convoy:['B7','C7','D7','E7','F7','G7','H7','I7','I6','J6','K6','L6','M6','M5','M4','N4','O4'],
  names:{F7:'First halt',K6:'Second halt'},spawns:{mire:'G4',extra:'L3',thorn:'J7'},
  types:{'.':'Chalk road','~':'Brine',r:'Salt grass'},
  levels:[
   '    333     33  ',
   '   33333  33333 ',
   '   333333333333 ',
   '  11111111111111',
   ' 111110011111111',
   '1111110011111111',
   '111111111111111 ',
   ' 1111111110033  ',
   '  333111110033  ',
   '  3333 333333   ',
   '   33   333     '
  ],
  marks:{'^':'E2 N2 D10 K10','%':'D4 E8 J5 M7',r:'D6 E6 F4 I4 I7 J8 L4 M5 O6','+':'J9','=':'G5 H5 K8 L8'},
  stairs:['D4 D3','G4 G3','J4 J3','M4 M3','O4 O3','C8 C9','E8 E9','F9 F10',
   'H9 H10','J9 J10','M7 M8','N7 N8']
 },
 gorge:{
  home:'H11',party:['G11','I11'],goal:'D4',goals:['D4','L4'],object:'Signal fire',
  spawns:{mire:'E6',extra:'J3',thorn:'K8'},bridges:['F6','G6','H6','I6','J6','H7'],
  types:{'.':'Moonstone','~':'Rock pool',r:'Cypress brush'},
  levels:[
   '       777     ',
   '     555555    ',
   '  55555 55555  ',
   ' 55555   55555 ',
   ' 33333   33333 ',
   ' 3333333333333 ',
   '33333  3  33333',
   '33111 333 11133',
   ' 1111001001111 ',
   '  11111111111  ',
   '   331111133   ',
   '      111      '
  ],
  marks:{'^':'I1 B4 N4 H8','%':'D6 L6 D9 L9',r:'C5 F5 J5 M5 E7 K7 C9 M9','+':'H9','=':'G9 I9'},
  stairs:['H2 H1','J2 J1','C5 C4','E5 E4','K5 K4','M5 M4','C8 B8','D8 D7','E8 E7',
   'K8 K7','L8 L7','M8 N8','H9 H8','D10 D11','L10 L11']
 }
};

export const winterIds=Object.freeze(Object.keys(layouts));
const cache=new Map();
export function winterBoard(id){
 if(!Object.hasOwn(layouts,id))throw new RangeError('Unknown winter road '+id);
 if(cache.has(id))return cache.get(id);
 const def=layouts[id],height=def.levels.length,width=def.levels[0].length;
 const board=buildRoadBoard(id,{...def,centre:[(width-1)/2,(height-1)/2]});
 const bridges=def.bridges??[];
 for(const tile of bridges)board.cell(tile).name='Hanging bridge';
 Object.assign(board,{party:def.party,bridges,width,height,convoy:def.convoy??[]});
 cache.set(id,board);return board;
}
