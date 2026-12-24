// The cast of a V5 cut scene is the company from the dioramas: V4's costume
// and paint, the rounder forms, combed hair and carved surfaces of the study,
// and a working face. In that order, so added headpieces are finished too and
// the face goes onto the material the figure ends up with.
import {fitStance} from '../../scene/stance.mjs';
import {finish} from '../campaign/figures.mjs';
import {detail} from '../figures.mjs';
import {giveFace} from './faces.mjs';

const dressed=new WeakSet();
export function dressActor(art,actor,job){
 if(!actor?.neck||dressed.has(actor))return actor;
 dressed.add(actor);
 art.illumination?.dressForFilm(actor,job);
 if(!actor.civilian)fitStance(actor);
 // Mara and the companions arrive waiting for their detail. Residents,
 // wardens and guests get the same finish here.
 finish(actor);
 if(!actor.detailed){
  // Gatekeepers and other walk-ons have simpler rigs than the company. They
  // take the finish the dioramas give an enemy.
  const whole=actor.rig&&actor.torso&&actor.tails&&actor.legs&&actor.arms;
  detail({[actor.id]:actor},{units:[{id:actor.id,side:whole?'hero':'foe'}]});
 }
 giveFace(actor,art.paint);
 return actor;
}
export function dressCast(art,actors,profile){
 for(const actor of Object.values(actors))dressActor(art,actor,actor?.id==='mara'?profile?.job:undefined);
}
