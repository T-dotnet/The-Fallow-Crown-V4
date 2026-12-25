import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import vm from 'node:vm';
import {sculptedPages,swaps} from './tools/stage-v4b.mjs';

const dist=new URL('dist/',import.meta.url),read=path=>readFileSync(new URL(path,dist),'utf8');

// Resolve modules the way a V4b page does, for the imports made below.
const hooks=registerHooks({resolve(specifier,context,next){
 const found=next(specifier,context);
 if(!found.url.startsWith(dist.href))return found;
 const local=url=>'/'+(url||'').slice(dist.href.length);
 const name=local(found.url),from=context.parentURL?.startsWith(dist.href)?local(context.parentURL):'';
 const scope=Object.keys(swaps.scopes).find(s=>from.startsWith(s)&&swaps.scopes[s][name]);
 const to=scope?swaps.scopes[scope][name]:swaps.imports[name]||name;
 return to===name?found:{...found,url:new URL(to.slice(1),dist).href};
}});
after(()=>hooks.deregister());
const T=await import('./dist/shrine/vendor/three.module.min.js');
const studio=()=>({actors:new T.Group(),solids:new T.Group(),hidden:new T.Group(),u:{},
 paint:new T.ShaderMaterial({uniforms:{clockTime:{value:0},pigments:{value:null}}}),glow:new T.MeshBasicMaterial()});
const count=root=>{let n=0;root.traverse(o=>{if(o.isMesh)n+=(o.geometry.index||o.geometry.attributes.position).count/3});return n};
function sound(root,label){
 root.traverse(o=>{
  if(!o.isMesh)return;
  for(const [key,a] of Object.entries(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite),label+' '+o.name+' '+key);
 });
}

test('every V4b page is V4a’s page with the figure modules swapped',()=>{
 let pages=0;
 for(const {file,html} of sculptedPages()){
  assert.equal(read(file),html,'Rebuild '+file+' with node tools/stage-v4b.mjs');
  assert.match(html,/data-illumination="v4" data-cast="v4b"/,file);
  assert.doesNotMatch(html,/Version 4a/,file);
  assert.equal(html.match(/type="importmap"/g).length,1,file);
  const map=html.indexOf('type="importmap"'),first=html.search(/type="module"|rel="modulepreload"/);
  assert.ok(first<0||map<first,file+' names a module before its import map');
  assert.doesNotMatch(html,/href="\/v4\/(menu|map|acts|town|jobs|diary|show|summons|varda|lantern|dungeon)\/["?#]/,file+' links out of V4b');
  pages++;
 }
 assert.equal(pages,20);
});

test('boards, villages, shaders and paint stay V4a’s own files',()=>{
 const figures=[
  /^\/lantern\/(foes|foes-(beasts|crane|eel|engines)|phoenix(-plume|-wings)?|bird-actor|cast|scene)\.mjs$/,
  /^\/shrine\/(thorn|winter-beasts|colossus|thresher-rig|figures|companions|motion|cinema-optics)\.mjs$/,
  /^\/v2\/(glassfen\/foes-hooves|acts\/scene|scene)\.mjs$/,/^\/varda\/(cast-beasts|scene)\.mjs$/,
  /^\/v3\/(command\/spirit-models|glassfen\/scene|heroic\/(hunger|iney|kamen|volnya)-(craft|face|limbs|model|pelt|antlers|body|mantle|gold|head))\.mjs$/,
  /^\/v4\/(scene\/(stance|foes|sculpt)|diorama\/(film|figures))\.mjs$/
 ];
 for(const [name,to] of Object.entries(swaps.imports)){
  assert.ok(figures.some(f=>f.test(name)),name+' is not a figure module');
  assert.ok(existsSync(new URL(name.slice(1),dist)),name);
  assert.ok(existsSync(new URL(to.slice(1),dist)),to);
 }
});

test('the patrols and the lords take Version 5’s sculpture',async()=>{
 const {makeFoes}=await import('./dist/lantern/foes.mjs');
 const {carve}=await import('./dist/v4b/stage/finish.mjs');
 for(const [id,keys] of Object.entries({quarry:['thorn','mire','extra'],rimeway:['thorn','extra'],stormlift:['thorn','mire','extra']})){
  const units=await makeFoes(studio(),{id},{units:keys.map(key=>({id:key,side:'enemy'}))});
  for(const actor of Object.values(units)){
   const before=count(actor.root);
   carve(actor);const once=count(actor.root);carve(actor);
   assert.equal(count(actor.root),once,actor.type+' is rounded once');
   assert.ok(once>=before&&once<9e4,actor.type+' '+once);
   if(['mason','duelist','kite'].includes(actor.type))assert.equal(actor.root.getObjectByName('Balance').scale.y,1.1);
   sound(actor.root,actor.type);
  }
 }
 const {makeHunger}=await import('./dist/v3/heroic/hunger-model.mjs');
 const {makeKamen}=await import('./dist/v3/heroic/kamen-model.mjs');
 const {makePhoenix}=await import('./dist/lantern/phoenix.mjs');
 const {spiritModel}=await import('./dist/v3/command/spirit-models.mjs');
 for(const make of [makeHunger,makeKamen,makePhoenix,art=>spiritModel(art,'fire')])sound(make(studio()).root,make.name);
});

test('the company and the watch keep their paint and stand on the ground',async()=>{
 const {company}=await import('./dist/v2/company.mjs');
 const {enemy}=await import('./dist/v2/glassfen/foes.mjs');
 const {createCompanion}=await import('./dist/v2/recruits.mjs');
 const {fitStance}=await import('./dist/v4/scene/stance.mjs');
 const {fit}=await import('./dist/v4b/stage/stance.mjs');
 const {detail}=await import('./dist/v4b/stage/finish.mjs');
 const {animate}=await import('./dist/shrine/motion.mjs');
 const units={...company({}),guard:createCompanion('guard',{}),smith:createCompanion('smith',{}),mire:enemy({},'mire')};
 const inks=root=>{const set=new Set();root.traverse(o=>{if(o.isMesh)for(const v of o.geometry.attributes.surface.array)set.add(v)});return [...set].sort((a,b)=>a-b)};
 for(const [id,actor] of Object.entries(units)){
  const side=id==='mire'?'enemy':'hero';
  side==='hero'?fitStance(actor):fit(actor);
  const tags=inks(actor.root),before=count(actor.root);
  detail({[id]:actor},{units:[{id,side}]});
  const after=count(actor.root);
  assert.ok(after>before*1.5,id+' '+before+' → '+after);
  assert.deepEqual(inks(actor.root),tags,id+' keeps its surfaces');
  detail({[id]:actor},{units:[{id,side}]});
  assert.equal(count(actor.root),after,id+' is finished once');
  if(side==='enemy'){actor.tick(2.1,false,{action:'idle'})}else animate(actor,2.17);
  actor.root.updateMatrixWorld(true);
  for(const leg of actor.legs){
   const floor=new T.Box3().setFromObject(leg.foot,true).min.y;
   assert.ok(Math.abs(floor)<.02,id+' '+floor);
  }
 }
});

test('V4b’s cut scenes wear the battles’ paint',async()=>{
 const {miniatures,photographed}=await import('./dist/v4/diorama/film.mjs');
 const {optics}=await import('./dist/shrine/cinema-optics.mjs');
 const {soldier}=await import('./dist/shrine/figures.mjs');
 const {fitStance}=await import('./dist/v4/scene/stance.mjs');
 const {detail}=await import('./dist/v4b/stage/finish.mjs');
 const {paintFigure}=await import('./dist/v4/scene/figures.mjs');
 const materials=root=>{const set=new Set();root.traverse(o=>{if(o.isMesh)set.add(o.material)});return set};
 const hair=root=>{let n=0;root.traverse(o=>{const uv=o.isMesh&&o.geometry.attributes.uv;if(uv)for(let i=0;i<uv.count;i++)if(uv.getY(i)<0)n++});return n>0};
 const player=()=>soldier('mara',{...studio(),illumination:{}});
 const art={...studio(),illumination:{}},fighter=player(),actor=player();
 fitStance(fighter);paintFigure(fighter.root);detail({mara:fighter},{units:[{id:'mara',side:'hero'}]});
 const before=materials(actor.root),coarse=count(actor.root);
 miniatures(art,[actor.root]);
 assert.ok(count(actor.root)>coarse*1.5);
 assert.deepEqual(materials(actor.root),before,'no relief material');
 assert.equal(hair(actor.root),hair(fighter.root),'hair is drawn as in battle');
 const once=count(actor.root);miniatures(art,[actor.root]);
 assert.equal(count(actor.root),once,'rounded once');
 const gl={render(){}},render=gl.render;photographed({...art,gl});
 assert.equal(gl.render,render,'the battle lens stays');
 const drawn=[];
 const lens=optics({...art,camera:{near:1},gl:{render:scene=>drawn.push(scene)},
  u:{unitPixels:{value:90},viewport:{value:new T.Vector2(1,1)}}},{act:1,battle:'ford'});
 lens.after();
 assert.doesNotMatch(drawn[0].children[0].material.fragmentShader,/texture(?:2D|Lod)\(ink/,'no blurred copy over the brushwork');
});

test('fitting rooms finish a figure when it is first posed, and leave townspeople alone',async()=>{
 const {recruit}=await import('./dist/shrine/companions.mjs');
 const {animate}=await import('./dist/shrine/motion.mjs');
 const mage=recruit('mage',studio()),resident=recruit('mage',studio());
 const before=count(mage.root);
 resident.civilian=true;
 animate(mage,1);animate(resident,1);
 assert.ok(count(mage.root)>before*2);
 assert.equal(count(resident.root),before);
});

test('V4b’s links stay in V4b and V4a’s stay in V4a',async()=>{
 const {route,campaignPath,saveEdition}=await import('./dist/v3/routes.mjs');
 const {companyLink,navigation}=await import('./dist/v4/company/routes.mjs');
 const held=globalThis.document;
 try{
  for(const [cast,root] of [[undefined,'/v4/'],['v4b','/v4b/']]){
   globalThis.document={documentElement:{dataset:{edition:'v3',illumination:'v4',campaign:'true',cast}}};
   assert.equal(route('/v2/map/?battle=ford'),root+'map/?battle=ford');
   assert.equal(route('/lantern/?v=2&battle=quarry'),root+'lantern/?v=3&battle=quarry');
   assert.equal(campaignPath(root+'jobs/'),'/v2/jobs/');
   assert.match(saveEdition(2),cast?/^Version 4b/:/^Version 4a/);
   const link=companyLink(root+'lantern/?v=3&battle=quarry',root+'map/');
   assert.ok(link.startsWith(root+'company/stone.html?'),link);
   const nav=navigation(new URL(link,'http://d').searchParams);
   assert.equal(nav.late,true);assert.equal(nav.home,root+'map/');
   assert.ok(nav.menu('mara','skills').startsWith(root+'company/?'));
  }
 }finally{if(held===undefined)delete globalThis.document;else globalThis.document=held}
});

test('the packaged V4b opens every room from its own addresses',()=>{
 const code=readFileSync(new URL('tools/artifact/compass.js',import.meta.url),'utf8').replaceAll("'/v4/","'/v4b/");
 let opened='';
 const location={href:'https://host/a/b/game/menu.html',pathname:'/a/b/game/menu.html',origin:'https://host',search:'',hash:'',assign:v=>{opened=v},replace(){}};
 const window={location,addEventListener(){}};
 vm.runInNewContext(code,{window,document:{},history:{pushState(){},replaceState(){}},URL,URLSearchParams,Object});
 assert.equal(window.__place.pathname,'/v4b/menu/');
 for(const [address,file] of [['/v4b/acts/battle.html?battle=ford','battle.html?battle=ford'],['/v4b/company/stone.html?pick=ivo','stone.html?pick=ivo'],
  ['/v4b/lantern/?v=3','lantern.html?v=3'],['/v4b/acts/#ford','acts.html#ford'],['/v2/','choir.html']]){
  window.__place.assign(address);
  assert.equal(opened,'https://host/a/b/game/'+file);
 }
});
