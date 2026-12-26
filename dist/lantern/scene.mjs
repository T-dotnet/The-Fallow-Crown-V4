import {makePaint} from '../shrine/lacquer.mjs';
import {smooth,shift,sin,lerp} from '../shrine/forge.mjs';
import {board,rules} from '../v2/edition.mjs';
import {frameCourt,homeAngle,readSquare,model} from '../v2/framing.mjs';
import {hazards} from '../v2/glassfen/tidal-hazards.mjs';
import {inlay} from '../v2/glass.mjs';
import {makeEffects} from '../v2/effects.mjs';
import {makeSummons} from '../v2/effects-summons.mjs';
import {paintBox,gilt,foil,ice,jade,wine,flame} from '../v2/effects-paint.mjs';
import {courtFinish} from '../varda/land-finish.mjs';
import {createCast} from './cast.mjs';
import {makeElemental} from './elemental.mjs';
import {encounterEchoes} from './echoes.mjs';
import {unit,birdParts,final} from './roster.mjs';

const mainView=frameCourt(1280,800,{yaw:homeAngle,zoom:1,x:0,z:0});
function stations(f,s,time,clip,clean,show){
 for(const id of rules.stations(s)){
  const p=shift(board.point(id),0,.083);
  const tone=board.id==='rimeway'?ice:board.id==='seedvault'?jade:gilt;
  const strength=clip?.event.to===id?1-smooth(.24,.56,clip.progress):.88;
  f.medallion(p,.403,tone,strength,time*.114);
  if(clean||s.units.some(u=>u.hp&&u.at===id))continue;
  const light=.54+.065*sin(time*2.25+p[0]),gem=shift(p,0,light);
  f.gem(shift(gem,0,-.126),shift(gem,0,.126),.081,wine,foil,strength,time*.812);
  f.gleam(shift(gem,0,.119),.107,foil,strength);
  f.glow(gem,.32,tone,.28*strength);
 }
 if(!show||clean||clip)return;
 // Telegraph actual landing sites, including blocked steps and a braced ally.
 for(const x of s.intents){
  if(!['gust','hook'].includes(x.kind))continue;
  for(const [id,to] of Object.entries(rules.force(s,x))){
   const at=unit(s,id).at;
   if(at===to)continue;
   const p=shift(board.point(at),0,.151),q=shift(board.point(to),0,.136);
   const a=.74+.11*sin(time*3);
   const colour=x.kind==='gust'?flame:ice;
   for(let i=2;i<9;i+=2)f.line(lerp(p,q,i/10),lerp(p,q,(i+1)/10),.024,colour,a);
   f.ring(q,.268,.025,colour,a,16);
   f.gleam(q,.091,foil,a);
  }
 }
}

async function earlier(art,units,s){
 const used=id=>s.calls.includes(id),initial={...s,units:s.units.map(a=>a.id==='mara'?{...a,
  uses:{vesna:used('vesna')?1:undefined,harvest:used('harvest')?1:undefined}}:a)};
 const [litany,clock,crown]=await Promise.all([
  makeSummons(art,units,initial),
  used('veyrahour')?import('../varda/effects-veyra-hour.mjs'):null,
  used('deluge')?import('../varda/effects-crown.mjs'):null
 ]);
 const varda={veyrahour:clock?.veyraHour(art,board),deluge:crown?.deluge(art,board)};
 return {litany,varda};
}

export async function makeScene(canvas,state,step=()=>{}){
 const art=await makePaint(canvas,courtFinish),{u}=art;
 step('paint');
 const {buildLand}=await (board.dungeon?.siege?import('../siege/land.mjs'):board.dungeon?.diorama?import('../siege/fields/battle.mjs'):board.dungeon?import('../dungeon/land.mjs'):board.heroic?(
  board.id==='quarry'?import('../v3/heroic/kamen-land.mjs'):
  board.id==='rimeway'?import('../v3/heroic/iney-land.mjs'):
  board.id==='daybreak'?import('../v3/heroic/hunger-land.mjs'):
  import('../v3/heroic/volnya-land.mjs')
 ):final(board.id)?import('./finale-land.mjs'):import('./land.mjs'));
 const miniature=globalThis.document?.documentElement?.dataset?.edition==='v3';
 const gallery=globalThis.document?.documentElement?.dataset?.gallery==='summons';
 // A tall board needs the eye farther back too, or a phone cuts off its domes.
 const reach=board.scale||board.dungeon?.reach||1;
 if(reach>1)art.widen(reach);
 art.illumination?.stageBoard(art,model);
 const [cast,court,islands,weather]=await Promise.all([createCast(art,board,state),buildLand(art,board),
  miniature&&!board.heroic&&!board.dungeon?import('../v3/finale/islands.mjs').then(m=>m.makeIslands(art,board)):null,
  miniature&&!gallery?import('../v3/weather-environment.mjs'):null]);
 const air=weather?.makeAtmosphere(art,board);
 art.illumination?.field(cast.units,state,cast.lord?.root,cast.bird?.root,cast.crown?.keeper);
 step('cast');
 const {litany,varda}=await earlier(art,cast.units,state);
 const elemental=makeElemental(art,board,cast.units,board.dungeon?(await import('../dungeon/strikes.mjs')).strikes:null,board.dungeon?cast.lord:null);
 const echoes=await encounterEchoes(art,board,state);
 const grid=inlay(art),surface=hazards(art,board),effects=makeEffects(art),marks=paintBox(art);
 step('effects');
 function summonView(s,e,t,ratio,base){
  const show=varda[e.order];
  if(show)return show.camera(s,e,t,ratio,base);
  return echoes.camera(s,e,t,ratio,base)||litany.camera(s,e,t,ratio,base);
 }
 function resize(w,h,q=1,mode='auto'){
  art.resize(w,h,q,mode==='ultra'?'high':mode==='hd'?'balanced':mode);
 }
 function draw({state:s,view=mainView,time=2.3,clip=null,mode='',target='',redraw=false,clean=false,
                reduce=false,threats=true,lines=true,afterPose,bare=false}){
  const moment=reduce?2.47:time,e=clip?.event,t=clip?.progress??1;
  u.focus.value=view.span<6?.24:.038;
  u.sea.value=.032;u.tide.value=.11;u.wake.value.set(-50,-50);
  u.night.value=court.dusk;u.veil.value=court.mist;
  court.update(moment,s,view,reduce,clip);
  islands?.update(moment,s,view,reduce,clip,!afterPose);
  surface.tick(moment,reduce,s,clip);
  const frame=cast.update(s,e,t,moment,reduce,view);
  afterPose?.();
  effects.update(s,cast.units,view,e?{event:frame.event,progress:t}:null,reduce,frame.sample,moment);
  elemental.update(s,e,t,moment,reduce,view);
  litany.update(s,e,t,moment,reduce,view);
  echoes.update(s,e,t,moment,reduce,view);
  marks.begin(view);
  if(!clean||!afterPose)stations(marks,s,moment,clip,clean,threats);
  for(const [order,show] of Object.entries(varda))if(show){
   show.root.visible=e?.order===order&&!reduce&&t<1;
   if(show.root.visible)show.update(marks,s,e,t,moment,view);
  }
  marks.finish();
  air?.(s,moment,view,reduce,clip,!!afterPose);
  grid(threats?s:{...s,intents:[]},mode,target,!!clip,clean||!lines);
  art.illumination?.turn(s,clip?.event,bare);
  art.draw({...view,time:moment,moving:!!clip,redraw});
 }
 function pick(x,y,s,legal=[]){
  if(board.dungeon?.diorama==='bloom'&&unit(s,'mire').hp&&(!legal.length||legal.includes(board.goal))){
   const [a,b]=art.project(cast.units.mire.contact());
   if(Math.hypot(x-a,y-b)<1.23*canvas.clientWidth/(art.camera.right-art.camera.left))return board.goal;
  }
  const giant=cast.lord||cast.bird;
  if(giant&&!s.airborne){
   let closest=Infinity,part;
   const scale=canvas.clientWidth/(art.camera.right-art.camera.left);
   for(const key of birdParts){
    const u=unit(s,key);if(!u.hp)continue;
    const p=giant.anchor(key),[px,py]=art.project(p),face=key==='boss';
    const dy=face?Math.max(0,Math.abs(py+scale*.33-y)-scale*.73):Math.abs(py-y);
    const d=Math.hypot((px-x)/(face?1:1.71),dy);
    if(d<Math.max(14,scale*.99)&&d<closest&&(!cast.lord||!legal.length||legal.includes(u.at))){closest=d;part=u.at}
   }
   if(part)return part;
  }
  const units=s.units.filter(a=>a.hp>0&&!a.swallowed&&!(s.airborne&&birdParts.includes(a.id)));
  return readSquare(art.project,x,y,u.sea.value,{...s,units},legal);
 }
 function dispose(){
  elemental.dispose();echoes.dispose();cast.dispose();
  const resources=new Set();
  art.stage.traverse(o=>{
   if(o.geometry)resources.add(o.geometry);
   for(const mat of [o.material].flat())if(mat)resources.add(mat);
  });
  for(const {value} of Object.values(u))if(value?.isTexture)resources.add(value);
  for(const r of resources)r.dispose();
  art.gl.dispose();
 }
 return {art,cast,units:cast.units,court,surface,effects,draw,resize,pick,summonView,dispose};
}
