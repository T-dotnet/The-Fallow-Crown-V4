// A station is a place on the map, never an invisible fourth hero. Its
// physical state is derived entirely from the same journal as the fight.
const done=s=>q=>s.bells.includes(q);
const loaded=(b,s)=>b.cargo.filter(([,slip])=>done(s)(slip)).length;
const saved=(b,s)=>b.apprentices.filter(done(s)).length;

export function stations(b,s){
 if(done(s)(b.goal))return [];
 if(b.id==='kiln'){
  const waiting=b.apprentices.filter(q=>!done(s)(q)&&!s.buried.includes(q));
  if(saved(b,s)>=2)waiting.unshift(b.goal);
  return waiting;
 }
 const carts=b.cargo.map(track=>track.find(q=>!done(s)(q))).filter(Boolean);
 return carts.length?carts:[b.goal];
}
export function verb(b,q){
 if(b.id==='kiln')return q===b.goal?'Vent':'Rescue';
 if(q===b.goal)return 'Cast off';
 return b.cargo.some(([start])=>start===q)?'Push':'Load';
}
export function loss(b,s){
 if(b.id==='kiln')return s.buried.length>1?'Two ledges fell before help arrived':'';
 const n=loaded(b,s);
 if(s.round>3&&!n)return 'The tide cut off both families';
 return s.round>5&&n<2?'The tide cut off the second family':'';
}
export function objective(b,s){
 if(s.result==='loss')return loss(b,s)||(s.round>s.limit?'Time ran out':'The company fell');
 if(done(s)(b.goal))return b.id==='kiln'?'Kiln vented':'Ferry away';
 if(b.id==='kiln'){
  const n=saved(b,s);
  if(n>=2)return 'Open the vent at '+b.goal+' · '+n+' safe';
  const next=stations(b,s)[0];
  return next?'Rescue '+n+'/2 · '+next+' by R'+(2+b.apprentices.indexOf(next)):'Ledges lost';
 }
 const n=loaded(b,s);
 return n===2?'Cast off at '+b.goal+' by R6':'Load '+n+'/2 · Next by R'+(n?5:3);
}
export function hint(b,s){
 const sites=stations(b,s);
 if(b.id==='kiln'){
  if(sites[0]===b.goal)return 'Stand beside '+b.goal+' and spend 1 AP to open the vent by round 6.';
  return 'Rescue at '+sites.join(' or ')+'. Stand beside a ledge with 1 AP to spare.';
 }
 if(sites[0]===b.goal)return 'Stand beside '+b.goal+' and spend 1 AP to cast off by round 6.';
 return sites.map(q=>verb(b,q)+' at '+q).join(' or ')+'. Load a family by round '+(loaded(b,s)?5:3)+'.';
}

// An active collapse always centres on the same ledge. A cart that has
// reached its slip can close that side's flood gate, never redirect a wave.
export function warning(b,s){
 const fall=b.id==='kiln';
 let tiles,site;
 if(fall){
  site=b.apprentices[s.round-2];
  if(!site||done(s)(site)||s.buried.includes(site))return;
  tiles=[site,...b.cell(site).edges];
 }else{
  const danger=b.cargo.filter(([,q],i)=>!done(s)(q)&&(s.round>=3||i===s.round-1));
  tiles=b.cells.filter(c=>c.level===1&&c.kind!=='shelter'&&
   danger.some(([,q])=>Math.abs(c.x-b.cell(q).x)<=1)).map(c=>c.id);
  if(!tiles.length)return;
 }
 return {actor:'field',kind:'surge',name:fall?'Rockfall':'Rising tide',from:tiles[0],to:site??tiles.at(-1),
  tiles,power:fall?10:8,element:fall?'earth':'storm'};
}
export function interact(b,s,q){
 const next=warning(b,s);
 s.intents=s.intents.filter(x=>x.actor!=='field');
 if(next)s.intents.push(next);
 if(b.id==='kiln')return (q===b.goal?'Vent open':b.cell(q).name+' rescued')+' · '+saved(b,s)+' safe';
 if(q===b.goal)return 'Both families aboard · The ferry leaves';
 const track=b.cargo.find(([start])=>start===q);
 return track?'Cart at '+track[1]+' · Load at the slip':'Family aboard · '+loaded(b,s)+'/2';
}
