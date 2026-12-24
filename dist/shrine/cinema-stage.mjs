import * as T from './vendor/three.module.min.js';
import {qualityMode} from './resolution.mjs';
import {makePaint} from './lacquer.mjs';
import {axes} from './director.mjs';
import {add,sub,mul,lerp,mix,clamp,smooth,shift,sin,cos,dot} from './forge.mjs';
import {makeCast} from './cinema-cast.mjs';
import {optics} from './cinema-optics.mjs';
import {isV5} from '../v5/film/edition.mjs';

const dusk={glassfen:.1,ford:.047,ferry:.847,archive:.316,kiln:.289,gate:.236,bell:.498,thresh:.358};
const giantSockets=new Set(['halo','hammer','censer','heart','flame','face','drum']);
const twist=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t;
const cancelled=signal=>signal?.aborted;

// Keep the field and the figures in this WebGL context. It has no grid,
// tactical state, victory callback, save or dependency on the active battle.
async function set(art,reel){
 const id=reel.battle;
 if(reel.act===3)return (await import('../varda/film-stage.mjs')).vardaStage(art,reel);
 if(id==='bell'||id==='thresh'){
  const [board,room,rig]=id==='bell'?await Promise.all([
   import('./basilica-board.mjs'),import('./basilica.mjs'),import('./colossus.mjs')
  ]):await Promise.all([
   import('./thresher-board.mjs'),import('./thresher-island.mjs'),import('./thresher-rig.mjs')
  ]);
  return {board,island:room.buildBasilica(art,board.field),giant:rig.colossus(art)};
 }
 if(id==='glassfen'){
  const [board,{buildIsland},{waterfalls}]=await Promise.all([
   import('./glassfen-board.mjs'),import('./island.mjs'),import('./falls.mjs')
  ]);
  const island=buildIsland(art),falls=waterfalls(art);
  island.tick=(time,view,reduce)=>{
   const {toward}=axes(view.yaw,view.pitch);
   const nearby=view.span<5.35;
   const inFront=p=>dot(toward,sub(p,view.look))>(nearby?.7:3.34);
   island.arch.visible=!inFront([2.6,2.4,-3.96]);
   island.bell.visible=!inFront([-1.85,2.23,-2.62]);
   island.tree.visible=!inFront([-5.3,1.53,-.01]);
   island.decor.visible=!nearby||view.look[0]>3.48;
   falls(time,reduce);
  };
  return {board,island};
 }
 if(reel.act===2){
  const [{winterBoard},{buildWinter}]=await Promise.all([import('./winter-boards.mjs'),import('./winter-islands.mjs')]);
  const board=winterBoard(id);
  return {board,island:buildWinter(art,board)};
 }
 const [{roadBoard},{buildRoad},decor]=await Promise.all([
  import('./road-board.mjs'),import('./road-islands.mjs'),
  id==='ford'?import('./road-ford.mjs'):id==='ferry'?import('./road-ferry.mjs'):
   id==='archive'?import('./road-archive.mjs'):import('./road-heights.mjs')
 ]);
 const board=roadBoard(id);
 return {board,island:buildRoad(art,board,decor[id]??decor.heights)};
}

export function cameraAt(shot,t,ratio,locate,short=false){
 const a=shot.from,b=shot.to??a;
 const u=mix(t,smooth(0,1,t),.73);
 const aim=f=>shift(locate(f[0]),0,f[1]);
 const focus=lerp(aim(a),aim(b),u);
 const yaw=twist(a[3],b[3],u),pitch=mix(a[4],b[4],u);
 const {right,up}=axes(yaw,pitch);
 const width=Math.exp(mix(Math.log(a[2]),Math.log(b[2]),u));
 // A 16:9 master. Tall screens retain faces and the architecture above
 // them. Wide phones get a little more space for the lower caption line.
 const portrait=1-smooth(.59,1.53,ratio);
 const span=width*Math.max(shot.fit??.54,ratio*.5625)*(short?1.09:1);
 const x=mix(a[5]??0,b[5]??0,u)*(1-portrait*.72);
 const y=shot.caption?(short?.119:.084):.028;
 const look=add(add(focus,mul(right,-span*x)),mul(up,-y*span/ratio));
 return {look,yaw,pitch,span,width};
}
export function machineAt(giant,reel,shot,time,t,impact){
 if(!giant)return;
 const ruin=shot.machine==='ruin';
 giant.root.visible=reel.phase==='in'||ruin;
 if(!giant.root.visible)return;
 giant.root.position.set(0,0,0);
 const parts=ruin?{hammer:{hp:0},censer:{hp:0},halo:{hp:0},heart:{hp:0}}:{};
 // Replay the final break, then follow the shell sinking into the floor.
 // The combat rig's ruin pose starts after its detachable parts have gone.
 const fracture=ruin&&t<.42;
 const event=fracture?{kind:'strike',broken:['halo','heart'],hits:['halo','heart']}:{kind:shot.machine,target:impact};
 const beat=!ruin?t:fracture?mix(.33,1,t/.42):(t-.42)/.58;
 giant.update({parts,time,t:beat,event});
 if(shot.machine==='rise')giant.root.position.y=-3.27*(1-smooth(0,.84,t));
}
function release(art){
 const all=new Set();
 art.stage.traverse(object=>{
  if(object.geometry)all.add(object.geometry);
  if(!object.material)return;
  const mat=object.material;
  if(all.has(mat))return;
  all.add(mat);
  for(const u of Object.values(mat.uniforms||{}))if(u.value?.isTexture)all.add(u.value);
 });
 for(const resource of all)resource.dispose();
 art.gl.dispose();art.gl.forceContextLoss();
}

export async function makeFilmStage(canvas,reel,{prefs={},profile,reduce=false,signal}={}){
 const finishLayer=reel.act===3?(await import('../varda/land-finish.mjs')).courtFinish:'';
 const art=await makePaint(canvas,finishLayer);
 let lens,disposed=false;
 function dispose(){
  if(disposed)return;
  disposed=true;lens?.dispose();release(art);
 }
 try{
  if(cancelled(signal)){dispose();return}
  // V5 films stand on the painted tabletop of their own battle.
  const table=isV5()&&art.illumination?await import('../v5/film/table.mjs'):null;
  const field=!table?null:reel.act===3?(await import('../varda/maps.mjs')).board(reel.battle):
    reel.battle==='glassfen'?null:(await import('../v2/acts/boards.mjs')).campaignBoard(reel.battle);
  if(table)await table.tabletop(art,field,reel.act===3?'varda':reel.battle==='glassfen'?'glassfen':'campaign');
  const {board,island,giant}=await set(art,reel);
  if(cancelled(signal)){dispose();return}
  const active={turn:1,held:0,foes:[{hp:1}],bells:[],seals:[],stock:3,braked:false,result:null,ice:{},fire:{}};
  const scenery=reel.act<3&&reel.battle!=='glassfen'?table?.valley(art,{board:field,island,state:active}):null;
  // The players arrive after the set is dressed, so it rounds none of them.
  const repaint=table?.dress(art,{act:reel.act,battle:reel.battle,board:field,floor:island.floor,rehearse(){
   const view={look:[0,0,0],yaw:.6,pitch:.5,span:12};
   for(const time of [1,1.37]){
    for(const shot of reel.shots)island.tick(time,view,false,active,shot,.5);
    scenery?.(time,view,false);
   }
  }});
  const cast=await makeCast(art,reel,board,profile);
  if(cancelled(signal)){dispose();return}
  const props=giant?(await import('./cinema-relics.mjs')).relics(art,reel,cast.crew):null;
  table?.dye(Object.values(cast.crew));
  repaint?.();
  lens=optics(art,reel);
  const performed=isV5()?await import('../v5/film/camera.mjs'):null;
  const {u}=art;
  // The rescued ledger belongs on the entrance step. Move the real prop,
  // keeping its eighteen lines and the raised enamel seal for the insert.
  const coda=reel.act===1&&reel.phase==='out'&&!giant;
  const ledger=coda&&reel.battle==='archive'&&art.solids.getObjectByName('Flood ledger · '+board.goal);
  if(coda){
   active.result='win';active.foes=[];
   if(ledger){active.ledger=true;art.solids.add(ledger)}
   if(reel.battle==='gate')active.held=2;
   // Anchor the lantern and boat timers to the start, even on a seek.
   if(reel.battle==='ferry')island.tick(2.18,{look:[-3,1,-2],yaw:0,pitch:.24,span:6},reduce,active);
  }
  // A northern ending visits the field after the player's choice. The mill
  // has stopped, the convoy has arrived and both signal fires are alight.
  if(reel.act===2&&reel.phase==='out'&&!giant){
   active.result='win';active.foes=[];
   if(reel.battle==='mill')active.braked=true;
   if(reel.battle==='gorge')active.lit=board.goals;
   if(reel.battle==='saltroad')active.wagon=board.convoy.length-1;
   if(reel.battle==='honey')active.hives=['C5','G2'];
  }
  const dispatch=art.solids.getObjectByName('Misfiled dispatch');
  const impact=reel.battle==='bell'?[-1.46,.482,1.57]:[.06,.159,.3];
  let aspect=1,short=false,lastShot,lastTime=-Infinity;
  function resize(w,h){
   if(disposed||w<1||h<1)return;
   aspect=w/h;short=h<506;
   art.resize(w,h,1,qualityMode(prefs.quality));
  }
  function draw(shot,progress){
   if(disposed)return;
   // A reduced-motion cut holds the most legible beat of the gesture.
   // In particular, keep the page on both completed signatures.
   const t=reduce?(shot.event==='release'?1:{sign:.995,ascend:.82,sink:.71}[shot.relic]??.53):clamp(progress);
   const time=shot.start+t*shot.duration+2.18;
   const poses=cast.update(shot,t,time,reduce);
   machineAt(giant,reel,shot,time,t,impact);
   const lightTime=shot.relic==='watch'?.965:['page','sign','dawn'].includes(shot.relic)?.087:undefined;
   u.night.value=lightTime??island.dusk??dusk[reel.battle]??.22;
   u.veil.value=reel.battle==='ferry'?.168:shot.relic==='warning'?.20:.022;
   u.sea.value=reel.battle==='bell'?.147:0;u.tide.value=0;
   const lead=poses.mara?.pos;
   u.wake.value.set(lead?.[0]??-50,lead?.[2]??-50);
   u.beacon.value=.88+.093*sin(time*4.52);
   if(giant)u.flame.value.set(...(reel.battle==='bell'?[4.68,1.66,1.414]:[3.77,2.67,-1.018]));
   const anchors={water:[0,u.sea.value,0],impact,...island.anchors,...props?.update(shot,t,time)};
   const where=key=>{
    if(poses[key])return poses[key].pos;
    if(anchors[key])return anchors[key];
    if(giantSockets.has(key))return giant.anchor(key);
    if(key==='dispatch')return dispatch.getWorldPosition(new T.Vector3()).toArray();
    return cast.mark(key);
   };
   const tracking=shot.from[0]==='dispatch'||shot.to?.[0]==='dispatch';
   // Set the mill in motion before pulling focus onto the rotating letter.
   if(tracking)island.tick(time,{look:[0,1,-5],yaw:0,pitch:.1,span:3},reduce,active);
   let framed=cameraAt(performed?performed.reframe(reel.id,shot):shot,t,aspect,where,short);
   // The first shot shows the whole model before it moves in.
   if(table&&!reduce&&shot.index===0)framed=table.reveal(art,framed,aspect,progress);
   const view=performed?performed.breathe(framed,{time,local:t*shot.duration,reduce}):framed;
   if(coda&&reel.battle==='kiln')active.seals=board.goals.slice(0,shot.index);
   island.tick(time,view,reduce,active,shot,t);
   scenery?.(time,view,reduce);
   if(ledger){
    ledger.visible=true;
    ledger.position.set(0,board.cell(board.home).y+.069,4);
    ledger.rotation.x=-Math.PI/2;
   }
   if(tracking)dispatch.parent.parent.visible=true;
   u.focus.value=.34;
   const toward=axes(view.yaw,view.pitch).toward;
   const source=shot.ring?where(shot.ring):null;
   const pulse=source?Math.exp(-((t-.467)**2)/.021):0;
   u.hit.value=reduce?0:pulse*.28;
   // A narrow key follows close actors and turns into a pool of fire
   // along the water when the crown or the machine comes awake.
   if(source&&pulse>.091){
    u.spell.value.set(...shift(source,0,.2,.26));
    u.energy.value.set(.82*pulse,.427*pulse,.093*pulse);
   }else{
    u.spell.value.set(...shift(add(view.look,mul(toward,.56)),.136,.52,.06));
    const key=(1-smooth(2,7,view.width))*.204;
    u.energy.value.set(key,key*.613,key*.25);
   }
   if(shot.relic==='watch')u.flame.value.set(-.51,1.13,3.69);
   // Restrict only the visible camera. Shadows and water reflections are
   // drawn from the complete set on the far side of the crop.
   const seaEdge=(u.sea.value-view.look[1]+view.span*.5*cos(view.pitch)/aspect)/Math.max(.01,sin(view.pitch));
   const near=shot.clip??Math.max(.66,view.width*.465,seaEdge+.02,island.foreground?.(shot,view,toward,poses)??0);
   art.camera.near=Math.max(.1,27-near);
   u.depthRange.value=art.camera.far-art.camera.near;
   lens.before(shot,t,view,time,source,reduce);
   // Shadow and reflection caches normally advance with the clock.
   // Seeking backwards within a shot must also refresh both passes.
   art.draw({...view,time,redraw:shot!==lastShot||time<lastTime,afterDraw:lens.after});
   lastShot=shot;lastTime=time;
  }
  return {resize,draw,dispose};
 }catch(error){dispose();throw error}
}
