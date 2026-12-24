import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {jolt,impact} from './dist/v4/diorama/motion.mjs';
import {blows} from './dist/v4/diorama/realm/blows.mjs';

const dir=new URL('./dist/v4/diorama/',import.meta.url),read=p=>readFileSync(new URL(p,dir),'utf8');
const pages=['play','phoenix','village','company'];
const board={point:id=>[id.charCodeAt(0)-65,0,+id.slice(1)]};
const make=()=>{let mesh;const fx=blows({hidden:{add:m=>mesh=m}},board);return {fx,mesh}};
const strike=(progress,hits,kind='strike')=>({progress,event:{kind,order:kind,from:'C3',to:'D3',hits}});

test('Every diorama page exists, shares one stylesheet and keeps its own save',()=>{
 for(const page of pages){
  const html=read(page+'/index.html');
  assert.match(html,/realm\/gilding\.css/,page);
  assert.match(html,new RegExp('data-diorama'+(page==='play'?'>':'="'+page+'"')),page);
 }
 for(const page of ['phoenix','village','company'])assert.match(read(page+'/index.html'),/private-save\.js/,page);
});
test('Every scan the realm names is there with its relief',()=>{
 const names=read('realm/scans.mjs').match(/local=\[([^\]]+)\]/)[1].match(/\w+/g);
 for(const n of names)for(const f of [n+'.webp',n+'-relief.jpg'])assert.ok(existsSync(new URL('realm/scans/'+f,dir)),f);
 assert.equal(readdirSync(new URL('realm/scans/',dir)).filter(f=>f.endsWith('.webp')).length,names.length);
});
test('The stylesheet braces balance',()=>{
 const css=read('realm/gilding.css').replace(/\/\*[\s\S]*?\*\//g,'');
 assert.equal(css.split('{').length,css.split('}').length);
});
test('Blows wait for contact, scale with harm and respect reduced motion',()=>{
 const {fx,mesh}=make(),hit=d=>[{id:'x',at:'D3',damage:d,element:'fire'}];
 assert.equal(fx.tick(strike(impact-.02,hit(8))),null);assert.equal(mesh.visible,false);
 const small=fx.tick(strike(impact+.02,hit(4))),large=fx.tick(strike(impact+.02,hit(12)));
 assert.ok(mesh.visible&&large.k>small.k&&small.k>0);
 fx.tick(strike(impact+.02,hit(8)),true);assert.equal(mesh.visible,false);
 assert.equal(fx.tick(strike(impact+.02,hit(-8),'mend')),null);assert.equal(mesh.visible,true);
 fx.tick(null);assert.equal(mesh.visible,false);
});
test('Only harm shakes the camera',()=>{
 const peak=hits=>Math.max(...Array.from({length:60},(_,i)=>Math.abs([jolt(strike(i/60,hits))].flat()[0]||0)));
 assert.equal(peak([{damage:-8}]),0);assert.ok(peak([{damage:12}])>peak([{damage:3}]));
});
test('Auto glides: it never cuts, keeps half the board in view and barely turns',async()=>{
 const src=read('realm/director.mjs').replace(/^import \{battleFocus.*$/m,'const original=()=>({});').replace(/^import \{makeActionFocus.*$/m,'const makeActionFocus=()=>({});').replace(/^export \{manualBeat.*$/m,'');
 const {glide,calm}=await import('data:text/javascript,'+encodeURIComponent(src));
 const home={look:[0,1,0],span:39,yaw:-.37,pitch:.6},near={look:[3,1,2],span:6,yaw:1.07,pitch:.33};
 const shot=calm(near,home,false),slide=glide();
 assert.ok(shot.span>=12.6&&Math.abs(shot.yaw-home.yaw)<=.321&&shot.pitch>=.449);
 let last=slide.step(home,0);
 for(let t=1/60;t<3;t+=1/60){
  const v=slide.step(shot,t);
  assert.ok(Math.abs(Math.log(v.span/last.span))<.05&&Math.abs(v.yaw-last.yaw)<.02,'cut at '+t);
  assert.ok(v.span>=shot.span-1e-6,'overshoot');last=v;
 }
 assert.ok(Math.abs(last.span-shot.span)<.05);
});
test('The firebird has long displayed wings, a small high head and a wide train',async()=>{
 const {Box3,Group,MeshBasicMaterial,Vector3}=await import('./dist/shrine/vendor/three.module.min.js');
 const {makePhoenix}=await import('./dist/v4/diorama/phoenix/phoenix.mjs');
 const art={solids:new Group(),paint:new MeshBasicMaterial()},{root,pose}=makePhoenix(art);
 const size=n=>new Box3().setFromObject(root.getObjectByName(n),true).getSize(new Vector3());
 for(const state of [{spread:.95},{flight:1},{flight:1,dive:1},{spread:.95,brokenLeft:true},{fall:1}]){
  pose(.4,state);root.updateMatrixWorld(true);
  const all=new Box3().setFromObject(root,true);assert.ok([...all.min,...all.max].every(Number.isFinite),JSON.stringify(state));
 }
 pose(.2,{spread:1});root.updateMatrixWorld(true);
 const all=new Box3().setFromObject(root,true).getSize(new Vector3()),body=size('Heart of the gate');
 assert.ok(all.x>9&&all.x>5*body.x);assert.ok(size('Silken streamers').x>7);assert.ok(size('Falcon mask').y<body.y*.6);
});
test('The dioramas keep the paint of V4 and add only ground, lamps and fire',async()=>{
 const {surface}=await import('./dist/v4/diorama/realm/surface.mjs');
 const {groundMaterial}=await import('./dist/v4/diorama/matter.mjs');
 const {stone,setting}=await import('./dist/v4/diorama/acts/stone.mjs');
 const {themes}=await import('./dist/v4/diorama/acts/themes.mjs');
 const {paintSource}=await import('./dist/shrine/lacquer.mjs');
 const {tempera,paintMap}=await import('./dist/v4/scene/tempera.mjs');
 const painted=()=>({uniforms:{},vertexShader:'if(abs(mode-2.)<.1){\n }',fragmentShader:paintMap+paintSource(tempera)});
 const finishes=[m=>groundMaterial(m),...[0,1,2].map(look=>m=>surface(m,{},{look})),
  ...Object.values(themes).map(t=>m=>surface(m,{},{look:3,rock:stone(t),setting:setting(t)}))];
 for(const finish of finishes){
  const material=painted();finish(material);
  assert.ok(material.fragmentShader.includes(tempera),'the painter’s tempera is still applied');
  assert.match(material.fragmentShader,/vec3 mWash\(/);
  assert.doesNotMatch(material.fragmentShader,/mScan|scanColour|mDevelop\(lin/,'no photograph replaces it');
 }
 for(const page of ['scene.mjs','acts/stage.mjs'])assert.doesNotMatch(read(page),/waterMaterial|willowMaterial|fallMaterial|from '\.\/water\.mjs'/,page+': water and willow stay the game’s own');
});

test('The dioramas show the lacquer and gold rim of V4',()=>{
 // Battles get the rim from the game's own board; nothing may cover it.
 assert.match(read('../scene/diorama.mjs'),/export function rim\(art,line,rise,act\)/);
 assert.match(read('realm/case.mjs'),/import \{rim\} from '\.\.\/\.\.\/scene\/diorama\.mjs'/);
 for(const page of ['scene.mjs','acts/stage.mjs','phoenix/scene.mjs'])assert.doesNotMatch(read(page),/base\.mjs/,page+': no tray round the board');
 assert.ok(!existsSync(new URL('base.mjs',dir)));
});
