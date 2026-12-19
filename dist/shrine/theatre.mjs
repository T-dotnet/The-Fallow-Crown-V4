import {makeActionFocus,passingRoom} from './action-focus.mjs';
import {mobileDisplay} from './resolution.mjs';
import {recruit} from './companions.mjs';
import {makeOath} from './oath.mjs';
import {makeVesna} from './vesna.mjs';
import {sky} from './weather.mjs';
import {wardrobe,portraitView,dais} from './wardrobe.mjs';
import {miracles} from './miracles.mjs';
import {dressSentry} from './sentry.mjs';
import {impacts} from './impact.mjs';
import {elements} from './elements.mjs';
import {dressWarden} from './warden.mjs';
import {makePaint} from './lacquer.mjs';
import {buildIsland,fittingRoom} from './island.mjs';
import {waterfalls} from './falls.mjs';
import {soldier} from './figures.mjs';
import {animate} from './motion.mjs';
import {thornback} from './thorn.mjs';
import {createGrid} from './grid.mjs';
import {people,tide,samplePose,cinematic,arrival,inspection,tactical,place,axes,stageEvent} from './director.mjs';
import {point,cell,field,bell,road,thresher,winter} from './board.mjs';
import {group,clamp,smooth,mix,add,sub,dot,lerp,shift,mul,sin,cos} from './forge.mjs';

export async function makeStage(canvas,progress=()=>{}){
 const art=await makePaint(canvas),{u}=art;
 progress(.46);
 const alternate=thresher?await Promise.all([import('./thresher-island.mjs'),import('./thresher-rig.mjs'),import('./thresher-director.mjs'),import('./thresher-fx.mjs')]):
  bell?await Promise.all([import('./basilica.mjs'),import('./colossus.mjs'),import('./bell-director.mjs'),import('./bell-fx.mjs')]):null;
 const wing=bell||road?{...art,solids:group(art.solids),hidden:group(art.hidden),actors:group(art.actors)}:art;
 let island;
 if(winter&&road)island=(await import('./winter-islands.mjs')).buildWinter(wing,road);
 else if(road){
  const {buildRoad}=await import('./road-islands.mjs');
  const decorate=road.id==='ford'?(await import('./road-ford.mjs')).ford:
   road.id==='ferry'?(await import('./road-ferry.mjs')).ferry:
   road.id==='archive'?(await import('./road-archive.mjs')).archive:(await import('./road-heights.mjs')).heights;
  island=buildRoad(wing,road,decorate);
 }else island=bell?alternate[0].buildBasilica(wing,field):buildIsland(art);
 const falls=bell||road?null:waterfalls(art);
 const giant=bell?alternate[1].colossus(wing):null;
 const camera=alternate?.[2];
 let apse=null;
 const units={mara:soldier('mara',art)};
 if(!bell)Object.assign(units,{mire:soldier('mire',art),extra:soldier('extra',art),thorn:thornback(art)});
 const grid=createGrid(art),dress=wardrobe(art,units);
 progress(.78);
 let width=1,height=1,view,lastWeather='',lastVis='';
 if(!bell){dressWarden(units.mire,art);dressSentry(units.extra,art)}
 if(road)(await import('./road-foes.mjs')).dressPatrol(art,units,road);
 const surface=elements(wing),attack=impacts(wing,units,giant),oath=makeOath(art),vesna=makeVesna(art,units,giant);
 const effects=[miracles(wing,units,giant,island),(s,e,t,time,reduce)=>{
  surface(s,time,reduce);
  attack(e,t,time,reduce);
 }];
 if(bell)effects.push(alternate[3].bellFX(wing,units,giant));
 effects.push(oath.update,vesna.update);
 let harvest,seal;
 const focus=makeActionFocus();
 let phone=false;
 function resize(w,h,q,mode){
  if(w!==width||h!==height)focus.reset();
  phone=mobileDisplay();
  width=w;height=h;art.resize(w,h,q,mode);
 }
 function tacticalView(vm){
  if(vm.heldView)return vm.heldView;
  const ally=vm.s.allies?.find(a=>a.hp&&vm.mode?.endsWith('-'+a.id));
  return (bell?camera.bellView:tactical)(vm.cam,width,height,vm.insets,ally?.at||vm.s.at);
 }
 function prepareAllies(s){
  const waits=[];
  if(s.loadout?.calls?.includes('harvest')){
   seal??=import('./harvest.mjs').then(({makeHarvest})=>{
    harvest=makeHarvest(art,{point,foot:place},units,giant);
    effects.push((s,e,t,time,reduce,poses,view)=>harvest.update(s,e,t,time,reduce,view));
   });
   waits.push(seal);
  }
  for(const {id} of s.allies||[]){
   if(!units[id])units[id]=recruit(id,art);
   if(units[id].ready)waits.push(units[id].ready);
  }
  return Promise.all(waits);
 }
 function draw(vm,time,play=null,hold=false,override=null){
  const {s,heads,inspect,cam,insets,reduce}=vm;
  const e=stageEvent(play?.event),t=play?.progress??1;
  if(s.allies?.some(a=>!units[a.id]))prepareAllies(s);
  const poses=samplePose(s,e,t,heads);
  const fitting=!!vm.chapel;
  dress(vm.trial||vm.profile,fitting);
  if(fitting){
   poses.mara={pos:shift(dais,0,.013),yaw:.11-vm.orbit,dead:false,guard:null};
  }
  const after=e?.frame||s;
  const active=e&&t>=.458?after:s;
  if(bell||road){
   for(const g of [wing.solids,wing.hidden,wing.actors])g.visible=!fitting;
   if(fitting&&!apse)apse=fittingRoom(art);
   if(apse)apse.visible=fitting;
  }
  if(bell){
   const parts=Object.fromEntries(active.foes.map(u=>[u.id,u]));
   const event=e?{...e,kind:e.attack||e.kind,broken:e.defeated,target:place(s,e.origin?e.from:e.to)}:null;
   giant.update({time,parts,event,t,reduce});
  }
  const ratio=width/height;
  const normal=tacticalView(vm);
  const lens={auto:play?.auto??vm.auto,fast:play?.fast??vm.fast};
  const featured=!lens.auto&&(e?.kind==='vesna'||e?.kind==='harvest'&&harvest||e?.kind==='sanctuary'&&e.actor==='guard');
  const follow=phone&&vm.cinema&&!reduce&&!hold&&!override&&!fitting&&!inspect&&!featured;
  if(follow){
   const cast=people(s);
   view=focus.follow(e?arrival(normal,s,e,t):normal,{
    time,width,height,insets,point:id=>cell(id)?place(s,id):null,
    party:!!s.allies?.length,units:cast,surfaces:field,anchor:giant?.anchor,passing:passingRoom(e,poses,cast,cell),
    event:e,auto:lens.auto,finished:!!s.result&&!e
   });
  }else{
   if(focus.live)focus.reset();
   view=override||(fitting?portraitView(width,height,vm.dock,vm.closeZoom,vm.lift):bell&&inspect&&s.foes.some(u=>u.id===inspect)?camera.reliquary(giant,inspect,ratio,vm.orbit,vm.closeZoom,vm.lift):
     inspect?inspection(poses[inspect],inspect,ratio,vm.orbit,vm.closeZoom,vm.lift):
     e?.kind==='vesna'&&vm.cinema&&!reduce&&!lens.auto?vesna.camera(s,e,t,ratio,poses,normal):
     e?.kind==='harvest'&&harvest&&vm.cinema&&!reduce&&!lens.auto?harvest.camera(s,e,t,ratio,normal):
     e?.kind==='sanctuary'&&e.actor==='guard'&&vm.cinema&&!reduce&&!lens.auto?oath.camera(s,e,t,ratio,poses,normal):
     bell?camera.bellScene(giant,normal,s,e,poses,t,ratio,+!!(vm.cinema&&!reduce),hold,lens):
     cinematic(normal,s,e,poses,t,ratio,+!!(vm.cinema&&!reduce),hold,lens));
  }
  const {span,look,yaw,pitch}=view;
  const {toward}=axes(yaw,pitch);
  const close=span<5.24;
  if(!bell&&!road){
  island.arch.visible=dot(toward,sub([2.6,2.4,-3.96],look))<(close?.84:2.55)&&cos(yaw+.37)>-.32;
  island.bell.visible=dot(toward,sub([-1.85,2.23,-2.62],look))<(close?.5:2.31);
  island.tree.visible=dot(toward,sub([-5.3,1.53,-.01],look))<(close?.63:ratio<.87?2.43:3.98);
  island.decor.visible=!close||look[0]>3.74&&cos(yaw)>.6;
  if(fitting){
   island.arch.visible=true;island.bell.visible=false;island.tree.visible=false;island.decor.visible=false;
  }
  }else if(bell&&!fitting)island.tick(time,view,reduce);
  const alive=new Set();
  for(const [id,a] of Object.entries(units)){
   const pose=poses[id];
   const occluding=pose&&dot(toward,sub(pose.pos,look))>Math.max(span*.52,1.45);
   a.root.visible=!!pose&&(inspect?inspect===id:!occluding||!close||e?.actor===id||e?.attacker===id||e?.hits.includes(id));
   if(!a.root.visible)continue;
   alive.add(id);
   a.root.position.set(...pose.pos);a.root.rotation.y=pose.yaw;
   animate(a,time,e,t,{...pose,reduce});
  }
  const weather=e?.kind==='weather'?smooth(.05,.85,t):0;
  const sea=mix(tide(s),tide(after),weather);
  u.sea.value=sea;u.tide.value=clamp(sea/.335);
  const late=a=>a.boss?(sky(a).fog?.65:sky(a).storm?.54:.32):sky(a).fog?.76:sky(a).storm?.66:0;
  u.night.value=mix(late(s),late(after),weather);
  u.veil.value=mix(sky(s).fog?.63:0,sky(after).fog?.63:0,weather)*(bell?.5:1);
  u.wake.value.set(poses.mara.pos[0],poses.mara.pos[2]);
  u.energy.value.set(0,0,0);u.spell.value.set(0,0,0);
  // Fade in the close lens through the same range on both legs of a
  // camera move. A binary switch made the background blink into blur.
  u.hit.value=0;u.focus.value=mix(.235,.54,smooth(6.2,4.28,span));
  u.beacon.value=(active.result==='win'?1.91:.84)+.08*sin(4*time);
  if(bell){
   u.flame.value.set(4.68,1.66,1.414);
   u.beacon.value=.75+.067*sin(time*6.33);
  }
  let propStatus='';
  if(road&&!fitting){
   propStatus=island.tick(time,view,reduce,active,inspect?poses[inspect]?.pos:null);
   const dusk=island.dusk??{ford:.015,ferry:.855,archive:.31,kiln:.25,gate:.16}[road.id];
   u.night.value=Math.max(dusk,u.night.value);
   if(road.id==='ferry')u.veil.value=Math.max(.16,u.veil.value*.77);
  }
  if(active.light){
   u.spell.value.set(...shift(poses.mara.pos,0,1.46));u.energy.value.set(.82,.43,.115);
  }
  if(active.ice!==s.ice)for(const [id,pose] of Object.entries(poses)){
   if(!units[id])continue;
   const here=people(s).find(v=>v.id===id).at;
   if(!active.ice[here]&&!s.ice[here])continue;
   const delta=place(active,here)[1]-place(s,here)[1];
   units[id].root.position.y+=delta*smooth(.42,.55,t);
  }
  if(fitting){u.night.value=.07;u.veil.value=0;u.tide.value=0;u.energy.value.set(.31,.185,.046);u.spell.value.set(1.11,4.52,-2.34)}
  art.place(art.camera,look,span,yaw,pitch);
  grid.update(vm,time);
  falls?.(time,reduce);
  for(const update of effects)update(active,e,t,time,reduce,poses,view);
  const vis=(fitting?JSON.stringify(vm.trial||vm.profile):'')+(road?propStatus:bell?active.foes.map(a=>+!!a.hp).join(''):[island.arch,island.tree,island.bell,island.decor].map(o=>+o.visible).join(''))+[...alive].join('');
  const refresh=lastVis!==vis||lastWeather!==active.turn;
  art.draw({...view,time,moving:!!e&&!reduce,redraw:refresh});
  lastVis=vis;lastWeather=active.turn;
  return {view,poses,active};
 }
 return {draw,resize,prepareAllies,focus,art,units,island,effects,giant,tacticalView,pick:(vm,x,y,strict)=>grid.pick(vm,x,y,view,strict,giant),get view(){return view}};
}
