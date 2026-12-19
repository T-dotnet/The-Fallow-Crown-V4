// Standalone tactical previews. Replaying a list of orders needs only a
// stage's board. Campaign saves, animation timing and camera are independent.
import {distance,paths} from './foreshore-orders-grid.mjs';
import {unit,present,foe,firstName,fixtures,complete,defeat,deadline,warning} from './foreshore-orders-missions.mjs';
export {start,goal,warning} from './foreshore-orders-missions.mjs';

const weapons={
 mara:{name:'Strike',range:1,damage:8},
 archer:{name:'Arrow',range:6,damage:5},
 mage:{name:'Rime',range:4,damage:5}
};
const arts={
 mara:{name:'Lightning',range:5,info:'7 damage. Arcs for 4 to foes within 2 of the target.'},
 archer:{name:'Pin',range:7,info:'4 damage. Stops a soldier or cuts boss damage by 4 this turn.'},
 mage:{name:'Frost',range:5,info:'Within 1 tile, foes take 4. Allies gain Guard and 4 HP.'}
};
const stride=5,armour=6;
const heroes=s=>s.units.filter(u=>present(u)&&u.side==='hero');
const friends=s=>s.units.filter(u=>present(u)&&u.side!=='enemy');
const occupied=s=>s.units.filter(present).map(u=>u.at);
const copy=s=>({...s,units:s.units.map(u=>({...u})),done:[...s.done],undo:s.undo&&{...s.undo}});

function moves(board,s,u){
 // Share a narrow crossing with an ally, but never finish on their tile.
 const closed=new Set(s.units.filter(v=>present(v)&&v.side==='enemy').map(v=>v.at));
 const way=paths(board,u.at,stride,closed);
 for(const id of occupied(s))way.delete(id);
 return way;
}

const commands=['move','undo','attack','art','interact','guard'];
function choice(board,s,id){
 const u=unit(s,s.active);
 function button(label,description,reason='',tiles=[]){
  return {id,label,description,enabled:!reason,reason,tiles:reason?[]:tiles};
 }
 if(id==='move'){
  const tiles=u.moved?[]:[...moves(board,s,u).keys()];
  return button('Move','Walk up to '+stride+' tiles. Allies can pass each other.',
   u.moved?'Already moved.':tiles.length?'':'The road is blocked.',tiles);
 }
 if(id==='undo')return button('Undo','Take back the last move.',s.undo?.id===u.id?'':'No move to undo.');
 const used=u.acted?'Already acted.':'';
 if(id==='guard')return button('Guard','Take '+armour+' less from each hit this turn.',
  used||(u.guard?'Frost already protects you.':''));
 if(id==='interact'){
  const {tiles,note,label,reason}=fixtures(board,s,u);
  const close=tiles.filter(at=>distance(at,u.at)<=1);
  const available=close.filter(at=>!s.units.some(v=>foe(v)&&v.at===at));
  return button(label,'On or beside the tile. '+note,used||reason||(available.length?'':close.length?
   'Clear the soldier from the tile.':tiles.length?'Move beside '+tiles.join(' or ')+'.':'All keys turned.'),available);
 }
 const art=id==='art',ability=(art?arts:weapons)[u.id];
 const description=art?ability.info+' Ready every other turn.':ability.damage+' damage to one foe.';
 const tiles=s.units.filter(v=>present(v)&&!v.yielded&&(v.side==='enemy'||art&&u.id==='mage')&&
  distance(u.at,v.at)<=ability.range).map(v=>v.at);
 return button(ability.name,'Range '+ability.range+' · '+description,used||
  (art&&u.ready>s.turn?'Ready on turn '+u.ready+'.':tiles.length?'':'No target in range.'),tiles);
}

export function options(board,s){
 if(s.result)return [];
 return [s.undo?.id===s.active?'undo':'move','attack','art','interact','guard'].map(id=>{
  const {tiles,...button}=choice(board,s,id);
  return button;
 });
}
export function targets(board,s,id){
 if(s.result||!commands.includes(id))return [];
 return choice(board,s,id).tiles;
}

function hurt(u,power){
 // A human boss loses command at one HP and lives to stand trial.
 const before=u.hp;
 u.hp=Math.max(u.id==='boss'?1:0,u.hp-Math.max(0,power-(u.guard?armour:0)));
 if(u.id==='boss'&&u.hp===1)u.yielded=true;
 return {id:u.id,at:u.at,damage:before-u.hp,hp:u.hp,dead:!u.hp};
}
function shelter(u){
 const heal=Math.min(4,u.max-u.hp);
 u.guard=true;
 u.hp+=heal;
 return {id:u.id,at:u.at,damage:0,heal,hp:u.hp,dead:false};
}
function effects(s,hits){
 return hits.map(h=>{
  const u=unit(s,h.id);
  if(u.yielded)return u.name+' yields';
  if(h.dead)return u.name+' falls';
  return u.name+(h.damage?' −'+h.damage:h.heal?' +'+h.heal:' guarded');
 }).join(' · ');
}

function strike(s,u,kind,at,emit){
 const target=s.units.find(v=>present(v)&&v.at===at);
 const skill=kind==='art';
 const action=(skill?arts:weapons)[u.id];
 const hits=[];
 if(!skill)hits.push(hurt(target,action.damage));
 else{
  u.ready=s.turn+2;
  if(u.id==='mara'){
   hits.push(hurt(target,7));
   for(const v of s.units)if(foe(v)&&v!==target&&distance(at,v.at)<=2)hits.push(hurt(v,4));
  }else if(u.id==='archer'){
   target.pinned=true;
   hits.push(hurt(target,4));
  }else{
   for(const v of s.units)if(present(v)&&!v.yielded&&distance(at,v.at)<=1)
    hits.push(v.side==='enemy'?hurt(v,4):shelter(v));
  }
 }
 emit(kind,u.id,at,action.name+' · '+effects(s,hits),{hits,targets:hits.map(h=>h.at)});
}

function walk(u,path,emit){
 u.at=path.at(-1);
 u.moved=true;
 const text=u.safe?u.name+' reaches the chapel.':firstName(u)+' to '+u.at;
 emit('move',u.id,u.at,text,{path});
}

function operate(board,s,u,at,emit){
 s.done.push(at);
 let text;
 if(s.battle==='quarry'){
  // Ringing the shield is the victory animation itself. Play it exactly once.
  if(s.bearer)return;
  s.bearer=u.id;
  text=firstName(u)+' takes the wire. Return to '+board.controls[1]+'.';
 }else if(s.battle==='bridge')text='Key '+at+' turned · '+s.done.length+'/2';
 else if(board.supplies.includes(at))text='Seed ferry away from '+at;
 else text='Lock '+at+' opens';
 emit('interact',u.id,at,text);
}

function advancePatient(board,s,u,emit){
 // A patient keeps walking toward the chapel if a guard blocks the only
 // route, waiting just short of the blockade. Never detour into cavalry.
 const closed=new Set([...board.charge,...s.units.filter(foe).map(v=>v.at)]);
 const route=paths(board,u.at,Infinity,closed).get(board.exit)??
  paths(board,u.at,Infinity,new Set(board.charge)).get(board.exit);
 let n=0;
 while(n<3&&n+1<route.length&&!closed.has(route[n+1]))n++;
 const taken=occupied(s);
 while(n&&route[n]!==board.exit&&taken.includes(route[n]))n--;
 if(!n)return;
 u.safe=route[n]===board.exit;
 walk(u,route.slice(0,n+1),emit);
}

function patrol(board,s,u,emit){
 if(u.pinned)return;
 const bow=u.id==='extra',range=bow?5:1,speed=bow?1:2;
 const victims=friends(s);
 // Walk toward the nearest firing position. On that square take the
 // closest target, so a hero can stand between a pike and a patient.
 for(const [at,path] of paths(board,u.at,Infinity,new Set(occupied(s)))){
  const target=victims.filter(v=>distance(v.at,at)<=range)
   .sort((a,b)=>distance(a.at,at)-distance(b.at,at))[0];
  if(!target)continue;
  if(path.length>1)walk(u,path.slice(0,speed+1),emit);
  if(distance(u.at,target.at)<=range){
   const hits=[hurt(target,bow?4:5)];
   u.acted=true;
   emit('attack',u.id,target.at,u.name+' · '+effects(s,hits),{hits});
  }
  return;
 }
}

function answer(board,s,emit){
 const {name,tiles,damage}=warning(board,s);
 if(!tiles.length)return;
 const hits=friends(s).filter(u=>tiles.includes(u.at)).map(u=>hurt(u,damage));
 const to=hits[0]?.at||tiles[Math.floor(tiles.length/2)];
 const boss=unit(s,'boss');
 if(boss)boss.acted=true;
 emit('boss','boss',to,name+' · '+(hits.length?effects(s,hits):'Evaded'),{targets:tiles,hits});
}

function finish(s,result,text,actor,to,emit){
 s.result=result;
 s.outcome=text;
 if(s.battle==='bridge'&&result==='win')unit(s,'boss').yielded=true;
 s.undo=null;
 emit(result,actor,to,text);
}

function endTurn(board,s,emit){
 const loss=text=>finish(s,'loss',text,'mara',unit(s,'mara').at,emit);
 answer(board,s,emit);
 if(defeat(s))return loss(defeat(s));
 if(s.battle==='quarry'&&s.turn===s.limit)return loss(deadline.quarry);
 for(const u of s.units){
  if(foe(u)&&u.id!=='boss')patrol(board,s,u,emit);
  if(defeat(s))return loss(defeat(s));
 }
 for(const u of s.units)if(present(u)&&u.side==='civilian')advancePatient(board,s,u,emit);
 if(complete(board,s))return finish(s,'win',complete(board,s),'mara',board.exit,emit);
 if(s.turn===s.limit)return loss(deadline[s.battle]);
 s.turn++;
 s.active='mara';
 if(s.battle==='granary')s.mark=unit(s,'mara').at;
 for(const u of s.units){
  u.acted=false;
  u.moved=false;
  u.guard=false;
  u.pinned=false;
 }
}

export function apply(board,state,id,key){
 const reject=reason=>({ok:false,reason,summary:reason,state,events:[]});
 if(state.result)return reject('The battle is over.');
 if(id==='select'){
  const u=heroes(state).find(v=>v.id===key);
  if(!u)return reject('Choose a standing hero.');
  return {ok:true,summary:u.name,state:{...state,active:key},events:[]};
 }
 if(id!=='end'){
  if(!commands.includes(id))return reject('Unknown order.');
  const order=choice(board,state,id);
  if(!order.enabled)return reject(order.reason);
  if(order.tiles.length&&!order.tiles.includes(key))return reject('Choose a highlighted tile.');
 }
 const s=copy(state),u=unit(s,s.active),events=[];
 s.undo=null;
 function emit(kind,actor,to,text,{targets=[to],hits=[],path=[]}={}){
  const from=path[0]||unit(s,actor)?.at||board.swing[0];
  events.push({kind,actor,from,to,text,targets,hits,path,frame:copy(s)});
 }
 if(id==='undo'){
  u.at=state.undo.at;
  u.moved=false;
  return {ok:true,state:s,summary:'Move undone.',events};
 }
 if(id==='end')endTurn(board,s,emit);
 else if(id==='move'){
  s.undo={id:u.id,at:u.at};
  walk(u,moves(board,s,u).get(key),emit);
 }else{
  u.acted=true;
  if(id==='interact')operate(board,s,u,key,emit);
  else if(id==='guard'){
   u.guard=true;
   emit('guard',u.id,u.at,firstName(u)+' guards · −'+armour+' damage per hit');
  }else strike(s,u,id,key,emit);
  const win=complete(board,s);
  if(win)finish(s,'win',win,u.id,key,emit);
 }
 let summary=events.at(-1)?.text;
 if(id==='end'&&!s.result){
  const losses=friends(state).map(v=>[v.name,v.hp-unit(s,v.id).hp]).filter(([,n])=>n>0);
  summary=losses.length?losses.map(([name,n])=>name+' −'+n).join(' · '):'No damage to the company.';
 }
 return {ok:true,summary,state:s,events};
}
