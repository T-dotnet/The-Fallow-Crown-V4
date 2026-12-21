import test from 'node:test';
import assert from 'node:assert/strict';
import {filmArt} from './tools/qa/lantern-openings.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {makeLens} from './dist/lantern/lens.mjs';
import {screenPoint} from './dist/v2/framing.mjs';
import {focusTrack,groundPoint} from './dist/v3/lens/camera.mjs';

const sizes=[[390,844],[844,390],[736,736],[1352,774]];
const ids=['left','boss','right'];
const giants={quarry:'kamen',rimeway:'iney',stormlift:'volnya'};

function actions(board,combat,initial){
 const clips=[];
 let state=initial;
 for(let turn=0;turn<3;turn++){
  const out=combat.apply(state,'guard');
  assert.ok(out.ok);
  for(const event of out.events){
   if(['sweep','decree'].includes(event.kind))clips.push({event,state});
   state=event.frame;
  }
  state=out.state;
 }
 assert.deepEqual(clips.map(x=>x.event.actor),['left','right','boss']);
 const exposed={...initial,phase:1,units:initial.units.map(u=>u.id==='left'||u.id==='right'?{...u,hp:0}:u)};
 for(const id of ids){
  const to=board.spawn[id],from=to[0]+(Number(to.slice(1))+1);
  const setup=id==='boss'?exposed:initial;
  const before={...setup,units:setup.units.map(u=>u.id==='mara'?{...u,at:from}:u)};
  clips.push({event:{kind:'strike',actor:'mara',from,to,hits:[{id,at:to,damage:12}]},state:before});
  clips.push({event:{kind:'strike',actor:id,from:to,to:from,hits:[{id:'mara',at:from,damage:7}]},state:before});
 }
 for(const kind of ['breach','win'])clips.push({
  event:{kind,heroic:'enrage',from:board.spawn.boss,to:board.spawn.boss,actor:'boss',hits:[]},state:exposed
 });
 return clips;
}

for(const [id,file] of Object.entries(giants))test(id+' keeps the hero, giant and actual combat joint in the action cut',async()=>{
 const b=survey(id,true),combat=rules(b),s=combat.start();
 const art=filmArt(),{makeLord}=await import('./dist/v3/heroic/'+file+'.mjs');
 const lord=makeLord(art,b),world={cast:{lord}};
 const ui={auto:false,cinema:true,edition:3},lens=makeLens(world,b,ui);
 const events=actions(b,combat,s);
 for(const auto of [false,true])for(const [width,height] of sizes){
  ui.auto=auto;
  lens.resize([width,height],{});
  const base=lens.view();
  for(const {event,state} of events){
   const kind=event.kind,caption=id+' · '+kind+' · '+event.actor+' · '+event.to+' · '+width;
   const targets=ids.filter(key=>event.actor===key||event.hits.some(h=>h.id===key)||kind==='sweep'&&key==='boss');
   const track=focusTrack();
   let pose;
   lord.update(state,null,1,1.3,false,base);
   for(const t of [.217,.469,.606,.833]){
    const clip={event,progress:t};
    const shot=lens.sample(state,clip,t,1000*t);
    if(pose)assert.deepEqual(shot,pose,caption+' · moving goalpost');
    pose=shot;
    const frame=track(shot,{board:b,world,state,clip,base:lens.tactical,width,height,mode:'action',auto,cinema:true,tracking:lens.tracking});
    if(base.span/shot.span<=1.6)assert.equal(frame.focusBand,null,caption);
    else if(kind==='win')assert.ok(frame.focusBand?.radius>0,caption+' · hold the final close-up');
    lord.update(state,event,t,1.3+t,false,shot);
    const framed=(p,tag)=>{
     const [x,y]=screenPoint(p,frame,width,height);
     assert.ok(x>0&&x<width&&y>0&&y<height,caption+' at '+t+' · '+tag+' cropped · '+[x,y]);
    };
    for(const at of [event.from,event.to]){
     const [x,y,z]=b.point(at);
     framed([x,y,z],at);
     if(!ids.some(key=>b.spawn[key]===at))framed([x,y+1.86,z],at+' head');
    }
    if(id==='stormlift'&&kind!=='strike'){
     for(const tip of ['west','east'])framed(lord.anchor(tip),tip+' pinion');
    }
    for(const target of targets){
     const point=lord.anchor(target);
     // Kamen and Volnya deliberately pass beneath the floor when
     // defeated. Keep their visible pose and the impact square.
     if(kind==='win'&&point[1]<b.point(b.spawn.boss)[1])continue;
     framed(point,target);
     if(kind==='win'||kind==='breach')continue;
     if(!frame.focusBand)continue;
     const {plane:[r,f,mid,half]}=frame.focusBand;
     const [x,z]=groundPoint(point,shot);
     const outside=Math.abs(x*r+z*f-mid)-half;
     assert.ok(outside<.15,caption+' · '+target+' out of focus by '+outside+' at '+t);
    }
   }
   assert.notDeepEqual(pose,base);
  }
  assert.deepEqual(lens.view(),base);
  const clip={event:events[0].event,progress:.47};
  ui.reduce=true;assert.deepEqual(lens.sample(s,clip,1,1),base);
  ui.reduce=false;ui.cinema=false;assert.deepEqual(lens.sample(s,clip,1,1),base);
  ui.cinema=true;
 }
 lord.dispose();
});

test('Heroic cuts leave the standard Lantern special shot and the summoning camera alone',()=>{
 const board=survey('rimeway',false),s=rules(board).start();
 const ui={cinema:true,edition:3};
 const lens=makeLens({},board,ui);
 const event={kind:'sweep',actor:'left',from:'E3',to:'G9',hits:[]};
 const shot=lens.sample(s,{event,progress:.39},0,0);
 assert.deepEqual(shot.look,[-2.2,2.21,-1.78]);
 assert.equal(shot.pitch,.59);
 const expected={...shot,span:9.12};
 const heroic=makeLens({summonView:()=>expected},survey('rimeway',true),ui);
 assert.equal(heroic.sample(s,{event:{...event,kind:'summon'},progress:.53},0,0),expected);
});
