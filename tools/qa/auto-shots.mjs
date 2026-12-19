import {autoOrder} from '../../dist/v2/autoplay.mjs';
import {initiative} from '../../dist/v2/acts/initiative.mjs';
import {campaignBoard,campaignIds} from '../../dist/v2/acts/boards.mjs';
import {roadRules} from '../../dist/v2/acts/roads.mjs';
import {bossRules} from '../../dist/v2/acts/bosses.mjs';
import {freshCompany} from '../../dist/v2/acts/profile.mjs';
import {board as fen,rules as glass} from '../../dist/v3/glassfen/field.mjs';
import {board as varda,ids as cityIds} from '../../dist/varda/maps.mjs';
import {rules as city} from '../../dist/varda/combat.mjs';
import {autoOrder as cityOrder} from '../../dist/varda/auto.mjs';
import {survey} from '../../dist/lantern/survey.mjs';
import {rules as late} from '../../dist/lantern/combat.mjs';
import {ids,villageIds} from '../../dist/lantern/maps.mjs';
import {finalIds} from '../../dist/lantern/finale-maps.mjs';
import {nextOrder} from '../../dist/lantern/auto.mjs';
import assert from 'node:assert/strict';
import {battleFocus} from '../../dist/v2/action-camera.mjs';
import {screenPoint} from '../../dist/v2/framing.mjs';
import {actionSubjects} from '../../dist/shrine/action-focus.mjs';
function *roads(){
 yield ['glassfen',fen,glass,autoOrder];
 for(const id of campaignIds){
  const b=campaignBoard(id);yield [id,b,initiative(b.boss?bossRules(b):roadRules(b)),autoOrder];
 }
 for(const id of cityIds){
  const b=varda(id);yield [id,b,city(b),cityOrder];
 }
 for(const id of [...ids,...villageIds,...finalIds]){
  const b=survey(id);yield [id,b,late(b),nextOrder];
 }
}
const base={look:[-.4,1.3,1.2],pitch:.45,yaw:-.367,span:21};
let clips=0,close=0,boards=0,failures=0;
for(const [id,b,r,decide] of roads()){
 let s=r.start(decide===autoOrder?freshCompany():undefined);
 const screens=[[1055,979],[1440,900],[3840,2160]].map(([width,height])=>({width,height,focus:battleFocus()}));
 let count=0,moments=0;
 for(;!s.result&&count<100;count++){
  const q=decide(s,r,b);
  assert(q,id);
  const out=r.apply(s,q.id||q.order,q.tile||q.to);
  assert.ok(out.ok,id+' '+out.reason);
  for(const event of out.events){
   const options={event,point:at=>b.cell(at)?b.point(at):null,surfaces:b.cells,units:s.units,time:clips++,auto:true};
   for(const {width,height,focus} of screens){
    const atRest=focus.follow(base,{...options,event:null,width,height});
    const shot=focus.follow(base,{...options,width,height,progress:.52});
    assert.ok(shot.span>0&&[...shot.look,shot.span,shot.yaw,shot.pitch].every(Number.isFinite),id);
    // Ambient events with no victims have no new subject. Their origin
    // may be a placeholder square on the other side of the battlefield.
    if(['weather','tide','interrupt','recovery'].includes(event.kind)&&!event.damage?.length&&!event.hits?.length){
     assert.equal(shot,atRest,id+' '+event.kind);
     continue;
    }
    if(shot===base){
     assert.ok(['win','loss','ruin'].includes(event.kind)||!actionSubjects(event,options).length,id+' '+event.kind);
     continue;
    }
    if(width===1440){close++;moments++}
    for(const {feet,height:tall} of actionSubjects(event,options)){
     for(const dy of [0,tall]){
      const [x,y,z]=feet,[u,v]=screenPoint([x,y+dy,z],shot,width,height);
      if(u<0||u>width||v<0||v>height){
       console.error(id,event.kind,event.actor,width,Math.round(u),Math.round(v));failures++;
      }
     }
    }
   }
  }
  s=out.state;
 }
 assert.equal(s.result,'win',id);
 assert.ok(moments>0,id);
 for(const {focus} of screens)assert.equal(focus.follow(base,{auto:false,finished:true}),base);
 boards++;
}
assert.equal(boards,37);
assert.equal(failures,0);
console.log(boards+' Auto victories, '+clips+' clips, '+close+' shots on three desktop sizes');
