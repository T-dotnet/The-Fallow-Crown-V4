// The village errands use the same explicit stairs as the main campaign.
// Apprentices are listed in collapse order. Each cart takes two actions,
// first to the head of the slip and then aboard the waiting ferry.
export const villages={
 kiln:{
  home:'G10',party:['F10','H10'],spawns:{mire:'H5',extra:'F5',thorn:'D7'},
  sites:{C6:'Anya',K5:'Dima',C2:'Fedya',G2:'Kiln vent'},
  types:{'.':'Ochre brick',r:'Broken faience'},
  levels:[
   '-----777-----',
   '--666777555--',
   '--66-555-55--',
   '---4---5--5--',
   '--444335555--',
   '--33-3---33--',
   '--33-333333--',
   '--222222-22--',
   '---11111111--',
   '----11111----',
   '-----111-----'
  ],
  marks:{'^':'F1 J2 C5','%':'C8 J7 H3',r:'G8 I5 D3 K6','+':'F7'},
  stairs:['D9 D8','F9 F8','H9 H8','J9 J8','C8 C7','D8 D7','F8 F7','H8 H7','J8 J7',
   'K8 K7','J6 J5','K6 K5','C6 C5','D6 D5','F5 E5','D4 D3','G5 H5','E2 F2',
   'I2 H2','F3 F2','G3 G2','H3 H2']
 },
 mooring:{
  home:'G10',party:['F10','H10'],spawns:{mire:'D5',extra:'G4',thorn:'J5'},
  sites:{C8:'West cart',C3:'West slip',K8:'East cart',K3:'East slip',G1:'Last mooring'},
  cargo:['C8 C3','K8 K3'],
  types:{'.':'Quay stone','=':'Ferry boards'},
  levels:[
   '----11111----',
   '--111111111--',
   '--11--1--11--',
   '--11--3--11--',
   '--111333111--',
   '--11--5--11--',
   '--11-555-11--',
   '--113555311--',
   '--333333333--',
   '----33333----',
   '-----333-----'
  ],
  marks:{'^':'F7 H7','%':'D6 J6 G3 E9','+':'G5'},
  cables:'C7 C6 C5 C4 K7 K6 K5 K4 E5 I5 E2 F2 H2 I2',
  stairs:['C8 C9','D8 D9','D8 E8','J8 I8','J8 J9','K8 K9','E8 F8','I8 H8',
   'F9 F8','G9 G8','H9 H8','G5 G6','E5 F5','I5 H5','G3 G4']
 }
};
