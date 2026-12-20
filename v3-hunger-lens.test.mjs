import test from 'node:test';
import assert from 'node:assert/strict';
import {filmArt} from './tools/qa/lantern-openings.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {approachView} from './dist/lantern/approach.mjs';
import {makeLens} from './dist/lantern/lens.mjs';
import {makeMarks} from './dist/lantern/marks.mjs';
import {makeLord} from './dist/v3/heroic/hunger.mjs';
import {screenPoint} from './dist/v2/framing.mjs';

const board=survey('daybreak',true),combat=rules(board),state=combat.start();
const sizes=[[320,720],[390,844],[793,793],[1280,800],[844,390]];
function framed(point,view,w,h,tag,top=0,bottom=h){
 const [x,y]=screenPoint(point,view,w,h);
 assert.ok(x>0&&x<w&&y>top&&y<bottom,tag+' outside '+w+' × '+h+' at '+[x,y]);
}

test('Both scythe health buttons stay selectable when their leaders reach a side rail',()=>{
 const previous=globalThis.document,buttons=[];
 const world={cast:{lord:{anchor:id=>board.point(board.spawn[id])}},
  art:{project:([x,,z])=>[160+x*46,383+z*38],camera:{right:4,left:-4}}};
 try{
  globalThis.document={createElement:()=>({dataset:{},style:{setProperty(){}},setAttribute(){}})};
  const marks=makeMarks({append:node=>buttons.push(node)},board,combat,world);
  marks(state,{mode:'move'},null,[320,720],{top:41,bottom:112});
  for(const key of ['D4','J4']){
   const label=buttons.find(b=>b.dataset.key===key);
   assert.ok(label&&!label.hidden&&label.dataset.do==='tile');
   assert.ok(!label.style.transform.includes('NaN'));
  }
 }finally{
  if(previous===undefined)delete globalThis.document;
  else globalThis.document=previous;
 }
});

test('The Hunger is already rising on a skipped film and keeps the scythes and wheat in the flyover',()=>{
 const lord=makeLord(filmArt(),board);
 try{
  for(const [w,h] of sizes){
   const ratio=w/h;
   const home={look:[0,3.98,.074],yaw:-.367,pitch:.452,span:Math.max(15.81,ratio*18.794)};
   for(const t of [0,.121,.254,.387,.527,.639,.725]){
    const view=approachView(board,state,home,ratio,t);
    assert.ok(view.entrance>0&&view.entrance<1);
    lord.update(state,null,1,t*3.2,false,view);
    assert.ok(lord.root.getObjectByName('The grain takes root').visible);
    for(const id of ['left','right','crown','head','scytheL','scytheR']){
     framed(lord.anchor(id),view,w,h,id+' at '+t);
    }
    if(t>.594)for(const id of ['mara','ivo','sela'])framed(board.point(board.spawn[id]),view,w,h,id+' at '+t);
   }
   assert.equal(approachView(board,state,home,ratio,1),home);
  }
 }finally{lord.dispose()}
});

test('The action director holds both ends of a scythe cut, Devour and melee in manual and Auto',()=>{
 const lord=makeLord(filmArt(),board);
 const ui={cinema:true,edition:3},lens=makeLens({cast:{lord}},board,ui);
 const events=[];
 let current=state;
 for(let i=0;i<3;i++){
  const out=combat.apply(current,'guard');
  for(const e of out.events)if(['scythe','devour'].includes(e.heroic))events.push(e);
  current=out.state;
 }
 assert.deepEqual(events.map(e=>e.actor),['left','right','boss']);
 for(const [id,from] of [['left','D5'],['right','J5'],['boss','G4']]){
  events.push({actor:'mara',kind:'strike',from,to:board.spawn[id],hits:[{id,at:board.spawn[id],damage:8}]});
  events.push({actor:id,kind:'strike',from:board.spawn[id],to:from,hits:[{id:'mara',at:from,damage:8}]});
 }
 for(const kind of ['mend','breach','win'])events.push({
  actor:'boss',kind,order:kind==='mend'?'feed':kind,from:'G3',to:'G3',hits:[]
 });
 try{
  for(const auto of [false,true])for(const [w,h] of sizes){
   ui.auto=auto;
   lens.resize([w,h],{});
   const base=lens.view();
   for(const e of events){
    const tag=e.kind+' · '+e.actor+' to '+e.to;
    const take=t=>lens.sample(state,{event:e,progress:t},t,t*1000);
    const v=take(.05);
    assert.notDeepEqual(v,base);
    for(const at of [e.from,e.to]){
     framed(board.point(at),v,w,h,tag+' · '+at);
    }
    for(const t of [.217,.273,.392,.46,.566,.721,.93]){
     assert.deepEqual(take(t),v,tag+' must not chase a moving anchor');
     lord.update(state,e,t,1.832+t,false,v);
     const ids=e.kind==='strike'?[e.actor==='mara'?e.hits[0].id:e.actor]:
      e.kind==='sweep'?['head','crown',e.actor,e.actor==='left'?'scytheL':'scytheR']:
      e.kind==='decree'?['head','crown','bite']:['head'];
     for(const id of ids)framed(lord.anchor(id),v,w,h,tag+' · '+id+' at '+t);
    }
   }
   assert.deepEqual(lens.view(),base);
   ui.reduce=true;
   assert.deepEqual(lens.sample(state,{event:events[2],progress:.39},0,0),base);
   ui.reduce=false;
  }
 }finally{lord.dispose()}
});
