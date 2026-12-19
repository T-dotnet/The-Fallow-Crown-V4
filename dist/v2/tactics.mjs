import {cell,danger,preview,path,wet,glassfen} from './edition.mjs';

export const partyOf=s=>s.units.filter(u=>u.side==='hero');
const hero=(s,id)=>s.units.find(u=>u.id===id);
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
export function forecast(s){
 const after=preview(s,s.timeline?'round':'end').state;
 const reports=partyOf(s).filter(u=>u.hp).map(u=>{
  const remaining=hero(after,u.id).hp;
  return {id:u.id,name:u.name,from:u.hp,at:u.at,to:remaining,loss:u.hp-remaining,falls:remaining===0};
 });
 return {reports,defeat:after.result==='loss',tide:waterLevel[after.tide]};
}
// The cost of stopping at a destination includes interrupted attacks,
// broken bridges and the tide. Use the combat resolver once per commitment.
export function planMove(s,id){
 const order=preview(s,'move',id);
 if(!order.ok)return null;
 const {steps,budget}=approach(s,id);
 const next=order.state;
 const after=next.round!==s.round||next.result?next:preview(next,s.timeline?'round':'end').state;
 const hp=hero(after,s.active).hp,own={loss:Math.max(0,hero(s,s.active).hp-hp),falls:!hp};
 return {id,steps,budget,ground:terrain(s,id),loss:own.loss,falls:own.falls,threats:danger(s)[id]?.map(i=>i.label)||[]};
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
 if(s.timeline&&(q.state.active!==s.active||q.state.round!==s.round||q.state.result)){
  const hit=q.events.find(e=>hero(s,e.actor)?.side==='enemy'&&!['interrupt','win','loss'].includes(e.kind));
  handoff.enemy=hit?.actor;
  if(!q.state.result)handoff.next=q.state.active;
 }
 if(id==='move'){
  const f=planMove(s,tile);
  const title=tile+' · '+f.ground+' · '+f.steps+'/'+f.budget+' move';
  const copy=f.falls?'Fatal if you end here':f.loss?'−'+f.loss+' HP if you end here':'Safe if you end here';
  return {title,copy,warning:f.loss>0,lethal:f.falls,...handoff};
 }
 if(s.timeline&&(id==='end'||id==='guard')){
  const actor=hero(s,s.active);
  const lost=partyOf(s).filter(u=>u.hp>hero(q.state,u.id).hp);
  const losses=lost.map(u=>{const hp=hero(q.state,u.id).hp;return u.name+(hp?' −'+(u.hp-hp)+' HP':' falls')});
  const title=id==='guard'?'Guard · '+actor.name:'End '+actor.name+'’s turn · '+actor.ap+' AP left';
  return {title,copy:losses.join(' · ')||(id==='guard'?'Guard and counter':'Party safe'),warning:!!lost.length,
   lethal:q.state.result==='loss'||lost.some(u=>!hero(q.state,u.id).hp),...handoff};
 }
 if(id==='end'){
  const r=forecast(s),count=partyOf(s).filter(u=>u.hp&&(!u.acted||!u.moved)).length;
  return {title:count?count+' '+(count===1?'hero has':'heroes have')+' orders left':'End round '+s.round,
   copy:q.summary,warning:r.reports.some(u=>u.loss>0),lethal:r.reports.some(u=>u.falls)};
 }
 if(id==='guard'){
  const f=forecast(q.state).reports.find(u=>u.id===s.active);
  return {title:'Guard · '+hero(s,s.active).name,copy:f?.falls?'Still fatal if you end now':f?.loss?'−'+f.loss+' HP if you end now':'Safe if you end now',warning:f?.loss>0,lethal:f?.falls};
 }
 const [a,...rest]=q.summary.split(' · ');
 return {...handoff,title:tile&&!a.includes(tile)?a+' · '+tile:a,copy:rest.filter(x=>x!==tile).join(' · ')};
}
