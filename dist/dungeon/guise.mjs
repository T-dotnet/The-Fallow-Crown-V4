// The marks an individual wears: a key for the keybearer, and a turning
// sign over the head of anything Ironbound, Frenzied or worse.
import {TAU,sin,arc,zero,METAL,GLOW,gilt,group,Forge} from '../shrine/forge.mjs';
import {star} from '../shrine/road-craft.mjs';

const hues={ironbound:'b9c2cf',frenzied:'ff4a2e',warded:'78d8ff',thirsting:'e8487c',volatile:'ff9a2b'};
const sizes={ironbound:1.12,frenzied:.96,volatile:1.05};
export function disguise(art,a,foe){
 const pose=a.pose.bind(a),k=sizes[foe.affix]||1;
 a.root.scale.setScalar(k);
 if(!foe.keeper&&!foe.affix)return a;
 const mast=group(a.root),m=new Forge(),[joint,y]=a.mount;
 if(foe.keeper){
  m.ring([0,.22,0],.09,.145,gilt,METAL,18,'xy');m.box([0,-.02,0],[.05,.3,.04],gilt,METAL);
  for(const h of [-.14,-.05])m.box([.07,h,0],[.1,.05,.035],gilt,METAL);
  star(m,[0,.22,.01],.06,'fff0a4',6,'xy',GLOW);
 }
 if(foe.affix){
  const c=hues[foe.affix];
  for(let i=0;i<3;i++)star(m,arc(zero,i*TAU/3,.27,foe.keeper?-.2:0),.05,c,4,'xy',GLOW);
 }
 m.bake(mast,art.paint).name='Sign';
 a.root.updateMatrixWorld(true);
 const top=joint.localToWorld(joint.position.clone().set(0,y,0)).y/k+.62;
 a.pose=o=>{
  pose(o);
  const alive=1-(o.fall||0);
  mast.visible=alive>.05;
  mast.scale.setScalar(Math.max(.001,alive)*(foe.keeper?1.25:1));
  mast.position.y=top+.05*sin((o.t||0)*1.8);
  mast.rotation.y=(o.t||0)*.9;
 };
 return a;
}
