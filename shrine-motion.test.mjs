import {test} from 'node:test';
import assert from 'node:assert/strict';
import {soldier} from './dist/shrine/figures.mjs';
import {recruit} from './dist/shrine/companions.mjs';
import {impacts} from './dist/shrine/impact.mjs';
import {group} from './dist/shrine/forge.mjs';
import {dressSentry} from './dist/shrine/sentry.mjs';
import {dressWarden} from './dist/shrine/warden.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {issue,start} from './dist/shrine/rules.mjs';
import {cell,stairs} from './dist/shrine/board.mjs';
import {headings,samplePose} from './dist/shrine/director.mjs';
import {Line3,Vector3} from './dist/shrine/vendor/three.module.min.js';

const pos=part=>part.getWorldPosition(new Vector3());
const tip=a=>a.sword.localToWorld(new Vector3(0,a.fen?1.305:.844,0));
function unit(id){
 const art={},a=soldier(id,art);
 if(id==='extra')dressSentry(a,art);
 if(id==='mire')dressWarden(a,art);
 return a;
}
function sample(a,event,t,options={},time=1.5){
 animate(a,time,event,t,options);
 a.root.updateMatrixWorld(true);
}
function pose(a){
 const result=[];
 a.root.traverseVisible(o=>result.push(...o.matrixWorld.elements));
 for(const mesh of [a.cape,...a.tails])result.push(...mesh.geometry.attributes.position.array);
 assert.ok(result.every(Number.isFinite));
 return result.map(n=>Math.round(n*1e6));
}
// Survey vertices in world space so the boots, weapon tips and fabric are
// tested against the actual platform, including child transforms.
function floor(part){
 let low=Infinity;
 part.traverseVisible(mesh=>{
  if(!mesh.geometry)return;
  const attr=mesh.geometry.attributes.position,m=mesh.matrixWorld.elements;
  for(let i=0;i<attr.count;i++){
   low=Math.min(low,m[1]*attr.getX(i)+m[5]*attr.getY(i)+m[9]*attr.getZ(i)+m[13]);
  }
 });
 return low;
}
function close(a,b,tolerance=.001){
 assert.ok(a.distanceTo(b)<tolerance,`${a.toArray()} expected near ${b.toArray()}`);
}

test('Mara rests on the back foot and surveys without moving either boot across a ten second loop',()=>{
 const a=unit('mara');
 sample(a,null,1,{},0);
 const startPose=pose(a),neck=a.neck.quaternion.clone();
 const [front,back]=a.legs.map(l=>pos(l.foot));
 assert.ok(front.z>back.z+.2&&pos(a.rig).x>0);
 assert.ok(pos(a.guard).z>pos(a.sword).z+.2);
 assert.ok(tip(a).x>pos(a.sword).x+.25&&tip(a).y<pos(a.sword).y-.2);
 sample(a,null,1,{},2);
 assert.ok(neck.angleTo(a.neck.quaternion)>.12);
 close(pos(a.legs[0].foot),front);close(pos(a.legs[1].foot),back);
 sample(a,null,1,{},10);
 assert.deepEqual(pose(a),startPose);
});

test('the planted boot holds still as the path advances, and a jump tucks both feet',()=>{
 const a=unit('mara'),move=issue(start(),'move','D6').events[0];
 function step(travel){
  a.root.position.z=travel;
  sample(a,move,travel/2,{travel});
  return a.legs.map(l=>pos(l.foot));
 }
 const first=step(.709),next=step(.84);
 close(first[1],next[1]);assert.ok(next[0].y>first[0].y+.08);
 sample(a,{...move,kind:'jump'},.46);
 assert.ok(a.legs.every(l=>floor(l.foot)>.09));
});

test('the director keeps path positions and headings finite through turns, jumps and a ranged dodge',()=>{
 const state=start();
 const paths=[
  {kind:'move',actor:'mara',path:['B6','B5','B4','B3']},
  {kind:'enemy-move',actor:'mire',path:['I6','H6','G6']},
  {kind:'jump',actor:'mara',path:['G6','I6']},
  {kind:'dodge',actor:'mara',path:['H6','G6'],attacker:'extra',origin:'D3',attack:'arrow'},
  {kind:'lunge',actor:'mara',path:['G6','H6'],landing:'H6',to:'I6',hits:['mire']}
 ];
 for(const route of paths){
  const event={from:route.path[0],to:route.path.at(-1),hits:[],...route};
  const before=event.actor==='mara'?{...state,at:event.from}:state;
  for(const t of [0,.025,.125,.25,.46,.5,.75,.99,1]){
   for(const [id,p] of Object.entries(samplePose(before,event,t,headings()))){
    assert.ok([p.yaw,...p.pos,p.travel??0].every(Number.isFinite),`${event.kind} at ${t} produced an invalid pose for ${id}`);
   }
  }
 }
});

test('sword and spear contact meet the target on both sides of a stair, including a delayed counter',()=>{
 const hero=unit('mara'),warden=unit('mire');
 const state={...start(),at:'H6'};
 const strike=issue(state,'strike','I6').events[0];
 const spear=issue(state,'end').events[0];
 const counter=issue({...state,guard:'counter'},'end').events[0];
 assert.equal(spear.kind,'spear');assert.equal(counter.kind,'counter');
 const rise=Math.max(...stairs.map(([lo,hi])=>cell(hi).y-cell(lo).y));
 for(const [a,event,t] of [[hero,strike,.46],[warden,spear,.46],[hero,counter,.61]]){
  for(const height of [-rise,0,rise]){
   sample(a,event,t,{height,distance:1});
   const target=new Vector3(0,.89+height,1);
   const edge=new Line3(pos(a.arms[1].hand),tip(a));
   close(edge.closestPointToPoint(target,true,new Vector3()),target,.03);
   if(a===warden){
    close(tip(a),target,.03);
    const arm=a.arms[1];
    assert.ok(pos(arm.hand).distanceTo(pos(arm.shoulder))>.17,'The spear hand stays clear of the shoulder');
   }
  }
 }
 sample(hero,counter,.46);sample(warden,counter,.46);
 // The spear stops at the raised shield before the return stroke.
 const point=tip(warden);
 close(pos(hero.guard),new Vector3(-point.x,point.y,1-point.z),.2);
 assert.ok(tip(hero).y>1.3);
});

test('bash leads with the shield and the struck unit recoils only after contact',()=>{
 const a=unit('mara'),b=unit('mire');
 const bash=issue({...start(),at:'H6'},'bash','I6').events[0];
 sample(a,bash,.46);
 assert.ok(pos(a.guard).z>.65&&pos(a.guard).z>pos(a.sword).z+.4);
 sample(b,null,1);
 const relaxed=pose(b),before=pos(b.neck);
 sample(b,bash,.459);
 assert.deepEqual(pose(b),relaxed);
 sample(b,bash,.57);
 assert.ok(pos(b.neck).z<before.z-.15);
 sample(b,bash,1);
 assert.deepEqual(pose(b),relaxed);
});

test('a readied defense flows into contact or an evasive step',()=>{
 const a=unit('mara'),state={...start(),at:'H6'};
 for(const guard of ['dodge','parry','counter']){
  const order=issue(state,guard);
  const reaction=issue(order.state,'end').events[0];
  sample(a,order.events[0],1,{guard});
  const ready=pose(a);
  sample(a,reaction,0);
  assert.deepEqual(pose(a),ready);
  sample(a,reaction,.46);
  if(guard==='dodge'){
   assert.ok(reaction.path&&a.legs.every(l=>floor(l.foot)>.03));
   assert.ok(pos(a.guard).z<.15);
   sample(a,{...reaction,path:undefined},.46);
   assert.ok(pos(a.neck).x>.2,'A cornered dodge has to move the body without help from the path');
  }else assert.ok(pos(a.guard).z>.3);
 }
});

test('the sentry nocks at her drawing hand and releases the arrow and string together',()=>{
 const a=unit('extra'),event={actor:'extra',kind:'arrow'};
 sample(a,event,0);
 const relaxed=a.strings.map(line=>line.scale.y),count=a.sword.children.length;
 assert.equal(a.nocked.visible,false);
 for(const t of [.09,.17,.24,.319]){
  sample(a,event,t);
  assert.equal(a.nocked.visible,true);
  close(pos(a.nocked),pos(a.arms[0].hand));
  const wrist=a.torso.worldToLocal(pos(a.arms[0].hand));
  assert.ok(wrist.z>.165,'The nock and glove clear the sentry’s mantle');
 }
 a.strings.forEach((line,i)=>{
  close(pos(line),pos(a.nocked));assert.ok(line.scale.y>relaxed[i]+.05);
 });
 sample(a,event,.345);
 assert.equal(a.nocked.visible,false);
 sample(a,event,1);
 assert.deepEqual(a.strings.map(line=>line.scale.y),relaxed);
 assert.equal(a.sword.children.length,count);
});

test('a late recruit releases from the live string and arrows follow the struck soldier or high boss part',()=>{
 const art={actors:group(),hidden:group(),u:{energy:{value:new Vector3()},spell:{value:new Vector3()},hit:{value:0}}};
 const units={mara:unit('mara')};
 const high=new Vector3(1.7,3.8,-1.2);
 const effects=impacts(art,units,{anchor:()=>high.toArray()});
 const a=units.archer=recruit('archer',art),victim=units.mire=unit('mire');
 const ev={kind:'arrow',actor:'archer',from:'C3',to:'D3',hits:['mire'],damage:[{id:'mire',amount:5}],defeated:[]};
 const from=cell(ev.from),to=cell(ev.to);
 a.root.position.set(from.x,from.y,from.z);
 victim.root.position.set(to.x,to.y,to.z);
 sample(a,ev,.3449,{height:to.y-from.y,distance:Math.hypot(to.x-from.x,to.z-from.z)});
 close(pos(a.nocked),pos(a.arms[0].hand));
 const tip=a.nocked.localToWorld(new Vector3(0,0,.636));
 effects(ev,.345,1.5);
 const arrow=art.hidden.children.find(o=>o.name==='Flying arrow');
 assert.ok(arrow?.visible);close(pos(arrow),tip);
 sample(victim,ev,.525);effects(ev,.525,1.8);
 close(pos(arrow),victim.torso.localToWorld(new Vector3(0,.233,.101)));
 const boss={...ev,hits:['halo'],damage:[{id:'halo',amount:5}]};
 effects(boss,.46,1.8);close(pos(arrow),high);
 effects(null,1);assert.equal(arrow.visible,false);
});

test('the recruits can walk, use their tools, fall and restart with the same grounded equipment',()=>{
 for(const [id,kind] of Object.entries({archer:'arrow',guard:'sanctuary',healer:'rally',mage:'frost'})){
  const a=recruit(id,{}),cast={actor:id,kind};
  sample(a,cast,.46);
  const active=pose(a);
  assert.ok(floor(a.root)>=-.001,id+' tool crossed the platform');
  if(id==='guard')assert.ok(pos(a.guard).z>.4);
  if(id==='healer')assert.ok(pos(a.sword).y>1);
  if(id==='mage')assert.ok(a.sword.localToWorld(new Vector3(0,a.sword.userData.tipY,0)).y<.8);
  sample(a,{actor:id,kind:'move',path:['C3','D3']},.44);
  assert.ok(floor(a.root)>=-.001);
  sample(a,{kind:'toll',hits:[id],defeated:[id]},1,{dead:true});
  assert.ok(floor(a.root)>=-.001&&pos(a.neck).y<.32);
  sample(a,cast,.46);
  assert.deepEqual(pose(a),active);
 }
});

test('fatal hits buckle the knees first, settle on the floor and never resume idle motion',()=>{
 for(const id of ['mara','mire','extra']){
  const a=unit(id);
  const event={kind:'burn',actor:id,hits:[id],defeated:[id]};
  const opts={dead:true};
  sample(a,event,.46,opts);
  const hip=pos(a.rig).y;
  assert.ok(hip>.59);
  sample(a,event,.737,opts);
  assert.ok(pos(a.rig).y<hip-.25&&pos(a.neck).y>.47);
  sample(a,event,1,opts);
  assert.ok(pos(a.neck).y<.28);
  assert.ok(floor(a.root)>=-.001);
  const stopped=pose(a);
  const updates=a.cape.geometry.attributes.position.version;
  sample(a,{kind:'weather',actor:'mara'},.17,opts,42);
  assert.deepEqual(pose(a),stopped);
  assert.equal(a.cape.geometry.attributes.position.version,updates);
  sample(a,event,.1,{dead:true,reduce:true});
  assert.deepEqual(pose(a),stopped);
  sample(a,null,1);
  assert.ok(pos(a.neck).y>.9,'Restarting the map unfreezes each rig');
 }
});

test('spells use distinct readable poses and are deterministic even when seeking',()=>{
 const a=unit('mara');
 a.root.position.set(.9,0,.5);a.root.rotation.y=.6;
 const sampleSpell=kind=>{
  sample(a,{kind,actor:'mara'},.46);
  assert.ok(floor(a.root)>=-.001);
  return tip(a);
 };
 const lightning=sampleSpell('lightning'),raised=pose(a);
 const fire=sampleSpell('ember'),ice=sampleSpell('frost');
 assert.ok(lightning.y>fire.y+.6&&fire.y>ice.y+.5);
 sample(a,{kind:'defeat',actor:'mara'},1);
 sampleSpell('lightning');
 assert.deepEqual(pose(a),raised);
 close(a.root.position,new Vector3(.9,0,.5));
 assert.equal(a.root.rotation.y,.6);
 sample(a,null,1,{reduce:true},4);
 const still=pose(a);
 sample(a,{kind:'strike',actor:'mara'},.46,{reduce:true},46);
 assert.deepEqual(pose(a),still);
});

test('job techniques use a high shield, kneeling prayer, high draw, sun sweep and landing cut',()=>{
 const a=unit('mara');
 function cast(kind){
  sample(a,{kind,actor:'mara'},.46);
  assert.ok(floor(a.root)>=-.001);
  return {shield:pos(a.guard),hip:pos(a.rig),tip:tip(a)};
 }
 const rally=cast('rally'),sanctuary=cast('sanctuary');
 assert.ok(rally.shield.y>sanctuary.shield.y+.24&&sanctuary.hip.y<.51);
 assert.ok(cast('tempest').tip.y>cast('sunburst').tip.y+.26);
 const event={kind:'lunge',actor:'mara',from:'G6',to:'I6',landing:'H6',path:['G6','H6']};
 const options={moving:true,distance:1,height:.22};
 sample(a,event,.18,options);
 assert.ok(a.legs.every(l=>floor(l.foot)>.06));
 sample(a,event,.46,options);
 assert.ok(a.legs.every(l=>floor(l.foot)<.01));
 const target=new Vector3(0,1.11,1);
 const line=new Line3(pos(a.arms[1].hand),tip(a));
 close(line.closestPointToPoint(target,true,new Vector3()),target,.03);
});
