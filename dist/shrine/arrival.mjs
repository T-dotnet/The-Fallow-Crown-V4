import {campaignArt} from './campaign-art.mjs';
import {acts,chapters} from './chronicle.mjs';
import {northernChapters} from './winter-story.mjs';

// The atlas uses these same wide paintings. Keep smaller diary leaves
// whole in a frame, including when the high-density atlas is offline.
const south={glassfen:'first-light',ford:'flood',ferry:'rescue',archive:'ledger'};
const crops={
 glassfen:'72% 49%',choir:'50% 25%',ford:'51% 42%',ferry:'59% 44%',archive:'59% 41%',
 scales:'44% 45%',furrow:'66% 51%',orchard:'63% 52%',weir:'54% 41%',
 mill:'53% 36%',letter:'50% 42%',rope:'48% 61%',thresh:'59% 46%'
};
const choir={id:'choir',title:'The Sunken Choir',location:'Opening the sanctuary…'};
const route=[...chapters,...northernChapters,choir];
const stages=['entry','hud','scene','paint','cast','effects','ready'];
const captions={paint:'Gathering the company',cast:'Kindling the lamps',effects:'Raising the standard',ready:'Ready'};

export function step(load,event){
 const n=stages.indexOf(event)+1,bar=load.querySelector('#progress');
 if(!n||load.hidden||bar.hidden||n<=Number(bar.getAttribute('aria-valuenow')))return;
 bar.setAttribute('aria-valuemax',stages.length);
 bar.setAttribute('aria-valuenow',n);
 bar.firstElementChild.style.width=100*n/stages.length+'%';
 if(captions[event])load.querySelector('#loading').textContent=captions[event];
}

// The V1 campaign starts at Glassfen. V2 has a dedicated Glassfen
// page, so an incomplete link on its campaign route starts at the Ford.
export function arrival(load,id,fallback){
 let chapter=route.find(c=>c.id===id);
 if(fallback&&(!chapter||chapter===choir||id==='glassfen'&&fallback==='ford'))
  chapter=chapters.find(c=>c.id===fallback);
 delete load.dataset.curtain;
 if(!chapter)return;
 id=chapter.id;
 const winter=chapter.act===2;
 if(winter)load.dataset.winter=id;
 const act=winter?'Act II':'Act I';
 const subtitle=chapter.contract?'Tavern contract':acts[winter?1:0].title;
 load.querySelector('.crossing small').innerHTML=chapter===choir?'The Fallow Crown <b>✦</b> Standalone battle':act+' <b>✦</b> '+subtitle;
 load.querySelector('.crossing h1').textContent=chapter.title;
 if(!load.querySelector('#progress').hidden)load.querySelector('#loading').textContent=chapter.location;
 step(load,'entry');

 const image=load.ownerDocument.createElement('img');
 image.alt='';image.className='battle-paint';
 image.fetchPriority='high';image.decoding='async';
 image.style.objectPosition=crops[id]||'center';
 const remove=()=>{image.remove();delete load.dataset.folio};
 const folio=()=>{
  if(load.hidden||!image.isConnected)return;
  load.dataset.folio='';
  image.onerror=remove;
  image.src='/shrine/art/diary/'+id+'.webp';
 };
 load.prepend(image);
 if(chapter===choir){
  image.onerror=remove;
  image.src='/v2/queen.webp';
 }else if(chapter.contract||!winter&&!south[id])folio();
 else{
  image.onerror=folio;
  image.src=winter?campaignArt(id):'/shrine/art/'+south[id]+'.webp';
 }
 return chapter;
}
