// Resolve every mark against the squares chosen at the start of the round.
// Both forecast and journal replay get the same roots, even after a dodge.
const heart=s=>s.units.find(u=>u.body==='gulletLily');
const captive=s=>s.units.find(u=>u.swallowed);
const rescue=12;
export function lilyObjective(s){
 const held=captive(s),flower=heart(s);
 if(held){
  const turns=Math.min(2,held.swallowed.until-s.round);
  return held.name+' swallowed · '+turns+' turn'+(turns===1?'':'s')+' · Deal '+(flower.hp-held.swallowed.freeAt)+' to free';
 }
 return 'Gullet Lily · '+flower.hp+' HP · Strike '+flower.at;
}
export function lilyPlan(b,s,heroes){
 const flower=heart(s),round=s.round,plans=[];
 if(!flower?.hp||!heroes.length||s.result)return plans;
 const open=b.cells.filter(c=>c.kind!=='shelter'&&!s.units.some(u=>u.side==='enemy'&&u.hp&&u.at===c.id));
 const area=test=>open.filter(test).map(c=>c.id);
 const warn=(u,tiles,extra={})=>{
  if(u.hp&&!u.frozen&&tiles.length)plans.push({actor:u.id,kind:'attack',name:u.technique,from:u.at,to:tiles[0],tiles,power:u.power,element:'physical',...extra});
 };
 if(!captive(s)&&s.lastRelease!==round){
  const jaws=area(c=>b.dist(c.id,flower.at)<=2).sort((a,z)=>b.dist(a,flower.at)-b.dist(z,flower.at));
  warn(flower,jaws,{bite:true});
 }
 for(const leaf of s.units.filter(u=>u.body==='westLeaf'||u.body==='eastLeaf')){
  const west=leaf.body==='westLeaf',centre=b.cell(flower.at);
  const side=c=>west?c.col<centre.col:c.col>centre.col;
  // Alternate between the two approaches on each side of the lily.
  const flank=heroes.filter(u=>side(b.cell(u.at)));
  const target=flank.length?flank[(round-1)%flank.length]:null;
  const row=target?b.cell(target.at).row:centre.row+((west?1:-1)*(round%2?2:-2));
  warn(leaf,area(c=>side(c)&&c.row===row));
 }
 return plans;
}

export function gardenHazards(b,s,heroes){
 const r=s.round-1,group=(name,tiles,power,element)=>({
  actor:'field',kind:'surge',name,from:tiles[0],to:tiles.at(-1),tiles,power,element
 });
 const safe=q=>b.cell(q)?.kind==='shelter'||s.units.some(u=>u.side==='enemy'&&u.hp&&u.at===q);
 const patches=[['E4','I8'],['D8','J4'],['E8','I4'],['D4','J8']][r%4];
 const cloud=b.cells.filter(c=>!safe(c.id)&&patches.some(q=>b.dist(q,c.id)<=1)).map(c=>c.id);
 const roots=new Set();
 const prey=heroes.filter(u=>!safe(u.at)&&!cloud.includes(u.at));
 if(r&&prey.length)roots.add(prey[(r-1)%prey.length].at);
 const beds=['D8','J4','F9','F4','H6','E8','F8','C7','G5','K7','I6','G9'];
 for(let i=0;roots.size<3&&i<beds.length;i++){
  const q=beds[(r*3+i)%beds.length];
  if(!safe(q)&&!cloud.includes(q))roots.add(q);
 }
 return [group('Spiked roots',[...roots],8,'earth'),group('Toxic pollen',cloud,6,'earth')];
}

// A bite can pull in one unprotected survivor. Reserve no empty square for
// the victim. A rescuer can step into the gap and the spit finds a clear tile.
export function swallow(s,hits,emit){
 const flower=heart(s);
 if(!flower.hp||captive(s))return;
 const heroes=s.units.filter(u=>u.side==='hero'&&u.hp);
 const caught=hits.find(h=>h.damage>0&&!h.guarded&&!h.dead&&!h.reaction);
 if(!caught||heroes.length<2)return;
 const victim=heroes.find(u=>u.id===caught.id);
 victim.swallowed={until:s.round+3,freeAt:Math.max(0,flower.hp-rescue)};
 victim.ap=0;
 s.timeline=s.timeline.filter(key=>key!==victim.id);
 emit({kind:'hook',order:'swallow',actor:flower.id,victim:victim.id,from:flower.at,to:victim.at,
  tiles:[victim.at],text:victim.name+' swallowed for two turns · Deal '+(flower.hp-victim.swallowed.freeAt)+' to the heart to free them'});
}
export function settleLily(b,s,emit){
 const flower=heart(s),held=captive(s);
 if(held&&(!flower.hp||flower.hp<=held.swallowed.freeAt||s.round>=held.swallowed.until||
   !s.units.some(u=>u.side==='hero'&&u.hp&&!u.swallowed)||s.round>s.limit)){
  const empty=b.cells.filter(c=>!s.units.some(u=>u!==held&&u.hp&&u.at===c.id));
  held.at=empty.sort((a,z)=>b.dist(a.id,held.at)-b.dist(z.id,held.at))[0].id;
  delete held.swallowed;
  s.lastRelease=s.round;
  emit({kind:'hatch',order:'release',actor:held.id,from:flower.at,to:held.at,tiles:[held.at],text:held.name+' is free at '+held.at});
 }
 if(!flower.hp){
  for(const u of s.units)if(u.side==='enemy')u.hp=0;
  s.result='win';
 }
}
