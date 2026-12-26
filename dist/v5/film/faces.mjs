// Every sculpted head in a cut scene gets brows, lids, a smile and a jaw.
// Marks are half the pupil spacing, eye height, then the lip line and half
// its width, all in the head's own space.
import {fitFace} from '../../v4/scene/expressions.mjs';
import {FACE,ENEMY} from '../../shrine/forge.mjs';

const rgb=hex=>[0,2,4].map(i=>(parseInt(hex.slice(i,i+2),16)/255).toFixed(3)).join(',');
const face=(gap,eye,lip,width,shade,light,tag=ENEMY)=>
 ({tag,eye:[gap,eye],mouth:[0,lip,width],lid:[rgb(shade),rgb(light)],dialogue:true});

export const castFaces={
 mara:    face(.0368,.11765,.0438,.0273,'b46038','eea268',FACE),
 archer:  face(.03536,.114,.046,.031,'b36239','ea9553'),
 mage:    face(.03332,.114,.046,.0232,'8a4429','c26d48'),
 guard:   face(.0372,.114,.046,.029,'7c3b28','c9824e'),
 healer:  face(.0332,.114,.046,.024,'96492e','dc8a58'),
 smith:   face(.038,.114,.045,.029,'68301f','ae6540'),
 scout:   face(.0336,.114,.046,.025,'8e4630','d27d56'),
 torch:   face(.036,.114,.046,.026,'a85434','e2915c'),
 marshal: face(.037,.114,.045,.028,'874030','c47a4e'),
 scribe:  face(.0395,.116,.045,.027,'b8734f','edb386'),
 baker:   face(.038,.116,.044,.029,'a4583a','e29a68'),
 council: face(.0354,.118,.041,.026,'9d6046','d8a079'),
 surveyor:face(.0375,.117,.043,.028,'7b3f2c','bd7550'),
 veyra:   face(.036,.137,.055,.029,'8b4129','c67951'),
 petar:   face(.037,.114,.046,.027,'8a4126','d48a52')
};
export const faceKey=actor=>actor?.resident||actor?.recruit||actor?.id;

export function poseFace(weights,{brow,lids,smile,jaw,spread},x=0,y=0){
 weights.set(brow,lids,smile,jaw);
 weights.focusAndLips?.set(x,y,spread);
}

export function giveFace(actor,paint){
 if(actor?.face)return actor.face;
 const key=faceKey(actor);
 if(!Object.hasOwn(castFaces,key))return null;
 return fitFace(actor,paint,castFaces[key],key==='archer',true);
}

// Bespoke heads use the same material channels outside the shared skeleton.
export const fitHead=(mesh,paint,key)=>fitFace({neck:{children:[mesh]}},paint,castFaces[key],false,true);
