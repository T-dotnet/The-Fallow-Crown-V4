import test from 'node:test';
import assert from 'node:assert/strict';
import {createVault,freshBook} from './dist/shrine/vault.mjs';
import {trade} from './dist/shrine/provisions.mjs';
import {freshCompany,readProfile,saveProfile} from './dist/v2/acts/profile.mjs';
import {openCampaign,journal} from './dist/varda/save.mjs';
import {exchange,summons} from './dist/varda/gear.mjs';
import {rules as civicRules} from './dist/varda/combat.mjs';
import {board} from './dist/varda/maps.mjs';
import {openBook,formation,restore} from './dist/lantern/book.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {changeTraveller} from './dist/lantern/companions.mjs';
import {hire} from './dist/lantern/economy.mjs';
import {keyFor} from './dist/lantern/progress.mjs';

function journey(v){
 const data=new Map(),memory={getItem:k=>data.get(k)??null,setItem:(k,value)=>data.set(k,value)};
 const vault=createVault(memory);
 const earlier=()=>v===1?vault.get().profile:readProfile(memory);
 const store=p=>assert.ok(v===1?vault.put({...freshBook(),profile:p}):saveProfile(p,null,memory));
 const city=()=>openCampaign('?v='+v+'&screen=battle&battle=feast',memory);
 const road=()=>{
  const training=city().profile;
  return openBook(v,{memory,training,inherited:summons(training)});
 };
 store(freshCompany());
 return {data,earlier,store,city,road};
}

for(const v of [1,2]){
 test('V'+v+' · open inn quotes cannot charge again after an earlier town hires the same recruit',()=>{
  const {data,earlier,store,city,road}=journey(v);
  const ctx=city(),book=road();
  assert.ok(ctx.save(ctx.profile)&&book.visit('village','quarry'));
  const local=exchange(ctx.profile,'hire','guard').next;
  const late=changeTraveller(book.profile,'hire','guard');
  assert.equal(local.silver,60);
  assert.ok(late.ok&&late.next.silver===8);
  store(trade(earlier(),'hire','guard'));
  const before=new Map(data);
  assert.equal(ctx.save(local),false);
  assert.equal(book.write(late.next),false);
  assert.deepEqual(data,before);
  assert.equal(earlier().silver,60);
  assert.equal(city().profile.silver,100);
  assert.equal(road().profile.silver,48);
  assert.deepEqual(city().profile.roster,['archer','mage','guard']);
  assert.deepEqual(road().profile.travellers,['archer','mage','guard']);
  // An unrelated hire or camp assignment in the still-open views is safe.
  const torch=changeTraveller(book.profile,'hire','torch');
  assert.ok(torch.ok&&ctx.save(exchange(ctx.profile,'hire','torch').next));
  assert.equal(book.write(torch.next),false);
  const specialist=hire(book.profile,'mason',4);
  assert.ok(specialist.ok&&book.write(specialist.next));
  assert.equal(city().profile.silver,54);
  assert.equal(road().profile.silver,12);
  assert.deepEqual(road().profile.roster,['mason']);
  assert.deepEqual(road().profile.travellers,['archer','mage','torch','guard']);
 });

 test('V'+v+' · a deliberate solo deployment survives the first handoff and a new traveller still gets volunteers',()=>{
  const {earlier,store,city,road}=journey(v);
  store(trade(trade(earlier(),'bench','archer'),'bench','mage'));
  assert.deepEqual(city().profile.party,[]);
  assert.deepEqual(road().profile.fielded,[]);
  assert.deepEqual(city().profile.roster,['archer','mage']);
  store(freshBook().profile);
  assert.deepEqual(city().profile.party,['archer','mage']);
  assert.deepEqual(road().profile.fielded,['archer','mage']);
 });

 test('V'+v+' · returning to an earlier inn adds paid recruits once, leaving deployments and manual slots intact',()=>{
  const {data,earlier,store,city,road}=journey(v);
  const ctx=city(),r=civicRules(board('feast'),String(v)),log=journal(ctx,r),s=log.restore();
  const to=r.targets(s,'move')[0],move=r.apply(s,'move',to);
  assert.ok(move.ok&&log.record('move',to,move.state,move.events));
  const hired=exchange(ctx.profile,'hire','torch').next;
  const switched=exchange(hired,'swap','torch','archer').next;
  assert.ok(ctx.save(exchange(switched,'bench','mage').next));
  assert.deepEqual(ctx.profile.party,['torch']);
  assert.ok(ctx.copy('1'));
  const book=road(),id='quarry',g=rules(survey(id)),start=formation(book.profile,id,v);
  const guard=g.apply(g.start(start),'guard');
  assert.ok(guard.ok&&book.checkpoint(id,start,[['guard',null]],guard.state));
  const bench=changeTraveller(book.profile,'bench','torch');
  assert.ok(bench.ok&&book.write(bench.next)&&book.save(0));
  store(trade(earlier(),'hire','guard'));
  assert.equal(earlier().silver,60);
  const before=new Map(data),town=city(),late=road();
  assert.deepEqual(data,before,'reading a town should never rewrite a save');
  for(let pass=0;pass<3;pass++){
   if(pass){assert.ok(town.load('1'));assert.ok(late.load(0))}
   const ids=['archer','mage','torch','guard'];
   assert.deepEqual(town.profile.roster,ids);
   assert.deepEqual(late.profile.travellers,ids);
   assert.equal(exchange(town.profile,'hire','guard').next,town.profile);
   assert.equal(changeTraveller(late.profile,'hire','guard').ok,false);
   assert.deepEqual(town.profile.party,['torch']);
   assert.deepEqual(late.profile.fielded,[]);
   for(const key of ['silver','bag'])assert.deepEqual(town.profile[key],ctx.profile[key]);
   for(const key of ['silver','goods','party','roster'])assert.deepEqual(late.profile[key],book.profile[key]);
   assert.deepEqual(town.record,ctx.record);
   assert.deepEqual(late.current.battles,book.current.battles);
   assert.deepEqual(journal(town,r).restore(),move.state);
   assert.deepEqual(restore(late.current.battles[id],g),guard.state);
  }
  for(const [key,value] of before)if(key!==ctx.key&&key!==keyFor(v))assert.equal(data.get(key),value,key);
  assert.deepEqual(city().profile.roster,town.profile.roster);
  assert.deepEqual(road().profile.travellers,late.profile.travellers);
 });

 test('V'+v+' · previewing a Lantern map or film follows the first Varda lineup until a local choice',()=>{
  for(const preview of [book=>book.visit('map','quarry'),book=>book.seen('quarry')]){
   const {city,road}=journey(v);
   assert.ok(preview(road()));
   const ctx=city(),hire=exchange(ctx.profile,'hire','torch').next;
   assert.ok(ctx.save(exchange(hire,'swap','torch','archer').next));
   const first=road();
   assert.deepEqual(first.profile.fielded,['torch','mage']);
   const bench=changeTraveller(first.profile,'bench','mage');
   assert.ok(bench.ok&&first.write(bench.next));
   assert.ok(ctx.save(exchange(ctx.profile,'swap','archer','torch').next));
   assert.deepEqual(road().profile.fielded,['torch']);
  }
 });
}
