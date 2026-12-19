// Act V · The Fallow Crown. The former river bed runs beneath the causeway.
// The ferry piers stand one course lower than the public court. G5–I5 are
// the three broad landings of the Keeper's stair.
const levels=[
 // ABCDEFGHIJKLMNO
   ' 3333     33   ',
   ' 33334444433   ',
   ' 333344444333  ',
   ' 3333444443333 ',
   '   2  333  2 2 ',
   ' 1222222222222 ',
   '112222222222221',
   '111  22222  111',
   '111  22222  11 ',
   '     22222   1 ',
   '     22222   1 ',
   '     22222     '
];
const heights=[0,.93,1.34,1.88,2.42];
const cells=levels.flatMap((line,r)=>Array.from(line,(level,c)=>level===' '?null:{
 id:String.fromCharCode(c+65)+(r+1),p:[c-7,heights[+level],r-5]
}).filter(Boolean));
export const board={
 view:{look:[0,2.42,-1.75],span:21.1,yaw:-.042,pitch:.467},
 detail:{look:[0,3.64,-3],span:5.77,yaw:.113,pitch:.186},
 scenic:{look:[0,2.84,-1],span:21.66,yaw:-.237,pitch:.321},
 cells,controls:['L4','J4','G5'],supplies:['B6','N8'],
 flooded:['L3','M3','M4','N4','N5','L5','L6','M6','K6','J6','I6','H6','G6','H7','G7','F7','G8','H8','I8'],
 spawn:{mara:'H9',archer:'F10',mage:'J10',boss:'H3',mire:'F3',extra:'J3'}
};

import {group,smooth} from './forge.mjs';
import {palace} from './foreshore-granary-palace.mjs';
import {bridge} from './foreshore-granary-bridge.mjs';
import {torrent} from './foreshore-granary-torrent.mjs';
import {harbour} from './foreshore-granary-ferry.mjs';
import {river} from './foreshore-granary-river.mjs';
import {dawn} from './foreshore-granary-dawn.mjs';
export function build(art){
 const town=group(art.solids),effects=group(art.hidden);
 const updates=[palace(art,town,board),bridge(art,town,board),torrent(art,effects),harbour(art,town,board),river(art,effects),dawn(art,effects)];
 function tick(time,view=board.view,reduce=false,state={}){
  const t=reduce?2.4:time;
  const {u}=art;
  if(u?.climate){
   u.climate.value=6;
   u.deepTint?.value.set(.015,.078,.199);
   u.shoalTint?.value.set(.108,.406,.566);
   u.horizon?.value.set(.277,.313,.492);
   if(u.tide)u.tide.value=.73;
   if(u.night)u.night.value=.102;
   if(u.veil)u.veil.value=.022;
   if(u.sea)u.sea.value=.012;
   u.flame?.value.set(-7.541,2.049,-1.584);
   if(u.beacon)u.beacon.value=.739;
  }
  const done=state.done||[];
  const p=state.progress||0;
  const flow=[...board.controls].reverse().map(id=>{
   if(state.action==='interact'&&state.targets?.includes(id))return smooth(.27,.94,p);
   return (done.includes(id)||state.result==='win')?1:0;
  });
  for(const step of updates)step(t,view,state,flow);
 }
 return {tick};
}

export {dask} from './foreshore-granary-dask.mjs';
