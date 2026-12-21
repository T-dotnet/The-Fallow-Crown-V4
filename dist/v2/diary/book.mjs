import {route as editionURL} from '../../v3/routes.mjs';
import {films,filmById} from '../../shrine/cinema-catalog.mjs';
import {mountDiary} from '../../shrine/diary.mjs';
import {currentBook,diaryStore} from './progress.mjs';

// Pass the campaign notebook and its own battle notes directly. Browsers
// without import maps must never fall back to reading or updating V1.
mountDiary(document.querySelector('#folio'),{
 book:currentBook(),films,store:diaryStore(),loadNotes:()=>import('./notes.mjs'),
 onExit(){location.assign(editionURL('/v2/menu/'))},
 onReplay(id){
  const film=filmById(id);
  if(film)location.assign(editionURL('/v2/scene/?battle='+film.battle+'&when='+film.phase+'&back=diary'+(new URLSearchParams(location.search).get('edition')==='complete'?'&edition=complete':'')));
 }
});
