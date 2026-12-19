import {test} from 'node:test';
import assert from 'node:assert/strict';
import {affinityCopy,spiritOdds} from './dist/v3/affinity.mjs';
import {spiritChance,spiritForecast,releaseSpirits,summonSpirit} from './dist/v3/spirits.mjs';
import {battleWeather} from './dist/v3/weather.mjs';
import {skyReport,chanceLabel} from './dist/v3/command/weather.mjs';
import {board} from './dist/lantern/maps.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import * as fen from './dist/v2/glassfen/rules.mjs';
import {perkText,gearText,skillText} from './dist/v2/acts/kit.mjs';
const actor={id:'mara',at:'G10',hp:30,side:'hero',loadout:{job:'storm',weapon:'quill',trait:'grounded'}};
const flags={weatherVersion:1,spiritVersion:1};
const b=board('stormlift');
function asV3(t){
 const old=globalThis.document;
 globalThis.document={documentElement:{dataset:{edition:'v3',campaign:'true'}}};
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document});
}

test('Affinity requires a matching element, a legitimate cast and the new deployment flag',()=>{
 const full=spiritOdds(flags,'storm',actor,'tempest');
 assert.equal(full.chance,40);
 assert.equal(full.friendly,85);
 assert.deepEqual(full.source.map(x=>x.key),['job','weapon','trait','action']);
 for(const [s,u,element,order] of [[{},actor,'storm','tempest'],[flags,{...actor,side:'enemy'},'storm','tempest'],[flags,actor,'ice','frost']])
  assert.deepEqual(spiritOdds(s,element,u,order),{chance:10,friendly:0,source:[]});
 assert.equal(spiritOdds(flags,'storm',{...actor,heroic:{weapon:'stormlift'}},'tempest').friendly,90);
 assert.equal(spiritOdds(flags,'fire',{...actor,loadout:{job:'censer',weapon:'sabre'}},'pyre').chance,36);
 assert.equal(spiritOdds(flags,'ice',{...actor,loadout:{job:'scribe',weapon:'hook'}},'whiteout').friendly,70);
 assert.equal(spiritOdds(flags,'storm',{...actor,loadout:{}},'tempest').friendly,20);
});

test('Fresh V3, old V3 and shared V2 save formations retain the intended dice across replays',t=>{
 asV3(t);
 assert.deepEqual(battleWeather({}),flags);
 assert.deepEqual(battleWeather({},flags),flags);
 assert.deepEqual(battleWeather({},{weatherVersion:1}),{weatherVersion:1});
 assert.deepEqual(battleWeather({},{}),{weatherVersion:0});
 for(const copy of [perkText('storm'),gearText('quill'),skillText('tempest')])assert.match(copy,/Storm spirits .*% friendly/);
 document.documentElement.dataset={edition:'v2'};
 assert.deepEqual(battleWeather({}),{});
 assert.deepEqual(battleWeather({},flags),flags);
 assert.equal(affinityCopy('job','storm'),'');
});

test('Independent affinity and allegiance rolls are repeatable and preserve every legacy success',()=>{
 let called=0,bonded=0,base=0;
 const roll=(round,edition)=>{
  const s={...edition,round,sky:'storm',units:[actor]};
  const birth=summonSpirit(s,b,'tempest','G10',null,[],actor);
  if(birth)assert.equal(summonSpirit(s,b,'tempest','G10',null,[],actor),undefined);
  return birth?.spirit;
 };
 for(let i=1;i<=20000;i++){
  const legacy=roll(i,{weatherVersion:1}),spirit=roll(i,flags);
  if(legacy){base++;assert.ok(!legacy.friendly&&spirit)}
  if(spirit)called++;
  if(spirit?.friendly)bonded++;
  if(i<500)assert.deepEqual(spirit,roll(i,flags));
 }
 assert.ok(base>1800&&base<2200);
 assert.ok(called>7600&&called<8400,called);
 assert.ok(Math.abs(bonded/called-.85)<.024,bonded/called);
});

test('Both engines show the chosen job and weapon odds in spell forecasts, independently of the result',t=>{
 asV3(t);
 const profile={job:'storm',weapon:'quill',trait:'grounded',learned:['grounded'],party:['archer','mage']};
 const game=rules(b),s=game.start({...flags,training:profile,turnOrder:'party'});
 const label=spiritChance('storm',s,s.units[0],'tempest');
 assert.equal(label,'40% Storm spirit · 85% friendly if summoned');
 assert.ok(game.preview(s,'tempest','G10').text.includes(label));
 assert.ok(chanceLabel(label).startsWith('<em class="sky-chance">40%'));
 assert.match(skyReport(s,b,game),/automatically strikes the nearest exposed enemy/);
 const early=initiative(fen),earlyState=early.start({...flags,...profile});
 earlyState.sky='storm';
 assert.ok(early.preview(earlyState,'storm','D3').summary.includes('33% Storm spirit · 65% friendly if summoned'));
});

test('An allied spirit acts at round end without spending AP. It cannot hit the party or a protected core',()=>{
 const game=rules(b),s=game.start({...flags,training:{job:'storm'},turnOrder:'party'});
 s.intents=[];
 const ally=s.units.find(u=>u.id==='mara');
 const fox={id:'spirit-fire',element:'fire',at:ally.at,friendly:true,life:3};
 s.spirits=[fox];
 const [prediction]=game.spiritForecast(s);
 const target=s.units.find(u=>u.id===prediction.target);
 assert.equal(target.side,'enemy');
 const without=game.danger({...s,spirits:[]});
 assert.deepEqual(game.danger(s),without);
 const {state,events}=game.apply(s,'end');
 const strike=events.find(e=>e.kind==='spiritStrike');
 assert.equal(strike.target,target.id);
 assert.equal(strike.hits[0].damage,prediction.damage);
 assert.equal(state.spirits[0].life,2);
 assert.equal(s.spirits[0].life,3);
 const sealed={...s,heroic:true,phase:0,units:[ally,{...target,id:'boss'}],spirits:[fox,{id:'spirit-ice',element:'ice',life:1,at:ally.at}]};
 const chosen=spiritForecast(sealed,{...b,heroic:true});
 assert.deepEqual(chosen.map(x=>x.target),['mara']);
 const hits=[];
 releaseSpirits(sealed,b,[],u=>{hits.push(u.id);return {damage:1}});
 assert.deepEqual(hits,['mara']);
 assert.equal(sealed.spirits.length,1);
 assert.equal(sealed.spirits[0].life,2);
});
