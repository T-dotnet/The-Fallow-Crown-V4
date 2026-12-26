import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {Group,MeshBasicMaterial,DoubleSide} from './dist/shrine/vendor/three.module.min.js';
import {visage} from './dist/shrine/foreshore-granary-visage.mjs';
import {createDirector} from './dist/v5/film/acting.mjs';
import {mouthLevel,clipKey,reading} from './dist/v5/film/lines.mjs';
import {mouths} from './dist/v5/film/mouths.mjs';
import {folders} from './tools/films/mouths.mjs';

test('every recorded line has a mouth track',()=>{
 let lines=0;
 for(const [kind,folder] of Object.entries(folders))
  for(const file of readdirSync(new URL('./dist/'+folder,import.meta.url)).filter(f=>f.endsWith('.mp3'))){
   const key=kind+'/'+file.slice(0,-4);
   assert.match(mouths[key]??'',/^\d*[1-9]$/,key);
   assert.equal(clipKey('https://host/'+folder+file),key);
   lines++;
  }
 assert.equal(lines,Object.keys(mouths).length);
});

test('a line reads as a question, an order or a confession',()=>{
 assert.equal(reading('How did the vote go?').gesture,'ask');
 assert.equal(reading('Stop the wheel!').gesture,'insist');
 assert.ok(reading('Stop the wheel!').brow>0);
 assert.equal(reading('Put my name to it.').gesture,'self');
 assert.ok(reading('I am sorry. She is gone.').brow<0);
});

function actor(){
 const root=new Group(),torso=new Group(),neck=new Group();
 root.add(torso);torso.add(neck);neck.position.y=.42;torso.position.y=.7;
 const arms=[-1,1].map(sign=>{
  const shoulder=new Group(),elbow=new Group(),hand=new Group();
  shoulder.position.set(sign*.22,.32,0);elbow.position.y=-.25;hand.position.y=-.22;
  torso.add(shoulder);shoulder.add(elbow);elbow.add(hand);
  return {shoulder,elbow,hand,sign};
 });
 const weights=[0,0,0,0];
 return {root,torso,neck,arms,civilian:true,face:{set:(...v)=>weights.splice(0,4,...v)},weights};
}
const key='lantern/'+Object.keys(mouths).find(k=>k.startsWith('lantern/')).split('/')[1];
const shots=[{index:0,start:0,duration:4,speaker:'Sera',line:'Where is the second ledger?'}];
const snapshot=a=>[a.torso,a.neck,...a.arms.flatMap(x=>[x.shoulder,x.elbow,x.hand])]
 .flatMap(part=>part.quaternion.toArray()).concat(a.weights);
function stage(extra={}){
 const sera=actor(),mara=actor();
 mara.root.position.x=1.4;
 const director=createDirector({shots,cast:[{name:'Sera',actor:sera},{name:'Mara',actor:mara}],
  voice:()=>({key,offset:0}),...extra});
 return {sera,mara,director};
}
// The loudest instant in the recording, as a place in the shot.
const loud=(mouths[key].indexOf('9')/30)/4;

test('the performance follows the clock: a seek matches playback and nothing accumulates',()=>{
 const played=stage(),sought=stage();
 for(let i=0;i<=40;i++)played.director.apply(shots[0],loud*i/40,4*loud*i/40);
 sought.director.apply(shots[0],loud,4*loud);
 for(const name of ['sera','mara'])
  snapshot(played[name]).forEach((v,i)=>assert.ok(Math.abs(v-snapshot(sought[name])[i])<1e-9,name+' '+i));
 const once=snapshot(sought.sera);
 for(let i=0;i<9;i++)sought.director.apply(shots[0],loud,4*loud);
 snapshot(sought.sera).forEach((v,i)=>assert.ok(Math.abs(v-once[i])<1e-9,'held '+i));
});

test('the recorded voice drives both the sculpted face and the separate jaw, never a listener',()=>{
 const heard=[];
 const {sera,mara,director}=stage({voices:{Sera:face=>heard.push(face)}});
 assert.ok(mouthLevel(key,4*loud)>.9);
 director.apply(shots[0],loud,4*loud);
 assert.ok(sera.weights[3]>.3&&sera.weights[3]<1);
 assert.equal(mara.weights[3],0);
 assert.equal(heard.at(-1).jaw,sera.weights[3]);
 assert.equal(heard.at(-1).level,sera.weights[3]);
 assert.ok(sera.weights[0]<0);
 director.apply(shots[0],loud,4*loud,{reduce:true});
 assert.equal(sera.weights[3],0);
 assert.equal(heard.at(-1).level,0);
});

test('Dask’s jaw follows a recording and returns to rest',()=>{
 const root=new Group(),pose=visage({paint:new MeshBasicMaterial({side:DoubleSide})},root);
 const part=root.getObjectByName('Oran Dask · the man behind the seal');
 const {position}=part.geometry.attributes,rest=position.array.slice();
 pose(.68,0,0);
 part.userData.say(.9);
 assert.ok(position.array.some((v,i)=>v<rest[i]-.002));
 // A battle pose between two film frames keeps the recording's jaw.
 pose(.69,0,0);
 assert.ok(position.array.some((v,i)=>v<rest[i]-.002));
 part.userData.say(0);
 assert.deepEqual(position.array,rest);
});

test('the packaged films stand on the diorama tabletop, and no other edition does',async()=>{
 const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
 const view={look:[0,0,0],span:4,yaw:0,pitch:.2};
 const still=await import('./dist/v5/film/table.mjs');
 assert.equal(still.reveal({},view,16/9,0),view);
 await still.tabletop({},null,'glassfen');
 const stage=read('./tools/stage-diorama.mjs');
 assert.ok(stage.includes("'/v5/film/table.mjs':V+'campaign/table.mjs'"));
 const real=await import('./dist/v4/diorama/campaign/table.mjs');
 for(const name of Object.keys(still))assert.equal(typeof real[name],'function',name);
 for(const file of ['shrine/cinema-stage.mjs','lantern/film-stage.mjs','lantern/epilogue-stage.mjs','v3/heroic/film.mjs'])
  assert.match(read('./dist/'+file),/isV5\(\)&&art\.illumination\?await import\('[./]+v5\/film\/table\.mjs'\)/,file);
});

test('a Version 5 cut scene paints and dresses its set as the battle does',()=>{
 const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
 const paint=read('./dist/shrine/lacquer.mjs');
 assert.match(paint,/washed=canvas\.id==='court'\|\|isV5\(\)&&!!canvas\.closest\?\.\('\.cinema'\)/);
 assert.match(paint,/washed\?tex\('\.\.\/v4\/art\/washes\.webp'\)/);
 for(const file of ['shrine/cinema-stage.mjs','lantern/film-stage.mjs'])assert.match(read('./dist/'+file),/const repaint=table\?\.dress\(art,\{act[^]*table\?\.dye[^]*repaint\?\.\(\);/,file);
});
