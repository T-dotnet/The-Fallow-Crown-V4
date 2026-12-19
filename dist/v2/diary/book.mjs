import {films,filmById} from '../../shrine/cinema-catalog.mjs';
import {currentBook} from './progress.mjs';
const host=document.querySelector('#folio');
if(!HTMLScriptElement.supports?.('importmap')){
 host.innerHTML='<section class="book-panel"><h2>Adventure Diary</h2><p>Please use a browser with import map support to keep the two campaigns separate.</p><a class="cut" href="/v2/menu/">Main menu</a></section>';
}else{
 const {mountDiary}=await import('../../shrine/diary.mjs');
 mountDiary(host,{
  book:currentBook(),films,
  onExit(){location.assign('/v2/menu/')},
  onReplay(id){
   const film=filmById(id);
   if(film)location.assign('/v2/scene/?battle='+film.battle+'&when='+film.phase+'&back=diary'+(new URLSearchParams(location.search).get('edition')==='complete'?'&edition=complete':''));
  }
 });
 // Reopen the same miniature on return from a scene.
 const film=filmById(location.hash.slice(1));
 if(film){
  const observer=new MutationObserver(()=>{
   const row=host.querySelector('.di-row[data-key="'+film.id+'"]');
   if(row){observer.disconnect();row.click()}
  });
  observer.observe(host.querySelector('.di-book'),{childList:true,subtree:true});
  host.querySelector('[data-key="cutscenes"]').click();
  setTimeout(()=>observer.disconnect(),5000);
 }
}
