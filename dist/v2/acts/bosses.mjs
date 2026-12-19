// The old surveys and windups own each giant's geometry. V2 owns the
// party, combat orders, surface durations and deterministic replay events.
import * as bell from '../../shrine/boss-rules.mjs';
import * as thresher from '../../shrine/thresher-rules.mjs';
import {start as company,options as orders,danger} from '../rules.mjs';

const unit=(s,id)=>s.units.find(u=>u.id===id);
const at=(s,id)=>s.units.find(u=>u.hp&&u.at===id);
const party=s=>s.units.filter(u=>u.hp&&u.side==='hero');
const parts=s=>s.units.filter(u=>u.side==='enemy');
const exposed=s=>parts(s).filter(u=>u.hp&&!(u.id==='heart'&&s.sealed));
const ready=u=>u?.hp&&!(u.moved&&u.acted);
const focus=(u,n=1)=>{u.focus=Math.min(u.maxFocus,u.focus+n)};
const copy=s=>structuredClone({...s,undo:null});
const limbs=['hammer','censer','halo'];
const waterNames=['Low water','Water rising','High water'];
const self=id=>['guard','end','undo'].includes(id);
const kit=company();
const heroes=party(kit);
const notes={
 bash:'Hit for 6 and stagger a winding limb.',
 pin:'Hit for 5 and interrupt a winding limb.',
 ember:'Hit for 6. Ignite dry ground or melt ice into steam.',
 storm:'Hit for 7. Water carries Storm into connected mechanisms and hurts allies for 5.',
 frost:'Freeze a cross for 2 rounds. Hit for 4 and interrupt winding limbs. Fire becomes steam.'
};
const books=new Map(heroes.map(u=>[u.id,orders(kit,u.id).filter(o=>o.group!=='context')
 .concat({id:'undo',label:'Undo move',group:'context',cost:0,description:'Return to the previous square.',range:0})
 .map(o=>({...o,description:notes[o.id]||o.description}))]));

function emit(events,kind,u,to,tiles,text,target=to){
 const event={kind,actor:u?.id||'',from:u?.at||to,to,target,tiles:[...tiles],text,hits:[]};
 events.push(event);
 return event;
}
function hurt(e,u,power,dodged=false){
 const damage=dodged?0:Math.min(u.hp,u.guard?Math.floor(power/2):power);
 u.hp-=damage;
 e.hits.push({id:u.id,at:u.at,damage,hp:u.hp,heal:0,guarded:u.guard,dodged,dead:!u.hp});
}
function heal(e,u,n,charge){
 const amount=Math.min(n,u.max-u.hp),before=u.focus;
 focus(u,charge);u.hp+=amount;
 e.hits.push({id:u.id,at:u.at,damage:0,heal:amount,hp:u.hp,focus:u.focus-before,dead:false,guarded:false});
}

export function bossRules(board){
 const {id,cell,cells,spawn,goal,seats,rune,dist,aim}=board;
 if(id!=='bell'&&id!=='thresh')throw new RangeError('Unknown boss board '+id);
 const winter=id==='thresh',giant=winter?thresher:bell;
 const core=winter?'Drive':'Heart',spring=winter?'Mill spring':'Font';
 const inlets=winter?[['F6','hammer'],['J6','censer'],['H5','halo'],['H4','heart']]:
  [['E5','hammer'],['G5','censer'],['F5','heart']];
 const water=(p,tide)=>cell(p)?.kind==='water'||tide===2&&cell(p)?.kind==='court';
 const wet=(s,p)=>!s.ice[p]&&water(p,s.tide);
 const conducts=(s,p)=>wet(s,p)||!!s.steam[p];
 const cross=p=>[p,...cell(p).edges];
 function start(){
  const s={round:1,active:'mara',result:null,undo:null,tide:0,nextTide:1,broken:[],bells:[],
   boss:true,thresher:winter,sealed:true,rune:false,ice:{},fire:{},steam:{},intents:[],
   units:[...heroes.map(u=>({...u,at:spawn[u.id],face:aim(spawn[u.id],goal)})),
    ...giant.start().foes.map(f=>({...f,side:'enemy',kind:f.id,move:0,range:0,power:0,
     focus:0,maxFocus:0,guard:false,moved:false,acted:false,face:aim(f.at,spawn.mara)}))]};
  plan(s,'halo');
  return s;
 }
 function plan(s,previous){
  // Lock the target and shape once. The drive grows four additional
  // blades only when it starts a NEW windup below half health.
  const candidates=Array.from({length:3},(_,k)=>limbs[(limbs.indexOf(previous)+1+k)%3]);
  const part=candidates.find(id=>unit(s,id).hp)||'heart';
  const source=unit(s,part),target=party(s)[0];
  const rays=winter&&part==='heart'&&source.hp*2<=source.max;
  s.intent={part,at:target.at,rays};
  const w=giant.threat({foes:parts(s),intent:s.intent,ice:s.ice});
  s.intents=[];
  if(!w)return;
  const description=part==='heart'?'Step off the mark or use steam. The core cannot be interrupted.':
   part==='hammer'?'Move, interrupt the limb or Guard to parry.':w.note;
  s.intents.push({actor:part,from:source.at,kind:w.kind,to:w.at,tiles:w.tiles,power:w.damage,
   label:w.name,description,rays,pattern:w.pattern,interrupted:false});
  source.face=aim(source.at,w.at);source.power=w.damage;
 }
 function check(s,events){
  const alive=party(s);
  if(s.sealed&&!limbs.some(id=>unit(s,id).hp)){
   s.sealed=false;
   const heart=unit(s,'heart');
   heart.name='Exposed '+core;heart.tactic='Attack the exposed '+core+' at '+goal+'.';
   emit(events,'interrupt',heart,goal,[goal],core+' exposed',heart.id);
  }
  s.intents=s.intents.filter(i=>unit(s,i.actor).hp);
  if(!alive.length)s.result='loss';
  else if(!unit(s,'heart').hp)s.result='win';
  if(!s.result)return false;
  s.intents=[];s.undo=null;
  const u=unit(s,s.active);
  emit(events,s.result,u,u.at,[u.at],objective(s));
  return true;
 }

 function routes(s,u){
  const open=[{at:u.at,cost:0,path:[u.at]}],seen=new Map([[u.at,open[0]]]);
  while(open.length){
   open.sort((a,b)=>a.cost-b.cost);
   const q=open.shift();
   if(q!==seen.get(q.at))continue;
   for(const p of cell(q.at).links){
    if(at(s,p))continue;
    const cost=q.cost+(wet(s,p)?2:1);
    if(cost>u.move||cost>=(seen.get(p)?.cost??Infinity))continue;
    const step={at:p,cost,path:[...q.path,p]};
    seen.set(p,step);open.push(step);
   }
  }
  seen.delete(u.at);
  return seen;
 }
 function path(s,p){
  const u=unit(s,s.active);
  return !s.result&&u?.hp&&!u.moved?routes(s,u).get(p)?.path||[]:[];
 }

 // Bronze straps connect the channel to the machinery. They carry a
 // discharge to a part, never back into a second body of water.
 function circuit(s,p){
  if(!conducts(s,p))return [p];
  const area=new Set([p]);
  for(const t of area)for(const q of cell(t).edges)if(conducts(s,q))area.add(q);
  for(const [inlet,part] of inlets)if(area.has(inlet)&&exposed(s).some(f=>f.id===part))area.add(seats[part]);
  return [...area];
 }
 function reason(s,u,o){
  if(s.result)return 'This battle has ended.';
  if(!u?.hp||u.side!=='hero')return 'Choose a standing hero.';
  if(!o)return 'That order belongs to another hero.';
  if(o.id==='undo')return s.undo&&s.active===u.id?'':'No move to undo.';
  if(o.id==='end')return '';
  if(o.id==='move')return u.moved?'Already moved.':'';
  if(u.acted)return 'Already acted.';
  return u.focus<o.cost?'Needs '+o.cost+' Focus.':'';
 }
 function legal(s,u,o){
  if(reason(s,u,o))return [];
  const {id,range}=o;
  if(id==='move')return [...routes(s,u).keys()];
  if(self(id))return [u.at];
  const within=p=>dist(u.at,p)<=range;
  if(id==='rally')return party(s).map(v=>v.at).filter(within);
  if(id==='ember'||id==='frost')return cells.map(c=>c.id).filter(p=>within(p)&&
   !(p===goal&&s.sealed)&&(id==='frost'||at(s,p)?.side!=='hero'));
  const seats=exposed(s).map(f=>f.at);
  if(id==='storm')return cells.map(c=>c.id).filter(p=>within(p)&&
   (seats.includes(p)||conducts(s,p)&&circuit(s,p).some(q=>seats.includes(q))));
  if(id==='bash'||id==='strike'&&u.range===1)return seats.filter(p=>cell(u.at).links.includes(p));
  return seats.filter(within);
 }
 const lookup=(u,id)=>books.get(u?.id)?.find(o=>o.id===id);
 function targets(s,id){
  if(id==='select')return s.result?[]:party(s).filter(ready).map(u=>u.at);
  const u=unit(s,s.active);
  return legal(s,u,lookup(u,id));
 }
 function options(s,who=s.active){
  const u=unit(s,who);
  if(s.result||!u?.hp||u.side!=='hero')return [];
  return books.get(u.id).flatMap(o=>{
   const why=reason(s,u,o)||(!legal(s,u,o).length?'Nothing in reach.':'');
   return why&&o.group==='context'?[]:[{...o,enabled:!why,reason:why}];
  });
 }
 function interrupt(s,events,id){
  const i=s.intents.find(e=>e.actor===id),part=unit(s,id);
  if(!i||i.interrupted||!part.hp||id==='heart')return;
  i.interrupted=true;
  emit(events,'interrupt',part,part.at,[part.at],i.label+' stopped',id);
 }
 function mist(s,p,e){
  (e.mist??=[]).push(p);
  delete s.ice[p];delete s.fire[p];s.steam[p]=2;
 }
 function order(s,events,u,o,to){
  const id=o.id,who=at(s,to);
  if(id==='move'){
   const road=path(s,to);
   const e=emit(events,id,u,to,road.slice(1),u.name+' → '+to);
   e.path=road;u.face=aim(road.at(-2),to);u.at=to;u.moved=true;
   if(to===rune&&!s.rune){
    s.rune=true;
    const blessing=emit(events,'rally',u,to,[to],spring+' · '+u.name,u.id);
    heal(blessing,u,8,1);
   }
   return;
  }
  const area=id==='frost'||id==='rally'?cross(to):id==='storm'?circuit(s,to):[to];
  const e=emit(events,id,u,to,area,o.label+' · '+to,who?.id||to);
  u.acted=true;u.focus-=o.cost;
  if(to!==u.at)u.face=aim(u.at,to);
  if(id==='guard'){
   u.guard=true;u.moved=true;focus(u);e.text=u.name+' guards';
   return;
  }
  if(id==='rally'){
   for(const v of party(s))if(area.includes(v.at))heal(e,v,8,v===u?0:1);
   return;
  }
  if(id==='strike')focus(u);
  const charged=id==='storm'&&conducts(s,to);
  const power={strike:u.power+2*Number(cell(u.at).y>cell(to).y+.2),bash:6,pin:5,
   frost:4,ember:6,storm:7}[id];
  for(const f of exposed(s))if(area.includes(f.at)){
   hurt(e,f,charged?(f.id==='heart'?9:5):power);
   if(['pin','bash','frost'].includes(id))interrupt(s,events,f.id);
  }
  if(charged)for(const v of party(s))if(area.includes(v.at))hurt(e,v,5);
  if(id==='frost'){
   for(const p of area){
    if(s.fire[p])mist(s,p,e);
    else{delete s.steam[p];s.ice[p]=2}
   }
   if(winter&&s.ice.H5)interrupt(s,events,'halo');
  }
  if(id==='ember'){
   if(s.ice[to])for(const p of cross(to).filter(id=>s.ice[id]))mist(s,p,e);
   else if(wet(s,to))mist(s,to,e);
   else{delete s.steam[to];s.fire[to]=2}
  }
 }

 function resolve(s,events,i){
  if(!i||i.interrupted)return;
  const f=unit(s,i.actor),e=emit(events,i.kind,f,i.to,i.tiles,i.label,at(s,i.to)?.id||i.to);
  e.part=f.id;e.attack=i.kind;e.rays=i.rays;
  const parry=[];
  for(const v of party(s))if(i.tiles.includes(v.at)){
   const dodge=!!(i.kind==='incense'&&s.ice[v.at]||i.kind==='judgment'&&s.steam[v.at]);
   if(i.kind==='slam'&&v.guard){
    hurt(e,v,0);
    if(cell(v.at).links.includes(f.at))parry.push(v);
   }else hurt(e,v,i.power,dodge);
  }
  // Everyone checks cover against the same ice before it melts.
  if(i.kind==='incense')for(const p of i.tiles){
   const t=cell(p),target=cell(i.to);
   const burn=winter?t.col===target.col||t.glyph==='r':t.row===target.row;
   if(s.ice[p])mist(s,p,e);
   else if(burn&&!wet(s,p)&&at(s,p)?.side!=='enemy'&&!s.steam[p]){
    (e.ignite??=[]).push(p);s.fire[p]=2;
   }
  }
  for(const v of parry){
   if(!f.hp)break;
   const reply=emit(events,'parry',v,f.at,[f.at],v.name+' counters',f.id);
   hurt(reply,f,5);
  }
 }
 function advance(s,events){
  // The current warning belongs to a particular part. If fire finishes
  // it now, no other limb can inherit the already telegraphed attack.
  const burning=[...exposed(s),...party(s)].filter(u=>s.fire[u.at]);
  if(burning.length){
   const e=emit(events,'burn',null,burning[0].at,burning.map(u=>u.at),'Fire');
   for(const v of burning)hurt(e,v,3);
   if(check(s,events))return;
  }
  resolve(s,events,s.intents[0]);
  if(check(s,events))return;
  s.tide=s.nextTide;s.nextTide=(s.tide+1)%3;
  const flooded=s.tide===2?cells.filter(c=>wet(s,c.id)).map(c=>c.id):[];
  const tide=emit(events,'tide',null,rune,flooded,waterNames[s.tide]);
  tide.tide=s.tide;
  for(const p of flooded)delete s.fire[p];
  for(const v of party(s))if(flooded.includes(v.at))hurt(tide,v,4);
  if(check(s,events))return;
  for(const surface of [s.fire,s.steam,s.ice])for(const p of Object.keys(surface))if(!--surface[p])delete surface[p];
  for(const v of party(s)){
   v.acted=v.moved=v.guard=false;focus(v);
  }
  s.active=party(s)[0].id;s.round++;
  plan(s,s.intent.part);
 }

 function objective(s){
  if(s.result)return s.result==='win'?(winter?'Thresher silenced':'The Drowned Bell has fallen'):'Party fallen';
  const left=exposed(s);
  if(!s.sealed)return 'Break the '+core+' at '+goal;
  return (winter?'Break the machinery':'Break the seals')+' · '+(3-left.length)+'/3';
 }
 function hint(s){
  if(s.result)return objective(s);
  const u=unit(s,s.active),i=s.intents[0];
  if(!party(s).some(ready))return 'Review the warning, then end the turn.';
  if(!s.sealed)return 'Strike the '+core+' at '+goal+'. Steam hides you from '+(winter?'Last Measure.':'Judgment.');
  if(winter&&i?.actor==='halo'&&!i.interrupted)return 'Freeze H5 to stop the fan, or step off the diagonals.';
  if(i&&!i.interrupted){
   if(i.tiles.includes(u.at))return i.label+' · '+i.description;
   return 'Break '+unit(s,i.actor).name+' at '+i.from+' to stop '+i.label+'.';
  }
  return 'Attack '+exposed(s).map(f=>f.name+' '+f.at).join(' · ');
 }
 function summary(before,s,events,id){
  if(s.result)return (s.result==='win'?'Victory':'Defeat')+' · '+objective(s);
  if(id==='end'){
   const hits=party(before).flatMap(v=>{
    const hp=unit(s,v.id).hp;
    return hp===v.hp?[]:[v.name+(hp?' −'+(v.hp-hp):' falls')];
   });
   return (hits.join(' · ')||'Party safe')+' · '+waterNames[s.tide];
  }
  const [e]=events,info=[e.text];
  if(id==='move'){
   if(danger(before)[e.to])info.push('Targeted');
   if(s.fire[e.to])info.push('Fire');
   if(s.nextTide===2&&wet({...s,tide:2},e.to))info.push('Flood risk');
   if(!before.rune&&s.rune)info.push(spring);
  }
  for(const h of e.hits){
   const who=unit(s,h.id);
   if(h.dead)info.push(who.name+(who.side==='enemy'?' broken':' falls'));
   else if(h.damage)info.push(who.name+' −'+h.damage);
   else if(h.heal)info.push(who.name+' +'+h.heal);
  }
  if(before.sealed&&!s.sealed)info.push(core+' exposed');
  if(events.some(e=>e.kind==='interrupt'&&e.actor!=='heart'))info.push('Interrupted');
  if(e.mist)info.push('Steam cover');
  return info.join(' · ');
 }
 function apply(state,id,tile){
  const fail=reason=>({ok:false,summary:reason,reason,state,events:[]});
  const ok=(state,events,summary)=>({ok:true,state,events,summary,reason:''});
  if(state.result)return fail('This battle has ended.');
  if(id==='select'){
   const u=party(state).find(a=>a.id===tile||a.at===tile);
   if(!ready(u))return fail('Choose a hero with an order left.');
   return ok(u.id===state.active?state:{...copy(state),active:u.id},[],u.name);
  }
  const actor=unit(state,state.active),o=lookup(actor,id);
  const why=reason(state,actor,o);
  if(why)return fail(why);
  if(id==='undo')return ok(copy(state.undo),[],'Move undone');
  if(!self(id)&&!legal(state,actor,o).includes(tile))return fail(id==='move'?'Cannot reach that square.':'Choose a highlighted target.');
  const s=copy(state),events=[];
  if(id==='end')advance(s,events);
  else{
   const u=unit(s,s.active);
   order(s,events,u,o,id==='guard'?u.at:tile);
   if(id==='move')s.undo=copy(state);
   if(!check(s,events)&&!ready(u))s.active=party(s).find(ready)?.id||(u.hp?u:party(s)[0]).id;
  }
  return ok(s,events,summary(state,s,events,id));
 }
 return {start,apply,preview:apply,targets,options,danger,wet,path,hint,objective};
}
