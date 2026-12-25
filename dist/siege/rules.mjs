// What a castle adds to the rules of a hall: a shut gate, boiling oil, two
// stone throwers, high ground, and captives who join whoever frees them.
import {companions,fielded} from '../lantern/companions.mjs';

const find=(s,id)=>s.units.find(u=>u.id===id);
const squad=s=>s.units.filter(u=>u.side==='hero'&&u.hp>0);
const wardens=s=>s.units.filter(u=>u.side==='enemy'&&u.hp>0);
export const captive=u=>u.side==='captive';
const held=s=>s.units.filter(captive);
// Four blows break the gate. Anyone inside can simply lift the bar.
export const strength=4,reach=15,stone=16,splash=8,oil=7,missile=8,toll=8,river=6;

// ---- Deployment
// The three captives are companions who did not come with this company.
const waiting=['healer','guard','smith','scout','marshal','torch','archer','mage'];
export function imprison(b,add,profile){
 const {cages}=b.dungeon.works,here=fielded(profile);
 waiting.filter(code=>!here.includes(code)).slice(0,cages.length).forEach((code,i)=>{
  const {id,name,hp,power,range,move,technique,description,recruit,role}=companions.find(c=>c.recruit===code);
  const u=add([id,name,hp,power,range,move,technique,description],null,{kind:id,recruit,role,side:'captive',ap:0,face:0});
  u.at=cages[i];
 });
}
export function besiege(b,s){
 const {gate,own,enemy}=b.dungeon.works;
 s.siege={gate:0,taken:false,shots:{}};
 // A blocked tile cannot be entered. It can still be worked from beside it.
 s.broken=[own,enemy,b.dungeon.works.bell,...gate].filter(Boolean);
}

// ---- Height
// Three levels of advantage count, in both directions. Magic that no one
// casts from a place, such as falling stone, is not affected.
export function slope(b,from,to){
 const a=b.cell(from),c=b.cell(to);
 if(!a||!c)return 0;
 const rise=a.level-c.level;
 return rise>=3?3:rise<=-3?-2:0;
}

// ---- Things to work
const shut=(b,s)=>b.dungeon.works.gate.length>0&&s.siege.gate<strength;
const keeper=(b,s)=>find(s,b.dungeon.keeper);
// The church stays shut until its bell has rung.
const barred=(b,s)=>!!b.dungeon.works.bell&&!s.siege.rung;
const loaded=(s,q)=>s.siege.shots[q]!==s.round;
const engines=(b,s)=>{const {own,enemy}=b.dungeon.works;return [own,s.siege.taken&&enemy].filter(Boolean)};
// The stone goes where it does most harm. Ties go to the nearest guard. A
// warded guard shrugs off one blow, so no stone is wasted there.
export function aimed(b,s,q){
 const foes=wardens(s).filter(u=>{const d=b.dist(q,u.at);return d>2&&d<=reach});
 const harm=(u,n)=>u.ward?0:Math.min(n,u.hp);
 const worth=u=>harm(u,stone)+foes.filter(v=>v!==u&&b.dist(u.at,v.at)===1).reduce((n,v)=>n+harm(v,splash),0);
 return foes.filter(u=>worth(u)>0).sort((a,c)=>worth(c)-worth(a)||b.dist(q,a.at)-b.dist(q,c.at)||(a.id<c.id?-1:1))[0];
}
export function stations(b,s){
 if(s.result)return [];
 const {gate,enemy,bell}=b.dungeon.works,list=[];
 if(!keeper(b,s).hp&&!barred(b,s))list.push(b.goal);
 list.push(...held(s).map(u=>u.at));
 if(shut(b,s))list.push(...gate);
 if(enemy&&!s.siege.taken)list.push(enemy);
 if(bell&&!s.siege.rung)list.push(bell);
 for(const q of engines(b,s))if(loaded(s,q)&&aimed(b,s,q))list.push(q);
 return list;
}
const inside=(b,s,q)=>{const a=find(s,s.active);return !!a&&b.cell(a.at).row<b.cell(q).row};
export function verb(b,s,q){
 const {gate,own,enemy,bell}=b.dungeon.works;
 if(q===bell)return 'Ring bell';
 return gate.includes(q)?inside(b,s,q)?'Unbar gate':'Ram gate':q===own?'Fire':q===enemy?s.siege.taken?'Fire':'Seize':q===b.goal?'Open':'Free';
}
export function objective(b,s){
 const lord=keeper(b,s),left=held(s).length;
 if(!lord.hp)return barred(b,s)?'Ring the great bell at '+b.dungeon.works.bell:'Open the door at '+b.goal;
 return (b.dungeon.works.gate.length?(shut(b,s)?'Gate '+s.siege.gate+'/'+strength:'Gate open')+' · ':b.dungeon.works.bell?(s.siege.rung?'Bell rung':'Bell silent')+' · ':'')+'Captives '+(b.dungeon.works.cages.length-left)+'/'+b.dungeon.works.cages.length+' · '+b.dungeon.words.keeper+' '+lord.hp+' HP';
}
export function hint(b,s){
 if(!keeper(b,s).hp&&barred(b,s))return 'Climb the belfry and ring the bell at '+b.dungeon.works.bell+'.';
 if(!keeper(b,s).hp)return 'Reach the door at '+b.goal+' with 1 AP to spare.';
 if(s.round<4)return b.dungeon.words.hint;
 const next=held(s)[0];
 if(next)return 'Free '+next.name+' from the cage at '+next.at+' and they fight for you.';
 return b.dungeon.words.climb;
}
// Auto frees captives and breaks the gate on the way, and shoots when it can.
export function answer(b,s){
 const all=stations(b,s),{own,enemy,gate}=b.dungeon.works,a=find(s,s.active);
 if(!keeper(b,s).hp)return [barred(b,s)?b.dungeon.works.bell:b.goal];
 const near=q=>a&&(a.at===q||b.cell(a.at).links.includes(q));
 return all.filter(q=>q===own||q===enemy&&s.siege.taken?near(q):true).filter(q=>!gate.includes(q)||near(q)||s.round<5);
}

export function work(b,s,a,q,{hit},emit){
 const {gate,own,enemy,bell}=b.dungeon.works,say=(kind,text,extra={})=>emit({kind,order:'use',actor:a.id,from:a.at,to:q,hits:[],stopped:[],tiles:[q],...extra,text});
 if(q===b.goal){s.bells.push(q);return say('use','The door opens')}
 if(gate.includes(q)){
  const bar=b.cell(a.at).row<b.cell(q).row;
  s.siege.gate=bar?strength:s.siege.gate+1;
  if(!shut(b,s))s.broken=s.broken.filter(p=>!gate.includes(p));
  return say('fracture',shut(b,s)?'The gate shakes · '+s.siege.gate+'/'+strength:bar?'The bar lifts · The gate opens':'The gate breaks open',{tiles:[...gate]});
 }
 if(q===bell){
  // One stroke. It stops every blow the guards were about to strike.
  s.siege.rung=true;
  const foes=wardens(s),stopped=[...new Set(s.intents.filter(x=>x.actor!=='field').map(x=>x.actor))];
  s.intents=s.intents.filter(x=>x.actor==='field');
  const hits=foes.map(u=>hit(s,u,toll,'physical',{side:'hero'}));
  return say('charge','The great bell rings · Every guard staggers',{tiles:[q,...foes.map(u=>u.at)],hits,stopped});
 }
 const friend=s.units.find(u=>captive(u)&&u.at===q);
 if(friend){
  // They pick up their arms and can act this round.
  friend.side='hero';friend.ap=friend.maxAP;friend.moved=false;friend.acted=false;
  const i=s.timeline.findIndex(id=>find(s,id).side==='enemy');
  s.timeline.splice(i<0?s.timeline.length:i,0,friend.id);
  return say('use',friend.name+' is free and joins you');
 }
 if(q===enemy&&!s.siege.taken){
  s.siege.taken=true;s.intents=s.intents.filter(x=>x.shot!==enemy);
  return say('use','The mangonel is yours');
 }
 const mark=aimed(b,s,q);
 s.siege.shots[q]=s.round;
 const tiles=[mark.at,...b.cell(mark.at).edges],hits=wardens(s).filter(u=>tiles.includes(u.at)).map(u=>hit(s,u,u===mark?stone:splash,'physical',{side:'hero'}));
 say('fracture',['Stone away',...hits.map(h=>find(s,h.id).name+(h.damage?' −'+h.damage+' HP':' shielded'))].join(' · '),{tiles:[q,...tiles],hits,shot:q,aim:mark.at});
}

// ---- Warnings
export function warnings(b,s){
 const {works}=b.dungeon,list=[],heroes=squad(s),{dist,cell}=b;
 const surge=(name,tiles,to,power,element,extra)=>list.push({actor:'field',kind:'surge',name,from:tiles[0],to,tiles,power,element,...extra});
 // Oil falls on the gate while the keeper stands and someone is under it.
 if(find(s,'oil')?.hp&&s.round%2===0&&heroes.some(u=>works.oil.some(q=>dist(q,u.at)<=3)))
  surge('Boiling oil',[...works.oil],works.oil[2],oil,'fire',{brand:true});
 // The river comes down over the crossings when someone is near one.
 if(works.flood.length&&s.round%2===0&&heroes.some(u=>works.flood.some(q=>dist(q,u.at)<=3)))
  surge('River surge',[...works.flood],works.flood[0],river,'ice');
 // The mangonel throws at whoever stands out in the open below it.
 const marks=!works.enemy?[]:heroes.filter(u=>{const d=dist(works.enemy,u.at);return d>3&&d<=20&&cell(u.at).kind!=='shelter'});
 if(works.enemy&&!s.siege.taken&&s.round>1&&s.round%2===1&&marks.length){
  const at=marks[(s.round-1)/2%marks.length|0].at;
  surge('Mangonel stone',[at,...cell(at).edges],at,missile,'earth',{shot:works.enemy,aim:at});
 }
 return list;
}
