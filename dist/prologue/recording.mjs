import {decodeRecording} from '../shrine/cinema-dialogue.mjs';

// WebKit may reject a progressive MP3 when a host ignores byte ranges,
// or expose only the already-played seconds to the chapter slider. Each
// recording is short enough to decode once, at the score's native rate.
// The film clock owns every edit. Starting a new source seeks a decoded
// buffer without another network request or another permission prompt.
export function recording(files,now,changed){
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
 if(!Audio)return null;
 let context;
 try{context=new Audio({sampleRate:32000})}catch{return null}
 let state='idle',active=false,disposed=false,ticket=0,started=0,alarm;
 const tracks=files.map(([file,volume])=>({file,volume}));
 function report(value){
  if(state!==value){state=value;changed()}
 }
 function silence(){
  for(const track of tracks){
   if(!track.source)continue;
   try{track.source.stop()}catch{}
   track.source.disconnect();track.source=null;
  }
 }
 function align(join=false){
  if(!join)silence();
  if(!active||disposed||context.state!=='running')return;
  const when=context.currentTime,at=join?Math.max(0,when-started):now();
  if(!join)started=when-at;
  for(const track of tracks){
   if(track.source||!track.buffer||at>=track.buffer.duration)continue;
   const source=context.createBufferSource();
   source.buffer=track.buffer;source.connect(track.gain);
   source.start(when,at);track.source=source;
  }
 }
 function settle(proceed=false){
  if(!active||disposed||context.state!=='running'||state!=='starting'&&state!=='running')return;
  const pending=tracks.some(t=>t.loading);
  if(pending&&!proceed&&state==='starting')return;
  if(!pending)clearTimeout(alarm);
  // A late score joins on the voice's device clock. Restarting the voice
  // here would clip a syllable, especially just after a chapter jump.
  try{align(state==='running');report(pending||tracks.every(t=>t.buffer)?'running':'failed')}
  catch{silence();report('failed')}
 }
 async function load(track){
  if(track.buffer||track.loading)return;
  const controller=track.loading=new AbortController();
  track.receiving=false;
  track.decoding=false;
  try{
   const url=new URL('./'+track.file+'.mp3',import.meta.url);
   const response=await fetch(url,{signal:controller.signal});
   if(track.loading!==controller)return;
   if(!response.ok||response.status===206)throw Error('No recording');
   track.receiving=true;
   const bytes=await response.arrayBuffer();
   if(track.loading!==controller)return;
   track.decoding=true;
   const buffer=await decodeRecording(context,bytes);
   if(track.loading!==controller)return;
   track.gain=context.createGain();
   track.gain.gain.value=track.volume;track.gain.connect(context.destination);
   track.buffer=buffer;
  }catch{
   // A failed stem leaves the other one audible and the subtitles intact.
  }finally{
   if(track.loading===controller){track.loading=null;settle()}
  }
 }
 function cancelLoads(stalledOnly=false){
  for(const track of tracks){
   if(stalledOnly&&track.receiving)continue;
   track.loading?.abort();track.loading=null;
  }
 }
 function pause(){
  active=false;ticket++;clearTimeout(alarm);silence();
  if(state==='starting'||state==='running')report('idle');
 }
 function start(gesture){
  if(disposed||!gesture&&state==='blocked')return;
  if(!gesture&&state==='failed'){
   // Resume only the available tracks. Let the player decide when to retry.
   if(context.state!=='running'){report('blocked');return}
   active=true;align();return;
  }
  if(active&&state==='running'){align();return}
  if(!gesture&&context.state!=='running'&&context.currentTime===0){
   report('blocked');return;
  }
  const id=++ticket;
  silence();
  active=true;clearTimeout(alarm);report('starting');
  const blocked=()=>{
   if(id!==ticket||disposed)return;
   pause();report('blocked');
  };
  const ready=()=>{
   if(id!==ticket||disposed)return;
   if(context.state!=='running')return blocked();
   for(const track of tracks)load(track);
   settle();
  };
  function continueFilm(){
   if(id!==ticket||disposed)return;
   if(context.state!=='running')return blocked();
   if(tracks.some(t=>t.loading)){
    // Once the film is moving, bound the remaining work without holding
    // the picture. A genuinely stalled track can still be retried.
    alarm=setTimeout(()=>{
     if(id!==ticket||disposed)return;
     if(context.state!=='running')return blocked();
     cancelLoads();settle();
    },18000);
   }
   settle(true);
  }
  alarm=setTimeout(()=>{
   if(id!==ticket||disposed)return;
   if(context.state!=='running')return blocked();
   // WebKit can finish both downloads in under a second, then spend much
   // longer decoding while the first 3D shot compiles. Only time out an
   // unanswered request. Give already downloaded dialogue a little more
   // time to make the first line, without waiting indefinitely for music.
   cancelLoads(true);
   if(tracks.some(t=>t.loading&&t.decoding&&t.file==='prologue')){
    alarm=setTimeout(continueFilm,5500);
   }else continueFilm();
  },8500);
  // Resume in the original tap, before the first asynchronous fetch.
  if(context.state==='running')ready();
  else try{Promise.resolve(context.resume()).then(ready,blocked)}catch{blocked()}
 }
 function sync(){
  if(!active||state==='starting')return;
  if(context.state!=='running'){pause();report('blocked');return}
  if(Math.abs(context.currentTime-started-now())>.22)align();
 }
 function release(){
  disposed=true;pause();cancelLoads();
  for(const track of tracks){track.gain?.disconnect();track.buffer=null}
  try{context.close()?.catch(()=>{})}catch{}
 }
 return {start,pause,release,sync,seek(){if(state!=='starting')align()},
  get state(){return state},decoded:true,get preparing(){return active&&state==='starting'}};
}
