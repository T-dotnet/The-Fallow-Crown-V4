import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {heroicCalls} from './dist/v3/heroic/rewards.mjs';
import {echoes} from './dist/lantern/honours.mjs';
import {board} from './dist/lantern/maps.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {catalogue,indexOfOrder,returnLink,returnInHistory} from './dist/v3/summons/catalogue.mjs';
import {definitions,portrait} from './dist/v3/summons/icons.mjs';
import {collection,notes,transport,mount} from './dist/v3/summons/gallery.mjs';
import {duration,still} from './dist/v3/summons/stage.mjs';

const file=name=>readFileSync(new URL('./dist/v3/summons/'+name,import.meta.url),'utf8');
const html=file('index.html'),origin='https://crown.invalid';
const path=q=>new URL('/v3/summons/'+q,origin);

test('The catalogue matches every campaign echo and Tovin’s separate art, down to the actual casting costs',()=>{
 assert.deepEqual(catalogue.map(x=>x.order),[...[...echoes,...heroicCalls].map(x=>x.order),'oath']);
 const game=rules(board('quarry'));
 const state=game.start({cleared:echoes.map(x=>x.id),heroic:{cleared:heroicCalls.map(x=>x.id)},fielded:['guard','mage'],travellers:['guard','mage'],turnOrder:'party'});
 const before=structuredClone(state),guard=game.apply(state,'select','guard').state;
 for(const [index,entry] of catalogue.entries()){
  const companion=entry.order==='oath';
  const action=game.options(companion?guard:state).find(x=>x.id===entry.order);
  assert.equal(action.cost,entry.ap,entry.order);
  assert.equal(action.focus,entry.focus,entry.order);
  assert.equal(action.label,entry.label);
  assert.equal(entry.kind,companion?'Companion art':entry.heroic?'Heroic summon':'Company summon');
  if(!companion)assert.equal(entry.effect,[...echoes,...heroicCalls][index].effect);
  const panel=notes(entry);
  for(const key of ['story','source','label','effect','unlock','kind'])assert.ok(entry[key]&&panel.includes(entry[key]));
  assert.doesNotMatch(panel,/undefined|NaN|\[object/);
  assert.equal(indexOfOrder('#'+entry.order),index);
 }
 assert.deepEqual(state,before);
});

test('All thirteen illustrations have a complete distinct tablet and a shareable local target',()=>{
 const defs=definitions(),nav=collection();
 const ids=[...defs.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 assert.equal((nav.match(/<a href="#/g)||[]).length,13);
 for(const {order,label} of catalogue){
  assert.ok(nav.includes('href="#'+order+'"')&&nav.includes(label));
  for(const [,key] of portrait(order).matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(key),key);
  assert.match(portrait(order),/aria-hidden="true"/);
 }
 for(const [,key] of defs.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(key),key);
 assert.doesNotMatch(defs+nav,/NaN|undefined|<image|<script/);
 for(const [key,val] of [['edition','v3'],['campaign','true'],['encounter','lantern'],['gallery','summons']])
  assert.ok(html.includes('data-'+key+'="'+val+'"'));
 assert.match(html,/Story spoilers · Viewing grants no rewards/);
 assert.equal(html.indexOf('class="controls"')>html.indexOf('</canvas>'),true);
 for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+\.(?:mjs|css|woff2|svg))"/g)){
  const rel=ref.startsWith('/')?'./dist'+ref:'./dist/v3/summons/'+ref;
  assert.ok(existsSync(new URL(rel,import.meta.url)),rel);
 }
 assert.doesNotMatch(file('catalogue.mjs')+file('gallery.mjs'),/localStorage|sessionStorage|\.writeSave|\.apply\(/);
});

test('Unknown hashes and untrusted return parameters cannot take the gallery off-site',()=>{
 assert.equal(indexOfOrder('#unknown'),0);
 assert.equal(indexOfOrder('#VEYRAHOUR'),3);
 assert.equal(returnLink('?back=elsewhere').href,'/v3/menu/');
 assert.equal(returnLink('?back=diary').href,'/v3/diary/');
 assert.equal(returnLink('?back=diary&edition=complete').href,'/v3/diary/?edition=complete');
 const q='?back=relics&from=seedvault';
 assert.equal(returnLink(q).href,'/v3/lantern/?v=3&screen=relics&battle=seedvault&panel=summons');
 assert.equal(returnLink('?back=relics&from=javascript:alert(1)').href,returnLink('?back=relics&from=quarry').href);
 assert.equal(returnLink(q+'&panel=heroic&reward=rimeway').href,'/v3/lantern/?v=3&screen=relics&battle=seedvault&panel=heroic&reward=rimeway');
 assert.equal(returnLink('?back=relics&from=daybreak&panel=heroic&reward=daybreak').href,'/v3/lantern/?v=3&screen=relics&battle=daybreak&panel=heroic&reward=daybreak');
 const wolf=catalogue[indexOfOrder('#hunger')];
 assert.equal(wolf.act,'V');assert.equal(wolf.label,'The Gilded Hunger');
 assert.match(notes(wolf),/Crown Dam/);
 assert.match(notes(wolf),/most health/);
 assert.equal(returnLink(q+'&panel=heroic&reward=malformed').href,returnLink(q+'&panel=heroic').href);
 const exact=origin+'/v3/lantern/?screen=relics&battle=seedvault';
 assert.equal(returnInHistory(path(q),exact,2),true);
 assert.equal(returnInHistory(path(q),exact,1),false);
 for(const other of ['','not a URL','https://other.invalid/v3/lantern/',origin+'/v3/lantern/index.html',origin+'/v3/menu/'])
  assert.equal(returnInHistory(path(q),other,2),false);
 assert.equal(returnInHistory(path('?back=diary'),exact,2),false);
});

test('The clock holds a selected pose, scrubs in both directions and never spends time from the previous order',()=>{
 let last;
 const player=transport({duration,still},state=>{last=state});
 for(const {order} of catalogue){
  player.select(order,true);
  assert.equal(player.playing,false);
  assert.equal(last.elapsed,still(order)*duration(order));
  player.toggle();assert.equal(player.playing,true);assert.equal(last.progress,0);
  player.advance(1,.5);assert.equal(last.elapsed,.5);
  player.advance(.25,2);assert.equal(last.elapsed,1);
  player.toggle();player.advance(1);assert.equal(last.elapsed,1);
  player.seek(.8);assert.ok(Math.abs(last.progress-.8)<1e-8);
  player.seek(.1);assert.ok(Math.abs(last.progress-.1)<1e-8);
  player.seek(-8);assert.equal(last.progress,0);
  player.toggle();player.advance(30);
  assert.equal(last.progress,1);assert.equal(player.playing,false);
  player.replay();assert.equal(last.progress,0);assert.equal(player.playing,true);
  player.select(order,false);assert.equal(last.order,order);assert.equal(last.progress,0);
 }
});

// Run the actual gallery against a recording stage. Use the HTML's IDs
// for its sinks, so missing controls fail before a platform needs WebGL.
function room(options={}){
 const ticks=new Map(),draws=[],sizes=[],links=[];
 let timer=0,closed=0,backs=0;
 function node(id){
  const events={},children={},attrs={},classes=new Set();
  return {id,dataset:{},hidden:false,open:false,disabled:false,
   clientWidth:382,clientHeight:223,offsetWidth:90,offsetLeft:0,
   style:{setProperty(name,value){this[name]=value}},innerHTML:'',textContent:'',attrs,
   classList:{toggle:(key,yes)=>yes?classes.add(key):classes.delete(key),contains:key=>classes.has(key)},
   addEventListener:(name,fn)=>events[name]=fn,emit:(name,event)=>events[name]?.(event),
   setAttribute:(name,val)=>attrs[name]=val,removeAttribute:name=>delete attrs[name],
   querySelector:k=>children[k]??=node(k),insertAdjacentHTML(){},
   click(){if(!this.disabled)this.onclick?.({preventDefault(){}})},focus(){doc.activeElement=this},
   matches:()=>false,showModal(){this.open=true},select(){this.selected=true}};
 }
 const nodes=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(([,id])=>[id,node(id)]));
 const leaves=catalogue.map((e,i)=>Object.assign(node(e.order),{offsetLeft:i*96}));
 nodes.collection.querySelectorAll=()=>leaves;
 nodes.collection.contains=q=>leaves.includes(q);
 nodes.rate.value='1';nodes.stage.tagName='CANVAS';
 const doc=Object.assign(node('doc'),{referrer:options.referrer||'',getElementById:id=>nodes[id],
  querySelectorAll:()=>[],body:node('body')});
 const motion=Object.assign(node('media'),{matches:!!options.reduce});
 const view=Object.assign(node('view'),{location:path(options.q||''),devicePixelRatio:3,
  history:{length:2,replaceState(_,title,url){view.location=new URL(url)},back(){backs++}},
  ResizeObserver:class {observe(){} disconnect(){}},matchMedia:()=>motion,scrollY:50,scrollTo(){},
  navigator:{clipboard:{writeText:async href=>links.push(href)}},setTimeout(){},clearTimeout(){},
  requestAnimationFrame(fn){ticks.set(++timer,fn);return timer},cancelAnimationFrame(id){ticks.delete(id)}});
 const world={draw(...args){draws.push(args)},resize(...size){sizes.push(size)},dispose(){closed++}};
 const engine={duration,still,async makeStage(stage,progress){
  assert.equal(stage,nodes.stage);progress('paint');progress('cast');progress('effects');
  return world;
 }};
 function tick(t){
  assert.equal(ticks.size,1);
  const [id,fn]=[...ticks][0];ticks.delete(id);fn(t);
 }
 return {doc,view,engine,world,nodes,leaves,ticks,tick,draws,sizes,links,motion,
  open:(load=async()=>engine)=>mount(doc,view,load),get backs(){return backs},get closed(){return closed}};
}

test('A direct link plays the selected take, wraps to the next, copies a clean URL and remembers the real return path',async()=>{
 const booth=room({q:'?back=relics&battle=firebird#oath',referrer:origin+'/v3/lantern/?screen=relics'});
 const {nodes:n,leaves,draws,tick,ticks,doc,view}=booth;
 await booth.open();
 assert.equal(view.location.search,'?back=relics&from=firebird');
 assert.equal(draws.at(-1)[0],'oath');assert.equal(n.play.disabled,false);
 assert.equal(n.opening.attrs['aria-busy'],'false');assert.equal(n.poster.hidden,true);
 assert.deepEqual(booth.sizes[0],[382,223,2]);
 n.next.click();assert.equal(draws.at(-1)[0],'vesna');
 assert.equal(view.location.hash,'#vesna');assert.equal(n.name.textContent,catalogue[0].label);
 n.previous.click();assert.equal(draws.at(-1)[0],'oath');
 leaves[3].click();assert.equal(draws.at(-1)[0],'veyrahour');
 assert.equal(leaves.filter(q=>q.attrs['aria-current']).length,1);
 assert.equal(leaves[3].attrs['aria-current'],'true');
 n.rate.value='2';tick(100);tick(200);
 assert.equal(draws.at(-1)[1],.2/duration('veyrahour'));
 n.play.click();assert.equal(ticks.size,0);
 n.seek.value=735;n.seek.oninput();assert.equal(draws.at(-1)[1],.735);
 n.replay.click();assert.equal(draws.at(-1)[1],0);
 n.expand.click();assert.ok(doc.body.classList.contains('full'));
 doc.emit('keydown',{key:'Escape',target:n.expand,preventDefault(){}});
 assert.ok(!doc.body.classList.contains('full'));
 n.opening.clientWidth=750;view.emit('resize');assert.equal(booth.sizes.at(-1)[0],750);
 doc.hidden=true;doc.emit('visibilitychange');assert.equal(ticks.size,0);
 doc.hidden=false;doc.emit('visibilitychange');tick(8000);
 assert.equal(draws.at(-1)[1],0);
 await n.copy.onclick();assert.deepEqual(booth.links,[origin+'/v3/summons/#veyrahour']);
 n.back.click();assert.equal(booth.backs,1);
 view.emit('pagehide',{persisted:false});assert.equal(booth.closed,1);assert.equal(ticks.size,0);
});

test('Selection works before WebGL loads, reduced motion starts on the still, and blocked clipboard access leaves a copyable link',async()=>{
 const {nodes:n,leaves,view,doc,engine,draws,ticks,open}=room({reduce:true});
 let release;
 const ready=open(()=>new Promise(resolve=>{release=resolve}));
 leaves[4].click();
 release(engine);await ready;
 assert.deepEqual(draws.at(-1),['summon',still('summon'),{reduce:true}]);
 assert.equal(ticks.size,0);
 n.play.click();assert.equal(draws.at(-1)[1],0);assert.equal(ticks.size,1);
 doc.emit('keydown',{key:'ArrowRight',target:leaves[4],preventDefault(){}});
 assert.equal(doc.activeElement,leaves[5]);assert.equal(ticks.size,0);
 view.navigator.clipboard=null;await n.copy.onclick();
 assert.ok(n.share.open&&n.address.selected);
 assert.equal(n.address.value,origin+'/v3/summons/#bastion');
});

test('A failed or lost WebGL context keeps the notes and all thirteen choices, then retries the current one',async t=>{
 t.mock.method(console,'warn',()=>{});
 const booth=room(),{nodes:n,open,engine,leaves,draws}=booth;
 let first=true;
 await open(async()=>{if(first){first=false;throw new Error('No WebGL')}return engine});
 assert.ok(n.play.disabled&&!n.poster.hidden&&!n.retry.hidden);
 leaves[6].click();assert.match(n.leaf.innerHTML,/The Ferryman/);
 await n.retry.onclick();assert.equal(draws.at(-1)[0],'harbour');assert.equal(n.play.disabled,false);
 n.stage.emit('webglcontextlost',{preventDefault(){}});
 assert.ok(n.play.disabled&&!n.poster.hidden);
 assert.equal(booth.closed,1);
});
