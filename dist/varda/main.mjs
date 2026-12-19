import {openCampaign} from './save.mjs';

export const ctx=openCampaign(location.search);
const page=ctx.screen,root=document.getElementById('folio'),load=document.getElementById('load');
const combat=page==='battle',capture=new URLSearchParams(location.search).has('capture');
document.body.dataset.version=ctx.edition;
document.body.dataset.page=page;
document.title=(page==='atlas'?'A Queen for an Hour':ctx.chapter.title)+' · The Fallow Crown';
function stylesheet(id){
 return new Promise((resolve,reject)=>{
  const link=document.createElement('link');
  link.rel='stylesheet';link.href=id+'.css';link.onload=resolve;link.onerror=reject;
  document.head.append(link);
 });
}
function alertStorage(){
 const button=document.createElement('button');
 button.id='persistence';button.textContent='Storage unavailable. Progress cannot be saved. Dismiss';
 button.addEventListener('click',()=>button.remove());
 document.body.append(button);
}
async function boot(){
 if(!ctx.writable&&!capture)alertStorage();
 if(combat){
  // Entry from the atlas normally supplies the battle. Canonicalise
  // bookmarked links before the shared camera loads its immutable survey.
  const url=new URL(location.href);
  if(url.searchParams.get('battle')!==ctx.id){
   url.searchParams.set('battle',ctx.id);
   history.replaceState(history.state,'',url);
  }
  document.documentElement.dataset.encounter='varda';
  load.querySelector('h1').textContent=ctx.chapter.title;
  root.replaceWith(document.querySelector('#field').content.cloneNode(true));
  await stylesheet('hud');
  await import('../v2/main.mjs');
  return;
 }
 const id=['save','load'].includes(page)?'records':['town','market','jobs','tavern','contracts'].includes(page)?'town':'book';
 const [{mount}]=await Promise.all([import('./'+id+'.mjs'),stylesheet(id)]);
 await mount(root,ctx);
 root.removeAttribute('aria-busy');
 load.hidden=true;
 document.body.dataset.ready='true';
 // A cached view cannot write an older company over a more recent one.
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 addEventListener('storage',e=>{if(!e.key||e.key===ctx.key)location.reload()});
}
boot().catch(error=>{
 console.error(error);
 load.hidden=false;
 load.querySelector('span').textContent='Varda could not load. Check your connection and try again.';
 const retry=document.createElement('button'),back=document.createElement('a');
 retry.textContent='Try again';retry.onclick=()=>location.reload();
 back.textContent=combat?'Act III atlas':'Main menu';back.href=combat?ctx.link('atlas'):ctx.menu;
 load.querySelector('.crossing').append(document.createElement('br'),retry,back);
});
