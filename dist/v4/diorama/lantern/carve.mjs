// The elemental patrols, brought up to the company's finish. The game cuts
// them from flat facets. Here every plate, hide and horn is turned round,
// crystals and blades keep their edges, and the same relief that covers the
// heroes covers them. Pigments and joints are untouched.
import {Mesh,BufferGeometry,BufferAttribute,DynamicDrawUsage} from '../../../shrine/vendor/three.module.min.js';
import {refineGeometry} from '../../scene/refine.mjs';
import {finishFigure,combHair} from '../../scene/surfaces.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {finishPatrol} from '../../../v5/foes/lantern.mjs';

const knights=new Set(['mason','duelist','kite']);
const sets=['position','normal','pigment','surface','uv'];
function slice(geometry,from,count){
 const g=new BufferGeometry();
 for(const name of sets){
  const a=geometry.attributes[name];
  g.setAttribute(name,new BufferAttribute(a.array.slice(from*a.itemSize,(from+count)*a.itemSize),a.itemSize));
 }
 return g;
}
// A figure that was modelled finely at the source only needs its finish.
const coarse=(list,limit)=>list.reduce((n,o)=>n+o.geometry.attributes.position.count/3,0)<limit;
function round(mesh,options){
 const old=mesh.geometry,{position}=old.attributes;
 if(position.usage!==DynamicDrawUsage){mesh.geometry=refineGeometry(old,options);old.dispose();return}
 // The eyelids are the last strips of a visor, and blink by moving their
 // own corners. They stay as they are; the helmet around them is replaced.
 const lids=1080,cut=position.count-lids;
 const shell=new Mesh(refineGeometry(slice(old,0,cut),options),mesh.material);
 shell.name=mesh.name;shell.userData.visorShell=true;mesh.add(shell);old.setDrawRange(cut,lids);
}
export function carve(actor){
 const {type,root}=actor,small=mobileDisplay(),knight=knights.has(type);
 finishPatrol(actor,small);
 const list=[];root.traverse(o=>{if(o.isMesh&&o.geometry.attributes.pigment&&o.geometry.attributes.surface&&!o.geometry.index)list.push(o)});
 if(!actor.wolf)combHair(root);
 const engine=type==='coil'||type==='sentinel';
 if(knight||coarse(list,13e3))for(const mesh of list)round(mesh,{level:small?1:2,crease:engine?38:62,gem:knight?44:engine?24:32});
 if(knight){
  // Helmets were as wide as the shoulders. These are grown fighters.
  const base=root.getObjectByName('Balance'),head=root.getObjectByName('Visor');
  base.scale.set(.96,1.1,.96);head.scale.set(.79/.96,.79/1.1,.79/.96);
 }
 finishFigure(actor,type==='wolf'||type==='crane'?'cold':'warm');
 return actor;
}

// The heroic lords stand four metres tall. Their hides and gilding are cut
// from big flat facets, which close views turned to folded paper.
export function enthrone(lord,{grain=2.6,cold=false,crease=58,gem=26}={}){
 const small=mobileDisplay(),list=[];
 lord.root.traverse(o=>{if(o.isMesh&&o.geometry.attributes.pigment&&o.geometry.attributes.surface&&!o.geometry.index)list.push(o)});
 // Moving hides write their own corners and keep their mesh.
 if(!small&&coarse(list,6e4))for(const mesh of list)if(mesh.geometry.attributes.position.usage!==DynamicDrawUsage)round(mesh,{level:2,crease,gem});
 finishFigure(lord,cold?'cold':'warm',grain);
 return lord;
}
