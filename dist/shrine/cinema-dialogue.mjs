// Each line starts on the same timeline as its caption. One small MP3 per
// scene keeps switching shots instantaneous after a single decode.
const key='fallow.cinema.english.1';
// Like the later score, support the callback-only WebKit implementation
// as well as contexts that return a Promise (some invoke both).
export function decodeRecording(context,bytes){
 return new Promise((ok,fail)=>context.decodeAudioData(bytes,ok,fail)?.then(ok,fail));
}
export function createDialogue(reel,now,changed){
 let enabled=true;
 try{enabled=localStorage.getItem(key)!=='off'}catch{}
 let ctx,track,source,target,request,disposed=false,missing=false;
 const update=()=>{if(!disposed)changed?.()};
 function silence(){
  if(!source)return;
  const old=source;source=null;
  old.onended=null;
  try{old.stop()}catch{}
  old.disconnect();
 }
 function quiet(){target=null;silence()}
 function sync(){
  silence();
  if(!enabled||!track||ctx.state!=='running'||!target||disposed||document.hidden)return;
  // Decoding and mobile audio unlock are asynchronous. Re-read the clock,
  // since the player could have paused, skipped or moved to another line.
  const at=Math.max(target.start,now());
  const remaining=Math.min(track.duration,target.start+target.duration)-at;
  if(!target.caption||remaining<=.006)return;
  const voice=source=ctx.createBufferSource();
  voice.buffer=track;voice.connect(ctx.destination);
  voice.onended=()=>{voice.disconnect();if(source===voice)source=null};
  voice.start(0,at,remaining);
 }
 function stateChange(){
  // Safari can report the running state both during the unlocking click
  // and in a later event. Don't restart an already playing syllable.
  if(!source||ctx.state!=='running')sync();
  update();
 }
 function prime(context){
  if(disposed||!enabled||!context)return;
  if(ctx!==context){
   ctx?.removeEventListener('statechange',stateChange);
   // A decode belonging to a closed context may never call back.
   request?.abort();request=null;
   ctx=context;ctx.addEventListener('statechange',stateChange);
  }
  if(request||track||missing)return;
  const ticket=request=new AbortController();
  fetch(new URL('./sound/dialogue/'+reel.id+'.mp3',import.meta.url),{signal:ticket.signal})
   .then(r=>{if(!r.ok)throw Error('Missing dialogue');return r.arrayBuffer()})
   .then(buf=>disposed||ticket!==request?null:decodeRecording(context,buf))
   .then(decoded=>{
    if(disposed||ticket!==request)return;
    track=decoded;request=null;sync();update();
   }).catch(()=>{
    if(!disposed&&ticket===request){request=null;missing=true;silence();update()}
   });
 }
 // A transient audio error is not a change to the player's preference.
 function retry(){if(enabled&&!disposed)missing=false}
 function toggle(){
  enabled=!enabled;
  if(enabled)missing=false;
  try{localStorage.setItem(key,enabled?'on':'off')}catch{}
  sync();update();
 }
 function stop(){
  disposed=true;request?.abort();quiet();track=null;
  ctx?.removeEventListener('statechange',stateChange);
 }
 return {get enabled(){return enabled},get state(){
  if(!enabled)return 'off';
  if(missing||!ctx||ctx.state==='closed')return 'unavailable';
  if(ctx.state!=='running')return 'blocked';
  return track?'ready':'loading';
 },prime,retry,toggle,quiet,stop,play(shot){target=shot;sync()}};
}
