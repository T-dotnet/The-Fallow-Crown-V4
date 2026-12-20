// The first number identifies a shot. The second is the point in that
// shot at which the sound lands. This keeps the bell on Petar’s hammer
// even when a new recording changes the length of the exchange.
export const impact=.68;
const scores={
 'heroic-quarry-in':[[0,.44,'earth'],[1,.51,'plank',.17,.71],[4,.3,'ruin',.24,.81],[6,.76,'slam',.24,.95]],
 'heroic-quarry-out':[[0,.63,'earth'],[1,.54,'toll',.19,.67],[5,.49,'beacon',.26,.75]],
 'heroic-rimeway-in':[[0,.53,'frost'],[2,.44,'skate'],[3,.31,'toll',.22,1.41],[5,.68,'frost',.16,.83]],
 'heroic-rimeway-out':[[0,.65,'break'],[3,.78,'toll',.15,1.71],[4,.42,'beacon',.21,1.16],[6,.68,'hoof',.15,.84]],
 'heroic-stormlift-in':[[0,.41,'weather'],[1,.72,'charge',.17,.82],[3,.22,'lightning',.26],[6,.7,'break',.13]],
 'heroic-stormlift-out':[[0,.55,'ruin'],[3,.4,'beacon',.21,1.16],[5,.56,'charge',.18],[6,.61,'weather',.14]],
 'heroic-daybreak-in':[[0,.33,'weather',.25,.78],[1,.74,'toll',.19,.74],[2,.57,'beacon',.21,1.2],
  [5,.84,'charge',.28,.6],[6,.16,'earth',.29,.83],[6,.75,'ruin',.35,.67],[7,.41,'judgment',.14,.6],
  [8,.32,'wade',.2,.69],[9,.8,'toll',.23,.86]],
 'heroic-daybreak-out':[[0,.3,'break',.25,.67],[1,.68,'earth',.19,.68],[2,.61,'beacon',.26,.76],
  [5,.56,'plank',.17,1.19],[5,.69,'plank',.17,1.19],[8,.29,'weather',.19,.85],[8,.86,'toll',.18,1.04]],
 'quarry-prelude':[[0,.44,'earth'],[2,.63,'weather'],[6,.23,'toll',.19,.84]],
 'quarry-in':[[0,.48,'earth'],[3,.72,'plank'],[5,.74,'slam',.18]],
 'quarry-out':[[0,.56,'ruin'],[1,.76,'beacon',.21,.82]],
 'rimeway-in':[[0,.45,'frost'],[1,.63,'plank'],[1,.71,'plank'],[3,.63,'plank',.2,.83]],
 'rimeway-out':[[0,.42,'skate'],[1,.49,'skate'],[1,.55,'skate',.17,1.14]],
 'stormlift-in':[[0,.51,'lightning'],[3,.52,'weather'],[5,.65,'guard']],
 'stormlift-out':[[0,.49,'charge'],[3,.28,'arrow',.14,.86],[5,.77,'beacon',.21]],
 'firebird-in':[[0,.55,'ember'],[2,.46,'weather'],[5,.84,'break'],[7,.63,'toll',.19,.87]],
 'firebird-out':[[0,.6,'toll',.27,.87],[3,.65,'guard'],[5,.68,'plank'],
  [6,impact,'bash',.36],[6,impact,'toll',.54,.9],[7,.18,'beacon',.16],[10,.72,'wade']],
 'rampart-prelude':[[0,.4,'wade'],[3,.71,'weather'],[4,.35,'guard'],[7,.7,'plank']],
 'rampart-in':[[0,.51,'hoof'],[1,.76,'guard'],[6,.68,'earth']],
 'rampart-out':[[0,.54,'ruin'],[3,.51,'weather'],[7,.13,'plank']],
 'seedvault-in':[[0,.52,'wade'],[1,.58,'plank'],[5,.65,'weather']],
 'seedvault-out':[[0,.44,'plank'],[4,.62,'wade'],[6,.75,'lantern']],
 'daybreak-in':[[0,.58,'lightning'],[4,.69,'ruin'],[7,.68,'bash'],[8,.72,'guard']],
 'daybreak-out':[[0,.54,'ruin'],[3,.53,'weather'],[5,.71,'wade'],[8,.53,'plank'],[10,.59,'lantern']],
 'kiln-in':[[0,.51,'earth'],[1,.63,'plank'],[1,.71,'plank'],[1,.79,'plank']],
 'kiln-out':[[0,.41,'weather'],[2,.76,'guard']],
 'mooring-in':[[0,.53,'wade'],[1,.68,'plank']],
 'mooring-out':[[0,.41,'plank'],[2,.72,'lantern']],
 'daybreak-epilogue':[[0,.55,'weather'],[3,.15,'plank'],[7,.79,'earth'],[8,.78,'break',.23,.89],
  [9,.61,'toll',.32,1.16],[10,.52,'wade'],[13,.6,'lantern'],[14,.26,'plank'],[16,.74,'guard',.16],
  [20,.73,'plank',.28,.82],[21,.62,'beacon',.24,1.1]]
};
// Peak positions measured on the decoded samples in 20 ms windows.
// Leave the full decay in place, even when the picture cuts away.
const contact={bash:.75,arrow:.73,charge:.73,lightning:1.15,frost:.93,ember:.81,beacon:1.07,
 slam:.89,toll:1.09,ruin:1.77,earth:.13,weather:.65,plank:.15,skate:.15,guard:.25,
 break:.03,wade:.15,hoof:.13,lantern:.49,judgment:1.12};
const file=key=>new URL('../shrine/sound/'+key+'.mp3',import.meta.url).href;
export function filmCues(plan){
 const id=plan.filmId??plan.id+(plan.ending?'-out':'-in');
 return (scores[id]||[]).map(([index,p,key,level=.22,rate=1])=>{
  const shot=plan.shots[index];
  const hit=shot.start+p*shot.duration;
  const start=hit-contact[key]/rate;
  return {key,url:file(key),at:Math.max(0,start),trim:Math.max(0,-start),hit,level,rate};
 });
}

// One source per recording. A new playhead schedules only what is left in
// the scene, including the tail of a bell that began before the seek.
export function soundtrack(plan,sound,read,notify,signal,edition){
 const key='fallow.cinema.english.1',ambience='fallow.varda.'+edition+'.ambience';
 const buffers=new Map(),pending=new Set(),missing=new Set(),mix=new Map();
 const cues=filmCues(plan),coda=plan.filmId==='daybreak-epilogue';
 const bars=plan.ending?41:plan.chapter.act===4?7:22;
 const beds=[{url:file('music'),level:.115,seconds:90,offset:coda?60:bars},{url:file('ambient'),level:coda?.062:.146,seconds:30,offset:bars}];
 let ctx,voice,spoken=true,failed=false;
 try{
  spoken=localStorage.getItem(key)!=='off';
  const stored=localStorage.getItem(ambience);
  if(stored==='off')sound=false;
 }catch{}
 function stop(source){
  if(source){try{source.stop()}catch{}source.disconnect()}
 }
 function silence(){for(const source of mix.values())stop(source);mix.clear()}
 function quiet(){stop(voice);voice=null;silence()}
 function source(track,offset,channel,delay=0){
  const node=ctx.createBufferSource();
  node.buffer=track;
  if(channel){
   const gain=ctx.createGain(),now=ctx.currentTime;
   gain.gain.value=channel.level;
   node.connect(gain);gain.connect(ctx.destination);
   node.onended=()=>gain.disconnect();
   node.loop=channel.offset!==undefined;
   if(channel.rate)node.playbackRate.value=channel.rate;
   if(node.loop){
    // Use the same gapless loop boundaries as the field score.
    node.loopStart=Math.max(0,Math.min(track.duration-channel.seconds,1105/32000));
    node.loopEnd=Math.min(track.duration,node.loopStart+channel.seconds);
    offset=node.loopStart+offset%(node.loopEnd-node.loopStart);
   }
   if(node.loop&&gain.gain.linearRampToValueAtTime){
    const left=plan.duration-read().time,end=now+left,level=channel.level;
    const fade=coda?2.3:.87;
    gain.gain.setValueAtTime(level*Math.min(1,left/fade),now);
    if(left>fade)gain.gain.setValueAtTime(level,end-fade);
    gain.gain.linearRampToValueAtTime(0,end);
   }
  }else node.connect(ctx.destination);
  node.start(delay?ctx.currentTime+delay:0,offset);
  return node;
 }
 function sync(reset=false){
  if(signal.aborted)return;
  const requested=read().shot.clip?.url??plan.shots[1].clip.url;
  const state=!spoken?'off':failed||ctx?.state==='closed'||missing.has(requested)?'unavailable':
   ctx?.state!=='running'?'blocked':buffers.has(requested)?'ready':'loading';
  notify(state,sound);
  // A retry can restore the first frame of a line during notification.
  const {playing,shot,time}=read(),url=shot.clip?.url;
  if(!playing||ctx?.state!=='running'){quiet();return}
  if(reset||!sound)silence();
  if(sound){
   for(const bed of beds){
    const track=buffers.get(bed.url);
    if(track&&!mix.has(bed))mix.set(bed,source(track,bed.offset+time,bed));
   }
   for(const cue of cues){
    const track=buffers.get(cue.url);
    if(!track||mix.has(cue))continue;
    const elapsed=(time-cue.at+cue.trim)*cue.rate;
    if(elapsed<track.duration)mix.set(cue,source(track,Math.max(0,elapsed),cue,Math.max(0,cue.at-time)));
   }
  }
  if(reset||!spoken||voice?.buffer!==buffers.get(url)){stop(voice);voice=null}
  const track=buffers.get(url);
  if(spoken&&track&&!voice&&time-shot.start<track.duration)voice=source(track,Math.max(0,time-shot.start));
 }
 async function load(url){
  if(pending.has(url)||buffers.has(url)||missing.has(url))return;
  const decoder=ctx;
  pending.add(url);
  try{
   const r=await fetch(url,{signal});
   if(!r.ok)throw Error('Missing audio');
   const data=await r.arrayBuffer();
   if(signal.aborted||ctx!==decoder)return;
   // Older WebKit devices expose only the callback form.
   const buffer=await new Promise((ok,fail)=>decoder.decodeAudioData(data,ok,fail)?.then(ok,fail));
   if(signal.aborted||ctx!==decoder)return;
   buffers.set(url,buffer);
  }catch{
   if(signal.aborted||ctx!==decoder)return;
   missing.add(url);
  }
  pending.delete(url);sync();
 }
 function prime(){
  if(signal.aborted)return;
  if(!spoken&&!sound){sync();return}
  if(!ctx||ctx.state==='closed'){
   // A closed device can abandon a pending decode. Keep finished tracks
   // and let the next context retry only the outstanding recordings.
   if(ctx){ctx.onstatechange=null;quiet();pending.clear()}
   try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    ctx=new Audio();failed=false;
    ctx.onstatechange=()=>sync();
   }catch{ctx=null;failed=true;sync();return}
  }
  if(ctx.state!=='running'){
   try{ctx.resume()?.catch(()=>{})}catch{}
  }
  if(spoken)for(const s of plan.shots)if(s.clip)load(s.clip.url);
  if(sound)for(const {url} of [...beds,...cues])load(url);
  sync();
 }
 signal.addEventListener('abort',()=>{
  quiet();buffers.clear();
  if(ctx){ctx.onstatechange=null;ctx.close()?.catch(()=>{})}
 },{once:true});
 function retry(){
  if(!spoken||signal.aborted)return;
  for(const s of plan.shots)if(s.clip)missing.delete(s.clip.url);
  prime();
 }
 return {sync,prime,retry,quiet,toggle(keyName){
  if(keyName==='voice'){
   spoken=!spoken;
   try{localStorage.setItem(key,spoken?'on':'off')}catch{}
   if(spoken)return retry();
  }else if(keyName==='sound'){
   sound=!sound;
   try{localStorage.setItem(ambience,sound?'on':'off')}catch{}
   if(sound)for(const {url} of [...beds,...cues])missing.delete(url);
  }
  prime();
 }};
}
