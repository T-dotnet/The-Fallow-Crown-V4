import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,MeshBasicMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {miniatures,reveal,tabletop} from './dist/v4/diorama/film.mjs';
import {glassfen,outline} from './dist/v4/scene/profile.mjs';
import {triangles} from './dist/v4/scene/refine.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {battleWashes} from './dist/shrine/lacquer.mjs';

const read=path=>readFileSync(new URL('dist/'+path,import.meta.url),'utf8');
const view={look:[-3,1,2],span:4,width:4,yaw:-.3,pitch:.2};
const figure=()=>{
 const art={actors:new Group(),paint:new MeshBasicMaterial(),u:{}};
 return {art,mara:soldier('mara',art)};
};

test('every film player dresses its stage for Version 4a',()=>{
 for(const file of ['shrine/cinema-stage.mjs','lantern/film-stage.mjs','lantern/epilogue-stage.mjs','v3/heroic/film.mjs']){
  const code=read(file);
  assert.match(code,/art\.illumination\?await import\('[./]+v4\/diorama\/film\.mjs'\)/,file);
  assert.match(code,/v4\?\.miniatures\(art,/,file);
 }
});

test('cut scenes are painted from the same sheet as the battle board',()=>{
 const canvas=(id,picture)=>({id,closest:selector=>picture&&selector==='.cine-picture'?{}:null});
 assert.equal(battleWashes(canvas('court')),true);
 assert.equal(battleWashes(canvas('',true)),true);
 assert.equal(battleWashes(canvas('')),false);
 for(const file of ['shrine/cinema.mjs','lantern/cutscene.mjs'])
  assert.match(read(file),/<div class="cine-picture"[^>]*><canvas>/,file);
});

test('other editions keep their own figures and sets',async()=>{
 const {art,mara}=figure(),before=triangles(mara.root);
 miniatures(art,[mara.root]);
 assert.equal(triangles(mara.root),before);
 assert.equal(await tabletop(art,null,'glassfen'),undefined);
 assert.equal(reveal(art,view,16/9,0),view);
});

test('the film cast is refined once, leaving a partly drawn mesh to its animator',()=>{
 const {art,mara}=figure(),before=triangles(mara.root);
 art.illumination={};
 const drawn=[];mara.root.traverse(o=>{if(o.isMesh)drawn.push(o)});
 const partial=drawn.at(-1),geometry=partial.geometry;
 geometry.setDrawRange(0,3);
 miniatures(art,[mara.root,undefined]);
 const after=triangles(mara.root);
 assert.ok(after>before*1.5,before+' → '+after);
 assert.equal(partial.geometry,geometry);
 miniatures(art,[mara.root]);
 assert.equal(triangles(mara.root),after);
});

test('a film opens on the whole tray and settles into the director’s framing',()=>{
 const art={diorama:glassfen};
 for(const aspect of [16/9,390/844]){
  const wide=reveal(art,view,aspect,0);
  const forward=new Vector3(Math.sin(wide.yaw)*Math.cos(wide.pitch),Math.sin(wide.pitch),Math.cos(wide.yaw)*Math.cos(wide.pitch));
  const right=new Vector3(Math.cos(wide.yaw),0,-Math.sin(wide.yaw)),up=forward.clone().cross(right);
  for(const corner of outline(.3,0,glassfen)){
   const at=new Vector3(...corner).sub(new Vector3(...wide.look));
   assert.ok(Math.abs(at.dot(right))<=wide.span/2,'inside the sides');
   assert.ok(Math.abs(at.dot(up))<=wide.span/aspect/2,'inside top and bottom');
  }
 }
 assert.equal(reveal(art,view,16/9,1),view);
});
