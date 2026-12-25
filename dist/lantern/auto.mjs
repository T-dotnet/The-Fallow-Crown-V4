import {safeCounter} from '../v5/reactions.mjs';
// The companion AI sees the same current orders, paths and telegraphs as
// the player. Leave consumable items for manual orders in both editions.
import {unit,squad} from './roster.mjs';
import {opposite,elementOf} from './gems-core.mjs';
import {weather} from '../v3/weather.mjs';
import {weatherShots} from './auto-weather.mjs';
import {answer} from '../dungeon/rules.mjs';
import {lordTactics} from '../v3/heroic/rules-auto.mjs';
export function nextOrder(s,r){
 if(!s||s.result)return null;
 const b=r.board,h=unit(s,s.active),danger=r.danger(s);
 const options=r.menu(s);
 const menu=Object.fromEntries(options.filter(o=>o.enabled).map(o=>[o.id,o.tiles]));
 const action=(order,to)=>({order,to});
 const solved=b.dungeon&&answer(b,s);
 const site=solved?menu.use?.find(q=>solved.includes(q)):menu.use?.[0];
 if(site)return action('use',site);
 const friends=squad(s);
 const hurt=friends.filter(u=>u.hp<=u.max*.5).sort((a,c)=>a.hp-c.hp);
 const rescue=b.id==='seedvault'&&s.bells.length<2&&s.round<=4;
 const foes=r.foes(s).filter(x=>x.id!=='boss'||!rescue&&!r.sealed(s));
 const slots=(solved||r.stations(s)).filter(q=>!b.dungeon||!foes.some(u=>u.at===q)),plate=b.dungeon?.task==='plates';
 // Someone already on a plate holds it and fights from there.
 // A creature on a plate has to be cleared off before anyone else waits.
 const squatter=plate&&!s.solved&&foes.find(u=>b.controls.includes(u.at));
 if(plate&&!s.solved&&!squatter&&b.controls.includes(h.at))delete menu.move;
 const threat=q=>(danger[q]||0)+(s.fire[q]?3:0);
 const cases=b.crossings||[];
 const risks=q=>threat(q)+(s.frozen.includes(q)&&cases.some((keys,i)=>keys.includes(q)&&!s.bells.includes(b.sluices[i]))?9:0);
 const trial=b.heroic&&lordTactics(s,r,h,friends,foes,options,danger);
 if(trial){
  const call=trial.call();
  if(call)return action(call);
  if(s.round<s.limit-2){
   const critical=hurt.find(v=>v.hp<=v.max*.25&&menu.dressing?.includes(v.at));
   if(critical)return action('dressing',critical.at);
  }
 }
 // On the dam the opening bite covers the entire deployment. A
 // three-AP call leaves a hero rooted and feeds the wolf. Keep the
 // Phoenix in reserve, and only open the river from safe ground.
 if(menu.summon&&(s.units.some(u=>u.side==='hero'&&!u.hp)||!b.races&&foes.length>=2))return action('summon');
 if(menu.river&&foes.length>=2&&(!b.races||!danger[h.at]))return action('river');
 if(menu.harbour&&hurt.length>=2)return action('harbour');
 if(menu.vesna&&hurt.length&&foes.length>=2)return action('vesna');
 if(menu.harvest&&foes.length>=3)return action('harvest');
 if(menu.mend&&hurt.length&&menu.mend.some(q=>hurt.some(u=>q===u.at))){
  return action('mend',menu.mend.find(q=>hurt.some(u=>q===u.at)));
 }
 // Find the real, traversable distance to each goal, including staircases.
 // Use the approach squares for switches blocked by a unit.
 function distances(to){
  const d={[to]:0},queue=[to];
  for(const key of queue)for(const q of b.cell(key).links){
   if(q in d||s.broken.includes(q))continue;
   d[q]=d[key]+1;queue.push(q);
  }
  return q=>d[q]??(30+b.dist(to,q));
 }
 const choices=[h.at,...(menu.move||[])];
 const goal=slots.map(q=>{
  const dist=distances(q),ally=friends.find(a=>a!==h&&dist(a.at)<dist(h.at)&&dist(a.at)<4);
  const preferRover=h.id==='ivo'&&b.boss?2:0;
  return {q,dist,score:dist(h.at)+(ally?7:0)+preferRover};
 }).sort((a,c)=>a.score-c.score)[0];
 const important=goal&&(b.id!=='daybreak'||r.sealed(s));
 if(important&&menu.move){
  const reachable=menu.move.filter(q=>plate?q===goal.q:r.near(q,goal.q)).sort((a,c)=>risks(a)-risks(c));
  if(reachable.length&&h.ap>=(plate?1:2))return action('move',reachable[0]);
 }
 function priority(u){
  if(trial)return trial.priority(u);
  if(b.id==='firebird')return u.egg?22-u.hatch: u.id==='boss'?8:u.technique==='Cinder wind'?13:2;
  if(b.boss)return u.id==='boss'?10:5;
  return u.power+(squatter===u?25:0)+(s.intents.find(x=>x.actor===u.id)?.tiles.includes(h.at)?7:0);
 }
 const forecasts=weather(s,b)&&weatherShots(s,r,h,foes,priority,options);
 function attacks(q){
  const scores=[];
  for(const foe of foes)for(const key of ['strike','pin','frost','ember']){
   if(!menu[key]&&!(h.ap>=2&&key==='strike')&&!(h.focus&&h.ap>=2&&key===({ivo:'pin',sela:'frost',mara:'ember'})[h.id]))continue;
   if(q===h.at?!menu[key]?.includes(foe.at):key==='strike'?!r.range(h,q,foe.at):b.dist(q,foe.at)>({pin:7,ember:4,frost:5})[key])continue;
   const element=({pin:'storm',ember:'fire',frost:'ice'})[key]||elementOf(h.weapon);
   const n=({pin:10,ember:12,frost:11})[key]||h.power;
   const amp=(element&&elementOf(h.weapon)===element?1.5:1)*(element===foe.affinity?.5:element===opposite[foe.affinity]?1.5:1);
   const dmg=Math.round(n*amp),more=key==='ember'||key==='frost'?foes.filter(v=>v!==foe&&b.dist(foe.at,v.at)===1).length:0;
   const value=priority(foe)+Math.min(dmg,foe.hp)+(dmg>=foe.hp?12:0)+more*dmg+(key==='pin'&&!b.boss?5:key==='strike'?2:0);
   scores.push({value,order:key,to:foe.at});
  }
  return scores.sort((a,c)=>c.value-a.value)[0];
 }
 if(menu.guard&&!important&&safeCounter(s,r,h))return action('guard');
 // Move out of fixed lanes even if the current square has a legal shot.
 const distance=foes.map(x=>distances(x.at)),plans=[];
 for(const q of choices){
  let score=0;
  const moved=q!==h.at,capacity=h.ap-Number(moved);
  const shot=forecasts?forecasts(q):capacity>=2?attacks(q):null;
  if(important){
   score+=clampProgress(goal.dist(h.at)-goal.dist(q))*(b.id==='seedvault'?14:7);
   if(goal.dist(q)>goal.dist(h.at))score-=15;
  }else if(distance.length){
   const cost=x=>Math.min(...distance.map(f=>f(x)));
   score+=clampProgress(cost(h.at)-cost(q))*(h.id==='mara'?4:1.4);
  }
  if(shot)score+=shot.value;
  if(!moved)score+=1.5;
  if(trial)score-=trial.risk(q,shot,capacity,risks(q));
  else{
   score-=risks(q)*(shot?1.9:1.2);
   if(risks(q)>=h.hp)score-=50;
  }
  if(b.cell(q).kind==='shelter')score+=1;
  plans.push({q,score,shot});
 }
 const best=plans.sort((a,c)=>c.score-a.score)[0];
 if(best.q!==h.at)return action('move',best.q);
 if(best.shot){
  const choice=trial?trial.closeAttack(best.shot):best.shot;
  return action(choice.order,choice.to);
 }
 if(trial){
  const aid=trial.cover();
  if(aid)return aid;
 }
 if(menu.bastion&&friends.some(u=>risks(u.at)>7))return action('bastion');
 return action(menu.guard?'guard':'end');
}
const clampProgress=x=>Math.max(-6,Math.min(6,x));
