// The apparatus of the city is part of combat. Trace light against the
// board itself so that the forecast and the painted beam cross the same
// squares, even on a rotated phone. No random target selection.
import {emit,hurt,restore} from '../v2/acts/arts.mjs';
import {foes,party} from './combat-company.mjs';

function line(board,from,to){
 const a=board.cell(from),b=board.cell(to),dx=b.x-a.x,dz=b.z-a.z;
 const length=Math.hypot(dx,dz)||1;
 return board.cells.flatMap(p=>{
  const x=p.x-a.x,z=p.z-a.z,d=(dx*x+dz*z)/length;
  return d>=-.001&&d<=length+.001&&Math.abs(x*dz-z*dx)/length<=.5?[{at:p.id,d}]:[];
 }).sort((a,b)=>a.d-b.d).map(p=>p.at);
}

export function cityWorks(board){
 const {id,goal,controls,cell,dist}=board;
 function discharge(s,events,u,from){
  // Both valves feed the same aqueduct from opposite ends. Flooded steps
  // bordering it conduct the surge, but an ice-covered step is insulated.
  const row=cell(from).row;
  const affected=board.cells.filter(c=>!s.ice[c.id]&&!s.broken.includes(c.id)&&
    (c.row===row||Math.abs(c.row-row)===1&&c.kind==='water'));
  const tiles=affected.sort((a,b)=>dist(from,a.id)-dist(from,b.id)).map(c=>c.id);
  const end=controls.find(p=>p!==from&&p!==goal);
  const e=emit(events,'storm',u,end,tiles,'The sluice breaks over the fifth row');
  e.order='spill';e.from=from;
  for(const tile of tiles)if(s.fire[tile]){
   delete s.fire[tile];s.steam[tile]=2;
   (e.mist??=[]).push(tile);
  }
  for(const target of foes(s))if(tiles.includes(target.at))hurt(s,e,target,6);
  for(const ally of party(s))if(tiles.includes(ally.at))restore(e,ally,0,1);
  return e;
 }
 function reflect(s,events,u,from){
  // A rotating mirror seeks the nearest unshrouded patrol. Steam can be
  // placed deliberately to skip a guard and burn the fighter behind it.
  const shot=foes(s).map(v=>({v,line:line(board,from,v.at)}))
   .filter(t=>!t.line.some(key=>s.steam[key]))
   .sort((a,b)=>dist(a.v.at,from)-dist(b.v.at,from))[0];
  const to=shot?.v.at||goal,tiles=shot?.line||line(board,from,to);
  const e=emit(events,'storm',u,to,tiles,shot?'Reflected sun · '+shot.v.name:'Sun on the ice gate');
  e.order='prism';e.from=from;
  for(const v of foes(s))if(tiles.includes(v.at)){
   const frozen=!!s.ice[v.at];
   hurt(s,e,v,frozen?12:8);
   if(frozen){delete s.ice[v.at];s.steam[v.at]=2;(e.mist??=[]).push(v.at)}
  }
  return e;
 }
 function rescue(s,events,u,window){
  const ward=controls.indexOf(window);
  const label=['River ward · Party +6 HP','Upper ward · Party +2 Focus','Garden ward · Party warded'][ward];
  const e=emit(events,'rally',u,window,party(s).map(a=>a.at),label);
  e.order='relief';
  for(const a of party(s)){
   if(ward===2)a.ward=true;
   restore(e,a,ward===0?6:0,ward===1?2:0);
  }
  return e;
 }
 return function respond(s,events,u,o,to){
  if(o.id==='frost'&&id==='dye'&&controls.includes(to)&&!s.bells.includes(to)){
   // Aim directly into the vat. A glancing edge of a frost cross only
   // insulates a tread, it cannot stop up the mouth of the vat.
   s.bells.push(to);
   const e=emit(events,'ring',u,to,[to],'Ice seals the vat at '+to,'beacon');
   e.order='seal';e.signal={bells:s.bells.slice()};
   events[0].text+=' · Seal '+to;
  }
  if(o.id!=='beacon')return;
  let e;
  if(id==='cistern'&&to!==goal)e=discharge(s,events,u,to);
  if(id==='glass'&&to!==goal)e=reflect(s,events,u,to);
  if(id==='hospice')e=rescue(s,events,u,to);
  if(e){
   const losses=e.hits.filter(h=>h.damage).map(h=>s.units.find(v=>v.id===h.id).name+' −'+h.damage);
   events[0].text+=' · '+(losses.join(', ')||e.text);
  }
 };
}
