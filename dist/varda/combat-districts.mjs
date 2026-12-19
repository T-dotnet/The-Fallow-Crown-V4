// A warning commits to a footprint when it is drawn. The apparatus can
// shut it down before impact, but the patrol cannot retarget a moving hero.
import {emit} from '../v2/acts/arts.mjs';
import {unit,occupant,party} from './combat-company.mjs';

export function district(board,field){
 const {id,cell,controls,dist,goal,near,aim}=board;
 const dry=(s,p)=>!s.ice[p]&&!field.wet(s,p);
 const shelter=(s,p)=>s.bells.some(q=>dist(q,p)<=2);
 function line(to,horizontal){
  const tiles=[to];
  for(const sign of [-1,1]){
   let p=to;
   for(let j=0;j<2;j++){
    p=horizontal?near(p,sign,0):near(p,0,sign);
    if(!p)break;
    tiles.push(p);
   }
  }
  return tiles;
 }
 function stagger(i,f){
  if(!i.path.length){i.interrupted=true;return}
  f.tactic=f.name+' can only advance to '+i.path.at(-1)+'.';
  Object.assign(i,{interrupted:false,order:'advance',label:'Staggered',power:0,tiles:[],description:f.tactic});
 }
 function plan(s,i){
  const f=unit(s,i.actor),bow=f.id==='extra',beast=f.id==='thorn';
  const open=controls.filter(p=>!s.bells.includes(p));
  const nearest=(from,sites)=>sites.slice().sort((a,b)=>dist(a,from)-dist(b,from))[0];
  const device=()=>nearest(f.at,open.filter(p=>p!==goal));
  function warn(order,label,description,site,tiles=i.tiles,to=i.to,power=i.power){
   Object.assign(i,{order,label,description,tiles,to,power,special:true});
   if(site)i.device=site;
   f.tactic=description;f.face=aim(i.from,to);
  }
  // On the approach the archer can already cover the ground just ahead
  // of the party. Aim from the announced landing, never beyond bow range.
  if(bow&&i.order==='advance'&&(id==='hospice'||id==='lastkey'||id==='toll'&&f.purse)){
   const lead=nearest(i.to,party(s).map(u=>u.at));
   const floor=board.cells.filter(c=>c.kind!=='water'&&dist(i.to,c.id)<=f.range&&
    (id!=='hospice'||!board.bridges.includes(c.id)));
   i.to=nearest(lead,floor.map(c=>c.id));
   i.order=f.effect;i.kind=id==='hospice'?'fire':'volley';
   i.tiles=field.cross(i.to);i.power=f.power;
  }
  if(id==='lastkey'&&(bow||f.id==='mire')){
   const gate=controls[bow?1:0];
   const text=s.bells.includes(gate)?'Guard or leave the marked step.':'Turn '+gate+' to stagger the '+(bow?'archer.':'pikeman.');
   if(bow)warn('eastbow','Chain bolts',text,gate);
   else warn('westpike','Chain lance',text,gate);
   if(f.staggered){delete f.staggered;stagger(i,f)}
   return;
  }
  if(beast&&id==='cistern'){
   const valve=device();
   if(valve){
    const tiles=[...new Set([...i.tiles,...field.cross(i.to).filter(p=>field.wet(s,p))])];
    warn('sluiceram','Sluice ram','Also hits adjacent water. Guard against the shove or turn '+valve+' to stop it.',valve,tiles);
   }else warn('rush','Dry charge','The valves are shut. The ram can no longer shove you.');
  }
  if(beast&&id==='courier'){
   const carrier=unit(s,s.carrier);
   warn('chase','Packet chase','Pass the packet to lose the hound, or step off its marked trail.',
    carrier?.at||controls[0],i.tiles,i.to,i.power+(carrier?.hp?2:0));
  }
  if(!bow)return;
  // The clerk and the alchemist can use their own buildings even when
  // the party is beyond bow range. Keep their declared approach intact.
  if(id==='witness'){
   warn('blackwrit','Black Writ','Drains 2 Focus. Guard on '+goal+' to reclaim 2 Focus and take no damage.',
    goal,field.cross(goal),goal,5);
   return;
  }
  if(id==='dye'&&open.length){
   const vat=open[(s.round-1)%open.length];
   const a=cell(vat),tiles=board.cells.filter(c=>Math.max(Math.abs(c.col-a.col),Math.abs(c.row-a.row))<=1).map(c=>c.id);
   warn('vial','Indigo vial','Poisons for 2 rounds. Seal or freeze '+vat+' to stop the splash. Ice protects a step.',vat,tiles,vat,4);
   return;
  }
  if(i.order==='advance')return;
  const to=i.to;
  if(id==='feast'){
   const row=s.round%2===1;
   warn('firewheel','Firewheel · '+(row?'row':'column'),'Rotates each round. Ice and water block flame. Freeze '+to+' to quench it.',
    null,line(to,row),to,5);
   i.axis=row?'row':'column';
  }
  if(id==='glass'&&device()){
   const mirror=device();
   const a=cell(mirror),b=cell(to),row=Math.abs(a.col-b.col)>Math.abs(a.row-b.row);
   i.kind='volley';
   warn('sunshaft','Prism shot','Turn '+mirror+' to reverse the beam. Steam or shelter stops the shot.',mirror,line(to,row));
  }
  if(id==='hospice'){
   i.sheets=s.bells.length;
   warn('cinders','Cinder rain','Raise a sheet to stop the volley. Raised sheets block cinders within 2 steps.',nearest(to,open));
  }
  if(id==='salvage')warn('harpoon','Dock harpoon','Pulls you 1 step toward the harpooner. Guard or take cover in steam or shelter.');
  if(id==='toll'&&f.purse){
   const a=cell(i.path.at(-1)||f.at),b=cell(to),row=Math.abs(a.col-b.col)>Math.abs(a.row-b.row);
   const beyond=row?near(to,Math.sign(b.col-a.col),0):near(to,0,Math.sign(b.row-a.row));
   const tiles=beyond?[...field.cross(to),...field.cross(beyond)]:field.cross(to);
   warn('scatter','Penny scatter','Steal the 12 silver to stop the volley. Spread out or hide in cover.',null,[...new Set(tiles)],to,4);
  }
 }
 function react(s,events,interrupt,action){
  // An escort that has already acted loses its next attack instead.
  if(id==='lastkey'&&action==='beacon'){
   const device=events[0].to,west=device===controls[0],f=unit(s,west?'mire':'extra');
   if(f.hp&&!s.intents.some(i=>i.actor===f.id&&!i.interrupted)){
    f.staggered=true;
    f.tactic=f.name+' loses the next attack';
    const e=emit(events,'interrupt',f,f.at,[f.at],f.tactic,f.id);
    e.order=west?'westpike':'eastbow';e.device=device;
   }
  }
  for(const i of s.intents){
   if(!i.special||i.interrupted||i.order==='advance')continue;
   const f=unit(s,i.actor),{order,device}=i;
   if(!f.hp)continue;
   let stop=false;
   if(order==='firewheel'){
    i.tiles=i.tiles.filter(p=>dry(s,p));
    stop=!i.tiles.includes(i.to);
   }else if(order==='vial'){
    i.tiles=i.tiles.filter(p=>!s.ice[p]);
    stop=s.bells.includes(device)||!!s.ice[device];
   }else if(order==='sunshaft'||order==='sluiceram')stop=s.bells.includes(device)||order==='sunshaft'&&!!s.steam[device];
   else if(order==='cinders'){
    i.tiles=i.tiles.filter(p=>!shelter(s,p));
    stop=s.bells.length>i.sheets||!i.tiles.includes(i.to);
   }else if(order==='chase')stop=action==='relay';
   else if(order==='scatter')stop=!f.purse;
   else if(order==='westpike'||order==='eastbow')stop=action==='beacon'&&events[0]?.to===device;
   if(!stop)continue;
   if(!events){i.interrupted=true;continue}
   interrupt(s,events,f);
   // Winches and seals interrupt a strike during a committed march.
   // Keep that approach on the timeline, with no damaging footprint.
   if(id==='lastkey'||order==='vial'){
    stagger(i,f);
    if(i.path.length)events.at(-1).text+=' · Advance only';
   }
  }
 }
 function pull(s,events,f,v){
  if(v.side!=='hero')return;
  const step=cell(v.at).links.filter(p=>dist(f.at,p)<dist(f.at,v.at)&&!s.broken.includes(p)&&!occupant(s,p))
   .sort((a,b)=>Math.cos(aim(v.at,f.at)-aim(v.at,b))-Math.cos(aim(v.at,f.at)-aim(v.at,a)))[0];
  if(step)field.step(events,v,[v.at,step],true);
 }
 return {plan,react,pull};
}

export function markAttack(e,i){
 if(i.special){
  e.order=i.order;
  if(i.device)e.device=i.device;
  if(i.axis)e.axis=i.axis;
 }
}
