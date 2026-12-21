import {route as editionURL} from '../v3/routes.mjs';
import {lord} from '../v3/heroic/legend.mjs';
import {acts,byId,chapters} from './story.mjs';
import {step,painting,fail} from '../shrine/arrival-frame.mjs';
import {chapterPainting,chapterCrop} from '../shrine/campaign-art.mjs';

// A portrait viewport holds on the subject of each full-width plate.
// A wide viewport keeps the horizon and the face above the inscription.
const focus={
 quarry:[36,43],rimeway:[76,42],stormlift:[40,40],firebird:[50,36],
 rampart:[39,41],seedvault:[71,43],daybreak:[50,39],kiln:[49,43],mooring:[56,42]
};
export function battlePainting(id){
 const [x,y]=focus[id];
 return {image:new URL('./art/'+id+'.webp',import.meta.url).href,
  crop:'50% '+y+'%',portrait:x+'% '+y+'%'};
}
const markup=`<picture class="arrival-detail"></picture>
 <div class="crossing">
  <small></small><h1></h1>
  <div id="progress" role="progressbar" aria-label="Opening the battlefield"><div></div></div>
  <p id="loading" role="status"></p>
  <nav id="rescue" aria-label="Loading options" hidden><button type="button">Try again</button><a>Map</a></nav>
 </div>`;

export function makeLoading(root,{edition,id,reduce,heroic=false}={}){
 const v=String(edition)==='1'?'1':'2';
 const chapter=byId(id)??chapters[0],act=acts.find(a=>a.act===chapter.act);
 const {image,crop,portrait}=battlePainting(chapter.id);
 const icon=chapterPainting(chapter);
 const url=editionURL('/lantern/?'+new URLSearchParams({v,screen:'map',battle:chapter.id}));
 root.id='load';root.classList.add('battle-arrival');
 root.hidden=false;root.innerHTML=markup;
 delete root.dataset.curtain;delete root.dataset.saver;
 root.dataset.edition=v;root.dataset.district=chapter.id;
 if(typeof reduce==='boolean')root.dataset.reduce=String(reduce);
 const giant=heroic&&lord(chapter.id);
 root.querySelector('small').innerHTML='Act '+act.numeral+' <b>✦</b> '+(giant?'Heroic · '+chapter.title:act.name);
 root.querySelector('h1').textContent=giant?giant.name:chapter.title;
 root.querySelector('#loading').textContent=giant?giant.challenge:chapter.subtitle;
 const frame=root.querySelector('.arrival-detail');
 frame.style.setProperty('--crop',crop);
 frame.style.setProperty('--portrait-crop',portrait);
 frame.style.setProperty('--detail',1);
 painting(root,icon?{image:icon,crop:chapterCrop(chapter),fallback:{image,crop:'var(--centre)'}}:{image},frame);
 step(root,'entry');
 const bar=root.querySelector('#progress');
 const current=()=>root.querySelector('#progress')===bar;
 return {
  step(event){if(current())step(root,event)},
  finish(){
   if(!current()||bar.hidden)return;
   step(root,'ready');
   root.hidden=true;
  },
  error(message){
   if(current())fail(root,message,{title:'Act '+act.numeral+' map',href:url});
  }
 };
}
