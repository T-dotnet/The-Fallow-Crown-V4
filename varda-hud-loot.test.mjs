import test from 'node:test';
import assert from 'node:assert/strict';
import {board,ids} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {restoreCompany,rewardCompany} from './dist/varda/gear.mjs';
import {orders,hasHide} from './dist/varda/hud-orders.mjs';
import {likeness} from './dist/varda/hud-art.mjs';
import {page,rewards} from './dist/varda/hud-pages.mjs';
import {openCampaign} from './dist/varda/save.mjs';

function setup(v,id='cistern'){
 const ctx=openCampaign('?v='+v+'&screen=battle&battle='+id,{getItem:()=>null});
 const profile=restoreCompany({roster:['torch','marshal'],party:['torch','marshal'],job:'regent'},ids);
 const map=board(id),api=rules(map,v),state=api.start(profile);
 const unit=id=>state.units.find(v=>v.id===id);
 const vm={state,profile,mode:'arts'};
 const panel=(id,who)=>page(id,vm,ctx,map,api,who);
 const dock=()=>orders(vm,map,api).html;
 const hero=unit('mara');
 const near=map.cell(hero.at).links.find(at=>!state.units.some(u=>u.at===at));
 return {vm,state,unit,hero,near,ctx,panel,dock,api};
}

test('Both editions keep every spell and all three field orders visible with their own costs',()=>{
 for(const v of ['1','2']){
  const {state,vm,api,dock,panel}=setup(v);
  const saved=structuredClone(state);
  for(const hero of state.units.filter(u=>u.side==='hero')){
   vm.state={...state,active:hero.id};
   const ui=dock();
   for(const action of api.options(vm.state).filter(o=>o.group==='art')){
    assert.equal(ui.split('data-do="'+action.id+'"').length,2,action.label);
   }
   for(const [id,label,ap] of [['sunder','Break shield',2],['steal','Steal',2],['skin','Take hide',1]]){
    const field=ui.split('class="field-arts"')[1];
    assert.ok(field.includes('sigil-'+id));
    assert.ok(field.includes(label+' · '+(v==='1'?'Action':ap+' AP')+' · 0 Focus'));
   }
   assert.match(panel('guide'),/Spoils of battle/);
  }
  assert.deepEqual(state,saved);
 }
});

test('Inspection identifies each guard, archer and beast across the ten districts',()=>{
 for(const id of ids){
  const {state,panel}=setup('2',id);
  for(const u of state.units.filter(u=>u.side==='enemy')){
   const face=u.id==='thorn'?(['cistern','salvage'].includes(id)?'ram':'hound'):u.id;
   const url='/varda/portraits/'+face+'.webp';
   assert.equal(likeness(u),url);
   assert.ok(panel('details',u.id).includes('src="'+url+'"'));
  }
 }
});

test('The target list and confirmation identify the dead beast even under a living hero',()=>{
 for(const v of ['1','2'])for(const id of ['feast','cistern','salvage']){
  const {vm,state,unit,hero,panel,dock,api}=setup(v,id);
  const beast=unit('thorn');
  beast.hp=0;beast.at=hero.at;
  vm.mode='skin';
  const before=structuredClone(state);
  assert.ok(hasHide(beast));
  assert.match(panel('details','thorn'),/Stand on or beside/);
  assert.ok(panel('list').includes(beast.name+' · '+beast.at));
  assert.ok(!panel('list').includes('Mara · '+beast.at));
  vm.target=beast.at;vm.pending=true;
  const text=dock();
  assert.match(text,/data-do="confirm"/);
  assert.ok(text.includes(beast.name));
  assert.equal(text.includes('1 horn'),id!=='feast');
  assert.deepEqual(state,before);
  vm.state=api.apply(state,'skin',beast.at).state;
  assert.ok(!vm.state.units.some(hasHide));
  assert.match(panel('menu'),/Win to keep/);
  assert.match(panel('menu'),/Beast hide × 1/);
  assert.equal(panel('menu').includes('Ram horn × 1'),id!=='feast');
 }
});

test('Theft and shield breaking forecast different effects and respect exhausted gear',()=>{
 for(const v of ['1','2']){
  const {vm,state,unit,near,panel,api,dock}=setup(v);
  const guard=unit('mire'),archer=unit('extra');
  guard.at=near;guard.hp--;
  vm.mode='sunder';
  assert.match(panel('list'),/later hits/);
  vm.mode='steal';
  assert.match(panel('list'),/Guard shield/);
  vm.pending=true;vm.target=near;
  assert.match(dock(),/Guard shield/);
  const broken=api.apply(state,'sunder',near).state;
  vm.state=broken;
  assert.match(panel('details','mire'),/Broken shield/);
  assert.equal(broken.loot.shield,0);
  vm.state=state;
  guard.shieldState='stolen';
  assert.match(dock(),/Watch sword/);
  guard.disarmed=true;
  assert.match(panel('details','mire'),/Disarmed/);
  guard.at=archer.at;archer.at=near;
  assert.match(panel('list'),/12 silver/);
  archer.purse=0;
  assert.match(panel('details','extra'),/Empty purse/);
  assert.deepEqual(api.targets(state,'steal'),[]);
  const escort=setup(v,'lastkey');
  assert.doesNotMatch(escort.panel('details','patient1'),/Spoils|Take hide/);
 }
});

test('The ledger keeps stolen silver within the total and only grants loot on victory',()=>{
 for(const v of ['1','2']){
  const {vm,ctx,panel}=setup(v);
  const collected={hide:1,horn:1,shield:1,blade:1,silver:12};
  for(const result of ['win','loss']){
   vm.state.result=result;
   vm.rewards=rewardCompany(vm.profile,'cistern',result,vm.profile.job,0,collected).rewards;
   const text=rewards(vm.rewards),victory=result==='win';
   for(const name of ['Beast hide','Ram horn','Watch sword','Guard shield']){
    assert.equal(text.split(name).length,victory?2:1);
   }
   assert.equal(text.includes('+'+vm.rewards.silver+' (includes 12 stolen)'),victory);
   assert.equal(panel('conclusion').includes('The Gilt Hide'),victory);
   assert.equal(panel('conclusion').includes('&amp;from=cistern'),victory);
   if(victory)assert.ok(panel('conclusion').includes(ctx.link('workshop').replaceAll('&','&amp;')));
   assert.ok(panel('menu').includes('screen=workshop'));
  }
 }
});
