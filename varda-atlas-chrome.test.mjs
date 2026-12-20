import test from 'node:test';
import assert from 'node:assert/strict';
import {openCampaign} from './dist/varda/save.mjs';
import {markup} from './dist/varda/atlas.mjs';
import {borderGold,districtGold,nightGold} from './dist/varda/atlas-ink.mjs';
import {story,contracts} from './dist/varda/story.mjs';

const memory={getItem:()=>null,setItem:()=>assert.fail('Viewing the atlas must not write a campaign')};
const context=v=>openCampaign('?screen=atlas&battle=dye&v='+v,memory);
function urlFor(html,page){
 const link=html.match(new RegExp('<a [^>]*data-page-link="'+page+'"[^>]*>'))?.[0];
 return link?.match(/ href="([^"]+)"/)?.[1].replaceAll('&amp;','&');
}

for(const v of ['1','2'])test('Act III V'+v+' shows the correct map controls and keeps the selected battle on each shortcut',()=>{
 const ctx=context(v);
 const state={...ctx,wins:['feast','witness'],pending:[],profile:{...ctx.profile,silver:142}};
 for(const chapter of [...story,...contracts]){
  // Starting from Dye, move the selection without replacing the campaign.
  const page=markup({...state,id:chapter.id},chapter);
  const header=page.match(/<header[^]*?<\/header>/)[0];
  const sidebar=page.match(/<div class="map-links">[^]*?<\/div>/)[0];
  const menu=page.match(/<dialog[^]*?<\/dialog>/)[0];
  const id=chapter.contract?'dye':chapter.id;
  const chapters=v==='1'?'/crown.html?screen=chapters&chapter='+id:'/v2/acts/#'+id;
  assert.match(header,/aria-label="142 silver"/);
  assert.match(header,/sigil-coin[^]*?<\/svg>142 /);
  assert.equal(urlFor(header,'menu'),ctx.menu);
  assert.equal(urlFor(header,'jobs'),ctx.link('jobs',chapter.id));
  assert.equal(urlFor(header,'save'),v==='1'?ctx.link('save',chapter.id):undefined);
  assert.equal(urlFor(sidebar,'chapters'),v==='1'?chapters:undefined);
  assert.equal(urlFor(sidebar,'tavern'),ctx.link('tavern',chapter.id));
  assert.equal(urlFor(menu,'chapters'),chapters);
  assert.equal(urlFor(menu,'nextAct'),'/lantern/?v='+v+'&screen=map&battle=quarry&back=chapters');
  assert.equal(urlFor(menu,'save'),ctx.link('save',chapter.id));
  assert.equal(urlFor(menu,'load'),ctx.link('load',chapter.id));
  assert.equal(urlFor(menu,'diary'),ctx.link('diary',chapter.id));
  if(chapter.contract)assert.equal(urlFor(sidebar,'atlas'),ctx.link('atlas','dye'));
  else assert.equal(urlFor(sidebar,'previous'),v==='1'?'/crown.html?screen=map&chapter=scales':'/v2/map/?battle=scales');
 }
 const done=markup({...state,id:'lastkey',wins:story.map(c=>c.id)});
 assert.match(done,/<footer[^]*?sigil-replay[^]*?<\/svg>.*Replay/);
 assert.equal(urlFor(done.split('<dialog')[0],'nextAct'),'/lantern/?v='+v+'&screen=map&battle=quarry&back=chapters');
 assert.equal(urlFor(done,'previous'),v==='1'?'/crown.html?screen=map&chapter=scales':'/v2/map/?battle=scales');
});

test('The Varda border stays on the painted city without an image request or a new map target',()=>{
 const frame=borderGold();
 const ink=districtGold(['town','feast'])+nightGold(()=>true)+frame;
 const ids=Array.from(ink.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const [,key] of frame.matchAll(/(?:href="#|url\(#)([\w-]+)/g))assert.ok(ids.includes(key),key);
 assert.doesNotMatch(frame,/<(?:img|image|button|a)\b|data-anchor|data-road|NaN|undefined/);
 assert.match(frame,/data-varda-border/);
 assert.match(frame,/translate\(1672 941\)/);
 assert.equal((frame.match(/href="#va-clasp"/g)||[]).length,8);
});
