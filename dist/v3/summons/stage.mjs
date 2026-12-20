import {orders,rehearse,present} from './stage-takes.mjs';

// Seconds at normal campaign speed. The first four use the shared
// Lantern summon clock, as do the phoenix and the attack it delivers.
const lengths={vesna:5.16,harvest:5.16,deluge:5.16,veyrahour:5.16,summon:5.16,
 bastion:4.94,harbour:4.95,river:5.09,kamen:5.16,iney:5.16,volnya:5.16,hunger:5.16,oath:5.1};
const poses={vesna:.356,harvest:.274,deluge:.315,veyrahour:.263,summon:.313,
 bastion:.314,harbour:.368,river:.341,kamen:.286,iney:.261,volnya:.294,hunger:.287,oath:.406};
function requireOrder(order){
 if(!orders.includes(order))throw new RangeError('Unknown summon '+order);
 return order;
}
export const duration=order=>lengths[requireOrder(order)];
export const still=order=>poses[requireOrder(order)];

export async function makeStage(canvas,onLoad=()=>{}){
 const [{makeScene},{rules,board}]=await Promise.all([
  import('../../lantern/scene.mjs'),import('../../v2/edition.mjs')
 ]);
 const {cast,records}=rehearse(rules);
 const world=await makeScene(canvas,cast,onLoad);
 let ratio=0,disposed=false;
 function resize(w,h,dpr=globalThis.devicePixelRatio||1){
  if(disposed)return;
  const width=Math.max(2,Math.round(w)||2),height=Math.max(2,Math.round(h)||2);
  ratio=width/height;
  // Lacquer already converts CSS pixels to physical pixels. Feed only
  // the requested fraction of its native density into adaptive quality.
  const scale=Math.min(1,Math.max(.68,dpr/(globalThis.devicePixelRatio||1)));
  world.resize(width,height,scale,'auto');
 }
 function draw(order,progress,{reduce=false}={}){
  if(disposed)return;
  if(!ratio)resize(canvas.clientWidth||canvas.width,canvas.clientHeight||canvas.height);
  present(world,board,records.get(requireOrder(order)),duration(order),progress,ratio,reduce);
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  records.clear();
  world.dispose();
 }
 return {draw,resize,dispose};
}
