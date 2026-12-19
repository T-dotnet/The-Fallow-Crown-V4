import {campaignArt} from '../shrine/campaign-art.mjs';
// The portrait stays separate from the camera and save code so the loader can
// paint the right district while the rest of the campaign is still in flight.
import {chapters} from './story.mjs';
import {engraving,scenery} from './book-art.mjs';

const stages={
 entry:'Entering Varda…',
 hud:'Preparing the battlefield…',
 scene:'Mixing the colours…',
 paint:'Gathering the company…',
 cast:'Kindling the lamps…',
 effects:'Raising the standard…',
 ready:'Ready'
};
const order=Object.keys(stages);

// The chapter paintings have different aspect ratios. On a tall screen
// keep the stalls, vats and palace gates in the narrow strip above the title.
const focus={
 feast:'36% 58%',witness:'49% 59%',dye:'63% 50%',cistern:'47% 50%',
 glass:'46% 27%',hospice:'49% 34%',lastkey:'76% 39%'
};
export function district(chapter){
 const id=chapter.id;
 const [image,crop]=focus[id]?[campaignArt(id),focus[id]]:scenery(id);
 return {image,crop,mark:engraving(id),city:image.endsWith('/varda.webp')};
}

function paint(load,chapter,edition){
 if(load.dataset.district===chapter.id)return;
 const {image,crop,mark,city}=district(chapter);
 load.dataset.district=chapter.id;
 load.dataset.edition=edition;
 load.dataset.city=String(city);
 load.style.setProperty('--district','url("'+image+'")');
 load.style.setProperty('--crop',crop);
 load.style.setProperty('--bank',crop.split(' ')[0]);
 load.querySelector('.arrival-seal').innerHTML=mark;
 load.querySelector('h1').textContent=chapter.title;
 const title=load.querySelector('p');
 if(edition==='1')title.innerHTML='Act III <b>✦</b> A Queen for an Hour';
 else title.textContent='Act III · '+chapter.location;
}

// A bookmark without a known battle must wait for the save adapter's choice.
// Never request two different paintings for a single visit.
export function begin(load,params){
 if(params.get('screen')!=='battle')return;
 const chapter=chapters.find(c=>c.id===params.get('battle'));
 if(chapter)paint(load,chapter,params.get('v')==='1'?'1':'2');
}

export function entry(load,ctx){
 const combat=ctx.screen==='battle';
 const bar=load.querySelector('#progress'),status=load.querySelector('#loading'),links=load.querySelector('#rescue');
 let last=-1,failed=false;
 function step(stage){
  const index=order.indexOf(stage);
  if(!combat||failed||index<=last)return;
  last=index;
  bar.hidden=false;
  bar.setAttribute('aria-valuemax',order.length);
  bar.setAttribute('aria-valuenow',index+1);
  bar.firstElementChild.style.width=(index+1)*100/order.length+'%';
  status.textContent=ctx.edition==='1'&&index<=2?ctx.chapter.location:stages[stage];
 }
 function fail(message){
  failed=true;
  load.hidden=false;
  bar.hidden=true;
  status.textContent=message;
  const back=links.querySelector('a');
  back.textContent=combat?'Act III atlas':'Main menu';
  back.href=combat?ctx.link('atlas'):ctx.menu;
  links.hidden=false;
  links.querySelector('button').onclick=()=>location.reload();
  const canvas=load.ownerDocument?.getElementById('play');
  if(canvas)canvas.inert=true;
 }
 if(combat){
  paint(load,ctx.chapter,ctx.edition);
  step('entry');
 }
 return {step,fail};
}
