import {reactionPreview} from '../v5/reactions.mjs';
import {cell,danger,preview,path,wet,glassfen} from './edition.mjs';
import {isV4} from '../v3/routes.mjs';
import {hpForecast} from '../v4/ui/impact.mjs';
import {matchup} from '../v4/ui/matchup.mjs';

export const partyOf=s=>s.units.filter(u=>u.side==='hero');
const hero=(s,id)=>s.units.find(u=>u.id===id);
const handsOff=(s,next)=>!!s.timeline&&(next.active!==s.active||next.round!==s.round||!!next.result);
export const waterLevel=['Low water','Rising tide','High water'];
export const orderState=u=>!u.hp?'Fallen':u.maxAP?u.ap+' AP':u.moved&&u.acted?'Done':u.acted?'Move left':u.moved?'Action left':'Ready';
export function terrain(s,id){
 const c=cell(id);
 if(!c)return '';
 if(s.broken.includes(id))return 'Broken bridge';
 if(s.ice[id])return 'Ice';
 if(s.fire[id])return 'Fire';
 if(s.steam[id])return 'Steam';
 if(c.kind==='bell'&&s.bells.includes(id))return 'Open seal';
 if(wet(s,id)&&c.kind!=='water')return glassfen?'Flooded causeway':'Flooded court';
 return c.name;
}
export function approach(s,id){
 const road=path(s,id);
 if(!road.length)return null;
 const u=hero(s,s.active);
 const steps=road.slice(1).reduce((sum,tile)=>sum+(wet(s,tile)?2:1),0);
 return {steps,budget:u.move,road};
}
function partyReports(s,after){
 return partyOf(s).filter(u=>u.hp).map(u=>{
  const remaining=hero(after,u.id).hp;
  return {id:u.id,name:u.name,from:u.hp,at:u.at,to:remaining,loss:u.hp-remaining,falls:remaining===0};
 });
}
export function forecast(s){
 const after=preview(s,s.timeline?'round':'end').state;
 const reports=partyReports(s,after);
 return {reports,defeat:after.result==='loss',tide:waterLevel[after.tide]};
}
// The cost of stopping at a destination includes interrupted attacks,
// broken bridges and the tide. Use the combat resolver once per commitment.
export function planMove(s,id,order=preview(s,'move',id)){
 if(!order.ok)return null;
 const {steps,budget}=approach(s,id);
 const next=order.state;
 // The last AP already resolved the enemy response. Do not pass the
 // next hero's turn as well, since they can prevent later damage.
 const resolved=isV4()&&handsOff(s,next);
 const after=resolved||next.round!==s.round||next.result?next:preview(next,s.timeline?'round':'end').state;
 const hp=hero(after,s.active).hp,own={loss:Math.max(0,hero(s,s.active).hp-hp),falls:!hp};
 // A turn-end forecast can also show a fallen companion's health.
 const fallen=resolved&&partyOf(s).find(u=>u.hp&&!hero(after,u.id).hp);
 return {id,steps,budget,ground:terrain(s,id),loss:own.loss,falls:own.falls,threats:danger(s)[id]?.map(i=>i.label)||[],
  ...hpForecast(s,after,resolved?'end':'move',fallen?.at)};
}
export function describe(s,id){
 const c=cell(id);if(!c)return '';
 const unit=s.units.find(u=>u.hp&&u.at===id);
 const ground=terrain(s,id),d=unit?.side==='enemy'?s.intents.find(i=>i.actor===unit.id):null;
 if(unit)return [id,unit.name+' · '+unit.hp+' HP',d?(d.interrupted?'Interrupted':d.label):ground].join(' · ');
 const labels=danger(s)[id]?.map(i=>i.label);
 return [id,ground,...(labels||[])].join(' · ');
}
export function afterOrder(s,id,tile){
 const q=preview(s,id,tile||undefined);
 if(!q.ok)return {title:'Unavailable',copy:q.reason};
 const handoff={};
 const passed=handsOff(s,q.state);
 if(passed){
  const hit=q.events.find(e=>hero(s,e.actor)?.side==='enemy'&&!['interrupt','win','loss'].includes(e.kind));
  handoff.enemy=hit?.actor;
  if(!q.state.result)handoff.next=q.state.active;
 }
 const resolved=passed&&isV4();
 const endTurn=s.timeline&&(id==='end'||id==='guard');
 const losses=[];
 if(endTurn||resolved){
  const lost=partyReports(s,q.state).filter(u=>u.loss>0);
  handoff.warning=!!lost.length;
  handoff.lethal=q.state.result==='loss'||lost.some(u=>u.falls);
  if(resolved&&q.state.result==='loss')losses.push('Defeat');
  for(const u of lost)losses.push(u.name+(u.falls?' falls':' −'+u.loss+' HP'));
 }
 if(id==='move'){
  const f=planMove(s,tile,q);
  if(f.impact)handoff.impact=f.impact;
  const step=s.reactions&&q.events.some(e=>e.kind==='move'&&e.actor===s.active&&!e.forced&&e.path?.length===2);
  const title=tile+' · '+f.ground+' · '+(step?reactionPreview(q.events,s.active)||'Dodge ready vs ranged':f.steps+'/'+f.budget+' move');
  if(resolved)return {title,copy:losses.join(' · ')||'Party safe',...handoff};
  const when=isV4()&&s.timeline?' by round end if all pass':' if you end here';
  const copy=(f.falls?'Fatal':f.loss?'−'+f.loss+' HP':'Safe')+when;
  return {title,copy,warning:f.loss>0,lethal:f.falls,...handoff};
 }
 Object.assign(handoff,hpForecast(s,q.state,id,tile));
 if(endTurn){
  const actor=hero(s,s.active);
  const title=id==='guard'?'Guard · '+(resolved?actor.ap+' AP':actor.name):'End '+actor.name+'’s turn · '+actor.ap+' AP left';
  const next=resolved&&hero(s,handoff.next);
  const when=next?' before '+next.name+' acts':'';
  const reaction=s.reactions&&reactionPreview(q.events,s.active);
  const outcome=[reaction,...losses].filter(Boolean).join(' · ')||(id==='guard'?(s.reactions?'Parry or dodge ready':'Guard and counter'):'Party safe');
  return {title,copy:outcome+(losses.length?when:''),...handoff};
 }
 if(id==='end'){
  const r=forecast(s),count=partyOf(s).filter(u=>u.hp&&(!u.acted||!u.moved)).length;
  return {title:count?count+' '+(count===1?'hero has':'heroes have')+' orders left':'End round '+s.round,
   copy:q.summary,warning:r.reports.some(u=>u.loss>0),lethal:r.reports.some(u=>u.falls),...handoff};
 }
 if(id==='guard'){
  const f=forecast(q.state).reports.find(u=>u.id===s.active);
  if(s.reactions&&!f?.loss)return {title:'Guard · '+hero(s,s.active).name,copy:reactionPreview(q.events,s.active)||'Parry or dodge ready'};
  return {title:'Guard · '+hero(s,s.active).name,copy:f?.falls?'Still fatal if you end now':f?.loss?'−'+f.loss+' HP if you end now':'Safe if you end now',warning:f?.loss>0,lethal:f?.falls};
 }
 const [a,...rest]=q.summary.split(' · ');
 for(const line of losses)if(a!==line&&!rest.includes(line)&&!rest.includes(line.replace(/ HP$/,'')))rest.push(line);
 const pair=matchup(s,id,tile,q.events,q.state);
 if(pair){
  handoff.pair=pair;
  if(pair.actorHP<pair.actor.hp)handoff.warning=true;
  if(!pair.actorHP||q.state.result==='loss')handoff.lethal=true;
 }
 return {...handoff,title:tile&&!a.includes(tile)?a+' · '+tile:a,copy:rest.filter(x=>x!==tile).join(' · ')};
}
