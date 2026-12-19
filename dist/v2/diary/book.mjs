import {route as editionURL} from '../../v3/routes.mjs';
import {films,filmById} from '../../shrine/cinema-catalog.mjs';
import {currentBook} from './progress.mjs';
const host=document.querySelector('#folio');
if(!HTMLScriptElement.supports?.('importmap')){
 host.innerHTML='<section class="book-panel"><h2>Adventure Diary</h2><p>Please use a browser with import map support to keep the two campaigns separate.</p><a class="cut" href="'+editionURL('/v2/menu/')+'">Main menu</a></section>';
}else{
 const {mountDiary}=await import('../../shrine/diary.mjs');
 mountDiary(host,{
  book:currentBook(),films,
  onExit(){location.assign(editionURL('/v2/menu/'))},
  onReplay(id){
   const film=filmById(id);
   if(film)location.assign(editionURL('/v2/scene/?battle='+film.battle+'&when='+film.phase+'&back=diary'+(new URLSearchParams(location.search).get('edition')==='complete'?'&edition=complete':'')));
  }
 });
}
