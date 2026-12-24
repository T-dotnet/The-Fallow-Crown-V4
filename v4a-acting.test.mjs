import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {Group,Vector3,Quaternion} from './dist/shrine/vendor/three.module.min.js';
import {createDirector} from './dist/v4/film/acting.mjs';
import {bodyPose,phrases} from './dist/v4/film/body.mjs';
import {voiceLevel,clipKey,reading} from './dist/v4/film/lines.mjs';
import {voices} from './dist/v4/film/voices.mjs';
import {folders} from './tools/films/voices.mjs';

test('every recorded line has a voice track',()=>{
 let lines=0;
 for(const [kind,folder] of Object.entries(folders))
  for(const file of readdirSync(new URL('./dist/'+folder,import.meta.url)).filter(f=>f.endsWith('.mp3'))){
   const key=kind+'/'+file.slice(0,-4);
   assert.match(voices[key]??'',/^\d*[1-9]$/,key);
   assert.equal(clipKey('https://host/'+folder+file),key);
   lines++;
  }
 assert.equal(lines,Object.keys(voices).length);
});

test('a line reads as a question, an order, a denial or a confession',()=>{
 assert.equal(reading('How did the vote go?').kind,'ask');
 assert.equal(reading('Stop the wheel!').kind,'insist');
 assert.equal(reading('Nothing was signed there.').kind,'negate');
 assert.equal(reading('Put my name to it.').kind,'self');
 assert.equal(reading('I am sorry. She is gone.').kind,'grave');
});

test('each phrase of a long line has its own turn to gesture, inside the shot',()=>{
 const parts=phrases('I counted the sacks myself, every one of them; who moved the rest?',5);
 assert.equal(parts.length,3);
 assert.equal(parts.at(-1).kind,'ask');
 parts.forEach((part,i)=>{
  assert.ok(part.to>part.from&&part.to<=5);
  if(i)assert.equal(part.from,parts[i-1].to);
 });
});

const pose=()=>({x:0,y:0,z:0,lean:0,turn:0,tilt:0,pitch:0,look:0,roll:0,rest:0,drive:0,guarded:0,
 hand:new Vector3(.3,.2,.2),left:new Vector3(-.28,.12,.22),sword:new Quaternion(),shield:new Quaternion()});
const cue={seed:41,time:3,duration:4,speaking:true,line:'Where is the second ledger?',free:'left'};

test('the body acts the line and returns before the cut',()=>{
 const figure={id:'healer'},during=pose(),after=pose();
 bodyPose(figure,during,{...cue,local:1.2});
 bodyPose(figure,after,{...cue,local:4});
 assert.ok(during.left.distanceTo(after.left)>.15,'the free hand asks, then comes home');
 assert.ok(Math.abs(during.roll-after.roll)>.05,'the head tilts with the question');
});

test('business the script gave a figure is left alone',()=>{
 for(const authored of ['walk','draw','guard','reach']){
  const p=pose();
  bodyPose({id:'mara'},p,{...cue,local:1,authored});
  assert.deepEqual(p,pose(),authored);
 }
});

function actor(){
 const root=new Group(),neck=new Group();
 root.add(neck);neck.position.y=1.1;
 return {root,neck,arms:[{},{}]};
}
const key='lantern/'+Object.keys(voices).find(k=>k.startsWith('lantern/')).split('/')[1];
const shots=[{index:0,start:0,duration:4,speaker:'Sera',line:'Where is the second ledger?'}];
function stage(){
 const sera=actor(),mara=actor();
 mara.root.position.x=1.4;
 const director=createDirector({shots,cast:[{name:'Sera',actor:sera},{name:'Mara',actor:mara}],
  voice:()=>({key,offset:0})});
 return {sera,mara,director};
}

test('the performance follows the clock: a seek matches playback and nothing accumulates',()=>{
 const played=stage(),sought=stage();
 // The loudest instant in the recording, as a place in the shot.
 const loud=(voices[key].indexOf('9')/30)/4;
 assert.ok(voiceLevel(key,4*loud)>.9);
 for(let i=0;i<=40;i++)played.director.apply(shots[0],loud*i/40,4*loud*i/40);
 sought.director.apply(shots[0],loud,4*loud);
 const snapshot=a=>a.neck.quaternion.toArray();
 const close=(a,b,what)=>a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<1e-9,what+' '+i));
 for(const name of ['sera','mara'])close(snapshot(played[name]),snapshot(sought[name]),name);
 const once=snapshot(sought.sera);
 for(let i=0;i<9;i++)sought.director.apply(shots[0],loud,4*loud);
 close(snapshot(sought.sera),once,'held');
});

test('reduced motion asks nothing of the body',()=>{
 const {director}=stage();
 assert.equal(director.body('Sera',shots[0],.5,2,{reduce:true}),undefined);
 assert.equal(typeof director.body('Sera',shots[0],.5,2),'function');
});

test('the V4a performance leaves faces as they are painted',()=>{
 const folder=new URL('./dist/v4/film/',import.meta.url);
 for(const file of readdirSync(folder)){
  const source=readFileSync(new URL(file,folder),'utf8');
  assert.doesNotMatch(source,/expressions\.mjs|fitFace|userData\.say/,file);
 }
});
