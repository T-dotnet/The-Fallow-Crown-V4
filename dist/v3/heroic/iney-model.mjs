import {Vector3} from '../../shrine/vendor/three.module.min.js';
import {TAU,sin,cos,clamp,GLOW,ENAMEL,METAL,gold,gilt} from '../../shrine/forge.mjs';
import {batch,joint,pair,hoop,indigo,iris,ice,rich,edge} from './iney-craft.mjs';
import {body} from './iney-body.mjs';
import {mantle} from './iney-mantle.mjs';
import {visage} from './iney-face.mjs';
import {antlers} from './iney-antlers.mjs';

function nimbus(m){
 // Through the centre and between the rays the real sky is visible.
 // Both sides of the nimbus have a lip, even on a reversed camera.
 const P=(u,r,z=0)=>[sin(u)*r,cos(u)*r,z];
 const bands=[[.786,.846,edge],[.846,.886,gilt],[.886,.908,rich],[.908,.99,indigo],
  [.99,1.016,gold],[1.016,1.053,rich],[1.053,1.077,gilt]];
 for(const [a,b,c] of bands)m.ring([0,0,0],a,b,c,c===indigo?ENAMEL:METAL,64,'xy');
 for(const r of [.796,1.069]){
  m.join(hoop(64,u=>P(u,r,-.024)),hoop(64,u=>P(u,r,.024)),gold,METAL);
 }
 for(let i=0;i<48;i++){
  const a=i*TAU/48;
  const tip=P(a,i%6===0?1.314:i%2?1.129:1.209,.011),mid=P(a,1.04,.057);
  for(const s of pair){
   m.tri(P(a+s*.052,1.04),mid,tip,s<0?gilt:gold,METAL);
   m.tri(P(a+s*.061,.85),P(a,.592,.018),P(a,.877,.052),s===1?rich:gold,METAL);
  }
  m.rod(P(a,.946,-.009),P(a,.944,.041),i%4?.021:.045,i%4?.018:.034,i%4?gilt:ice,i%4?METAL:GLOW,6);
 }
}

export function makeHart(parent,paint){
 const root=joint(parent,'the Winter Hart');
 const bodyRig=body(root,paint),neck=mantle(root,paint);
 const face=visage(neck.throat,paint);
 const crown=antlers(face.head,paint);
 const halo=batch(face.head,paint,'punched nimbus',nimbus,[0,.184,-.721]);
 const gem=batch(face.head,paint,'star of the thaw',m=>{
  for(let i=0;i<8;i++){
   const a=i*TAU/8;
   m.tri([-.024*cos(a),.024*sin(a),0],[.024*cos(a),-.024*sin(a),0],
    [sin(a)*.249,cos(a)*.337,-.031],i%2?iris:ice,GLOW);
  }
 },[0,.38,.639]);
 // All dimensions are local tile units. Only the internal rig moves,
 // so a caller can pose the same sculpture in a film or a procession.
 function pose(time,{
  step=0,sweep=0,bow=0,cry=0,rearUp=0,hit=0,fall=0,left=0,right=0,
  shiver=0,glow=0,turn=0,still=false
 }={}){
  still=still||fall>=1;
  const t=still?0:time,live=still?0:1-fall;
  const breath=.029*sin(t*1.863)*live;
  const kneel=clamp(bow,.0,1);
  const height=bodyRig.pose(t,{step,rearUp,kneel,fall,still,breath});
  const pitch=.047+.587*bow-.164*rearUp-.091*cry-.121*hit+.742*fall+.012*live*cos(t*1.598);
  const heading=.321*turn+.989*sweep+.099*live*sin(t*.791)-.317*fall;
  const roll=.061*step+.182*sweep-.079*shiver+.266*fall+.024*live*cos(t*1.266);
  neck.pose(t,{height,pitch,heading,breath,still,rearUp,kneel,fall});
  const nod=.067+.229*bow-.199*cry-.154*hit+.272*fall+.029*live*sin(2.006*t);
  face.pose(t,{still,pitch:nod,roll,yaw:.023+heading*.624,cry,hit,fall});
  crown.pose(t,{still,step,hit,sweep,bow:pitch+nod,cry,left,right,fall,shiver});
  gem.visible=glow>.03&&fall<.87;
  gem.scale.setScalar(Math.max(.001,glow));
  halo.rotation.z=glow*.19;
  halo.scale.setScalar(1-.19*fall);
  root.updateWorldMatrix(true,true);
 }
 const point=new Vector3();
 const world=(node,p)=>point.fromArray(p).applyMatrix4(node.matrixWorld).toArray();
 const seal=id=>crown.horns[id==='left'?0:1];
 function anchor(id){
  if(id==='boss')return world(face.head,[0,.124,.626]);
  if(id==='muzzle')return world(face.tongue,[0,.046,.09]);
  if(id==='chest')return world(neck.throat,[0,.189,1.416]);
  const a=seal(id);
  return world(a.horn,a.seal);
 }
 const tip=id=>world(seal(id).horn,seal(id).tip);
 const stars=id=>seal(id).stars.map(p=>world(seal(id).horn,p));
 let disposed=false;
 function dispose(){
  if(disposed)return;
  disposed=true;
  root.removeFromParent();
  root.traverse(n=>n.geometry?.dispose());
 }
 pose(0);
 return {root,pose,anchor,tip,stars,dispose};
}
