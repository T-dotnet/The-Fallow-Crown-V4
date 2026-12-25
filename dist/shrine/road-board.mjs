// The five crossings between Glassfen and the basilica. Numbers are terrace
// elevations. Zero is the waterline, with selected spans decked in timber.
const layouts={
 ford:{
  home:'B6',goal:'I4',object:'Orders tent',
  levels:[
   '      44   ',
   '  33  444  ',
   ' 333003333 ',
   ' 111003333 ',
   ' 111000111 ',
   ' 111000111 ',
   '  1100 11  ',
   '   100     '
  ],
  marks:{'^':'D2 I2','%':'C3 I7',r:'C5 I3 I6','+':'D7','=':'E5 F5 G5'},
  stairs:['C4 C3','D4 D3','H5 H4','J5 J4','G3 G2','I3 I2'],
  spawns:{mire:'H4',extra:'C3',thorn:'H6'}
 },
 ferry:{
  home:'J7',goal:'B2',object:'Third lantern',
  levels:[
   '           ',
   ' 111   33  ',
   ' 1110 3333 ',
   '  11000111 ',
   ' 111000011 ',
   '  11100111 ',
   '   1100111 ',
   '    1  11  '
  ],
  marks:{'^':'I2','%':'C5 J4',r:'E7 H3','+':'D7','=':'E4 F4 G4 F6 G6'},
  stairs:['H4 H3','J4 J3'],
  spawns:{mire:'F6',extra:'H3',thorn:'C4'},
  lanterns:['I6','G3','B2']
 },
 archive:{
  home:'F8',goal:'F2',object:'Salt plinth',
  levels:[
   '  55   55  ',
   '  5555555  ',
   ' 3333 3333 ',
   ' 3330 0333 ',
   '  1000001  ',
   '  1100011  ',
   '   11111   ',
   '    111    '
  ],
  marks:{'^':'C1 I1','%':'C3 I3',r:'B4 J4','+':'F7','=':'E6 F6 G6'},
  stairs:['C5 C4','I5 I4','C3 C2','E3 E2','G3 G2','I3 I2'],
  spawns:{mire:'H3',extra:'E2',thorn:'C5'}
 },
 kiln:{
  home:'F8',goal:'C2',second:'I2',object:'Fire seal',
  levels:[
   '  6     6  ',
   ' 666   666 ',
   '  4444444  ',
   '  44   44  ',
   ' 222222222 ',
   '  1011101  ',
   '  1111111  ',
   '    111    '
  ],
  marks:{'^':'C4 I4','%':'C7 I7',r:'E3 G3 C5 I5 E7 G7','+':'F5'},
  stairs:['C6 C5','E6 E5','G6 G5','I6 I5','C5 C4','D5 D4','H5 H4','I5 I4','C3 C2','D3 D2','H3 H2','I3 I2'],
  spawns:{mire:'C4',extra:'F3',thorn:'H5'}
 },
 gate:{
  home:'B7',goal:'F3',object:'Sluice wheel',
  levels:[
   '   44 44   ',
   '  444 444  ',
   '  4444444  ',
   ' 222020222 ',
   ' 110010011 ',
   '  1100011  ',
   ' 111   111 ',
   '  1     1  '
  ],
  marks:{'^':'D1 H1','%':'I7',r:'C4 I4','+':'D7','=':'E6 F6 G6'},
  stairs:['C5 C4','F5 F4','I5 I4','C4 C3','F4 F3','I4 I3'],
  spawns:{mire:'E3',extra:'D1',thorn:'H4'}
 }
};

const coords=(col,row)=>String.fromCharCode(col+65)+(row+1);
const cached=new Map();
export function roadBoard(id){
 if(cached.has(id))return cached.get(id);
 if(!Object.hasOwn(layouts,id))throw new RangeError('Unknown Act I road '+id);
 const board=buildRoadBoard(id,layouts[id]);
 cached.set(id,board);return board;
}

// All chapters use the same physical links for picking, walking, and stairs.
// The original islands are offset half a tile toward the camera. The broad
// winter islands have their own centre and may carry several objectives.
export function buildRoadBoard(id,def){
 const {home,goal,second,spawns,centre=[5,3]}=def;
 const goals=def.goals??(second?[goal,second]:[goal]);
 const types={'.':'Stone','%':'Shelter','^':'Lookout','+':'Rune stone','~':'Pool','=':'Causeway',
  r:'Reeds','*':def.object,'!':def.object,...def.types};
 const kinds=Object.fromEntries(goals.map(tile=>[tile,tile===goal?'*':'!']));
 for(const [kind,cells] of Object.entries(def.marks))for(const tile of cells.split(' '))kinds[tile]=kind;
 const field=[],positions={},plan=[];
 for(const [row,line] of def.levels.entries()){
  let bands='';
  for(const [col,digit] of [...line].entries()){
   if(digit===' '){bands+=' ';continue}
   const tile=coords(col,row),level=parseInt(digit,36),kind=kinds[tile]??(level?'.':'~');
   bands+=kind;
   const t={id:tile,col,row,level,kind,name:def.names?.[tile]??types[kind],x:col-centre[0],z:row-centre[1],
    y:kind==='='?.215:level?.102+.38*level:.012,links:[],edges:[]};
   field.push(t);positions[tile]=t;
  }
  plan.push(bands);
 }
 const cell=tile=>positions[tile];
 const point=tile=>{const t=cell(tile);return [t.x,t.y,t.z]};
 const near=(tile,dx,dz)=>{const a=cell(tile);return cell(coords(a.col+dx,a.row+dz))?.id};
 const dist=(a,b)=>Math.abs(cell(a).col-cell(b).col)+Math.abs(cell(a).row-cell(b).row);
 const aim=(a,b)=>Math.atan2(cell(b).x-cell(a).x,cell(b).z-cell(a).z);
 const elevation=(a,b)=>cell(a).level-cell(b).level;
 const stairs=def.stairs.map(pair=>pair.split(' '));
 const stair=(a,b)=>stairs.some(([lo,hi])=>lo===a&&hi===b||lo===b&&hi===a);
 for(const tile of field){
  for(const [dx,dz] of [[1,0],[0,-1],[-1,0],[0,1]]){
   const b=near(tile.id,dx,dz);if(!b)continue;
   tile.edges.push(b);
   if(tile.level===cell(b).level||Math.max(tile.level,cell(b).level)<=1||stair(tile.id,b))tile.links.push(b);
  }
 }
 return {id,home,goal,goals,spawns,lanterns:def.lanterns??[],
  plan,field,positions,types,cell,point,near,aim,dist,coords,elevation,stair,stairs,
  causeway:field.filter(t=>t.kind==='=').map(t=>t.id),oldIds:{}};
}
export const roadIds=Object.freeze(Object.keys(layouts));
