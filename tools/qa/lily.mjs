// Check the launcher's actual links, virtual dungeon address and shared
// checkpoint against a built Castle Siege export. No graphics required.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {mountSieges} from '../../dist/siege/choose.mjs';
import {sites} from '../../dist/siege/board.mjs';
import {fields} from '../../dist/siege/fields/battles.mjs';
import {openBattle} from '../../dist/siege/fields/record.mjs';
import {hall} from '../../dist/dungeon/run.mjs';
import {restore} from '../../dist/lantern/book.mjs';
import {rules} from '../../dist/lantern/combat.mjs';
import {squad} from '../../dist/lantern/roster.mjs';
import {tabletopPreferred} from '../../dist/v5/graphics.mjs';
const folder=path.resolve(process.argv[2]);
const read=f=>fs.readFileSync(path.join(folder,f),'utf8');
const html=read('index.html'),play=read('play/index.html');
assert.ok(play.includes('data-siege-collection'));
const files=new Map();
const memory={getItem:k=>files.get(k),setItem:(k,v)=>files.set(k,v)};
let refresh;
const links=[...html.matchAll(/<a class="(play|flat)" href="(.*?)"/g)].map(([,cls,href])=>({classList:{contains:id=>cls===id},href}));
assert.equal(links.length,2);
const document={documentElement:{dataset:{cinema:'v5'}},querySelector:()=>({}),querySelectorAll:()=>links};
globalThis.document=document;
vm.runInNewContext(html.match(/<script>([^]*?)<\/script>/)[1],{
 document,localStorage:memory,addEventListener:(event,fn)=>{if(event==='pageshow')refresh=fn}
});
const home='https://game.example/';
function entry(href){
 const loc={reload(){this.reloaded=true},assign(target){this.destination=String(target)}};
 const window={};
 delete document.documentElement.dataset.fieldOnly;
 document.baseURI=new URL(href,home).href;
 vm.runInNewContext(read('js/field.js'),{URL,URLSearchParams,document,window,location:loc});
 return {place:window.__place,loc};
}
const list=html.match(/<a href="([^"]+)">Castle Siege<\/a>/)[1];
const {place}=entry(list);
assert.equal(place.pathname,'/play/');
assert.ok(place.searchParams.has('sieges'));
assert.equal(place.hash,'#bloom');
assert.equal(document.documentElement.dataset.fieldOnly,undefined);
let focused,scrolled;
const root={setAttribute(){},querySelectorAll:()=>[],querySelector:selector=>({
 focus(){focused=selector},scrollIntoView(){scrolled=selector}
})};
mountSieges(root,{title:'../',open:id=>'?siege='+id,enter:id=>'?diorama='+id,selected:place.hash.slice(1),
 view:{flat:false,href:'?sieges&tabletop=1#bloom'}});
assert.equal(focused,'a[data-field="bloom"]');
assert.equal(scrolled,focused);
assert.ok(root.innerHTML.includes('Switch to 2D'));
const cards=[...root.innerHTML.matchAll(/<a href="(\?[^"]+)" data-(?:field|place)="([^"]+)"/g)];
assert.deepEqual(cards.map(c=>c[2]),[...Object.keys(sites),...Object.keys(fields)]);
assert.equal(cards.length,9);
for(const [,href,id] of cards){
 for(const view of [0,1]){
  const {place}=entry('/play/'+href+'&tabletop='+view);
  assert.equal(tabletopPreferred(place),!!view);
  const {dungeon}=hall(place.searchParams);
  assert.equal(dungeon.diorama||dungeon.place,id);
  assert.equal(document.documentElement.dataset.fieldOnly,undefined);
 }
 for(const dir of ['art','arrivals']){
  const file='siege/'+dir+'/'+id+'.webp';
  assert.ok(fs.statSync(path.join(folder,file)).size>0,file);
 }
}
function launch(view){
 refresh();
 const {place,loc}=entry(links[view].href);
 assert.equal(place.pathname,'/play/');
 assert.equal(tabletopPreferred(place),!!view);
 assert.equal(document.documentElement.dataset.fieldOnly,'bloom');
 const board=hall(place.searchParams);
 assert.equal(board.dungeon.diorama,'bloom');
 assert.equal(board.goal,'G6');
 const back=new URL('?sieges&tabletop='+view+'#bloom',place);
 place.assign(back.href);
 assert.equal(loc.destination,back.href);
 place.reload();
 assert.equal(loc.reloaded,true);
 return {game:rules(board),book:openBattle('bloom',{}, {memory})};
}
const {game,book}=launch(0);
assert.deepEqual(links.map(l=>l.textContent),['Play in 3D','Play in 2D']);
const start=book.formation(),state=game.start(start);
assert.deepEqual(squad(state).map(u=>u.at),['B10','B2','L2','L10']);
const move=game.apply(state,'move','B9',true);
assert.ok(move.ok);
assert.ok(book.checkpoint(start,[['move','B9']],move.state));
const flat=launch(1);
assert.deepEqual(links.map(l=>l.textContent),['Resume in 3D','Resume in 2D']);
const resumed=restore(flat.book.record,flat.game);
assert.equal(squad(resumed)[0].at,'B9');
assert.equal(squad(resumed)[0].ap,2);
const passed=flat.game.apply(resumed,'end',null,true);
assert.ok(passed.ok);
assert.equal(passed.state.round,2);
assert.ok(flat.book.checkpoint(start,[['move','B9'],['end',null]],passed.state));
const again=launch(0);
assert.equal(restore(again.book.record,again.game).round,2);
assert.ok(again.book.checkpoint(again.book.formation(),[],again.game.start(start)));
refresh();
assert.equal(links[0].textContent,'Play in 3D');
for(const src of ['index.html','play/index.html']){
 for(const [,ref] of read(src).matchAll(/(?:src=|href=|import\()["']([^"']+)/g)){
  const name=new URL(ref,new URL(src,home)).pathname;
  assert.ok(fs.existsSync(path.join(folder,name,name.endsWith('/')?'index.html':'')),name);
 }
}
console.log('OK · all nine cards and paintings, focus, launch both views, move, resume, enemy phase, resume round 2, restart and local links');
