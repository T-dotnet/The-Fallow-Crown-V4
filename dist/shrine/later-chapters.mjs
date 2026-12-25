import {route as editionURL} from '../v3/routes.mjs';
// Both chapter shelves read the same seven entries. No battle, scene or
// storage writer belongs in a chapter preview.
import {acts,chapters,contracts} from '../lantern/story.mjs';
import {progress} from '../lantern/progress.mjs';
import {pendingFilm} from '../lantern/bookmark.mjs';
import {battlePainting} from '../lantern/loading.mjs';
import {offered} from '../trials/record.mjs';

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
// Two village contracts sit beside the road. The Broken Kiln shares its battle
// ID with Act I's Kiln Steps, so a chapter list needs another name for it.
export const listedAs=id=>id==='kiln'?'broken-kiln':id;
export const laterContracts=contracts.map(c=>({...entry(c),id:listedAs(c.id),battle:c.id,boss:false}));
export const laterChapter=id=>list.find(c=>c.id===id);
// The older editions read "kiln" as Act I's battle and never list contracts.
const known=id=>laterChapter(id)||offered()&&contracts.find(c=>c.id===id)||undefined;
export function lanternRoute(edition,screen,id,replay=false){
 const c=known(id);
 if(!c)return;
 return editionURL('/lantern/?v='+(String(edition)==='1'?1:2))+'&screen='+screen+'&battle='+c.id+
  (replay?'&replay=1':'')+(replay||['map','gems','relics','village','jobs'].includes(screen)?'&back=chapters':'');
}
export function laterShelf(edition,memory){
 const save=progress(edition,memory);
 const won=id=>save.cleared.includes(id);
 const film=pendingFilm(save,won(save.active),save.pending.includes(save.active));
 const pending=id=>save.pending.includes(id)||!!film&&save.active===id;
 return {...save,pending,won,
  launch(id){
   if(!known(id))return;
   const resume=save.active===id&&film;
   const page=resume||(pending(id)?'battle':'scene');
   return lanternRoute(edition,page,id)+(resume==='scene'?'&arrived=1':'');
  },
  preview:id=>lanternRoute(edition,'scene',id,true),
  map(act,id){
   const entries=laterBooks.find(b=>b.act===act).list;
   const target=entries.find(c=>c.id===id)||entries.find(c=>pending(c.id))||
    entries.find(c=>!won(c.id))||entries.at(-1);
   return lanternRoute(edition,'map',target.id);
  }};
}
