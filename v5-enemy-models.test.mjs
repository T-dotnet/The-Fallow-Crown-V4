import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3,DoubleSide,DynamicDrawUsage,Group,LinearMipmapLinearFilter,MeshBasicMaterial,
 RepeatWrapping,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {makeFoes,poseFoe} from './dist/lantern/foes.mjs';
import {dressPatrol} from './dist/shrine/road-foes.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';
import {vigil} from './dist/v3/glassfen/vigil.mjs';
import {detail} from './dist/v4/diorama/figures.mjs';
import {carve} from './dist/v4/diorama/lantern/carve.mjs';
import {outfit} from './dist/v4/diorama/dungeon/regalia.mjs';
import {pigments} from './dist/v4/diorama/dungeon/pigments.mjs';
import {vestFoes} from './dist/v4/scene/foes.mjs';
import {refineGeometry} from './dist/v4/scene/refine.mjs';
import {finishFigure} from './dist/v4/scene/surfaces.mjs';
import {enemyPlate} from './dist/v5/foes/etching.mjs';
import {v4bPaint} from './dist/v5/graphics.mjs';
import {patrols,roster,viewCount} from './dist/v4/diorama/models/cast.mjs';

function edition(t,mobile=false){
 const dataset={cinema:'v5',edition:'v3',diorama:'acts'};
 for(const [key,value] of Object.entries({document:{documentElement:{dataset}},
   matchMedia:query=>({matches:mobile&&query==='(pointer:coarse)'})})){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,writable:true,value});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 return dataset;
}
const studio=()=>({actors:new Group(),paint:new MeshBasicMaterial({side:DoubleSide}),
 gl:{domElement:{clientWidth:1200,clientHeight:800}}});
const bottom=o=>new Box3().setFromObject(o,true).min.y;
const supports=a=>a.root.getObjectsByProperty('isMesh',true).filter(o=>/^(Frost paw|Cloven shoe|Wax paw|Paw|Hoof)$/.test(o.name));
const legs=a=>['Scapula to wrist','Stifle to hock'].flatMap(name=>a.root.getObjectsByProperty('name',name));
const spec=key=>roster.find(s=>s.key===key);
function early(road){
 const art=studio(),cast={};
 const units=['mire','extra','thorn'].map((id,i)=>{
  cast[id]=enemy(art,id);
  return {id,side:'enemy',name:patrols[road][i]};
 });
 if(road==='glassfen')vigil(art,cast);
 else dressPatrol(art,cast,{id:road});
 vestFoes(art,cast,{units});
 return {cast,units};
}
async function late(key){
 const {id,road,name,set}=spec(key),board={id:road};
 if(set==='crypt')board.dungeon={theme:'crypt',floor:1,seed:419,foes:[{body:id,key:id,keeper:false}]};
 const a=(await makeFoes(studio(),board,{units:[{id,name,side:'enemy'}]}))[id];
 carve(a);
 if(board.dungeon)outfit(a,board.dungeon,pigments.crypt);
 const body=a.body_=new Group();
 body.add(...a.root.children);a.root.add(body);
 return a;
}
function validLegs(a){
 const limbs=legs(a);
 assert.equal(limbs.length,4,a.root.name);
 const n=new Vector3();
 for(const {geometry:g} of limbs){
  const {normal,position}=g.attributes;
  assert.equal(position.usage,DynamicDrawUsage);
  assert.equal(normal.usage,DynamicDrawUsage);
  assert.ok(g.index.array.every(i=>i<position.count));
  for(const attribute of Object.values(g.attributes)){
   assert.equal(attribute.count,position.count);
   assert.ok(attribute.array.every(Number.isFinite));
  }
  for(let i=0;i<normal.count;i++)assert.ok(Math.abs(n.fromBufferAttribute(normal,i).length()-1)<.001);
 }
}
function standing(a){
 const paws=supports(a);
 assert.equal(paws.length,4,a.root.name);
 a.root.updateMatrixWorld(true);
 assert.ok(paws.every(p=>Math.abs(bottom(p))<.003),a.root.name+' soles');
 const places=paws.map(p=>p.getWorldPosition(new Vector3()));
 assert.equal(new Set(places.map(p=>Math.sign(p.x)+','+Math.sign(p.z))).size,4);
 validLegs(a);
}

test('All nineteen V5 quadrupeds stand on four independent feet and keep their joints on a charge',async t=>{
 edition(t);
 const beasts=roster.filter(s=>s.id==='thorn'||s.key==='candle');
 assert.equal(beasts.length,19);
 for(const {key,set,road} of beasts){
  const a=set==='early'?early(road).cast.thorn:await late(key);
  const sample=(action,p)=>{
   if(a.tick)a.tick(2.1,false,{action,progress:p,distance:1.2,travel:p});
   else poseFoe(a,2.1,{[action]:p});
   a.root.updateMatrixWorld(true);
  };
  sample('idle',1);
  standing(a);
  const sleeve=legs(a)[0].geometry.attributes.position,still=sleeve.array.slice();
  sample('attack',.4);
  assert.equal(sleeve,legs(a)[0].geometry.attributes.position);
  assert.ok(still.some((x,i)=>Math.abs(x-sleeve.array[i])>.001),key);
  validLegs(a);
  assert.ok(a.contact().every(Number.isFinite));
  sample('idle',1);
  assert.deepEqual(sleeve.array,still,key+' can seek back to the same pose');
 }
});

test('The late wolves, wax hound and aurochs keep a supporting pair against the tilt of the torso',async t=>{
 edition(t);
 for(const key of ['frost','ash','candle','aurochs']){
  const a=await late(key),paws=supports(a),raised=new Set();
  for(let i=0;i<=24;i++){
   const t=i/24;
   a.body_.rotation.set(.035,.11,.027*Math.cos(11*t));
   a.body_.updateMatrix();
   poseFoe(a,t,{move:1});
   a.root.updateMatrixWorld(true);
   const y=paws.map(bottom);
   assert.ok(y.every(v=>v>-.003),key+' foot below ground');
   assert.ok(y.filter(v=>v<.003).length>=2,key+' lost both diagonals');
   y.forEach((v,j)=>{if(v>.07)raised.add(j)});
  }
  assert.equal(raised.size,4,key+' each paw swings free');
  for(let i=0;i<=8;i++){
   poseFoe(a,2.1,{fall:i/8});
   a.root.updateMatrixWorld(true);
   assert.ok(Math.abs(bottom(a.root))<.004,key+' collapse '+i);
  }
 }
});

test('The Weir wolf and river hounds keep the early charge clock and settle on their sides',t=>{
 edition(t);
 for(const road of ['weir','ford','ferry','glassfen','honey']){
  const a=early(road).cast.thorn;
  a.tick(0,true,{action:'idle'});
  const jaw=a.jaw.rotation.x;
  for(const progress of [.22,.47,.67]){
   a.tick(1.1,false,{action:'attack',progress,distance:1.1,height:-.45});
   assert.ok(bottom(a.root)>-.004,road);
   if(progress===.47){
    assert.ok(a.jaw.rotation.x>jaw+.17);
    if(a.riverHound||a.wolf)assert.ok(a.contact('tip')[2]>a.contact('head')[2]+.15);
   }
  }
  for(const progress of [.4,.75,1]){
   a.tick(1.2,false,{action:'death',progress});
   assert.ok(Math.abs(bottom(a.root))<.004,road+' collapse '+progress);
  }
  a.tick(.4,false,{action:'idle'});
  standing(a);
 }
});

test('Mobile wolf retains its muzzle, expression, coat markings and toe placement at a lower mesh count',async t=>{
 const dataset=edition(t);
 const full=await late('frost'),ash=await late('ash');
 const triangles=a=>a.root.getObjectsByProperty('isMesh',true).reduce((total,o)=>
  total+(o.geometry.index||o.geometry.attributes.position).count/3,0);
 const coat=a=>a.root.getObjectByName('Saddle and brisket').geometry.attributes.pigment.array;
 assert.ok(coat(full).some((c,i)=>c!==coat(ash)[i]));
 assert.ok(full.wolf&&ash.wolf);
 for(const a of [full,ash]){
  const jaw=a.root.getObjectByName('Jaw'),eyes=a.root.getObjectByName('Eyes');
  poseFoe(a,0);
  const open=jaw.rotation.x,snout=a.contact()[2];
  poseFoe(a,3.6);
  assert.ok(eyes.scale.y<.06);
  poseFoe(a,2.1,{attack:.51});
  assert.ok(jaw.rotation.x>open+.32);
  assert.ok(a.contact()[2]>snout);
 }
 globalThis.matchMedia=q=>({matches:q==='(pointer:coarse)'});
 const phone=await late('frost');
 assert.ok(triangles(phone)<.85*triangles(full));
 poseFoe(phone,1.2,{move:1,reduce:true});
 standing(phone);
 const p=phone.contact();
 poseFoe(phone,5.8,{move:1,reduce:true});
 assert.deepEqual(phone.contact(),p);
 delete dataset.cinema;delete dataset.diorama;
 const {thorn}=await makeFoes(studio(),{id:'rimeway'},{units:[{id:'thorn',side:'enemy'}]});
 assert.equal(thorn.wolf,undefined);
 assert.equal(legs(thorn).length,0);
});

test('Finishing a patrol preserves animated buffers, hides retired faces and never refines the same model twice',t=>{
 edition(t);
 const {cast,units}=early('glassfen');
 const {extra,thorn}=cast,shaft=extra.nocked.geometry;
 const leg=legs(thorn)[0].geometry;
 const old=extra.stave.geometry;
 const crop=refineGeometry(old,{level:2,range:{start:3,count:3}});
 assert.ok(crop.attributes.position.count<=12);
 const hidden=refineGeometry(old,{range:{start:0,count:0}});
 assert.equal(hidden.attributes.position.count,0);
 detail(cast,{units});
 assert.equal(legs(thorn)[0].geometry,leg);
 assert.equal(extra.nocked.geometry,shaft);
 assert.notEqual(extra.stave.geometry,old);
 const bow=extra.stave.geometry;
 assert.ok(bow.attributes.position.count>0);
 detail(cast,{units});
 assert.equal(bow,extra.stave.geometry);
 const attack=kind=>extra.tick(1.2,false,{action:'attack',kind,progress:.35,height:-.3,distance:4});
 attack('volley');
 assert.ok(extra.nocked.visible);
 const colours=shaft.attributes.pigment.array.slice();
 attack('fire');
 assert.ok(shaft.attributes.pigment.array.some((v,i)=>colours[i]!==v));
});

test('The four-channel relief plate repeats, mipmaps and preserves neutral values under the live paint switch',t=>{
 edition(t);
 const tile=enemyPlate();
 assert.equal(tile,enemyPlate());
 assert.equal(tile.wrapS,RepeatWrapping);
 assert.equal(tile.wrapT,RepeatWrapping);
 assert.equal(tile.minFilter,LinearMipmapLinearFilter);
 assert.ok(tile.generateMipmaps);
 const {width,height,data}=tile.image;
 assert.equal(data.length,4*width*height);
 for(let c=0;c<4;c++){
  let mean=0,contrast=0;
  for(let i=c;i<data.length;i+=4){mean+=data[i];contrast+=Math.abs(data[i]-128)}
  assert.ok(Math.abs(mean/(width*height)-128)<1);
  assert.ok(contrast/(width*height)>10);
 }
 function paint(beast){
  const mesh={isMesh:true,geometry:{attributes:{pigment:{}}},material:{side:DoubleSide,uniforms:{},
   vertexShader:'',fragmentShader:'varying float figure; void main(){\n// Roll off sunlit stone\n}'}};
  finishFigure({root:{traverse:visit=>visit(mesh)}},beast);
  return mesh.material;
 }
 for(const beast of ['cold','warm']){
  const material=paint(beast);
  assert.equal(material.uniforms.v4bPaint,v4bPaint);
  assert.equal(material.uniforms.enemyEtching.value,tile);
  assert.match(material.fragmentShader,/if\(!v4bPaint\)[^]*textureGrad\(enemyEtching/);
 }
 assert.doesNotMatch(paint('').fragmentShader,/enemyEtching/);
});

test('The study has unique entries, matching campaign paint names and WebP fallback views for every enemy',()=>{
 assert.equal(new Set(roster.map(s=>s.key)).size,roster.length);
 for(const {key,name,road,id,set} of roster){
  if(set==='early')assert.equal(patrols[road][['mire','extra','thorn'].indexOf(id)],name);
  for(let i=0;i<viewCount(key);i++){
   const file=new URL('./dist/v4/diorama/models/stills/'+key+'-'+i+'.webp',import.meta.url);
   assert.equal(readFileSync(file).toString('ascii',8,12),'WEBP');
  }
 }
});
