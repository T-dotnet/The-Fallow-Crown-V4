// Heroic invocations. The ceremonial figures are the encounter rigs. Load
// just the learned ones, and wait to build the meshes until the first cast.
import {gilt,ice,sea,flame} from '../../v2/effects-paint.mjs';
import {quarry,rimeway,stormlift,daybreak} from './calls-rites.mjs';

const summon={
 kamen:async art=>{
  const {makeKamen}=await import('./kamen-model.mjs');
  return {build:root=>({hero:makeKamen(art,root)}),play:quarry,light:gilt,
   width:11.2,height:11.8,aim:2.33,top:7.24,lift:3.34,yaw:-.31,pitch:.122};
 },
 iney:async()=>{
  const {makeHart}=await import('./iney-model.mjs');
  return {build:(root,paint)=>({hero:makeHart(root,paint)}),play:rimeway,light:ice,
   width:10.4,height:10.74,aim:4.15,top:8.15,lift:1.33,yaw:.45,pitch:.148};
 },
 volnya:async art=>{
  const {makeVolnya}=await import('./volnya-model.mjs');
  return {build:root=>({hero:makeVolnya(art,{parent:root})}),play:stormlift,light:sea,
   width:13.9,height:7.45,aim:2.06,top:4.5,lift:2.11,yaw:-.27,pitch:.202};
 },
 hunger:async art=>{
  const {makeHunger}=await import('./hunger-model.mjs');
  return {build:root=>({hero:makeHunger(art,root)}),play:daybreak,light:flame,
   width:11.5,height:10.55,aim:3.58,top:7.5,lift:1.75,yaw:-.32,pitch:.176};
 }
};
export async function heroicShows(art,ids){
 return Promise.all([...new Set(ids)].filter(id=>Object.hasOwn(summon,id)).map(async id=>
  [id,{heroic:true,...await summon[id](art)}]));
}
