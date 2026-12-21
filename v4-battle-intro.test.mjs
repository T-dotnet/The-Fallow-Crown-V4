import test from 'node:test';
import assert from 'node:assert/strict';
import {fields} from './dist/v4/gallery/world.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {briefing} from './dist/v4/ui/battle-conditions.mjs';

// Use the same one-survey-per-page loader as the playable routes. In
// particular, the two kilns and each Heroic pair reuse the same battle ID.
async function open(t,{battle,encounter,heroic=false},standalone=false){
 const dataset={illumination:'v4',edition:'v3',encounter,campaign:String(!standalone)};
 if(heroic)dataset.heroic='true';
 const location=new URL('https://crown.invalid/?v=3&battle='+battle);
 for(const [key,value] of Object.entries({location,document:{documentElement:{dataset}}})){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 const field=await import('./dist/v2/edition.mjs?'+new URLSearchParams({...dataset,battle}));
 assert.equal(field.mapId,battle);
 const state=field.rules.start(encounter==='lantern'?{}:freshCompany());
 const before=structuredClone(state);
 const intro=briefing(field,state);
 assert.deepEqual(state,before);
 return {intro,field,state};
}

test('V4 introduces every board using the correct act, chapter, victory and deadline',async t=>{
 const numerals=['I','II','III','IV','V','VI','VII','VIII'];
 const count=new Map(),storyNumbers=new Map();
 assert.equal(fields.length,42);
 for(const entry of fields){
  const {intro,state}=await open(t,entry);
  assert.equal(intro.act,entry.group,entry.id);
  assert.equal(intro.title,entry.name,entry.id);
  assert.ok(intro.victory?.length>10&&intro.rule?.length>10,entry.id);
  assert.doesNotMatch(intro.victory+intro.rule,/undefined|null|NaN/);
  const limit=['honey','ferry'].includes(entry.battle)?8:state.limit||undefined;
  assert.equal(intro.limit,limit,entry.id);
  if(entry.heroic){
   assert.equal(intro.heroic,entry.tags[1]);
   assert.equal(intro.number,storyNumbers.get(entry.battle));
   assert.match(intro.victory,/^Defeat/);
  }else{
   const key=entry.group+entry.kind;
   const index=count.get(key)||0;
   count.set(key,index+1);
   const label=entry.kind==='Contract'?'Contract':entry.kind==='Standalone'?'Bonus battle':'Battle';
   assert.equal(intro.number,label+' '+numerals[index],entry.id);
   if(entry.kind==='Story')storyNumbers.set(entry.battle,intro.number);
  }
  if(entry.id==='kiln')assert.match(intro.victory,/fire seals/);
  if(entry.id==='broken-kiln')assert.match(intro.victory,/apprentices/);
  if(entry.id==='lastkey')assert.match(intro.rule,/either falls/);
  if(entry.id==='seedvault')assert.match(intro.victory,/39 HP/);
 }
});

test('Standalone Glassfen and older Varda deployments get their own valid instructions',async t=>{
 const {intro}=await open(t,{battle:'glassfen',encounter:'glassfen'},true);
 assert.equal(intro.number,'Battle I');
 assert.match(intro.victory,/K6/);
 assert.match(intro.rule,/1 AP/);
 const {field,state}=await open(t,{battle:'toll',encounter:'varda'});
 assert.match(briefing(field,state).victory,/disarm/);
 assert.doesNotMatch(briefing(field,{...state,contracts:1}).victory,/disarm/);
});
