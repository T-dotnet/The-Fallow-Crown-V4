import {chapters} from '../../dist/varda/story.mjs';
// The visual introduction occupies shot 0 in each chapter. All subsequent
// dialogue is keyed to the same shot number as in the interactive player.
export async function cityVoices(mix=false){
 const {reel}=mix?await import('../../dist/varda/films.mjs'):{};
 return chapters.flatMap(chapter=>['in','out'].map(phase=>{
  const id='varda-'+chapter.id+'-'+phase;
  if(!mix)return {id,lines:chapter[phase==='in'?'opening':'closing'].map((line,i)=>({...line,id:id+'-'+(i+1)}))};
  const cut=reel(chapter,phase);
  return {id,duration:cut.duration,lines:cut.shots.filter(shot=>shot.caption).map(shot=>({
   id:id+'-'+shot.index,...shot.caption,start:shot.start,duration:shot.duration
  }))};
 }));
}
