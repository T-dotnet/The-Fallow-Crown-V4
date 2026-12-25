// Version 4b's figures: Version 5's geometry under Version 4a's paint. A
// figure is rounded once, after its costume is complete. Pigments, UVs and
// surface tags are carried over as they are, so the painter sees no change.
import {Mesh,BufferGeometry,BufferAttribute,DynamicDrawUsage} from '../../shrine/vendor/three.module.min.js';
import {refineGeometry,refineFigure} from '../../v4/scene/refine.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';

const waiting=new WeakMap(),finished=new WeakSet();
const sculpted=o=>o.isMesh&&o.geometry.attributes.pigment&&o.geometry.attributes.surface;

// Soldiers and companions wait here until they are dressed.
export const expect=(actor,id)=>{if(actor?.root)waiting.set(actor.root,{actor,id});return actor};
export const actorOf=root=>waiting.get(root)?.actor;
// The film workshop refines its own cast.
export const settled=root=>finished.add(root);
export const isFinished=root=>finished.has(root);

export function detail(units,cast){
 const small=mobileDisplay();
 for(const {id,side} of cast.units){
  const unit=units[id];
  if(!unit||finished.has(unit.root))continue;
  settled(unit.root);
  if(side==='hero'){
   // Phones keep every figure at its built count. Level one only smooths.
   if(small)refineFigure(unit,{head:1,hair:1,cloth:1,body:1,limbs:1,legs:1,hands:1,arms:1});
   else if(id==='mara')refineFigure(unit,{head:2,cloth:3,limbs:2,legs:1});
   else refineFigure(unit,{head:2,hair:2,cloth:2,body:2,limbs:2,hands:1,arms:1});
  }else if(!small)unit.root.traverse(o=>{
   if(!sculpted(o))return;
   const old=o.geometry;o.geometry=refineGeometry(old,{level:2,crease:44});old.dispose();
  });
 }
}
// Fitting rooms, galleries and portraits have no battle roster. They are
// finished the first time they are posed. Townspeople keep V4a's sculpture.
export function finish(actor){
 const held=waiting.get(actor?.root);
 if(!held||finished.has(actor.root)||actor.civilian||actor.fen)return;
 detail({[held.id]:actor},{units:[{id:held.id,side:'hero'}]});
}

// ---- the elemental patrols and the heroic lords
const knights=new Set(['mason','duelist','kite']);
const layers=['position','normal','pigment','surface','uv'];
function slice(geometry,from,count){
 const g=new BufferGeometry();
 for(const name of layers){
  const a=geometry.attributes[name];
  g.setAttribute(name,new BufferAttribute(a.array.slice(from*a.itemSize,(from+count)*a.itemSize),a.itemSize));
 }
 return g;
}
// A figure that was modelled finely at the source stays as it is.
const coarse=(list,limit)=>list.reduce((n,o)=>n+o.geometry.attributes.position.count/3,0)<limit;
const meshes=root=>{const list=[];root.traverse(o=>{if(sculpted(o)&&!o.geometry.index)list.push(o)});return list};
const moving=mesh=>mesh.geometry.attributes.position.usage===DynamicDrawUsage;
function smooth(mesh,options){
 const old=mesh.geometry;
 if(!moving(mesh)){mesh.geometry=refineGeometry(old,options);old.dispose();return}
 // The eyelids are the last strips of a visor, and blink by moving their
 // own corners. They stay as they are; the helmet around them is replaced.
 const lids=1080,cut=old.attributes.position.count-lids;
 const shell=new Mesh(refineGeometry(slice(old,0,cut),options),mesh.material);
 shell.name=mesh.name;mesh.add(shell);old.setDrawRange(cut,lids);
}
export function carve({type,root}){
 if(finished.has(root))return;
 settled(root);
 const list=meshes(root),knight=knights.has(type),engine=type==='coil'||type==='sentinel';
 if(knight||coarse(list,13e3))for(const mesh of list)
  smooth(mesh,{level:mobileDisplay()?1:2,crease:engine?38:62,gem:knight?44:engine?24:32});
}
// Knights' helmets were as wide as their shoulders.
export function proportion({type,root}){
 if(!knights.has(type))return;
 root.getObjectByName('Balance').scale.set(.96,1.1,.96);
 root.getObjectByName('Visor').scale.set(.79/.96,.79/1.1,.79/.96);
}
export function enthrone({root}){
 if(mobileDisplay()||finished.has(root))return;
 settled(root);
 const list=meshes(root);
 if(coarse(list,6e4))for(const mesh of list)if(!moving(mesh))smooth(mesh,{level:2,crease:58,gem:26});
}
