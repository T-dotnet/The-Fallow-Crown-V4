import {emit} from '../v2/acts/arts.mjs';
import {occupant,present} from './combat-company.mjs';

export function field(board){
 const {cell,aim,bridges,causeway}=board;
 const cross=at=>[at,...cell(at).edges];
 const wet=(s,at)=>!s.ice[at]&&(s.broken.includes(at)||cell(at)?.kind==='water'||
  s.tide===2&&causeway.includes(at)&&!drained(s,at));
 const conducts=(s,at)=>wet(s,at)||!!s.steam[at];
 function drained(s,at){
  if(board.id!=='cistern')return false;
  const side=Math.sign(cell(at).x-cell(board.goal).x);
  return side?s.bells.includes(board.goals[side<0?0:1]):s.bells.length>=2;
 }
 function circuit(s,at){
  const tiles=new Set([at]);
  if(conducts(s,at))for(const p of tiles)for(const q of cell(p).links)if(conducts(s,q))tiles.add(q);
  return [...tiles];
 }
 // Travel, pursuit and evacuation all use the same edges. Companions may
 // pass one another. An attack may enter an occupied tile only as its end.
 function routes(s,u,limit=u.move,hunt=false,closed=[]){
  const occupied=new Map(s.units.filter(present).map(v=>[v.at,v]));
  const blocked=new Set([...s.broken,...closed]);
  const first={at:u.at,cost:0,path:[u.at]};
  const seen=new Map([[u.at,first]]),queue=[first];
  while(queue.length){
   queue.sort((a,b)=>a.cost-b.cost);
   const step=queue.shift();
   if(step!==seen.get(step.at))continue;
   for(const p of cell(step.at).links){
    if(blocked.has(p))continue;
    const other=occupied.get(p),friend=other&&other.side!=='enemy'&&u.side!=='enemy';
    if(other&&!friend&&!(hunt&&other.side!=='enemy'))continue;
    const cost=step.cost+(wet(s,p)&&!u.wades?2:1);
    if(cost>limit||cost>=(seen.get(p)?.cost??Infinity))continue;
    const next={at:p,path:[...step.path,p],cost};
    seen.set(p,next);
    if(!other||friend)queue.push(next);
   }
  }
  if(!hunt&&u.side==='hero')for(const p of occupied.keys())seen.delete(p);
  seen.delete(u.at);
  return seen;
 }
 function step(events,u,path,forced=false){
  if(path.length<2)return;
  const last=path.at(-1);
  const e=emit(events,'move',u,last,path.slice(1),u.name+(forced?' swept to ':' → ')+last);
  e.path=path;e.forced=forced;
  u.echo=u.at;
  u.face=aim(path.at(-2),last);u.at=last;
  return e;
 }
 function steam(s,e,p){
  delete s.ice[p];delete s.fire[p];s.steam[p]=2;
  (e.mist??=[]).push(p);
 }
 function freeze(s,events,e){
  for(const p of e.tiles){
   if(s.fire[p])steam(s,e,p);
   else{delete s.steam[p];s.ice[p]=2}
  }
 }
 function ignite(s,events,e){
  const p=e.to;
  if(s.broken.includes(p))return;
  if(s.ice[p]||wet(s,p)){
   const melt=s.ice[p]?cross(p).filter(q=>s.ice[q]):[p];
   for(const q of melt)steam(s,e,q);
   if(e.kind==='ember')e.tiles=melt;
   return;
  }
  delete s.steam[p];
  if(!bridges.includes(p)){s.fire[p]=2;return}
  const rider=occupant(s,p);
  if(rider){
   const next=cell(p).links.filter(q=>!s.broken.includes(q)&&!occupant(s,q))
    .sort((a,b)=>Number(wet(s,a))-Number(wet(s,b))||cell(b).y-cell(a).y)[0];
   if(!next)return;
   step(events,rider,[p,next],true);
  }
  s.broken.push(p);
  emit(events,'break',null,p,[p],p+' bridge collapsed');
 }
 return {routes,circuit,wet,conducts,freeze,ignite,step,cross};
}
