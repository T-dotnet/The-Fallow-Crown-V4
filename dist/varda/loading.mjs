import {step,painting,fail} from '../shrine/arrival-frame.mjs';
import {campaignArt,chapterPainting,chapterCrop} from '../shrine/campaign-art.mjs';
import {chapters} from './story.mjs';
import {city,places} from './book-art.mjs';

// The contracts occupy the western dovecotes, the market quay and the
// customs gate in three existing close-ups. Follow their atlas positions.
const portraits={
 feast:'36% 58%',witness:'49% 59%',dye:'63% 50%',cistern:'47% 50%',
 glass:'46% 27%',hospice:'49% 34%',lastkey:'76% 39%',
 courier:'65% 23%',salvage:'88% 84%',toll:'23% 46%'
};
const districts={courier:'witness',salvage:'feast',toll:'lastkey'};
export function district({id}){
 const image=chapterPainting({id});
 if(image)return {image,crop:chapterCrop({id})};
 return {image:campaignArt(districts[id]||id),crop:portraits[id]};
}

function paint(load,chapter,edition){
 if(load.dataset.district===chapter.id)return;
 const {image,crop}=district(chapter);
 load.dataset.district=chapter.id;
 load.dataset.edition=edition;
 if(chapter.contract)load.querySelector('small').innerHTML='Act III <b>✦</b> Tavern contract';
 load.querySelector('h1').textContent=chapter.title;
 load.querySelector('#loading').textContent=chapter.location;
 load.querySelector('#progress').hidden=false;
 delete load.dataset.curtain;
 step(load,'entry');
 painting(load,{image,crop,fallback:{image:city,crop:places[chapter.id].detail}});
}

// A bookmark without a known battle waits for the save adapter's choice.
export function begin(load,params){
 if(params.get('screen')!=='battle')return;
 const chapter=chapters.find(c=>c.id===params.get('battle'));
 if(chapter)paint(load,chapter,params.get('v')==='1'?'1':'2');
}

export function entry(load,ctx){
 const combat=ctx.screen==='battle';
 if(combat)paint(load,ctx.chapter,ctx.edition);
 return {
  step(stage){if(combat)step(load,stage)},
  fail(message){
   fail(load,message,combat?{title:'Act III atlas',href:ctx.link('atlas')}:{title:'Main menu',href:ctx.menu});
  }
 };
}
