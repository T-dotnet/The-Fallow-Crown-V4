import {step,painting} from './arrival-frame.mjs';
import {diaryArt} from './diary-art.mjs';
import {campaignArt,chapterPainting,chapterCrop} from './campaign-art.mjs';
import {acts,chapters} from './chronicle.mjs';
import {northernChapters} from './winter-story.mjs';
export {step};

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

 const diary={image:diaryArt('/shrine/art/diary/'+id+'.webp'),folio:true};
 const crop=crops[id]||'center';
 const image=chapterPainting(chapter);
 const sanctuary={image:'/v2/queen.webp',crop};
 if(image&&id==='glassfen'&&load.ownerDocument.defaultView?.matchMedia?.('(max-aspect-ratio: 3/4)').matches)
  painting(load,{image:'/v4/art/glassfen-detail.webp',crop:'center top',fallback:{image,crop:chapterCrop(chapter)}});
 else if(image)painting(load,{image,crop:chapterCrop(chapter),fallback:chapter===choir?sanctuary:diary});
 else if(chapter===choir)painting(load,sanctuary);
 else if(chapter.contract||!winter&&!south[id])painting(load,{...diary,crop});
 else painting(load,{image:winter?campaignArt(id):'/shrine/art/'+south[id]+'.webp',crop,fallback:diary});
 return chapter;
}
