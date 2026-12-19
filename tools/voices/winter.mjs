import {northernChapters} from '../../dist/shrine/winter-story.mjs';
// Existing opening tracks and the Thresher duologue keep their original takes.
// A line's permanent key is its ordinal in the exchange. Visual inserts and
// shot numbers may change during editing without invalidating recordings.
export const winterExchange=northernChapters.flatMap(chapter=>
 (chapter.contract?['in','out']:chapter.id==='thresh'?[]:['out']).map(phase=>{
  const id=chapter.id+'-'+phase;
  return {id,lines:chapter[phase==='in'?'opening':'closing'].map((line,i)=>({...line,id:id+'-line-'+(i+1)}))};
 }));
export function winterMix(reelById){
 return winterExchange.map(({id,lines})=>{
  const {duration,shots}=reelById(id);
  return {id,duration,lines:lines.map((part,i)=>{
   const shot=shots.find(s=>s.line===i);
   if(!shot||shot.caption.line!==part.line)throw Error('Mismatched dialogue on '+id);
   return {...part,start:shot.start,duration:shot.duration};
  })};
 });
}
