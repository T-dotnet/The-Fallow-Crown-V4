// G6 is the survey origin on all the islands. Only the indicated
// staircases cross a cliff. The ice and cable walks use different heights.
const foot={home:'G10',party:['F10','H10']};
export const heroicSurveys={
 quarry:{
  ...foot,spawns:{boss:'G3',left:'D4',right:'J4'},
  sites:{C7:'West fault',K7:'East fault',G5:'Crown fault'},
  types:{'.':'Basalt bench',r:'Split ore'},
  levels:[
   '-------------',
   '-------------',
   '------7------',
   '-555-777-555-',
   '-55555555555-',
   '--33--5--33--',
   '-33333333333-',
   '--333---333--',
   '--111111111--',
   '---1111111---',
   '-----111-----'
  ],
  marks:{'^':'B4 L4 F4 H4','%':'D8 J8 G7 F5 H5',r:'D5 J5 E7 I7','+':'G9'},
  ramps:['C9 C8','K9 K8'],
  stairs:['D9 D8','E9 E8','I9 I8','J9 J8','C6 C5','D6 D5','J6 J5','K6 K5','G7 G6',
   'F5 F4','G5 G4','H5 H4']
 },
 rimeway:{
  ...foot,spawns:{boss:'G3',left:'E3',right:'I3'},
  sites:{C6:'West sluice',K6:'East sluice',C4:'West spring',K4:'East spring'},
  types:{'.':'Glacier shelf','~':'Meltwater','=':'Ice crossing',r:'Frost fern'},
  levels:[
   '---5----55---',
   '--33----333--',
   '-3335-5-5333-',
   '-33335553333-',
   '--2--333--2--',
   '-2220-3-0222-',
   '--000111000--',
   '--00-111-00--',
   '-11111111111-',
   '--111111111--',
   '-----111-----'
  ],
  marks:{'^':'D1 J1 B3 L3','%':'C5 K5 F7 H7 G4',r:'E4 I4 G8','+':'G9'},
  crossings:['C8 D8 C7 D7','J8 K8 J7 K7'],
  stairs:['C7 C6','D7 D6','J7 J6','K7 K6','E6 D6','I6 J6','G7 G6','C5 C4','K5 K4',
   'F5 F4','G5 G4','H5 H4','E4 F4','I4 H4','E4 E3','I4 I3','D3 E3','J3 I3',
   'D2 D1','I2 I1','J2 J1','I2 I3']
 },
 stormlift:{
  ...foot,spawns:{boss:'G3',left:'D4',right:'J4'},
  sites:{G8:'Lower relay',C5:'West relay',K5:'East relay',G4:'Grounding hoist'},
  types:{'.':'Cloud tower','=':'Cable walk',r:'Copper wire'},
  levels:[
   '-------------',
   '-------------',
   '--5---7---5--',
   '--55-777-55--',
   '-55555555555-',
   '--5---5---5--',
   '-333--5--333-',
   '--333333333--',
   '----1-1-1----',
   '---1111111---',
   '-----111-----'
  ],
  marks:{'^':'C4 K4','%':'D7 J7 F8 H8',r:'D5 J5','+':'G9'},
  cables:'C6 K6 G6 D8 E8 I8 J8 E5 F5 H5 I5',
  conductors:'C3 G5 K3 C8 K8',
  stairs:['E9 E8','G9 G8','I9 I8','C7 C6','G8 G7','K7 K6','F5 F4','G5 G4','H5 H4']
 },
 daybreak:{
  ...foot,spawns:{boss:'G3',left:'D4',right:'J4'},
  sites:{C7:'West mill wheel',K7:'East mill wheel',G5:'Crown spillway'},
  types:{'.':'Granite weir','~':'Mill pond',r:'Gilt grain'},
  levels:[
   '-------------',
   '-------------',
   '------7------',
   '-555-777-555-',
   '-55555555555-',
   '-03335553330-',
   '-01113331110-',
   '-0111-1-1110-',
   '-00111111100-',
   '---1111111---',
   '-----111-----'
  ],
  marks:{'^':'B4 L4 F6 H6','%':'C8 K8 E5 I5 G7',r:'E6 I6 E9 I9','+':'G9'},
  races:['B7 C7 D7 D6 D5 D4','L7 K7 J7 J6 J5 J4'],
  stairs:['C7 C6','D7 D6','J7 J6','K7 K6','E7 F7','I7 H7','G8 G7',
   'C6 C5','D6 D5','J6 J5','K6 K5','F7 F6','G7 G6','H7 H6','F5 F4','G5 G4','H5 H4']
 }
};
