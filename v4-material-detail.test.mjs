import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Raycaster,ShaderMaterial,Texture,TextureLoader,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {ENEMY} from './dist/shrine/forge.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {resident} from './dist/varda/film-residents.mjs';
import {finePlates,paintedPlate,paintSource} from './dist/shrine/lacquer.mjs';
import {clothPaint,coatGrid,raincoatChart} from './dist/shrine/companion-weave.mjs';
import {facePaint} from './dist/shrine/companion-faces.mjs';
import {paintResident,paintDask,paintPetar} from './dist/shrine/painted-head.mjs';
import {portraitInk} from './dist/shrine/portrait-ink.mjs';
import {portraitDetail,tempera,workshop} from './dist/v4/scene/tempera.mjs';

const residents={scribe:'sera',baker:'sima',council:'councillor',surveyor:'surveyor'};

function canvas(t){
 const scales=[];
 const gradient=()=>({addColorStop(){}});
 const context=new Proxy({scale:(x,y)=>scales.push([x,y]),createRadialGradient:gradient,createLinearGradient:gradient},
  {get:(obj,key)=>obj[key]??(()=>{})});
 const document={documentElement:{dataset:{edition:'v3',illumination:'v4'}},createElement:()=>({getContext:()=>context})};
 for(const [name,value] of Object.entries({document,Path2D:class{}})){
  const old=Object.getOwnPropertyDescriptor(globalThis,name);
  t.after(()=>old?Object.defineProperty(globalThis,name,old):delete globalThis[name]);
  globalThis[name]=value;
 }
 const faceMap=new Texture();
 faceMap.userData.closePortraits=true;
 const paint=new ShaderMaterial({fragmentShader:paintSource(tempera,portraitDetail),
  uniforms:{faceMap:{value:faceMap},pigments:{value:null},detailTier:{value:2}}});
 return {paint,scales};
}

test('V4 close-ups use native masters and compact plates stay available offline',async()=>{
 assert.equal(finePlates(true,{deviceMemory:8}),false);
 assert.equal(finePlates(false,{deviceMemory:2}),false);
 assert.equal(finePlates(false,{connection:{saveData:true}}),false);
 assert.equal(finePlates(false,{}),true);
 const singles=['mara','lida','marko','petar','dask',...Object.values(residents)];
 for(const name of [...singles,'vesna','brush','brocade','pigments','archer-mage','guard-healer','smith-scout']){
  const webp=readFileSync('dist/v4/art/detail/'+name+'.webp');
  assert.equal(webp.toString('ascii',8,16),'WEBPVP8 ');
  const size=name.includes('-')?[1774,887]:[1254,1254];
  assert.deepEqual([webp.readUInt16LE(26)&16383,webp.readUInt16LE(28)&16383],size);
  const folder=name.includes('-')||singles.includes(name)?'faces':'materials';
  const png=readFileSync('art/v4/masters/'+folder+'/'+name+'.png');
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],size);
 }
 const loads=[];
 const load=async url=>{loads.push(url);if(url.includes('/detail/'))throw Error('missing master');return url};
 assert.equal(await paintedPlate('mara',true,load),'../v4/art/faces/mara.webp');
 assert.equal(await paintedPlate('brush',false,load),'../v4/art/brush.webp');
 assert.deepEqual(loads,['../v4/art/detail/mara.webp','../v4/art/faces/mara.webp','../v4/art/brush.webp']);
});

test('Each resident keeps the same painted features on the moving head at both resolutions and after a failed load',async t=>{
 const {paint}=canvas(t);
 const art={actors:new Group(),paint};
 art.illumination=workshop(art);
 const paths=[];
 let offline=false;
 t.mock.method(TextureLoader.prototype,'loadAsync',async url=>{
  paths.push(new URL(url).pathname.split('/v4/art/')[1]);
  if(offline&&url.includes('/detail/'))throw Error('offline');
  return new Texture();
 });
 for(const [role,name] of Object.entries(residents)){
  const webp=readFileSync('dist/v4/art/faces/'+name+'.webp');
  assert.deepEqual([webp.readUInt16LE(26)&16383,webp.readUInt16LE(28)&16383],[887,887]);
  let marks;
  for(const mode of ['detail','compact','fallback']){
   offline=mode==='fallback';
   paint.uniforms.faceMap.value.userData.closePortraits=mode!=='compact';
   const actor=resident(role,art);
   assert.ok(await actor.ready,role);
   const head=actor.neck.children.find(mesh=>mesh.isMesh);
   const {faceAxis,faceRows,tempera,temperaMap}=head.material.uniforms;
   assert.equal(tempera.value,1);
   assert.equal(!!temperaMap.value.userData.closePortrait,mode==='detail');
   assert.ok(head.geometry.attributes.surface.array.includes(ENEMY|128));
   assert.ok(head.geometry.attributes.position.count/3<11000);
   const points=[...faceAxis.value.toArray(),...faceRows.value.toArray()];
   marks??=points;
   points.forEach((x,i)=>assert.ok(Math.abs(x-marks[i])<1e-6,role+' '+mode));
   const detail='detail/'+name+'.webp',compact='faces/'+name+'.webp';
   assert.deepEqual(paths.splice(0),offline?[detail,compact]:[mode==='detail'?detail:compact]);
   head.material.dispose();
   actor.root.removeFromParent();
  }
 }
});

test('Residents keep their painted landmarks on the carving at companion scale through a turn',async t=>{
 const {paint}=canvas(t);
 const art={actors:new Group(),paint};
 art.illumination=workshop(art);
 t.mock.method(TextureLoader.prototype,'loadAsync',async()=>new Texture());
 const mara=soldier('mara',art),reference=mara.neck.children.find(m=>m.isMesh);
 const worldGap=(mesh,h)=>mesh.localToWorld(new Vector3(-h,0,0)).distanceTo(mesh.localToWorld(new Vector3(h,0,0)));
 const expected={
  // Skull width, half pupil distance on the grid, eye, nose tip, lip seam.
  scribe:[.916,39.5,116,78,45],baker:[1.018,38,114,78,44],
  council:[1.025,35.5,118,76,41],surveyor:[.975,37.5,117,77,43]
 };
 for(const [role,[width,gap,...rows]] of Object.entries(expected)){
  const actor=resident(role,art);
  assert.ok(await actor.ready);
  const head=actor.neck.children.find(m=>m.isMesh);
  const {facePanel,faceModel}=head.material.uniforms;
  assert.equal(facePanel.value.z,gap);
  assert.deepEqual(faceModel.value.toArray().slice(0,3),rows);
  const [eye,nose,lip]=rows.map(n=>n/1000),halfGap=gap*width/1000;
  assert.equal(head.scale.x,head.scale.y);
  assert.equal(head.scale.y,head.scale.z);
  const ratio=worldGap(head,halfGap)/worldGap(reference,.0368);
  assert.ok(Math.abs(ratio-1)<(role==='council'?.081:.05),role+' eye spacing');
  const at=(x,y,yaw=0)=>{
   const dir=new Vector3(Math.sin(yaw),.085,Math.cos(yaw)).normalize();
   const target=head.localToWorld(new Vector3(x,y,.08));
   const [hit]=new Raycaster(target.addScaledVector(dir,.5),dir.negate()).intersectObject(head,false);
   assert.equal(head.geometry.attributes.surface.getX(hit.face.a),ENEMY|128,role+' obstructed at '+[x,y,yaw]);
   return head.worldToLocal(hit.point).z;
  };
  for(const side of [-1,1])for(const yaw of [-.68,0,.68]){
   at(side*halfGap,eye,yaw);
   at(side*.01,lip,yaw);
  }
  assert.ok(at(0,nose)>at(0,eye)+.012,role+' projecting tip');
  assert.ok(Math.min(at(0,lip-.005),at(0,lip+.005))>at(0,lip)+.002,role+' recessed lip seam');
  head.material.dispose();
 }
});

test('The watch redraws both coats across the full cloak cell without allocating another atlas',t=>{
 const {paint,scales}=canvas(t);
 for(const [role,id] of [['torch','smith'],['marshal','guard']]){
  const material=clothPaint(id,paint,role);
  assert.match(material.fragmentShader,/#define CIVIC_BROCADE/);
  const {width,height}=material.uniforms.vesture.value.image;
  assert.deepEqual([width,height],[1024,1536]);
  const m={uv:[]};
  coatGrid(m,0,32,16,raincoatChart(role),{cape:true});
  const extent=(i,n)=>{
   const coords=m.uv.filter((_,j)=>j%2===i);
   return Math.round(n*(Math.max(...coords)-Math.min(...coords)));
  };
  assert.deepEqual([extent(0,width),extent(1,height)],[1012,1012]);
  material.dispose();
 }
 assert.equal(scales.filter(([x,y])=>x===506/250&&y===x).length,2);
 paint.uniforms.detailTier.value=.75;
 paint.uniforms.unitPixels={value:290};
 const collar=clothPaint('healer',paint);
 collar.onBeforeRender();
 assert.equal(collar.uniforms.vesture.value.image.width,512);
 paint.uniforms.unitPixels.value=930;
 collar.onBeforeRender();
 assert.equal(collar.uniforms.vesture.value.image.width,1024);
 collar.dispose();
 delete document.documentElement.dataset.illumination;
 assert.equal(raincoatChart('torch'),'brocade');
 assert.equal(raincoatChart('marshal'),'brocade');
});

test('The eight close-up portraits adopt their own painted marks and share five sheets',async t=>{
 const {paint}=canvas(t);
 const loads=t.mock.method(TextureLoader.prototype,'loadAsync',async url=>{
  assert.match(url,/v4\/art\/detail\//);
  const map=new Texture();map.name=url;return map;
 });
 const roles={archer:[1.04,270],mage:[.98,273],guard:[1.15,274],healer:[1.025,277],smith:[1.174,282],scout:[1.037,271]};
 for(const [role,[width,gap]] of Object.entries(roles)){
  const face=facePaint(role,paint);
  assert.ok(await face.userData.ready);
  const {visageBox,visageRows,enemyMap}=face.uniforms;
  const box=visageBox.value;
  assert.equal(box.y*2*887,gap);
  assert.ok(Math.abs(.034*width/.256*box.z-box.y)<1e-6);
  const [pupil,nose,lip,chin]=visageRows.value.toArray();
  assert.ok(pupil<nose&&nose<lip&&lip<chin&&chin<1);
  assert.ok(enemyMap.value.userData.closePortrait);
  assert.ok(face.fragmentShader.indexOf('#define CLOSE_PORTRAITS')<face.fragmentShader.indexOf('vec3 portraitPigment('));
  face.dispose();
 }
 for(const [role,gap] of [['torch',391],['marshal',401]]){
  const face=paintResident(portraitInk(paint,role,()=>{}),paint,role);
  assert.ok(await face.userData.ready);
  assert.equal(Math.round(face.uniforms.faceAxis.value.w*2*1254/887),gap);
  assert.ok(face.fragmentShader.indexOf('#define CLOSE_PORTRAITS')<face.fragmentShader.indexOf('vec3 faceColour('));
  face.dispose();
 }
 assert.equal(loads.mock.callCount(),5);
});

test('The Daybreak and epilogue close-ups keep Dask’s three moving expression rows and Petar’s single face',async t=>{
 const {paint}=canvas(t);
 t.mock.method(TextureLoader.prototype,'loadAsync',async url=>{
  assert.match(url,/v4\/art\/detail\/(dask|petar)\.webp/);
  return new Texture();
 });
 for(const [name,project,gap,rows] of [['dask',paintDask,397,3],['petar',paintPetar,380,1]]){
  const local=portraitInk(paint,name,()=>{});
  const ink=local.uniforms.enemyMap.value;
  const face=project(local,paint);
  assert.ok(await face.userData.ready);
  assert.equal(Math.round(face.uniforms.faceAxis.value.w*2*1254/887),gap);
  assert.equal(face.uniforms.facePanel.value.w,rows);
  assert.equal(face.uniforms.enemyMap.value,rows===3?ink:null);
  face.dispose();
 }
});

test('Unreachable masters restore the compact faces and their original registration',async t=>{
 const {paint}=canvas(t);
 const loads=t.mock.method(TextureLoader.prototype,'loadAsync',async url=>{
  if(url.includes('/detail/'))throw Error('offline');
  assert.match(url,/v4\/art\/faces\//);
  return new Texture();
 });
 const face=facePaint('guard',paint);
 const watch=paintResident(portraitInk(paint,'torch',()=>{}),paint,'torch');
 assert.deepEqual(await Promise.all([face.userData.ready,watch.userData.ready]),[true,true]);
 assert.equal(face.uniforms.visageBox.value.y*2,.318);
 assert.equal(watch.uniforms.faceAxis.value.w,139);
 assert.equal(loads.mock.callCount(),4);
 face.dispose();watch.dispose();
});
