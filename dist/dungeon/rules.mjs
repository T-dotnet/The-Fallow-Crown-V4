// The halls under the river use the Lantern engine for movement, spells,
// weather and turns. This file supplies only what is new underground: the
// five tasks, the creatures' techniques and the three bosses.
import {affixes,stacks,bosses} from './bestiary.mjs';
import {turned,solve} from './generator.mjs';
import * as siege from '../siege/rules.mjs';

const parts=['left','right'];
const find=(s,id)=>s.units.find(u=>u.id===id);
const alive=(s,id)=>find(s,id)?.hp>0;
const squad=s=>s.units.filter(u=>u.side==='hero'&&u.hp>0);
const used=(s,q)=>s.bells.includes(q);
const wardens=s=>s.units.filter(u=>u.side==='enemy'&&u.hp>0);
export const formOf=(b,s)=>b.dungeon.trial?.forms?.[Math.max(0,(s.form||1)-1)]||b.dungeon.trial;
export const rigOf=(b,s)=>b.dungeon?(b.heroic?formOf(b,s).body:''):b.id;

// ---- Deployment
export function cast(b,add,profile){
 const {trial,foes}=b.dungeon;
 if(trial){
  const f={...trial,...(trial.forms?.[0]||{})};
  add(['boss',trial.name,f.hp,f.power,20,0,f.attack,trial.tip],f.element,{rank:'boss',body:f.body});
  for(const [i,key] of parts.entries())add([key,(i?'East ':'West ')+f.part,f.partHP,f.partPower,16,0,f.blow,
   'Break this side to end its attacks.'],f.element,{body:f.body+'-'+key});
 }
 for(const c of foes){
  const u=add([c.key,c.name,c.max,c.power,c.range,c.move,c.technique,c.tactic],c.element,
   {body:c.body,hunts:!!c.hunts,close:!!c.close,pulls:!!c.pulls,affix:c.affix,...(c.keeper?{keeper:true}:{}),...(c.dormant?{dormant:true}:{}),...(c.watch?{watch:c.watch}:{}),...(c.snuffs?{snuffs:true}:{})});
  if(c.dormant)u.hp=0;
  if(c.affix==='warded')u.ward=true;
 }
 if(b.dungeon.siege)siege.imprison(b,add,profile);
}
export const limitOf=b=>b.dungeon.trial?.limit||b.dungeon.limit||24;
// A castle guard keeps to its post until a hero comes near or draws blood.
export const waits=(b,s,u)=>!!u.watch&&u.hp===u.max&&!squad(s).some(h=>b.dist(h.at,u.at)<=u.watch);
// Wounds, spent summons and gifts come down the stairs with the company.
export function descend(b,s,run={}){
 const have=id=>Math.min(stacks[id]||0,(run.boons||[]).filter(x=>x===id).length);
 for(const u of s.units.filter(u=>u.side==='hero'||siege.captive(u))){
  const seat=u.seat||u.id;
  u.max+=5*have('marrow');u.power+=have('whetstone');u.move+=have('boots');
  if(have('cistern'))u.focus=u.maxFocus;
  if(have('psalm'))u.ward=true;
  const hp=run.hp?.[seat];
  u.hp=Number.isFinite(hp)?Math.max(1,Math.min(u.max,Math.round(hp))):u.max;
 }
 s.supplies=Math.max(0,Math.min(9,run.supplies??3));
 s.known=[...s.calls];
 s.calls=s.calls.filter(id=>!(run.spent||[]).includes(id));
 s.call=s.calls.includes('summon');
 s.form=b.dungeon.trial?.forms?1:0;
 s.bells=[...b.dungeon.lit];
 if(b.dungeon.siege)siege.besiege(b,s);
 return s;
}

// ---- Tasks
const standing=(s,q)=>s.units.find(u=>u.hp>0&&u.side==='hero'&&u.at===q);
export const platesNeeded=(b,s)=>Math.min(b.controls.length,squad(s).length);
export const pressed=(b,s)=>b.controls.filter(q=>standing(s,q));
const shells=['sigils','braziers','plates'];
// The makers of these halls armoured their guards. Working the lock takes
// that shell away and turns the hall's own weapon on them.
// Old shells do not outlast the tenth round.
export const shellRounds=10;
// Candles for Candle Row. A stand lights beside a hero or on burning ground,
// and gutters beside a creature, on ice or in a draught. Two squares around
// a lit stand are bright, and so is the square around each hero's taper.
const candlelit=b=>b.dungeon.task==='candles';
const beside=(b,u,q)=>u.at===q||b.cell(q).edges.includes(u.at);
export const bright=(b,s,q)=>!!s.solved||b.controls.some(c=>used(s,c)&&b.dist(c,q)<=2)||squad(s).some(u=>b.dist(u.at,q)<=1);
const draughts=[5,7,3,1],gust=round=>round>1?draughts[round%4]:-1;
const three=b=>18/b.controls.length;
export const candles=(b,s)=>s.bells.length*three(b);
function tend(b,s,emit,windy=-1){
 const lit=[],out=[];
 for(const q of b.controls){
  const hero=squad(s).find(u=>beside(b,u,q)),foe=wardens(s).find(u=>beside(b,u,q)),was=used(s,q);
  const now=hero||s.fire[q]?true:foe||s.ice[q]||b.cell(q).row===windy?false:was;
  if(now&&!was)lit.push([q,hero]);
  if(was&&!now)out.push([q,foe]);
 }
 if(!lit.length&&!out.length)return;
 s.bells=b.controls.filter(q=>out.every(([p])=>p!==q)&&(used(s,q)||lit.some(([p])=>p===q)));
 // A step that changed the light cannot be taken back.
 s.undo=null;
 const count=' · '+candles(b,s)+' of 18 candles';
 for(const [q,hero] of lit)emit(hero?{kind:'use',order:'use',actor:hero.id,from:hero.at,to:q,tiles:[q],text:hero.name.split(' ')[0]+' lights '+b.cell(q).name.toLowerCase()+count}:
  {kind:'surge',order:'kindle',actor:'field',name:'Candles catch',from:q,to:q,tiles:[q],element:'fire',power:0,text:b.cell(q).name+' catches'+count});
 if(out.length)emit({kind:'surge',order:'gutter',actor:'field',name:'Candles gutter',from:out[0][0],to:out.at(-1)[0],tiles:out.map(([q])=>q),element:'storm',power:0,
  text:(out[0][1]?out[0][1].name+' snuffs ':'The draught takes ')+out.map(([q])=>b.cell(q).name.toLowerCase()).join(' and ')+count});
}
// A creature that strikes out of the dark hits half as hard again and reaches
// one square further. A rope still takes only one hero. The announced order
// carries both, so the warning always matches the blow.
export function lurk(b,s,list){
 if(candlelit(b))for(const x of list)if(x.actor!=='field'&&x.power>0){
  x.calm??=x.power;
  x.dark=!bright(b,s,x.from);
  x.power=x.dark?Math.ceil(x.calm*1.5):x.calm;
  x.seen??=x.tiles;
  x.tiles=x.dark&&x.kind!=='hook'?[...new Set(x.seen.flatMap(q=>[q,...b.cell(q).edges]))].filter(q=>q!==x.from):x.seen;
 }
 return list;
}
export const shelled=(b,s,u)=>candlelit(b)?u.side==='enemy'&&!bright(b,s,u.at):!s.solved&&s.round<=shellRounds&&u.side==='enemy'&&shells.includes(b.dungeon.task);
export function remaining(b,s){
 const {task}=b.dungeon;
 if(s.solved)return [];
 if(task==='boss'&&s.form<2)return b.controls.filter(q=>!used(s,q));
 if(['sigils','braziers','candles'].includes(task))return b.controls.filter(q=>!used(s,q));
 if(task==='plates')return b.controls.filter(q=>!standing(s,q));
 if(task==='vault')return b.controls.filter(q=>!used(s,q));
 return [];
}
export function stations(b,s){
 if(b.dungeon.siege)return siege.stations(b,s);
 const {task,keeper}=b.dungeon;
 if(s.result||s.solved||task==='rout')return [];
 if(task==='vault')return alive(s,keeper)?[]:remaining(b,s);
 if(task==='braziers')return [...b.controls];
 if(task==='plates')return pressed(b,s).length>=platesNeeded(b,s)?[]:remaining(b,s);
 if(task==='boss')return s.phase&&b.dungeon.floor!==5?[]:remaining(b,s);
 return remaining(b,s);
}
export const usable=b=>!['plates','candles'].includes(b.dungeon.task);
export function verb(b,s,q){
 if(b.dungeon.siege)return siege.verb(b,s,q);
 const {task,floor}=b.dungeon;
 return task==='candles'?'Candles':task==='braziers'?used(s,q)?'Turn':'Light':task==='sigils'?'Wake':task==='vault'?'Open':
  task==='plates'?'Stand':floor===5?'Seal':floor===10?'Open font':'Ground';
}
export function objective(b,s){
 const {task,floor,keeper,diorama,words={}}=b.dungeon,boss=find(s,'boss');
 if(s.result)return s.result==='win'?words.taken||'Hall cleared':s.round>s.limit?'Time ran out':'The company fell';
 if(b.dungeon.siege)return siege.objective(b,s);
 if(task==='rout'||s.solved)return (s.solved?candlelit(b)?'Every candle lit · ':'Shells broken · ':'')+(diorama?'Enemies left · ':'Creatures left · ')+wardens(s).length;
 if(task==='sigils')return (words.group||'Sigils')+' '+s.bells.length+'/'+b.controls.length+' · “'+b.dungeon.clue+'”';
 if(task==='braziers')return (words.group||'Braziers lit')+' · '+s.bells.length+'/'+b.controls.length;
 if(task==='plates')return (words.group||'Plates held')+' · '+pressed(b,s).length+'/'+platesNeeded(b,s);
 if(task==='vault')return alive(s,keeper)?(diorama?'Captain · ':'Keybearer · ')+find(s,keeper).name+' · '+find(s,keeper).hp+' HP':'Open the door at '+b.goal;
 if(task==='candles')return 'Candles lit · '+candles(b,s)+' of 18';
 const form=b.dungeon.trial.forms?formOf(b,s).name:b.dungeon.trial.name.split(',')[0];
 if(s.phase)return (s.phase===2?'Enraged · ':'Exposed · ')+form+' · '+boss.hp+' HP';
 const down=parts.filter(k=>!alive(s,k)).length;
 if(floor===5)return 'Grave hands broken · '+down+'/2';
 if(floor===10)return 'Cold fonts opened · '+s.bells.length+'/3';
 return s.form===1?'Pillars '+s.bells.length+'/3 · “'+b.dungeon.clue+'”':form+' · '+(s.form===3?'Hands':'Scythes')+' broken '+down+'/2';
}
// The dioramas have street lamps, sluices and skull posts, not halls.
function dioramaHint(b,s,next){
 const {task,clue,keeper}=b.dungeon;
 if(task==='rout'||s.solved)return 'Defeat every enemy to win.';
 if(task==='sigils')return 'Stand beside '+next.join(', ')+' and spend 1 AP. “'+clue+'”';
 if(task==='braziers')return 'Lighting a lamp also turns over its neighbours in the row '+b.controls.join(', ')+'.';
 if(task==='plates')return 'End a move on '+next.join(' and ')+' so both are held at once.';
 if(task==='vault'&&alive(s,keeper))return 'Defeat '+find(s,keeper).name+' to get the key.';
}
export function hint(b,s){
 if(b.dungeon.siege)return siege.hint(b,s);
 const {task,floor,diorama}=b.dungeon,next=stations(b,s);
 if(diorama){const own=dioramaHint(b,s,next);if(own)return own}
 if(task==='rout'||s.solved)return 'Defeat every creature to clear the '+(b.dungeon.nave?'nave.':'hall.');
 if(task==='candles')return next.length>1?'Stand beside '+next.slice(0,2).join(' or ')+' to light three candles.':'One stand left. Light '+next[0]+' to wake the glass.';
 if(shells.includes(task)&&!wardens(s).length)return 'Finish the lock to open the way down.';
 if(task==='sigils')return 'Stand beside a sigil and spend 1 AP. The wall reads: “'+b.dungeon.clue+'”';
 if(task==='braziers')return 'In the row '+b.controls.join(', ')+', each brazier also turns over its neighbours.';
 if(task==='plates')return 'End a move on '+next.join(' and ')+' so every plate is held at once.';
 if(task==='vault')return next.length?'Reach the door at '+b.goal+' with 1 AP to spare.':'Defeat the keybearer to get the key.';
 if(s.phase)return 'Strike from '+b.dais.join(', ')+' or at range.';
 if(floor===5)return next.length?'Seal '+next.join(' or ')+' to stop the dead and crack a grave hand.':'Break the last grave hand to expose Othrak.';
 if(floor===10)return 'Open the fonts at '+next.join(', ')+' to put out the mane.';
 return s.form===1?'Ground the pillars in order: “'+b.dungeon.clue+'”':'Break both scythes to expose the throne.';
}
// Auto reads the inscription as a careful player would.
export function answer(b,s){
 if(b.dungeon.siege)return siege.answer(b,s);
 const {task,floor}=b.dungeon;
 if(task==='sigils'||floor===15&&s.form===1)return b.dungeon.answer.slice(s.bells.length,s.bells.length+1);
 if(task==='braziers')return solve(b.controls,s.bells)||[];
 return stations(b,s);
}

export function useSite(b,s,a,q,{hit,heal},emit){
 if(b.dungeon.siege)return siege.work(b,s,a,q,{hit},emit);
 const {task,floor}=b.dungeon,tiles=[q],hits=[],stopped=[],place=b.cell(q).name;
 let text=place,kind='use';
 const crack=(key,n)=>{
  const u=find(s,key);
  if(!u?.hp)return;
  if(s.intents.some(x=>x.actor===key)){s.intents=s.intents.filter(x=>x.actor!==key);stopped.push(key)}
  tiles.push(u.at);hits.push(hit(s,u,n,'physical',a));
 };
 if(task==='sigils'||floor===15){
  const right=b.dungeon.answer[s.bells.length]===q;
  if(right){
   s.bells.push(q);text+=' answers · '+s.bells.length+'/'+b.controls.length;
   if(floor===15){kind='charge';s.charged.push(q);crack(parts[(s.bells.length-1)%2],10)}
  }else{
   s.bells=[];s.charged=[];
   hits.push(hit(s,a,4,'storm'));tiles.push(a.at);
   text+=' · Wrong order · Every sigil goes dark';
  }
 }else if(task==='braziers'){
  const flip=turned(b.controls,q);
  s.bells=b.controls.filter(p=>used(s,p)!==flip.includes(p));
  tiles.push(...flip.filter(p=>p!==q));
  text+=' · '+s.bells.length+' of '+b.controls.length+' lit';
 }else{
  s.bells.push(q);
  if(task==='vault')text='The door opens';
  else if(floor===5){crack(parts[b.controls.indexOf(q)],14);text+=' sealed'}
  else if(floor===10){
   for(const p of [q,...b.cell(q).edges])delete s.fire[p];
   for(const u of squad(s)){tiles.push(u.at);hits.push(heal(u,7))}
   text+=' open · Party recovers up to 7 HP';
  }
 }
 for(const h of hits)if(h.damage>0&&h.id!==a.id)text+=' · '+find(s,h.id).name+' −'+h.damage+' HP';
 if(stopped.length)text+=' · Interrupt';
 emit({kind,order:'use',actor:a.id,from:a.at,to:q,hits,stopped,tiles:[...new Set(tiles)],text});
}

// ---- Outcomes
const vacant=(b,s,near)=>b.cells.filter(c=>c.kind!=='water'&&c.kind!=='bridge'&&!s.units.some(u=>u.hp>0&&u.at===c.id)&&
  !b.controls.includes(c.id)&&!(b.dais||[]).includes(c.id)).sort((p,q)=>b.dist(p.id,near)-b.dist(q.id,near)||(p.id<q.id?-1:1))[0]?.id;
function rise(b,s,key,near,emit,text){
 const u=find(s,key),q=vacant(b,s,near);
 if(!u||u.hp||!q)return;
 u.at=q;u.hp=u.max;u.dormant=false;u.frozen=false;u.ward=false;
 emit({kind:'hatch',order:'rise',actor:key,from:q,to:q,tiles:[q],text:u.name+text});
}
function burst(b,s,{hit,brand},emit){
 for(const u of s.units.filter(u=>u.affix==='volatile'&&!u.hp&&!u.spent)){
  u.spent=true;
  const tiles=[u.at,...b.cell(u.at).edges];
  const hits=squad(s).filter(h=>tiles.includes(h.at)).map(h=>hit(s,h,6,'fire'));
  brand(s,tiles);
  emit({kind:'surge',order:'burst',actor:'field',name:'Volatile burst',from:u.at,to:u.at,tiles,hits,element:'fire',power:6,
   text:u.name+' bursts into flame'+hits.map(h=>' · −'+h.damage).join('')});
 }
}
export function settle(b,s,emit,tools){
 burst(b,s,tools,emit);
 const {task,trial}=b.dungeon;
 if(task==='vault'){if(!remaining(b,s).length)s.result='win';return}
 if(candlelit(b)){
  if(!s.solved&&squad(s).length)tend(b,s,emit);
  if(!s.solved&&!remaining(b,s).length){
   s.solved=true;
   const foes=wardens(s),hits=foes.map(u=>tools.hit(s,u,12,'fire'));
   emit({kind:'charge',order:'solve',actor:s.active,from:b.controls[0],to:b.controls.at(-1),tiles:[...b.controls,...foes.map(u=>u.at)],hits,text:b.dungeon.nave.words.solve});
  }
  // The candles were the reason to come, so an empty nave is not enough.
  if(s.solved&&!wardens(s).length)s.result='win';
  return;
 }
 if(task!=='boss'){
  if(shells.includes(task)&&!s.solved&&(task==='plates'?pressed(b,s).length>=platesNeeded(b,s)&&squad(s).length>0:!remaining(b,s).length)){
   s.solved=true;
   const foes=wardens(s),hits=foes.map(u=>tools.hit(s,u,12,({sigils:'storm',braziers:'fire'})[task]||'physical'));
   emit({kind:'charge',order:'solve',actor:s.active,from:b.controls[0],to:b.controls.at(-1),tiles:[...b.controls,...foes.map(u=>u.at)],hits,
    text:(b.dungeon.words?.solve||{sigils:'The sigils answer together',braziers:'The whole row burns',plates:'Blades drop from the ceiling'}[task])+' · Every shell breaks'});
   burst(b,s,tools,emit);
  }
  // A fallen patrol leaves the lock with nothing to guard.
  if(!wardens(s).length)s.result='win';
  return;
 }
 const boss=find(s,'boss');
 const say=(heroic,text)=>emit({kind:'breach',heroic,actor:'boss',from:boss.at,to:boss.at,tiles:[boss.at],text});
 if(!boss.hp){
  const next=trial.forms?.[s.form];
  if(!next){s.result='win';return}
  // Every shape is a fresh fight. The old hands go with the old crown.
  s.form++;s.bells=[];s.phase=s.form===3?1:0;
  const hard=s.hard?tools.scale:n=>n;
  Object.assign(boss,{max:hard(next.hp),hp:hard(next.hp),power:next.power,technique:next.attack,weapon:next.attack,body:next.body,affinity:next.element,ward:false,frozen:false});
  for(const [i,key] of parts.entries()){
   const u=find(s,key);
   Object.assign(u,{name:(i?'East ':'West ')+next.part,max:hard(next.partHP),hp:hard(next.partHP),power:next.partPower,technique:next.blow,weapon:next.blow,body:next.body+'-'+key,affinity:next.element,frozen:false});
  }
  s.intents=s.intents.filter(x=>x.actor==='field');
  say('form',next.name+' · Form '+s.form+' of 3');
  if(s.form===3)for(const key of ['mire','extra'])rise(b,s,key,key==='mire'?'D7':'J7',emit,' answers the King');
  return;
 }
 if(!s.phase){
  const free=b.dungeon.floor===10||s.form===1?s.bells.length===b.controls.length:parts.every(k=>!alive(s,k));
  if(free){s.phase=1;say('expose',(trial.forms?formOf(b,s).name:trial.name.split(',')[0])+' exposed · Strike '+boss.at)}
 }
 if(s.phase===1&&boss.hp*2<=boss.max){
  s.phase=2;
  say('enrage',(trial.forms?formOf(b,s).name:trial.name.split(',')[0])+' enraged · Stronger attacks next round');
  if(b.dungeon.floor===10)for(const key of parts){
   const u=find(s,key);
   if(!u.hp){u.hp=Math.ceil(u.max/2);u.ward=false;u.frozen=false}
  }
 }
}
export function newRound(b,s,emit){
 for(const u of s.units)if(u.affix==='warded'&&u.hp&&s.round%2===0)u.ward=true;
 if(candlelit(b)&&!s.solved&&squad(s).length)tend(b,s,emit,gust(s.round-1));
 if(b.dungeon.floor===5&&s.round%3===0){
  const open=b.controls.filter(q=>!used(s,q));
  const key=['mire','extra'].find(k=>!find(s,k).hp);
  if(open.length&&key)rise(b,s,key,open[(s.round/3)%open.length|0]??open[0],emit,' climbs out of the grave');
 }
}
// Archers on a wall hit harder, and those below them hit less hard.
export const slope=(b,from,to)=>b.dungeon.siege?siege.slope(b,from,to):0;
export const victory=b=>b.dungeon.nave?b.dungeon.nave.words.win:b.dungeon.floor===15?'The Hollow King is no more':b.heroic?b.dungeon.trial.name.split(',')[0]+' defeated':b.chapter.title+(b.dungeon.siege?' · Won':' · Cleared');

// ---- Warnings
// Extra squares for the techniques only these creatures know.
export function footprint(b,u,from,to){
 const t=b.cell(to),o=b.cell(from),area=test=>b.cells.filter(c=>c.id===to||test(c)).map(c=>c.id);
 const dc=t.col-o.col,dr=t.row-o.row,span=Math.hypot(dc,dr)||1;
 const across=c=>Math.abs(c.col-t.col),along=c=>Math.abs(c.row-t.row);
 // Distance ahead of the attacker and to the side of its line of sight.
 const ahead=c=>((c.col-o.col)*dc+(c.row-o.row)*dr)/span,aside=c=>Math.abs((c.col-o.col)*dr-(c.row-o.row)*dc)/span;
 const lane=far=>c=>ahead(c)>.4&&ahead(c)<=far&&aside(c)<.62;
 switch(u.technique){
  case 'Furrow':return {tiles:area(lane(span+2.1))};
  case 'Waxfire':return {tiles:[to],extra:{brand:true}};
  case 'Weeping ray':return {tiles:area(c=>c.col===t.col&&along(c)<=3)};
  case 'Cold rain':return {tiles:area(c=>across(c)===along(c)&&across(c)<=2)};
  case 'Toll':return {tiles:area(c=>c.id!==from&&b.dist(c.id,from)<=2)};
  case 'Anvil run':return {tiles:area(c=>lane(span)(c)||across(c)+along(c)===1)};
  case 'Slag pour':return {tiles:[to,...t.edges],extra:{brand:true}};
  case 'Ember ring':return {tiles:area(c=>across(c)+along(c)===2)};
  case 'Pirouette':return {tiles:area(c=>c.id!==from&&(c.col===o.col&&Math.abs(c.row-o.row)<=3||c.row===o.row&&Math.abs(c.col-o.col)<=3))};
  case 'Tithe':return {tiles:[to],extra:{siphon:true}};
  case 'Black flue':return {tiles:area(c=>across(c)*along(c)===2)};
  case 'Reaping line':return {tiles:area(c=>c.row===t.row&&across(c)<=5&&Math.abs(c.level-t.level)<=2)};
  case 'White road':return {tiles:area(lane(12))};
  case 'Last hymn':return {tiles:area(c=>across(c)+along(c)<=1),extra:{siphon:true}};
  case 'Constellation':return {tiles:area(c=>b.dist(c.id,to)<=3&&(c.col+c.row)%2===(t.col+t.row)%2)};
  case 'Undertow':return {tiles:area(c=>across(c)+along(c)<=2&&(!across(c)||!along(c)))};
  case 'Last spadeful':return {tiles:area(c=>c.row===t.row&&across(c)<=1)};
  case 'Sun halberd':return {tiles:area(c=>c.col===t.col&&along(c)<=2)};
  case 'Fanfare':return {tiles:area(c=>ahead(c)>.4&&ahead(c)<=3.1&&aside(c)<=ahead(c)*.55),extra:{siphon:true}};
 }
}
// A mender with someone to mend does not attack.
export function aid(b,s,u){
 if(u.technique!=='Grave song')return;
 return wardens(s).filter(v=>v!==u&&!parts.includes(v.id)&&v.id!=='boss'&&v.hp<v.max&&b.dist(u.at,v.at)<=6)
  .sort((p,q)=>p.hp/p.max-q.hp/q.max)[0];
}
export function warnings(b,s,sky){
 const {floor,theme}=b.dungeon,list=[],{cell,dist}=b,heroes=squad(s);
 const area=test=>b.cells.filter(test).map(c=>c.id);
 const surge=(name,tiles,power,element)=>{if(tiles.length)list.push({actor:'field',kind:'surge',name,from:tiles[0],to:tiles.at(-1),tiles,power,element})};
 if(!heroes.length||s.result)return list;
 if(b.dungeon.siege)return siege.warnings(b,s);
 // A diorama brings its own weather, stones or steam. Nothing falls in the opening round.
 if(b.dungeon.diorama){
  const {name,power,element,tiles}=b.dungeon.hazard;
  if(s.round>1)surge(name,tiles(b,s).filter(c=>c.kind!=='shelter').map(c=>c.id),power,element);
  return list;
 }
 if(candlelit(b)){
  // A draught runs along one row. It puts out any stand no hero is shielding.
  if(!s.solved&&gust(s.round)>=0)surge('Cold draught',area(c=>c.row===gust(s.round)&&c.kind!=='shelter'),3,'ice');
  return list;
 }
 if(!b.heroic){
  // The hall itself is a hazard from the second region on.
  if(theme==='crypt'&&floor>2&&s.round>1)surge('Falling masonry',area(c=>c.row===[7,4,2,5][s.round%4]&&c.kind!=='shelter'),4,'earth');
  if(theme==='foundry')surge('Furnace vents',area(c=>(c.col+2*s.round)%5===0&&c.row<9&&c.kind!=='shelter'),5,'fire');
  if(theme==='court')surge('Falling stars',area(c=>(c.col*2+c.row+s.round*3)%7===0&&c.kind!=='shelter'),6,'storm');
  return list;
 }
 const boss=find(s,'boss'),centre=cell(boss.at).col,fury=s.phase===2,form=formOf(b,s);
 const warn=(u,heroic,name,to,tiles,power,extra={})=>list.push({actor:u.id,kind:u===boss?'decree':'sweep',heroic,name,from:u.at,to,
  tiles:[...new Set(tiles)],power,element:u.affinity,...extra});
 const target=heroes[(s.round-1)%heroes.length].at,t=cell(target);
 for(const [i,key] of parts.entries()){
  const u=find(s,key);
  if(!u.hp)continue;
  const side=i?1:-1,on=c=>side*(c.col-centre)>0;
  const q=s.round===1?(i?'J':'D')+(cell((i?'J':'D')+8)?8:9):
   heroes.slice().sort((a,c)=>dist(u.at,a.at)+(on(cell(a.at))?0:4)-dist(u.at,c.at)-(on(cell(c.at))?0:4))[0].at;
  const c0=cell(q);
  if(form.rig==='quarry')warn(u,'hammer',u.technique,q,area(c=>dist(c.id,q)<=1||c.col===c0.col&&Math.abs(c.row-c0.row)<=2),u.power);
  else if(form.rig==='rimeway')warn(u,'antler',u.technique,q,area(c=>Math.abs(c.col-c0.col)===Math.abs(c.row-c0.row)&&dist(c.id,q)<=4),u.power,{brand:true});
  else if(form.rig==='stormlift')warn(u,'coil',u.technique,q,area(c=>c.row===c0.row&&(on(c)||c.id===q)),u.power);
  else warn(u,'scythe',u.technique,q,area(c=>c.id===q||Math.abs(c.row-c0.row)<=1&&(on(c)||c.col===centre)&&Math.abs(c.level-c0.level)<=2),u.power);
 }
 const power=boss.power+(fury?3:0),near=n=>area(c=>dist(c.id,target)<=n);
 if(floor===5){
  // Earth buries a whole terrace. Shelter or a change of height is safe.
  warn(boss,'quake',fury?'Mass burial':boss.technique,target,area(c=>c.id===target||c.kind!=='shelter'&&(c.level===t.level&&dist(c.id,target)<=(fury?6:3))),power);
 }else if(floor===10){
  const column=s.round%2===0;
  warn(boss,'whiteout',column?'Wildfire · column':'Wildfire · row',target,area(c=>Math.abs(column?c.col-t.col:c.row-t.row)<=(fury?1:0)&&(column||Math.abs(c.col-t.col)<=5)),power,{brand:true});
  if(s.phase)surge('Raining cinders',area(c=>(c.col+c.row*2+s.round)%6===0),6,'fire');
 }else if(s.form===1){
  warn(boss,'tempest',boss.technique,target,near(fury?2:1).concat(area(c=>c.col===centre&&c.row<6)),power+(sky==='storm'?1:0));
 }else if(s.form===2){
  const prey=heroes.slice().sort((a,c)=>a.hp/a.max-c.hp/c.max)[0].at;
  warn(boss,'devour','Devour'+(s.phase?' · Drain 10':''),prey,area(c=>dist(c.id,prey)<=(fury?2:1)),power,s.phase?{drain:10}:{});
 }else{
  // The last decree crosses the hall both ways and its embers drift after it.
  warn(boss,'devour',boss.technique,target,area(c=>c.col===t.col||c.row===t.row&&Math.abs(c.col-t.col)<=(fury?6:3)),power,{drain:6});
  surge('Falling crown',area(c=>(c.col+c.row+s.round)%4===0&&c.row>4),7,'fire');
 }
 return list;
}
export const affixOf=u=>affixes.find(a=>a.id===u.affix);
export const bossOf=floor=>bosses[floor];
