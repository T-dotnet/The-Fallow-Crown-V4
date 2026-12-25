// /v4/scene/foes.mjs. The painter vests the patrols first and then sizes
// their heads, so their leaner build goes on between the two.
import {vestFoes as original} from '../cast/v4/scene/foes.mjs';
import {fit} from './stance.mjs';
export * from '../cast/v4/scene/foes.mjs';
const girth={Cuirass:.88,Tassets:.88,'Split tabard':.88,Cuisses:.83,Greaves:.85,Pauldron:.84,Brace:.86,Boot:.92,
 Hauberk:.86,Breeches:.84,Sabatons:.86,'Lamellar shoulder':.84,Bracer:.87};
const fitted=new WeakSet();
const shrink=(joint,k)=>{for(const part of joint?.children??[])if(part.isMesh)part.scale.multiplyScalar(k)};
// The lantern knights and the choir have their own rigs. Narrow their armour
// piece by piece and draw the head in; no pivot moves.
function slim({root,head,limbs,type}){
 const joint=limbs?head:['mason','kite','duelist'].includes(type)?root.getObjectByName('Visor'):null;
 if(!joint)return;
 shrink(joint,.82);
 root.traverse(part=>{
  const k=part.isMesh&&Object.hasOwn(girth,part.name)&&girth[part.name];
  if(k){part.scale.x*=k;part.scale.z*=k}
 });
}
export function vestFoes(art,units,state){
 original(art,units,state);
 for(const {id,side} of state.units){
  const actor=units[id];
  if(side==='hero'||!actor?.root||fitted.has(actor))continue;
  fitted.add(actor);
  if(actor.fen&&!actor.royalBoar){fit(actor);shrink(actor.neck,.88)}
  else slim(actor);
 }
}
