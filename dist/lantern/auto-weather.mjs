// Compare legal casts in the same forecast shown to the player. A current
// may reach other targets at different strengths, including the caster.
const attacks=new Set(['strike','pin','frost','ember','storm','hook','whiteout','pyre','tempest','polestar']);

function score(s,r,foes,priority,id,forecast){
 let rank=-Infinity,value=id==='strike'?2:0;
 for(const hit of forecast.hits){
  const target=foes.find(f=>f.id===hit.id);
  if(!target){
   if(hit.id===s.active)value-=hit.damage+(hit.dead?100:0);
   continue;
  }
  const pending=s.intents.some(x=>x.actor===hit.id);
  const pin=(id==='pin'||id==='hook')&&pending&&!r.board.boss;
  const stopped=hit.interrupted||hit.frozen&&!target.frozen||pin;
  if(!hit.damage&&!stopped)continue;
  rank=Math.max(rank,priority(target));
  value+=hit.damage+(hit.dead?12:stopped?pending?6:3:0);
 }
 return rank+value;
}

export function weatherShots(s,r,h,foes,priority,menu){
 const b=r.board,cache=new Map();
 // Whiteout and Pyre are quick casts a trained hero can use on 1 AP.
 const options=menu.filter(o=>attacks.has(o.id));
 const minimum=Math.min(...options.map(o=>o.cost));
 const survey=r.attackSurvey(s,options);
 // Range bonuses on a trained hero depend on the target's distance.
 // Untrained companions can reuse a cast at every reachable landing.
 const kit=h.loadout;
 const ranged=kit&&(['ranger','lancer','dancer'].includes(kit.job)||
  ['keeneye','pointblank','crescent'].includes(kit.trait));
 return function shot(q){
  if(h.ap-Number(q!==h.at)<minimum)return;
  let state=s,choices=options;
  if(q!==h.at){
   // Project only casting-relevant changes on the surveyed move. Building
   // every movement clip and its full animation frames here stalls phones.
   const focus=Math.min(h.maxFocus,h.focus+Number(b.cell(q).kind==='rune'));
   const moved={...h,at:q,ap:h.ap-1,focus,moved:true};
   state={...s,units:s.units.map(u=>u===h?moved:u)};
   choices=survey(moved);
  }
  const band=q===h.at?'here':ranged?foes.map(f=>Math.min(4,b.dist(f.at,q))).join(''):'away';
  let best;
  for(const option of choices){
   const {id,tiles,enabled}=option;
   if(!enabled)continue;
   const seen=new Set();
   for(const to of tiles){
    if(seen.has(to))continue;
    if(id==='frost'&&kit?.trait!=='deepfreeze'&&!foes.some(f=>b.dist(f.at,to)<=1))continue;
    const key=band+' '+id+' '+(id==='tempest'?'':to);
    let result=cache.get(key);
    // Crossing into the circuit changes the caster's own risk.
    const shock=id==='storm'&&result?.tiles.includes(q);
    if(!result||shock!==result.shock){
     const forecast=r.forecastCast(state,option,to);
     const value=score(s,r,foes,priority,id,forecast);
     result={value,tiles:forecast.tiles,shock:id==='storm'&&forecast.tiles.includes(q)};
     cache.set(key,result);
    }
    if(id==='storm')for(const p of result.tiles)seen.add(p);
    if(result.value>0&&(!best||result.value>best.value))best={value:result.value,order:id,to};
   }
  }
  return best;
 };
}
