import {winterFilms} from '../../dist/shrine/cinema-winter.mjs';
import {aftermath,mixAftermath} from './aftermath.mjs';
if(process.env.PROLOGUE_VOICE){
 const {cues,duration}=await import('../../dist/prologue/cues.mjs');
 console.log(JSON.stringify([{id:'prologue',duration,lines:cues}]));
}else if(process.env.AFTERMATH_VOICE==='record'){
 console.log(JSON.stringify(aftermath));
}else{
const {films,reelById}=await import('../../dist/shrine/cinema-catalog.mjs');
if(process.env.AFTERMATH_VOICE==='mix'){
 console.log(JSON.stringify(mixAftermath(reelById)));
}else if(process.env.WINTER_VOICE){
 const {winterExchange,winterMix}=await import('./winter.mjs');
 console.log(JSON.stringify(process.env.WINTER_VOICE==='mix'?winterMix(reelById):winterExchange));
}else if(process.env.VARDA_VOICE){
 const {cityVoices}=await import('./varda.mjs');
 console.log(JSON.stringify(await cityVoices(process.env.VARDA_VOICE==='mix')));
}else
console.log(JSON.stringify(films.filter(f=>!winterFilms[f.id]&&!aftermath.some(a=>a.id===f.id)).map(f=>({
 id:f.id,duration:f.duration,lines:reelById(f.id).shots.filter(s=>s.caption).map(s=>({
  id:f.id+'-'+s.index,...s.caption,start:s.start,duration:s.duration
 }))
})),null,2));
}
