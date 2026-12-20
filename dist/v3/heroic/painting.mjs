import {scenePainting} from '../../lantern/cutscene.mjs';
import {lord} from './legend.mjs';

// Keep the narrated version legible on a lost context or a phone that
// cannot start 3D. A direct seek must show the right point in the story,
// even if the viewer never saw the reveal. Only request the current plate.
function plate(plan,shot){
 const {id,ending,shots}=plan;
 if(id==='daybreak'){
  if(ending){
   if(shot.frame==='aftermath'||shot.frame==='fall')return 'fall';
   if(shot.index>=shots.findIndex(s=>s.frame==='two'))return 'two';
   return 'mercy';
  }
  if(shot.index>=shots.findIndex(s=>s.frame==='transform'))return id;
  return shot.index>=shots.findIndex(s=>s.frame==='grain')?'grain':'';
 }
 if(ending){
  if(shot.index>=shots.findIndex(s=>s.frame==='gift'))return lord(id).order;
  return '';
 }
 return shot.index>=shots.findIndex(s=>s.frame==='reveal')?id:'';
}
const focus={grain:'53%',daybreak:'50%',fall:'50%',mercy:'50%',two:'52%',
 quarry:'51%',rimeway:'50%',stormlift:'50%',kamen:'53%',iney:'48%',volnya:'50%'};
export function heroicPainting(plan,shot,view=globalThis){
 const base=scenePainting(plan.id,view);
 if(!base.backgroundImage.startsWith('url('))return base;
 const name=plate(plan,shot);
 if(!name)return base;
 const src=new URL('./portraits/'+name+'.webp',import.meta.url);
 // Leave the chapter art underneath while the requested frame decodes.
 return {...base,backgroundImage:'url("'+src.href+'"), '+base.backgroundImage,
  backgroundPosition:focus[name]+' 36%, '+base.backgroundPosition};
}
