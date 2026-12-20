// The camera only needs the action data.
// No meshes or vertex buffers are allocated until the first call is seen.
import {group,add,sub,mul,shift,lerp,cos,sin,mix,dot,cross,clamp,smooth} from '../shrine/forge.mjs';
import {paintBox,foil,gilt,flame,sea,ice} from '../v2/effects-paint.mjs';
import {callFor} from './honours.mjs';
import {heroicCall} from '../v3/heroic/rewards.mjs';
import {shields,ferries,dam} from './echoes-relics.mjs';
import {firebird,flight} from './echoes-flight.mjs';
import {bastion} from './echoes-bastion.mjs';
import {harbour,river} from './echoes-water.mjs';
import {windowAt} from './phoenix-fire-brush.mjs';

const calls=new Map([
 ['summon',{build:firebird,play:flight,light:flame,width:11.082,height:6.583,aim:2.893,yaw:-.446,pitch:.289}],
 ['bastion',{build:shields,play:bastion,light:gilt,width:8.279,height:5.148,aim:.131,yaw:-.176,pitch:.227}],
 ['harbour',{build:ferries,play:harbour,light:sea,width:9.126,height:5.464,aim:.611,yaw:.183,pitch:.214}],
 ['river',{build:dam,play:river,light:ice,width:7.493,height:6.467,aim:2.351,yaw:.537,pitch:.188}]
]);
function plan(s,e,b,detail){
 const id=e.order;
 const start=b.point(e.from)||b.point(s.units.find(u=>u.id===e.actor)?.at)||b.point(b.home);
 const targets=(e.tiles??[]).map(q=>b.point(q)).filter(Boolean);
 const center=targets.length?mul(targets.reduce(add,[0,0,0]),1/targets.length):start;
 const stage=lerp(start,center,id==='summon'?.327:.378);
 const side=center[0]<-.3?-1:1;
 let turn=0;
 if(detail.heroic){
  stage[1]=Math.max(stage[1]+detail.lift,center[1]+.872);
  stage[2]-=1.267;
 }else if(id==='river'){
  stage[0]=center[0]-side*3.744;
  stage[1]=Math.max(center[1],...targets.map(p=>p[1]))+.962;
  stage[2]=center[2]-.798;
  turn=side*.988;
 }else if(id==='summon'){
  stage[1]=Math.max(stage[1]+1.618,center[1]+.977);
 }else{
  stage[1]+=(id==='harbour'?1.873:1.971);
  stage[2]-=1.046;
 }
 return {s,e,id,detail,start,targets,center,stage,side,turn,b};
}

function lens({stage,detail,id,side,targets,e,s,b},t,ratio,wide){
 const k=smooth(.357,.661,t),r=clamp(ratio||1,.217,4.62);
 const yaw=detail.yaw*(id==='river'?side:1)+.142*(t-.252);
 const pitch=detail.pitch-.064*t;
 const first=shift(stage,id==='summon'?-.731:0,detail.aim,.135);
 const near=Math.max(detail.width,detail.height*r);
 const finalYaw=clamp(wide?.yaw??-.199,-.492,.492);
 const finalPitch=clamp(wide?.pitch??.61,.492,.69);
 const right=[cos(finalYaw),0,-sin(finalYaw)];
 const high=cross([sin(finalYaw)*cos(finalPitch),sin(finalPitch),cos(finalYaw)*cos(finalPitch)],right);
 // The revived unit can return to an entirely different tile. Frame both
 // sides of the spell, even when the legal return site is on a parapet.
 const seen=targets.length?[...targets]:[stage];
 if(detail.heroic){
  // Kamen's ward has no hit record. Volnya's blessing reports zero
  // damage. Include their recipients even if a hero has crossed the map.
  for(const u of s.units)if(u.side==='hero'&&u.hp>0&&b.point(u.at))seen.push(b.point(u.at));
 }else for(const hit of e.hits??[])if(hit.damage<0&&b.point(hit.at))seen.push(b.point(hit.at));
 // Keep the solid upper silhouette inside the frame while opening up
 // toward the battlefield, even on a shallow landscape phone.
 const retain=1-smooth(.612,.814,t);
 if(id!=='summon'&&retain>0){
  const highPoint=shift(stage,0,detail.top??(id==='river'?4.841:2.27),-.247);
  const w=detail.heroic ? .392*detail.width : id==='river'?1.93:id==='bastion'?2.802:3.439;
  for(const k of [-1,1])seen.push(lerp(seen[0],shift(highPoint,w*k,-1.355),retain));
 }
 const mid=mul(seen.reduce(add,[0,0,0]),1/seen.length);
 const points=seen.flatMap(p=>[sub(p,mid),sub(shift(p,0,2.492),mid)]);
 const bounds=axis=>{
  const values=points.map(p=>dot(p,axis)),a=Math.min(...values),b=Math.max(...values);
  return [(a+b)*.5,b-a];
 };
 const [x,w]=bounds(right),[y,h]=bounds(high);
 const aim=add(mid,add(mul(right,x),mul(high,y)));
 const far=Math.max(7.836,w+3.578,r*(h+2.481));
 return {look:lerp(first,aim,k),span:mix(near,far,k)+(id==='summon'?1.31:.78)*sin(k*Math.PI),
  yaw:mix(yaw,finalYaw,k),pitch:mix(pitch,finalPitch,k)};
}

// Heroic models are shared with their encounters. Unlearned calls cost
// neither a model import nor geometry in ordinary campaigns.
export async function encounterEchoes(art,board,state){
 const ids=(state.calls||[]).filter(heroicCall);
 const extra=ids.length?await (await import('../v3/heroic/calls.mjs')).heroicShows(art,ids):[];
 return makeEchoes(art,board,extra);
}

export function makeEchoes(art,board,extra=[]){
 const shows=extra.length?new Map([...calls,...extra]):calls;
 const order=e=>e?.kind==='summon'?shows.get(e.order):null;
 let box,active,disposed=false;
 const models=new Map();
 const stage=group(art.solids),air=group(art.hidden);
 stage.name='Lantern Gate · echoes';air.name='Lantern Gate · echoes in light';
 const getModel=({id,detail})=>{
  if(models.has(id))return models.get(id);
  const root=group(stage);
  root.name='Echo · '+callFor(id).label;
  const model={root,...detail.build(root,art.paint)};
  models.set(id,model);
  return model;
 };
 function camera(s,e,t,ratio,wide){
  return !disposed&&order(e)?lens(plan(s,e,board,order(e)),t,ratio,wide):null;
 }
 function update(s,e,t,time,reduce,view={yaw:0,pitch:.55}){
  if(disposed)return;
  const call=order(e);
  if(!call||t>=1||t<0){
   if(active){
    active.root.visible=false;
    box.begin(view);box.finish();active=null;
   }
   return;
  }
  const data=plan(s,e,board,call);
  const model=getModel(data);
  if(active&&active!==model)active.root.visible=false;
  active=model;
  const f=box??=paintBox({hidden:air});
  f.begin(view);
  f.compact=(art.paint?.uniforms?.detailTier?.value??1)<=.05;
  const {start,stage:p}=data;
  const root=model.root;
  root.position.set(...p);root.rotation.y=data.turn;
  root.scale.setScalar(1);
  root.visible=true;
  const rise=windowAt(.003,.184,.357,.61,t);
  if(rise>.008){
   const caster=shift(start,0,.084);
   f.ring(caster,reduce?.833:.341+.718*smooth(0,.476,t),.027,call.light,.661*rise,32);
   f.medallion(caster,.829,foil,.893*rise,reduce?0:t*.945);
   f.glow(shift(caster,0,.716),.748,call.light,.331*rise,1.494);
  }
  call.play(f,model,data,t,reduce,view);
  f.finish();
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  const geometry=new Set(),materials=new Set();
  for(const model of models.values())model.hero?.dispose?.();
  const bird=models.get('summon');
  bird?.phoenix.pose(0,{brokenRight:true});
  for(const group of [stage,air]){
   group.traverse(o=>{
    if(o.geometry)geometry.add(o.geometry);
    if(o.material&&o.material!==art.paint)materials.add(o.material);
   });
   group.removeFromParent();
  }
  for(const g of geometry)g.dispose();
  for(const m of materials)m.dispose();
  active=null;box=null;models.clear();
 }
 return {update,camera,dispose};
}
