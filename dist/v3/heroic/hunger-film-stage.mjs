import {add,shift,mul,sin,cos,lerp,smooth} from '../../shrine/forge.mjs';
import {animate} from '../../shrine/motion.mjs';
import {paintBox,gilt,foil,paper} from '../../v2/effects-paint.mjs';
import {readLens} from '../lens/settings.mjs';
import {millKeeper} from './hunger-film-dask.mjs';
import {point,reach,orient,vec} from './hunger-film-hands.mjs';

function together(mara,dask,b,shot,ending){
 const a=mara;
 if(a.guard)a.guard.visible=false;
 const approach=ending&&shot.index>=3;
 const amount=dask?.gift??0;
 if(approach){
  a.root.position.set(...shift(b.point('F4'),.118+.183*amount,0,-.076-.175*amount));
  a.root.rotation.y=shot.frame==='mara'?1.956:2.334-.122*amount;
 }
 a.neck.rotation.x-=approach?.233:ending||shot.index>5?.511:.298;
 if(!amount)return;
 // Solve the reach from Mara's own shoulder to Oran's open palm.
 // They retain their stage heights and their different arm lengths.
 const {shoulder,elbow,hand}=a.arms.find(arm=>arm.sign===1);
 const contact=shoulder.parent.worldToLocal(vec(shift(dask.palm,0,.041,0)));
 const idle=shoulder.parent.worldToLocal(hand.getWorldPosition(vec([0,0,0])));
 const q=shoulder.quaternion.clone().multiply(elbow.quaternion).multiply(hand.quaternion);
 reach(shoulder,elbow,hand,idle.lerp(contact,amount).toArray(),[.68,-1,.144],
  q.slerp(orient(.913,.21,-.714),amount));
}

function support(view,dask,mara,giant){
 const {track,filmProgress:p,offset}=view;
 if(!track)return;
 const face=()=>point(mara.neck,[0,.127,.066]);
 let target;
 if(track==='mara')target=face();
 if(track==='dask')target=dask.dask;
 if(track==='grain')target=dask.seed;
 if(track==='mouth'){
  const centre=dask.seed?lerp(dask.mouth,dask.seed,.411*(1-smooth(.819,.895,p))):dask.mouth;
  target=lerp(dask.eyes,centre,.51+.32*smooth(.28,.824,p));
 }
 if(track==='palm')target=lerp(dask.palm,dask.finger,.347);
 if(track==='pair'){
  target=lerp(face(),dask.dask,.51);
  target=lerp(target,dask.palm,.313);
 }
 if(track==='head')target=lerp(giant.anchor('head'),giant.anchor('muzzle'),.234);
 if(track==='freed'){
  const head=giant.anchor('head');
  target=lerp(head,dask?.chest??[0,3.719,-3],smooth(.271,.755,p));
  if(dask)target=lerp(target,dask.dask,.638*smooth(.584,.981,p));
 }
 if(target)view.look=shift(target,0,offset);
}

function flour(f,view,at,dask,time){
 f.begin(view);
 const seed=dask?.seed;
 if(seed){
  const k=.74+.26*sin(time*4.77);
  f.glow(add(seed,mul(f.eye,.022)),.102,gilt,.49*k);
  f.gleam(add(shift(seed,-.002,.015),mul(f.eye,.016)),.031+.019*k,paper,.85*k,time*.272);
  for(let i=0;i<9;i++){
   const h=(i*.618+time*.497)%1;
   const a=i*2.39+time*.794,r=.036+h*.046;
   f.gleam(shift(seed,r*cos(a),h*.169-.033,r*sin(a)),.0043+i*.00042,foil,
    .516*sin(h*Math.PI),a*.87);
  }
 }
 if(dask?.swallowed&&!seed){
  const flare=view.film==='swallow'?smooth(.888,1,view.filmProgress):1;
  const halo=lerp(dask.mouth,dask.chest,flare);
  f.glow(add(halo,mul(f.eye,.166)),.202,gilt,.434);
 }
 const growth=view.film==='transform',fade=view.film==='release';
 if(growth||fade){
  // The golden motes spill out of one point, then fall back inwards
  // on the reverse transformation. No particle history survives a seek.
  const k=growth?view.filmProgress:1-view.filmProgress;
  const strength=sin(k*Math.PI);
  const height=smooth(.008,.694,k);
  for(let i=0;i<98;i++){
   const a=i*2.39996323+k*4.9,v=(i*.731+k*.423)%1;
   const r=(.169+height*4.73)*(.13+.865*((i*41)%73)/72);
   const p=shift(at,r*cos(a),.742+v*(.846+6.32*height),.28+.571*r*sin(a));
   const alpha=strength*sin(v*Math.PI);
   f.gleam(p,.018+(i%7)*.014,i%3?foil:paper,.883*alpha,a*.56);
   f.glow(p,.113,foil,.255*alpha);
  }
  const flare=sin(Math.PI*smooth(.028,.39,k));
  f.glow(shift(at,0,1.416,.434),1.275,foil,.694*flare);
  f.gleam(shift(at,0,1.423,.51),.816,paper,.887*flare,.121+k*.547);
 }
 f.finish();
}

export async function directHunger(world,state,plan,company){
 const {board:b,art,cast}=world;
 const {ending}=plan;
 // Sera narrates the millers' account from off screen. The rescued
 // company here is fixed for replay, independent of the player's party.
 const onStage={...plan,shots:plan.shots.filter(shot=>shot.speaker!=='Sera')};
 const actors=await company(world,b,onStage,async()=>null);
 const at=b.point(b.spawn.boss),dust=paintBox(art),keeper=millKeeper(art,at);
 await keeper.ready;
 const lips=globalThis.document?.documentElement?.dataset?.cinema==='v5'?await import('../../v4/diorama/film/lines.mjs'):null;
 const sharp=readLens()==='sharp';
 const s=ending?{...state,phase:2,bells:[...b.wheels,b.goal],units:state.units.map(u=>
  u.side==='hero'?u:{...u,hp:u.id==='boss'?1:0})}:state;
 function draw({shot,time,view,reduce}){
  const v={...view},p=v.filmProgress,moment=reduce?2.47:time;
  world.draw({state:s,view:v,time:moment,clean:true,reduce,redraw:true,afterPose(){
   // Combat can reuse a previous still. Reset Mara's chest before adding
   // the dialogue pose when a reduced-motion frame is painted again.
   const mara=cast.heroes.mara;
   if(reduce)animate(mara,0);
   actors(shot,p,moment,reduce,v);
   const heard=lips&&!reduce&&shot.clip?lips.mouthLevel(lips.clipKey(shot.clip.url),time-shot.start):null;
   const dask=keeper.pose(shot,ending,v,moment,heard);
   together(mara,dask,b,shot,ending);
   support(v,dask,mara,cast.lord);
   // Keep the entire glove and the face on one focal plane. Only the
   // distant wheel and parapets soften on the close, low-angle shots.
   if(sharp)v.focusBand=null;
   else if(v.track&&v.track!=='freed'){
    const depth=v.track==='head'?2.37:v.track==='pair'?1.46:.793;
    v.focusBand={plane:[0,1,0,depth],radius:2.79,feather:1.756,guards:[]};
   }
   flour(dust,v,at,dask,moment);
  }});
 }
 return {board:b,art,cast,draw,resize:world.resize,dispose(){keeper.dispose();world.dispose()}};
}
