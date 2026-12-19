import test from 'node:test';
import assert from 'node:assert/strict';
import {approachDuration,approachView,shouldApproach,stageApproach} from './dist/lantern/approach.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {ids,villageIds} from './dist/lantern/maps.mjs';
import {finalIds} from './dist/lantern/finale-maps.mjs';
import {screenPoint} from './dist/v2/framing.mjs';
import {bindControls} from './dist/v2/controls.mjs';

const lead={quarry:'extra',rimeway:'extra',stormlift:'thorn',firebird:'boss',
 kiln:'mire',mooring:'extra',rampart:'boss',seedvault:'boss',daybreak:'boss'};
// Include the wide pullback needed to clear both rails on a short phone.
const sizes=[[320,568,15.4,.69],[390,844,15.1,.69],[430,824,15.9,.69],
 [768,1024,15.6,.69],[568,267,70,.423],
 [844,390,48,.423],[1366,768,30.4,.455],[1600,1200,20.5,.455]];
for(const id of [...ids,...villageIds,...finalIds]){
 test(id+' reveals its sentry, company and first playable camera in both editions',()=>{
  const b=survey(id),game=rules(b);
  for(const settings of [{turnOrder:'party'},{}]){
   const state=game.start(settings),before=structuredClone(state);
   const foe=state.units.find(u=>u.id===lead[id]);
   assert.ok(foe&&foe.side!=='hero');
   const party=state.units.filter(u=>u.side==='hero');
   for(const [w,h,span,pitch] of sizes){
    const home={look:[.34,2.1,.12],span,pitch,yaw:-.367};
    const pose=t=>approachView(b,state,home,w/h,t);
    function framed(u,view,heights){
     const [x,y,z]=b.point(u.at);
     for(const lift of heights){
      const [px,py]=screenPoint([x,y+lift,z],view,w,h);
      assert.ok(px>.09*w&&px<.91*w&&py>.09*h&&py<.91*h,u.id+' cropped at '+w+' × '+h);
     }
    }
    for(const t of [0,.11])framed(foe,pose(t),id==='firebird'?[1.4,6.65]:foe.id==='boss'?[.5,2.95]:[.38,1.87]);
    for(const t of [.59,.67,.75])for(const hero of party)framed(hero,pose(t),[0,1.8]);
    if(id==='firebird'&&h>w){
     const [x,y,z]=b.point(foe.at);
     for(const t of [.54,.6,.63,.66,.72]){
      const [,py]=screenPoint([x,y+7.13,z+.52],pose(t),w,h);
      assert.ok(py>.03*h,'The phoenix loses her crest during the handoff');
     }
    }
    if(finalIds.includes(id)){
     const [x,y,z]=b.point(foe.at);
     assert.ok(screenPoint(b.vista,pose(.05),w,h)[1]>.03*h,'Opening cuts across the summit');
     for(const t of [.53,.58,.63,.66]){
      const [,py]=screenPoint([x,y+2.25,z+.02],pose(t),w,h);
      assert.ok(py>.025*h,'Dask clipped as the camera travels down the steps');
     }
    }
    assert.ok(pose(0).look[2]<pose(.63).look[2]-2);
    let prev=pose(0);
    for(let i=1;i<=180;i++){
     const view=pose(i/180);
     assert.ok(Math.abs(Math.log(view.span/prev.span))<.035);
     assert.ok(Math.abs(view.yaw-prev.yaw)<.02&&Math.abs(view.pitch-prev.pitch)<.01);
     assert.ok(Math.hypot(...view.look.map((n,j)=>n-prev.look[j]))<.025*prev.span);
     prev=view;
    }
    assert.equal(prev,home);
    assert.equal(pose(1.02),home);
   }
   assert.deepEqual(state,before);
  }
 });
}

test('only a new playable deployment gets the opening shot',()=>{
 assert.ok(approachDuration>=2&&approachDuration<=3);
 assert.ok(shouldApproach({cinema:true,capture:false,reduce:false}));
 for(const options of [{cinema:false},{capture:true},{reduce:true},{held:{orders:[]}},
  {held:{orders:[['select','sela']]}},{held:{orders:[['move','F5']]}}])
  assert.equal(shouldApproach(options),false);
});

// Use the real board gesture recogniser and key bindings. One EventTarget
// stands in for the canvas and its capturing parent, as Node has no DOM.
function controls(){
 const view=new EventTarget(),doc=Object.assign(new EventTarget(),{defaultView:view});
 const classes=new Set(),hud={},ui={turn:{},busy:false,pending:false},actions=[];
 let active=true,label='Court';
 const canvas=Object.assign(new EventTarget(),{
  ownerDocument:doc,style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},
  closest:q=>q==='#play'?canvas:null,querySelector:()=>hud,
  getAttribute:()=>label,setAttribute:(_,v)=>{label=v},setPointerCapture(){},focus(){},
  getBoundingClientRect:()=>({left:0,top:0})
 });
 const release=stageApproach(canvas,canvas,ui,()=>finish(false));
 function finish(natural){active=false;release(natural)}
 bindControls(canvas,{enabled:()=>!active,state:ui,command:key=>actions.push(key),hover(){},level:()=>1,zoom(){actions.push('zoom')}});
 const send=(el,type,data)=>el.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),data));
 const touch={pointerType:'touch',pointerId:1,button:0,clientX:8,clientY:9};
 return {actions,classes,hud,finish,get label(){return label},
  tap(){send(canvas,'pointerdown',touch);send(view,'pointerup',touch);send(canvas,'click',{detail:1})},
  key:(key,extra={})=>send(view,'keydown',{key,...extra}),
  wheel:()=>send(canvas,'wheel',{deltaY:5,deltaMode:0})};
}

test('a skip cannot also pick, zoom, start Auto or issue the first order',()=>{
 for(const skip of [c=>c.tap(),c=>c.wheel(),c=>c.key(' '),c=>c.key('Escape'),c=>c.key('Enter'),
  c=>c.key('a',{shiftKey:true}),c=>c.key('g')]){
  const c=controls();
  assert.ok(c.classes.has('approaching')&&c.hud.inert);
  assert.ok(c.key('r',{ctrlKey:true}));
  assert.ok(c.classes.has('approaching'));
  skip(c);
  assert.deepEqual(c.actions,[]);
  assert.equal(c.label,'Court');
  assert.equal(c.hud.inert,false);
  assert.equal(c.classes.size,0);
  c.tap();c.key('g');c.wheel();
  assert.deepEqual(c.actions,['pick','guard','zoom']);
 }
});

test('a natural handoff restores the controls with a brief fade',()=>{
 const c=controls();c.finish(true);
 assert.equal(c.hud.inert,false);
 assert.equal(c.label,'Court');
 assert.deepEqual([...c.classes],['arrived']);
 c.tap();assert.deepEqual(c.actions,['pick']);
});
