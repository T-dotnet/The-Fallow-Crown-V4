// Voices without the shared rig. Each takes the director's face channels
// for this frame.
import {combHair,finishFigure} from '../../v4/scene/surfaces.mjs';
import {fitHead} from './faces.mjs';

export function petarVoice(petar,paint){
 combHair(petar);finishFigure({root:petar});
 const head=petar.getObjectByName('Petar · stonecutter');
 const weights=head&&fitHead(head,paint,'petar');
 return weights?({brow,lids,smile,jaw})=>weights.set(brow,lids,smile,jaw):null;
}
// Dask keeps his painted expression sheet. A recording only works his jaw.
export function daskVoice(stage){
 let face;
 return ({level})=>{
  face??=stage.getObjectByName('Oran Dask · the man behind the seal');
  face?.userData.say?.(level);
 };
}
