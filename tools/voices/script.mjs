import {films,reelById} from '../../dist/shrine/cinema-catalog.mjs';
console.log(JSON.stringify(films.map(f=>({
 id:f.id,duration:f.duration,lines:reelById(f.id).shots.filter(s=>s.caption).map(s=>({
  id:f.id+'-'+s.index,...s.caption,start:s.start,duration:s.duration
 }))
})),null,2));
