import {isV5} from './film/edition.mjs';
import {paintedPortrait} from '../shrine/portraits.mjs';
import {icon} from '../shrine/icons.mjs';
import {exchanges} from '../v3/heroic/dialogue.mjs';
import {lord} from '../v3/heroic/legend.mjs';

// Read exactly the encounter's opening. No film navigation, journal writes,
// or access to the closing lines before the player has won.
export function openingLines(chapter,board){
 if(!chapter||board.dungeon)return [];
 const script=board.heroic?exchanges[board.id]?.in?.[1]:chapter.opening;
 return (script||[]).map(entry=>Array.isArray(entry)?
  {speaker:entry[0],line:entry[1]}:{speaker:entry.speaker,line:entry.line});
}

function read(button,title,lines){
 const doc=button.ownerDocument;
 const page=doc.createElement('dialog');
 page.id='opening-dialogue';
 page.setAttribute('aria-labelledby','dialogue-title');
 page.innerHTML='<header><p>Opening dialogue</p><h2 id="dialogue-title"></h2></header>'+
  '<div class="exchange" tabindex="0" role="region" aria-label="Conversation"></div>'+
  '<button type="button" autofocus>Close</button>';
 page.querySelector('h2').textContent=title;
 const exchange=page.querySelector('.exchange');
 for(const {speaker,line} of lines){
  const row=doc.createElement('div');
  const name=doc.createElement('strong'),speech=doc.createElement('p');
  name.textContent=speaker;speech.textContent=line;
  const portrait=doc.createElement('span'),src=paintedPortrait(speaker);
  portrait.setAttribute('aria-hidden','true');
  portrait.dataset.initial=speaker[0];
  if(src){
   const picture=doc.createElement('img');
   picture.alt='';
   picture.onload=()=>portrait.replaceChildren(picture);
   picture.src=src;
  }
  row.append(portrait,name,speech);
  exchange.append(row);
 }
 page.querySelector('button').onclick=()=>page.close();
 page.addEventListener('close',()=>{
  page.remove();
  if(button.isConnected)button.focus({preventScroll:true});
 },{once:true});
 doc.body.append(page);
 page.showModal();
}

// Both the briefing and an already-resumed battle have a way to read it.
export function dialogueButton(before,chapter,board,briefing=false){
 if(!before||!isV5())return;
 const lines=openingLines(chapter,board);
 if(!lines.length)return;
 const button=before.ownerDocument.createElement('button');
 button.type='button';
 button.className=briefing?'read-opening':'read-opening row';
 button.setAttribute('aria-haspopup','dialog');
 button.innerHTML=icon('book')+'Opening dialogue';
 const title=board.heroic?lord(board.id).name:chapter.title;
 button.addEventListener('click',()=>read(button,title,lines));
 before.before(button);
}
