// The old channel runs north under the granary. Bronze straps at F6 and
// J6 connect its water to the outriggers. The sluice at H5 reaches the
// central axle only when the water rises.
export const id='thresh',coords=(col,row)=>String.fromCharCode(col+65)+(row+1);
export const home='H11',party=['G10','I10'],seats={hammer:'D5',censer:'L5',halo:'H2',heart:'H3'};
export const goal=seats.heart,font='H9';
export const plan=[
 '               ',
 '   .^^rHr^^.   ',
 '  .....X.....  ',
 '  .r...=...r.  ',
 ' .^Lr..=..rR^. ',
 '..r..~~~~~..r..',
 '....=..~..=....',
 ' ...r..~..r... ',
 '  ...=.+.=...  ',
 '    .......    ',
 '     .....     ',
];
const levels=[
 '               ',
 '   344333443   ',
 '  23333333332  ',
 '  22222122222  ',
 ' 2322110112232 ',
 '212110000011212',
 '211101101101112',
 ' 1111110111111 ',
 '  11101110111  ',
 '    1111111    ',
 '     11111     ',
];
export const names={'.':'Granary flagstone','~':'Old channel','=':'Sluice','^':'Watch stair',
 '+':'Mill spring',r:'Sheaves',L:'Sickle',R:'Furnace',H:'Fan',X:'Drive'};
export const types=names,field=[],positions=Object.create(null);
for(const [row,line] of plan.entries())for(const [col,kind] of [...line].entries()){
 if(kind===' ')continue;
 const id=coords(col,row),level=Number(levels[row][col]);
 const y=kind==='~'?.012:kind==='='?.259:.12+level*.38;
 const t={id,row,col,kind,name:names[kind],level,x:col-7,y,z:row-5,edges:[],links:[]};
 field.push(t);positions[id]=t;
}
export const cell=id=>positions[id];
export const point=id=>{const t=cell(id);return [t.x,t.y,t.z]};
export const near=(id,dx,dz)=>{const a=cell(id);return cell(coords(a.col+dx,a.row+dz))?.id};
export const dist=(a,b)=>Math.abs(cell(a).col-cell(b).col)+Math.abs(cell(a).row-cell(b).row);
export const aim=(a,b)=>Math.atan2(cell(b).x-cell(a).x,cell(b).z-cell(a).z);
for(const t of field)for(const [dx,dz] of [[1,0],[0,-1],[-1,0],[0,1]]){
 const b=cell(near(t.id,dx,dz));if(!b)continue;
 t.edges.push(b.id);if(Math.abs(t.level-b.level)<=1)t.links.push(b.id);
}

// Engravings for the battle standard and locks, on the HUD's 32-unit grid.
import {relicCuts} from './relic-icons.mjs';
export const thresherCuts=relicCuts(true);
