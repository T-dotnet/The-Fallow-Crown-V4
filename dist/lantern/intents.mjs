import {standing,unit,squad,arms,nests,birdParts} from './roster.mjs';
import {warning} from './village-tactics.mjs';
import * as depths from '../dungeon/rules.mjs';
import {weather} from '../v3/weather.mjs';
import {lordWarnings} from '../v3/heroic/rules-attacks.mjs';

// Plan once, at the end of the previous round. Actors may change position
// before the blow falls. A telegraph never rotates under a moving player.
export function threats(b,steps){
 const id=b.id,dist=b.dist,cell=b.cell;
 function area(test){return b.cells.filter(test).map(c=>c.id)}
 function side(q){return cell(q).col-cell(b.spawn.boss).col}
 function push(s,q,actor,occupied={}){
  const toward=actor==='mire',sideStep=actor==='left'?-1:1;
  const target=unit(s,actor).at;
  let p=q;
  // Gusts follow stairs and landings. A parapet or an occupied tile stops the push.
  for(let n=0;n<(toward?1:2);n++){
   const a=cell(p);
   const choices=a.links.filter(k=>!steps.blocks(s,k)&&!(k in occupied?occupied[k]:standing(s,k))&&
    (toward?dist(k,target)<dist(p,target):cell(k).row>a.row||cell(k).col===a.col+sideStep));
   const cost=key=>toward?dist(key,target):-cell(key).row*10-sideStep*cell(key).col;
   const next=choices.sort((p,q)=>cost(p)-cost(q))[0];if(!next)break;
   p=next;
  }
  return p;
 }
 function force(s,x){
  const occupied={},changes={};
  // Resolve back-to-front so a row of soldiers slides as a line.
  const victims=squad(s).filter(a=>x.tiles.includes(a.at)&&!a.guard).sort((a,c)=>
   cell(c.at).row-cell(a.at).row||Math.abs(cell(c.at).x)-Math.abs(cell(a.at).x));
  for(const u of victims){
   const to=push(s,u.at,x.actor,occupied);
   occupied[u.at]=false;occupied[to]=true;changes[u.id]=to;
  }
  return changes;
 }
 function plan(s){
  if(b.heroic&&!b.dungeon)return lordWarnings(b,s);
  const round=s.round,heroes=squad(s),list=[];
  if(!heroes.length||s.result)return list;
  const choose=(u,score)=>heroes.slice().sort((a,c)=>score(a)-score(c)||dist(a.at,u.at)-dist(c.at,u.at))[0].at;
  const aim=(u,kind,to,tiles,element=u.affinity,power=u.power,name=u.technique,from=u.at)=>
   list.push({actor:u.id,name,kind,from,to,tiles:[...new Set(tiles)],power,element});
  function env(name,tiles,element,power){
   if(tiles.length)list.push({actor:'field',kind:'surge',name,from:tiles[0],to:tiles.at(-1),tiles,power,element});
  }
  function arc(q,n=1){return area(c=>dist(c.id,q)<=n)}
  const actors=s.airborne?[...steps.foes(s),unit(s,'boss')]:steps.foes(s);
  for(const u of actors){
   if(u.egg||u.frozen||b.dungeon&&(birdParts.includes(u.id)||depths.waits(b,s,u)))continue;
   const p=cell(u.at),west=u.id==='left';
   if(id==='firebird'){
    if(nests.includes(u.id)){
     const to=choose(u,h=>dist(u.at,h.at));
     aim(u,'peck',to,[to]);
    }else if(u.id==='boss'){
     if(round%2===0){
      const lane=[0,-3,3][(round/2-1)%3];
      const tiles=area(c=>c.row>=3&&Math.abs(side(c.id)-lane)<=1);
      const center=tiles.slice().sort((a,c)=>Math.abs(cell(a).row-7)+Math.abs(side(a)-lane)-Math.abs(cell(c).row-7)-Math.abs(side(c)-lane))[0];
      aim(u,'dive',center,tiles,'fire',17,'Sunfall');
     }else aim(u,'launch',u.at,[],'fire',0,'Take flight');
    }else{
     const tiles=area(c=>c.row>=3&&(west?side(c.id)<0:side(c.id)>0)&&Math.abs(side(c.id))<=Math.ceil(c.row*.63)+(round>4?2:1));
     const q=tiles.reduce((k,q)=>dist(k,u.at)>dist(q,u.at)?k:q);
     aim(u,'gust',q,tiles);
    }
    continue;
   }
   if(b.boss&&!b.dungeon){
    let q=choose(u,h=>Math.abs(side(h.at)-(west?-2:2)));
    if(u.id==='boss'){
     q=heroes[(round-1)%heroes.length].at;
     const tiles=id==='daybreak'?area(c=>Math.abs(side(c.id))<=(round%2?1:0)||dist(c.id,q)<=1):
      id==='seedvault'?area(c=>c.row===cell(q).row&&c.level<=4||dist(c.id,q)<=1):arc(q,1);
     aim(u,'decree',q,tiles);
    }else{
     const sign=west?-1:1;
     const tiles=id==='rampart'?area(c=>side(c.id)===sign&&c.row>p.row||c.id===q):
      id==='seedvault'?area(c=>c.row===cell(q).row&&sign*side(c.id)>0):
       area(c=>c.row>p.row&&Math.abs(side(c.id)-sign*(round%2===0?2:4))<=(c.row>=5?1:0));
     aim(u,'sweep',tiles.includes(q)?q:tiles.at(-1),tiles);
    }
    continue;
   }
   const kin=b.dungeon&&depths.aid(b,s,u);
   if(kin){
    aim(u,'attack',kin.at,[],u.affinity,0,u.technique,u.at);list.at(-1).aid=kin.id;continue;
   }
   const wolf=u.technique==='Bite'||u.hunts,to=choose(u,h=>wolf?100*h.hp/h.max:dist(u.at,h.at));
   const target=cell(to);
   const escape=c=>Math.abs(c.col-target.col)+Math.abs(c.row-target.row);
   const paths=steps.routes(s,u),footing=[u.at,...Object.keys(paths)];
   // The dungeon's creatures know better than to stand on a trapped plate.
   const free=b.dungeon?.task==='plates'&&!s.solved?footing.filter(q=>!b.controls.includes(q)):footing,possible=free.length?free:footing;
   // In the basilica they would rather strike from beside a lit candle, and
   // the hound goes after the candles before anything else.
   const wax=b.dungeon?.task==='candles'&&!s.solved?s.bells:[],hound=u.snuffs&&wax.length;
   const lure=q=>{
    if(!wax.length)return 0;
    const near=Math.min(...wax.map(c=>c===q||cell(c).edges.includes(q)?0:dist(c,q)));
    return hound?near*200:near?0:-2.5;
   };
   const rank=q=>dist(q,to)<=u.range?(q===u.at?0:paths[q].length)+lure(q):100+dist(q,to)+lure(q);
   const from=possible.sort((a,c)=>rank(a)-rank(c))[0];
   const path=paths[from]||[];
   if(dist(from,to)>u.range){
    aim(u,'advance',from,[],u.affinity,0,'Advance',u.at);list.at(-1).path=path;continue;
   }
   const origin=cell(from);
   let tiles=[to];
   switch(u.technique){
    case 'Hammer':tiles=area(c=>c.id===to||escape(c)===1&&dist(c.id,from)>dist(to,from));break;
    case 'Prism':case 'Gore':{
     const dx=origin.col-target.col,dz=origin.row-target.row;
     tiles=area(c=>Math.abs((c.row-origin.row)*dx-(c.col-origin.col)*dz)<Math.hypot(dx,dz)*.62&&
      dist(c.id,from)<=u.range+1&&dist(c.id,to)<=dist(to,from));
     break;
    }
    case 'Hail':tiles=area(c=>Math.abs(c.row-target.row)<=1&&Math.abs(c.col-target.col)<=1);break;
    case 'Sky lance':tiles=area(c=>c.row===target.row&&Math.abs(c.col-target.col)<=1);break;
    case 'Discharge':tiles=area(c=>escape(c)<=1||b.bridges.includes(c.id)&&dist(c.id,from)<=3);break;
    case 'Arc':tiles=arc(to,2);break;
   }
   const special=b.dungeon&&depths.footprint(b,u,from,to);
   if(special)tiles=special.tiles;
   aim(u,u.technique==='Hook'||u.pulls?'hook':'attack',to,tiles,u.affinity,u.power,u.technique,from);
   list.at(-1).path=path;
   if(special?.extra)Object.assign(list.at(-1),special.extra);
   if(u.affix==='thirsting')list.at(-1).siphon=true;
  }
  if(b.dungeon)return list.concat(depths.warnings(b,s,weather(s,b)));
  if(b.contract){
   const pending=warning(b,s);
   if(pending)list.push(pending);
  }
  if(id==='stormlift')env('Lightning',b.conductors.concat(b.bridges.filter(q=>(cell(q).col<6)===(round%2===1))),'storm',7);
  if(id==='seedvault')env('Flood',area(c=>c.level<=Math.min(3,Math.floor((round+1)/2))&&!b.controls.includes(c.id)),'ice',5);
  if(id==='quarry'&&round>1)env('Rockfall',area(c=>c.row===[8,4,1][s.bells.length]&&c.kind!=='shelter'),'earth',5);
  return list;
 }
 function danger(s){
  const out={};
  for(const x of s.intents){
   for(const q of x.tiles)out[q]=(out[q]||0)+x.power;
  }
  for(const q in s.fire)out[q]=(out[q]||0)+4;
  return out;
 }
 return {plan,danger,force};
}
