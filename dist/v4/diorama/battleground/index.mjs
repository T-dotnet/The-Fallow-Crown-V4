import {isV5} from '../../../v5/film/edition.mjs';
import {originalBattleMaps} from '../../../v5/graphics.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {loadScans} from '../realm/scans.mjs';
import {materials} from './regions.mjs';
import {dressSurface,wakes} from './surface.mjs';
import {ornaments,raisedScenery} from './layout.mjs';

async function textures(layers){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
 try{return await loadScans(layers,undefined,controller.signal)}
 catch(error){
  // Missing optional artwork must never strand the player on the loading screen.
  controller.abort();
  console.warn('Battleground using painted surfaces',error);
 }finally{clearTimeout(timer)}
}

export async function battleground(art,board,land,{profile=art.diorama,theme,floor}={}){
 if(!isV5()||!profile)return;
 const plan=materials(profile,theme);
 const pending=textures(plan.layers);
 const site={...land,raised:raisedScenery(floor,profile)};
 const {fixed,floating,sites}=ornaments(profile,board,site,plan.palette,!mobileDisplay());
 const meshes=[];
 function bake(batch,name){
  if(!batch.tags.length)return;
  const mesh=batch.bake(art.solids,art.paint);
  mesh.name='Diorama · '+name;
  meshes.push(mesh);return mesh;
 }
 bake(fixed,'Waterfront');
 const afloat=bake(floating,'Flotilla');
 if(afloat)wakes(art.water.material,sites,profile.id);
 const scans=await pending;
 if(scans)dressSurface(art.paint,scans,plan);
 function tick(){
  if(afloat)afloat.position.y=art.u.sea.value;
  for(const mesh of meshes)mesh.visible=!originalBattleMaps.value;
 }
 tick();
 return {tick,dispose(){
  for(const mesh of meshes){mesh.removeFromParent();mesh.geometry.dispose()}
  if(scans){
   scans.dispose();
   delete art.paint.uniforms.scanColour;delete art.paint.uniforms.scanRelief;
  }
 }};
}
