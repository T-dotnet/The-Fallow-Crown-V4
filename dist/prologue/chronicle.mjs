import {route as editionURL,isV4} from '../v3/routes.mjs';
// Each shot is tied to the spoken cue that motivates the cut. Timings are
// absolute so a jump by keyboard, a seek, and natural playback agree.
import {cues,leaves,duration,current} from './cues.mjs';

const cue=id=>cues.find(x=>x.id==='prologue-'+id).start;
export const title='A House in the Ring';
const starts=Object.fromEntries(leaves.map(l=>[l.id,l.start]));
const shots=[
 // Shot, start, painted fallback, focus on a narrow screen, fade in seconds.
 ['lesson',0,'map',.515,0],
 ['valley',starts.valley,'valley',.506,.67],
 ['vesna',starts.vesna,'vesna',.48,.47],
 ['engineer',starts.engineer,'engineer',.525,.34],
 ['sluice',cue('engineer-5'),'lock',.51,.22],
 ['flood',starts.flood,'flood',.6,.125],
 ['bell',cue('flood-3'),'alarm',.49,.16],
 ['ana',starts.exile,'ana',.474,.7],
 ['exile',cue('exile-4')-.26,'exile',.476,.62],
 ['home',starts.home,'home',.477,.64],
 ['crossing',cue('home-4'),'east',.53,.41]
];
const model=new Set(['lesson','sluice','bell','crossing']);
const icons=isV4()?{valley:'/v4/art/valley.webp',vesna:'/v4/art/promise.webp'}:{};
export const sequence=shots.map(([id,start,plate,x,fade],index)=>({
 index,id,start,end:shots[index+1]?.[1]??duration,plate,x,fade,
 theatre:model.has(id),file:icons[id]||plate+'.webp'
}));

export function place(time){
 time=Math.min(duration,Math.max(0,Number.isFinite(time)?time:0));
 const shot=sequence.find(s=>time<s.end)??sequence[sequence.length-1];
 const after=sequence[shot.index+1];
 const shade=Math.max(shot.fade?1-(time-shot.start)/shot.fade:0,
  after?1-(shot.end-time)/after.fade:1-(duration-time)/1.15,0);
 return {...current(time),shot,shade,time};
}

export function pathFor(query){
 const q=new URLSearchParams(query);
 const edition=q.get('v')==='1'?'1':'2';
 const replay=q.get('replay')==='1';
 const complete=q.get('edition')==='complete';
 const book=edition==='1'?'/crown.html?screen=diary':'/v2/diary/';
 const diary=book+(complete?(edition==='1'?'&':'?')+'edition=complete':'')+'#prologue';
 const next=edition==='1'?'/crown.html?screen=intro&chapter=glassfen':'/v2/scene/?battle=glassfen&when=in';
 return {edition,replay,href:editionURL(replay?diary:next),key:'fallow.prologue.seen.'+edition};
}

// A restored tab must not send a different New Game past its prologue.
// The Glassfen player owns the actual checkpoint, including the first
// save on entry. If storage is unavailable, the route still works.
export function handoff(route){
 if(route.replay)return ()=>route.href;
 const first=route.edition==='1';
 function checkpoint(){
  try{
   const keys=first?['fallow-crown:ledger:v3:auto']:['fallow.v2.epoch','fallow.v2.opening'];
   return JSON.stringify(keys.map(k=>localStorage.getItem(k)));
  }catch{}
 }
 const entry=checkpoint();
 return ()=>{
  const current=checkpoint();
  if(current!==undefined&&entry!==undefined&&current!==entry)return first?'/crown.html':editionURL('/v2/menu/');
  try{localStorage.setItem(route.key,'1')}catch{}
  return route.href;
 };
}

export function nextLeaf(at,step){
 const {leaf}=current(at);
 if(step===-1&&at>leaf.start+3)return leaf.start;
 return leaves[Math.max(0,leaf.index+step)]?.start??duration;
}
export function clock(seconds){
 const t=Math.round(Math.min(duration,Math.max(0,seconds)));
 return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
}
