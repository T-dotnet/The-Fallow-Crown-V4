import {chapters} from '../../dist/shrine/chronicle.mjs';

// Keep spoken keys independent of the cinematic cut. Record the Bell giving
// advice as Vesna and both impressions of a royal seal with Dask's voice.
const voices={'The bell':'Vesna','First seal':'Dask','Second seal':'Dask'};
export const aftermath=chapters.filter(ch=>['glassfen','ford','ferry','archive','kiln','gate'].includes(ch.id)).map(ch=>{
 const id=ch.id+'-out';
 return {id,lines:ch.closing.map(({speaker,line},i)=>({speaker:voices[speaker]||speaker,line,id:id+'-line-'+(i+1)}))};
});
export function mixAftermath(reelById){
 return aftermath.map(({id,lines})=>{
  const {duration,shots}=reelById(id);
  return {id,duration,lines:lines.map((part,i)=>{
   const shot=shots.find(s=>s.line===i);
   if(!shot||shot.caption.line!==part.line)throw Error('Mismatched line '+part.id);
   return {...part,start:shot.start,duration:shot.duration};
  })};
 });
}
