// Use the original surveys directly. Importing the V1 active board would
// silently bind every encounter to the page's current URL.
import {roadIds,roadBoard} from '../../shrine/road-board.mjs';
import {winterBoard,winterIds} from '../../shrine/winter-boards.mjs';
import {isWinter,isContract} from '../../shrine/winter-index.mjs';
import * as nave from '../../shrine/basilica-board.mjs';
import * as granary from '../../shrine/thresher-board.mjs';

export const campaignIds=Object.freeze([...roadIds,'bell',...winterIds,'thresh']);
const cache=new Map();
const formation={
 ford:['B5','C6'],ferry:['J6','I7'],archive:['E8','G8'],kiln:['E8','G8'],
 gate:['C7','C8'],bell:['E7','G7']
};
const kinds={'.':'stone','%':'shelter','^':'lookout','+':'rune','~':'water','=':'court',
 r:'reeds','*':'beacon','!':'beacon',L:'boss',R:'boss',H:'boss',X:'boss'};
const copy=(list=[])=>Object.freeze([...list]);

export function campaignBoard(id){
 if(cache.has(id))return cache.get(id);
 if(!campaignIds.includes(id))throw new RangeError('Unknown campaign encounter '+id);
 const winter=isWinter(id),boss=id==='bell'||id==='thresh';
 const raw=boss?(winter?granary:nave):winter?winterBoard(id):roadBoard(id);
 const {home,field,coords}=raw,goal=boss?raw.seats.heart:raw.goal;
 const marked=glyph=>copy(field.filter(q=>q.kind===glyph).map(q=>q.id));
 const causeway=marked('='),bridges=copy(raw.bridges??(boss?[]:causeway));
 const party=copy(raw.party??formation[id]);
 const spawn=Object.freeze({mara:home,ivo:party[0],sela:party[1],...raw.spawns,...raw.seats});
 const positions=Object.create(null);
 const cells=copy(field.map(q=>{
  const glyph=q.kind,kind=bridges.includes(q.id)?'bridge':kinds[glyph];
  return positions[q.id]=Object.freeze({...q,glyph,kind,p:copy([q.x,q.y,q.z]),
   links:copy(q.links),edges:copy(q.edges)});
 }));
 Object.freeze(positions);
 const cell=key=>typeof key==='string'?positions[key]:undefined;
 const near=(key,dx,dz)=>{const q=cell(key);return q&&cell(coords(q.col+dx,q.row+dz))?.id};
 const stairs=copy(raw.stairs?.map(copy));
 const board=Object.freeze({...raw,id,raw,boss,winter,contract:isContract(id),party,spawn,
  goal,goals:copy(raw.goals??[goal]),types:raw.types??raw.names,
  width:Math.max(...raw.plan.map(row=>row.length)),height:raw.plan.length,
  plan:copy(raw.plan),cells,field:cells,positions,cell,near,point:key=>cell(key)?.p,
  elevation:(a,b)=>cell(a).level-cell(b).level,
  stairs,stair:raw.stair??(()=>false),causeway,bridges,bells:copy(),
  lanterns:copy(raw.lanterns),convoy:copy(raw.convoy),reeds:marked('r'),pools:marked('~'),
  rune:raw.font??marked('+')[0],seaLevels:copy([.032,.137,boss?.451:.335])});
 cache.set(id,board);
 return board;
}
