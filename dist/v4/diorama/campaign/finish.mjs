// What the packaged cut scenes do to a figure before its face goes on.
import {finish} from './figures.mjs';
import {detail} from '../figures.mjs';

export function finishActor(actor){
 // Mara and the companions arrive waiting for their detail.
 finish(actor);
 if(actor.detailed)return;
 // Gatekeepers and other walk-ons have simpler rigs than the company. They
 // take the finish the dioramas give an enemy.
 const whole=actor.rig&&actor.torso&&actor.tails&&actor.legs&&actor.arms;
 detail({[actor.id]:actor},{units:[{id:actor.id,side:whole?'hero':'foe'}]});
}
