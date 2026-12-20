import {createDialogue,decodeRecording} from './cinema-dialogue.mjs';
// The score's D–A–F–E♭–D phrase is played on struck glass over a pair of
// breathing reeds. The second act starts with the same notes in reverse.
// The player's own sound bank supplies water, cloth, the weapons and bells.
const theme=[50,57,53,51,50],hz=n=>440*Math.pow(2,(n-69)/12);
export function createScore(reel,{audio,prefs,onSound},now,notify){
 const speech=createDialogue(reel,now,notify);
 let enabled=prefs?.sound===true,ctx,mix,bus,current,loading=false,stopped=false;
 const notes=reel.act===1?theme:[...theme].reverse();
 const samples=new Map(),lattice=new Set(reel.shots.map(s=>s.cue).filter(Boolean));
 const routes=['ambient',...lattice];
 function prime(){
  if((!enabled&&!speech.enabled)||stopped||document.hidden)return;
  if(!ctx||ctx.state==='closed'){
   ctx?.removeEventListener('statechange',recoverMusic);
   quietMusic();
   loading=false;
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   try{
    ctx=new Audio();
    mix=ctx.createGain();mix.gain.value=.78;mix.connect(ctx.destination);
    ctx.addEventListener('statechange',recoverMusic);
   }catch{ctx=null;return}
  }
  if(['suspended','interrupted'].includes(ctx.state)){
   try{ctx.resume()?.catch(()=>{})}catch{}
  }
  speech.prime(ctx);
  if(!enabled||loading)return;
  loading=true;
  const decoder=ctx;
  for(const name of routes){
   if(samples.has(name))continue;
   fetch(new URL('./sound/'+name+'.mp3',import.meta.url)).then(r=>r.arrayBuffer()).then(raw=>
    stopped||decoder!==ctx?null:decodeRecording(decoder,raw)).then(voice=>{
     if(voice&&!stopped&&decoder===ctx)samples.set(name,voice);
    }).catch(()=>{});
  }
 }
 function tone(note,delay,length,amplitude,attack=.011,ratio=1){
  const at=ctx.currentTime+delay;
  const gain=ctx.createGain(),o=ctx.createOscillator();
  const pitch=hz(note)*ratio;
  o.frequency.setValueAtTime(pitch*1.003,at);
  o.frequency.exponentialRampToValueAtTime(pitch,at+.139);
  gain.gain.setValueAtTime(.00001,at);
  gain.gain.exponentialRampToValueAtTime(amplitude,at+attack);
  gain.gain.exponentialRampToValueAtTime(.00001,at+length);
  o.connect(gain);gain.connect(bus);
  o.start(at);o.stop(at+length+.02);
 }
 function sample(name,delay,level,offset,limit){
  const clip=samples.get(name);
  if(!clip||clip.duration<offset)return;
  const voice=ctx.createBufferSource(),gain=ctx.createGain();
  voice.buffer=clip;gain.gain.value=level;
  voice.connect(gain);gain.connect(bus);voice.start(ctx.currentTime+delay,offset,limit);
 }
 function quietMusic(){
  if(!bus)return;
  const old=bus;bus=null;
  if(ctx.state!=='running'){old.disconnect();return}
  old.gain.setTargetAtTime(0,ctx.currentTime,.015);
  setTimeout(()=>old.disconnect(),94);
 }
 function play(shot,elapsed=0){
  current=shot;
  quietMusic();
  speech.play(shot);
  music(shot,elapsed);
 }
 function recoverMusic(){
  // An interrupted device freezes its audio clock while the caption can
  // continue. Rejoin the visible line without replaying the old chord.
  if(ctx.state!=='running')quietMusic();
  else if(current&&!bus)music(current,Math.max(0,now()-current.start));
 }
 function music(shot,elapsed){
  if(!enabled||ctx?.state!=='running'||stopped||document.hidden||elapsed>=shot.duration)return;
  const length=shot.duration-elapsed,note=notes[shot.index%notes.length];
  bus=ctx.createGain();bus.gain.value=1;bus.connect(mix);
  sample('ambient',0,.23,(shot.start+elapsed)%24,length+.15);
  const effect=shot.cue;
  if(effect&&elapsed<.5){
   const impact=shot.relic==='warning'?1.19:shot.machine==='ruin'?0:
    ['slam','incense','toll','judgment'].includes(effect)?.46*(length-2.1):.05;
   sample(effect,Math.max(0,impact),effect==='ruin'?.46:.39,0,length+.18);
  }
  const bass=reel.phase==='out'?38:reel.act===1?38:33;
  const evening=shot.relic==='watch'||shot.relic==='sink';
  for(const pitch of [bass,bass+12,bass+19]){
   tone(pitch,0,length+2,.045,.65);
   tone(pitch,.027,length+2,.028,.79,1.005);
  }
  if(elapsed>.4||evening)return;
  const chime=(n,at,level)=>{
   for(const [f,v] of [[1,1],[2.007,.39],[3.16,.17],[4.12,.06]]){
    tone(n,at,Math.max(.63,4.29/f),level*v,.012,f);
   }
  };
  chime(note+12,.027,.083);
  if(length>3.1)chime(note+19,1.025,.036);
  if(shot.relic==='sign'){
   chime(65,1.85,.039);chime(63,2.38,.043);chime(62,3.04,.063);
  }
 }
 function toggle(){
  enabled=!enabled;
  if(!enabled)quietMusic();
  onSound?.(enabled);audio?.setEnabled(false);prime();
 }
 function stop(){
  if(stopped)return;
  stopped=true;current=null;quietMusic();speech.stop();samples.clear();
  ctx?.removeEventListener('statechange',recoverMusic);
  if(ctx)setTimeout(()=>ctx.close().catch(()=>{}),121);
  audio?.setEnabled(enabled);
 }
 audio?.setEnabled(false);prime();
 return {prime,toggle,play,quiet(){current=null;quietMusic();speech.quiet()},speech,stop,get enabled(){return enabled}};
}
