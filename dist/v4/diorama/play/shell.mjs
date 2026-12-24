// The game's own Glassfen battle on the separate realistic staging.
import {play} from '../../../v2/play.mjs';
import {arrival} from '../../../v2/acts/arrival.mjs';
import {fail} from '../../../shrine/arrival-frame.mjs';
import {DefaultLoadingManager} from '../../../shrine/vendor/three.module.min.js';
import {createHud} from '../../../v3/glassfen/hud.mjs';
import {makeScene,mainView} from '../scene.mjs';
import {plates} from '../../../v3/glassfen/plates.mjs';
import * as auto from '../../../v2/autoplay.mjs';

const load=document.getElementById('load');
const canvas=document.getElementById('court');
const rescue=load.querySelector('#rescue');
if(plates)DefaultLoadingManager.setURLModifier(url=>plates[new URL(url,document.baseURI).pathname]||url);

function interrupted(message){
 delete load.dataset.curtain;
 fail(load,message);
 rescue.querySelector('button').focus({preventScroll:true});
}

async function start(){
 arrival(load,'glassfen');
 let context;
 try{context=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})}catch{}
 if(!context){
  interrupted('This browser could not start WebGL 2. Copy the link and open Glassfen in Safari or Chrome.');
  return;
 }
 await play({makeScene,mainView,createHud,planner:()=>auto});
 if(context.isContextLost())interrupted('The 3D view was interrupted. Try again to reopen Glassfen.');
}

start().catch(error=>{
 console.error('Glassfen diorama',error);
 interrupted(error?.type==='error'||/download|load|fetch/i.test(error?.message||'')?
  'A painting could not load. Check your connection and try again.':
  'Glassfen could not draw the 3D view. Try again or open the link in Safari or Chrome.');
});
