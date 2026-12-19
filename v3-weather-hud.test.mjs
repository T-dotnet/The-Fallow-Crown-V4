import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {header} from './dist/v3/command/field.mjs';
import {artCopy,condition,skyArt,skyDial,skyReport} from './dist/v3/command/weather.mjs';
import {outlook} from './dist/v3/weather.mjs';
import {resonance,spiritForecast} from './dist/v3/spirits.mjs';
import {campaignIds,campaignBoard} from './dist/v2/acts/boards.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {board as capitalMap,ids as districts} from './dist/varda/maps.mjs';
import {rules as capitalRules} from './dist/varda/combat.mjs';
import {restoreCompany} from './dist/varda/gear.mjs';
import {chapters} from './dist/varda/story.mjs';
import {createHud as capitalHud} from './dist/varda/hud.mjs';
import {board,ids,villageIds} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {rules as lateRules} from './dist/lantern/combat.mjs';
import {makeHud} from './dist/lantern/hud.mjs';
import {details} from './dist/lantern/details.mjs';

// The same DOM entry points as a live game. Keep measurements in CSS pixels
// and leave rendering to the separate geometry and GPU tests.
function view(t,standalone=false){
 const nodes=new Map();
 function make(){
  const classes=new Set();
  return {ownerDocument:doc,events:{},dataset:{},children:[],style:{setProperty(){}},firstElementChild:{innerText:''},
   classList:{contains:k=>classes.has(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k),
    add:k=>classes.add(k),remove:k=>classes.delete(k)},
   addEventListener(k,f){this.events[k]=f},removeEventListener(k){delete this.events[k]},
   setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},insertAdjacentHTML(){},
   append(child){this.children.push(child);if(child.id)nodes.set('#'+child.id,child)},
   prepend(child){this.innerHTML=child.innerHTML+this.innerHTML},
   replaceChildren(child){this.children=[child]},closest:()=>el('#play'),querySelectorAll:()=>[],
   querySelector(q){
    if(q==='.advice > span')return null;
    if(q==='.aim,.field-orders,.hint')return {innerHTML:this.innerHTML.split('<div class="stack')[0],
     classList:this.classList,querySelectorAll:()=>[],insertAdjacentHTML(){}};
    return el(q);
   },
   focus(){doc.activeElement=this},contains(target){return this===target||this.children.includes(target)},
   showModal(){this.open=true},close(){this.open=false},getBoundingClientRect:()=>({width:0,height:0})};
 }
 function el(k){if(!nodes.has(k))nodes.set(k,make());return nodes.get(k)}
 const dataset={edition:'v3',encounter:standalone?'glassfen':'campaign',campaign:String(!standalone)};
 const doc={documentElement:{clientWidth:375,clientHeight:720,dataset},body:{dataset:{}},
  querySelector:el,getElementById:id=>el('#'+id),createElement:make,addEventListener(){},removeEventListener(){}};
 el('#top').getBoundingClientRect=()=>({bottom:112,left:5,right:370});
 el('.stack').getBoundingClientRect=()=>({top:610});
 el('#dock').getBoundingClientRect=()=>({top:570});
 for(const [key,value] of Object.entries({document:doc,location:new URL('https://game.test/v3/glassfen/')})){
  const before=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>before?Object.defineProperty(globalThis,key,before):delete globalThis[key]);
 }
 return {el,dataset,top:el('#top'),dock:el('#dock'),paper:el('#paper')};
}

function assertDial(html,s,map){
 const q=outlook(s,map);
 const dial=html.match(/<button [^>]+class="sky-dial"[^]*?<\/button>/)?.[0];
 assert.ok(dial,map.id);
 assert.ok(dial.includes('data-sky="'+q.now+'"'));
 assert.ok(dial.includes('aria-label="Weather'));
 assert.ok(dial.includes(q.description));
 assert.ok(dial.includes(' R'+(s.round+q.inRounds)+'</span>'));
 assert.ok(dial.includes(skyArt(q.next)));
 assert.doesNotMatch(html,/undefined|NaN|Infinity/);
}
function assertPalette(html){
 assert.match(html,/data-do="ember"[^>]+aria-disabled="true"/);
 assert.match(html,/Rain puts out fire/);
}

test('All campaign fields and the Choir keep their tide or weakness and announce the next distinct weather front',t=>{
 const {dataset}=view(t);
 const maps=[{id:'glassfen'},{id:'choir'},...campaignIds.map(campaignBoard),...districts.map(id=>capitalMap(id)),
  ...ids.map(board),...finalIds.map(finalBoard),...villageIds.map(board)];
 assert.equal(maps.length,38);
 const all=new Set();
 for(const map of maps)for(let round=1;round<=8;round++){
  const s={weatherVersion:1,round,units:[],timeline:[]};
  const late=map.id==='quarry',level=late?'Weak to water':'Low water';
  const html=header({s,board:map,picture:()=>'',title:map.id,act:'I',level,threats:late?true:undefined});
  assert.ok(html.includes(level));
  assertDial(html,s,map);
  const q=outlook(s,map);
  all.add(q.now);
  const report=skyReport(s,map);
  assert.ok(report.includes(q.description)&&report.includes(q.nextDescription));
  assert.ok(report.includes(q.inRounds===1?'in 1 round (':'in '+q.inRounds+' rounds ('));
 }
 assert.equal(all.size,5);
 assert.equal(new Set([...all].map(skyArt)).size,5);
 const map=maps[0],s={round:1,sky:'rain',weatherVersion:0};
 assert.equal(skyDial(s,map),'');
 assert.equal(skyReport(s,map),'');
 for(const edition of ['v1','v2']){
  Object.assign(dataset,{edition,campaign:'false'});
  const old={round:1,sky:'rain'};
  assert.equal(skyDial(old,map),'');
  assert.equal(condition(old,map,{hp:1,at:'C2'},()=>true),'');
  assert.equal(artCopy(old,map,{id:'frost',enabled:true,description:'Ice'}),'Ice');
 }
});

test('Standalone Glassfen keeps the actual forecast dialog, disabled fire and Storm preview',async t=>{
 const {el,top,dock,paper}=view(t,true);
 const {createHud}=await import('./dist/v3/glassfen/hud.mjs');
 const {rules,board:map}=await import('./dist/v2/edition.mjs');
 const state=rules.start(freshCompany());
 state.sky='rain';
 const sent=[],vm={state,mode:'arts'},hud=createHud((...args)=>sent.push(args));
 const before=structuredClone(state);
 hud.render(vm);assertDial(top.innerHTML,state,map);
 assert.match(top.innerHTML,/g3-tide/);assert.match(top.innerHTML,/data-condition="Wet"/);
 assertPalette(dock.innerHTML);
 hud.overlay('forecast',vm);
 assert.match(paper.innerHTML,/Weather and spells/);assert.match(paper.innerHTML,/Next tide/);
 assert.ok(paper.innerHTML.indexOf('Next tide')<paper.innerHTML.indexOf('Weather and spells'));
 paper.close();
 el('#play').events.click({target:{closest:()=>({dataset:{do:'forecast',sky:'rain'}})}});
 assert.deepEqual(sent,[['forecast','weather']]);
 hud.overlay('forecast',vm,'weather');
 assert.ok(paper.innerHTML.indexOf('Weather and spells')<paper.innerHTML.indexOf('Next tide'));
 paper.close();
 assert.ok(rules.targets(state,'storm').includes('D3'));
 hud.render({...vm,mode:'storm',target:'D3',pending:true});
 assert.match(dock.innerHTML,/Wet/);assert.match(dock.innerHTML,/\+2 damage/);
 assert.doesNotMatch(dock.innerHTML,/10% Storm spirit/);
 hud.render({...vm,state:{...state,sky:'storm'},mode:'storm',target:'D3',pending:true});
 assert.match(dock.innerHTML,/class="sky-chance">10% Storm spirit/);
 assert.deepEqual(state,before);
});

test('Varda retains forecasts, tile conditions and disabled fire through inspection',t=>{
 const {top,dock,paper}=view(t);
 const profile=restoreCompany(freshCompany(),districts);
 for(const id of districts){
  const map=capitalMap(id),game=capitalRules(map,'2'),state=game.start(profile);
  state.sky='rain';
  const foe=state.units.find(u=>u.hp&&u.side==='enemy');foe.frozen=true;
  const ctx={id,edition:'2',profile,chapters,chapter:chapters.find(c=>c.id===id),wins:[],
   link:(screen,selected)=>'/v3/varda/?screen='+screen+'&battle='+selected};
  const hud=capitalHud(()=>assert.fail('Inspection consumed a turn'),ctx,map,game);
  const vm={state,profile,mode:'arts'},before=structuredClone(state);
  hud.render(vm);assertDial(top.innerHTML,state,map);assertPalette(dock.innerHTML);
  assert.match(top.innerHTML,/data-condition="Frozen"/);
  hud.overlay('forecast',vm);assert.match(paper.innerHTML,/Weather and spells/);
  assert.match(paper.innerHTML,/Next tide/);
  assert.ok(paper.innerHTML.indexOf('Next tide')<paper.innerHTML.indexOf('Weather and spells'));
  hud.overlay('forecast',vm,'weather');
  assert.ok(paper.innerHTML.indexOf('Weather and spells')<paper.innerHTML.indexOf('Next tide'));
  hud.overlay('details',vm,foe.id);assert.match(paper.innerHTML,/Frozen/);
  if(id==='feast'){
   const target=game.targets(state,'frost').find(at=>resonance(state,map,'frost',at,game.wet)==='ice');
   assert.ok(target);
   hud.render({...vm,mode:'frost',target,pending:true});
   assert.match(dock.innerHTML,/class="sky-chance">10% Ice spirit/);
  }
  assert.deepEqual(state,before);
 }
});

test('Both late acts and their requests have a separate, reversible weather panel above existing orders',t=>{
 const {el,top,dock}=view(t);
 for(const id of [...ids,...finalIds,...villageIds]){
  const map=finalIds.includes(id)?finalBoard(id):board(id),rules=lateRules(map);
  const s=rules.start({cleared:[...ids,...finalIds]});s.sky='rain';
  const before=structuredClone(s),messages=[],orders=[];
  const hud=makeHud(el('#hud'),{edition:2,board:map,rules,toggle:k=>messages.push(k),order:k=>orders.push(k)});
  hud(s,{mode:'move',threats:true});
  assertDial(top.innerHTML,s,map);assert.match(top.innerHTML,/Weak to /);
  assert.match(top.innerHTML,/data-do="weather" aria-expanded="false"/);
  hud.command('weather');
  assert.match(top.innerHTML,/data-do="weather" aria-expanded="true"/);
  assert.match(dock.innerHTML,/Weather and spells/);assert.ok(hud.hasPanel());
  hud.command('cancel');assert.ok(!hud.hasPanel());
  hud.command('forecast');assert.deepEqual(messages,['threats']);
  hud.command('arts');assertPalette(dock.innerHTML);
  hud.command('ember');assert.match(dock.innerHTML,/Rain puts out fire/);
  const sheet=details(s,'mara',map,rules);
  assert.match(sheet,/Wet/);assert.match(sheet,/Rain puts out fire/);
  assert.deepEqual(orders,[]);assert.deepEqual(s,before);
  hud.destroy();
 }
});

test('Aimed spells use the actual late-act bonuses, and a forecast never spends the order',t=>{
 const {el,dock,top}=view(t),map=board('quarry'),rules=lateRules(map);
 const s=rules.start(),hero=s.units.find(u=>u.id==='sela');
 s.sky='storm';s.active=hero.id;
 s.timeline=[hero.id,...s.timeline.filter(id=>id!==hero.id)];
 const target=rules.targets(s,'storm').find(at=>s.units.some(u=>u.side==='enemy'&&u.hp&&u.at===at));
 assert.ok(target);
 const before=structuredClone(s),orders=[];
 const hud=makeHud(el('#hud'),{edition:2,board:map,rules,order:(...args)=>orders.push(args)});
 hud(s,{mode:'storm',target});
 assert.match(dock.innerHTML,/\+4 lightning/);
 assert.match(dock.innerHTML,/class="sky-chance">10% Storm spirit/);
 hud.command('weather');
 assert.match(top.innerHTML,/data-sky="storm"/);
 assert.doesNotMatch(dock.innerHTML,/data-do="confirm"/);
 assert.equal(hud.command('confirm'),false);
 hud.command('cancel');assert.match(dock.innerHTML,/\+4 lightning/);
 hud(s,{mode:'frost',target});assert.match(dock.innerHTML,/Frozen/);
 assert.match(dock.innerHTML,/class="sky-chance">10% Ice spirit/);
 assert.deepEqual(orders,[]);assert.deepEqual(s,before);
 const foe=s.units.find(u=>u.at===target);foe.frozen=true;
 assert.match(details(s,foe.id,map,rules),/Frozen · Misses next turn/);
 hud.destroy();
});

test('Active spirits disclose their current aim and remaining turns without taking a command slot',t=>{
 const {el,top,dock}=view(t);
 const map=board('quarry'),rules=lateRules(map),s=rules.start(),root=el('#hud');
 const foe=s.units.find(u=>u.hp&&u.side==='enemy'),ally=s.units.find(u=>u.hp&&u.side==='hero');
 s.spirits=[{id:'spirit-fire',element:'fire',at:ally.at,life:1},{id:'spirit-ice',element:'ice',at:foe.at,life:3}];
 const before=structuredClone(s),targets=rules.spiritForecast(s);
 assert.equal(targets.length,2);
 for(const strike of spiritForecast(s,map))assert.ok(skyReport(s,map).includes(strike.power+' power'));
 const hud=makeHud(root,{edition:2,board:map,rules,order:()=>assert.fail('Reading weather issued an order')});
 hud(s,{mode:'move'});
 assert.match(top.innerHTML,/2 active spirits/);
 assert.doesNotMatch(top.innerHTML,/data-key="spirit-/);
 hud.command('weather');
 assert.match(dock.innerHTML,/Nearest now/);
 assert.match(dock.innerHTML,/10% chance/);
 assert.match(dock.innerHTML,/Ember fox.*burning ground.*Crowned owl.*Wet fighter.*Violet ram.*lightning during a storm.*one strike left/);
 for(const {element,from,target,to,damage,life} of targets){
  const u=s.units.find(u=>u.id===target);
  assert.ok(dock.innerHTML.includes('data-element="'+element+'"'));
  assert.ok(dock.innerHTML.includes('spirit · '+from));
  assert.ok(dock.innerHTML.includes(u.name+' · '+to));
  assert.ok(dock.innerHTML.includes((damage?'−'+damage+' HP':'Protected')+' · '+life+(life===1?' round':' rounds')+' left'));
 }
 for(const key of ['Enter',' ','ArrowDown','Home','End','PageUp']){
  let stopped=false;
  root.events.keydown({key,target:{closest:x=>x==='#sky-report'},stopPropagation(){stopped=true}});
  assert.ok(stopped,key);
 }
 hud.command('cancel');assert.deepEqual(s,before);
 hud.destroy();
});

test('Both skins include the portrait and landscape layouts in their packaged CSS',()=>{
 for(const file of ['campaign.css','glassfen/hud.css']){
  const css=readFileSync(new URL('./dist/v3/'+file,import.meta.url),'utf8');
  assert.match(css,/^@import url\(['"][^'"]*command\/weather\.css['"]\);/);
 }
 const sheet=readFileSync(new URL('./dist/v3/command/weather.css',import.meta.url),'utf8');
 for(const area of ['place turns sky watch','mission line sky settings','turns turns sky','mission sky settings']){
  assert.ok(sheet.includes(area));
 }
 assert.doesNotMatch(sheet,/url\(/);
});
