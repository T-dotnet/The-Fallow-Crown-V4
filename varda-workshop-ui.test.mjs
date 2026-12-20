import test from 'node:test';
import assert from 'node:assert/strict';
import {workshop,materials} from './dist/varda/workshop-ui.mjs';
import {vestry} from './dist/varda/town-vestry.mjs';
import {labels,recipes,workshopGear,restoreCompany} from './dist/varda/gear.mjs';
import {openCampaign} from './dist/varda/save.mjs';
import {seal} from './dist/varda/town-plates.mjs';
import {inlay} from './dist/varda/town-inlay.mjs';

const loaded={silver:100,materials:{hide:2,horn:1,blade:1,shield:1},weapon:'watchblade',shield:'watchshield'};
function bench(v,start='',profile=loaded){
 const store=new Map();
 const ctx=openCampaign('?screen=workshop&battle=witness&v='+v,{getItem:k=>store.get(k),setItem:(k,value)=>store.set(k,value)});
 assert.equal(ctx.screen,'workshop');
 assert.ok(ctx.save(restoreCompany(profile)));
 let text='',saved=0;
 const dialog={open:false,close(){this.open=false},querySelector(){
  const id=text.match(/data-do="craft" data-id="(\w+)"/)?.[1];
  return id?{dataset:{id}}:null;
 }};
 const options={
  start,dialog,link:ctx.link,
  go:(url,label)=>'<a href="'+url+'">'+label+'</a>',
  press:(action,id,label,style,attrs='')=>'<button data-do="'+action+'" data-id="'+id+'" '+attrs+'>'+label+'</button>',
  open:(title,contents)=>{dialog.open=true;text=title+contents},
  commit:p=>{assert.ok(ctx.save(p));saved++}
 };
 const view=workshop(options);
 return {ctx,dialog,view,options,render:()=>view.render(ctx.profile),choose:(act,id)=>view.choose(act,id,ctx.profile,()=>{}),
  get saved(){return saved},get text(){return text}};
}

test('the arcade sign, patterns, trophies and matching captured gear use enamel illustrations',()=>{
 assert.doesNotMatch(seal('workshop'),/undefined/);
 const ids=[...Object.keys(labels),...recipes.map(r=>r.id)];
 const plates=ids.map(inlay);
 assert.equal(new Set(plates).size,ids.length);
 for(const art of plates){
  assert.doesNotMatch(art,/undefined|NaN/);
  assert.match(art,/aria-hidden="true"/);
 }
 assert.equal(inlay('watchblade'),inlay('blade'));
 assert.equal(inlay('watchshield'),inlay('shield'));
});
test('missing components and silver disable crafting, with directions for every trophy',()=>{
 const b=bench('1','hornblade',{silver:1});
 const sheet=b.render();
 assert.match(sheet,/data-do="review"[^>]+disabled/);
 assert.match(sheet,/23 silver/);
 assert.match(sheet,/Ram horn × 1/);
 assert.match(sheet,/Watch sword × 1/);
 b.choose('review','hornblade');
 assert.ok(!b.dialog.open);
 b.choose('sources');
 assert.match(b.text,/Win the battle/);
 assert.match(b.text,/The Covered Wells/);
 assert.match(b.text,/The Salvage Bell/);
 for(const label of Object.values(labels))assert.ok(b.text.includes(label));
 b.choose('craft','hornblade');
 assert.equal(b.saved,0);
});

for(const v of ['1','2']){
 test('V'+v+' requires a matching open confirmation, pays once, equips and updates Gear and Bag',()=>{
  const b=bench(v);
  const initial=structuredClone(b.ctx.profile);
  assert.match(b.render(),/Anka Kova/);
  for(const r of recipes){
   b.choose('pattern',r.id);
   assert.equal(b.view.outfit(b.ctx.profile)[r.slot],r.id);
   assert.ok(b.render().includes(r.description));
   assert.equal(b.view.illustration(b.ctx.profile),r.id);
  }
  assert.deepEqual(b.ctx.profile,initial);
  b.choose('craft','hornblade');
  assert.equal(b.saved,0);
  b.choose('review','hornblade');
  assert.match(b.text,/last Watch sword/);
  assert.match(b.text,/100 → 76 silver/);
  assert.match(b.text,/sigil-coin[^]*?<\/svg>100 → 76 silver/);
  assert.doesNotMatch(b.text,/sigil-jp/);
  b.dialog.close();
  b.choose('craft','hornblade');
  assert.equal(b.saved,0);
  for(const r of recipes){
   b.choose('pattern',r.id);
   b.choose('review',r.id);
   assert.ok(b.text.includes(r.name));
   assert.ok(b.text.includes(r.cost+' silver'));
   const before=b.saved;
   b.choose('craft',r.id);
   b.choose('craft',r.id);
   assert.equal(b.saved,before+1);
   assert.equal(b.ctx.profile[r.slot],r.id);
   assert.doesNotMatch(b.render(),/data-do="review"/);
   assert.ok(b.render().includes('v='+v+'&screen=jobs&battle=witness#gear-'+r.id));
  }
  const p=b.ctx.profile;
  assert.equal(p.silver,44);
  assert.deepEqual(p.materials,{hide:0,horn:0,blade:0,shield:0});
  const inventory=vestry({...b.options,start:'bag'});
  const bag=inventory.render(p);
  for(const r of recipes)assert.ok(bag.includes(r.name));
  assert.ok(!bag.includes('data-do="fitting" data-id="watchshield"'));
  inventory.choose('fitting','fenhide',p,()=>{});
  assert.equal(inventory.outfit(p).shield,'fenhide');
  assert.equal(p.shield,'ringguard');
  assert.ok(bag.includes(materials(p)));
  assert.ok(bag.includes('v='+v+'&screen=workshop&battle=witness'));
  b.choose('pattern','fenhide');
  b.choose('equip','fenhide');
  assert.equal(b.ctx.profile.shield,'fenhide');
  assert.equal(b.ctx.profile.silver,44);
 });
}
test('Gear lists each workshop item once in the correct slot and previews even unowned pieces',()=>{
 const b=bench('2');
 const bag=vestry({...b.options,start:'bag'}).render(b.ctx.profile);
 for(const g of workshopGear){
  assert.equal(bag.includes('data-do="fitting" data-id="'+g.id+'"'),!!g.material);
  const book=vestry({...b.options,start:'gear-'+g.id});
  const sheet=book.render(b.ctx.profile);
  assert.equal(sheet.split('data-do="piece" data-id="'+g.id+'"').length,2);
  assert.ok(sheet.includes(g.description));
  assert.equal(book.outfit(b.ctx.profile)[g.slot],g.id);
  assert.equal(book.illustration(),g.id);
  if(!g.material)assert.ok(sheet.includes('screen=workshop&battle=witness#'+g.id));
 }
});
