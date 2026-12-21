import {group,PI,TAU,shift,lerp,sin,cos,mix,smooth,clamp} from '../shrine/forge.mjs';
import {makePhoenix} from './phoenix.mjs';
import {makeNest} from './nests.mjs';
import {unit,nests,birdParts} from './roster.mjs';
import {makeFire} from './phoenix-fire.mjs';
import {windowAt} from './phoenix-fire-brush.mjs';
import {ashFall} from './phoenix-fire-ash.mjs';

const size=1.419;
const impact=(e,id)=>e?.hits?.find(h=>h.id===id);
const after=(s,e,id)=>unit(e?.frame?.units?e.frame:s,id);
const broken=(s,e,t,id)=>{
 const u=unit(s,id),h=impact(e,id);
 return u?.hp===0||s.broken?.includes(id)||t>=.516&&(h?.dead||h?.hp===0||after(s,e,id)?.hp===0);
};

// Measured to the forward claws on the final, extended pose. The aim line
// passes between the feet, so the claws clear the far edge of the tile.
function travel(home,target,kind,t,time,airborne,reduce){
 const live=reduce?0:1;
 const h=shift(home,1.154*live*sin(.719*time),3.433+.192*live*sin(2.66*time),.518+.516*live*cos(time*.735));
 const glide=live*(.461+.437*cos(time*1.773));
 const yaw0=.201*live*cos(time*.719);
 const roll0=-.186*live*sin(time*.719);
 const pitch0=-.066+.043*live*cos(time*1.192);
 const air={point:h,yaw:yaw0,roll:roll0,pitch:pitch0,flight:1,beat:glide,dive:0,flex:0};
 const rest={point:home,yaw:0,roll:0,pitch:0,flight:0,beat:0,dive:0,flex:0};
 if(kind==='launch'){
  if(t>=1)return air;
  const u=smooth(.122,.796,t),flight=smooth(.125,.528,t);
  const point=shift(lerp(home,h,u),-.681*live*sin(PI*u),1.114*live*sin(PI*u),.48*live*sin(PI*u));
  const flex=live*(.464*windowAt(.022,.183,.212,.42,t)-.582*windowAt(.39,.522,.532,.689,t)
   +.39*windowAt(.532,.726,.762,.978,t));
  return {point,flight,flex,dive:0,beat:glide*smooth(.741,1,t),yaw:yaw0*u,
   roll:roll0*u+.256*live*sin(PI*u),pitch:pitch0*u-.183*live*sin(PI*u)};
 }
 if(kind!=='dive')return airborne?air:rest;
 if(t>=1)return rest;
 const dx=target[0]-home[0],dz=target[2]-home[2],side=dx<0?-1:1;
 const yaw=Math.atan2(dx,dz);
 const strike=shift(target,-2.472*sin(yaw),.538,-2.472*cos(yaw));
 const down=smooth(.059,.6,t),rush=down**1.417;
 const back=smooth(.604,.993,t),arc=sin(PI*back);
 const flight=1-smooth(.807,.994,t);
 const dive=smooth(.146,.594,t)*(1-smooth(.612,.825,t));
 const point=lerp(lerp(h,strike,rush),home,back);
 point[0]+=side*(1.349*sin(PI*down)-2.036*arc)*live;
 point[1]+=(1.467*sin(PI*down)+3.713*arc)*live;
 point[2]+=(.697*arc+.914*sin(TAU*back))*live;
 return {point,flight,dive,
  beat:glide*(1-smooth(0,.178,t))+.292*live*windowAt(.727,.812,.863,.962,t),
  roll:roll0*(1-down)+side*live*(.42*sin(PI*down)-.566*arc),
  yaw:mix(yaw0,yaw,down)*(1-back)-side*live*.867*sin(TAU*back)*arc,
  pitch:mix(pitch0,.306,down)*(1-back)+live*(.248*sin(PI*down)-.372*arc),
  flex:live*(.311*windowAt(.451,.568,.602,.699,t)-.327*windowAt(.619,.708,.732,.823,t))};
}

function nestRig(art,board,id,i){
 const nest=makeNest(art,i),cell=board.spawns[id],p=board.point(cell);
 nest.root.position.set(...p);
 const facing=board.aim(cell,board.home);
 // The enamel fronts stay turned to the aisle. Only the hatchling looks
 // at the target. Its feet come back to the same lip after every peck.
 nest.root.rotation.y=facing*.317;
 return (s,e,t,time,reduce)=>{
  const u=unit(s,id),v=after(s,e,id);
  const owns=e?.actor===id||e?.to===cell;
  const consume=e?.kind==='rebirth'&&e.from===cell;
  const hatch=owns&&e.kind==='hatch'?smooth(.117,.91,t):u.egg===false?1:0;
  const gone=u.egg===false?u.hp<=0:u.cracked;
  const breaking=owns&&e.kind==='shatter';
  const split=consume?smooth(.012,.37,t):breaking?smooth(.123,.861,t):u.cracked?1:0;
  const h=impact(e,id);
  const hurt=h?.damage>0?windowAt(.422,.517,.581,.838,t):0;
  const killed=hatch===1&&(h?.dead||h?.hp===0||v?.hp===0);
  const death=gone?1:killed?smooth(.518,.986,t):0;
  const attack=e?.actor===id&&e.kind==='peck';
  const peck=attack?windowAt(.115,.481,.542,.85,t):0;
  const aim=attack&&board.point(e.to)?board.aim(cell,e.to):facing;
  const heat=clamp(1-((u.hatch??3)-1)*.316);
  const hop=reduce?0:peck;
  nest.pose(time,{heat:reduce?0:heat,hatch,broken:split,hit:reduce?0:hurt,flight:hop,fall:death});
  nest.chick.rotation.set(.286*hop,mix(facing,aim,peck)-nest.root.rotation.y,0,'YXZ');
  nest.chick.position.set(.171*hop*sin(nest.chick.rotation.y),.365*hop,.171*hop*cos(nest.chick.rotation.y));
  nest.chick.scale.setScalar(1-.996*smooth(.586,1,death));
  if(death===1)nest.chick.visible=false;
 };
}

export function makeBird(art,board){
 const solids=group(art.solids),hidden=group(art.hidden);
 solids.name='Lantern Gate · the phoenix and her brood';
 hidden.name='Lantern Gate · cinder wind';
 const local={solids,hidden,paint:art.paint},home=board.point(board.spawns.boss);
 const bird=makePhoenix(local),root=bird.root;
 const cast=nests.map((id,i)=>nestRig(local,board,id,i));
 const fire=makeFire(local,bird,board);
 const ash=ashFall(root,local,home);
 root.position.set(...home);
 root.scale.setScalar(size);
 bird.pose(0,{spread:.942});
 let disposed=false;
 const keel=root.getObjectByName('Keel'),turn=keel.quaternion.clone();
 const wrists=['Left','Right'].map(name=>root.getObjectByName(name+' Humerus').parent);

 function update(s,e,t=0,time=0,reduce=false,view){
  if(disposed)return;
  const kind=e?.kind,boss=unit(s,'boss'),hit=e?.hits?.find(h=>birdParts.includes(h.id)&&h.damage>0);
  const clock=reduce?0:time;
  const target=board.point(e?.to)||home;
  const motion=travel(home,target,kind,t,clock,s.airborne,reduce);
  const ending=kind==='win',rebirth=kind==='rebirth';
  const gone=boss.hp<=0&&s.result&&!ending&&!rebirth;
  const hurt=hit?windowAt(.423,.516,.555,.819,t):0;
  const gust=kind==='gust',sign=e?.actor==='left'?-1:1;
  const swing=gust&&!reduce?windowAt(.073,.207,.214,.325,t)-windowAt(.24,.384,.457,.765,t):0;
  const cry=gust?windowAt(.034,.221,.454,.872,t):kind==='launch'?windowAt(.01,.231,.364,.694,t):
   kind==='dive'?windowAt(.411,.578,.701,.914,t):rebirth?windowAt(.263,.485,.707,.957,t):0;
  const dead=boss.hp<=0?1:0;
  const coreHit=impact(e,'boss'),mortal=coreHit?.dead||coreHit?.hp===0;
  const sink=ending?mix(.573,1,smooth(.069,.755,t)):rebirth?.573*(1-smooth(.173,.629,t)):
   .573*(dead||Number(Boolean(mortal))*smooth(.518,.964,t));
  const fall=sink+(kind==='launch'&&!reduce?.116*windowAt(0,.089,.137,.293,t):0);
  const phase=rebirth&&t>.389?e.frame?.phase??s.phase:s.phase;
  const rest=.942+.054*sin(clock*1.15);
  const spread=clamp(rest+.126*cry-.061*hurt);
  root.position.set(...motion.point);
  root.rotation.set(motion.pitch,motion.yaw,motion.roll,'YXZ');
  root.scale.setScalar(size);
  keel.rotation.set(0,0,0);
  bird.pose(clock,{flight:motion.flight,beat:motion.beat,dive:motion.dive,spread,phase,
   hit:reduce?0:hurt,fall,cry:reduce?0:cry,brokenLeft:broken(s,e,t,'left'),brokenRight:broken(s,e,t,'right')});
  // Keep the planted feet fixed. Roll the keel around its own centre and
  // carry the shoulders with it, including on a reverse seek to rest.
  turn.copy(keel.quaternion).invert();
  keel.rotation.set(keel.rotation.x+.098*swing,.11*sign*swing,.108*sign*swing);
  turn.premultiply(keel.quaternion);
  for(let i=0;i<2;i++){
   const k=i?1:-1;
   wrists[i].position.sub(keel.position).applyQuaternion(turn).add(keel.position);
   // The pressing wing leads, and its mate feathers into the opposite bank.
   wrists[i].rotation.z+=k*(motion.flex+swing*(sign===k||e?.actor==='boss'?.408:-.081));
  }
  ash(ending?smooth(.231,.946,t):0);
  root.visible=!gone&&(!ending||t<.946);
  for(const move of cast)move(s,e,t,clock,reduce);
  fire.update(s,e,t,clock,reduce,view);
 }
 function dispose(){
  if(disposed)return;
  disposed=true;ash.dispose();
  const meshes=new Set(),materials=new Set();
  // Select one of each shared primary fan before collecting resources.
  bird.pose(0,{brokenRight:true});
  for(const parts of [solids,hidden]){
   parts.traverse(node=>{
    if(node.geometry)meshes.add(node.geometry);
    if(node.material&&node.material!==art.paint)materials.add(node.material);
   });
   parts.removeFromParent();
  }
  for(const g of meshes)g.dispose();
  for(const m of materials)m.dispose();
 }
 // Keep the label and the touch target on the same animated bone.
 const joints={boss:root.getObjectByName('Head'),left:root.getObjectByName('Left Wrist'),right:root.getObjectByName('Right Wrist')};
 const tip=root.position.clone();
 function anchor(key){
  return joints[key]?.getWorldPosition(tip).toArray();
 }
 return {root:solids,update,dispose,anchor};
}
