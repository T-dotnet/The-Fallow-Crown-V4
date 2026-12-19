import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {makeSound,soundCues} from './dist/lantern/sound.mjs';
import {echoes} from './dist/lantern/honours.mjs';
import {board as survey} from './dist/lantern/maps.mjs';
import {cadence} from './dist/shrine/cadence.mjs';

const bird={id:'firebird'};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);
const flush=()=>new Promise(resolve=>setImmediate(resolve));

test('Elemental encounters, the firebird and all eight calls use shipped samples and pitched accents',()=>{
 const events='strike pin guard end ember frost tonic mend use charge fracture advance hook thaw burn launch gust dive peck hatch shatter rebirth sweep decree breach win loss'
  .split(' ').map(kind=>({kind}));
 for(const name of ['Hammer','Prism','Gore','Hail','Bite','Sky lance','Discharge','Arc'])events.push({name,kind:'attack'});
 for(const {order} of echoes)events.push({kind:'summon',order});
 for(const element of ['earth','ice','storm'])events.push({kind:'surge',element});
 for(const e of events)for(const seconds of [.3,.8,2.1,5.4]){
  const cues=soundCues(e,{},bird,seconds);
  assert.ok(cues.some(c=>c.key),JSON.stringify(e));
  for(const c of cues){
   assert.ok(c.level>0&&c.level<1&&c.at<seconds);
   if(c.key)assert.ok(statSync(new URL('./dist/shrine/sound/'+c.key+'.mp3',import.meta.url)).size>0&&c.rate>0);
   else assert.ok(c.span>0&&c.pitch.every(hz=>hz>0&&hz<4000));
  }
 }
 for(const seconds of [.55,1.2,3.7]){
  const [slam,fire,...cry]=soundCues({kind:'dive',power:17},null,bird,seconds);
  close(slam.at+1.86*.46/slam.rate,seconds*.6);
  close(fire.at+1.73*.46/fire.rate,seconds*.6);
  assert.equal(cry.length,2);
  const landing=soundCues({kind:'dive',power:0},null,bird,seconds);
  assert.deepEqual(landing.filter(x=>x.key).map(x=>x.key),['weather']);
 }
 const release=soundCues({kind:'breach'},null,{id:'daybreak'},3);
 assert.deepEqual(release.map(c=>c.key||c.pitch.at(-1)),['ruin','weather',36.71,146.83]);
});

test('Frozen crossing footfalls use the event snapshot and stay on the movement clock',()=>{
 const board={id:'rimeway',cell:q=>({kind:q==='B1'?'bridge':'water'})};
 const e={kind:'move',path:['A1','B1','C1','D1','E1'],frame:{frozen:['C1'],ice:{D1:1}}};
 const cues=soundCues(e,{ice:{E1:2}},board,1.6);
 assert.deepEqual(cues.map(c=>c.key),['plank','skate','skate','wade']);
 for(const [i,c] of cues.entries())close(c.at+.117/c.rate,(i+.6)*.4);
 assert.deepEqual(soundCues(e,null,board,.13).map(c=>c.key),['wade']);
});

test('Heel taps track the animation solver through a corner and up a quarry stair',()=>{
 const board=survey('quarry'),path=['C10','D10','D9','D8'];
 const plan=cadence(path.map(board.point)),length=1.43;
 const e={kind:'move',actor:'mara',path};
 const cues=soundCues(e,null,board,length);
 assert.equal(cues.length,plan.marks.length);
 for(const [i,c] of cues.entries()){
  assert.equal(c.key,'earth');
  close(c.at+.117/c.rate,plan.marks[i].time*length/plan.seconds);
 }
 const [last]=soundCues(e,null,board,.36);
 close(last.at+.117/last.rate,.18);
});

test('Callback-only WebKit unlocks on demand, suspends without duplicate music and discards late effects',async t=>{
 const doc=new EventTarget(),requests=[],starts=[],stops=[];
 let release,audio;
 const param=()=>({value:0,cancelScheduledValues(){},setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){}});
 class LegacySpeaker{
  state='suspended';currentTime=1;sampleRate=44100;
  constructor(opts){if(opts)throw Error();audio=this}
  resume(){this.state='running'}
  suspend(){this.state='suspended'}
  close(){this.state='closed'}
  createGain(){return {gain:param(),connect(){},disconnect(){}}}
  createDynamicsCompressor(){return {threshold:{},knee:{},ratio:{},connect(){}}}
  createBuffer(){return {key:'unlock'}}
  createBufferSource(){return {connect(){},disconnect(){},playbackRate:{},
   start(){starts.push(this.buffer.key)},
   stop(){stops.push(this.buffer.key);this.onended?.()}
  }}
  decodeAudioData(key,ok,no){
   const finish=()=>ok({key,duration:90});
   if(key==='arrow')release=finish;
   else if(key==='guard')queueMicrotask(()=>no(Error()));
   else queueMicrotask(finish);
  }
 }
 const fakeFetch=async url=>{
  const key=url.pathname.split('/').pop().slice(0,-4);requests.push(key);
  return {ok:true,arrayBuffer:async()=>key};
 };
 for(const [key,value] of Object.entries({document:doc,AudioContext:undefined,webkitAudioContext:LegacySpeaker,fetch:fakeFetch})){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key]});
  globalThis[key]=value;
 }
 const sound=makeSound({edition:1,enabled:false,board:bird});
 sound.unlock();sound.play({kind:'strike'});
 assert.deepEqual(requests,[]);
 sound.set(true);sound.unlock();await flush();
 assert.deepEqual(starts,['unlock','music','ambient']);
 sound.play({kind:'pin'});await flush();
 doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
 assert.equal(audio.state,'suspended');
 sound.pause(true);doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));
 assert.equal(audio.state,'suspended');
 sound.pause(false);release();await flush();
 assert.equal(audio.state,'running');
 assert.deepEqual(starts,['unlock','music','ambient']);
 sound.play({kind:'guard'});await flush();
 sound.play({kind:'guard'});await flush();
 assert.equal(requests.filter(k=>k==='guard').length,2);
 sound.play({kind:'strike'});await flush();sound.set(false);
 assert.deepEqual(stops,['strike']);
 sound.set(true);sound.dispose();sound.unlock();sound.dispose();await flush();
 assert.deepEqual(stops,['strike','music','ambient']);
 assert.equal(audio.state,'closed');
});
