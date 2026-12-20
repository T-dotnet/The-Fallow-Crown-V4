import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {breakdown,resultSheet,winnings} from './dist/shrine/battle-result.mjs';
import {icon} from './dist/shrine/icons.mjs';
import {createChambers} from './dist/shrine/chambers.mjs';
import {firstGift} from './dist/v2/campaign-hud.mjs';
import {glyph} from './dist/lantern/hud-signs.mjs';

const model={id:'modal-name',chapter:'Glassfen',caption:'Round 5 · 3 of 3 standing',
 gains:winnings({silver:36,jp:12}),primary:'<a data-primary href="ending">Continue</a>',
 secondary:'<a href="map">Map</a>',label:'Rewards & options',
 extra:'<a href="jobs">Jobs</a><a href="opening">Replay</a>'};
test('The closing scene is the first action and other destinations start folded',()=>{
 const html=resultSheet({...model,won:true});
 const glance=html.split('<details')[0];
 assert.match(glance,/Victory.*Glassfen.*\+36 silver.*\+12 JP.*Continue.*Map/s);
 assert.equal(glance.match(/<a /g).length,2);
 assert.doesNotMatch(glance,/Replay|Jobs/);
 assert.doesNotMatch(html,/<details[^>]*\bopen\b/);
 assert.match(html,/<summary>.*Rewards &amp; options.*<\/summary>.*Jobs.*Replay/s);
 assert.match(html,/alt="" src="data:image\/svg\+xml,/);
});
test('Loss has a different seal, explicitly shows Retry, and never fabricates an award',()=>{
 const defeat=resultSheet({...model,won:false,primary:'<button>Retry</button>',extra:'',gains:''});
 assert.match(defeat,/fc-loss-gold.*Defeat.*Retry.*Map/s);
 assert.doesNotMatch(defeat,/fc-win-gold|<details|\+36|\+12/);
 assert.equal(winnings({silver:0,jp:0}),'');
 assert.match(winnings({balance:0}),/>0 JP available/);
});
test('An unconfirmed write suppresses the receipt and the optional Heroic challenge',()=>{
 const challenge=breakdown('Heroic unlocked','Four prizes','Kamen','fc-challenge');
 const win={...model,won:true,challenge,highlight:'Summon · Kamen'};
 assert.match(resultSheet(win),/Continue.*Heroic unlocked.*Kamen.*Four prizes/s);
 const text=resultSheet({...win,error:'<Write failed> & "retry"',chapter:'A < B'});
 assert.match(text,/A &lt; B.*role="alert".*&lt;Write failed&gt; &amp; &quot;retry&quot;/s);
 assert.doesNotMatch(text,/Heroic unlocked|Four prizes|fc-gains|Summon|<Write/);
});
test('All four battle styles include the result rules, with compact landscape and safe area overrides',()=>{
 const css=path=>readFileSync(new URL('./dist/'+path+'.css',import.meta.url),'utf8');
 for(const sheet of ['shrine/chambers','v2/illumination','varda/hud','lantern/overlay'])
  assert.match(css(sheet),/^@import url\('[^']*battle-result\.css'\);/);
 const style=css('shrine/battle-result');
 assert.match(style,/safe-area-inset-bottom/);
 assert.match(style,/@media\(max-height:500px\)/);
 assert.match(style,/summary\):focus-visible/);
});

test('V1 repeats the correct summon or gear seal before the choices and hides it on failed saves',()=>{
 const previous=globalThis.document;
 const dialog={dataset:{},addEventListener(){},setAttribute(){},removeAttribute(){},querySelector(){},showModal(){this.open=true}};
 try{
  globalThis.document={createElement:()=>dialog,body:{append(){}}};
  const ui=createChambers(()=>{});
  for(const [id,key] of [['bell','vesna'],['thresh','harvest'],['letter','quill']]){
   const book={chapter:{id,act:id==='bell'?1:2,title:id,success:'Won'},
    s:{hp:15,turn:4,foes:[],boss:id!=='letter',thresher:id==='thresh',result:'win'}};
   ui.open('result',book);
   assert.ok(dialog.innerHTML.split('<div class="fc-actions">')[0].includes(icon(key)),id);
   ui.open('result',{...book,saveWarning:'Save failed'});
   assert.doesNotMatch(dialog.innerHTML,/fc-award|ch-relics/);
  }
 }finally{
  if(previous===undefined)delete globalThis.document;else globalThis.document=previous;
 }
});

test('One featured mark follows the award priority without adding a new action',()=>{
 for(const [record,key,label] of [
  [{summons:['harvest'],jobs:['storm'],items:['sickle']},'harvest','Gilded Thresher'],
  [{jobs:['storm'],items:['sickle']},'job-storm','Tempest Oracle'],
  [{items:['sickle']},'sickle','Harvest Moon']
 ]){
  const title=resultSheet({...model,won:true,...firstGift(record)}).split('<details')[0];
  assert.ok(title.includes(icon(key))&&title.includes(label),key);
  assert.equal(title.match(/class="fc-award"/g).length,1);
  assert.equal(title.match(/<a /g).length,2);
 }
 assert.doesNotMatch(resultSheet({...model,...firstGift({})}),/fc-award/);
});

test('Only the field can supply the Heroic crest and all four prizes keep their own lord',()=>{
 for(const id of ['kamen','iney','volnya','hunger']){
  const row=winnings({special:'Four prizes <test>',crest:'<img>'},glyph(id));
  assert.ok(row.includes(glyph(id)));
  assert.match(row,/Four prizes &lt;test&gt;/);
  assert.doesNotMatch(row,/<img>|sigil-info|sigil-crown/);
 }
});
