import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {icon} from './dist/shrine/icons.mjs';
import {enamel as command} from './dist/v3/command/enamel.mjs';
import {enamel as standalone} from './dist/v3/glassfen/hud-icons.mjs';
import {tome,purse} from './dist/v2/command-art.mjs';
import {skyArt} from './dist/v3/command/weather.mjs';
import {winnings} from './dist/shrine/battle-result.mjs';
import {jobs,allGear} from './dist/varda/gear.mjs';
import {glyph as varda} from './dist/varda/hud-art.mjs';
import {glyph as lantern} from './dist/lantern/hud-signs.mjs';
import {catalogue} from './dist/v3/summons/catalogue.mjs';

const draw=svg=>svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'));
const commands='move strike arts guard bag end'.split(' ');
const skies='clear rain storm heat wet snow'.split(' ');
function check(ids){
 const paths=new Set();
 for(const name of ids){
  const image=icon(name),art=draw(image);
  assert.ok(image.includes('class="sigil sigil-'+name+'"'),name+' has no image');
  assert.ok(image.includes('viewBox="0 0 32 32"'));
  assert.match(image,/aria-hidden="true"/);
  assert.doesNotMatch(art,/\bid=|\bhref=|<image|<script|url\(|NaN|undefined|<filter/i,name);
  assert.match(art,/currentColor/,name+' must inherit the control colour');
  assert.ok(!paths.has(art),name+' should have a distinct motif');
  paths.add(art);
 }
}
test('The same inlaid orders identify actions in the early campaign, late acts and offline battle',()=>{
 check([...commands,'magic']);
 for(const id of commands){
  assert.match(command(id),/class="v3-enamel"/);
  assert.match(standalone(id),/class="g3-emblem"/);
  assert.equal(draw(standalone(id)),draw(icon(id)),id);
  assert.equal(draw(command(id)),draw(icon(id)),id);
 }
 assert.equal(purse,icon('bag'));
 assert.equal(tome,icon('arts'));
});
test('Reactions, hostile orders and provisions keep separate silhouettes from selectable commands',()=>{
 const marks='lunge jump bash parry dodge counter enemy charge loaf tonic salt balm'.split(' ');
 check([...commands,...marks]);
 for(const id of marks)assert.match(icon(id),/--sigil-highlight/);
});
test('The job, both traits, signature and individual pieces of equipment have consistent marks in each act',()=>{
 const signs=[...jobs.flatMap(j=>['job-'+j.id,...j.skills.map(s=>s.id)]),...allGear.map(g=>g.id)];
 assert.equal(jobs.length,16);
 assert.equal(signs.length,92);
 check(signs);
 for(const id of signs){
  assert.equal(varda(id),icon(id),id);
  assert.equal(lantern(id),icon(id),id);
 }
});
test('Every summon in the gallery has a different field portrait, including the Ferryman and Tovin',()=>{
 const ids=catalogue.map(e=>e.order);
 assert.equal(ids.length,13);
 const pictures=new Set();
 for(const {order,heroic} of catalogue){
  const svg=lantern(order);
  assert.notEqual(svg,icon('info'),order);
  assert.ok(!pictures.has(draw(svg)),order);
  pictures.add(draw(svg));
  if(!heroic){
   assert.equal(svg,icon(order));
   assert.equal(svg,varda(order));
  }
 }
 check([...catalogue.filter(e=>!e.heroic).map(e=>e.order),
  'sickle','crown','tonic','ember','guard','quill','armor']);
});
test('Each forecast mark agrees with the weather dial and repeated effects have no SVG ID clashes',()=>{
 check([...skies,...'tide fog wind ember frost rime lightning tempest leaf beacon lantern rally sanctuary health sunburst'.split(' ')]);
 for(const id of skies){
  assert.match(skyArt(id),/class="sky-art"/);
  assert.equal(draw(skyArt(id)),draw(icon(id)),id);
 }
 assert.equal(draw(icon('sun')),draw(icon('clear')));
 assert.equal(draw(command('heart')),draw(icon('health')));
});
test('A map is distinct from aiming, a load from a replay, and the war purse from job points',()=>{
 check('crown home jobs jp coin trade hire store map book quill inspect save load play pause replay video sound muted options left right undo reset confirm close lock info in out focus targets'.split(' '));
 const gains=winnings({silver:48,jp:24});
 assert.match(gains,/sigil-coin.*48 silver.*sigil-jp.*24 JP/);
 for(const edition of ['v2','v3']){
  const html=readFileSync(new URL('./dist/'+edition+'/menu/index.html',import.meta.url),'utf8');
  for(const [control,key] of [['map','map'],['chapters','book'],['load','load'],['save','save']]){
   const item=html.split('id="'+control+'"')[1]?.split('</span>')[0];
   assert.ok(item?.includes('data-icon="'+key+'"'),edition+' '+control);
  }
 }
 assert.equal(icon('constructor'),icon('info'));
});
test('Orbit, focus, full field and tile controls keep their meaning at phone size in every act',async()=>{
 const {phoneBar}=await import('./dist/v2/phone-command.mjs');
 const {glyph:city}=await import('./dist/varda/hud-art.mjs');
 const {glyph:late}=await import('./dist/lantern/hud-signs.mjs');
 const keys={'rotate-left':'rotate-left','rotate-right':'rotate-right',focus:'focus',reset:'overview',list:'tiles',in:'in',out:'out'};
 check([...Object.values(keys),'targets','replay','quill','left','right']);
 const tray=phoneBar();
 for(const [action,id] of Object.entries(keys)){
  const button=tray.split('data-do="'+action+'"')[1]?.split('</button>')[0];
  assert.ok(button?.includes(icon(id)),action);
  for(const steady of [city,late])assert.equal(steady(action),icon(id),action);
 }
 for(const drawList of [standalone,command])assert.equal(draw(drawList('list')),draw(icon('tiles')));
 for(const style of ['v2/screen','varda/hud','lantern/hud']){
  const css=readFileSync(new URL('./dist/'+style+'.css',import.meta.url),'utf8');
  assert.doesNotMatch(css,/rotate-right[^{}]*\{[^{}]*scaleX\(-1\)/);
 }
});
