import {CanvasTexture,ShaderMaterial,DoubleSide} from './vendor/three.module.min.js';

// Draw in the sculpt's own coordinates. Newly opened scenes have no backing
// size yet, so the first frame after resize gets a second, finer drawing.
// The mobile painter tops out at .57 and keeps the original footprint.
export function portraitInk(paint,name,draw,{grid=256,height=grid,size=512,large=1024}={}){
 if(!paint?.isShaderMaterial||!globalThis.document?.createElement)return paint;
 function sheet(pixels){
  const card=document.createElement('canvas'),scale=pixels/grid;
  card.width=pixels;
  card.height=Math.round(height*scale);
  const g=card.getContext('2d');
  if(!g)return;
  g.setTransform(scale,0,0,-scale,pixels/2,card.height);
  draw(g);
  const map=new CanvasTexture(card);
  map.name=name+' · portrait';
  map.anisotropy=pixels>size?8:4;
  return map;
 }
 const tier=paint.uniforms.detailTier;
 const first=tier?.value>.58?large:size;
 const slot={value:sheet(first)};
 if(!slot.value)return paint;
 const material=new ShaderMaterial({vertexShader:paint.vertexShader,fragmentShader:paint.fragmentShader,
  uniforms:{...paint.uniforms,enemyMap:slot},side:DoubleSide});
 const before=material.onBeforeRender;
 if(tier&&first<large){
  material.onBeforeRender=()=>{
   if(tier.value<=.58)return;
   material.onBeforeRender=before;
   const full=sheet(large);
   if(!full)return;
   slot.value.dispose();
   slot.value=full;
  };
 }
 // The HD portrait has its own lifetime. A late resize must not repaint
 // this fallback once the character has its full-resolution face.
 material.userData.retireInk=()=>{
  material.onBeforeRender=before;
  slot.value?.dispose();
  slot.value=null;
 };
 material.addEventListener('dispose',material.userData.retireInk);
 return material;
}
