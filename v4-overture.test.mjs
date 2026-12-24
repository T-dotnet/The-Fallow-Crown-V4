import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {layout,pose,length} from './dist/v4/prologue/overture.mjs';
import {cues} from './dist/prologue/cues.mjs';

test('The V4 opening lays its title before Mara speaks, then opens onto the map',()=>{
 const first=cues[0].start;
 assert.equal(pose(0).draw,0);
 assert.equal(pose(1.9).gild,1);
 assert.equal(pose(1.9).words,1);
 assert.equal(pose(1.9).iris,0);
 // The lettering shares the lower picture with subtitles.
 assert.equal(pose(first).words,0);
 assert.equal(pose(length).iris,1);
 assert.equal(pose(length).done,true);
 for(let t=0;t<=length;t+=.05)assert.ok(Object.values(pose(t)).every(v=>typeof v==='boolean'||Number.isFinite(v)));
});

test('The sound choice and reduced motion show the finished picture without the camera move',()=>{
 const sheet=pose(0,{prompt:true});
 assert.deepEqual([sheet.draw,sheet.gild,sheet.words,sheet.iris,sheet.done],[1,1,1,0,false]);
 for(let t=0;t<2.45;t+=.1){
  const still=pose(t,{reduced:true});
  assert.equal(still.push,1);assert.equal(still.iris,0);
 }
 assert.equal(pose(2.45,{reduced:true}).done,true);
});

test('The ring keeps the house clear of the lettering on phones and desktops',()=>{
 // Width, height and the measured top of the lettering.
 for(const [w,h,floor] of [[1280,720,480],[667,375,224],[390,844,558],[320,568,318],[820,1180,850],[2000,800,590]]){
  const at=layout(w,h,floor);
  assert.ok(at.hy+at.ring<=floor,w+'x'+h);
  assert.ok(at.hy-at.ring>=0,w+'x'+h);
  assert.ok(at.hx-at.ring>=0&&at.hx+at.ring<=w,w+'x'+h);
  // The painting never leaves a gap above or beside it.
  assert.ok(at.x<=0&&at.y<=0&&at.x+at.w>=w-.001,w+'x'+h);
  assert.ok(at.reach>=Math.hypot(at.hx,at.hy),w+'x'+h);
 }
});

test('Only the V4 prologue page asks for the new opening styles',()=>{
 const page=path=>readFileSync(new URL('./dist/'+path+'/index.html',import.meta.url),'utf8');
 assert.match(page('v4/prologue'),/\/v4\/prologue\/overture\.css/);
 for(const path of ['prologue','v3/prologue'])assert.doesNotMatch(page(path),/overture/);
});
