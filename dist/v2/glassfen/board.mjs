// Glassfen uses the V1 shrine survey, including the six real stair flights.
// The V2 terrain renderer and the battle resolver see one frozen tile set.
import * as fen from '../../shrine/glassfen-board.mjs';

export const home=fen.home,goal=fen.goal,rune='F3';
export const spawn=Object.freeze({
 mara:home,ivo:'B7',sela:'B5',mire:'I6',extra:'D3',thorn:'H2'
});
export const plan=Object.freeze([...fen.plan]);
export const stairs=Object.freeze(fen.stairs.map(pair=>Object.freeze([...pair])));
export const causeway=Object.freeze([...fen.causeway]);
export const bridges=Object.freeze(['E6','G6']);
export const reeds=Object.freeze(fen.field.filter(q=>q.kind==='r').map(q=>q.id));
export const pools=Object.freeze(fen.field.filter(q=>q.kind==='~').map(q=>q.id));
export const bells=Object.freeze([]);
export const seaLevels=Object.freeze([.032,.137,.276]);

const kinds={'.':'stone','%':'shelter','^':'lookout','+':'rune','~':'water','=':'court','*':'beacon',r:'reeds'};
const tiles=Object.create(null);
export const cells=Object.freeze(fen.field.map(q=>{
 const glyph=q.kind,plank=bridges.includes(q.id);
 const tile=Object.freeze({...q,glyph,kind:plank?'bridge':kinds[glyph],
  name:plank?'Timber span':q.name,p:Object.freeze([q.x,q.y,q.z]),
  links:Object.freeze([...q.links]),edges:Object.freeze([...q.edges])});
 tiles[tile.id]=tile;
 return tile;
}));
Object.freeze(tiles);
export const field=cells;
export const cell=id=>typeof id==='string'?tiles[id]:undefined;
export const point=id=>cell(id)?.p;
export const near=(id,dx,dz)=>{const a=cell(id);return a&&cell(fen.coords(a.col+dx,a.row+dz))?.id};
export const stair=(a,b)=>stairs.some(([p,q])=>(p===a&&q===b)||(q===a&&p===b));
export const dist=(a,b)=>Math.abs(cell(a).x-cell(b).x)+Math.abs(cell(a).z-cell(b).z);
export const elevation=(a,b)=>cell(a).level-cell(b).level;
export const aim=(a,b)=>Math.atan2(cell(b).x-cell(a).x,cell(b).z-cell(a).z);
