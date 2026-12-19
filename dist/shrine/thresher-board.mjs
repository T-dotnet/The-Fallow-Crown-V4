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
export const thresherCuts={
 bell:'<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="9.5"/><path d="M16 1v3m0 24v3M1 16h3m24 0h3M5.5 5.5l2 2m17 17 2 2M5.5 26.5l2-2m17-17 2-2M16 24V10m0 11q-5 0-5-4 4 0 5 4zm0 0q5 0 5-4-4 0-5 4zm0-6q-4 0-4-3 3 0 4 3zm0 0q4 0 4-3-3 0-4 3z" stroke-width="1.6"/>',
 hammer:'<path d="M18 22C2 25-2 2 17 2q6 0 10 5C13-1 6 14 18 17l3 2-3 3ZM18 22l7 7q3 2 5-2l-8-8M22 24l3-3"/><circle cx="19" cy="19.5" r="2"/><path d="M8 16q-5-6 2-11" stroke-width="1.4"/>',
 censer:'<path d="M6 9h20l2 17H4L6 9ZM9 9V4h4v5m6 0V2h4v7M7 29h18M9 26v-6a7 7 0 0 1 14 0v6M13 25v-6m6 6v-6"/><path fill="currentColor" stroke="none" d="M16 25c-5-3 2-5 0-10 5 4 1 6 2 7l2-2q0 4-4 5Z"/>',
 halo:'<circle cx="16" cy="16" r="12.5"/><circle cx="16" cy="16" r="3"/>'+
  Array.from({length:8},(_,i)=>'<path transform="rotate('+45*i+' 16 16)" stroke-width="1.25" fill="currentColor" d="M15 11q-3-2-2-5h3q-1 3 1 5Z"/>').join(''),
 heart:'<path d="M13 2h6l.6 3.6 2.8 1.2 3-2 3.9 4.1-2.1 3 1.1 2.5L31 15v4l-3.1.7-1.1 2.5 1.7 2.6-4 3.9-2.8-1.9-2.4 1.1-.6 2.2h-5.4l-.6-2.2-2.4-1.1-2.8 1.9-4-3.9 1.7-2.6-1.1-2.5L1 19v-4l2.7-.6 1.1-2.5-2.1-3 3.9-4.1 3 2 2.8-1.2L13 2Z" stroke-width="1.75"/><circle cx="16" cy="16.5" r="7"/><path d="m16 13 3 3.5-3 3.5-3-3.5Z" fill="currentColor" stroke="none"/>'
};
