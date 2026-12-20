import test from 'node:test';
import assert from 'node:assert/strict';
import {companions} from './dist/lantern/companions.mjs';
import {crew,goods,fieldKit} from './dist/lantern/economy.mjs';
import {fieldBag,fittingFor} from './dist/lantern/jobs.mjs';
import {mountGems} from './dist/lantern/gems.mjs';
import {mountTreasury} from './dist/lantern/reliquary.mjs';
import {echoes,spoils} from './dist/lantern/honours.mjs';
import {glyph} from './dist/lantern/hud-signs.mjs';
import {board} from './dist/lantern/maps.mjs';
import {encounter,squad} from './dist/lantern/roster.mjs';
import {verifiedTraining} from './dist/lantern/training.mjs';

const profile={training:verifiedTraining({}),fielded:['guard','healer'],cleared:['firebird','rampart'],
 gems:{ivo:{armor:'ice1'},sela:{weapon:'fire1'}},relics:{ivo:'firebird',sela:'rampart'},
 goods:{lens:1,boots:1,grip:1},roster:['signaller','medic','mason'],party:['signaller','medic']};
const node=()=>({querySelector:()=>({focus(){}})});
function bench(profile,returnTo='map'){
 const saved=[],work=node(),events={};
 const dialog={setAttribute(){},querySelector:()=>work,addEventListener:(type,fn)=>events[type]=fn,showModal(){}};
 const root={ownerDocument:{createElement:()=>dialog},append(){}};
 mountGems(root,{profile,returnTo,onChange:next=>saved.push(next)});
 const click=gem=>events.click({target:{closest:()=>({dataset:{gem}})}});
 return {work,dialog,saved,click};
}
function altar(profile,returnTo='map'){
 const saved=[],route=[],events={},panel=node(),status={};
 const stage={querySelector:s=>s==='.rq-panel'?panel:status,contains:()=>true,addEventListener:(key,handler)=>events[key]=handler};
 const root={querySelector:()=>stage,ownerDocument:{addEventListener:stage.addEventListener}};
 mountTreasury(root,{profile,returnTo,edition:1,id:'quarry',save:next=>saved.push(next),go:page=>route.push(page)});
 const click=(rq,key)=>events.click({target:{closest:()=>({dataset:{rq,key}})}});
 return {panel,root,status,saved,route,click,escape:()=>events.keydown({key:'Escape',preventDefault(){}})};
}

test('Relics keep their own metalwork and the summon ledger uses the same marks as Arts',()=>{
 const {panel,click}=altar(profile);
 for(const item of spoils)assert.ok(!panel.innerHTML.includes(glyph(item.order)),item.relic);
 click('summons');
 for(const item of echoes)assert.ok(panel.innerHTML.includes(glyph(item.order)),item.order);
});

test('The Jeweller, kit and Reliquary show the actual recruits for every formation',()=>{
 for(const first of companions){
  const second=companions[(companions.indexOf(first)+1)%companions.length];
  const party={...profile,fielded:[first.recruit,second.recruit]};
  const bag=fieldBag(party),gem=bench(party),relic=altar(party);
  for(const [i,member] of [first,second].entries()){
   assert.ok(bag.includes(member.name+' · Place '+(i+1)));
   for(const html of [gem.work.innerHTML,relic.panel.innerHTML]){
    assert.ok(html.includes('src="'+member.portrait+'"'));
    assert.ok(html.includes(member.name+', Place '+(i+1)));
   }
  }
  assert.equal(gem.saved.length+relic.saved.length,0);
 }
 assert.doesNotMatch([fieldBag(profile),bench(profile).work.innerHTML,altar(profile).panel.innerHTML,
  ...goods.map(g=>g.description),...crew.flatMap(c=>[c.bio,c.description])].join(''),/Ivo|Sela|ally-archer|ally-mage/);
});

test('A vacant place can hold or release equipment without fielding someone or duplicating a prize',()=>{
 const pending={...profile,fielded:['guard']},gem=bench(pending),relic=altar(pending);
 gem.click('sela');
 assert.match(gem.work.innerHTML,/Place 2, open/);
 assert.match(gem.work.innerHTML,/village inn/);
 gem.click('ice1');
 assert.match(gem.work.innerHTML,/Moves from Tovin’s armour/);
 gem.click('fit');
 assert.equal(gem.saved[0].sela.weapon,'ice1');
 assert.equal(gem.saved[0].ivo.armor,null);
 gem.click('remove');
 assert.equal(gem.saved[1].sela.weapon,null);
 relic.click('hero','sela');
 assert.match(relic.panel.innerHTML,/village inn/);
 assert.match(relic.panel.innerHTML,/Assigned to Tovin/);
 relic.click('equip');
 assert.equal(relic.saved[0].relics.sela,'firebird');
 assert.equal(relic.saved[0].relics.ivo,null);
 assert.deepEqual(relic.saved[0].fielded,['guard']);
 assert.match(relic.status.textContent,/assigned to Place 2/);
 relic.click('equip');
 assert.equal(relic.saved[1].relics.sela,null);
});

test('Party places carry shop and camp bonuses across swaps while old formations still receive them',()=>{
 const map=board('quarry');
 for(const fielded of [['archer','mage'],['mage','archer'],['guard','healer'],['smith','torch'],['marshal','scout'],[]]){
  const base=squad(encounter(map,{fielded}));
  const ready=squad(encounter(map,{...profile,fielded}));
  for(const [i,u] of ready.entries()){
   assert.equal(u.hp,base[i].hp+(i?3:0));
   assert.equal(u.move,base[i].move+(i===1?1:0));
   assert.equal(u.range,base[i].range+(i===1?1:0));
   assert.equal(u.power,base[i].power+(i===1?0:1));
   if(i===1)assert.equal(u.armor,'ice1');
   if(i===2)assert.equal(u.weapon,'fire1');
  }
 }
 const legacy=squad(encounter(map));
 for(const u of legacy)delete u.seat;
 const [{move,range},{power}]=legacy.slice(1);
 fieldKit(legacy,profile);
 assert.deepEqual([legacy[1].move,legacy[1].range,legacy[2].power],[move+1,range+1,power+1]);
});

test('Each preparation screen names its own exit, including a return to a battle or chapter list',()=>{
 for(const [returnTo,label] of Object.entries({title:'Title',chapters:'Chapters',map:'Map',village:'Village',
  diary:'Diary',jobs:'Jobs',relics:'Relics',battle:'Battle'})){
  const gem=bench(profile,returnTo),relic=altar(profile,returnTo);
  assert.ok(gem.dialog.innerHTML.includes('>'+label+'</button>'));
  const first=relic.root.innerHTML.match(/<header class="rq-head">([\s\S]*?)<\/button>/)[1];
  assert.ok(first.endsWith(label),returnTo);
  relic.click(returnTo==='battle'?'battle':'map');
  relic.escape();
  assert.deepEqual(relic.route,[returnTo==='map'?'map':'back','back']);
  const fitting=fittingFor({book:{profile},returnTo,returnHref:'/previous'});
  assert.equal(fitting.target,label);
  assert.equal(fitting.link('town'),'/previous');
 }
});
