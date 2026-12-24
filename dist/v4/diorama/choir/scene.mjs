// The Sunken Choir, the first act's bonus battle, on the campaign's
// display-case stage.
import {makeScene as original,mainView} from '/v2/scene.mjs';
import * as survey from '../../../v2/board.mjs';
import {stage} from '../acts/stage.mjs';
export {mainView};
const beside=(id,dx,dz)=>{const c=survey.cell(id);return c&&survey.cells.find(o=>o.col===c.col+dx&&o.row===c.row+dz)?.id};
const board={...survey,near:beside,stair:(a,b)=>[a,b].some(id=>['stair','ramp'].includes(survey.cell(id)?.kind))};
export async function makeScene(canvas,state,step){
 const scene=await original(canvas,state,step),{court,vault}=scene;
 // Both bells, both bridges and the tide, once each way.
 const run=(kind,to,progress)=>{const clip={event:{kind,to,tide:2,tiles:[],hits:[]},progress};court.tick(1+progress,mainView,false,state,clip);vault.tick(1+progress,mainView,false,state,clip)};
 return stage(scene,{board,state,floor:court.court.getObjectByName('Terraces'),home:mainView,rehearse(){
  for(const k of [.35,.8]){for(const id of survey.bells)run('ring',id,k);for(const id of survey.bridges)run('break',id,k)}
  court.tick(1,mainView,false,state,null);vault.tick(1,mainView,false,state,null);
 }});
}
