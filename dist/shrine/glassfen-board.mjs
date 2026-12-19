// One source of truth for the carved steps, collision, elevation and spell propagation.
export const plan=[
  '      ^^^^ ',
  '   ..^..^..',
  ' %.r.+....%',
  ' ...  ~~ r.',
  '... ~~~~ ..',
  '.r.=====..*',
  '...     .r.',
  ' .         '
];
const levels=[
  '      6666 ',
  '   33555555',
  ' 3333555555',
  ' 333  00 33',
  '111 0000 11',
  '11100000111',
  '111     111',
  ' 1         '
];
// Stair flights are part of the layout. Cliff edges cannot be crossed on foot.
export const stairs=[['B5','B4'],['E3','F3'],['E2','F2'],['J4','J3'],['J5','J4'],['I2','I1']];
export const types={'.':'Slate','%':'Shelter','^':'Lookout','+':'Rune stone','~':'Pool','=':'Causeway','*':'Amber beacon',r:'Reeds'};
export const coords=(col,row)=>String.fromCharCode(col+65)+(row+1);
export const positions={};
export const field=[];
for(const [row,line] of plan.entries())for(let col=0;col<line.length;col++){
  const kind=line[col]; if(kind===' ')continue;
  const id=coords(col,row),level=Number(levels[row][col]);
  positions[id]={id,col,row,kind,name:types[kind],level,x:col-5,z:row-3,
    y:kind==='~'?.012:kind==='='?.215:.102+level*.38,links:[],edges:[]};
  field.push(positions[id]);
}
export const cell=id=>positions[id];
export const near=(id,dx,dz)=>{const a=cell(id);return cell(coords(a.col+dx,a.row+dz))?.id};
export const stair=(a,b)=>stairs.some(([lo,hi])=>lo===a&&hi===b||lo===b&&hi===a);
for(const tile of field){
  for(const [dx,dz] of [[1,0],[0,-1],[-1,0],[0,1]]){
    const id=near(tile.id,dx,dz);
    if(!id)continue;
    tile.edges.push(id);
    const adjacent=cell(id);
    if(tile.level===adjacent.level||stair(tile.id,id)||
       (Math.max(tile.level,adjacent.level)===1&&Math.min(tile.level,adjacent.level)===0))tile.links.push(id);
  }
}
export const dist=(a,b)=>Math.abs(cell(a).col-cell(b).col)+Math.abs(cell(a).row-cell(b).row);
export const elevation=(a,b)=>cell(a).level-cell(b).level;
export const aim=(a,b)=>Math.atan2(cell(b).x-cell(a).x,cell(b).z-cell(a).z);
export const point=id=>{const a=cell(id);return [a.x,a.y,a.z]};
export const goal='K6';
export const causeway=field.filter(x=>x.kind==='=').map(x=>x.id);
export const home='B6';
export const oldIds={camp:home,start:'C6',plank1:'D6',plank2:'E6',plank3:'F6',plank4:'H6',reeds:'J7',beacon:goal,
  stairs:'B4',west:'C3',crest:'D2',lookout:'F2',ledge:'H2',steps:'J4',hollow:'B3',cairn:'G1',crown:'I1',alcove:'K3',
  slope0:'B4',slope1:'C4',slope2:'D3',slope3:'E3',bank1:'C5',bank2:'F5',bank3:'G5',bank4:'I6'};
