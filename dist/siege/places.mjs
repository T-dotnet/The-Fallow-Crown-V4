// Three strongholds at the size of an ordinary hall. They share the rules,
// the save and the masonry of Harrow Keep, and each has one trick of its own:
// a shut gate, a great bell, and a river that comes down the stairs.
//
// Digits are terrace heights and letters go on from A, which is 10. A blank
// is open water or a solid prop. A flight of up to 2 is a stair. More is a ladder.
export const places={
 // ---- A castle wall, a moat and a gate
 gate:{
  title:'The Red Gate',subtitle:'Castle wall',front:'CCTRCR',limit:30,keeper:'Captain',taken:'Gate taken',
  aim:'Defeat the Gate Captain, then open the door of the gatehouse hall.',
  tip:'Ram the gate four times, or cross the ladder raft onto the wall and lift the bar from inside. Oil falls on the gate on even rounds.',
  hint:'Ram the gate at G9, or cross the raft at D10 and climb onto the wall.',
  climb:'Cross the yard and climb to the hall roof.',
  levels:[
   ' 99 559955 99 ',
   ' 99 559955 99 ',
   ' 775555555577 ',
   ' 773355553377 ',
   ' 773333333377 ',
   ' 773333333377 ',
   ' 773333333377 ',
   '99977922977999',
   '99977922977999',
   '   3  11      ',
   ' 111111111111 ',
   ' 122111111221 '
  ],
  stairs:['G10 G9','H10 H9','G8 G7','H8 H7','D11 D10','D10 D9','D7 D8','K7 K8','E8 F8','J8 I8','D8 C8','K8 L8','C7 C8','L7 L8',
   'C3 C2','L3 L2','F5 F4','G5 G4','H5 H4','I5 I4','D4 D3','K4 K3','D3 C3','K3 L3','F2 G2','I2 H2','C11 C12','K11 K12'],
  cables:'G10 H10',spans:{G:'Drawbridge',H:'Drawbridge'},
  marks:{'%':'F6 J5 E3','^':'B9 M9 F9 I9',r:'E11 I7','+':'H5'},
  home:'G12',party:['F12','H12'],goal:'G1',door:'Hall door',
  works:{gate:['G9','H9'],own:'C12',enemy:'J3',cages:['K6','B1'],oil:['G8','H8','G9','H9','G10','H10','G11','H11']},
  guards:[
   ['mire','H2','crownlessKnight','The Gate Captain',96,15,6,'His sweep takes a whole row. Move forward or back. He carries the key to the hall.',{keeper:true}],
   ['sentryWest','E9','tearGlass','Wall Sentry',34,9,7,'Its light falls down a whole column. Stand to one side of it.',{range:6}],
   ['sentryEast','K9','graveHeron','Tower Heron',34,9,7,'Hail lands on the diagonals of its target. Stand directly beside the marked square.',{range:6}],
   ['oil','I8','crucibleEye','Oil Keeper',36,9,6,'Tips boiling oil over the gate on even rounds. Defeat the keeper to stop it.'],
   ['extra','H6','royalGuard','Yard Warden',52,12,5,'His halberd falls down 5 squares of one column. Spread out in the gate.'],
   ['thorn','E6','candleHound','Kennel Hound',40,10,5,'It hunts whoever is weakest and leaves the square burning.'],
   ['engineer','I3','anvilBeetle','Engine Beetle',48,11,5,'It charges its target and shakes every square around it.']
  ],
  part({row,col,level}){
   if(row>9)return level===2?'camp':'bank';
   if(row===9)return level===3?'raft':'bank';
   if(row>6)return level===2?'gate':level===9?'tower':'walk';
   if(level===9)return col>4&&col<9?'hall':'tower';
   return level===7?'walk':level===5?row<3?'terrace':'steps':'yard';
  },
  names:{raft:'Ladder raft',hall:'Hall roof',terrace:'Hall terrace',yard:'Gate yard'},
  brick:t=>t.level!==9||t.row>3||t.col<4||t.col>9,
  masses:[[-1.92,3.42,.92,3.9],[1.92,3.42,.92,3.9],[-6.75,3.25,1.12,3.9],[6.75,3.25,1.12,3.9]],
  peaks:[[0,9.4,-7.4],[-5.2,9.35,-7.5],[5.2,9.35,-7.5]],size:[8.9,8.6,7.2],table:1
 },
 // ---- A monastery with a cloister, a church and a climbable belfry
 abbey:{
  title:'Abbey of the Nine Bells',subtitle:'Monastery',front:'CTCRCT',limit:30,keeper:'Abbot',taken:'Abbey freed',
  aim:'Defeat the False Abbot, then open the church door. It stays barred until the great bell rings.',
  tip:'The holy gates stand open. Climb the belfry on the right and ring the great bell. It unbars the church, and every guard takes 8 damage and loses the attack it was preparing.',
  hint:'Climb the belfry from K3 and ring the great bell at K1.',
  climb:'Cross the cloister to the church porch.',
  levels:[
   ' 77 55555 DD ',
   ' 77 55555 AA ',
   ' 77333333377 ',
   ' 33333333333 ',
   ' 33335553366 ',
   ' 66335553366 ',
   ' 66335553366 ',
   ' 66333333366 ',
   ' 66333333366 ',
   '5555522255555',
   '  111111111  ',
   '  111111111  '
  ],
  stairs:['F11 F10','G11 G10','H11 H10','F10 F9','G10 G9','H10 H9','D9 D10','J9 J10','B10 B9','L10 L9','D8 C8','J8 K8','D6 C6',
   'E5 F5','I5 H5','G4 G5','G8 G7','F3 F2','G3 G2','H3 H2','C4 C3','B4 B3','J3 K3','K3 K2','L2 L1','K4 K5'],
  cables:'',spans:{},
  marks:{'%':'E4 I8 C5','^':'B10 L10 L6',r:'D11 J12','+':'G6'},
  home:'G12',party:['F12','H12'],goal:'G1',door:'Church door',
  works:{gate:[],bell:'K1',cages:['B1','L9'],oil:[]},
  guards:[
   ['mire','G2','hollowUsher','The False Abbot',96,14,6,'He mends and wards the others. Climb the porch and stop him first.',{keeper:true}],
   ['watcher','L2','starReader','Belfry Watcher',46,11,8,'Falling stars land on alternate squares. Read the pattern and step between them.'],
   ['gaoler','I9','ropePenitent','Gate Penitent',46,11,6,'The rope drags you toward him. Guard to hold your ground.'],
   ['extra','E4','royalGuard','Cloister Warden',58,13,7,'His halberd falls down 5 squares of one column.'],
   ['herald','B7','royalHerald','Choir Herald',50,11,7,'The horns blast a widening cone and heal the herald.'],
   ['thorn','I4','candleHound','Cloister Hound',46,11,7,'It hunts whoever is weakest and leaves the square burning.']
  ],
  part({row,col,level}){
   if(row>9)return 'bank';
   if(row===9)return level===2?'gate':'walk';
   if(col>9&&row<3)return 'belfry';
   if(row<2&&col>2)return 'porch';
   if(level===7)return col<3?'chapel':'belfry';
   if(level===6)return 'cells';
   return level===5?'shrine':'garden';
  },
  names:{gate:'Holy gates',belfry:'Belfry',porch:'Church porch',chapel:'Refectory roof',cells:'Cell roof',shrine:'Well terrace',garden:'Cloister garden'},
  brick:()=>false,
  masses:[[-2.02,4.16,.42,2.6],[2.02,4.16,.42,2.6]],
  peaks:[[0,13.6,-9.2],[4.5,12.2,-5.4],[-5.4,8,-6.2]],size:[8.4,11.8,7.1],table:2
 },
 // ---- A cliff with a river falling down the middle of it
 falls:{
  title:'Veil Falls',subtitle:'Waterfall',front:'RCRCTR',limit:30,keeper:'Warden',taken:'Falls cleared',
  aim:'Climb the falls, defeat the Spring Warden, then open the shrine at the source.',
  tip:'The path climbs twenty levels and crosses the water twice. On even rounds the river sweeps both crossings. High ground adds 3 damage.',
  hint:'Climb the left bank from C12. The river sweeps the crossings on even rounds.',
  climb:'Keep climbing. The shrine stands above the source.',
  levels:[
   ' LLLLLLLLLLL ',
   ' IIII   LLLL ',
   ' IIII   HHHH ',
   ' EEEE   HHHH ',
   ' EEEEEEEEDDD ',
   ' AAAA   DDDD ',
   ' AAAA   9999 ',
   ' 66666666999 ',
   ' 6666   5555 ',
   ' 3333   5555 ',
   ' 3333   2222 ',
   ' 11111111111 '
  ],
  stairs:['C12 C11','K12 K11','J11 J10','D10 D9','B10 B9','K9 K8','I8 J8','C8 C7','K7 K6','D6 D5','B6 B5','J5 I5','L5 L4','J5 J4','B4 B3','D4 D3','J3 J2','L3 L2','D2 D1','B2 B1'],
  cables:'F5 G5 H5 F8 G8 H8',spans:{F:'River crossing',G:'River crossing',H:'River crossing'},
  marks:{'%':'B8 L7 D3','^':'E4 I3 L1',r:'E12 J9 B5','+':'I6'},
  home:'G12',party:['F12','H12'],goal:'G1',door:'Spring shrine',
  works:{gate:[],cages:['L8','B7'],oil:[],flood:['F5','G5','H5','F8','G8','H8']},
  guards:[
   ['mire','I1','starReader','The Spring Warden',92,14,6,'Falling stars land on alternate squares. Read the pattern and step between them.',{keeper:true}],
   ['thorn','I7','graveHeron','Falls Heron',36,9,6,'Hail lands on the diagonals of its target. Stand directly beside the marked square.',{range:6}],
   ['extra','D9','winterRook','Ledge Rook',46,11,5,'It slides through its target to the far wall. Get off the line.'],
   ['gaoler','C6','ropePenitent','Cliff Penitent',42,10,4,'The rope drags you toward him. Guard to hold your ground.'],
   ['glass','E3','tearGlass','Mist Glass',34,9,6,'Its light falls down a whole column. Stand to one side of it.',{range:6}],
   ['beetle','K3','anvilBeetle','Stair Beetle',48,11,5,'It charges its target and shakes every square around it.']
  ],
  part({row,col,level}){
   if(row===11)return 'shore';
   if(col>4&&col<8&&row)return 'crossing';
   return level>=21?'crown':'ledge';
  },
  names:{shore:'Pebble shore',crossing:'River crossing',crown:'Spring terrace',ledge:'Cliff ledge'},
  brick:()=>false,
  masses:[-1,1].flatMap(s=>[[-5.6,7.6],[-4.2,6.4],[-2.6,5],[-1,3.7],[.6,2.6],[2.1,1.7],[3.6,.9]].map(([z,h])=>[s*6.5,z,.95,h+.6])),
  peaks:[[0,13.2,-7],[-4.2,12.2,-7.6],[4.2,12.2,-7.6]],size:[8.5,8.8,7.2],table:1
 }
};
