import {play} from './play.mjs';
import {fail} from './acts/arrival.mjs';
import {earlierActs} from '../varda/bookmark.mjs';
import {journal,discover} from './acts/progress.mjs';
import {iconEdition,illuminated,varda,campaign,journey,mapId,rules,glassfen} from './edition.mjs';
// Act III uses the same camera, input and event clock in both editions.
const ctx=varda?(await import('../varda/main.mjs')).ctx:null;
const {makeScene,mainView}=await (illuminated?import('../v3/glassfen/scene.mjs'):varda?import('../varda/scene.mjs'):campaign?import('./acts/scene.mjs'):glassfen?import('./glassfen/scene.mjs'):import('./scene.mjs'));
const {createHud}=await (iconEdition?import('../v3/glassfen/hud.mjs'):varda?import('../varda/hud.mjs'):import('./hud.mjs'));
const capture=new URLSearchParams(location.search).has('capture');
const log=!journey||capture?null:varda?(await import('../varda/save.mjs')).journal(ctx,rules):
 journal(mapId,rules,undefined,{company:true});
play({makeScene,mainView,createHud,ctx,log,
 ready(){discover(mapId);if(log.resumed)earlierActs()},
 planner:()=>varda?import('../varda/auto.mjs'):import('./autoplay.mjs')
}).catch(err=>{
 console.error(err);
 const message='The 3D scene could not start. Check graphics support and try again.';
 if(varda)ctx.loader.fail(message);
 else fail(document.getElementById('load'),message);
});
