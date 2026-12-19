// One order at a time. Neither the predicted enemy turn nor any branch of
// the search is committed. The caller animates and saves the chosen order
// through exactly the same issue() path as a player tap.
import * as river from './glassfen-board.mjs';
import * as glassfen from './rules.mjs';
import * as nave from './basilica-board.mjs';
import * as bell from './boss-rules.mjs';
import * as granary from './thresher-board.mjs';
import * as thresh from './thresher-rules.mjs';
import {roadBoard,roadIds} from './road-board.mjs';
import {roadRules} from './road-rules.mjs';
import {winterBoard,winterIds} from './winter-boards.mjs';
import {winterRules} from './winter-rules.mjs';
import {rite} from './callings.mjs';
import {signature} from './jobs.mjs';

function encounter(s){
 if(s.thresher)return [granary,thresh];
 if(s.boss)return [nave,bell];
 if(winterIds.includes(s.road))return [winterBoard(s.road),winterRules(s.road)];
 if(roadIds.includes(s.road))return [roadBoard(s.road),roadRules(s.road)];
 return [river,glassfen];
}
const order=(id,tile)=>({id,tile});
const living=u=>u.hp>0;
const minimum=(xs,score)=>Math.min(...xs.map(score));
const moves=(rules,s,id)=>Object.keys(rules.targets(s,id)).map(tile=>order(id,tile));
const resolve=(rules,s,o)=>rules.issue(s,o.id,o.tile).state;

// Follow actual stair links rather than the straight line across a cliff.
// Flooded edges can become passable again when the storm ends.
function distanceTo(goals,s,board,rules){
 const cost=Object.create(null),queue=[...goals];
 for(const tile of goals)cost[tile]=0;
 for(const tile of queue){
  const d=cost[tile]+(rules.wet(s,tile)?9:1)+(rules.foeAt(s,tile)?1:0);
  for(const next of board.cell(tile).links){
   if(cost[next]<=d)continue;
   cost[next]=d;queue.push(next);
  }
 }
 return tile=>cost[tile]??board.field.length;
}

function plan(s,board,rules){
 const {cell,dist,convoy}=board;
 const {foeAt,objectiveTiles}=rules;
 const foes=s.foes.filter(living),goals=objectiveTiles(s);
 const escort=s.road==='saltroad',stores=s.road==='scales';
 const timed=s.road==='ferry'||s.road==='honey'||s.road==='gorge'&&s.lit.length;
 const hunt=s.boss||s.road==='ford'||s.road==='mill'&&foes.length>0||
  s.road==='orchard'&&foes.some(f=>f.id==='mire')||s.road==='rope'&&foes.some(f=>f.id==='extra');
 const aim=escort?[convoy[Math.min(s.wagon+2,convoy.length-1)]]:
  stores?foes.filter(f=>f.id!=='extra').map(f=>f.at):
  s.road==='mill'&&foes.length?foes.map(f=>f.at):goals;
 const distance=distanceTo(aim.length?aim:goals,s,board,rules);
 const warning=new Set(rules.threat?.(s)?.tiles);
 const enemyTiles=foes.filter(f=>!s.boss||goals.includes(f.at)).map(f=>f.at);
 const priority=f=>stores&&goals.includes(f.at)||escort&&convoy.slice(s.wagon,s.wagon+3).includes(f.at)||
  hunt&&aim.includes(f.at)||f.id===s.intent?.part;
 const progress=tile=>(distance(s.at)-distance(tile))*(timed?8:hunt?2.5:4.8);
 const hazard=tile=>Number(!!s.fire[tile])*5+Number(warning.has(tile))*11;
 return {cell,dist,foes,goals,enemyTiles,escort,stores,hunt,priority,progress,hazard,foeAt};
}

// Try a recruit's current square before moving them. The score favours
// finishing damaged foes, healing the wounded and avoiding marked ground.
function companion(s,rules,p){
 const {goals,enemyTiles,priority,foeAt,dist,hazard}=p;
 let chosen,value=0;
 const friends=[s,...s.allies.filter(living)];
 for(const a of s.allies){
  if(!a.hp||a.acted||a.charges===0)continue;
  const id='art-'+a.id;
  const targets=a.id==='healer'?friends.filter(u=>u.hp<u.max):a.id==='guard'?
    s.ward||!p.foes.length?[]:[s]:enemyTiles.map(t=>foeAt(s,t));
  if(!targets.length)continue;
  const spots=[a.at,...(a.moved?[]:Object.keys(rules.targets(s,'move-'+a.id)))];
  for(const tile of spots){
   const moving=tile!==a.at;
   if(moving&&goals.includes(tile))continue;
   for(const u of targets){
    const gap=dist(tile,u.at);
    if(gap>a.range)continue;
    const damage={archer:5,mage:4,smith:7,scout:4}[a.id];
    const merit=a.id==='healer'?Math.min(6,u.max-u.hp)*(u===s?2:1):
     a.id==='guard'?4:6+Number(u.hp<=damage)*7+Number(priority(u))*5;
    const crowd=enemyTiles.filter(t=>dist(t,tile)<=3).length;
    const score=merit-(moving?2:0)-hazard(tile)*.45+(damage?gap*.42:0)-crowd*(a.hp<=8?2:1);
    if(score<=value)continue;
    const next=moving?order('move-'+a.id,tile):order(id,u.at);
    if(!moving&&!rules.targets(s,id)[u.at])continue;
    chosen=next;value=score;
   }
  }
 }
 return chosen;
}

// Keep an approach, a safe escape and a nearby attacking square in the
// shortlist. The actual forecast below still decides whether to move.
function approaches(s,rules,p){
 const {cell,enemyTiles,progress,hazard,dist}=p;
 const list=[...moves(rules,s,'move'),...moves(rules,s,'jump')];
 const score=({tile:t})=>progress(t)-hazard(t)+(!s.rune&&cell(t).kind==='+'?6:0)+
  (rules.cover(s,t)?1:0)+(enemyTiles.some(e=>cell(t).links.includes(e))&&!s.acted?4:0);
 const grades=new Map(list.map(o=>[o,score(o)]));
 list.sort((a,b)=>grades.get(b)-grades.get(a));
 const out=[];
 for(const o of list){
  if(!out.some(k=>k.tile===o.tile))out.push(o);
  if(out.length===3)break;
 }
 if(!s.acted&&enemyTiles.length){
  const attack=list.find(o=>enemyTiles.some(e=>dist(e,o.tile)===1&&cell(o.tile).links.includes(e)));
  if(attack&&!out.includes(attack))out.push(attack);
  if(s.hp<11){
   const safety=t=>minimum(enemyTiles,k=>dist(k,t))-hazard(t)+(rules.cover(s,t)?4:0);
   const escape=list.sort((a,b)=>safety(b.tile)-safety(a.tile))[0];
   if(escape&&!out.includes(escape))out.push(escape);
  }
 }
 return out;
}

function actions(s,rules,p){
 if(s.acted)return [];
 if(rules.targets(s,'beacon')[s.at])return [order('beacon',s.at)];
 const keys=['strike','bash','lunge','sunburst','tempest','vesna','harvest','lightning','ember','sanctuary','rally'];
 for(const key of [signature(s.loadout?.job)?.id,s.loadout?.active]){
  if(rite(key)&&!keys.includes(key))keys.push(key);
 }
 const out=[];
 for(const id of keys){
  if(s.charge[id]===0||id==='rally'&&s.hp===s.max&&!s.poison)continue;
  const seen=new Set();
  for(const o of moves(rules,s,id)){
   const t=o.tile;
   if(id==='ember'&&!p.enemyTiles.some(e=>e===t||p.cell(t).links.includes(e)))continue;
   if(id==='lightning'&&rules.wet(s,t)){
    // Every tile in one conductive component gives the same discharge.
    if(seen.has(t))continue;
    const pool=new Set([t]);
    for(const a of pool){
     seen.add(a);
     for(const b of p.cell(a).links)if(rules.wet(s,b))pool.add(b);
    }
    if(!s.boss&&!p.enemyTiles.some(e=>pool.has(e)))continue;
   }
   out.push(o);
  }
 }
 return out;
}

// Rate the position after the enemy turn, including knockbacks, venom,
// hazards and attacks that are interrupted when their source falls.
function score(s,next,p){
 if(next.result==='win')return 100000+next.hp;
 let n=next.result==='loss'?-100000:0;
 n+=p.progress(next.at);
 if(next.at===s.at&&!p.hunt&&p.goals.includes(s.at))n+=13;
 if(next.rune&&!s.rune)n+=3;
 if(next.ward&&!s.ward)n+=3;
 if(p.escort)n+=38*(next.wagon-s.wagon);
 if(p.stores)n+=40*(next.stock-s.stock);
 if(s.road==='gate')n+=38*(next.held-s.held);
 n+=(next.hp-s.hp)*(next.hp<12?2:1.1)+(s.poison-next.poison);
 for(const f of p.foes){
  const enemy=next.foes.find(u=>u.id===f.id);
  n+=(f.hp-enemy.hp)*(p.priority(f)?2.2:1.7)+(enemy.hp?0:6);
  // Taking the record or seal requires defeating its keeper. A one-HP
  // keeper can otherwise keep Mara dodging away from the same stair.
  if(!enemy.hp&&p.hunt&&p.goals.includes(f.at)&&(s.road==='rope'||s.road==='orchard'))n+=18;
 }
 for(const a of s.allies){
  if(!a.hp)continue;
  const hp=next.allies.find(b=>b.id===a.id).hp;
  n+=(hp-a.hp)*.56-(hp?0:6);
 }
 return n;
}

function mara(s,rules,p){
 let best=null,high=-Infinity;
 for(const step of [null,...approaches(s,rules,p)]){
  const at=step?resolve(rules,s,step):s;
  if(at.result==='win')return step;
  const choices=actions(at,rules,p);
  if(choices[0]?.id==='beacon')return step||choices[0];
  const end=rules.issue(at,'end');
  if(!at.acted&&end.events.some(e=>e.damage.some(d=>d.id==='mara'))){
   for(const id of ['parry','counter','dodge'])choices.push(order(id,at.at));
   if(rules.targets(at,'frost')[at.at])choices.push(order('frost',at.at));
  }
  for(const action of [null,...choices]){
   const now=action?resolve(rules,at,action):at;
   const next=!action?end.state:now.result?now:rules.issue(now,'end').state;
   // On ties conserve charges, then avoid gratuitous moves.
   const cost=(step ? .3 : 0)+(action ? (now.charge[action.id]!=null ? 1 : .1) : 0);
   const merit=score(s,next,p)-cost;
   if(merit>high){
    best=step||action;high=merit;
   }
  }
 }
 return best;
}

// Finish the round under cover. Recruits with bows and spells stay near
// the edge of their reach. Spent supports need only stay close to Mara.
function escortParty(s,rules,p){
 const mobile=s.allies.filter(a=>a.hp&&!a.moved);
 if(!mobile.length)return;
 const end=rules.issue(s,'end').state;
 if(end.result==='win')return;
 const {dist,enemyTiles,hazard,goals}=p;
 for(const a of mobile){
  const support=a.id==='healer'||a.id==='guard'||a.charges===0||!enemyTiles.length;
  const range=support?2:Math.min(a.range+1,5);
  const rank=t=>{
   const danger=hazard(t)+Number(goals.includes(t))*12;
   const gap=dist(t,s.at);
   const reach=enemyTiles.length?minimum(enemyTiles,k=>dist(t,k)):9;
   const distance=support?gap:reach;
   return danger+Math.max(0,gap-4)+Math.abs(distance-range)+
    Math.max(0,4-reach)*(support||a.hp<9?2:a.id==='smith'?0:1)-(rules.cover(s,t)?1:0);
  };
  const after=state=>state.allies.find(u=>u.id===a.id).hp;
  const hurt=a.hp-after(end);
  const options=moves(rules,s,'move-'+a.id).sort((a,b)=>rank(a.tile)-rank(b.tile));
  let best,low=rank(a.at)+hurt*2;
  for(const step of options.slice(0,hurt?4:2)){
   const cost=rank(step.tile)+1;
   if(cost>=low)break;
   const forecast=rules.issue(resolve(rules,s,step),'end').state;
   if(forecast.hp<end.hp-2||forecast.result==='loss')continue;
   const score=cost+(a.hp-after(forecast))*2;
   if(score<low){low=score;best=step}
  }
  if(best)return best;
 }
}

export function autoOrder(s){
 if(!s||s.result||!s.hp)return null;
 if(s.acted&&s.moved&&s.allies.every(a=>!a.hp||a.moved&&a.acted))return order('end',s.at);
 const [board,rules]=encounter(s);
 if(rules.targets(s,'beacon')[s.at])return order('beacon',s.at);
 const p=plan(s,board,rules);
 return companion(s,rules,p)||mara(s,rules,p)||escortParty(s,rules,p)||order('end',s.at);
}
