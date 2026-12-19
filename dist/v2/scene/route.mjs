import {route as editionURL} from '../../v3/routes.mjs';
import {chapters} from '../../shrine/chronicle.mjs';
import {northernChapters,winterRoute} from '../../shrine/winter-story.mjs';
import {filmById} from '../../shrine/cinema-catalog.mjs';
const story=[...chapters,...winterRoute];
const catalogue=[...chapters,...northernChapters];

export function sceneRoute(query){
 const params=new URLSearchParams(query);
 const chapter=catalogue.find(c=>c.id===params.get('battle'));
 if(!chapter)return null;
 const id=chapter.id,out=params.get('when')==='out',diary=params.get('back')==='diary';
 const preview=params.get('back')==='chapters';
 const film=filmById(id+(out?'-out':'-in'));
 const i=story.indexOf(chapter);
 const next=i<0?id:story[i+1]?.id||id;
 const after=chapter.contract?'/v2/acts/#'+id:id==='thresh'?'/varda/?v=2':'/v2/map/?battle='+next+'&from='+id;
 const destination=preview?'/v2/acts/#'+id:diary?'/v2/diary/'+(params.get('edition')==='complete'?'?edition=complete':'')+'#'+id+(out?'-out':'-in'):out?after:
  id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+id;
 return {chapter,id,out,diary,preview,film,destination:editionURL(destination),lines:out?chapter.closing:chapter.opening};
}
