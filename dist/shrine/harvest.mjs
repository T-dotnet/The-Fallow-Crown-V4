// The same seal on any survey. Read the exact victims of this order,
// even if the attack just broke the last seal protecting a boss's heart.
import {harvest} from '../varda/effects-harvest.mjs';
import {paintBox} from '../v2/effects-paint.mjs';

export function makeHarvest(art,board,units,giant){
 const mill=harvest(art,board,units);
 let brush;
 function stage(s,e){
  const foot=id=>board.foot?.(s,id)??board.point(id);
  const hits=(Array.isArray(e.damage)?e.damage:e.hits).map(h=>({
   id:h.id,at:h.at,damage:h.amount??h.damage,foot:foot(h.at),
   anchor:h.anchor??giant?.anchor?.(h.id)
  }));
  return {from:e.from,originPoint:foot(e.from),hits};
 }
 function camera(s,e,t,ratio,wide){
  if(t<=0||t>=1)return wide;
  return mill.camera(s,stage(s,e),t,ratio,wide);
 }
 function update(s,e,t,time,reduce,view){
  const active=!reduce&&(e?.order??e?.kind)==='harvest'&&t>0&&t<1;
  if(!active&&!mill.root.visible)return;
  mill.root.visible=active;
  if(!active){
   brush.ink.clear();brush.light.clear();brush.finish();
   return;
  }
  brush??=paintBox(art);
  brush.begin(view);
  mill.update(brush,s,stage(s,e),t,time,view);
  brush.finish();
 }
 return {camera,update,root:mill.root};
}
