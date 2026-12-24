// The cast wears the same sculpts as the V4 field: tailored sleeves and
// greaves, the new headpieces, the painted surfaces and a working face.
import {fitStance} from '../../v4/scene/stance.mjs';
import {giveFace} from './faces.mjs';

const dressed=new WeakSet();
export function dressActor(art,actor,job){
 if(!actor?.neck||dressed.has(actor))return actor;
 dressed.add(actor);
 art.illumination?.dressForFilm(actor,job);
 if(!actor.civilian)fitStance(actor);
 giveFace(actor,art.paint);
 return actor;
}
export function dressCast(art,actors,profile){
 for(const actor of Object.values(actors))dressActor(art,actor,actor?.id==='mara'?profile?.job:undefined);
}
