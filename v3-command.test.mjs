import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {phoneCommands} from './dist/v2/phone-command.mjs';
import {commandButton} from './dist/v2/command-art.mjs';
import {toolLayout,turnStrip,focusAfterDraw,actor} from './dist/v3/command/field.mjs';
import {enamel,nimbus,crownFrame,corner} from './dist/v3/command/enamel.mjs';
import {createHud as capitalHud} from './dist/varda/hud.mjs';
import {board as capitalMap,ids as districts} from './dist/varda/maps.mjs';
import {rules as capitalRules} from './dist/varda/combat.mjs';
import {chapters} from './dist/varda/story.mjs';
import {restoreCompany} from './dist/varda/gear.mjs';
import {board,ids,villageIds} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {makeHud} from './dist/lantern/hud.mjs';
import {byId} from './dist/lantern/story.mjs';
import {nests,unit} from './dist/lantern/roster.mjs';

const actions=html=>[...html.matchAll(/data-do="([^"]+)"/g)].map(m=>m[1]);
const keys=html=>[...html.matchAll(/data-key="([^"]+)"/g)].map(m=>m[1]);
const rail=html=>html.split('class="stack v3-rail"').at(1);
const clean=html=>assert.doesNotMatch(html,/undefined|NaN|Infinity|href="\/(?:v2|varda|lantern)\//);
const tags=['details','move','strike','arts','bag','guard','end'];

// Keep the actual renderers and event dispatchers. Only the DOM sinks for
// strings, delegated clicks, keyboard focus and layout rectangles are stubs.
function field(t){
 const nodes=new Map();
 function make(){
  const classes=new Set();
  return {ownerDocument:doc,dataset:{},attrs:{},events:{},children:[],innerHTML:'',
   style:{setProperty(k,v){this[k]=v}},firstElementChild:{innerText:''},
   classList:{contains:k=>classes.has(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k)},
   addEventListener(k,f){this.events[k]=f},removeEventListener(k){delete this.events[k]},
   setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},
   insertAdjacentHTML(){},append(node){node.parentNode=this;this.children.push(node);if(node.id)nodes.set('#'+node.id,node)},
   closest:()=>el('#play'),querySelector:q=>q==='.advice > span'?null:el(q),querySelectorAll:()=>[],
   focus(){doc.activeElement=this},contains(target){return this===target||this.children.includes(target)},
   showModal(){this.open=true},close(){this.open=false},getBoundingClientRect:()=>({width:0,height:0})};
 }
 function el(k){if(!nodes.has(k))nodes.set(k,make());return nodes.get(k)}
 const doc={documentElement:{clientWidth:1024,clientHeight:768,dataset:{campaign:'true',edition:'v3',encounter:'campaign'}},
  createElement:()=>make(),querySelector:el,body:{dataset:{}},events:{},
  addEventListener(k,f){this.events[k]=f},removeEventListener(k){delete this.events[k]}};
 el('#top').getBoundingClientRect=()=>({bottom:80,left:8,right:1016});
 el('.stack').getBoundingClientRect=()=>({top:670});
 el('#dock').getBoundingClientRect=()=>({top:614});
 for(const [key,value] of Object.entries({document:doc,location:new URL('https://game.test/v3/acts/battle.html?battle=ford')})){
  const original=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>original?Object.defineProperty(globalThis,key,original):delete globalThis[key]);
 }
 const top=el('#top'),dock=el('#dock'),paper=el('#paper'),tools=el('#tools');
 return {el,doc,top,dock,paper,tools};
}

function check(top,dock,state){
 const row=rail(dock.innerHTML);
 assert.ok(row);
 assert.deepEqual(actions(row),tags);
 assert.deepEqual(keys(top.innerHTML),state.timeline);
 assert.match(top.innerHTML,/aria-current="step"/);
 assert.match(top.innerHTML,/Inspect Now/);
 assert.equal((row.match(/aria-pressed="true"/g)||[]).length,1);
 const u=state.units.find(u=>u.id===state.active);
 assert.ok(row.includes(u.hp+' of '+u.max+' HP'));
 assert.ok(row.includes(u.ap+' of '+u.maxAP+' AP'));
 assert.ok(row.includes(u.focus+' of '+u.maxFocus+' Focus'));
 assert.deepEqual([...row.matchAll(/data-do="(move|strike|arts|bag|guard)"[^>]+aria-keyshortcuts="(.)"/g)].map(m=>m[2]),[...'MXCVG']);
 clean(top.innerHTML+dock.innerHTML);
}

test('The campaign HUD never replaces standalone Glassfen or the earlier editions',t=>{
 const {doc}=field(t);
 const render=()=>commandButton('move','Move','Move',true,true,'','1 AP');
 assert.match(render(),/v3-order/);
 for(const edition of ['v3','v2','v1']){
  doc.documentElement.dataset={edition};
  assert.doesNotMatch(render(),/v3-order/);
  assert.match(render(),/cast-rim/);
 }
});

test('V3 early road uses real AP, tactical previews, and V3-only return links',async t=>{
 const {top,dock,paper,el}=field(t);
 const {createHud}=await import('./dist/v2/hud.mjs');
 const {rules:road}=await import('./dist/v2/edition.mjs');
 const log=[],hud=createHud((...args)=>log.push(args)),profile=freshCompany();
 const state=road.start(profile),before=structuredClone(state);
 const vm={state,mode:'move',profile,earned:8};
 hud.render(vm);check(top,dock,state);
 assert.match(top.innerHTML,/\/v3\/map\/\?battle=ford&amp;back=battle/);
 assert.match(top.innerHTML,/\/v3\/town\/\?battle=ford/);
 assert.match(top.innerHTML,/\/v3\/jobs\/\?battle=ford/);
 assert.ok(el('#v3-lens'));
 for(const mode of ['arts','bag']){
  hud.render({...vm,mode});
  assert.ok(dock.innerHTML.includes('field-orders'));
  assert.ok(dock.innerHTML.includes(mode==='arts'?'Focus':'One per round'));
  assert.match(dock.innerHTML,/data-do="cancel"/);
 }
 const at=road.targets(state,'move')[0];
 hud.render({...vm,pending:true,target:at});
 assert.match(dock.innerHTML,/data-do="confirm"/);
 assert.match(dock.innerHTML,/data-do="cancel"/);
 hud.overlay('details',vm,'mara');
 assert.match(paper.innerHTML,/Action points/);
 hud.overlay('menu',vm);
 clean(paper.innerHTML);
 for(const page of ['menu','map','acts','town','jobs','diary'])assert.ok(paper.innerHTML.includes('/v3/'+page+'/'),page);
 hud.overlay('conclusion',{...vm,state:{...state,result:'win'}});
 assert.match(paper.innerHTML,/\/v3\/scene\/\?battle=ford&amp;when=out/);
 assert.match(paper.innerHTML,/\/v3\/scene\/\?battle=ford&amp;when=in/);
 clean(paper.innerHTML);
 assert.deepEqual(state,before);
 assert.deepEqual(log,[]);
 const moved=road.apply(state,'move',at).state;
 hud.render({...vm,state:moved,mode:'strike'});
 check(top,dock,moved);
 assert.match(dock.innerHTML,/data-do="move"[^>]+aria-disabled="true"/);
 assert.match(dock.innerHTML,/data-do="strike"[^>]+aria-pressed="true"/);
 assert.match(dock.innerHTML,/data-do="undo"/);
});

test('Act III command and inspection keep the clocks, special orders and supplies on every district',t=>{
 const {top,dock,paper}=field(t);
 const profile=restoreCompany({job:'regent',roster:['torch','marshal'],party:['torch','marshal'],trophies:['bell','thresh']},districts);
 for(const id of districts){
  const map=capitalMap(id),game=capitalRules(map,'2'),state=game.start(profile),before=structuredClone(state);
  const ctx={id,edition:'2',profile,chapters,chapter:chapters.find(c=>c.id===id),wins:[],
   link:(screen,selected)=>'/v3/varda/?screen='+screen+'&battle='+selected};
  const hud=capitalHud(()=>assert.fail('rendering issued an order'),ctx,map,game);
  const vm={state,profile,mode:'move',earned:4};
  hud.render(vm);check(top,dock,state);
  assert.match(top.innerHTML,/\/v3\/varda\/\?screen=atlas/);
  hud.render({...vm,mode:'arts'});
  for(const order of ['hour','veyrahour'])assert.ok(actions(dock.innerHTML).includes(order),id);
  hud.render({...vm,mode:'bag'});
  for(const item of ['tonic','salt','balm'])assert.ok(actions(dock.innerHTML).includes(item),id);
  hud.overlay('details',vm,'mara');
  assert.match(paper.innerHTML,/Hour Regent/);
  assert.deepEqual(state,before);
 }
});

test('Acts IV and V use the same controls on every battle and village request, including their live affinities',t=>{
 const {el,top,dock}=field(t);
 for(const id of [...ids,...finalIds,...villageIds]){
  const map=finalIds.includes(id)?finalBoard(id):board(id),game=rules(map),s=game.start({cleared:[...ids,...finalIds]});
  const before=structuredClone(s),seen=[],links=[],orders=[];
  const ui={mode:'move',threats:true};
  const hud=makeHud(el('#hud'),{edition:2,board:map,rules:game,inspect:key=>seen.push(key),
   order:(...args)=>orders.push(args),go:key=>links.push(key),toggle(){},camera(){},
   select(mode,target){Object.assign(ui,{mode,target});hud(s,ui)}});
  hud(s,ui);
  check(top,dock,s);
  assert.ok(top.innerHTML.includes(byId(id).title));
  assert.match(top.innerHTML,/Weak to /);
  for(const action of ['village','jobs','atlas'])hud.command(action);
  assert.deepEqual(links,['village','jobs','atlas']);
  hud.command('details','mara');
  assert.deepEqual(seen,['mara']);
  hud.command('bag');
  assert.match(dock.innerHTML,/data-do="tonic"/);
  hud.command('arts');
  for(const o of game.options(s).filter(o=>o.group==='art'))assert.ok(actions(dock.innerHTML).includes(o.id),id+' '+o.id);
  hud.command('list');
  assert.ok(actions(dock.innerHTML).includes('grid'));
  hud.command('cancel');
  hud.command('guard');
  assert.ok(actions(dock.innerHTML).includes('confirm'));
  assert.deepEqual(orders,[]);
  assert.deepEqual(s,before);
  hud.command('confirm');
  assert.deepEqual(orders,[['guard']]);
  hud.destroy();
 }
});

test('An extended Firebird queue never discards the hatched birds or orders them as heroes',()=>{
 const s=rules(board('firebird')).start();
 for(const id of nests){Object.assign(unit(s,id),{egg:false,technique:'Spark'});s.timeline.push(id)}
 const html=turnStrip(s,u=>u.name);
 assert.deepEqual(keys(html),s.timeline);
 assert.ok(actions(html).every(action=>action==='details'));
});

test('A damaged, warded hero retains every status, spent AP, and empty Focus',()=>{
 const u={side:'hero',name:'Mara',id:'mara',at:'B6',hp:17,max:36,ap:1,maxAP:3,focus:0,maxFocus:4,ward:true,poison:1,light:true};
 const html=actor(u,'');
 assert.match(html,/17 of 36 HP · 1 of 3 AP · 0 of 4 Focus · Warded · Lantern · Poisoned/);
 assert.equal((html.match(/data-lit/g)||[]).length,1);
 for(const mark of ['guard','lantern','leaf'])assert.ok(html.includes('sigil-'+mark));
});

test('Keyboard focus enters a palette, returns to the field, and avoids a lethal confirmation',()=>{
 const focused=[],target=id=>({focus:()=>focused.push(id)});
 const doc={body:{},activeElement:{matches:()=>false}};
 assert.equal(focusAfterDraw(doc),undefined);
 doc.activeElement.matches=()=>true;
 const draw=focusAfterDraw(doc);
 doc.activeElement=doc.body;
 let sheet={querySelector:q=>q.includes('disabled')?target('first enabled Art'):null},danger=false;
 doc.querySelector=q=>q==='#court'?target('field'):q.includes('palette')?sheet:q.includes('lethal')&&danger?target('cancel'):null;
 draw();sheet=null;draw();danger=true;draw();
 doc.activeElement=target('modal');draw();
 assert.deepEqual(focused,['first enabled Art','field','cancel']);
});

test('Lens and camera controls survive redraws, rotation, Escape and a tap outside the tray',t=>{
 const {el,doc,tools}=field(t);
 const hub=phoneCommands(tools);
 hub.render('');
 const lens=el('#v3-lens'),tray=el('#camera-tray');
 assert.equal(lens.parentNode,tools);
 assert.deepEqual(actions(tools.innerHTML),['camera','in','out','focus','rotate-left','rotate-right','reset','forecast','list','auto']);
 for(const [w,h] of [[320,568],[390,844],[568,320],[844,390],[980,700],[1366,768],[1920,1080]]){
  const header={bottom:w<535?110:64},stack={top:h-(w<535?135:h<=510?80:116)};
  const {type,unit,y}=toolLayout(w,h,header,stack);
  assert.ok(unit>=39);
  assert.ok(y>header.bottom);
  assert.ok(y+unit*({side:5,row:1,fold:3}[type])<stack.top-39);
  hub.layout(w,h,header,stack);
  assert.equal(tools.dataset.v3Tools,type);
  assert.equal(hub.command('camera'),true);
  assert.equal(tray.hidden,false);
  assert.equal(hub.command('focus'),false);
  assert.equal(tray.hidden,false);
  doc.events.keydown({key:'Escape',preventDefault(){this.defaultPrevented=true}});
  assert.equal(tray.hidden,true);
  hub.command('camera');doc.events.pointerdown({target:{}});
  assert.equal(tray.hidden,true);
  hub.render('');
  assert.equal(el('#v3-lens'),lens);
 }
 hub.render('',true);
 assert.ok(!actions(tools.innerHTML).includes('auto'));
 assert.equal(el('#v3-lens'),lens);
});

test('All original miniatures are distinct and every selector is confined to the V3 campaign',()=>{
 const art=['move','strike','arts','bag','guard','end','list','camera','forecast','auto','menu','tide','heart','I','II','III','IV','V'].map(enamel);
 art.push(corner,nimbus,crownFrame);
 assert.equal(new Set(art).size,art.length);
 for(const svg of art){assert.match(svg,/^<svg .*aria-hidden="true"/);clean(svg)}
 const css=readFileSync(new URL('./dist/v3/command/command.css',import.meta.url),'utf8').replace(/\/\*[^]*?\*\//g,'');
 const scope='html[data-edition=v3][data-campaign=true]';
 const rules=[...css.matchAll(/(?:^|[{}])\s*([^{}]+?)\s*\{/g)].map(m=>m[1]).filter(h=>!h.startsWith('@media'));
 assert.ok(rules.length>150);
 for(const rule of rules){
  const selectors=rule.replace(/\([^()]*\)/g,'').split(',');
  for(const selector of selectors)assert.ok(selector.trim().startsWith(scope),selector);
 }
});
