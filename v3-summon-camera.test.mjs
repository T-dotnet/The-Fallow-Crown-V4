import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {summonShot} from './dist/v2/action-camera.mjs';
import {focusTrack} from './dist/v3/lens/camera.mjs';
import {autoOrder} from './dist/v2/autoplay.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {company} from './dist/v2/company.mjs';

const prior=globalThis.document;
globalThis.document={documentElement:{dataset:{encounter:'glassfen',edition:'v3',campaign:'true'}}};
test.after(()=>{if(prior===undefined)delete globalThis.document;else globalThis.document=prior});
const {rules,board}=await import('./dist/v2/edition.mjs');
const {makeSummons}=await import('./dist/v2/effects-summons.mjs');
const {frameCourt,homeAngle,screenPoint}=await import('./dist/v2/framing.mjs');
const {motion}=await import('./dist/v2/terrain-motion.mjs');


test('Only V3 Auto at normal speed follows the staged rites, leaving ordinary strikes and charge on the field',()=>{
 for(const id of ['vesna','oath','harvest','deluge','veyrahour']){
  for(const third of [false,true])for(const auto of [false,true]){
   assert.equal(summonShot(id,{auto,third}),!auto||third);
   assert.equal(summonShot(id,{auto,third,fast:true}),false);
  }
 }
 for(const id of ['charge','decree','pin','frost','guard','strike']){
  assert.equal(summonShot(id,{auto:true,third:true}),false);
 }
});

test('V3 optics preserve the full-size queen and the foreground ferry on actual Glassfen Auto orders',async()=>{
 const profile={...freshCompany(['bell']),job:'founder',party:['guard','mage'],roster:['guard','mage']};
 let state=rules.start(profile);
 const value=v=>({value:v}),art={
  actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
  u:{energy:value(new T.Vector3()),spell:value(new T.Vector3()),wake:value(new T.Vector2()),sea:value(.032),hit:value(0),night:value(0)}
 };
 const units=company(art,state),summons=await makeSummons(art,units,state),track=focusTrack();
 const seen=new Set();
 for(let n=0;n<60&&!state.result&&seen.size<2;n++){
  const q=autoOrder(state,rules,board);
  const out=rules.apply(state,q.id,q.tile);
  assert.ok(out.ok);
  for(const event of out.events){
   const {order}=event;
   if(['oath','vesna'].includes(order)){
    assert.equal(summonShot(order,{auto:true,third:true}),true);
    seen.add(order);
    const queen=order==='vesna',progress=queen?.21:.405;
    for(const [width,height] of [[390,844],[844,390],[1300,770]]){
     const base=frameCourt(width,height,{yaw:homeAngle,zoom:1,x:0,z:0});
     const shot=summons.camera(state,event,progress,width/height,base);
     assert.notEqual(shot,base,order);
     const view=track(shot,{base,board,state,width,height,clip:{event,progress},auto:true,mode:'diorama'});
     assert.notEqual(view,shot);
     summons.update(state,event,progress,2.4,false,view);
     art.hidden.updateMatrixWorld(true);
     assert.equal(view.focusBand,null,'The raised portrait should stay sharp');
     const root=art.hidden.getObjectByName(queen?'Vesna’s Reprieve':'The Ferryman’s Oath');
     assert.ok(root.visible);
     const face=root.getObjectByName(queen?'Vesna':'Keeper of the Crossing');
     const point=face.localToWorld(new T.Vector3(0,0,queen?.33:0));
     const [x,y]=screenPoint(point.toArray(),view,width,height);
     assert.ok(Math.abs(x/width-.5)<.29&&Math.abs(y/height-.5)<.34,order+' cropped at '+width+'×'+height);
     const spirit=queen?root.children[0]:root.getObjectByName('The Lark').parent;
     const inShot=spirit.position.clone();
     assert.equal(spirit.scale.x,1);
     summons.update(state,event,progress,2.4,false,base);
     assert.ok(spirit.position.distanceTo(inShot)>7,'Field view should lose the foreground projection');
     if(queen)assert.ok(spirit.scale.x<.7);
    }
   }
   state=motion(state,event);
  }
  state=out.state;
 }
 for(const id of ['oath','vesna'])assert.ok(seen.has(id),id);
});
