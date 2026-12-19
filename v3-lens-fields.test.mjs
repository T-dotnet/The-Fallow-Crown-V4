import test from 'node:test';
import assert from 'node:assert/strict';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {board as fen,rules as glass} from './dist/v3/glassfen/field.mjs';
import {board as varda,ids as cityIds} from './dist/varda/maps.mjs';
import {rules as city} from './dist/varda/combat.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules as late} from './dist/lantern/combat.mjs';
import {ids,villageIds} from './dist/lantern/maps.mjs';
import {finalIds} from './dist/lantern/finale-maps.mjs';
import {groundPoint,lensView,focusTrack} from './dist/v3/lens/camera.mjs';
import {battleFocus} from './dist/v2/action-camera.mjs';
import {screenPoint} from './dist/v2/framing.mjs';
import * as choir from './dist/v2/board.mjs';
import * as shrine from './dist/v2/rules.mjs';
function *roads(){
 yield ['choir',choir,shrine];
 yield ['glassfen',fen,glass,freshCompany()];
 for(const id of campaignIds){
  const b=campaignBoard(id);yield [id,b,initiative(b.boss?bossRules(b):roadRules(b)),freshCompany()];
 }
 for(const id of cityIds){
  const b=varda(id);yield [id,b,city(b)];
 }
 for(const id of [...ids,...villageIds,...finalIds]){
  const b=survey(id);yield [id,b,late(b)];
 }
}

// Exercise both sides of the optical shelf with real unit, seat, terrace
// and elevation data. A deliberately long synthetic strike makes a poor
// tracking shot easy to reproduce without relying on a particular AI.
const base={look:[-.4,1.3,1.2],pitch:.45,yaw:-.367,span:27};
function distance(feet,view){
 const [x,z]=groundPoint(feet,view),{plane:[r,f,mid,half]}=view.focusBand;
 return Math.abs(x*r+z*f-mid)-half;
}
function protectedAt(p,view){
 if(distance(p,view)<=0)return true;
 const [x,z]=groundPoint(p,view),g=view.focusBand.guards;
 return g.some((v,i)=>i%3===0&&Math.hypot(v-x,g[i+1]-z)<g[i+2]);
}

test('Lens keeps every standing figure readable on each campaign board, the Choir and portable Glassfen',()=>{
 for(const [id,board,rules,party] of roads()){
  const state=rules.start(party),before=structuredClone(state);
  for(const [width,height] of [[1440,840],[390,844],[844,390]]){
   const o={board,state,width,height,base};
   assert.equal(lensView(base,o).focusBand,null);
   const mini=lensView(base,{...o,mode:'diorama'});
   for(const u of state.units)if(u.hp&&!u.safe&&!u.yielded){
    assert.ok(protectedAt(board.point(u.at),mini),id+' · '+u.id);
   }
  }
  assert.deepEqual(state,before,id);
 }
});

test('Forced movement, arrows and multi-hit orders keep all participants within the depth plane',()=>{
 for(const [id,board,rules,party] of roads()){
  const state=rules.start(party),units=state.units;
  const hero=units.find(u=>u.id===state.active);
  const from=hero.at,source=board.point(from);
  const extent=u=>Math.hypot(...board.point(u.at).map((x,i)=>x-source[i]));
  const [foe,other]=units.filter(u=>u.side==='enemy'&&u.hp).sort((a,b)=>extent(b)-extent(a));
  const to=foe.at,landing=board.cell(to).edges[0]||to;
  const hits=[{id:foe.id,at:to,to:landing}];
  if(other)hits.push({id:other.id,at:other.at});
  const event={actor:hero.id,kind:'volley',from,to,hits},clip={event,progress:.58};
  const subject=[from,to,landing,other?.at].filter(Boolean).map(board.point);
  for(const [width,height] of [[1440,840],[390,844],[844,390]]){
   const phone=height>width||height<500;
   const args={width,height,base,board,state,auto:true,cinema:true,mode:'diorama'};
   const shot=battleFocus().follow(base,{event,point:board.point,phone,units,progress:.58,time:2,
    width,height,surfaces:board.cells,auto:true});
   const track=focusTrack(),v=track(shot,{...args,clip});
   assert.deepEqual(v.look,shot.look,id);
   assert.equal(v.span,shot.span,id);
   for(const point of subject)assert.ok(distance(point,v)<-.71,id);
   const pause=track(shot,{...args,clip:null});
   assert.deepEqual(pause,v,id);
   if(phone)continue;
   const target=board.point(to);
   const tight={...base,look:[target[0],target[1]+1,target[2]],span:6.84,pitch:.31};
   const manual={...args,mode:'action',auto:false,manual:true,clip};
   const fitted=lensView(tight,manual);
   for(const p of subject)for(const y of [0,1.38]){
    const [x0,y0]=screenPoint([p[0],p[1]+y,p[2]],fitted,width,height);
    assert.ok(x0>24&&x0<width-24&&y0>88&&y0<height-34,id);
   }
   for(const progress of [0,1]){
    const end=lensView(base,{...manual,clip:{event,progress}});
    assert.deepEqual(end,{...base,focusBand:null},id);
   }
  }
 }
});
