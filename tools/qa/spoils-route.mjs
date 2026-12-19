// node tools/qa/spoils-route.mjs [--edition=1|2] [--quick]
// JSON for browser replay, with all actions spelled out, even the Auto
// finish. Use a fresh browser profile. "before" is the number of orders
// to play before aiming the named Art for a screenshot. The examples
// each start in a new profile. The battles array is a single connected
// campaign, with intervening trips to the workshop and Gear where marked.
import assert from 'node:assert/strict';
import {openCampaign,journal} from '../../dist/varda/save.mjs';
import {board,ids} from '../../dist/varda/maps.mjs';
import {rules} from '../../dist/varda/combat.mjs';
import {autoOrder} from '../../dist/varda/auto.mjs';
import {craft,recipes} from '../../dist/varda/workshop.mjs';
import {available,purseFor} from '../../dist/varda/gear.mjs';
import {orders as hud} from '../../dist/varda/hud-orders.mjs';
import {workshop as workshopPage} from '../../dist/varda/workshop-ui.mjs';
import {vestry} from '../../dist/varda/town-vestry.mjs';

// The first circuit recovers every available item from each patrol. The
// second deliberately breaks the shield instead, then takes the sword.
// Each pair is [free order, initiative]. No forced spawns, HP or loot.
const take={
 feast:[
  'move:G4 bash:F4 move:F5 steal:F4 move:F7 guard end steal:F4 select:ivo move:H3 steal:I3 select:sela move:H7 strike:H6 end move:H5 storm:G5 move:I5 guard move:G5 skin:G5',
  'move:G4 bash:F4 move:F5 steal:F4 move:F7 guard steal:F4 guard move:H3 steal:I3 move:H7 strike:H6 move:H5 storm:G5 move:I5 guard move:G5 skin:G5'],
 witness:[
  'move:E6 storm:I6 move:F8 ember:I6 move:C6 guard end move:E7 strike:F7 skin:F7 select:sela strike:D5 end move:E4 guard move:F5 steal:E5 move:D5 steal:E5 end move:G2 steal:H2',
  'move:E6 storm:E4 move:C5 guard move:C6 guard move:D4 steal:D5 move:E4 guard move:D5 steal:E5 move:G2 guard move:H2 steal:I2 move:D7 storm:E7 move:D4 storm:D6 move:D3 strike:D6 move:D6 skin:D6'],
 dye:[
  'move:F6 storm:I6 move:E6 ember:I6 move:D6 storm:I6 end move:I6 skin:I6 move:C4 pin:C5 move:B5 steal:C5 end move:F5 guard steal:C5 select:sela move:C2 guard end move:H2 steal:I2',
  'move:F6 storm:I6 move:E6 ember:I6 move:D6 storm:I6 move:I6 skin:I6 guard move:C5 pin:D5 steal:D5 guard move:F5 guard steal:D5 guard move:D4 guard move:H2 steal:I2'],
 cistern:[
  'move:H6 guard move:H7 guard move:G7 guard end move:H3 steal:H2 move:F6 steal:G6 steal:G6 end move:I6 strike:I7 move:I8 strike:I7 move:I7 skin:I7',
  'move:H6 guard move:G6 guard move:H7 guard move:H3 steal:H2 move:F7 pin:G7 steal:G7 guard move:G6 steal:G7 move:I8 strike:I7 strike:I7 skin:I7 rally:H7 guard'],
 glass:[
  'move:K8 storm:K6 move:J8 ember:K6 move:J7 storm:K6 end strike:K7 select:ivo move:K7 skin:K7 select:sela move:H7 strike:H6 end move:J5 steal:J6 move:K6 steal:J6 move:G4 guard end move:G3 guard move:I3 guard move:F3 steal:E3',
  'move:G4 bash:H4 move:H6 guard move:H5 steal:H4 steal:H4 guard move:F3 guard move:F4 guard move:F2 guard move:D2 steal:E2 move:G7 storm:H7 move:G4 strike:G5 move:F5 ember:G5 move:H5 strike:G5 skin:G5'],
 hospice:[
  'move:I7 bash:I6 move:J6 steal:I6 move:I8 guard end steal:I6 select:ivo move:I3 guard select:sela move:H5 guard end move:H4 steal:H3 move:G4 strike:G5 storm:G5 end move:F5 strike:G5 skin:G5',
  'move:I7 bash:I6 move:J6 steal:I6 move:I8 guard steal:I6 guard move:I3 guard move:H5 guard move:H4 steal:H3 move:G4 strike:G5 storm:G5 guard move:G5 skin:G5'],
 lastkey:[
  'move:G5 storm:E5 move:E8 guard move:J6 guard end steal:F5 select:ivo move:E5 steal:F5 select:sela move:K5 steal:L5',
  'move:G5 storm:E5 move:E8 guard move:J6 guard steal:F5 guard move:E5 steal:F5 move:K5 steal:L5'],
 courier:[
  'move:F6 storm:I6 move:E6 ember:I6 move:D6 storm:I6 end move:I6 skin:I6 move:D5 pin:D4 move:B4 guard end move:H4 guard steal:D4 select:sela move:C4 steal:D4 end move:K2 steal:J2',
  'move:F6 storm:I6 move:E6 ember:I6 move:D6 storm:I6 move:I6 skin:I6 guard move:D6 pin:D5 move:C5 steal:D5 move:H5 guard move:D6 steal:D5 move:B2 guard move:J3 steal:J2'],
 salvage:[
  'move:D6 storm:D4 move:E5 guard move:G5 guard end move:F5 steal:F4 move:F3 steal:F4 move:J4 steal:J3 end move:H6 strike:H5 move:G5 ember:H5 move:I5 storm:H5 end skin:H5',
  'move:D6 storm:D4 move:F5 steal:F4 move:G5 guard move:E4 steal:F4 move:J4 steal:J3 move:G7 storm:H7 move:G5 strike:H5 move:I5 strike:H5 move:H5 skin:H5'],
 toll:[
  'move:F6 bash:F5 move:E5 steal:F5 move:D5 guard end steal:F5 select:ivo move:G3 guard select:sela move:F3 guard end move:D4 guard move:I2 steal:J2 storm:G6 end move:F6 strike:G6 move:G5 strike:G6 move:G4 guard end skin:G6',
  'move:F6 bash:F5 move:E5 steal:F5 move:D5 guard steal:F5 guard move:G3 guard move:F3 guard move:D4 guard move:I2 steal:J2 storm:G6 move:G4 move:F6 strike:G6 move:H6 skin:G6']
};
const breakShield={
 feast:['move:G4 sunder:F4 move:F5 steal:F4',
  'move:G4 sunder:F4 move:F5 steal:F4'],
 witness:['move:E6 guard move:C5 guard move:C6 guard end move:D4 sunder:D5 move:D6 steal:D5',
  'move:E6 guard move:C5 guard move:C6 guard move:D4 sunder:D5 move:D6 steal:D5'],
 dye:['move:D5 sunder:D4 move:C4 steal:D4',
  'move:D5 sunder:D4 move:C4 steal:D4'],
 cistern:['move:G6 sunder:G5 move:G7 guard move:H6 guard end steal:G5',
  'move:G6 sunder:G5 move:G7 guard move:H6 guard steal:G5'],
 glass:['move:G4 sunder:H4 move:H6 guard move:H5 steal:H4',
  'move:G4 sunder:H4 move:H6 guard move:H5 steal:H4'],
 hospice:['move:I7 sunder:I6 move:J6 steal:I6',
  'move:I7 sunder:I6 move:J6 steal:I6'],
 lastkey:['move:G5 guard move:E8 guard move:J6 guard end sunder:F5 select:ivo move:E5 steal:F5',
  'move:G5 guard move:E8 guard move:J6 guard sunder:F5 guard move:E5 steal:F5'],
 courier:['move:C3 guard move:B3 guard move:D4 guard end sunder:D3 select:ivo move:D2 steal:D3',
  'move:C3 guard move:C4 sunder:D4 move:D5 steal:D4'],
 salvage:['move:D6 guard move:E5 guard move:G5 guard end move:F5 sunder:F4 move:F3 steal:F4',
  'move:D6 guard move:F5 sunder:F4 move:G5 guard move:E4 steal:F4'],
 toll:['move:F6 sunder:F5 move:E5 steal:F5',
  'move:F6 sunder:F5 move:E5 steal:F5']
};
const route=['feast','witness','dye','salvage','cistern','glass','courier','toll','hospice','lastkey'];
assert.deepEqual([...route].sort(),[...ids].sort());
const first=(art,end='')=>'move:G4 '+art+':F4 move:F5 steal:F4 move:J7 storm:K6 '+end+
 'move:H7 strike:H6 move:I6 strike:H6 move:H6 skin:H6';
const samples={
 break:[first('sunder','end '),first('sunder')],
 hide:['move:J7 storm:K6 move:I7 strike:K6 move:H8 storm:K6 end move:K6 skin:K6',
  'move:J7 storm:K6 move:I7 strike:K6 move:H8 storm:K6 move:K6 skin:K6'],
 purse:['move:G4 end move:H3 steal:I3','move:G4 guard guard guard move:H3 steal:I3'],
 buckler:[first('bash','end '),first('bash')]
};
const unit=(s,id=s.active)=>s.units.find(u=>u.id===id);
const heroes=s=>s.units.filter(u=>u.side==='hero');
function storage(){
 const data=new Map();
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
}

function play(v,id,prefix,memory,branch){
 const page='?v='+v+'&screen=battle&battle='+id;
 const b=board(id),r=rules(b,v);
 let ctx=openCampaign(page,memory),log=journal(ctx,r),s=log.restore();
 const initial=ctx.profile,replay=initial.varda.includes(id);
 if(ctx.chapter.contract)assert.ok(ctx.wins.includes(ctx.chapter.requires));
 assert.equal(s.tactics,2);
 assert.equal(ctx.record,undefined);
 assert.deepEqual(heroes(s).map(u=>u.id),['mara','ivo','sela']);
 const orders=[],shots=[];
 function command(name,to){
  const u=unit(s),label=['V'+v,id,branch,s.round,u.id,orders.length,name,to].join(' ');
  if(name==='select')to=unit(s,to)?.at||to;
  const tile=to||null;
  const entry={id:name,tile,actor:u.id,from:u.at,round:s.round};
  const art=['sunder','steal','skin'].includes(name);
  const option=r.options(s).find(o=>o.id===name);
  if(name!=='select')assert.ok(option?.enabled,label+' '+option?.reason);
  if(tile&&name!=='end')assert.ok(r.targets(s,name).includes(tile),label+' illegal tile');
  const result=r.apply(s,name,to);
  assert.ok(result.ok,label+' '+result.reason);
  if(art){
   assert.equal(option.group,'art');assert.equal(option.cost,0);
   if(v===2)assert.equal(option.ap,name==='skin'?1:2);
   const menu=hud({state:s,mode:'arts'},b,r);
   assert.match(menu.html,new RegExp('data-do="'+name+'"[^>]*aria-disabled="false"'));
   const pending=hud({state:s,mode:name,pending:true,target:to},b,r);
   assert.match(pending.html,/data-do="confirm"\s*>/);
   const preview=r.preview(s,name,to);
   assert.deepEqual(preview,result,label+' forecast changed');
   const event=result.events[0],victim=unit(s,event.target);
   assert.ok(victim?.side==='enemy'&&!victim.safe&&!victim.yielded&&victim.id!=='boss');
   assert.equal(event.order,name);assert.equal(event.to,tile);
   assert.ok(b.cell(u.at).links.includes(tile)||name==='skin'&&tile===u.at);
   const acquired=Object.keys(event.loot);
   const after=unit(result.state,victim.id);
   if(name==='sunder'){
    assert.equal(victim.shieldState,'intact');assert.equal(after.shieldState,'broken');
    assert.equal(event.hits[0].damage,4);
    assert.ok(!result.state.intents.some(i=>i.actor===victim.id&&!i.interrupted)||s.round!==result.state.round);
   }else if(name==='skin'){
    assert.equal(victim.hp,0);assert.equal(after.skinned,true);
    assert.equal(event.loot.hide,1);
    assert.equal(event.loot.horn??0,['cistern','salvage'].includes(id)?1:0);
   }else if(victim.id==='extra'){
    assert.equal(event.loot.silver,12);assert.equal(after.purse,0);
   }else if(victim.shieldState==='intact'){
    assert.equal(event.loot.shield,1);assert.equal(after.shieldState,'stolen');
   }else{
    assert.equal(event.loot.blade,1);assert.equal(after.disarmed,true);
    assert.equal(after.power,Math.max(0,victim.power-3));
   }
   for(const key of acquired)assert.equal(result.state.loot[key],s.loot[key]+event.loot[key]);
   shots.push({before:orders.length,...entry,label:option.label,target:event.target,
    ap:option.ap??null,notice:pending.notice,summary:preview.summary,loot:event.loot});
  }
  assert.ok(log.record(name,to,result.state,result.events),label+' save failed');
  orders.push(entry);s=result.state;
  if(art&&!s.result){
   ctx=openCampaign(page,memory);
   assert.equal(ctx.record.tactics,2);assert.equal(ctx.record.terrain,2);
   assert.deepEqual(ctx.profile.materials,initial.materials);
   assert.equal(ctx.profile.silver,initial.silver);
   log=journal(ctx,r);assert.deepEqual(log.restore(),s,label+' replay');
   assert.equal(log.warning,'');
  }
 }
 for(const token of prefix.split(' '))command(...token.split(':'));
 const manual=orders.length;
 while(!s.result&&orders.length<128){
  const next=autoOrder(s,r,b);
  assert.ok(next,id+' Auto unexpectedly stopped');
  command(next.id,next.tile);
 }
 assert.equal(s.result,'win','V'+v+' '+id+' '+branch+' '+s.outcome);
 assert.ok(heroes(s).every(u=>u.hp>0),id+' lost a companion');
 assert.equal(ctx.record,undefined);
 const persisted=openCampaign(page,memory).profile;
 assert.deepEqual(log.rewards.loot,s.loot);
 for(const key of Object.keys(initial.materials))
  assert.equal(persisted.materials[key],initial.materials[key]+s.loot[key]);
 assert.equal(persisted.silver,initial.silver+purseFor(id,replay)+s.loot.silver);
 if(branch==='take')assert.deepEqual(s.loot,{hide:id==='lastkey'?0:1,horn:['cistern','salvage'].includes(id)?1:0,shield:1,blade:1,silver:12});
 if(branch==='sunder')assert.deepEqual(s.loot,{hide:0,horn:0,shield:0,blade:1,silver:0});
 return {id,url:ctx.link('battle'),branch,orders,manual,shots,rounds:s.round,result:s.result,loot:s.loot,
  silver:persisted.silver,materials:persisted.materials,hp:heroes(s).map(u=>u.hp)};
}

function workshop(v,memory,id){
 const page='?v='+v+'&screen=workshop',ctx=openCampaign(page,memory);
 const before=ctx.profile,r=recipes.find(v=>v.id===id);
 const quote=craft(before,id);
 assert.ok(quote.ok,quote.reason);
 // Drive the actual workshop and gear choice handlers. Only town's
 // DOM adapters (button creation and the confirmation dialog) are stubbed.
 const dialog={
  open:false,close(){this.open=false},
  querySelector(){return this.open&&this.button}
 };
 const button=(action,key)=>'data-do="'+action+'" data-id="'+key+'"';
 const setup={link:ctx.link,dialog,start:id,go:()=>'',commit:p=>assert.ok(ctx.save(p)),
  press:(action,key,label,style,attrs='')=>'<button '+button(action,key)+' '+attrs+'>'+label+'</button>',
  open(title,html){
   assert.ok(html.includes(button('craft',id)));
   dialog.button={dataset:{id}};dialog.open=true;
  }
 };
 const shop=workshopPage(setup),review=shop.render(before);
 assert.ok(review.includes(button('review',id)));
 shop.choose('review',id,before);
 assert.equal(dialog.open,true);
 assert.equal(ctx.profile.silver,before.silver);
 shop.choose('craft',id,before);
 assert.equal(dialog.open,false);
 const next=openCampaign(page,memory).profile;
 assert.ok(available(next,id));assert.equal(next[r.slot],id);
 assert.equal(next.silver,before.silver-r.cost);
 for(const [material,n]of Object.entries(r.needs))assert.equal(next.materials[material],before.materials[material]-n);
 assert.equal(craft(next,id).ok,false);
 const mara=unit(rules(board('feast'),v).start(next),'mara');
 assert.equal(mara.loadout[r.slot],id);
 if(id==='fenhide')assert.equal(mara.max,40);
 if(id==='ringguard')assert.equal(mara.ward,true);
 if(id==='hornblade'){assert.equal(mara.range,2);assert.equal(mara.power,11)}
 // Keep the next encounter reproducible with the standard starting kit.
 const original=before[r.slot];
 const gear=vestry({...setup,start:'gear-'+original});
 assert.ok(gear.render(next).includes(button('equip',original)));
 gear.choose('equip',original,next);
 assert.equal(ctx.profile[r.slot],original);
 return {url:ctx.link('workshop')+'#'+id,id,name:r.name,actions:['review','craft'],cost:r.cost,needs:r.needs,
  silver:next.silver,materials:next.materials,restore:{slot:r.slot,id:original,action:'equip',url:ctx.link('jobs')+'#gear-'+original}};
}

function campaign(v,quick){
 const memory=storage(),battles=[];
 const examples=Object.entries(samples).map(([name,paths])=>{
  const fresh=storage(),example=play(v,'feast',paths[v-1],fresh,name);
  if(name==='hide'||name==='buckler')example.workshop=workshop(v,fresh,name==='hide'?'fenhide':'ringguard');
  return example;
 });
 const makeAfter={feast:'ringguard',witness:'fenhide',salvage:'hornblade'};
 for(const id of quick?['feast']:route){
  const record=play(v,id,take[id][v-1],memory,'take');
  battles.push(record);
  if(makeAfter[id])record.workshop=workshop(v,memory,makeAfter[id]);
 }
 if(!quick)for(const id of route)battles.push(play(v,id,breakShield[id][v-1],memory,'sunder'));
 const ctx=openCampaign('?v='+v,memory);
 if(!quick){
  assert.deepEqual(ctx.wins,route);
  assert.deepEqual(ctx.profile.crafted,['ringguard','fenhide','hornblade']);
 }
 return {edition:v,examples,battles,final:{wins:ctx.wins,crafted:ctx.profile.crafted,materials:ctx.profile.materials,silver:ctx.profile.silver}};
}

const args=process.argv.slice(2);
const edition=args.find(a=>a.startsWith('--edition='))?.slice(10);
if(edition)assert.ok(['1','2'].includes(edition));
const output=(edition?[Number(edition)]:[1,2]).map(v=>campaign(v,args.includes('--quick')));
console.log(JSON.stringify(output,null,2));
