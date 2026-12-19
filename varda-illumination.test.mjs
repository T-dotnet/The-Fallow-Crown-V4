import test from 'node:test';
import assert from 'node:assert/strict';
import {revealed} from './dist/varda/fog.mjs';
import {story,contracts} from './dist/varda/story.mjs';
import {mappedRoads} from './dist/varda/atlas-paint.mjs';
import {districtGold,roadGold,nightGold} from './dist/varda/atlas-ink.mjs';
import {plaza,arcadeVault} from './dist/varda/town-arcade.mjs';
import {plazaGold} from './dist/varda/plaza-gold.mjs';
import {vardaPanels} from './dist/shrine/atlas-plates.mjs';
import {campaignArt} from './dist/shrine/campaign-art.mjs';

const main=story.map(c=>c.id);
const known=()=>revealed({id:contracts[0].id,wins:main});
const references=html=>{
 const names=Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
 assert.equal(names.length,new Set(names).size,'Conflicting definitions');
 for(const [,key] of html.matchAll(/(?:href="#|url\(#)((?:gp|va)-[\w-]+)/g))assert.ok(names.includes(key),'Missing '+key);
 assert.doesNotMatch(html,/NaN|Infinity|undefined/);
};

test('The market and campaign use the same drawing and the existing Feast plate',()=>{
 const [x,y,w,h]=vardaPanels.find(p=>p.key==='feast').rect;
 const city=districtGold(['town','feast']),square=plaza(campaignArt('feast'));
 assert.ok(city.includes('x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'));
 assert.match(square,/src="\/shrine\/art\/atlas-feast.webp"/);
 assert.equal(square.match(/<img /g).length,1);
 for(const art of [city,square]){
  assert.ok(art.includes(plazaGold()));
  assert.ok(art.includes('viewBox="0 0 1557 1010"'));
 }
 references(square+arcadeVault());
});

test('Gold leaf follows the bends of the glint at every scale, including the three contracts',()=>{
 const visible=known(),roads=mappedRoads(visible);
 assert.equal(roads.length,story.length+contracts.length);
 for(const {path,samples} of roads){
  assert.ok(path.startsWith('M'+samples[0].join(' ')));
  assert.ok(path.endsWith(samples.at(-1).join(' ')));
  for(const [x,y] of samples)assert.ok(x>=0&&y>=0&&x<=1672&&y<=941);
 }
 const art=districtGold(visible)+roads.map(roadGold).join('');
 references(art);
 assert.equal((art.match(/data-road=/g)||[]).length,roads.length);
 assert.doesNotMatch(art,/id="va-column"/);
});

test('Unrevealed streets stay absent through ordinary victories and isolated bookmarks',()=>{
 const first=revealed({id:'feast',wins:[]});
 assert.deepEqual(mappedRoads(first).map(r=>r.to),['town']);
 assert.match(districtGold(first),/id="va-column"/);
 assert.doesNotMatch(districtGold(first),/href="#va-rose"/);
 for(let i=0;i<=main.length;i++){
  const visible=revealed({id:'lastkey',wins:main.slice(0,i)});
  for(const {from,to} of mappedRoads(visible))assert.ok(visible.includes(from)&&visible.includes(to));
  if(!visible.includes('hospice'))assert.ok(!mappedRoads(visible).some(r=>r.to==='lastkey'));
 }
 assert.equal(nightGold(()=>false),'');
 const stars=nightGold((x,y)=>x<390&&y<180);
 references(stars);
 assert.ok(stars.includes('href="#va-night"'));
 for(const [,x,y] of stars.matchAll(/translate\((\d+) (\d+)\)/g))assert.ok(+x<390&&+y<180);
});
