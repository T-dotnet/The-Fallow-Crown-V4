import {acts,byId,chapters} from './story.mjs';
import {step,painting,fail} from '../shrine/arrival-frame.mjs';

// Focus within the two atlas paintings, including a separate phone crop.
// Magnify only inside the fixed frame. None of these are extra art files.
const places={
 quarry:['9% 85%','15% 85%',2.36],
 rimeway:['89% 85%','83% 84%',2.29],
 stormlift:['10% 14%','24% 16%',2.36],
 firebird:['91% 13%','78% 14%',2.16],
 rampart:['10% 85%','20% 85%',2.19],
 seedvault:['90% 59%','81% 58%',2.34],
 daybreak:['47% 13%','48% 13%',1.98]
};
const markup=`<picture class="arrival-detail"></picture>
 <div class="crossing">
  <small></small><h1></h1>
  <div id="progress" role="progressbar" aria-label="Opening the battlefield"><div></div></div>
  <p id="loading" role="status"></p>
  <nav id="rescue" aria-label="Loading options" hidden><button type="button">Try again</button><a>Map</a></nav>
 </div>`;

export function makeLoading(root,{edition,id,reduce}={}){
 const v=String(edition)==='1'?'1':'2';
 const chapter=byId(id)??chapters[0],act=acts.find(a=>a.act===chapter.act);
 const [crop,portrait,zoom]=places[chapter.id];
 const url='/lantern/?'+new URLSearchParams({v,screen:'map',battle:chapter.id});
 root.id='load';root.classList.add('battle-arrival');
 root.hidden=false;root.innerHTML=markup;
 delete root.dataset.curtain;delete root.dataset.saver;
 root.dataset.edition=v;root.dataset.district=chapter.id;
 if(typeof reduce==='boolean')root.dataset.reduce=String(reduce);
 root.querySelector('small').innerHTML='Act '+act.numeral+' <b>✦</b> '+act.name;
 root.querySelector('h1').textContent=chapter.title;
 root.querySelector('#loading').textContent=chapter.subtitle;
 const frame=root.querySelector('.arrival-detail');
 frame.style.setProperty('--crop',crop);
 frame.style.setProperty('--portrait-crop',portrait);
 frame.style.setProperty('--detail',zoom);
 const image=chapter.act===4?'ward.webp':'dam.webp';
 painting(root,{image:new URL('./art/'+image,import.meta.url).href},frame);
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
