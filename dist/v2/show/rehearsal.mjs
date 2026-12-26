// The stage rehearses orders on the level paving of the Sunken Choir.
// No battle is opened, and no profile, inventory or save slot is required.
import {bySeat,companions} from '../../lantern/companions.mjs';
import {duration} from '../tempo.mjs';
import {pose} from '../effects-motion.mjs';
import {clamp} from '../../shrine/forge.mjs';

export const heroes=[{...bySeat({},'mara'),role:'Fen Warden',arts:[
 {id:'ember',label:'Ember'},{id:'bash',label:'Shield Bash'},{id:'storm',label:'Storm'},
 {id:'frost',label:'Frost'},{id:'rally',label:'Rally'}
]},...companions];
export const actions=[
 ['idle','Idle','inspect'],['move','Run','move'],['strike','Attack','strike'],['art','Art','magic'],
 ['parry','Parry','parry'],['dodge','Dodge','dodge'],['hit','Hit','enemy'],['defeat','Defeat','end']
].map(([id,label,mark])=>({id,label,mark}));
export const subject=code=>heroes.find(h=>h.id===code||h.recruit&&h.recruit===code||h.name.toLowerCase()===code);
export const heroID=code=>code==='all'?'all':subject(code)?.id||'mara';
const aliases={run:'move',walk:'move',attack:'strike',melee:'strike',special:'art',hurt:'hit',death:'defeat'};
export const actionID=code=>actions.find(a=>a.id===code)?.id||
 (Object.hasOwn(aliases,code)?aliases[code]:'idle');
const preferred={mara:'ember',ivo:'ember',sela:'storm',marshal:'hook'};
export function signature(hero,id){
 const h=subject(hero);
 return h?.arts.find(a=>a.id===(id||preferred[h.id]))||h?.arts[0];
}

const moving=['E8','F8','G8','H8','I8'];
const cached=new Map();
export function rehearsal(hero,action,artID){
 const art=signature(hero,artID);
 const order=action==='art'?art.id:action;
 const key=hero+'/'+order;
 if(cached.has(key))return cached.get(key);
 const reaction=['parry','dodge','hit','defeat'].includes(order),run=order==='move';
 // Map the two capital recruits to their respective skeletons only in
 // their own scene. The original order still drives Lida's live flame.
 const id=hero==='torch'?'healer':hero==='marshal'?'guard':hero;
 const at=run?moving[0]:'G8',unit={id,side:'hero',at,hp:30,face:run?Math.PI/2:0};
 const state={units:[unit],bells:[],intents:[],broken:[],ice:{},fire:{},steam:{}};
 const reach=order==='hook'||hero==='scout'||hero==='marshal'&&order==='strike';
 const ranged=['ivo','sela','healer','torch'].includes(hero)||['storm','frost','ember'].includes(order);
 const home=['oath','rally','dressing','mend'].includes(order);
 const to=run?moving.at(-1):home?at:ranged?'G11':reach?'G10':'G9';
 const kind=order==='mend'?'lantern':hero==='torch'&&order==='ember'?'lantern':order;
 let event=order==='idle'?null:{actor:id,from:at,to,kind,order,tiles:[to],hits:[]};
 if(run)event.path=moving;
 if(reaction){
  const hit={id,at,to:at,damage:order==='hit'||order==='defeat'?7:0,
   dead:order==='defeat',guarded:order==='parry',dodged:order==='dodge'};
  event={actor:'knight',kind:'strike',order:'strike',from:'G9',to:at,hits:[hit],tiles:[at]};
 }else if(home)event.target=id;
 const seconds=event?duration(event,{}):5;
 const civic=event&&hero==='torch'?{...event,kind:reaction?event.kind:order,
  actor:reaction?event.actor:hero,hits:event.hits.map(h=>({...h,id:hero}))}:null;
 const clip={state,event,civic,seconds,order,unit};
 cached.set(key,clip);
 return clip;
}

// The company view shares a contact frame, even when comparing techniques
// of unequal length. Its scrubber uses the median duration of the cast.
export function seconds(hero,action,artID){
 if(hero!=='all')return rehearsal(hero,action,artID).seconds;
 const times=heroes.map(h=>rehearsal(h.id,action).seconds).sort((a,b)=>a-b);
 return times[Math.floor(times.length/2)];
}

export function sample(rig,hero,action,t,u,artID,clock){
 const {state,event,unit,seconds,order,civic}=rehearsal(hero,action,artID);
 const time=clock??t*seconds;
 const trail=pose({[unit.id]:rig},state,event,t,time,false,u);
 if(rig.civicTick)rig.civicTick({...unit,id:hero},civic,t,time,false);
 return {order,trail,origin:rig.root.position.toArray(),face:rig.root.rotation.y};
}

export const speeds=[.25,.5,1];
export function readOptions(search,reduce=false){
 const q=new URLSearchParams(search);
 const hero=heroID(q.get('hero')?.toLowerCase()),action=actionID(q.get('action'));
 const number=(field,fallback,min,max)=>{
  const raw=q.get(field),x=Number(raw);
  return raw&&Number.isFinite(x)?clamp(x,min,max):fallback;
 };
 const rate=Number(q.get('speed'));
 const paused=q.has('t')||q.get('pause')==='1'||reduce;
 return {hero,action,phase:number('phase',0,0,1e9),t:number('t',paused&&action!=='idle'?.46:0,0,1),playing:!paused,
  speed:speeds.includes(rate)?rate:1,clean:q.get('clean')==='1',effects:q.get('fx')!=='0',
  artID:signature(hero,q.get('art'))?.id,turn:number('turn',0,-360,360)*Math.PI/180,
  zoom:number('zoom',1,.84,3.3),lift:number('lift',0,-3,3),pan:number('pan',0,-5,5),reel:q.get('reel')==='1'};
}

export function poseLink(url,state){
 const link=new URL(url);
 link.search='';link.hash='';
 const q=link.searchParams;
 q.set('hero',state.hero);q.set('action',state.action);q.set('t',state.t.toFixed(6));
 if(state.phase)q.set('phase',String(state.phase));
 if(state.artID)q.set('art',state.artID);
 if(!state.effects)q.set('fx','0');
 if(state.speed!==1)q.set('speed',state.speed);
 if(state.turn)q.set('turn',((state.turn*180/Math.PI)%360).toFixed(4));
 for(const field of ['zoom','lift','pan'])if(state[field]!==Number(field==='zoom'))q.set(field,state[field].toFixed(5));
 return link.href;
}

// A seek, step or action change resets the end hold. Hold the fallen pose
// long enough to inspect it before the next rehearsal starts.
export function stepClock(state,elapsed){
 if(!state.playing)return;
 const length=seconds(state.hero,state.action,state.artID);
 const time=state.t*length+(state.hold||0)+elapsed*state.speed;
 state.hold=Math.max(0,time-length);
 state.t=Math.min(1,time/length);
 const rest=state.action==='defeat'?.77:state.action==='idle'?0:.266;
 if(time<length+rest)return;
 // Keep breathing and gaze continuous across repetitions. The resting
 // hold freezes the pose, so it contributes no time to the next take.
 state.phase=(state.phase??0)+length;
 state.t=0;
 state.hold=0;
 if(state.reel){
  const next=actions.findIndex(a=>a.id===state.action)+1;
  state.action=actions[next%actions.length].id;
 }
}
