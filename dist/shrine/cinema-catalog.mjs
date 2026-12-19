import {chapters} from './chronicle.mjs';
import {winterFilms} from './cinema-winter.mjs';
import {northernChapters} from './winter-story.mjs';
import {roadFilms} from './cinema-roads.mjs';
import {aftermathFilms} from './cinema-aftermath.mjs';
import {bossFilms} from './cinema-boss.mjs';

// The dialogue is the same text as the campaign. The timing and which
// speaker, object or location is on camera belong to the film.
function compose(chapter,phase,script){
 const battle=chapter.id,id=battle+'-'+phase;
 const lines=phase==='in'?chapter.opening:chapter.closing;
 let ms=0;
 const shots=script.shots.map((shot,index)=>{
  const {line}=shot;
  const caption=Number.isInteger(line)?lines[line]:line?{speaker:line[0],line:line[1]}:null;
  const start=ms/1000;
  ms+=Math.round(shot.duration*1000);
  return {...shot,caption,start,end:ms/1000,index};
 });
 return {id,battle,phase,act:chapter.act??1,title:script.title,place:chapter.title,
  location:chapter.location,cast:script.cast,shots,duration:ms/1000,
  poster:'./shrine/art/cinema-'+id+'.webp',position:'50% 45%'};
}
const reels=new Map();
for(const chapter of [...chapters,...northernChapters]){
 for(const phase of ['in','out']){
  const id=chapter.id+'-'+phase;
  const script=bossFilms[id]??winterFilms[id]??aftermathFilms[id]??(phase==='in'&&roadFilms[chapter.id]);
  if(!script)continue;
  const reel=compose(chapter,phase,script);
  reels.set(reel.id,reel);
 }
}
export const films=Object.freeze(Array.from(reels.values(),({shots,cast,...film})=>Object.freeze(film)));
export const filmById=id=>films.find(f=>f.id===id);
export const reelById=id=>reels.get(id);

// A single clock for dialogue, moves, sound cues, and the seek controls.
export function shotAt(reel,seconds){
 return reel.shots.find(shot=>shot.end>seconds)??reel.shots.at(-1);
}
