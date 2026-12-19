// Both chapter shelves read the same seven entries. No battle, scene or
// storage writer belongs in a chapter preview.
import {acts,chapters} from '../lantern/story.mjs';
import {progress} from '../lantern/progress.mjs';
import {battlePainting} from '../lantern/loading.mjs';

function entry(c){
 const {image,portrait}=battlePainting(c.id);
 return {...c,brief:c.goal,location:c.subtitle.replace(/^I+ · /,''),boss:c.act===5||c.id==='firebird',
  opening:c.opening.map(([speaker,line])=>({speaker,line})),
  mapArt:image,crop:'object-position:'+portrait,position:portrait};
}
export const laterBooks=acts.map(({act,name,numeral,text})=>({
 act,name:'Act '+numeral,label:'Act '+numeral,title:name,summary:text,
 icon:act===4?'lantern':'crown',list:chapters.filter(c=>c.act===act).map(entry)
}));
const list=laterBooks.flatMap(book=>book.list);
export const laterChapter=id=>list.find(c=>c.id===id);
export function lanternRoute(edition,screen,id,replay=false){
 const c=laterChapter(id);
 if(!c)return;
 return '/lantern/?v='+(String(edition)==='1'?1:2)+'&screen='+screen+'&battle='+c.id+
  (replay?'&replay=1':'')+(replay||['map','gems','relics'].includes(screen)?'&back=chapters':'');
}
export function laterShelf(edition){
 const save=progress(edition);
 const pending=id=>save.pending.includes(id),won=id=>save.cleared.includes(id);
 return {...save,pending,won,
  launch:id=>lanternRoute(edition,pending(id)?'battle':'scene',id),
  preview:id=>lanternRoute(edition,'scene',id,true),
  map(act,id){
   const entries=laterBooks.find(b=>b.act===act).list;
   const target=entries.find(c=>c.id===id)||entries.find(c=>pending(c.id))||
    entries.find(c=>!won(c.id))||entries.at(-1);
   return lanternRoute(edition,'map',target.id);
  }};
}
