import {test} from 'node:test';
import assert from 'node:assert/strict';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {makeLens} from './dist/lantern/lens.mjs';
import {screenPoint} from './dist/v2/framing.mjs';
import {makeBird} from './dist/lantern/bird-actor.mjs';
import {filmArt} from './tools/qa/lantern-openings.mjs';
import {lensView} from './dist/v3/lens/camera.mjs';

const screens=[[390,844],[844,390],[1300,770]];
const joints=['boss','left','right'];
// The campaign shares the V2 save slot. The document chooses weather
// and the V3 director, including when a player restores an older company.
const previous=globalThis.document;
test.before(()=>{globalThis.document={documentElement:{dataset:{edition:'v3',campaign:'true'}}}});
test.after(()=>{if(previous===undefined)delete globalThis.document;else globalThis.document=previous});

function play(id){
 const board=survey(id),game=rules(board),frames=[];
 let state=game.start({training:freshCompany()});
 for(let n=0;n<96&&!state.result;n++){
  const q=nextOrder(state,game);
  assert.ok(q);
  const out=game.apply(state,q.order,q.to);
  assert.ok(out.ok);
  for(const event of out.events){
   frames.push({state,event});
   state=event.frame;
  }
  state=out.state;
 }
 return {board,frames};
}

function visible(p,view,w,h,label){
 const [x,y]=screenPoint(p,view,w,h);
 assert.ok(x>w*.01&&x<w*.99&&y>h*.01&&y<h*.985,
  label+' at '+[x/w,y/h].map(n=>n.toFixed(2)).join(',')+' on '+w+'×'+h);
}

test('Both the roost and the moving phoenix stay framed from launch to landing in Auto and manual',()=>{
 const {board,frames}=play('firebird');
 const bird=makeBird(filmArt(),board),world={cast:{bird}},seen=new Set();
 try{
  for(const [width,height] of screens)for(const auto of [true,false]){
   const lens=makeLens(world,board,{auto,cinema:true,edition:'2'});
   lens.resize([width,height],{});
   let clock=0;
   for(const {state,event} of frames){
    const flight=['launch','dive','gust'].includes(event.kind);
    const struck=joints.filter(id=>event.hits?.some(hit=>hit.id===id));
    if(!flight&&!struck.length)continue;
    seen.add(event.kind);
    const parts=flight?joints.filter(id=>state.units.some(u=>u.id===id&&u.hp)):struck;
    let first;
    for(const progress of [0,.16,.29,.46,.566,.75,.9,1]){
     const clip={event,progress};
     const shot=lens.sample(state,clip,clock+progress,(clock+progress)*1000);
     const view=lensView(shot,{base:lens.tactical,board,state,world,clip,width,height,auto,manual:lens.manual});
     bird.update(state,event,progress,2.4+progress*2.7,false,view);
     if(!first)first=shot;
     else assert.deepEqual(shot,first,'Hold through the contact instead of chasing a wing');
     const show=(point,name)=>visible(point,view,width,height,event.kind+' '+progress+' '+name);
     for(const id of parts)show(bird.anchor(id),id);
     for(const hit of event.hits||[]){
      if(board.cell(hit.at))show(board.point(hit.at),hit.at);
      if(hit.to&&hit.to!==hit.at)show(board.point(hit.to),hit.to);
     }
     if(event.kind==='dive')show(board.point(event.to),'landing');
    }
    clock+=2;
   }
  }
  for(const kind of ['frost','pin','gust','launch','dive'])assert.ok(seen.has(kind),kind);
 }finally{bird.dispose()}
});

test('V3 keeps both ends of a broken-ice displacement in the Auto cut',()=>{
 const {board,frames}=play('rimeway');
 const move=frames.find(({event:e})=>e.kind==='thaw'&&e.hits?.some(h=>h.to&&h.at!==h.to));
 assert.ok(move);
 for(const [w,h] of screens){
  const lens=makeLens({},board,{auto:true,cinema:true,edition:'2'});
  lens.resize([w,h],{});
  const {state,event}=move;
  const shot=lens.sample(state,{event,progress:.46},.46,460);
  for(const hit of event.hits){
   visible(board.point(hit.at),shot,w,h,hit.at);
   if(hit.to)visible(board.point(hit.to),shot,w,h,hit.to);
  }
 }
});

test('V3 special shots clear the previous mobile follow cut and respect camera preferences',()=>{
 const {board,frames}=play('firebird');
 const launch=frames.find(f=>f.event.kind==='launch'),travel=frames.find(f=>f.event.kind==='move');
 const ui={auto:true,cinema:true,edition:'2'},lens=makeLens({},board,ui);
 lens.resize([390,844],{});
 function at(frame,clock){return lens.sample(frame.state,{event:frame.event,progress:.46},clock,clock*1000)}
 assert.notDeepEqual(at(travel,1),lens.view());
 assert.notDeepEqual(at(launch,2),lens.view());
 assert.deepEqual(lens.sample(launch.state,null,2.1,2100),lens.view());
 ui.reduce=true;
 assert.deepEqual(at(launch,3),lens.view());
 ui.reduce=false;ui.cinema=false;
 assert.deepEqual(at(launch,4),lens.view());
});
