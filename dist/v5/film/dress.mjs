// The cast of a V5 cut scene: V4's costume and paint, then the packaged
// edition's finer detail, then a working face. In that order, so added
// headpieces are finished too and the face goes onto the material the figure
// ends up with.
import {fitStance} from '../../v4/scene/stance.mjs';
import {finishActor} from './finish.mjs';
import {giveFace} from './faces.mjs';
import {clothNormals} from './cloth.mjs';

const dressed=new WeakSet();
export function dressActor(art,actor,job){
 if(!actor?.neck||dressed.has(actor))return actor;
 dressed.add(actor);
 art.illumination?.dressForFilm(actor,job);
 if(!actor.civilian)fitStance(actor);
 finishActor(actor);
 actor.clothNormals=clothNormals;
 giveFace(actor,art.paint);
 return actor;
}
export function dressCast(art,actors,profile){
 for(const actor of Object.values(actors))dressActor(art,actor,actor?.id==='mara'?profile?.job:undefined);
}
