import {isV4} from '../v3/routes.mjs';
import {entry} from './loading.mjs';
import {openCampaign} from './save.mjs';

export const ctx=openCampaign(location.search);
const page=ctx.screen,root=document.getElementById('folio'),load=document.getElementById('load');
const combat=page==='battle',capture=new URLSearchParams(location.search).has('capture');
ctx.loader=entry(load,ctx);
document.body.dataset.version=ctx.edition;
document.body.dataset.page=page==='atlas'?'map':page;
const town=['town','market','jobs','tavern','contracts','workshop'].includes(page);
if(!town)document.title=(page==='atlas'?'A Queen for an Hour':ctx.chapter.title)+' · The Fallow Crown';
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
  document.documentElement.dataset.terrain=String(!capture&&ctx.record?ctx.record.terrain:2);
  root.replaceWith(document.querySelector('#field').content.cloneNode(true));
  await stylesheet('hud');
  ctx.loader.step('hud');
  await import('../v2/main.mjs');
  return;
 }
 if(page==='atlas'){
  document.body.classList.add('illuminated');
  root.setAttribute('aria-label','Campaign map');
  root.insertAdjacentHTML('beforebegin','<div id="world" aria-hidden="true"></div><div id="veil"></div>');
 }
 const id=page==='atlas'?'atlas':['save','load'].includes(page)?'records':town?'town':'book';
 const styles=[id];
 if(page==='atlas'){
  if(ctx.edition==='2')styles.unshift('../v2/map/map');
  styles.unshift('../shrine/ledger');
 }
 if(page==='opening'||page==='closing')styles.push('../shrine/cinema');
 const [{mount}]=await Promise.all([import('./'+id+'.mjs'),...styles.map(stylesheet)]);
 await mount(root,ctx);
 root.removeAttribute('aria-busy');
 load.hidden=true;
 document.body.dataset.ready='true';
 if(page==='atlas'&&isV4()&&!capture)(await import('./welcome.mjs')).welcome(ctx);
 // A cached view cannot write an older company over a more recent one.
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 addEventListener('storage',e=>{if(!e.key||e.key===ctx.key)location.reload()});
}
boot().catch(error=>{
 console.error(error);
 ctx.loader.fail('Varda could not load. Check your connection and try again.');
});
