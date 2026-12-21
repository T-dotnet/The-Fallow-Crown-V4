import {duration} from './cues.mjs';
import {recording} from './recording.mjs';
import {sourceRejected,completeTrack} from '../shrine/media-source.mjs';

// The mono performance and the stereo score (including Foley) both
// start at zero on the cue sheet. Neither is a looping ambience.
const voice='fallow.cinema.english.1';
const muteKey=v=>'fallow.prologue.'+v+'.sound';
function read(key){
 try{return localStorage.getItem(key)}catch{return null}
}
function ambience(v){
 if(v==='2')return read('fallow.v2.scene.sound')!=='off';
 try{return JSON.parse(read('fallow-crown:glassfen:shrine:v2:prefs'))?.sound!==false}
 catch{return true}
}
const clock=t=>Math.max(0,Math.min(duration,Number.isFinite(t)?t:0));

// One element per stem, retained across seeks and ordinary pauses. Only a
// failed request requires a fresh element. Mobile permission to play can
// belong to a particular element, so keep it through a blocked start.
function stem(file,volume,now,changed){
 const url=new URL('./'+file+'.mp3',import.meta.url).href;
 let node,state='idle',ticket=0,waitingSince=0,recoveredAt=-Infinity;
 let localURL,copy,latency=0,correction=-Infinity;
 function report(next){
  if(next!==state){state=next;changed()}
 }
 function rate(value){
  if(node.playbackRate!==value)try{node.playbackRate=value}catch{}
 }
 // Some file servers ignore Range, even when they have delivered the
 // complete MP3. A seek on that stream can hang forever at zero. Reuse
 // the unlocked element with a seekable copy only on those servers.
 async function localise(early=false){
  if(localURL||copy||!node)return;
  if(!early&&(!node.buffered?.length||node.buffered.end(0)<duration-.25))return;
  const request=copy=new AbortController();
  try{
   const data=await completeTrack(url,request.signal);
   if(copy!==request)return;
   localURL=URL.createObjectURL(data);
   const resume=state==='starting'||state==='running';
   pause();node.src=localURL;
   if(resume)start(false);
  }catch{
   if(request===copy)reject(null,ticket);
  }finally{if(request===copy)copy=null}
 }
 function streaming(){
  return node.seekable&&(!node.seekable.length||!node.seekable.end(0));
 }
 function align(force=false){
  if(!node||state==='failed'||node.readyState===0)return;
  const delta=now()-node.currentTime;
  if(streaming()){
   // Some streaming responses have an unknown duration forever, so a
   // chapter jump cannot wait for buffered.end() to reach the last cue.
   if(Math.abs(delta)>.07&&state!=='blocked')localise(node.readyState>=2&&Math.abs(delta)>.35);
   return;
  }
  const hard=Math.abs(delta)>.165&&Math.abs(now()-correction)>.65;
  if(force||hard&&!node.seeking&&node.readyState>=2){
   rate(1);
   // Keep explicit jumps exact. On recovery, allow for the decoder
   // preroll observed at the last playing event. Limit both the lead and
   // the rate of automatic seeking to avoid chopping up syllables.
   const lead=!force&&delta>0?latency:0;
   correction=force?-Infinity:now();
   if(Math.abs(delta)>.012)try{node.currentTime=clock(now()+lead)}catch{}
   return;
  }
  // Don't keep invalidating a seek on a slow connection. Once data is
  // flowing, use a gentle pitch-preserving correction for ordinary drift.
  if(node.seeking||node.readyState<2)return;
  if(Math.abs(delta)<.035)rate(1);
  else rate(1+Math.sign(delta)*(Math.abs(delta)>.095?.035:.021));
 }
 function pause(){
  ++ticket;
  if(node){
   try{node.pause()}catch{}
   rate(1);
  }
  if(state==='starting'||state==='running')state='idle';
  recoveredAt=-Infinity;
 }
 function release(){
  pause();
  copy?.abort();copy=null;
  if(!node)return;
  node.onerror=node.onloadedmetadata=node.onplaying=null;
  try{node.removeAttribute('src');node.load()}catch{}
  if(localURL)URL.revokeObjectURL(localURL);
  localURL=null;
  node=null;
 }
 function reject(error,id){
  if(id!==ticket)return;
  // The play promise and the media error can arrive in either order.
  // Both share one request. A failure on the local copy stays retryable.
  if(!localURL&&sourceRejected(node,error)&&(state==='starting'||state==='running')){
   localise(true);return;
  }
  const blocked=['NotAllowedError','SecurityError','AbortError'].includes(error?.name);
  pause();report(blocked?'blocked':'failed');
 }
 function open(){
  const audio=node=new Audio();
  audio.preload='auto';
  try{audio.volume=volume;audio.preservesPitch=true}catch{}
  audio.onloadedmetadata=()=>{if(audio===node)align(true)};
  audio.onplaying=()=>{
   if(audio!==node||state!=='starting'&&state!=='running')return;
   latency=Math.min(.11,Math.max(0,now()-audio.currentTime));
   align();
  };
  audio.onerror=()=>{if(audio===node&&state!=='blocked')reject(audio.error,ticket)};
  audio.src=url;
 }
 function start(gesture){
  if(state==='blocked'||state==='failed'){
   if(!gesture)return;
   if(state==='failed')release();
  }else if(state==='running'||state==='starting'&&!gesture){
   align(true);return;
  }
  const id=++ticket;
  waitingSince=now();
  report('starting');
  try{
   if(!node)open();
   if(id!==ticket)return;
   align(true);
   // Call play synchronously for BOTH elements in the initiating click.
   // The result can arrive after a pause, another seek or a new attempt.
   Promise.resolve(node.play()).then(()=>{
    if(id!==ticket)return;
    state='running';align();
   },error=>reject(error,id));
  }catch(error){reject(error,id)}
 }
 function sync(){
  if(state==='idle'){start(false);return}
  if(state!=='running'&&state!=='starting')return;
  if(state==='starting'||node.readyState<2||node.seeking){
   if(streaming())localise();
   if(now()-waitingSince>8)reject(null,ticket);
   return;
  }
  waitingSince=now();
  if(node.paused){
   if(node.ended&&duration-now()<.18)return;
   // An incoming call or device change can stop a single track. Avoid
   // fighting for the audio session if the phone keeps refusing it.
   if(Math.abs(now()-recoveredAt)<1){reject({name:'NotAllowedError'},ticket);return}
   recoveredAt=now();state='idle';start(false);
  }else align();
 }
 return {start,pause,release,sync,seek(){waitingSince=now();align(true)},get state(){return state}};
}

export function createSound({edition='2',onChange}={}){
 const v=String(edition)==='1'?'1':'2',key=muteKey(v);
 const saved=read(key),english=read(voice)!=='off',score=ambience(v);
 let enabled=saved==='on'||saved!=='off'&&(english||score);
 let blocked=false,failed=false,disposed=false,playing=false,time=0;
 const stems=[],now=()=>time;
 function notify(force=false){
  if(disposed)return;
  const b=enabled&&stems.some(s=>s.state==='blocked');
  const f=enabled&&stems.some(s=>s.state==='failed');
  if(!force&&b===blocked&&f===failed)return;
  blocked=b;failed=f;
  onChange?.({enabled,blocked,failed});
 }
 const files=[];
 // Leave dialogue last if an older device only grants one audio session.
 if(score||!english)files.push(['music',.88]);
 if(english||!score)files.push(['prologue',.94]);
 function prepare(){
  if(stems.length)return;
  const decoded=recording(files,now,notify);
  if(decoded)stems.push(decoded);
  else for(const [file,volume] of files)stems.push(stem(file,volume,now,notify));
 }

 function pause(){
  playing=false;
  for(const s of stems)s.pause();
 }
 function play(t,gesture=false){
  if(disposed)return;
  time=clock(t);
  if(time>=duration){pause();return}
  playing=true;
  if(enabled){prepare();for(const s of stems)s.start(gesture)}
 }
 function seek(t){
  if(disposed)return;
  time=clock(t);
  if(time>=duration)pause();
  for(const s of stems)s.seek();
 }
 function sync(t,running){
  if(disposed)return;
  const target=clock(t);
  if(!running||target>=duration){
   if(playing)pause();
   if(target!==time)seek(target);
   return;
  }
  if(!playing){play(target);return}
  const jumped=Math.abs(target-time)>.35;
  time=target;
  if(enabled)for(const s of stems)jumped&&!s.decoded?s.seek():s.sync();
 }
 function toggle(t,running){
  if(disposed)return;
  enabled=!enabled;
  try{localStorage.setItem(key,enabled?'on':'off')}catch{}
  if(!enabled)pause();
  else if(running)play(t,true);
  else seek(t);
  notify(true);
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  for(const s of stems)s.release();
 }
 return {play,pause,seek,sync,toggle,dispose,get enabled(){return enabled},
  get blocked(){return blocked},get failed(){return failed},
  get preparing(){return enabled&&stems.some(s=>s.preparing)}};
}
