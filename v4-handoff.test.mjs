import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCompany} from './dist/v2/acts/profile.mjs';

// Exercise the real initiative queue, including the Sentry's response and
// round-end venom. No altered HP, mocked combat or saved orders.
const dataset={encounter:'glassfen',edition:'v3',illumination:'v4'};
globalThis.document={documentElement:{dataset}};
const {rules}=await import('./dist/v2/edition.mjs');
const {afterOrder}=await import('./dist/v2/tactics.mjs');
const {createHud}=await import('./dist/v2/hud.mjs');

function play(s,id,tile){
 const result=rules.apply(s,id,tile);
 assert.ok(result.ok,result.reason);
 return result.state;
}
function ivo(round){
 let s=rules.start(freshCompany());
 for(let i=0;i<(round-1)*3+1;i++)s=play(s,'end');
 assert.equal(s.active,'ivo');
 return s;
}
function aim(state,mode,target){
 const node=()=>({ownerDocument:document,dataset:{},addEventListener(){},append(){},setAttribute(){},
  insertAdjacentHTML(){},classList:{toggle(){}}});
 const dock=node(),voice=node();
 document.createElement=node;
 document.querySelector=q=>q==='#dock'?dock:q==='#voice'?voice:node();
 const hud=createHud(()=>assert.fail('A preview must not issue an order'));
 const before=structuredClone(state);
 hud.render({state,mode,target,pending:true});
 assert.deepEqual(state,before);
 return {html:dock.innerHTML.split('<div class="stack')[0],spoken:voice.textContent};
}

test('Spending the last AP to move warns about a companion who falls before the next order',()=>{
 const s=play(ivo(6),'ember','B3');
 const {html,spoken}=aim(s,'move','C7');
 const after=play(s,'move','C7');
 assert.deepEqual(after.units.slice(0,3).map(u=>u.hp),[11,25,0]);
 assert.match(html,/class="aim lethal"/);
 assert.match(html,/Sela falls/);
 assert.match(html,/Mara −7 HP/);
 assert.match(html,/v4-impact.*Sela.*4 → 0 HP/);
 assert.doesNotMatch(html,/Safe if you end here/);
 assert.match(spoken,/Sela falls/);
});

test('An aimed attack shows the same handoff risks, unless the attack interrupts the Sentry',()=>{
 const s=play(ivo(6),'move','C7');
 const {html,spoken}=aim(s,'strike','F5');
 assert.match(html,/class="aim lethal".*v4-matchup.*v4-effects.*Sela falls/s);
 assert.match(html,/Mara −7 HP/);
 assert.match(spoken,/Sela falls/);
 const pin=aim(s,'pin','D3');
 assert.match(pin.html,/Interrupted/);
 assert.doesNotMatch(pin.html,/aim (lethal|risky)|Sela falls/);
 assert.equal(play(s,'pin','D3').units[2].hp,4);
});

test('A nonlethal response warns without forcing Cancel, and earlier moves retain conditional forecasts',()=>{
 const before=ivo(2);
 const first=afterOrder(before,'move','C7');
 assert.match(first.copy,/by round end if all pass/);
 assert.doesNotMatch(first.copy,/Mara|Sela/);
 const s=play(before,'move','C7');
 const {html}=aim(s,'strike','F5');
 assert.match(html,/class="aim risky".*Mara −5 HP.*Sela −6 HP/s);
 delete dataset.illumination;
 try{assert.doesNotMatch(aim(s,'strike','F5').html,/aim risky|v4-matchup|Mara −5 HP/)}
 finally{dataset.illumination='v4'}
});

test('A final move stops the forecast when another hero can intervene',()=>{
 const s=play(rules.start(freshCompany()),'storm','D3');
 const after=play(s,'move','F6');
 assert.equal(after.active,'ivo');
 assert.equal(after.units[0].hp,27);
 assert.equal(rules.preview(after,'round').state.units[0].hp,23);
 const {html}=aim(s,'move','F6');
 assert.match(html,/Mara −9 HP.*36 → 27 HP.*Next · Fen Warden → Ivo/s);
 assert.doesNotMatch(html,/if you end here/);
});
