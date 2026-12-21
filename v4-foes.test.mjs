import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {METAL,ENAMEL,GLOW,BROCADE,rgb} from './dist/shrine/forge.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';
import {enemy as chorister} from './dist/v2/foes.mjs';
import {makeFoes,poseFoe} from './dist/lantern/foes.mjs';
import {direct} from './dist/v2/glassfen/foes-craft.mjs';
import {start} from './dist/v2/glassfen/rules.mjs';
import {dressPatrol} from './dist/shrine/road-foes.mjs';
import {levy} from './dist/varda/cast-patrol.mjs';
import {vigil} from './dist/v3/glassfen/vigil.mjs';
import {vestFoes} from './dist/v4/scene/foes.mjs';
import {paintFigure} from './dist/v4/scene/figures.mjs';

function studio(width){
 return {actors:new Group(),paint:new MeshBasicMaterial({side:DoubleSide}),
  gl:{domElement:{clientWidth:width,clientHeight:900}}};
}
const patrol=art=>Object.fromEntries(['mire','extra','thorn'].map(id=>[id,enemy(art,id)]));
test('Painting the Sentry keeps the nocked arrow colour in sync with the next attack',()=>{
 const a=enemy(studio(1280),'extra');
 const {surface,pigment}=a.nocked.geometry.attributes;
 const tip=surface.array.indexOf(GLOW);
 assert.ok(tip>=0);
 a.nocked.material.uniforms={pigments:{value:1}};
 paintFigure(a.root);
 assert.equal(surface.getX(tip),128+GLOW);
 for(const kind of ['fire','volley','fire']){
  a.tick(3.8,false,{action:'attack',kind,progress:.35,height:-.76,distance:4.1});
  assert.ok(a.nocked.visible);
  const expected=rgb(kind==='volley'?'9ff642':'ff7821');
  assert.deepEqual(pigment.array.slice(3*tip,3*tip+3),new Float32Array(expected));
 }
});

function fittings(a){
 const pieces=[];
 a.root.traverse(o=>{if(o.userData.v4Fitting)pieces.push(o)});
 return pieces;
}

function inspect(mesh){
 const {position,normal,surface}=mesh.geometry.attributes;
 for(const attr of Object.values(mesh.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
 assert.ok(surface.array.every(t=>[METAL,ENAMEL,GLOW,BROCADE].includes(t)));
 const p=new Vector3(),u=new Vector3(),v=new Vector3(),n=new Vector3();
 for(let i=0;i<position.count;i+=3){
  p.fromBufferAttribute(position,i);
  u.fromBufferAttribute(position,i+1).sub(p);
  v.fromBufferAttribute(position,i+2).sub(p);
  n.fromBufferAttribute(normal,i);
  assert.ok(u.cross(v).dot(n)>1e-9&&Math.abs(n.length()-1)<1e-5,mesh.name);
 }
 return position.count/3;
}
function clearance(pieces,pose){
 for(let i=0;i<=64;i++){
  pose(i/64);
  for(const mesh of pieces){
   const p=mesh.geometry.attributes.position.array,m=mesh.matrixWorld.elements;
   let y=Infinity;
   for(let j=0;j<p.length;j+=3)y=Math.min(y,m[1]*p[j]+m[5]*p[j+1]+m[9]*p[j+2]+m[13]);
   assert.ok(y>=0,mesh.name+' below floor at '+i+'/64');
  }
 }
}
function pose(a,action,progress,height=0){
 a.tick(2.18,false,{action,progress,height,distance:a.id==='extra'?4:1.3,steps:2});
 a.root.updateMatrixWorld(true);
}
function performance(a){
 return [['idle',1],['move',.37],['attack',.37099,-.38],['attack',.371,-.38],
  ['attack',.46,.38],['guard',.42],['stun',.4],['hurt',.58],['death',.35],['death',1]].map(args=>{
  pose(a,...args);
  return [a.nocked?.visible,...a.contact(),...a.contact('guard'),...a.contact('head'),
   ...a.legs.flatMap(leg=>leg.foot.matrixWorld.elements)];
 });
}
function sightlines(head,pieces,eye){
 for(const s of [-1,1])for(const yaw of [-.71,0,.71])for(const pitch of [0,.46]){
  const origin=head.localToWorld(new Vector3(s*eye[0],eye[1],eye[2]));
  const dir=new Vector3(Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).transformDirection(head.matrixWorld);
  const hits=new Raycaster(origin,dir).intersectObjects(pieces);
  assert.equal(hits.length,0,hits[0]?.object.name+' covers the eyes');
 }
}

for(const width of [390,1440])test('V4 Glassfen · moving bells, crests and pinions at '+width+'px',()=>{
 const art=studio(width),units=patrol(art),state=start();
 vigil(art,units);
 const before=Object.values(units).map(a=>[a,performance(a),direct(a.neck).geometry.attributes.uv.array]);
 units.mara={root:new Group()};
 assert.ok(before.every(([a])=>!fittings(a).length));
 vestFoes(art,units,state);
 vestFoes(art,units,state);
 assert.equal(units.mara.root.children.length,0);
 let tris=0;
 for(const [a,contacts,uv] of before){
  const pieces=fittings(a),head=direct(a.neck);
  assert.equal(pieces.length,a.royalBoar?1:4);
  assert.equal(head.geometry.attributes.uv.array,uv);
  if(!a.royalBoar){
   assert.equal(head.geometry.drawRange.count,a.neck.userData.crestStart);
   assert.equal(head.getObjectByName(a.ranger?'Ibis flight':'Broken sun').visible,false);
   for(const arm of a.arms)assert.ok(pieces.some(o=>o.parent===direct(arm.shoulder)));
  }
  for(const mesh of pieces){
   assert.equal(mesh.material,art.paint);
   tris+=inspect(mesh);
  }
  assert.deepEqual(performance(a),contacts);
  pose(a,'idle',1);
  sightlines(head,pieces,a.royalBoar?[.132,.036,.257]:[.036,.099,.133]);
  clearance(pieces,t=>pose(a,'death',t));
 }
 assert.ok(tris<(width===390?7000:14000),tris+' triangles');
});

test('V4 road, winter and Varda patrols keep their own helmets',()=>{
 const art=studio(1440),state=start();
 for(const id of ['ford','scales','feast']){
  const units=id==='feast'?Object.fromEntries(['mire','extra','thorn'].map(key=>
   [key,levy(art,{id},{id:key,name:'Varda '+key})])):patrol(art);
  if(id!=='feast')dressPatrol(art,units,{id});
  const guards=[units.mire,units.extra];
  const heads=guards.map(a=>({...direct(a.neck).geometry.drawRange}));
  vestFoes(art,units,state);
  assert.deepEqual(guards.map(a=>direct(a.neck).geometry.drawRange),heads);
  for(const a of guards)assert.equal(fittings(a).length,3);
  const pieces=fittings(units.thorn);
  assert.equal(pieces.length,1);
  clearance(pieces,t=>pose(units.thorn,'death',t));
 }
});

test('V4 Sunken Choir · crowns leave the eyes, bells and arrow clear',()=>{
 const art=studio(1440),units={knight:chorister(art,'knight'),east:chorister(art,'cantor')};
 const state={units:Object.keys(units).map(id=>({id,side:'enemy'}))};
 vestFoes(art,units,state);
 for(const a of Object.values(units)){
  const parts=fittings(a);
  assert.equal(parts.length,1);
  inspect(parts[0]);
  pose(a,'idle',1);
  sightlines(direct(a.head),parts,a.stave?[.067,.206,.204]:[.066,.176,.196]);
  clearance(parts,t=>pose(a,'death',t));
 }
});

test('V4 Lantern patrols · all nine moving crests use a single original joint',async()=>{
 const art=studio(1440),state=start(),seen=new Set();
 for(const id of ['quarry','rimeway','stormlift']){
  const units=await makeFoes(art,{id},state);
  vestFoes(art,units,state);
  for(const a of Object.values(units)){
   seen.add(a.type);
   const parts=fittings(a);
   assert.equal(parts.length,1);
   assert.ok(parts[0].parent.isMesh);
   assert.ok(inspect(parts[0])<2000);
   clearance(parts,fall=>{
    poseFoe(a,2,{fall});
    a.root.updateMatrixWorld(true);
   });
  }
 }
 assert.equal(seen.size,9);
});
