// /v4/diorama/film.mjs. V4a's cut scenes add carved relief, combed hair and a
// photographic lens to their cast. Here the players take Version 5's build
// and keep the flat gouache, ink edge and lens of the battles.
import {profileFor} from '../../v4/scene/profile.mjs';
import {refineGeometry} from '../../v4/scene/refine.mjs';
import {paintFigure} from '../../v4/scene/figures.mjs';
import {tint} from '../../v4/company/skins.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {actorOf,settled} from './finish.mjs';
import {fit} from './stance.mjs';
export {sculpted,reveal} from '../../v4/diorama/film.mjs';

export function photographed(){}

// Call before the set is built, as in V4a.
export async function tabletop(art,board,encounter){
 if(!art.illumination)return;
 const profile=await profileFor(board,{encounter});
 const before=new Set(art.hidden.children);
 art.illumination.stageBoard(art,profile);
 for(const piece of art.hidden.children)if(!before.has(piece))piece.userData.tray=true;
 return profile;
}

const rounded=new WeakSet();
export function miniatures(art,roots,{dyed=[]}={}){
 if(!art.illumination)return;
 const level=mobileDisplay()?1:2;
 for(const root of roots){
  if(!root)continue;
  const actor=actorOf(root);
  if(actor&&!actor.civilian&&!actor.moveShoulders)fit(actor);
  settled(root);
  const meshes=[];
  root.traverse(node=>{
   const data=node.isMesh&&node.geometry.attributes;
   // A partly drawn mesh is mid-animation, like a bow without its string.
   if(data&&data.pigment&&data.surface&&node.geometry.drawRange.count===Infinity)meshes.push(node);
  });
  for(const mesh of meshes){
   if(rounded.has(mesh.geometry))continue;
   const old=mesh.geometry;
   mesh.geometry=refineGeometry(old,{level,crease:54});
   rounded.add(mesh.geometry);old.dispose();
  }
  paintFigure(root);
 }
 for(const actor of dyed)if(actor?.root)tint(actor);
}
