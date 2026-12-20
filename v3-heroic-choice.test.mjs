import test from 'node:test';
import assert from 'node:assert/strict';
import {choice,trigger,links,seal,charter,showChoice} from './dist/v3/heroic/choice.mjs';
import {lord} from './dist/v3/heroic/legend.mjs';
import {rewards,rewardNote} from './dist/v3/heroic/rewards.mjs';
import {route,markup} from './dist/lantern/atlas.mjs';
import {makeOverlay} from './dist/lantern/overlay.mjs';
import {byId,chapters,contracts} from './dist/lantern/story.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';

const ids=['quarry','rimeway','stormlift','daybreak'];
function host(t,third=true){
 const before=Object.getOwnPropertyDescriptor(globalThis,'document');
 const doc={documentElement:{dataset:third?{campaign:'true',edition:'v3'}:{}}};
 Object.defineProperty(globalThis,'document',{configurable:true,value:doc});
 t.after(()=>before?Object.defineProperty(globalThis,'document',before):delete globalThis.document);
 return doc;
}

function prizes(html,id){
 const set=rewards(id);
 assert.deepEqual(Object.keys(set),['weapon','armour','gem','summon']);
 for(const [key,value] of Object.entries(set)){
  assert.ok(html.includes(value),value);
  assert.ok(html.includes(rewardNote(id,key)),key);
 }
 assert.equal((html.match(/class="hc-gift"/g)||[]).length,4);
 assert.equal((html.match(/class="hq-plate"/g)||[]).length,3);
}

for(const id of ids)test('Heroic · '+id+' requires its own Standard win and keeps a separate journal',t=>{
 host(t);
 const title=byId(id).title;
 const broken=choice(id,{cleared:ids.filter(x=>x!==id),heroic:{cleared:[id],pending:[id]}});
 assert.equal(broken.ready,false);
 assert.equal(broken.won,false);
 assert.deepEqual(links(broken,'map'),{});
 const locked=charter(broken,title,'chapters');
 assert.match(locked,/disabled>Heroic locked/);
 assert.ok(locked.includes('Win '+title+' on Standard'));
 assert.doesNotMatch(locked,/href=/);
 assert.ok(locked.includes(lord(id).objective));
 assert.ok(locked.includes(lord(id).challenge));
 prizes(locked,id);

 const legacy={cleared:[id],pending:[id]};
 const before=structuredClone(legacy);
 const unlocked=choice(id,legacy);
 assert.match(trigger(unlocked),/Heroic<small>Unlocked/);
 assert.match(seal(unlocked),/data-hc="available"/);
 const url=screen=>'/v3/lantern/?v=3&screen='+screen+'&battle='+id+'&heroic=1';
 assert.equal(links(unlocked,'chapters').launch,url('scene')+'&back=chapters');
 assert.equal(links(unlocked,'map').opening,url('scene')+'&replay=1&back=map');
 assert.equal(links(unlocked,'map').ending,'');
 assert.match(charter(unlocked,title,'map'),/class="hc-accept" href=/);
 const resumed=choice(id,legacy,{pending:[id]});
 assert.match(trigger(resumed),/>Resume</);
 assert.equal(links(resumed,'map').launch,url('battle')+'&back=map');
 const unlockedEnd=choice(id,legacy,{cleared:[id],ending:id});
 assert.equal(links(unlockedEnd,'map').launch,url('ending')+'&back=map');
 const won=choice(id,legacy,{cleared:[id]});
 assert.match(seal(won),/data-hc="won"/);
 assert.match(seal(choice(id,legacy,{cleared:[id],pending:[id]})),/data-hc="won"/);
 assert.equal(links(won,'chapters').ending,url('ending')+'&replay=1&back=chapters');
 assert.equal(links(won,'chapters').relics,'/v3/lantern/?v=3&screen=relics&battle='+id+'&panel=heroic&reward='+id+'&back=chapters');
 assert.deepEqual(before,legacy);
});

test('Heroic · adjacent map pins can show earned, held and locked seals at the same time',t=>{
 host(t);
 const road=route({act:4,edition:2,chapter:'rimeway',profile:{cleared:['quarry','rimeway']},
  heroic:{cleared:['quarry'],pending:['rimeway']}});
 const html=markup(road);
 assert.match(html,/Sunstone Quarry, complete, Heroic won/);
 assert.match(html,/The Rimeway, complete, Heroic in progress/);
 assert.match(html,/Stormlift, available, Heroic locked/);
 assert.match(html,/aria-label="Replay battle · Standard"/);
 assert.match(html,/<small>Standard<\/small>Replay/);
 assert.match(html,/class="hc-trigger" data-hc="held"/);
 assert.equal((html.match(/class="hc-seal"/g)||[]).length,3);
 assert.doesNotMatch(markup(road,byId('firebird')),/class="hc-trigger"/);
 assert.doesNotMatch(markup(route({act:5,edition:2})),/Heroic|hc-/);
 assert.doesNotMatch(markup(route({act:4,edition:1})),/Heroic|hc-/);
 for(const c of [...chapters,...contracts].filter(c=>!ids.includes(c.id)))assert.equal(choice(c.id,{}),null);
});

test('Only the Crown Dam has a Heroic seal in Act V, with separate Standard and alternate films',t=>{
 host(t);
 const dam=(cleared=[],heroic={},ending='')=>markup(route({act:5,chapter:'daybreak',edition:2,
  profile:{cleared:['rampart','seedvault',...cleared]},heroic,ending}));
 const locked=dam();
 assert.equal((locked.match(/class="hc-seal"/g)||[]).length,1);
 assert.match(locked,/The Crown Dam, available, Heroic locked, alternate ending/);
 assert.match(locked,/aria-label="Heroic locked · The Gilded Hunger · Alternate ending"/);
 assert.doesNotMatch(locked,/data-page-link="epilogue"/);
 const due=dam(['daybreak'],{},'daybreak');
 assert.match(due,/aria-label="Play ending · Standard"/);
 assert.doesNotMatch(due,/data-page-link="epilogue"/);
 const complete=dam(['daybreak'],{cleared:['daybreak']});
 assert.match(complete,/data-page-link="epilogue" aria-label="Watch epilogue"/);
 assert.match(complete,/aria-label="Standard ending"/);
 assert.match(complete,/aria-label="Replay battle · Standard"/);
 assert.match(complete,/Heroic won, alternate ending/);
 const choiceFor=won=>charter(choice('daybreak',{cleared:['daybreak'],heroic:{cleared:won?['daybreak']:[]}}),'The Crown Dam','map');
 const intro=choiceFor(false);
 assert.match(intro,/Watch Heroic opening/);
 assert.match(intro,/Standard story and epilogue stay intact/);
 assert.match(intro,/wheel drenches one claw/);
 assert.doesNotMatch(intro,/Watch alternate ending|screen=ending|undefined/);
 const films=choiceFor(true);
 assert.match(films,/Watch alternate ending/);
 assert.match(films,/screen=ending&amp;battle=daybreak&amp;heroic=1&amp;replay=1&amp;back=map/);
 assert.doesNotMatch(films,/undefined|NaN/);
});

function result(id,{heroic=false,won=true,edition=2,saved=true}={}){
 const b=survey(id,heroic),game=rules(b);
 const state={...game.start(),result:won?'win':'loss'};
 const profile={cleared:[id],silver:28,heroic:{cleared:heroic&&won?[id]:[]}};
 const made=[];
 const dialog={dataset:{},addEventListener(k,f){this[k]=f},showModal(){this.open=true},querySelector:()=>null,contains:()=>true};
 const draw=makeOverlay({querySelector:()=>dialog},{board:b,rules:game,edition,go:(page,id)=>made.push([page,id])});
 draw(state,{open:state.result,firstWin:true,settlement:{saved}},profile);
 return {html:dialog.innerHTML,made,go:page=>dialog.click({target:{closest:()=>({dataset:{go:page}})}})};
}
test('Heroic · the Standard invitation preserves the original primary ending and passes the correct challenge',t=>{
 host(t);
 for(const id of ids){
  const standard=result(id);
  assert.match(standard.html,/Heroic unlocked/);
  assert.ok(standard.html.includes(lord(id).objective));
  assert.match(standard.html,/data-go="challenge"/);
  assert.match(standard.html,/data-go="ending" class="resolve" data-primary/);
  assert.match(standard.html,/silver/);
  prizes(standard.html,id);
  standard.go('challenge');
  assert.deepEqual(standard.made,[['challenge',id]]);
 }
 for(const config of [{won:false},{saved:false},{edition:1}]){
  assert.doesNotMatch(result('quarry',config).html,/data-go="challenge"/);
 }
 assert.doesNotMatch(result('firebird').html,/data-go="challenge"/);
});

test('Heroic · the four prizes and lord title replace ordinary spoils and Next only on saved victories',t=>{
 host(t);
 for(const id of ids){
  const victory=result(id,{heroic:true});
  assert.match(victory.html,/Heroic victory/);
  assert.ok(victory.html.includes(lord(id).name));
  assert.match(victory.html,/data-go="ending"/);
  assert.doesNotMatch(victory.html,/Next ·|silver|data-go="challenge"|data-restart/);
  prizes(victory.html,id);
  const failure=result(id,{heroic:true,won:false}).html;
  assert.match(failure,/Heroic defeat/);
  assert.match(failure,/data-restart/);
  assert.ok(failure.includes(lord(id).objective));
  assert.doesNotMatch(failure,/hc-prizes|data-go="ending"/);
  const missed=result(id,{heroic:true,saved:false}).html;
  assert.match(missed,/Could not save this result/);
  assert.doesNotMatch(missed,/hc-prizes|data-go="ending"/);
 }
});

test('The Crown Dam offers its alternate ending while keeping the Standard finale first',t=>{
 host(t);
 const ordinary=result('daybreak');
 assert.match(ordinary.html,/Standard ending and epilogue play first/);
 assert.match(ordinary.html,/Challenge the wolf/);
 assert.match(ordinary.html,/data-primary data-ending[^]*?Watch finale/);
 ordinary.go('ending');
 assert.deepEqual(ordinary.made,[['ending','daybreak']]);
 const special=result('daybreak',{heroic:true});
 assert.match(special.html,/Play alternate ending/);
 assert.match(special.html,/Standard ending and epilogue are unchanged/);
 assert.doesNotMatch(special.html,/Watch finale|Next ·|data-go="challenge"/);
 special.go('ending');
 assert.deepEqual(special.made,[['ending','daybreak']]);
 const loss=result('daybreak',{heroic:true,won:false});
 assert.match(loss.html,/dodge Devour/);
 assert.match(loss.html,/misses everyone, the wolf loses HP/);
 assert.doesNotMatch(loss.html,/alternate ending|hc-prizes|silver/);
});

test('V1 and V2 retain the existing map and results even with a shared V3 save',t=>{
 host(t,false);
 for(const edition of [1,2]){
  const road=route({act:4,edition,profile:{cleared:['quarry'],heroic:{cleared:['quarry']}}});
  assert.doesNotMatch(markup(road),/hc-|Heroic/);
  assert.equal(choice('quarry',{cleared:['quarry']}),null);
  const {html}=result('quarry',{edition});
  assert.match(html,/Next · Act IV · The Rimeway/);
  assert.doesNotMatch(html,/Heroic|hc-|challenge/);
  const dam=route({act:5,chapter:'daybreak',edition,profile:{cleared:['daybreak'],heroic:{cleared:['daybreak']}}});
  assert.doesNotMatch(markup(dam),/hc-|Heroic|alternate ending|Watch epilogue/);
  assert.doesNotMatch(result('daybreak',{edition}).html,/Heroic|alternate ending|wolf/i);
 }
});

test('The challenge preview is dismissible and returns keyboard focus without deploying',t=>{
 const doc=host(t);
 let mounted,focused=false;
 doc.body={append(el){mounted=el}};
 doc.createElement=()=>({setAttribute(){},showModal(){this.open=true},close(){this.open=false;this.onclose()},remove(){mounted=null}});
 showChoice({isConnected:true,focus(){focused=true}},choice('quarry',{}),'Quarry','map');
 assert.equal(mounted.id,'hc-choice');
 assert.ok(mounted.open);
 mounted.onclick({target:{closest:()=>true}});
 assert.equal(mounted,null);
 assert.ok(focused);
});
