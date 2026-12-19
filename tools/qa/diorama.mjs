// node tools/qa/diorama.mjs
// No GPU or browser required. Use the actual V3 edition router, terrain,
// combat events, desktop camera path and orthographic hit-test projection.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {campaignIds} from '../../dist/v2/acts/boards.mjs';
import {freshCompany} from '../../dist/v2/acts/profile.mjs';
import {autoOrder} from '../../dist/v2/autoplay.mjs';
import {ids as cityIds} from '../../dist/varda/maps.mjs';
import {autoOrder as cityOrder} from '../../dist/varda/auto.mjs';
import {ids,villageIds} from '../../dist/lantern/maps.mjs';
import {finalIds} from '../../dist/lantern/finale-maps.mjs';
import {nextOrder} from '../../dist/lantern/auto.mjs';
import {actionSubjects} from '../../dist/shrine/action-focus.mjs';
import {manualBeat} from '../../dist/v2/action-camera.mjs';
import {groundPoint,lensView} from '../../dist/v3/lens/camera.mjs';

const routes={choir:['choir'],glassfen:['glassfen'],campaign:campaignIds,varda:cityIds,
 lantern:[...ids,...villageIds,...finalIds]};
const sizes=[[1440,840,100,170,90],[390,844,126,185,10],[844,390,63,128,72],[320,568,131,153,6]];
let boards=0,locks=0,shots=0,clips=0;

// Each page normally owns a fresh ES module graph. Isolate its immutable
// survey here as well, including the two different battles named kiln.
async function load(encounter,id){
 globalThis.document={documentElement:{dataset:{encounter,edition:'v3',campaign:'true'}}};
 globalThis.location={search:'?v=3&battle='+id};
 const url=file=>new URL('../../dist/v2/'+file+'.mjs?diorama='+encounter+'-'+id,import.meta.url).href;
 const edition=url('edition'),framing=url('framing'),terrain=url('terrain-motion');
 const hook=registerHooks({resolve(spec,ctx,next){
  if(spec==='./edition.mjs'&&[framing,terrain].includes(ctx.parentURL))return {url:edition,shortCircuit:true};
  return next(spec,ctx);
 }});
 try{
  const field=await import(edition);
  assert.equal(field.mapId,id);
  return {...field,...await import(framing),...await import(terrain)};
 }finally{hook.deregister()}
}

function inspect(field,state){
 const {frameSquare,frameCourt,screenPoint,board,mapId}=field;
 for(const [w,h,top,bottom,right] of sizes){
  const bounds={top,bottom,right,left:10};
  for(const u of state.units)if(u.hp)for(const yaw of [-.367,.79,2.4,-1.47])for(const tilt of [0,1]){
   const cam={x:0,z:0,zoom:1,yaw,tilt};
   const [x,y,z]=board.point(u.at);
   // A focus lock is refitted during the tilt, including at mid-travel.
   for(const angle of [tilt,.5,1-tilt]){
    cam.tilt=angle;
    frameSquare(cam,[w,h],bounds,u.at,.032,1.76,true);
    const view=frameCourt(w,h,cam,bounds);
    for(const dy of [0,1.56]){
     const [a,b]=screenPoint([x,y+dy,z],view,w,h);
     assert.ok(a>bounds.left&&a<w-right&&b>top&&b<h-bottom,
      [mapId,u.id,w,h,yaw,tilt,angle,a,b].join(' · '));
    }
   }
   locks++;
  }
 }
}

// Let Auto supply a reproducible stream of legal commands. Each resolved
// event is sampled as a manual shot, with the original player camera.
function checkShot(field,state,event,base){
 const {board,screenPoint,tacticalBeat,lantern,mapId}=field;
 if(!event.actor||!board.cell(event.from)||!board.cell(event.to))return;
 const skip=lantern?['move','guard','end','win','loss','summon','launch','dive','gust','rebirth','breach','decree','sweep']:
  ['move','interrupt','guard','win','loss'];
 if(skip.includes(event.kind)||!lantern&&['prism','spill','vesna','oath','harvest','deluge','veyrahour','charge','decree'].includes(event.order))return;
 const [width,height]=sizes[0],ratio=width/height;
 const from=board.point(event.from),to=board.point(event.to);
 const enemy=state.units.find(u=>u.id===event.actor)?.side!=='hero';
 const cast=actionSubjects(event,{point:board.point,units:state.units});
 for(const progress of [.29,.45,.58,.7]){
  const shot=lantern?tacticalBeat(base,event,progress,from,to,ratio,{auto:false,zoom:1,enemy}):
   manualBeat(base,from,to,progress,board.aim(event.from,event.to),ratio);
  const frame=lensView(shot,{base,board,state,width,height,clip:{event,progress},manual:true});
  for(const {feet,radius,height:tall} of cast){
   const note=[mapId,event.kind,event.actor,progress,feet].join(' · ');
   if(frame.focusBand){
    const [x,z]=groundPoint(feet,frame),[r,f,c,half]=frame.focusBand.plane;
    assert.ok(Math.abs(r*x+f*z-c)+.7<half,note+' focus');
   }
   for(const dy of [0,tall]){
    const [x,y]=screenPoint([feet[0],feet[1]+dy,feet[2]],frame,width,height);
    const margin=radius*width/frame.span+12;
    assert.ok(x>margin&&x<width-margin&&y>88&&y<height-60,note+' screen '+x+','+y);
   }
  }
 }
 shots++;
}

for(const [encounter,list] of Object.entries(routes))for(const id of list){
 const field=await load(encounter,id);
 const {rules,board,frameCourt,homeAngle}=field;
 const choose=field.lantern?nextOrder:field.varda?cityOrder:autoOrder;
 let s=rules.start(choose===autoOrder?freshCompany():undefined);
 inspect(field,s);boards++;
 if(encounter==='choir')continue;
 const [w,h,top,bottom,right]=sizes[0];
 const base=frameCourt(w,h,{yaw:homeAngle,x:0,z:0,zoom:1},{top,bottom,right,left:10});
 for(let i=0;!s.result&&i<100;i++){
  const q=choose(s,rules,board);
  assert.ok(q,id);
  const result=rules.apply(s,q.id||q.order,q.tile||q.to);
  assert.ok(result.ok,id+' '+result.reason);
  let visible=s;
  for(const event of result.events){
   checkShot(field,visible,event,base);clips++;
   visible=field.lantern?event.frame:field.motion(visible,event);
  }
  s=result.state;
 }
 assert.equal(s.result,'win',id);
}
assert.equal(boards,38);
assert.ok(shots>500&&locks>7000);
console.log(boards+' boards, '+locks+' tilt changes, '+clips+' clips, '+shots+' manual shots at four times each');
