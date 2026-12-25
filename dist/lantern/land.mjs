// The Uncounted Ward. Each district shares one survey with its rules and
// camera. Only the workshop for the present encounter enters the scene.
import {Box3} from '../shrine/vendor/three.module.min.js';
import {Forge,group,rng,cos,sin,zero,rgb,smooth} from '../shrine/forge.mjs';
import {fitPanels} from '../varda/land-finish.mjs';
import {paving} from './land-road.mjs';
import {atmosphere} from './land-air.mjs';
import {veils} from './veil.mjs';

const districts={
 kiln:{
  workshop:()=>import('./land-kiln.mjs'),peak:[0,7.81,-7.23],kind:'firebird',
  dusk:.23,mist:.052,horizon:'4e3c38',sunrise:'ffb260',sky:'576a80',deep:'132937',shoal:'296863',
  stone:['bd8c6e','a67a5b','bc9974','b68a68','a88466'],wall:['674539','754536','522c27','96523a'],
  lacquer:'18615e',leaf:'ffd989',flame:[0,4.12,-5.45]
 },
 mooring:{
  workshop:()=>import('./land-mooring.mjs'),peak:[-.82,6.4,-6.85],kind:'quarry',act:'Ferry Steps',
  dusk:.52,mist:.058,horizon:'38274c',sunrise:'e57d57',sky:'333359',deep:'09182c',shoal:'14616a',
  stone:['736968','9e8482','806e70','958178','837673'],wall:['27384a','413748','49303a','444452'],
  lacquer:'254b58',leaf:'ffe1a9',flame:[.09,1.7,-5.76]
 },
 quarry:{
  workshop:()=>import('./land-quarry.mjs'),peak:[.786,7.05,-6.578],
  dusk:.052,mist:.034,horizon:'2d5e64',sunrise:'e3a261',sky:'5a897f',deep:'13384a',shoal:'387e7c',
  stone:['a08261','968063','ae9375','ad8a64','9b8363'],wall:['675346','796048','614c42','977458'],
  lacquer:'17645f',leaf:'fbdd84',flame:[2.12,3.87,-5.56]
 },
 rimeway:{
  workshop:()=>import('./land-rimeway.mjs'),peak:[0,6.70,-6.291],
  dusk:.273,mist:.057,horizon:'28607b',sunrise:'b0d4e2',sky:'215073',deep:'0a274a',shoal:'248e9e',
  stone:['688895','82a2b3','75959d','65858d','91a6ab'],wall:['174257','265969','3b666e','294457'],
  lacquer:'184a70',leaf:'c2f7ef',flame:[-4.41,1.14,-.84]
 },
 stormlift:{
  workshop:()=>import('./land-stormlift.mjs'),peak:[4.839,7.28,-6.593],
  dusk:.633,mist:.072,horizon:'0e283c',sunrise:'405572',sky:'141e37',deep:'06122a',shoal:'164655',
  stone:['826452','887469','7a6762','7e584b','846353'],wall:['152944','212d3d','263f59','254356'],
  lacquer:'984423',leaf:'ffd59a',flame:[.25,4.67,-4.86]
 },
 firebird:{
  workshop:()=>import('./land-firebird.mjs'),peak:[1.58,7.55,-6.512],
  dusk:.571,mist:.046,horizon:'201629',sunrise:'39273b',sky:'110f24',deep:'0c1020',shoal:'342237',
  stone:['64505a','594451','53424e','65545e','493945'],wall:['292032','301f28','382533','242237'],
  lacquer:'701323',leaf:'f4b94e',flame:[0,2.61,-2.925]
 }
};
export function vista(board){return districts[board.id].peak}

// Cast a ray up from each walkable square, parallel to the camera. Ignore
// the clear space under an overhanging arm. A cut takes the whole landmark
// with its pulleys, icicles and running water out of both reflected views.
function blocks({min:a,max:b},board,v){
 const dx=sin(v.yaw),dz=cos(v.yaw),rise=Math.tan(v.pitch);
 const test=(x,y,z,r)=>{
  let front=.04,back=Infinity;
  if(Math.abs(dx)<.00001){
   if(x<a.x-r||x>b.x+r)return false;
  }else{
   const i=(a.x-x-r)/dx,j=(b.x-x+r)/dx;
   front=Math.max(front,Math.min(i,j));back=Math.min(back,Math.max(i,j));
  }
  if(Math.abs(dz)<.00001){
   if(z<a.z-r||z>b.z+r)return false;
  }else{
   const i=(a.z-z-r)/dz,j=(b.z-z+r)/dz;
   front=Math.max(front,Math.min(i,j));back=Math.min(back,Math.max(i,j));
  }
  return front<=back&&y+rise*front<b.y&&y+1.6+rise*back>a.y;
 };
 const near=v.span<6;
 return near&&test(...v.look,.44)||board.cells.some(p=>test(p.x,p.y+.08,p.z,near?.22:.14));
}

export async function buildLand(art,board){return makeLand(art,board,districts[board.id])}

export async function makeLand(art,board,k){
 const {landscape}=await k.workshop();
 const root=group(art.solids),base=new Forge(),r=rng(477+board.id.charCodeAt(2)*133+(board.dungeon?.floor??0)*31);
 root.name=(k.act??'The Uncounted Ward')+' · '+board.id;
 const updates=[],cutaways=[];
 function make(name,p,draw,parent=root){
  const m=new Forge();
  draw(m);
  const obj=m.bake(parent,art.paint,p);
  obj.name=name;
  return obj;
 }
 function landmark(name,p,draw){
  const o=make(name,p,draw);
  cutaways.push({o});
  return o;
 }
 // At rest, every moving prop is a function of the save, not its history.
 // Scrubbing a clip or undoing an action also restores the old position.
 function control(id,fn){
  updates.push((t,s,v,still,clip)=>{
   const e=clip?.event;
   let open=+(s.bells??[]).includes(id),broken=+(s.broken??[]).includes(id);
   const opening=e?.to===id&&(e.order==='use'||e.kind==='beacon'||e.kind==='charge'||e.kind==='use');
   if(opening)open=smooth(.12,.82,clip.progress);
   if(e?.to===id&&e.kind==='fracture'){
    open=0;broken=smooth(.08,.76,clip.progress);
   }
   fn(open,t,broken,s,opening);
  });
 }
 const ctx={art,board,root,r,base,k,make,landmark,control,updates,cutaways,vents:[]};
 (k.paving??paving)(ctx);
 landscape(ctx);
 const floor=base.bake(root,art.paint,zero);
 floor.name='Cuttings · '+board.id;
 fitPanels(root,art.paint);
 root.updateMatrixWorld(true);
 for(const item of cutaways)item.box=new Box3().setFromObject(item.o);
 (k.atmosphere??atmosphere)(ctx);
 // Sieges and field battles keep every building standing, from any side.
 const veil=board.dungeon?.siege||board.dungeon?.diorama?veils(board):null;
 if(veil)for(const {o,box} of cutaways)veil.drape(o,box);
 let stamp='';
 function update(time,state,view,reduce=false,clip=null){
  const t=reduce?2.47:time,u=art.u;
  u.climate.value=18;
  u.horizon.value.set(...rgb(k.horizon));u.deepTint.value.set(...rgb(k.deep));u.shoalTint.value.set(...rgb(k.shoal));
  u.flame.value.set(...k.flame);u.beacon.value=1.19+.073*sin(t*4.23)+.038*sin(t*7.93);
  const key=[view.yaw,view.pitch,view.span,...view.look].join();
  if(veil)veil.follow(state,view,reduce?null:clip);
  else if(stamp!==key){
   for(const item of cutaways)item.o.visible=!blocks(item.box,board,view);
   stamp=key;
  }
  for(const fn of updates)fn(t,state,view,reduce,reduce?null:clip);
 }
 return {root,floor,update,dusk:k.dusk,mist:k.mist};
}
