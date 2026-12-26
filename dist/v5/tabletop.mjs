// The same orthographic camera, rules, HUD and save as the 3D game. Only
// the miniature changes when a browser cannot create a WebGL2 context.
import {board,cells,cell,rules,mapId} from '../v2/edition.mjs';
import {screenPoint,readSquare} from '../v2/framing.mjs';
import {line,oval,gilt,plate,shade,square,prepare,landscape} from './tabletop-ground.mjs';
import {unitPortrait} from '../shrine/portraits.mjs';
import {lerp} from '../shrine/forge.mjs';
import {v4bPaint} from './graphics.mjs';

const gold='#ffdc82',coral='#ff7048',teal='#67ffdf',ink='#071721';

function inlays(g,project,s,sea,state,mode,target,clean,threats,lines){
 const legal=new Set(!clean&&mode?rules.targets(state,mode):[]);
 const dangers=!clean&&threats?rules.danger(state):{};
 const goals=new Set(rules.stations?.(state)??rules.objectiveTiles?.(state)??[]);
 const route=mode==='move'&&legal.has(target)?rules.path(state,target):[];
 const weight=Math.max(1,s*.038);
 for(const a of cells){
  const {id,x,z,kind}=a,ready=legal.has(id),tip=target===id;
  if(state.broken.includes(id)&&!(ready&&mode==='repair'))continue;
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
  if(clean)continue;
  if(ready||tip){
   const c=tip?gold:mode==='move'?teal:coral;
   plate(g,points,c+(tip?'9c':'57'),c,weight*(tip?1.8:1));
  }else if(lines)plate(g,points,null,'#fff0c74f',.69);
  if(dangers[id]){
   plate(g,square(project,a,y,.37),'#e738302e','#e7281f',weight);
   for(const i of [0,1])line(g,[points[i],points[i+2]],'#b62015',weight);
  }
 }
 if(route.length>1){
  const points=route.map(id=>{
   const a=cell(id);return project([a.x,Math.max(a.y,sea)+.1,a.z]);
  });
  line(g,points,ink,weight*2.66);line(g,points,teal,weight*1.45);
  for(const p of points)oval(g,...p,weight*1.68,weight*1.68,teal,ink);
 }
}

function counter(g,[x,y],s,u,active,image){
 const boss=u.id==='boss'||u.id==='knight',r=Math.max(6,s*(boss?.49:.359));
 const c=u.side==='enemy'?coral:u.side==='hero'?teal:gold;
 const cy=y-r*1.3;
 oval(g,x,y,r*1.18,r*.48,'#06151ecd',active?gold:c,active?2:1);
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
 if(active)gilt(g,x,y,r*.49);
}
function pieces(g,project,s,sea,state,clip,reduce,depth,texture){
 const event=clip?.event,t=reduce?1:clip?.progress??0;
 const point=id=>{
  const a=cell(id);return [a.x,Math.max(a.y,sea)+.09,a.z];
 };
 const alive=state.units.filter(u=>u.hp&&!u.safe&&!u.yielded&&cell(u.at));
 alive.sort((u,v)=>depth(cell(u.at))-depth(cell(v.at)));
 for(const u of alive){
  let p=point(u.at);
  if(event?.kind==='move'&&u.id===event.actor&&event.path?.length>1){
   const path=event.path,pos=t*(path.length-1),i=Math.min(Math.floor(pos),path.length-2);
   p=lerp(point(path[i]),point(path[i+1]),pos-i);
   p[1]+=.14*Math.sin((pos-i)*Math.PI);
  }
  counter(g,project(p),s,u,state.active===u.id,texture.get(unitPortrait(u)));
 }
 if(event&&!reduce&&event.kind!=='move'&&cell(event.to)){
  const to=project(point(event.to)),c=event.kind==='guard'?teal:gold;
  if(cell(event.from)&&event.from!==event.to){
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
 let w,h,density,view,last='',disposed=false;
 const sea={value:.032},camera={left:-1,right:1};
 const project=p=>screenPoint(p,view,w,h);
 const art={u:{sea},camera,project};
 const pick=(x,y,state,legal)=>readSquare(project,x,y,sea.value,state,legal);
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
  const key=[...view.look,view.yaw,view.pitch,view.span,sea.value,v4bPaint.value,...state.broken].join();
  if(key!==last){
   landscape(bg,w,h,project,s,sea.value,texture,view,state,depth);
   last=key;
  }
  g.drawImage(cache,0,0,w,h);
  for(const u of state.units)load(unitPortrait(u));
  inlays(g,project,s,sea.value,state,mode,target,clean||!!clip,threats,lines);
  pieces(g,project,s,sea.value,state,clip,reduce,depth,texture);
 }
 step('effects');
 function dispose(){disposed=true;texture.clear();cache.width=cache.height=0}
 return {art,draw,resize,dispose,pick,cast:{},summonView:(s,e,t,ratio,base)=>base};
}
