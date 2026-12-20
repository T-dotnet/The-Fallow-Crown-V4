import {weather} from '../weather.mjs';
import {grounded} from './rules.mjs';

// Commit a whole footprint when the party readies. A shove, a sidestep or
// a mid-round phase change can never turn an old mark into a different hit.
export function lordWarnings(b,s){
 const {cell,dist,id}=b,heroes=s.units.filter(u=>u.hp&&u.side==='hero'),orders=[];
 if(!heroes.length||s.result)return orders;
 const find=key=>s.units.find(u=>u.id===key);
 const boss=find('boss'),sky=weather(s,b),fury=s.phase===2;
 const area=test=>b.cells.filter(test).map(c=>c.id);
 const centre=cell(boss.at).col;
 function warn(u,heroic,name,to,tiles,power){
  const kind=u===boss?'decree':'sweep';
  orders.push({actor:u.id,kind,heroic,name,from:u.at,to,tiles,power,element:u.affinity});
 }
 function surge(name,tiles,power,element=boss.affinity){
  if(tiles.length)orders.push({actor:'field',kind:'surge',heroic:'surge',name,
   from:tiles[0],to:tiles.at(-1),tiles,power,element});
 }
 const focus=heroes[(s.round-1)%heroes.length].at;
 for(const [i,key] of ['left','right'].entries()){
  const u=find(key);
  if(!u.hp)continue;
  const side=i?1:-1;
  const onSide=c=>side*(c.col-centre)>0;
  const priority=h=>dist(u.at,h.at)+(onSide(cell(h.at))?0:4);
  // Both opening volleys aim at the approaches, leaving even the last
  // initiative slot a chance to act before the first damaging attack.
  const q=s.round===1?(i?'J':'D')+(id==='rimeway'?9:8):
   heroes.slice().sort((a,c)=>priority(a)-priority(c))[0].at;
  const at=cell(q);
  if(id==='quarry'){
   const tiles=area(c=>c.level===at.level&&dist(c.id,q)<=2);
   warn(u,'hammer',u.technique,q,tiles,u.power);
  }else if(id==='rimeway'){
   const a=cell(u.at),dx=at.col-a.col,dz=at.row-a.row;
   const width=.63*Math.hypot(dx,dz);
   const tiles=area(c=>Math.abs((c.col-a.col)*dz-(c.row-a.row)*dx)<=width&&
    dist(u.at,c.id)<=dist(u.at,q)+1&&dist(q,c.id)<=dist(u.at,q));
   warn(u,'antler',u.technique,q,tiles,u.power);
  }else if(b.races){
   // Each blade reaps a broad arc towards the middle of the dam.
   // Run its wheel and the shortened swing reaches only one side.
   const pinned=s.bells.includes(b.wheels[i]);
   const tiles=area(c=>c.id===q||Math.abs(c.row-at.row)<=(pinned?0:1)&&
    (onSide(c)||!pinned&&c.col===centre)&&Math.abs(c.level-at.level)<=2);
   warn(u,'scythe',pinned?'Pinned claw':u.technique,q,tiles,pinned?9:u.power);
  }else{
   const weak=grounded(b,s,i);
   const tiles=area(c=>c.id===q||!weak&&(c.row===at.row&&Math.abs(c.col-at.col)===1||
    onSide(c)&&b.bridges.includes(c.id)));
   warn(u,'coil',weak?'Residual arc':u.technique,q,tiles,weak?5:u.power);
  }
 }
 const at=cell(focus),power=boss.power+(fury?4:0);
 if(id==='quarry'){
  const tiles=area(c=>c.id===focus||c.kind!=='shelter'&&
   (c.level===at.level||fury&&Math.abs(c.level-at.level)<=2));
  warn(boss,'quake',fury?'Double quake':boss.technique,focus,tiles,power);
  if(s.phase)surge('Falling ore',area(c=>c.row===(s.round%2?3:4)||c.kind==='shelter'),7);
 }else if(id==='rimeway'){
  const vertical=s.phase&&s.round%2===0;
  const tiles=area(c=>c.level===0||Math.abs(vertical?c.col-at.col:c.row-at.row)<=(fury?1:0));
  warn(boss,'whiteout',vertical?'Whiteout · column':'Whiteout · row',focus,tiles,power+2*Number(sky==='snow'));
  if(s.phase)surge('Splintering ice',area(c=>c.level>=3&&(s.round%2?c.col<centre:c.col>centre)),7);
 }else if(b.races){
  // Scent follows old wounds, not a fighter's next move. Lock the target
  // before the round starts so a retreat can deny the wolf its meal.
  const prey=heroes.slice().sort((a,c)=>a.hp/a.max-c.hp/c.max||dist(a.at,focus)-dist(c.at,focus))[0];
  const q=prey.at;
  const tiles=area(c=>dist(c.id,q)<=(fury?2:1)&&Math.abs(c.level-cell(q).level)<=2);
  const drain=!s.phase?0:fury?12:8;
  warn(boss,'devour',drain?'Devour · Drain '+drain:boss.technique,q,tiles,power);
  orders.at(-1).drain=drain;
  if(s.phase){
   const west=s.round%2!==0;
   surge(west?'West spillway':'East spillway',
    area(c=>c.level>=5&&(west?c.col<centre:c.col>centre)||b.races[west?0:1].includes(c.id)),8,'physical');
  }
 }else{
  const high=Math.max(...heroes.map(h=>cell(h.at).level));
  const q=heroes.filter(h=>cell(h.at).level===high).sort((a,c)=>dist(a.at,focus)-dist(c.at,focus))[0].at;
  const tiles=area(c=>b.conductors.includes(c.id)||dist(c.id,q)<=(fury?2:1));
  warn(boss,'tempest',fury?'Crown vortex':boss.technique,q,tiles,power+2*Number(sky==='storm'));
  if(s.phase)surge('Live cables',area(c=>b.bridges.includes(c.id)&&(s.round%2?c.col<=centre:c.col>=centre)),8);
 }
 return orders;
}
