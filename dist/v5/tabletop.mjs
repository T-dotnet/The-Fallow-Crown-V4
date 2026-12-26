// The same orthographic camera, rules, HUD and save as the 3D game. Only
// the miniature changes when a browser cannot create a WebGL2 context.
import {board,cells,cell,rules,mapId,lantern,contextActions} from '../v2/edition.mjs';
import {fieldPreview} from '../v3/command/inlay.mjs';
import {screenPoint,readSquare} from '../v2/framing.mjs';
import {line,oval,gilt,plate,shade,square,prepare,landscape} from './tabletop-ground.mjs';
import {unitPortrait} from '../shrine/portraits.mjs';
import {lerp} from '../shrine/forge.mjs';
import {v4bPaint,originalBattleMaps} from './graphics.mjs';

import {bitePose} from '../siege/fields/bloom-motion.mjs';
import {corolla,leafBlade,gardenMark} from '../siege/fields/bloom-table.mjs';

const garden=board.dungeon?.diorama==='bloom';
const gold='#ffdc82',coral='#ff7048',teal='#67ffdf',ink='#071721';

function inlays(g,project,s,sea,state,mode,target,field,threats,lines){
 const goals=field?.objectives||new Set(rules.stations?.(state)??rules.objectiveTiles?.(state)??[]);
 const route=field?.path||[];
 const weight=Math.max(1,s*.038);
 const roots=garden?state.intents?.find(e=>e.name==='Spiked roots')?.tiles:null;
 const cloud=garden?state.intents?.find(e=>e.name==='Toxic pollen')?.tiles:null;
 for(const a of cells){
  const {id,x,z,kind}=a,ready=field?.legal.has(id),tip=target===id,hit=field?.area.has(id);
  if(state.broken.includes(id)&&!(ready&&mode==='repair')&&!hit)continue;
  const y=Math.max(sea,a.y)+.047;
  const [px,py]=project([x,y,z]),points=square(project,a,y,.433);
  if(state.ice?.[id])plate(g,points,'#a3edffbb','#d5fcff');
  if(state.fire?.[id])plate(g,points,'#ff5a14ba','#ffda45');
  if(state.steam?.[id])oval(g,px,py,s*.39,s*.23,'#f4fbff9e');
  const bell=kind==='bell'&&!state.bells?.includes(id);
  if(goals.has(id)||bell||kind==='rune'&&!state.channelled||kind==='beacon'&&!state.beacon){
   const c=kind==='rune'?teal:gold;
   oval(g,px,py,s*.32,s*.21,'#112d35',c,weight*.76);
   gilt(g,px,py,s*.21,c);
  }
  if(!field)continue;
  const reachable=field.direct.has(id)&&field.enemies.has(id);
  if(ready||tip||hit||reachable){
   const helping=field.support||field.aid.has(id),travel=mode==='move'||mode==='jump';
   const c=helping?teal:hit||reachable?coral:tip?gold:travel?teal:coral;
   plate(g,points,c+(hit?'94':tip?'9c':'57'),tip?gold:c,weight*(tip?1.8:1));
   if(hit)plate(g,square(project,a,y,.34),null,helping?teal:'#ffefab',weight);
  }else if(lines)plate(g,points,null,'#fff0c74f',.69);
  const danger=threats&&field.warning(id);
  if(danger&&(roots?.includes(id)||cloud?.includes(id))){
   gardenMark(g,px,py,s,roots?.includes(id));
   if(danger>1)plate(g,points,null,'#c33323',weight);
  }else if(danger){
   plate(g,square(project,a,y,.37),'#e738302e','#c33323',weight);
   for(const i of [0,1])line(g,[points[i],points[i+2]],'#a71611',weight);
   if(danger>1)plate(g,square(project,a,y,.28),null,'#ffb46c',weight);
  }
 }
 if(route.length>1){
  const points=route.map(id=>{
   const a=cell(id);return project([a.x,Math.max(a.y,sea)+.1,a.z]);
  });
  line(g,points,ink,weight*3.4);line(g,points,gold,weight*1.75);
  for(const p of points)oval(g,...p,weight*1.75,weight*1.75,gold,ink);
  const [x,y]=points.at(-1);
  oval(g,x,y,s*.19,s*.14,ink,gold,weight);
  gilt(g,x,y,s*.135);
 }
}

function counter(g,[x,y],s,u,active,image,mark,closed){
 const boss=u.id==='boss'||u.id==='knight',lily=u.body==='gulletLily';
 const leaf=u.body==='westLeaf'||u.body==='eastLeaf';
 const r=Math.max(6,s*(lily?1.21:leaf?.55:boss?.49:.359));
 const c=u.side==='enemy'?coral:u.side==='hero'?teal:gold;
 const cy=y-r*(lily?1.76:1.3);
 oval(g,x,y,r*1.18,r*.48,'#06151ecd',active?gold:c,active||mark?2:1);
 if(mark){
  const reach=r*1.45;
  oval(g,x,y,reach,r*.68,null,ink,3);
  oval(g,x,y,reach,r*.68,null,mark,1.6);
  for(const d of [-1,1])line(g,[[x+d*r*.95,y],[x+d*r*1.74,y]],mark,2);
 }
 if(lily){
  line(g,[[x,y],[x-s*.28,y-s],[x,cy]],'#3a4a18',s*.48);
  line(g,[[x,y],[x-s*.28,y-s],[x,cy]],'#97af29',s*.18);
  corolla(g,x,cy,s,closed);
  return [x,cy,1.82*s,1.96*s];
 }
 portrait(g,x,cy,r,u,image,c,active);
 if(active)gilt(g,x,y,r*.49);
 return [x,cy,r*1.1,r*1.1];
}
function portrait(g,x,cy,r,u,image,c,active){
 const rim=shade(g.createLinearGradient(x,cy-r,x,cy+r),'#fff9c1','#a56b2d',gold,'#652705');
 oval(g,x,cy,r*1.07,r*1.07,active?gold:rim,ink,1.3);
 oval(g,x,cy,r*.91,r*.91,ink,c,Math.max(1,r*.1));
 if(image){
  g.save();g.clip();
  const dim=Math.min(image.width,image.height);
  g.drawImage(image,(image.width-dim)*.5,(image.height-dim)*.17,dim,dim,x-r,cy-r,r*2,r*2);
  g.restore();
 }else{
  g.fillStyle=c;g.font='bold '+Math.round(r*1.2)+'px Georgia';g.textAlign='center';
  g.fillText((u.name||u.id).slice(0,1).toUpperCase(),x,cy+r*.38);
 }
 if(u.guard||u.frozen)oval(g,x,cy,r*1.22,r*1.22,u.frozen?'#72bcfd9e':null,'#c4faff',2);
}
function pieces(g,project,s,sea,state,clip,reduce,depth,texture,field,counters){
 counters.clear();
 const event=clip?.event,t=reduce?1:clip?.progress??0;
 const point=id=>{
  const a=cell(id);return [a.x,Math.max(a.y,sea)+.09,a.z];
 };
 const eruption=garden&&event?.kind==='surge';
 const bite=garden?bitePose(state,event,t,reduce):null;
 const alive=state.units.filter(u=>u.hp&&u.id!==bite?.hero&&!u.swallowed&&!u.safe&&!u.yielded&&cell(u.at));
 if(garden)for(const leaf of alive.filter(u=>u.body==='westLeaf'||u.body==='eastLeaf')){
  leafBlade(g,project(point(board.goal)),project(point(leaf.at)),s);
 }
 // Draw ground hazards above the corolla but behind their victims.
 // A hero acting behind the flower also needs to stay visible.
 const layer=u=>eruption&&u.id==='mire'?-1:garden&&u.side==='hero'&&event?.actor===u.id?1:0;
 alive.sort((u,v)=>layer(u)-layer(v)||depth(cell(u.at))-depth(cell(v.at)));
 for(const u of alive){
  let p=point(u.at);
  if(event?.kind==='move'&&u.id===event.actor&&event.path?.length>1){
   const path=event.path,pos=t*(path.length-1),i=Math.min(Math.floor(pos),path.length-2);
   p=lerp(point(path[i]),point(path[i+1]),pos-i);
   p[1]+=.14*Math.sin((pos-i)*Math.PI);
  }
  const mark=field?.aid.has(u.at)?teal:field?.harm.has(u.at)?coral:
   field?.enemies.has(u.at)&&(field.direct.has(u.at)||field.legal.has(u.at)||field.area.has(u.at))?gold:null;
  counters.set(u.id,counter(g,project(p),s,u,state.active===u.id,texture.get(unitPortrait(u)),mark,bite?.closed));
  if(eruption&&u.id==='mire'){
   for(const id of event.tiles)gardenMark(g,...project(point(id)),s,event.name==='Spiked roots',reduce?1:Math.sin(t*Math.PI));
  }
 }
 // Each hazard erupts in place without a projectile between marks.
 if(eruption)return;
 if(bite?.hero){
  const hero=state.units.find(u=>u.id===bite.hero),maw=counters.get('mire');
  if(hero&&maw&&bite.inward<.97){
   const [x,y]=project(point(event.to)),k=bite.inward,r=Math.max(6,s*.359);
   const cy=y-1.3*r;
   portrait(g,x+(maw[0]-x)*k,cy+(maw[1]-cy)*k-s*.77*Math.sin(Math.PI*k),
    r*(1-.64*k),hero,texture.get(unitPortrait(hero)),teal,false);
  }
  return;
 }
 // A lily attack lists the first threatened tile as its destination.
 // Aim at the actual victim when the attack connects.
 const target=garden&&event?.kind==='attack'&&event.hits?.[0]?.at||event?.to;
 if(event&&!reduce&&event.kind!=='move'&&cell(target)){
  const to=project(point(target)),c=event.kind==='guard'?teal:gold;
  if(cell(event.from)&&event.from!==target){
   const a=project(point(event.from)),f=Math.min(1,2*t);
   line(g,[a,[a[0]+(to[0]-a[0])*f,a[1]+(to[1]-a[1])*f-s*.21]],c,Math.max(1,s*.058));
  }
  g.globalAlpha=1-t;
  oval(g,...to,s*t,s*t*.57,null,c,Math.max(1,s*.07));
  g.globalAlpha=1;
 }
}

export function tabletop(canvas,state,step,redraw){
 const g=canvas.getContext('2d',{alpha:false});
 if(!g)throw Error('Canvas drawing is unavailable');
 canvas.dataset.renderer='canvas';
 step('paint');
 const cache=canvas.ownerDocument.createElement('canvas');
 const bg=cache.getContext('2d',{alpha:false});
 const texture=new Map();
 let w,h,density,view,last='',disposed=false,preview;
 const sea={value:.032},camera={left:-1,right:1};
 const project=p=>screenPoint(p,view,w,h);
 // Let the labels avoid the real portrait radius at every zoom.
 const art={u:{sea},camera,project,counters:new Map()};
 const pick=(x,y,state,legal=[])=>{
  if(garden){
   const heart=art.counters.get('mire');
   if(heart&&(!legal.length||legal.includes(board.goal))&&Math.hypot(x-heart[0],y-heart[1])<heart[2])return board.goal;
   state={...state,units:state.units.filter(u=>!u.swallowed)};
  }
  return readSquare(project,x,y,sea.value,state,legal);
 };
 // The scans and portraits are decoration. A slow or unavailable pack
 // must never block the first turn or make a unit disappear.
 function load(src){
  if(!src||texture.has(src))return;
  texture.set(src,null);
  const picture=new Image();
  picture.onload=()=>{if(!disposed){texture.set(src,picture);last='';redraw()}};
  picture.src=src;
 }
 prepare(load);
 step('cast');
 for(const u of state.units)load(unitPortrait(u));
 function resize(width,height,q=1,quality){
  w=width;h=height;
  density=quality==='low'?1:Math.min(2,devicePixelRatio||1)*q;
  canvas.width=cache.width=Math.round(w*density);
  canvas.height=cache.height=Math.round(h*density);
  for(const ctx of [g,bg]){
   ctx.setTransform(density,0,0,density,0,0);
   ctx.lineJoin='round';ctx.lineCap='round';
  }
  last='';
 }
 function draw({state,view:current,clip,mode='',target='',clean=false,reduce=false,threats=true,lines=true}){
  view=current;camera.left=-view.span*.5;camera.right=-camera.left;
  const s=w/view.span;
  const tide=clip?.event.kind==='tide'?clip.event.tide:state.tide;
  sea.value=mapId==='choir'?(tide===2?.19:.02):board.seaLevels?.[tide]??.032;
  const depth=a=>a.x*Math.sin(view.yaw)+a.z*Math.cos(view.yaw);
  const key=[...view.look,view.yaw,view.pitch,view.span,sea.value,v4bPaint.value,originalBattleMaps.value,...state.broken].join();
  if(key!==last){
   landscape(bg,w,h,project,s,sea.value,texture,view,state,depth);
   last=key;
  }
  g.drawImage(cache,0,0,w,h);
  for(const u of state.units)load(unitPortrait(u));
  // Resolving a spell on every frame would make a slow device slower.
  // A camera change only moves the existing marks on screen.
  const visible=!clean&&!clip&&!state.result;
  if(visible&&(preview?.state!==state||preview.mode!==mode||preview.target!==target)){
   preview={state,mode,target,field:fieldPreview(board,rules,{lantern,contextActions},state,mode,target)};
  }
  const field=visible?preview.field:null;
  inlays(g,project,s,sea.value,state,mode,target,field,threats,lines);
  pieces(g,project,s,sea.value,state,clip,reduce,depth,texture,field,art.counters);
 }
 step('effects');
 function dispose(){disposed=true;texture.clear();cache.width=cache.height=0}
 return {art,draw,resize,dispose,pick,cast:{},summonView:(s,e,t,ratio,base)=>base};
}
