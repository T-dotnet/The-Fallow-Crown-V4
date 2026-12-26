import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,ShaderMaterial,Mesh,BufferGeometry,Float32BufferAttribute} from './dist/shrine/vendor/three.module.min.js';
import {fields} from './dist/v4/gallery/world.mjs';
import {profileFor} from './dist/v4/scene/profile.mjs';
import {themes,nave} from './dist/v4/diorama/acts/themes.mjs';
import {capital} from './dist/v4/diorama/acts/capital.mjs';
import {heights} from './dist/v4/diorama/acts/heights.mjs';
import {depths} from './dist/v4/diorama/acts/depths.mjs';
import {studio} from './dist/v4/diorama/dungeon/studio.mjs';
import {terrain} from './dist/v4/diorama/acts/land.mjs';
import {terrain as caldera} from './dist/v4/diorama/phoenix/caldera.mjs';
import {bed} from './dist/v4/diorama/growth.mjs';
import {hall} from './dist/dungeon/run.mjs';
import {sites} from './dist/siege/board.mjs';
import {fields as outdoors} from './dist/siege/fields/battles.mjs';
import * as glassfen from './dist/v2/glassfen/board.mjs';
import * as choir from './dist/v2/board.mjs';
import {campaignBoard} from './dist/v2/acts/boards.mjs';
import {board as ward} from './dist/varda/maps.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {materials} from './dist/v4/diorama/battleground/regions.mjs';
import {ornaments,raisedScenery} from './dist/v4/diorama/battleground/layout.mjs';
import {exposure,layersFor,scanURL,loadScans} from './dist/v4/diorama/realm/scans.mjs';
import {skyline} from './dist/v4/diorama/battleground/landmarks.mjs';
import {bankModels} from './dist/v4/diorama/battleground/tabletop.mjs';
import {battleground} from './dist/v4/diorama/battleground/index.mjs';
import {v4bPaint,toggleBattleMaps,originalBattleMaps} from './dist/v5/graphics.mjs';
import {excursions,records,studyGroups} from './tools/battlegrounds.mjs';

async function* maps(){
 for(const {id,battle,encounter,heroic} of fields){
  const [board,theme]=battle==='glassfen'?[glassfen]:battle==='choir'?[choir,nave]:
   encounter==='campaign'?[campaignBoard(battle),themes[battle]]:
   encounter==='varda'?[ward(battle),capital[battle]]:[survey(battle,heroic),heights[battle]];
  yield [id,board,theme,await profileFor(board,{encounter})];
 }
 const options=[...Array.from({length:15},(_,i)=>({floor:i+1,seed:7})),
  ...Object.keys(sites).map(siege=>({siege})),...Object.keys(outdoors).map(diorama=>({diorama}))];
 for(const params of options){
  const board=hall(new URLSearchParams(params));
  const {theme}=studio(board,depths[board.dungeon.theme]||themes.gate);
  yield [JSON.stringify(params),board,theme,await profileFor(board,{encounter:'dungeon'})];
 }
}

test('The active material set fits two arrays and every role has a matching colour and relief image',async()=>{
 const checked=new Set(),looks=new Set();
 let total=0;
 for await(const [id,,theme,profile] of maps()){
  const plan=materials(profile,theme),{glsl,layers}=layersFor(plan.layers);
  for(const role of ['WALL','TOP','COVER','SHORE','TIMBER'])
   assert.match(glsl,new RegExp('#define S_'+role+' [0-4]\\.'),id);
  assert.ok(layers.length<=5&&layers.length===new Set(layers).size,id);
  assert.ok([...plan.scale,...plan.relief].every(n=>n>0&&Number.isFinite(n)),id);
  for(const name of layers)if(!checked.has(name)){
   const colour=readFileSync(new URL(scanURL(name))),relief=readFileSync(new URL(scanURL(name,'-relief.jpg')));
   assert.equal(colour.toString('ascii',8,12),'WEBP',name);
   assert.equal(relief.readUInt16BE(0),0xffd8,name);
   checked.add(name);
  }
  looks.add(plan.palette.shore);total++;
 }
 assert.equal(total,65);assert.ok(checked.size>=22);assert.equal(looks.size,12);
 const grey=new Uint8Array(16*16*4).fill(127);
 assert.ok(Math.abs(exposure(grey,16)-127/255)<1e-6);
 assert.ok(exposure(grey.fill(0),16)>0);
});

function verify(batch,board,profile,id){
 const [cx,cz]=profile.centre,[sx,sz]=profile.size;
 assert.equal(batch.tags.length%3,0,id);
 assert.equal(batch.tags.length*3,batch.pos.length,id);
 for(const values of [batch.pos,batch.tone,batch.norm,batch.uv,batch.tags])assert.ok(values.every(Number.isFinite),id);
 // Index the axis-aligned unit squares so the complete vertex check stays
 // inexpensive even on the largest siege map.
 const xs=board.cells[0].x,zs=board.cells[0].z;
 const occupied=new Set(board.cells.map(c=>256*Math.round(c.x-xs)+Math.round(c.z-zs)));
 for(let i=0;i<batch.pos.length;i+=3){
  const x=batch.pos[i],z=batch.pos[i+2],a=Math.abs(x-cx)-sx,b=Math.abs(z-cz)-sz;
  if(Math.max(a,b,a+b+profile.chamfer)>=0)assert.fail(id+' outside rim at '+[x,z]);
  if(occupied.has(256*Math.round(x-xs)+Math.round(z-zs)))assert.fail(id+' on tile at '+[x,z]);
 }
}
test('Regional models on every map stay within the bevel and outside all tiles, bridges and pools',async t=>{
 let peak=0,total=0;
 for await(const [id,board,theme,profile] of maps()){
  const {palette}=materials(profile,theme);
  const land=board===glassfen?{height:bed}:profile.id==='firebird'?caldera(board,profile):terrain(theme,board,profile,new Group());
  const {fixed,floating,sites}=ornaments(profile,board,land,palette,true);
  const count=(fixed.tags.length+floating.tags.length)/3;
  if(process.env.MAP_REPORT)t.diagnostic([id,palette.shore,count,sites.length].join(' '));
  assert.ok(count>0&&count<22000,id+' '+count);
  verify(fixed,board,profile,id);verify(floating,board,profile,id);
  const small=ornaments(profile,board,land,palette,false);
  assert.ok(small.floating.tags.length+small.fixed.tags.length>0,id);
  verify(small.fixed,board,profile,id);verify(small.floating,board,profile,id);
  peak=Math.max(peak,count);total++;
 }
 assert.equal(total,65);t.diagnostic('Maximum new triangles per map '+peak);
});

test('Decorations avoid crystal beds in a transformed floor mesh while low riverbed vertices stay available',async t=>{
 const profile=await profileFor(glassfen,{encounter:'glassfen'});
 const land={height:bed};
 const palette=materials(profile).palette;
 const sites=ornaments(profile,glassfen,land,palette,true).sites;
 const site=sites.find(s=>s.float);
 assert.ok(site);
 const mesh=new Mesh(new BufferGeometry());
 t.after(()=>{mesh.geometry.dispose();mesh.material.dispose()});
 const root=new Group();root.add(mesh);root.position.set(site.x,.11,site.z);
 mesh.rotation.y=Math.PI/2;
 // A rotated and shifted rock sits at the old mooring. The second sample
 // is submerged at the opposite end of the basin.
 mesh.geometry.setAttribute('position',new Float32BufferAttribute([0,.81,0,0,-.18,-2.4,.39,.57,0],3));
 const blocked=raisedScenery(mesh,profile);
 assert.ok(blocked(site.x,site.z,1,0,.22,.22,.22,.22));
 assert.ok(blocked(site.x,site.z-.39,1,0,.22,.22,.22,.22));
 assert.equal(blocked(site.x-2.4,site.z,1,0,.22,.22,.22,.22),false);
 const moved=ornaments(profile,glassfen,{...land,raised:blocked},palette,true);
 assert.ok(moved.sites.length>0);
 for(const o of moved.sites)assert.equal(blocked(o.x,o.z,Math.cos(o.yaw),Math.sin(o.yaw),o.width,o.depth,o.a,o.b),false);
});

test('The tabletop builds finite skyline models for all campaign, siege and dungeon views',async t=>{
 let count=0,peak=0;
 for await(const [id,,theme,profile] of maps()){
  const {palette}=materials(profile,theme);
  const parts=skyline(profile,palette);
  assert.ok(parts.length>2&&parts.length<=8,id);
  let cost=0;
  for(const {batch,u,h,scale,angle} of parts){
   assert.ok([u,h,scale,angle].every(Number.isFinite)&&scale>0&&Math.abs(u)<1&&h<1,id);
   assert.equal(batch.tags.length%3,0);
   for(const list of [batch.pos,batch.tone,batch.norm,batch.uv,batch.tags])
    assert.ok(list.length&&list.every(Number.isFinite),id);
   cost+=batch.tags.length/3;
  }
  peak=Math.max(peak,cost);count++;
 }
 assert.equal(count,65);t.diagnostic('Maximum triangles in the cached skyline '+peak);
});

// Keep the browser globals isolated to one test, even on assertion failure.
function globals(t,values){
 for(const [key,value] of Object.entries(values)){
  const before=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>{if(before)Object.defineProperty(globalThis,key,before);else delete globalThis[key]});
  Object.defineProperty(globalThis,key,{configurable:true,value});
 }
}
test('A shared scan is decoded once for each channel and both textures release their GPU storage',async t=>{
 let closed=0;
 class Surface{
  getContext(){
   let byte=0;
   return {
    drawImage(image){byte=image.byte},
    getImageData(x,y,w,h){return {data:new Uint8ClampedArray(w*h*4).fill(byte)}}
   };
  }
 }
 globals(t,{
  OffscreenCanvas:Surface,
  fetch:async url=>({ok:true,blob:async()=>url}),
  createImageBitmap:async url=>({byte:(url.includes('timber')?133:80)+(url.includes('relief')?21:0),close(){closed++}})
 });
 const scans=await loadScans(['top=slabs','wall=slabs','timber'],8);
 assert.equal(closed,4);assert.equal(scans.levels.length,2);
 assert.match(scans.glsl,/#define S_TOP 0\.\n#define S_WALL 0\.\n#define S_TIMBER 1\./);
 let disposed=0;
 for(const [map,offset] of [[scans.scanColour.value,0],[scans.scanRelief.value,21]]){
  assert.equal(map.image.depth,2);assert.equal(map.image.data[0],80+offset);
  assert.equal(map.image.data.at(-1),133+offset);
  assert.equal(map.generateMipmaps,true);
  map.addEventListener('dispose',()=>disposed++);
 }
 scans.dispose();assert.equal(disposed,2);
});

test('A missing scan keeps the painted board usable. The skiff follows the tide and the classic switch',async t=>{
 const profile=await profileFor(glassfen,{encounter:'glassfen'});
 const paint=new ShaderMaterial(),water=new ShaderMaterial({fragmentShader:'void main(){ c+=vec3(.72,.613,.222)*chime; }'});
 const art={paint,solids:new Group(),diorama:profile,water:{material:water},u:{sea:{value:.032}}};
 const land={height:bed},doc={documentElement:{dataset:{}}};
 let requests=0;
 globals(t,{document:doc,OffscreenCanvas:class{getContext(){return {}}},fetch:async()=>{requests++;return {ok:false}}});
 const warn=t.mock.method(console,'warn',()=>{});
 assert.equal(await battleground(art,glassfen,land),undefined);
 assert.equal(requests,0);assert.equal(art.solids.children.length,0);
 doc.documentElement.dataset.cinema='v5';
 const previous=v4bPaint.value;
 globals(t,{localStorage:{setItem(){}}});
 t.after(()=>{v4bPaint.value=previous;if(originalBattleMaps.value)toggleBattleMaps()});
 v4bPaint.value=true;
 const pass=await battleground(art,glassfen,land);
 assert.equal(warn.mock.callCount(),1);assert.ok(requests>0);
 assert.equal(paint.uniforms.scanColour,undefined);
 assert.equal(art.solids.children.length,2);
 assert.ok(water.uniforms.slips.value.every(Number.isFinite));
 const hull=art.solids.getObjectByName('Diorama · Flotilla');
 assert.equal(hull.position.y,.032);
 art.u.sea.value=.276;pass.tick();assert.equal(hull.position.y,.276);
 assert.ok(toggleBattleMaps());pass.tick();assert.ok(art.solids.children.every(o=>!o.visible));
 assert.equal(water.uniforms.classicGround.value,true);
 assert.ok(toggleBattleMaps());pass.tick();assert.ok(art.solids.children.every(o=>o.visible));
 assert.equal(v4bPaint.value,true);
 let freed=0;
 for(const o of art.solids.children)o.geometry.addEventListener('dispose',()=>freed++);
 pass.dispose();assert.equal(freed,2);assert.equal(art.solids.children.length,0);
});

test('The tabletop reuses its shaded sprites on a pan or tide change and relights just the foreground on orbit',async t=>{
 const profile=await profileFor(glassfen,{encounter:'glassfen'});
 let allocations=0,painted=0,rendered=0;
 const g={beginPath(){},ellipse(){},stroke(){},fillRect(){},save(){},restore(){},translate(){},scale(){},rotate(){},
  createRadialGradient(){return {addColorStop(){}}},drawImage(){rendered++},
  createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
  putImageData(image){assert.ok(image.data.includes(255));painted++}};
 globals(t,{document:{createElement(tag){
  assert.equal(tag,'canvas');allocations++;return {getContext:()=>g};
 }}});
 const scene=bankModels(profile,glassfen);
 const draw=(yaw,level)=>{
  const project=([x,y,z])=>[x*64,z*42-y*31];
  assert.equal(scene.backdrop(g,project,64,level,yaw),true);
  scene.draw(g,project,64,level,{yaw,pitch:.61});
 };
 draw(-.32,.032);const first=allocations;
 assert.ok(first>=8);assert.equal(painted,first);
 draw(-.32,.276);assert.equal(allocations,first);assert.equal(rendered,2*first);
 draw(.54,.276);assert.ok(allocations>first&&allocations<2*first);
});

test('Sixty-five gallery cards point to distinct studies. Every extra study matches its actual game board',()=>{
 assert.equal(records.length,65);assert.equal(new Set(records.map(r=>r.id)).size,65);
 assert.equal(excursions.length,23);
 const paths=new Set();
 for(const [,entries] of studyGroups())for(const [id,name,goal,file,,,query] of entries){
  const {chapter}=hall(new URLSearchParams(query));
  assert.equal(chapter.title,name,id);assert.equal(chapter.goal,goal,id);
  assert.equal(file,'dungeon');assert.match(query,/^(siege|floor|diorama)=/);
  if(id.startsWith('floor-'))assert.equal(new URLSearchParams(query).get('party'),'archer,mage',id);
  paths.add(query);
 }
 assert.equal(paths.size,23);
});

test('Every encounter has a distinct 16:10 WebP in the campaign card budget',()=>{
 const seen=new Set();
 let size=0;
 for(const {id} of records){
  const bytes=readFileSync(new URL('./dist/v4/diorama/campaign/cards/'+id+'.webp',import.meta.url));
  assert.equal(bytes.toString('ascii',0,4),'RIFF',id);
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length,id);
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8 ',id);
  assert.equal(bytes.readUInt16LE(26)&0x3fff,864,id);
  assert.equal(bytes.readUInt16LE(28)&0x3fff,540,id);
  const content=bytes.toString('base64');
  assert.ok(!seen.has(content),id+' repeats another map');
  seen.add(content);size+=bytes.length;
 }
 assert.ok(size<=7350000,'Cards use '+size+' bytes');
});
