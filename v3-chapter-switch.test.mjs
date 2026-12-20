import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chapters} from './dist/shrine/chronicle.mjs';
import {winterRoute} from './dist/shrine/winter-story.mjs';
import {story} from './dist/varda/story.mjs';
import {laterBooks} from './dist/shrine/later-chapters.mjs';

const lists=[chapters,winterRoute,story,...laterBooks.map(b=>b.list)];
const page=n=>readFileSync(new URL('./dist/v'+n+'/acts/index.html',import.meta.url),'utf8');

test('V3 explains the routes, Heroic unlock and elemental bonuses inside How to play only',()=>{
 for(const path of ['v3','v3/menu','v2/menu']){
  const html=readFileSync(new URL('./dist/'+path+'/index.html',import.meta.url),'utf8');
  const guide=html.match(/<template id="instructions">[\s\S]*?<\/template>/)[0];
  const tips=['tap an Act','View map opens','Starting in Act IV','on Standard','Crown Dam in Act V','alternate ending','Rain blocks fire spells','Friendly spirits'];
  for(const tip of tips){
   assert.equal(guide.includes(tip),path.startsWith('v3'));
   assert.ok(!html.replace(guide,'').includes(tip));
  }
 }
});

test('V3 act links work as local bookmarks before the shelf loads, V2 still links to maps',()=>{
 const html=page(3);
 assert.match(html,/<span>Acts<\/span>/);
 assert.match(html,/<section id="battle-list"/);
 const tabs=[...html.matchAll(/<a data-act="(\d)" href="([^"]+)" aria-controls="battle-list" aria-label="(Act [IV]+) battles">/g)];
 assert.equal(tabs.length,5);
 for(const [,n,href] of tabs)assert.equal(href,'/v3/acts/#'+lists[n-1][0].id);
 assert.match(html,/<a [^>]+id="map" [^>]*>View map<\/a>/);
 assert.match(page(2),/<span>Maps<\/span>/);
 assert.equal([...page(2).matchAll(/<a data-act="\d" href="\/(?:v2\/map|varda|lantern)\//g)].length,5);
});

// Run the actual shelf controller with a small focus and history model.
async function open(t,{small=false,save={},start='glassfen'}={}){
 const location=new URL('https://crown.invalid/v3/acts/#'+start),stack=[location.href];
 const callbacks={},nodes=new Map(),scrolls=[],images=[];
 const node=(dataset={})=>{
  const classes=new Set(),attrs={};
  return {dataset,style:{},children:[],classList:{
   toggle:(k,on)=>on?classes.add(k):classes.delete(k),contains:k=>classes.has(k)
  },setAttribute:(k,v)=>attrs[k]=String(v),getAttribute:k=>attrs[k],
  querySelector(){return this.label??=node()},addEventListener(k,f){this['on'+k]=f},
  replaceChildren(...children){this.children=children},contains(el){return this.children.includes(el)},
  focus(){document.activeElement=this},scrollIntoView(){scrolls.push('details')},
  showModal(){this.open=true},close(){this.open=false}};
 };
 const links=lists.map((_,i)=>node({act:String(i+1)})),arrows=['-1','1'].map(change=>node({change})),launch=node();
 function $(key){if(!nodes.has(key))nodes.set(key,node());return nodes.get(key)}
 const all={'nav a':links,'nav a[data-act]':links,'[data-change]':arrows,'.enter':[launch,$('dialog .enter')]};
 const env={location,Image:function(){
   const img=node();img.removeAttribute=name=>delete img[name];images.push(img);return img;
  },matchMedia:()=>({matches:small}),
  localStorage:{getItem:key=>save[key]??null,setItem:assert.fail,removeItem:assert.fail},
  document:{documentElement:{dataset:{edition:'v3',campaign:'true'}},activeElement:null,
   querySelector:$,querySelectorAll:q=>all[q]||[],createElement:()=>node()},
  addEventListener:(k,f)=>callbacks[k]=f,window:{scrollTo(){scrolls.push('tabs')}},
  history:{
   pushState(_,title,href){location.href=new URL(href,location);stack.push(location.href)},
   replaceState(_,title,href){location.href=new URL(href,location);stack[stack.length-1]=location.href}
  }};
 for(const [k,v] of Object.entries(env)){
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,k);
  t.after(()=>descriptor?Object.defineProperty(globalThis,k,descriptor):delete globalThis[k]);
  Object.defineProperty(globalThis,k,{configurable:true,value:v});
 }
 await import('./dist/v2/acts/atlas.mjs?chapter-test='+encodeURIComponent(t.name));
 function click(el,details={}){
  const ev={...details,preventDefault(){this.defaultPrevented=true}};
  el[details.key?'onkeydown':'onclick'](ev);
  return !!ev.defaultPrevented;
 }
 function back(){stack.pop();location.href=stack.at(-1);callbacks.hashchange()}
 return {$,links,arrows,launch,stack,click,back,scrolls,rows:()=>$('.entries').children,callbacks,images};
}

test('V3 keeps a slow chapter painting through refresh, cancels obsolete loads and retries primary art after a failure',async t=>{
 const {$,links,click,images,callbacks}=await open(t,{small:true});
 const visible=()=>$('.art').children[0];
 const refresh=()=>callbacks.storage({key:'fallow.v2.profile'});
 const first=images[0];
 assert.equal(first.fetchPriority,'high');
 refresh();assert.equal(images.length,1);
 first.onload();refresh();assert.equal(images.length,1);
 click(links[1]);
 const second=images.at(-1),late=second.onload,failed=second.onerror;
 assert.equal(visible(),first);
 click(links[0]);assert.equal(images.length,2);
 assert.equal(second.src,undefined);
 late();failed();assert.equal(second.src,undefined);
 assert.equal(visible(),first);
 click(links[1]);
 const alternate=images.at(-1);
 assert.match(alternate.src,/atlas-scales.webp$/);
 alternate.onerror();
 assert.match(alternate.src,/diary\/scales.webp$/);
 alternate.onload();assert.equal(visible(),alternate);
 callbacks.online();
 const retry=images.at(-1);
 assert.match(retry.src,/atlas-scales.webp$/);
 assert.equal(visible(),alternate);
 retry.onload();assert.equal(visible(),retry);
 const total=images.length;callbacks.online();assert.equal(images.length,total);
 click(links[4]);
 const last=images.at(-1);last.onerror();
 assert.equal(visible(),retry);
 callbacks.online();
 const final=images.at(-1);
 assert.notEqual(final,last);final.onload();assert.equal(visible(),final);
});

for(const small of [false,true])test('V3 '+(small?'phone':'desktop')+' switches all five lists in place and keeps View map separate',async t=>{
 const {$,links,launch,rows,click,stack,scrolls}=await open(t,{small});
 for(const [i,link] of links.entries()){
  assert.ok(click(link));
  assert.equal(document.activeElement,link);
  assert.equal(location.pathname,'/v3/acts/');
  assert.deepEqual(rows().map(row=>row.dataset.id),lists[i].map(c=>c.id));
  assert.deepEqual(links.filter(a=>a.getAttribute('aria-current')==='true'),[link]);
  const c=lists[i][0];
  assert.equal(location.hash,'#'+c.id);
  assert.equal($('#title').textContent,c.title);
  assert.equal(rows()[0].getAttribute('aria-pressed'),'true');
  assert.equal(new URL(launch.href,location).searchParams.get('battle'),c.id);
  const map=new URL($('#map').href,location);
  assert.equal(map.pathname,i<2?'/v3/map/':i===2?'/v3/varda/':'/v3/lantern/');
  assert.equal(map.searchParams.get('battle'),c.id);
  assert.equal(map.searchParams.get('back'),'chapters');
 }
 assert.equal(stack.length,5);
 click(rows()[1],{detail:1});
 assert.equal(stack.length,5);
 assert.equal(location.hash,'#seedvault');
 assert.deepEqual(scrolls,small?['tabs','tabs','tabs','tabs','details']:[]);
});

test('V3 act keys move focus and Back restores the last selected encounter of the prior act',async t=>{
 const {$,links,rows,click,stack,back,arrows}=await open(t,{start:'ferry'});
 assert.ok(!click(links[1],{ctrlKey:true}));
 assert.ok(!click(links[1],{button:1}));
 assert.ok(!click(links[0],{key:'ArrowLeft',altKey:true}));
 assert.equal(location.hash,'#ferry');
 click(links[0],{key:'ArrowRight'});
 assert.equal(document.activeElement,links[1]);
 click(links[1],{key:'ArrowDown'});
 assert.equal(document.activeElement,rows()[0]);
 click($('.entries'),{key:'End'});
 assert.equal(location.hash,'#thresh');
 assert.equal(document.activeElement,rows().at(-1));
 assert.equal(stack.length,2);
 back();
 assert.equal(document.activeElement,rows()[2]);
 assert.equal(location.hash,'#ferry');
 click(links[0],{key:'End'});
 assert.equal(document.activeElement,links[4]);
 click(links[4],{key:'ArrowRight'});
 assert.equal(location.hash,'#ferry');
 click(links[0],{key:'ArrowLeft'});
 assert.equal(location.hash,'#rampart');
 click(links[4],{key:'Home'});
 assert.equal(location.hash,'#ferry');
 click(links[1],{key:' '});
 assert.equal(location.hash,'#thresh');
 click(links[1]);
 assert.equal(location.hash,'#thresh');
 back();
 assert.equal(document.activeElement,links[0]);
 click(arrows[0]);
 assert.equal(location.hash,'#honey');
 click(links[1]);
 assert.equal(location.hash,'#thresh');
});

test('V3 first visit to a list prefers the held battle, then the next uncompleted one',async t=>{
 const save={'fallow.v2.victories':'["glassfen","ford","scales"]','fallow.v2.orders.mill':'[["guard",null]]'};
 const {links,click,launch}=await open(t,{save,start:'quarry'});
 click(links[1]);
 assert.equal(location.hash,'#mill');
 assert.equal(launch.label.textContent,'Resume');
 click(links[0]);
 assert.equal(location.hash,'#ferry');
 assert.equal(launch.label.textContent,'Enter battle');
});

test('Back dismisses Story before a different battle can replace its launch target',async t=>{
 const {$,links,click,back,callbacks}=await open(t,{small:true});
 click(links[1]);
 click($('#read'));
 const dialog=$('dialog');
 assert.equal(dialog.open,true);
 assert.equal($('#scene-title').textContent,winterRoute[0].title);
 assert.match($('.watch').href,/battle=scales/);
 assert.match($('dialog .enter').href,/battle=scales/);
 // A save notification with no selection change should keep the reader's place.
 callbacks.storage({key:'fallow.lantern.2'});
 assert.equal(dialog.open,true);
 back();
 assert.equal(dialog.open,false);
 click($('#read'));
 assert.equal($('#scene-title').textContent,chapters[0].title);
 assert.match($('.watch').href,/battle=glassfen/);
 assert.match($('dialog .enter').href,/battle=glassfen/);
});

test('Phone shelf indicates hidden rows and clears its edge at the end or when the list fits',async t=>{
 const {$,links,click,callbacks}=await open(t,{small:true});
 const entries=$('.entries'),more=()=>$('.ledger').classList.contains('more-battles');
 Object.assign(entries,{clientHeight:216,scrollHeight:54*chapters.length,scrollTop:0});
 callbacks.resize();
 assert.equal(more(),true);
 entries.scrollTop=entries.scrollHeight-entries.clientHeight-.5;
 entries.onscroll();
 assert.equal(more(),false);
 entries.scrollTop-=32;
 entries.onscroll();
 assert.equal(more(),true);
 entries.scrollTop=0;
 entries.scrollHeight=54*laterBooks[0].list.length;
 click(links[3]);
 assert.equal(more(),false);
 // Elastic overscroll on a short list must not falsely show the marker.
 entries.scrollTop=-15;
 entries.onscroll();
 assert.equal(more(),false);
 entries.clientHeight=150;
 callbacks.resize();
 assert.equal(more(),true);
 entries.clientHeight=260;
 callbacks.resize();
 assert.equal(more(),false);
});
