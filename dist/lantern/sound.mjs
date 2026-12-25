// The same 90-second score and water bed as Glassfen. Use this district's
// own walkable surfaces and timings without loading the earlier rule sets.
import {cadence} from '../shrine/cadence.mjs';

const loops={music:90,ambient:30};
const spans={parry:1.62,dodge:1.35,strike:1.45,bash:1.51,spear:1.59,arrow:1.58,'arrow-fast':.79,charge:1.52,
 lightning:2.08,frost:1.86,ember:1.73,lantern:1,beacon:2.28,slam:1.86,toll:2.24,judgment:2.36,ruin:3.4};
const element={ice:'frost',earth:'bash',storm:'lightning',fire:'ember'};
const foe={Hammer:'bash',Prism:'beacon',Gore:'charge',Hook:'spear',Hail:'frost',Bite:'strike',
 'Sky lance':'spear',Discharge:'lightning',Arc:'lightning'};
const effect={guard:'guard',pin:'arrow',frost:'frost',ember:'ember',mend:'lantern',tonic:'lantern',
 rally:'lantern',parry:'strike',bash:'bash',storm:'lightning',hammer:'slam',oath:'beacon',dressing:'lantern',
 end:'confirm',burn:'burn',charge:'lightning',fracture:'slam',thaw:'break',hook:'spear',shatter:'break',
 hatch:'lantern',gust:'ember',peck:'arrow-fast',launch:'weather',dive:'slam',rebirth:'beacon',
 decree:'toll',sweep:'spear',breach:'ruin',win:'win',loss:'loss'};
const seals={summon:'ember',bastion:'judgment',harbour:'beacon',river:'ruin',
 vesna:'vesna',harvest:'bash',deluge:'beacon',veyrahour:'toll'};
const school={reedshot:'arrow',sunpike:'spear',ransom:'spear',masonward:'beacon',
 nightreel:'strike',sunburst:'ember',writ:'beacon'};
const weapons={mara:'strike',ivo:'arrow',sela:'lantern',guard:'strike',healer:'lantern',
 smith:'bash',scout:'spear',torch:'lantern',marshal:'spear'};

export function soundCues(e,s,board,seconds){
 s=e.frame||s||{};
 const kind=e.kind,call=kind==='summon'?e.order:'',id=board.id;
 const length=seconds>0&&Number.isFinite(seconds)?seconds:call?4.5:kind==='move'?.28*(e.path?.length||2):1.65;
 const clips=[];
 const add=(key,at=0,level=.72,rate=1)=>clips.push({key,at,level,rate});
 // An intercepted enemy may change stance without leaving its square.
 if(kind==='advance'){add('guard',0,.31,.83);return clips}
 if(kind==='move'){
  const path=e.path?.length>1?e.path.slice(1):[e.to];
  // The whole party shares the boot solver in effects-steps, including
  // shorter treads on stair flights. Leave a single landing at reduced speed.
  let plan;
  if(board.point&&e.path?.length>1&&length>.42&&Object.hasOwn(weapons,e.actor)){
   const points=e.path.map(board.point);
   if(points.every(Boolean))plan=cadence(points);
  }
  const count=plan?.marks.length||path.length;
  const n=length<=.42?1:Math.min(count,Math.round(length/.14),12);
  for(let i=0;i<n;i++){
   const j=Math.ceil((i+1)*count/n)-1,m=plan?.marks[j];
   const q=path[m?.index??j],tile=board.cell(q)?.kind;
   const step=s.ice?.[q]||s.frozen?.includes(q)?'skate':tile==='water'?'wade':tile==='bridge'?'plank':
    e.actor==='thorn'?'hoof':id==='rimeway'?'powder':id==='quarry'?'earth':e.actor==='mire'?'enemy-move':'move';
   const rate=[.975,1.043,1.012,.948][i%4];
   const phase=m?m.time/plan.seconds:length<=.42?.5:(i+.6)/n;
   add(step,length*phase-.117/rate,plan?.49:.63,rate);
  }
  return clips;
 }
 if(length<.42&&!['win','loss'].includes(kind)){
  add(kind==='end'?'confirm':'select',0,.44);return clips;
 }
 const hit=length*(kind==='dive'?.6:call?.64:.46);
 function impact(key,gain=.73){
  if(!key)return;
  if(key==='arrow'&&length<1.1)key='arrow-fast';
  const span=spans[key],rate=span?Math.max(.81,Math.min(1.24,span/length)):1;
  add(key,span?hit-span*.46/rate:0,gain,rate);
 }
 const primary=call?seals[call]:e.actor==='mara'&&Object.hasOwn(school,e.order)?school[e.order]:(kind==='strike'||kind==='parry'&&s.reactions)?weapons[e.actor]||'strike':
  kind==='use'?({rimeway:'frost',seedvault:'plank',daybreak:'break'})[id]||'beacon':
  kind==='attack'?foe[e.name]||element[e.element]:kind==='surge'?(id==='seedvault'?'weather':element[e.element]):
  kind==='dive'&&e.power===0?'weather':effect[kind];
 const reaction=e.hits?.find(h=>h.reaction)?.reaction;
 if(reaction)impact(reaction.toLowerCase(),.67);
 if(!primary)return clips;
 if(call)add('lantern',0,.38,.91);
 impact(call==='vesna'&&length<4.35?'vesna-fast':primary);
 if(['strike','sweep','decree','attack','pin'].includes(kind)&&element[e.element]!==primary)impact(element[e.element],.35);
 if(kind==='thaw'||kind==='breach'||call==='river'||call==='harbour')add('weather',hit*.82,.54,.82);
 if((kind==='dive'&&e.power!==0)||kind==='rebirth')impact('ember',.49);
 if(kind==='hatch')add('break',hit*.84,.35,1.23);
 if(kind==='fracture')add('break',hit,.49,.89);
 if(e.hits?.some(h=>h.dead))add('defeat',hit,.53);
 // D–A–F–E♭–D from the score. Bend the phrase through the bird's open
 // beak, then answer the broken dam an octave below the brass.
 const note=(at,span,level,...pitch)=>clips.push({at,span,level,pitch});
 if(call==='summon'||['launch','gust','dive','rebirth','hatch'].includes(kind)){
  const at=length*(kind==='dive'?.41:kind==='rebirth'||call?.25:.065),small=kind==='hatch';
  const duration=Math.min(length*.44,small?.33:.9);
  for(const [p,g] of [[small?1.5:1,.048],[small?3.01:2.01,.014]])
   note(at,duration,g,...[392,587,880,876,698,622,587].map(hz=>hz*p));
 }else if(kind==='breach'||call==='river'){
  note(hit-.08,1.65,.094,110,73.42,55,36.71);
  note(hit,.93,.055,220,146.83);
 }else if(['attack','use','fracture','charge','decree','sweep','surge','thaw'].includes(kind)){
  const type=e.element||({quarry:'earth',rimeway:'ice',stormlift:'storm',daybreak:'storm'})[id];
  if(type==='ice'){note(hit,.63,.029,1174);note(hit+.064,.51,.017,1397)}
  if(type==='earth')note(hit,.44,.1,147,73,55);
  if(type==='storm')note(hit,.24,.055,880,294,622,110);
 }
 return clips;
}

const quietly=fn=>{try{fn()?.catch(()=>{})}catch{}};
export function makeSound({enabled,board}){
 const doc=globalThis.document,cache=new Map(),voices=new Map(),beds=new Map();
 let context,bus,music,abort,ready=false,paused=false,live=false,done=false,take=0;
 function load(key){
  if(cache.has(key)){
   const job=cache.get(key);cache.delete(key);cache.set(key,job);return job;
  }
  // Keep the loops. Reclaim the least recently played effects on long maps.
  if(cache.size>=18)for(const name of cache.keys())if(!loops[name]){cache.delete(name);break}
  const decoder=context;
  const job=(async()=>{
   const r=await fetch(new URL('../shrine/sound/'+key+'.mp3',import.meta.url),{signal:abort?.signal});
   if(!r.ok||done)throw Error();
   const data=await r.arrayBuffer();
   if(done)return;
   // Older WebKit has the callback form only.
   return new Promise((yes,no)=>decoder.decodeAudioData(data,yes,no)?.then(yes,no));
  })().catch(()=>{if(cache.get(key)===job)cache.delete(key)});
  cache.set(key,job);
  return job;
 }
 function bed(key){
  if(beds.has(key))return;
  quietly(async()=>{
   const buffer=await load(key);
   if(!buffer||!live||beds.has(key))return;
   const source=context.createBufferSource();
   source.buffer=buffer;source.loop=true;
   const n=loops[key];
   source.loopStart=Math.max(0,Math.min(buffer.duration-n,1105/32000));
   source.loopEnd=Math.min(buffer.duration,source.loopStart+n);
   if(key==='music')source.connect(music);
   else{
    const volume=context.createGain();volume.gain.value=.245;
    source.connect(volume);volume.connect(bus);
   }
   source.start(0,source.loopStart);beds.set(key,source);
  });
 }
 function clear(cancelAll){
  take++;
  for(const [node,contact] of voices)if(cancelAll||contact>context.currentTime){
   quietly(()=>node.stop());voices.delete(node);
  }
 }
 function sync(){
  const on=!!(ready&&enabled&&!paused&&!doc?.hidden&&!done);
  if(!on){
   if(!live)return;
   live=false;clear(true);bus.gain.value=0;
   const c=context;
   quietly(async()=>{
    await c.suspend();
    if(live&&c===context&&c.state!=='running')await c.resume();
   });
   return;
  }
  if(!context){
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(!Audio)return;
   try{
    try{context=new Audio({latencyHint:'interactive',sampleRate:32000})}catch{context=new Audio()}
    abort=globalThis.AbortController?new AbortController():null;
    bus=context.createGain();music=context.createGain();
    music.gain.value=.51;music.connect(bus);
    const limiter=context.createDynamicsCompressor();
    limiter.threshold.value=-7;limiter.knee.value=6;limiter.ratio.value=8;
    bus.connect(limiter);limiter.connect(context.destination);
    // Prime WebKit on the gesture stack before fetching any audio.
    const prime=context.createBufferSource();
    prime.buffer=context.createBuffer(1,1,context.sampleRate);prime.connect(bus);prime.start();
   }catch{quietly(()=>context?.close());context=null;return}
  }
  if(!live||context.state!=='running')quietly(()=>context.resume());
  if(live)return;
  live=true;bus.gain.value=.77;
  bed('music');bed('ambient');
  for(const key of ['move','confirm','strike'])load(key);
 }
 function play(e,s,seconds){
  if(!live||!e||doc?.hidden)return;
  clear(false);
  const serial=take,now=context.currentTime+.008;
  if(!['move','guard','advance','end'].includes(e.kind)){
   const g=music.gain;
   g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);
   g.linearRampToValueAtTime(e.kind==='win'||e.kind==='loss'?.21:.36,now+.09);
   g.setTargetAtTime(.51,now+Math.max(.35,(seconds||1.6)*.56),.42);
  }
  for(const c of soundCues(e,s,board,seconds))quietly(async()=>{
   const sample=c.key&&await load(c.key);
   if(!live||take!==serial||voices.size>=18||!sample&&!c.pitch)return;
   const start=Math.max(context.currentTime,now+c.at),late=Math.max(0,start-now-c.at);
   if(c.key&&(late*c.rate>=sample.duration||start-now>Math.max(c.at,0)+.48))return;
   const node=c.key?context.createBufferSource():context.createOscillator();
   const fader=context.createGain(),gain=fader.gain;
   node.connect(fader);fader.connect(bus);
   const preroll=e.kind==='move'?.117:(spans[c.key]||0)*.46;
   voices.set(node,now+c.at+preroll/(c.rate||1));
   node.onended=()=>{voices.delete(node);node.disconnect();fader.disconnect()};
   if(sample){
    node.buffer=sample;node.playbackRate.value=c.rate;
    gain.setValueAtTime(0,start);gain.linearRampToValueAtTime(c.level,start+.009);
    node.start(start,late*c.rate);
   }else{
    node.frequency.setValueAtTime(c.pitch[0],start);
    c.pitch.slice(1).forEach((f,i)=>node.frequency.exponentialRampToValueAtTime(f,start+c.span*(i+1)/(c.pitch.length-1)));
    gain.setValueAtTime(0,start);gain.linearRampToValueAtTime(c.level,start+.027);
    gain.exponentialRampToValueAtTime(.0001,start+c.span);
    node.start(start);node.stop(start+c.span+.015);
   }
  });
 }
 function dispose(){
  if(done)return;
  done=true;sync();abort?.abort();cache.clear();
  doc?.removeEventListener('visibilitychange',sync);
  for(const node of beds.values())quietly(()=>node.stop());
  beds.clear();quietly(()=>context?.close());context=null;
 }
 doc?.addEventListener('visibilitychange',sync);
 return {unlock(){ready=true;sync()},set(on){enabled=on;sync()},pause(value){paused=value;sync()},play,dispose};
}
