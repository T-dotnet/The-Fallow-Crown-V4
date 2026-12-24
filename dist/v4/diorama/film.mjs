// Version 4a cut scenes: the company diorama's figures, standing on the
// painted tabletop of their own battle, seen through the diorama lens. The
// films share their sets and players with the other editions, so every call
// here does nothing unless the V4 painter is dressing the stage.
import {profileFor,outline,silhouette} from '../scene/profile.mjs';
import {sculptLimbs} from '../scene/sculpt.mjs';
import {refineGeometry} from '../scene/refine.mjs';
import {combHair,finishFigure} from '../scene/surfaces.mjs';
import {paintFigure} from '../scene/figures.mjs';
import {photograph} from './matter.mjs';
import {tint} from '../company/skins.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {clamp,mix,smooth,add,mul,sin,cos} from '../../shrine/forge.mjs';

// Ambient shade between the carvings, a soft highlight and the vignette of
// the company diorama. The painter builds its finishing pass on the first
// frame, so catch it on the way past. A film moves every frame: phones keep
// the painter's own finish rather than pay for the occlusion.
export function photographed(art){
 if(!art.illumination||!art.gl||mobileDisplay())return;
 const {gl}=art,render=gl.render.bind(gl);
 gl.render=(scene,camera)=>{
  if(scene!==art.stage){
   const quad=scene.children.find(o=>o.material?.fragmentShader?.includes('developLens'));
   if(quad){photograph(quad.material);gl.render=render}
  }
  render(scene,camera);
 };
}

// Call before the set is built. The landscapes leave off their far skies
// and weather once they know they are standing on a tray.
export async function tabletop(art,board,encounter){
 if(!art.illumination)return;
 const profile=await profileFor(board,{encounter});
 const before=new Set(art.hidden.children);
 art.illumination.stageBoard(art,profile);
 for(const piece of art.hidden.children)if(!before.has(piece))piece.userData.tray=true;
 photographed(art);
 return profile;
}

// Mara's limbs from the model study. Fit them before any costume goes on.
export function sculpted(art,mara){
 if(art.illumination&&mara?.legs&&mara.arms)sculptLimbs(mara);
}

const refined=new WeakSet();
// Rounder forms, combed hair, finer cloth and metal, and the figure wash.
// Give it the figures themselves: the sets and their animated props stay as
// they are. Call once the cast is dressed, before the first frame.
export function miniatures(art,roots,{dyed=[]}={}){
 if(!art.illumination)return;
 const level=mobileDisplay()?1:2;
 for(const root of roots){
  if(!root)continue;
  const meshes=[];
  root.traverse(node=>{
   const data=node.isMesh&&node.geometry.attributes;
   // A partly drawn mesh is mid-animation, like a bow without its string.
   if(data&&data.pigment&&data.surface&&node.geometry.drawRange.count===Infinity)meshes.push(node);
  });
  for(const mesh of meshes){
   if(refined.has(mesh.geometry))continue;
   // Hair is recovered from the order of its quads, so comb it first.
   combHair({traverse:fn=>fn(mesh)});
   const old=mesh.geometry;
   mesh.geometry=refineGeometry(old,{level,crease:54});
   refined.add(mesh.geometry);old.dispose();
   paintFigure({traverse:fn=>fn(mesh)});
   finishFigure({root:{traverse:fn=>fn(mesh)}});
  }
 }
 // The colours chosen for the company follow them into their films.
 for(const actor of dyed)if(actor?.root)tint(actor);
}

// The opening shot of a film shows the whole model on its table, then
// settles into the director's framing.
export function reveal(art,view,aspect,progress){
 const profile=art.diorama;
 const k=smooth(.08,.94,clamp(progress));
 if(!profile||k>=1)return view;
 const pitch=Math.max(.56,view.pitch),yaw=view.yaw+.2;
 const c=cos(yaw),s=sin(yaw),cv=cos(pitch),sv=sin(pitch);
 const right=[c,0,-s],up=[-s*sv,cv,-c*sv];
 const along=(p,axis)=>p[0]*axis[0]+p[1]*axis[1]+p[2]*axis[2];
 let west=Infinity,east=-Infinity,low=Infinity,high=silhouette(profile,c,s,cv,sv);
 for(const p of [...outline(.34,-.64,profile),...outline(.1,.32,profile)]){
  const x=along(p,right),y=along(p,up);
  west=Math.min(west,x);east=Math.max(east,x);low=Math.min(low,y);high=Math.max(high,y);
 }
 const span=Math.max(east-west,(high-low)*aspect)*1.04;
 const [x,z]=profile.centre,middle=[x,0,z];
 const look=add(add(middle,mul(right,(west+east)/2-along(middle,right))),mul(up,(low+high)/2-along(middle,up)));
 const wide=Math.exp(mix(Math.log(span),Math.log(view.span),k));
 return {...view,
  look:look.map((v,i)=>mix(v,view.look[i],k)),
  yaw:mix(yaw,view.yaw,k),pitch:mix(pitch,view.pitch,k),
  span:wide,width:Math.max(wide,view.width??0)};
}
