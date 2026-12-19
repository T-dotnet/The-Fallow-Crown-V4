import {Box3} from '../../shrine/vendor/three.module.min.js';
import {Forge,group,zero,smooth} from '../../shrine/forge.mjs';
import {masks} from '../valleys/workshop.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {fitPanels} from '../../varda/land-finish.mjs';

// The game can play, reduce, scrub, restore or skip any one of these
// gestures. Derive the pose from the ledger and the active clip alone.
export function raised(s,id,clip){
 const e=clip?.event;
 if(e?.to===id&&(e.order==='beacon'||e.order==='seal'||e.kind==='interact'))
  return smooth(.12,.79,clip.progress);
 return +(s.bells??s.done??[]).includes(id);
}
export function testimony(s,clip){
 const e=clip?.event;
 return e?.order==='witness'&&e.signal?.readings?
  e.signal.readings-1+smooth(.12,.79,clip.progress):s.readings??0;
}

// Two wards can share the same workshop name. On a reverse orbit,
// take the lantern down with the roof that actually supports it.
function anchor(land,name,p){
 let nearest,dist=Infinity;
 for(const o of land.root.children){
  if(o.name!==name)continue;
  const d=Math.hypot(o.position.x-p[0],o.position.z-p[2]);
  if(d<dist){dist=d;nearest=o}
 }
 return nearest;
}

export function atelier(art,board,land){
 const coarse=mobileDisplay()||(art.gl?.domElement?.clientWidth||globalThis.innerWidth||Infinity)<=540;
 const root=group(art.solids),sites=[],moves=[];
 root.name='Varda · '+board.id+' · V3';
 function site(name,p=zero,pad=.05,support=null){
  const g=group(root,p);
  g.name=name;
  sites.push({g,pad,support:support&&anchor(land,support,p)});
  return g;
 }
 function make(parent,name,p,build){
  const m=new Forge();
  build(m);
  const piece=m.bake(parent,art.paint,p);
  piece.name=name;
  return piece;
 }
 function finish(){
  fitPanels(root,art.paint);
  for(const item of sites){
   const b=item.box=new Box3().setFromObject(item.g);
   // Reserve moving parts' full sweep up front. A wing beat or swaying
   // chain should never make a whole roof blink on a stationary camera.
   const pad=item.pad;
   if(typeof pad==='number')b.expandByScalar(pad);
   else for(const [i,key] of ['x','y','z'].entries()){
    b.min[key]-=pad[i];b.max[key]+=pad[i];
   }
  }
  let bearing;
  function tick(time,s,v,reduce,clip){
   const key=[v.yaw,v.pitch,v.span,...v.look].join();
   if(key!==bearing){
    for(const {g,box,support} of sites)g.visible=support?.visible!==false&&!masks(box,board,v);
    bearing=key;
   }
   for(const move of moves)move(reduce?2.47:time,s,reduce?null:clip,art.u.sea.value);
  }
  return {root,sites,tick};
 }
 return {land,root,board,coarse,make,site,move:fn=>moves.push(fn),finish};
}
