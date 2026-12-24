import {makePaint} from '../../shrine/lacquer.mjs';
import {sin,mix,smooth,shift,rgb,WOOD,METAL} from '../../shrine/forge.mjs';
import {board,rules} from '../edition.mjs';
import {company} from '../company.mjs';
import {skyline} from '../sanctuary-sky.mjs';
import {inlay} from '../glass.mjs';
import {hazards} from '../glassfen/tidal-hazards.mjs';
import {pose,impact,attack} from '../effects-motion.mjs';
import {makeEffects} from '../effects.mjs';
import {makeSummons} from '../effects-summons.mjs';
import {paintBox,gilt,foil,ice,wine} from '../effects-paint.mjs';
import {frameCourt,homeAngle,readSquare,model} from '../framing.mjs';

export const mainView=frameCourt(1280,800,{yaw:homeAngle,zoom:1,x:0,z:0});

// Preserve the distinct paint of each valley under the same gilded V2 sky.
const washes={
 ford:[.015,'ddc990','133841','398781'],ferry:[.855,'233452','112239','236686'],
 archive:[.31,'9db3c8','153450','5ea7af'],kiln:[.25,'cd9566','351b23','994630'],
 gate:[.16,'ba8968','242939','476376'],bell:[.32,'766572','0d2838','107377']
};
async function buildCourt(art,units){
 const {raw,id,winter,boss}=board;
 const wash=washes[id],{u}=art;
 if(wash){
  u.climate.value=1;
  u.horizon.value.set(...rgb(wash[1]));
  u.deepTint.value.set(...rgb(wash[2]));
  u.shoalTint.value.set(...rgb(wash[3]));
 }
 if(boss){
  const [island,rig,spells]=await (winter?
   Promise.all([import('../../shrine/thresher-island.mjs'),import('../../shrine/thresher-rig.mjs'),import('../../shrine/thresher-fx.mjs')]):
   Promise.all([import('../../shrine/basilica.mjs'),import('../../shrine/colossus.mjs'),import('../../shrine/bell-fx.mjs')]));
  const court=island.buildBasilica(art,raw.field),giant=rig.colossus(art);
  return {court,giant,special:spells.bellFX(art,units,giant)};
 }
 const [{enemy},{dressPatrol}]=await Promise.all([import('../glassfen/foes.mjs'),import('../../shrine/road-foes.mjs')]);
 for(const name of ['mire','extra','thorn'])units[name]=enemy(art,name);
 dressPatrol(art,units,raw);
 if(winter){
  const {buildWinter}=await import('../../shrine/winter-islands.mjs');
  return {court:buildWinter(art,raw)};
 }
 const {buildRoad}=await import('../../shrine/road-islands.mjs');
 const decorate=id==='ford'?(await import('../../shrine/road-ford.mjs')).ford:
  id==='ferry'?(await import('../../shrine/road-ferry.mjs')).ferry:
  id==='archive'?(await import('../../shrine/road-archive.mjs')).archive:
  (await import('../../shrine/road-heights.mjs')).heights;
 return {court:buildRoad(art,raw,decorate)};
}

// Cut the planks and their brass nails out of the existing single floor
// batch. Keep the piles and hanging ropes when a span drops into the water.
// The displacement is always sampled from rest, including after undo.
function timber(floor){
 if(!board.bridges.length)return ()=>{};
 const {position:p,surface}=floor.geometry.attributes;
 const decks=board.bridges.map(id=>({...board.cell(id),verts:[],depth:0}));
 for(let i=0;i<p.count;i+=3){
  const material=surface.getX(i);
  if(material!==WOOD&&material!==METAL)continue;
  const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3;
  const z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  const deck=decks.find(d=>Math.abs(x-d.x)<.495&&Math.abs(z-d.z)<.49);
  if(!deck)continue;
  if(Math.max(Math.abs(p.getY(i)-deck.y),Math.abs(p.getY(i+1)-deck.y),Math.abs(p.getY(i+2)-deck.y))<.14){
   for(let j=i;j<i+3;j++)deck.verts.push([j,p.getY(j)]);
  }
 }
 return (s,e,t,reduce)=>{
  for(const d of decks){
   let depth=+s.broken.includes(d.id);
   const k=reduce?+(t>=impact):smooth(.17,.83,t);
   if(e?.to===d.id&&e.kind==='break')depth=k;
   if(e?.to===d.id&&e.kind==='repair')depth=1-k;
   if(d.depth===depth)continue;
   d.depth=depth;
   for(const [i,y] of d.verts)p.setY(i,y-depth*(d.y+.4));
   p.needsUpdate=true;
  }
 };
}

// Read V2 objectives at the same time as combat. The cart, lamps, seals
// and gates remain scenery, with no second rules engine or separate save.
function scenery(s){
 const marks=s.bells;
 return {...s,turn:s.round,at:s.units[0].at,allies:s.units.filter(a=>a.side==='hero'&&a.id!=='mara'),
  foes:s.units.filter(a=>a.side==='enemy'),lit:marks,seals:marks,papers:marks,hives:marks,
  ledger:!!marks.length,wheel:marks[0],braked:!!marks.length,held:s.held??marks.length};
}
function seals(f,s,view,time,clean,clip,sea){
 f.begin(view);
 if(!board.boss&&!s.result){
  for(const id of rules.objectiveTiles(s)){
   const tile=board.cell(id);
   if(!tile)continue;
   const p=[tile.x,Math.max(tile.y,sea)+.071,tile.z];
   const breath=.5+.5*sin(time*2.6+tile.x);
   const alpha=clip?.event?.to===id&&clip.event.kind==='ring'?1-smooth(.2,.52,clip.progress):.88;
   const colour=board.winter?ice:gilt;
   f.medallion(p,.414,colour,alpha,.11*time);
   if(clean||s.units.some(a=>a.hp&&a.at===id))continue;
   const star=shift(p,0,.58+breath*.076);
   f.gem(shift(star,0,-.128),shift(star,0,.137),.079,wine,foil,alpha,time*.83);
   f.gleam(shift(star,0,.12),.117,foil,alpha*(.45+.54*breath));
   f.glow(star,.36,colour,.24*alpha);
  }
 }
 f.finish();
}

// The four organs belong to one rig. Its joints, combat hits, projectiles
// and picker use the same world anchors, even while the machine recoils.
function bossFrame(giant,state,e,t,time,reduce){
 const parts=Object.fromEntries(state.foes.map(a=>[a.id,a]));
 const hits=e?.hits||[];
 if(t>=impact)for(const h of hits)if(parts[h.id]&&h.hp!=null)parts[h.id]={...parts[h.id],hp:h.hp};
 const defeated=hits.filter(h=>h.dead).map(h=>h.id);
 // In the original rig "attack" denotes a reversed parry, whose target
 // is the defender's starting cell. V2 emits the counter as a second event.
 // The original sword and shield trails are anchored to Mara. Every
 // companion carries their own weapon, including Tovin's second shield.
 const action=attack(e);
 const kind=e?.kind==='win'?'ruin':e?.actor==='mara'?e.kind:
  ['strike','bash','riposte'].includes(action)?'companion':action;
 const event=e?{...e,kind,attack:undefined,
  target:board.point(e.to),hits:hits.filter(h=>h.damage).map(h=>h.id),broken:defeated,defeated,prior:true}:null;
 giant.update({parts,event,t,time,reduce});
 giant.root.updateMatrixWorld(true);
 return event;
}

export async function makeScene(canvas,state,step=()=>{}){
 const art=await makePaint(canvas),{u}=art;
 art.illumination?.stageBoard(art,model);
 step('paint');
 const units=company(art,state);
 const v3=globalThis.document?.documentElement?.dataset?.edition==='v3';
 const [{court,giant,special},sky,valleys,tailor,weather]=await Promise.all([
  buildCourt(art,units),skyline(art),v3?import('../../v3/valleys/scene.mjs'):null,
  v3?import('../../v3/glassfen/regalia.mjs'):null,v3?import('../../v3/weather-environment.mjs'):null
 ]);
 tailor?.regalia(art,units,state);
 art.illumination?.field(units,state,giant?.root);
 const valley=valleys?.buildValley(art,board,court);
 const air=weather?.makeAtmosphere(art,board);
 step('cast');
 const [summons]=await Promise.all([makeSummons(art,units,state,giant),...Object.values(units).map(a=>a.ready)]);
 const grid=inlay(art),effects=makeEffects(art),surface=hazards(art,board),marks=paintBox(art);
 step('effects');
 const planks=timber(court.floor),dusk=court.dusk??washes[board.id]?.[0]??.34;
 const anchor=id=>giant&&Object.hasOwn(board.raw.seats,id)?giant.anchor(id):undefined;
 let width=1,lens=mainView;
 function resize(w,h,q=1,mode){width=w;art.resize(w,h,q,mode)}
 function draw({state:s,mode='',target='',time=2.2,view=mainView,clip=null,reduce=false,clean=false,redraw=false,bare=false}){
  lens=view;
  const moment=reduce?2.45:time;
  const e=clip?.event,t=clip?.progress??1,state=scenery(s);
  const tide=e?.kind==='tide'?mix(board.seaLevels[s.tide],board.seaLevels[e.tide],reduce?1:smooth(.04,.83,t)):board.seaLevels[s.tide];
  u.focus.value=view.span<6?.32:.048;
  u.sea.value=tide;u.tide.value=tide/board.seaLevels[2];
  u.wake.value.set(-50,-50);
  u.night.value=dusk;
  u.veil.value=board.id==='ferry'?.16:.029;
  if(giant){
   u.flame.value.set(4.68,1.66,1.414);
   u.beacon.value=.75+.067*sin(moment*6.33);
  }
  court.tick(moment,view,reduce,state);
  planks(s,e,t,reduce);
  sky(valley?.tick(moment,view,reduce,state)??view);
  surface.tick(moment,reduce,s,clip);
  seals(marks,s,view,moment,clean,clip,tide);
  const event=giant&&bossFrame(giant,state,e,t,moment,reduce);
  const cast=giant?{...s,units:s.units.filter(a=>a.side==='hero')}:s;
  const sample=pose(units,cast,e,t,moment,reduce,u);
  const fx=giant&&e?{...clip,event:{...e,hits:e.hits.map(h=>({...h,anchor:anchor(h.id)}))}}:clip;
  effects.update(s,units,view,fx,reduce,sample,moment);
  if(special)special(state,event,t,moment,reduce,null,view);
  summons.update(s,e,t,moment,reduce,view);
  air?.(s,moment,view,reduce,clip);
  grid(s,mode,target,!!clip,clean);
  art.illumination?.turn(s,clip?.event,bare);
  art.draw({...view,time:moment,moving:!!clip,redraw});
 }
 function pick(x,y,state,legal=[]){
  let part,nearest=1;
  if(giant)for(const unit of state.units){
   if(!unit.hp||unit.side!=='enemy')continue;
   const [px,py]=art.project(anchor(unit.id));
   const radius=Math.max(16,width/lens.span*(unit.id==='halo'?.81:.646));
   const dist=Math.hypot(x-px,y-py)/radius;
   if(dist<nearest){nearest=dist;part=unit.at}
  }
  return readSquare(art.project,x,y,u.sea.value,state,legal,part);
 }
 return {draw,resize,art,units,pick,court,giant,anchor,effects,surface,summonView:summons.camera};
}
