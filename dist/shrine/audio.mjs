// No downloads or AudioContext until the player turns on sound.
import {bell,cell,mapId} from './board.mjs';
import {wet} from './encounter.mjs';
import {footfalls} from './director.mjs';
import {rite} from './callings.mjs';

const bellAttacks={slam:1.86,incense:2.12,toll:2.24,judgment:2.36};
const bellEffects={...bellAttacks,ruin:3.4,break:1};
const breakRate={hammer:.84,censer:1.054,halo:1.18,heart:.926};
export const cueSeconds = Object.freeze({
  ...bellEffects,vesna:5.8,'vesna-fast':2.9,
  move:.37, 'enemy-move':.37, plank:.37, skate:.37, wade:.37, hoof:.37, earth:.37, powder:.37,
  'arrow-fast':.79,'counter-fast':.94,
  jump:1.26, strike:1.45, bash:1.51,
  lightning:2.08, frost:1.86, ember:1.73, lantern:1, guard:1, beacon:2.28,
  charge:1.52, spear:1.59, arrow:1.58, parry:1.62, dodge:1.35, counter:1.88,
  burn:1, poison:1, weather:1, defeat:1, win:1, loss:1, select:1, confirm:1, cancel:1
});
const loopSeconds = {music:90, ambient:30};
const ui = new Set(['select','confirm','cancel']);
const footsteps=new Set(['move','enemy-move','plank','skate','wade','hoof','earth','powder']);
const contactCues=new Set(['strike','spear','bash','charge','counter','parry','arrow','jump',
  'lightning','ember','frost','lantern','beacon']);
export const preloadCues = Object.freeze(['music','ambient','select','confirm','move','enemy-move','strike','lightning',
  ...(bell?['slam','incense','toll','judgment','break','ruin']:[]),
  'spear','arrow','cancel','guard','plank','charge','parry','counter','dodge','bash','jump','ember','frost','skate','wade',
  'lantern','burn','poison','weather','beacon','defeat','win','loss','vesna','vesna-fast',
  'hoof','earth','powder','counter-fast','arrow-fast']);
const aliases = {spit:'arrow','enemy-burn':'burn','enemy-strike':'spear',death:'defeat',
  lunge:'strike',rally:'lantern',renew:'lantern',tempest:'lightning',sunburst:'ember',sanctuary:'beacon'};
const decibels = x => Math.pow(10,x/20);

// Shared by the live player and the offline video mixer. Use the event's snapshot
// so the end of a round cannot change what was underfoot during the previous turn.
export function pathCues(event){
  const kind=event.kind || event.key;
  if((kind!=='move'&&kind!=='enemy-move')||!Array.isArray(event.path))return [];
  const frame=event.frame || event;
  const surface={ice:frame.ice||{},turn:frame.turn,road:frame.road,boss:frame.boss};
  return event.path.slice(1,17).map(id=>{
    if(surface.ice[id])return 'skate';
    if(wet(surface,id))return 'wade';
    return cell(id)?.kind==='='?'plank':kind;
  });
}

// effects.py places every heel transient 117ms into its recording. The
// pre-roll is a scuff or a splash. Trim it on a quick step, never the hit.
const footAt=.117;
const voicesByBoot={
  mara:[.966,1.04],guard:[.91,1.06],smith:[.928,1.06],mire:[.863,1.13],
  archer:[1.08,.86],extra:[1.049,.93],mage:[1.093,.79],healer:[1.116,.78],
  scout:[1.031,.9],thorn:[.958,1.047]
};
const variations=[.979,1.027,.968,1.013,1.042,.994];
const heavy=new Set(['mara','mire','guard','smith']);
function walkingCues(event,seconds,surfaces){
  const actor=event.actor;
  const marks=footfalls(event,seconds);
  if(!marks.length)return [];
  const [pitch,level]=voicesByBoot[actor]||[1,1];
  const reduced=event.reduced||seconds===.255;
  const hits=reduced?[{...marks.at(-1),time:(seconds||.255)*.57}]:marks;
  const turn=event.frame?.turn||event.turn||1;
  return hits.map(({time,index,stair,landing},i)=>{
    const tile=cell(event.path[index+1]),surface=surfaces[index];
    let key=surface;
    if(surface==='move'||surface==='enemy-move'){
      const soft=tile.kind==='r'||tile.kind==='.'&&['furrow','orchard','honey'].includes(mapId);
      key=actor==='thorn'?'hoof':mapId==='scales'&&tile.kind==='.'?'powder':
        soft?'earth':heavy.has(actor)?'enemy-move':'move';
    }else if(actor==='thorn'&&i%2&&!landing)key='hoof';
    const variation=variations[(i+turn+actor.length)%variations.length];
    const rate=pitch*variation*(landing?.973:stair?1.048:1);
    const gain=level*(landing?1.086:stair?.79:i%2?.857:.978)*(reduced?.81:1);
    const shift=time-footAt/rate;
    return {key,duration:cueSeconds.move,rate,gain,
      delay:Math.max(0,shift),offset:Math.max(0,-shift*rate)};
  });
}

// Keep the attack on the same frame at full speed, 2× and with a longer
// fatal follow-through. Two-point performances need both musical accents
// in time, so use their short recordings when the battle runs at 2×.
function impactCue(name,duration){
  const paired=name==='arrow'||name==='counter';
  const key=paired&&duration<cueSeconds[name]*.72?name+'-fast':name;
  const nominal=cueSeconds[key];
  const rate=Math.max(.76,Math.min(1.31,nominal/duration));
  const shift=(key==='jump'?.76:.46)*(duration-nominal/rate);
  return {key,duration,rate,delay:Math.max(0,shift),offset:Math.max(0,-shift*rate)};
}

// Schedule the same layers for the Web Audio player and tools/score/mix.py.
// Delay is measured on the animation timeline. Offset is measured inside
// the sample, before retuning. This keeps the bell near its concert pitch
// even when a short dodge interrupts the longer warning movement.
export function eventCues(event,seconds){
  if(!event)return [];
  const order=event.kind||event.key;
  const input=order==='reedshot'?'arrow':order==='sunpike'?'spear':rite(order)?.motion||order;
  // Full and fast performances have the same concert pitch. Reduced
  // motion resolves in a quarter second, so leave a single glass note.
  const harvest=input==='harvest';
  if((harvest||input==='vesna')&&seconds>0&&seconds<.5)return [{key:'select',duration:seconds,gain:.81}];
  const key=harvest?'bash':input==='vesna'&&seconds>0&&seconds<4.35?'vesna-fast':aliases[input]||input;
  const steps=pathCues(event);
  if(steps.length){
    if(event.actor){
      const cues=walkingCues(event,seconds,steps);
      if(cues.length)return cues;
    }
    // Older film manifests have a tile list but no actor or gait.
    const spacing=seconds>0?seconds/steps.length:cueSeconds.move;
    return steps.map((key,i)=>({key,duration:cueSeconds.move,delay:i*spacing}));
  }
  const duration=seconds>0?seconds:harvest?5.4:key==='defeat'?1.85:cueSeconds[key]||1;
  const layers=[];
  // A small lamp answers the raised sword. The two larger bronze notes
  // share the instant the sickle lands at both editions' fast settings.
  if(harvest)layers.push({key:'lantern',duration:1,gain:.58,rate:.865},
    {...impactCue('beacon',duration),gain:.741,linked:true});
  const reaction=['parry','counter','dodge'].includes(key)&&Object.hasOwn(bellAttacks,event.attack);
  const attack=reaction?event.attack:key;
  if(Object.hasOwn(bellAttacks,attack)){
    const nominal=cueSeconds[attack];
    const rate=Math.max(.94,Math.min(1.06,nominal/duration));
    const shift=.46*(duration-nominal/rate);
    layers.push({key:attack,duration,rate,delay:Math.max(0,shift),offset:Math.max(0,-shift*rate),
      gain:reaction ? .72 : 1,linked:reaction});
  }
  const cue=contactCues.has(key)?impactCue(key,duration):{key,duration};
  if(reaction)layers.push({...cue,gain:.84});
  else if(!Object.hasOwn(bellAttacks,key)&&key!=='defeat')layers.push(cue);

  const down=event.defeated||[];
  const broken=down.filter(id=>Object.hasOwn(breakRate,id));
  // A single tempest can break more than one seal. Stagger the shards and
  // soften their combined transient, preserving the original weapon sound.
  broken.forEach((id,i)=>{
    const strike=key==='counter'&&id===event.attacker ? .61 : .46;
    layers.push({key:'break',duration:1,delay:duration*strike+i*.053,
      rate:breakRate[id],gain:.89/Math.sqrt(broken.length),linked:true});
  });
  const fallen=down.filter(id=>!Object.hasOwn(breakRate,id));
  if(key==='defeat'||fallen.length){
    // When a counter kills both fighters, Mara falls on the inbound blow.
    const strike=key==='counter'&&fallen.includes(event.attacker) ? .61 : .46;
    const left=duration*(1-strike);
    const rate=Math.max(.76,Math.min(1.45,1/left));
    const shift=duration*strike+.785*(left-1/rate);
    layers.push({key:'defeat',duration:left,delay:Math.max(0,shift),offset:Math.max(0,-shift*rate),
      gain:.9,rate,linked:true});
  }
  return layers;
}

export function createAudio(){
  let ctx, bus, musicBus, active=false, enabled=false, lastUI=-1, step=0;
  let generation=0, take=0, passage=0, loading=false, bound=false;
  const actions=new Map(), pendingFeet=new Map();
  const buffers=new Map(), voices=new Set(), beds=new Map(), positions=new Map();
  const wanted=()=>enabled && active && !document.hidden;
  function load(key) {
    if(!buffers.has(key)){
      const url=new URL('./sound/'+key+'.mp3',import.meta.url), decoder=ctx;
      const promise=fetch(url).then(response=>{
        if(!response.ok)throw Error('Sound unavailable');
        return response.arrayBuffer();
      }).then(data=>decoder.decodeAudioData(data)).catch(()=>{
        // Muting one missing cue must never stop the battle.
        if(buffers.get(key)===promise)buffers.delete(key);
        return null;
      });
      buffers.set(key,promise);
    }
    return buffers.get(key);
  }
  async function warm(){
    if(loading)return;
    loading=true;
    let next=0;
    async function worker(){
      while(next<preloadCues.length&&enabled)await load(preloadCues[next++]);
    }
    await Promise.all([worker(),worker(),worker()]);
    loading=false;
  }
  function ramp(param,target,seconds){
    const t=ctx.currentTime;
    if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(t);
    else {param.cancelScheduledValues(t);param.setValueAtTime(param.value,t);}
    param.linearRampToValueAtTime(target,t+seconds);
  }
  async function bed(key){
    const rev=generation;
    const buffer=await load(key);
    if(!buffer||!wanted()||rev!==generation||beds.has(key))return;
    const source=ctx.createBufferSource(), gain=ctx.createGain();
    source.buffer=buffer;source.loop=true;
    const length=loopSeconds[key];
    // Browsers disagree over whether to decode the MP3 encoder's padding.
    const extra=Math.max(0,buffer.duration-length);
    source.loopStart=Math.min(extra,1105/32000);
    source.loopEnd=Math.min(buffer.duration,length+source.loopStart);
    gain.gain.value=key==='music' ? .55 : .245;
    source.connect(gain);gain.connect(musicBus);
    const position=positions.get(key)||0;
    beds.set(key,{source,began:ctx.currentTime-position});
    source.start(0,source.loopStart+position);
  }
  function silence(){
    if(!ctx)return;
    generation++;
    active=false;
    ramp(bus.gain,0,.045);
    // A mobile app switch should resume the current phrase. Clear one-shots
    // so old strikes and footsteps never fire after the player returns.
    for(const [key,{source,began}] of beds){
      positions.set(key,(ctx.currentTime-began)%loopSeconds[key]);
      voices.add(source);
    }
    for(const node of voices){
      try{node.stop(ctx.currentTime+.052)}catch{}
    }
    voices.clear();actions.clear();pendingFeet.clear();beds.clear();lastUI=-1;
    const rev=generation;
    setTimeout(()=>{
      if(rev===generation&&!active&&ctx?.state==='running')ctx.suspend().catch(()=>{});
    },80);
  }
  function unlock(){
    if(!enabled||document.hidden)return;
    if(!ctx){
      const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
      if(!Audio)return;
      try{
        ctx=new Audio({latencyHint:'interactive'});
        bus=ctx.createGain();musicBus=ctx.createGain();
        const limiter=ctx.createDynamicsCompressor();
        limiter.threshold.value=-5;limiter.knee.value=5;limiter.ratio.value=8;
        limiter.attack.value=.003;limiter.release.value=.21;
        bus.gain.value=0;musicBus.connect(bus);bus.connect(limiter);limiter.connect(ctx.destination);
      }catch{ctx=null;return;}
    }
    if(!bound){
      document.addEventListener('visibilitychange',visibility);
      bound=true;
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
    if(active)return;
    active=true;generation++;
    ramp(bus.gain,1,.28);
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.value=1;
    bed('music');bed('ambient');warm();
  }
  function visibility(){if(document.hidden)silence();else unlock();}
  function setEnabled(on){
    enabled=Boolean(on);
    if(enabled)unlock();else silence();
  }
  function stop(){
    enabled=false;
    silence();
    if(bound){document.removeEventListener('visibilitychange',visibility);bound=false;}
    buffers.clear();positions.clear();
    if(ctx){
      const old=ctx;
      ctx=bus=musicBus=null;
      setTimeout(()=>old.close().catch(()=>{}),70);
    }
  }
  function trigger(input,seconds,delay=0,level=1,forceRate=0,offset=0,linked=false){
    const key=aliases[input]||input;
    if(!Object.hasOwn(cueSeconds,key)||!enabled||document.hidden)return;
    if(!active)unlock();
    if(!ctx||!active)return;
    const now=ctx.currentTime, rev=generation, shot=take;
    const isUI=ui.has(key);
    if(isUI&&key==='select'&&now-lastUI<.058)return;
    if(isUI)lastUI=now;
    const walk=footsteps.has(key);
    const planned=walk&&forceRate>0,route=passage;
    const nominal=cueSeconds[key];
    const duration=Number.isFinite(seconds)&&seconds>0?seconds:nominal;
    const count=walk?Math.min(16,Math.max(1,Math.round(duration/nominal))):1;
    const spacing=duration/count;
    const rate=forceRate||(walk||isUI||duration<.45||key==='win'||key==='loss'?1:Math.max(.74,Math.min(1.43,nominal/duration)));
    const begin=now+.007+delay;
    load(key).then(buffer=>{
      if(!buffer||rev!==generation||!wanted()||(!isUI&&shot!==take)||planned&&route!==passage)return;
      if(!isUI&&!walk&&!linked){
        ramp(musicBus.gain,decibels(key==='win'||key==='loss'?-7:-2.7),.09);
        musicBus.gain.setTargetAtTime(1,ctx.currentTime+Math.max(.3,duration*.54),.44);
      }
      for(let i=0;i<count;i++){
        const when=begin+spacing*i;
        const late=Math.max(0,ctx.currentTime-when);
        const contact=planned?when+(footAt-offset)/rate:0;
        if(planned&&ctx.currentTime>contact)continue;
        if(late>(isUI ? .12 : Math.min(.48,spacing*.36))||voices.size>=20)continue;
        const source=ctx.createBufferSource(), gain=ctx.createGain();
        const v=walk&&!planned?[.966,1.036,.993,1.062,.975,1.012][step++%6]:isUI ? .974+Math.random()*.05:rate;
        source.buffer=buffer;
        source.playbackRate.value=v;
        const volume=level*(planned?.74:walk?(step%2 ? .79 : .68):.88);
        const start=Math.max(when,ctx.currentTime);
        if(offset>.002){
          gain.gain.setValueAtTime(0,start);
          gain.gain.linearRampToValueAtTime(volume,start+.016);
        }else gain.gain.value=volume;
        source.connect(gain);gain.connect(bus);
        if(!isUI)actions.set(source,gain);
        if(planned)pendingFeet.set(source,contact);
        voices.add(source);source.onended=()=>{
          voices.delete(source);actions.delete(source);pendingFeet.delete(source);
          source.disconnect();gain.disconnect();
        };
        source.start(start,Math.min(buffer.duration,offset+late*v));
      }
    });
  }
  function play(key,seconds){
    if(key==='harvest')return playEvent({kind:key},seconds);
    trigger(key,seconds);
  }
  function playEvent(event,seconds){
    if(!event||!enabled)return;
    // Let a heel that already landed ring out, but never let a slow
    // download or an interrupted walk play steps in the next order.
    passage++;
    for(const [source,contact] of pendingFeet){
      if(contact<=ctx.currentTime)continue;
      try{source.stop(ctx.currentTime)}catch{}
    }
    pendingFeet.clear();
    for(const cue of eventCues(event,seconds)){
      trigger(cue.key,cue.duration,cue.delay,cue.gain,cue.rate,cue.offset,cue.linked);
    }
  }
  function skip(){
    // A skipped summon may still be decoding or have a seal scheduled
    // several seconds ahead. Keep the two looping beds undisturbed.
    take++;
    if(!ctx||!active)return;
    for(const [node,gain] of actions){
      ramp(gain.gain,0,.026);
      const pending=pendingFeet.get(node)>ctx.currentTime;
      try{node.stop(ctx.currentTime+(pending?0:.029))}catch{}
    }
    actions.clear();pendingFeet.clear();
    ramp(musicBus.gain,1,.109);
  }
  return {unlock,setEnabled,play,playEvent,skip,stop};
}
