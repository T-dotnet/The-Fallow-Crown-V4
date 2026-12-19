// The Drowned Bell. The arms rest on C4/I4, with a magic focus at F2 and
// the sealed heart on F3. Stair joins are explicit; the nave is open water.
export const coords=(col,row)=>String.fromCharCode(col+65)+(row+1);
export const plan=[
 '           ',
 '   .^H^.   ',
 ' ....X.... ',
 ' .L..=..R. ',
 ' ...~~~... ',
 '  .r...r.  ',
 '   ..+..   ',
 '    ...    ',
];
const levels=[
 '           ',
 '   44344   ',
 ' 233333332 ',
 ' 222111222 ',
 ' 121000121 ',
 '  1111111  ',
 '   11111   ',
 '    111    ',
];
export const names={'.':'Marble','~':'Nave pool','^':'Bell tower','+':'Font','=':'Gangway',r:'Reeds',L:'Stone fist',R:'Censer',H:'Halo',X:'Heart'};
export const home='F8',seats={hammer:'C4',censer:'I4',halo:'F2',heart:'F3'};
export const field=[],positions={};
for(const [row,line] of plan.entries())for(const [col,kind] of [...line].entries()){
 if(kind===' ')continue;
 const id=coords(col,row),level=Number(levels[row][col]);
 const t={id,col,row,kind,name:names[kind],level,x:col-5,z:row-3,y:level?.102+.38*level:.012,links:[],edges:[]};
 positions[id]=t;field.push(t);
}
export const cell=id=>positions[id];
export const point=id=>{const t=cell(id);return [t.x,t.y,t.z]};
export const near=(id,dx,dz)=>{const a=cell(id);return cell(coords(a.col+dx,a.row+dz))?.id};
export const dist=(a,b)=>Math.abs(cell(a).col-cell(b).col)+Math.abs(cell(a).row-cell(b).row);
export const aim=(a,b)=>Math.atan2(cell(b).x-cell(a).x,cell(b).z-cell(a).z);
for(const t of field)for(const [dx,dz] of [[1,0],[0,-1],[-1,0],[0,1]]){
 const b=cell(near(t.id,dx,dz));if(!b)continue;
 t.edges.push(b.id);if(Math.abs(b.level-t.level)<=1)t.links.push(b.id);
}
