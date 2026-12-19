import {campaignArt} from '../shrine/campaign-art.mjs';
import {chapters} from './story.mjs';
import {city,places} from './book-art.mjs';

// The first three milestones keep the location visible while the HUD
// and scene modules arrive. Later milestones come from the renderer.
const stages={
 entry:'',hud:'',scene:'',
 paint:'Gathering the company',
 cast:'Kindling the lamps',
 effects:'Raising the standard',
 ready:'Ready'
};
const order=Object.keys(stages);

// The contracts occupy the western dovecotes, the market quay and the
// customs gate in three existing close-ups. Follow their atlas positions.
const portraits={
 feast:'36% 58%',witness:'49% 59%',dye:'63% 50%',cistern:'47% 50%',
 glass:'46% 27%',hospice:'49% 34%',lastkey:'76% 39%',
 courier:'65% 23%',salvage:'88% 84%',toll:'23% 46%'
};
const districts={courier:'witness',salvage:'feast',toll:'lastkey'};
export function district({id}){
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
 const plate=load.ownerDocument.createElement('img');
 plate.alt='';plate.className='battle-paint';
 plate.fetchPriority='high';plate.decoding='async';plate.style.objectPosition=crop;
 // Neither a slow connection nor missing artwork can delay the first turn.
 plate.onerror=()=>{
  if(load.hidden||!plate.isConnected)return;
  plate.onerror=()=>plate.remove();
  plate.style.objectPosition=places[chapter.id].detail;
  plate.src=city;
 };
 load.prepend(plate);
 plate.src=image;
}

// A bookmark without a known battle waits for the save adapter's choice.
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
  status.textContent=stages[stage]||ctx.chapter.location;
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
