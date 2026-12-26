import {campaign,board,cells,cell,glassfen,focusHeight,lantern} from './edition.mjs';
// Fit the marble court between the actual rails. Look and zoom always use
// CSS pixels. Device resolution, MSAA and render scale do not affect aiming.
import {clamp,sin,cos,smooth} from '../shrine/forge.mjs';
import {campaign3,isV4} from '../v3/routes.mjs';
import {valleyVista} from '../v3/valleys/vistas.mjs';
import {capitalVista} from '../v3/capital/vistas.mjs';

// A castle is wider than a hall. The closest view shows the same few tiles.
const broad=board.scale||1;
export const homeAngle=glassfen?-.367:-.092;
const profiles=isV4()?await import('../v4/scene/profile.mjs'):null;
export const model=profiles&&await profiles.profileFor(board,document.documentElement.dataset);
const plinth=model&&profiles.outline(.28,-.69,model);
export function frameCourt(w,h,cam,bounds={}){
 const portrait=w/h<.91,short=h<=510;
 const phoneShrine=portrait&&w<=535&&model?.id==='glassfen';
 const top=bounds.top??(w<=535?113:short?51:76);
 const bottom=bounds.bottom??(short?98:w<=535?138:145);
 const left=bounds.left??7,right=bounds.right??(w>535?49:7);
 const {yaw,zoom}=cam,turn=Math.abs(sin(yaw-homeAngle)),rear=smooth(.3,-.67,cos(yaw));
 const clock=board.id==='lastkey',canopy=board.id==='feast';
 const summit=campaign3()&&campaign&&!lantern&&board.revision!==1?
  capitalVista(board.id)??valleyVista(board.id):undefined;
 const vista=summit??bounds.vista??(typeof board.vista==='function'?board.vista(w,h):board.vista);
 const facade=!model&&(clock||canopy||vista)?smooth(.42,.92,cos(yaw)):0;
 let pitch=campaign?(portrait?.69:short?.423:.502-(clock?.036:.047)*facade)+.21*rear+turn*.14:glassfen?(portrait?.633:short?.331:.376)+.228*rear+turn*.174:(portrait?.735:short?.353:.393)+.199*rear+turn*.12;
 // Separate the crossing from the upper terraces on tall phones. Keep
 // the Low lens unchanged and let the height fit limit shorter views.
 const rise=phoneShrine?.163+.115*smooth(1.8,2.08,h/w):portrait?.163:model&&(campaign||!glassfen)?.101:.231;
 if(cam.tilt)pitch=Math.min(1.24,pitch+rise*cam.tilt);
 const c=cos(yaw),s=sin(yaw),cv=cos(pitch),sv=sin(pitch);
 const half=.44*(Math.abs(s)+Math.abs(c));
 let west=Infinity,east=-Infinity,high=-Infinity,low=Infinity;
 for(const {id,x,y,z} of cells){
  const px=x*c-z*s,py=y*cv-(x*s+z*c)*sv;
  west=Math.min(west,px-half);east=Math.max(east,px+half);
  high=Math.max(high,py+cv*(board.boss&&cell(id).kind==='boss'?3.15:glassfen?1.52:id==='G3'?2.08:1.47));
  low=Math.min(low,py-half*sv);
 }
 if(plinth)for(const [x,y,z] of plinth){
  const px=x*c-z*s,depth=x*s+z*c;
  west=Math.min(west,px);east=Math.max(east,px);
  high=Math.max(high,(.34+(model.lift??0))*cv-depth*sv);
  low=Math.min(low,y*cv-depth*sv);
 }
 // The gilded apse rises behind the playable ridge. Let its crown reach
 // into the clear space between the two HUD panels in the opening view.
 if(model&&(campaign||!glassfen)){
  high=Math.max(high,profiles.silhouette(model,c,s,cv,sv));
  // A bowsprit or branch may reach beyond the bevel of a field tray.
  if(model.fitPeaks)for(const [x,,z] of model.peaks){
   const px=x*c-z*s;
   west=Math.min(west,px-.22);east=Math.max(east,px+.22);
  }
 }else if(glassfen&&!campaign){
  const front=smooth(.28,.92,c),portraitLift=portrait?.99:short?.4:.81;
  const peak=5.08*cv-(2.02*s-3.68*c)*sv-(1-portraitLift)*.94*front;
  if(model){
   const room=bounds.vista&&!short?.85:0;
   high=Math.max(high,model.displayHeight(c,s,cv,sv)-room);
  }else high=Math.max(high,peak);
 }
 const head=model&&campaign?9:glassfen&&!campaign&&!portrait?short?-13:-21:short?9:portrait?13:24;
 const boxW=Math.max(w*.6,w-left-right),boxH=Math.max(68,h-top-bottom-head-3);
 // The shrine's bevel already clears the screen edge by the HUD inset.
 // Use its full width on phones for both the drawing and the hit test.
 const width=(east-west)*(model&&portrait&&!phoneShrine?1.12:1);
 const floor=Math.max(glassfen?(portrait?11.8:13.58):(portrait?13.85:15.26),width*w/boxW);
 if(facade){
  // Fit the dial or processional canopy in the clear gap between the
  // banners. Use any empty sky before changing map scale. Keep the whole
  // movement grid clear of the command rail at every camera angle.
  const [x,y,z]=vista||(clock?[2.337,7.914,-8.66]:[0,board.revision===1?5.78:7.3,-6.9]);
  const summit=y*cv-(x*s+z*c)*sv;
  // A side-mounted turn order leaves the centre clear on small screens too.
  const room=bounds.vista?Math.max(0,top+head-(short?6:15)):
   portrait||short?0:smooth(1060,1380,w)*Math.max(0,Math.min(top+head-15,.1*h));
  const clear=boxH*floor/w-(high-low);
  const spare=Math.max(0,clear);
  const lift=Math.max(0,summit-high-spare*.5-room*Math.max(floor/w,(high-low)/boxH));
  const pan=Math.min(spare,2*lift);
  high+=facade*(pan+(lift-pan*.5)/(1+room/boxH));
 }
 const base=Math.max(floor,(high-low)*w/boxH);
 const span=base/zoom,scale=base/w;
 const x=(east+west)*.5+(right-left)*.5*scale;
 const y=((high+low)*.5+(top+head-bottom-3)*.5*scale)/cv;
 return {look:[x*c+cam.x,y,-x*s+cam.z],yaw,pitch,span};
}
export function screenPoint(p,v,w,h){
 const x=p[0]-v.look[0],y=p[1]-v.look[1],z=p[2]-v.look[2];
 const u=x*cos(v.yaw)-z*sin(v.yaw);
 const height=y*cos(v.pitch)-(x*sin(v.yaw)+z*cos(v.yaw))*sin(v.pitch);
 return [w*.5+u*w/v.span,h*.5-height*w/v.span];
}
export function planePoint(px,py,y,v,w,h){
 const x=(px-w*.5)*v.span/w,up=(h*.5-py)*v.span/w;
 const depth=((y-v.look[1])*cos(v.pitch)-up)/sin(v.pitch);
 return [v.look[0]+x*cos(v.yaw)+depth*sin(v.yaw),v.look[2]-x*sin(v.yaw)+depth*cos(v.yaw)];
}
export function slide(cam,dx,dz){
 // Allow enough space behind the top stair to centre a standing figure
 // in a shallow landscape view, without losing the board during free pan.
 cam.x=clamp(cam.x+dx,-6.85,6.85);cam.z=clamp(cam.z+dz,-6.6,6.25);
}

// Keyboard arrows follow the image even after the court has been turned.
// Skip decorative holes without letting a highlight wrap onto the next row.
export function stepSquare(id,key,yaw){
 const q=cell(id);if(!q)return;
 const quarter=Math.round(yaw/(Math.PI/2));
 const c=Math.round(cos(quarter*Math.PI/2)),s=Math.round(sin(quarter*Math.PI/2));
 const direction={ArrowUp:[-s,-c],ArrowRight:[c,-s],ArrowDown:[s,c],ArrowLeft:[-c,s]}[key];
 if(!direction)return;
 const [dx,dz]=direction;
 return cells.filter(a=>(a.x-q.x)*dz===(a.z-q.z)*dx&&((a.x-q.x)*dx+(a.z-q.z)*dz)>0)
  .sort((a,b)=>(a.x-b.x)*dx+(a.z-b.z)*dz)[0]?.id;
}

// Pan in the projected axes, not the map axes. A fixed displacement in
// world space can push almost the entire shrine off a rotated phone screen.
// An overview leaves room for fine adjustments. Close views can reach both
// ends of the court, including the highest landing behind the HUD.
function settle(cam,size,bounds,dx=0,dz=0,v=frameCourt(...size,cam,bounds)){
 const [w,h]=size,area=safeRect(size,bounds);
 const c=cos(v.yaw),s=sin(v.yaw),sv=sin(v.pitch),cv=cos(v.pitch);
 const reach=.067+.53*smooth(.85,1.97,cam.zoom);
 const width=Math.max(80,area.right-area.left)*v.span/w;
 const height=Math.max(80,area.bottom-area.top)*v.span/w;
 const x=cam.x+dx,z=cam.z+dz;
 let across=clamp(x*c-z*s,-width*cam.zoom*reach,width*cam.zoom*reach);
 let down=clamp((x*s+z*c)*sv,-height*cam.zoom*reach,height*cam.zoom*reach);
 if(cam.zoom>1.25){
  // The bounding rectangle includes empty corners, especially at 45°.
  // Keep at least one actual tread near the centre of the free viewport.
  const cx=(v.look[0]-cam.x)*c-(v.look[2]-cam.z)*s+(area.x-w*.5)*v.span/w+across;
  const cy=-v.look[1]*cv+(area.y-h*.5)*v.span/w+down;
  let best=Infinity,du=0,dv=0;
  for(const a of cells){
   if(a.kind==='water')continue;
   const u=a.x*c-a.z*s-cx;
   const depth=(a.x*s+a.z*c)*sv-(a.y+.56)*cv-cy;
   const ex=u-clamp(u,-width*.16,width*.16);
   const ey=depth-clamp(depth,-height*.19,height*.19);
   const d=ex*ex+ey*ey;
   if(d<best){best=d;du=ex;dv=ey}
   if(!d)break;
  }
  across+=du;down+=dv;
 }
 cam.x=across*c+down*s/sv;
 cam.z=-across*s+down*c/sv;
}

export function panCourt(cam,size,bounds,dx,dy){
 const v=frameCourt(...size,cam,bounds);
 const scale=v.span/size[0],c=cos(cam.yaw),s=sin(cam.yaw),dz=dy/sin(v.pitch);
 settle(cam,size,bounds,-scale*(dx*c+dz*s),-scale*(-dx*s+dz*c),v);
}

// Hold the same physical point under the pinch centre. Applying translation
// and magnification together also covers two fingers moving in parallel.
export function zoomCourt(cam,size,bounds,factor,level,from,to=from){
 const prev=frameCourt(...size,cam,bounds);
 cam.zoom=clamp(cam.zoom*factor,.72,3.35*broad);
 if(!from)return settle(cam,size,bounds);
 const [x,z]=planePoint(from.x,from.y,level,prev,...size);
 const view=frameCourt(...size,cam,bounds);
 const [tx,tz]=planePoint(to.x,to.y,level,view,...size);
 settle(cam,size,bounds,x-tx,z-tz,view);
}

function safeRect([w,h],bounds){
 const left=bounds.left||0,right=w-(bounds.right||0),top=bounds.top||0,bottom=h-(bounds.bottom||0);
 return {left,right,top,bottom,x:(left+right)*.5,y:(top+bottom)*.5};
}

export function turnCourt(cam,size,bounds,angle,focus){
 if(focus){
  cam.yaw+=angle;
  return frameSquare(cam,size,bounds,focus.id,focus.sea,focus.height,true);
 }
 const {x,y}=safeRect(size,bounds);
 const prev=frameCourt(...size,cam,bounds);
 const [gx,gz]=planePoint(x,y,.62,prev,...size);
 cam.yaw+=angle;
 if(cam.zoom<=1&&cam.x===0&&cam.z===0)return;
 const view=frameCourt(...size,cam,bounds);
 // Keep the scale of a close-up steady as the long axis crosses the
 // screen. At overview distance, retain the full-board fit at each yaw.
 if(cam.zoom>1.09){
  const base=view.span*cam.zoom;
  cam.zoom=clamp(base/prev.span,1.09,3.35*broad);
  view.span=base/cam.zoom;
 }
 const [tx,tz]=planePoint(x,y,.62,view,...size);
 settle(cam,size,bounds,gx-tx,gz-tz,view);
}

// Keep an inspected square and the standing figure inside the free area
// between the HUD rails. Merely changing selection preserves the zoom.
// A number in place of true asks for that exact zoom.
export function frameSquare(cam,size,bounds,id,sea,height=0,focus=false){
 const q=cell(id);if(!q)return false;
 const area=safeRect(size,bounds),w=size[0];
 const room=Math.max(80,area.bottom-area.top);
 const y=Math.max(q.y,sea)+.047;
 if(focus){
  const base=frameCourt(...size,{...cam,zoom:1},bounds);
  const desired=Math.min((area.right-area.left)/5.68,room/3.34);
  cam.zoom=focus===true?clamp(desired*base.span/w,1.31,2.77*broad):focus;
 }
 const v=frameCourt(...size,cam,bounds);
 const [px,py]=screenPoint([q.x,y,q.z],v,...size);
 const unit=w/v.span,tall=height*cos(v.pitch)*unit;
 const margin=clamp(unit*.34,9,24);
 if(!focus&&px>=area.left+margin&&px<=area.right-margin&&
  py>=area.top+Math.min(room*.8,tall+margin)&&py<=area.bottom-margin)return false;
 const [x,z]=planePoint(area.x,area.y+Math.min(room*.299,tall*.433),y,v,...size);
 if(focus){cam.x+=q.x-x;cam.z+=q.z-z}
 else settle(cam,size,bounds,q.x-x,q.z-z,v);
 return true;
}

// The orthographic projection is affine. Four samples determine the screen
// axes for every square, including sloping stair treads and flooded planks.
// Prioritize a tapped centre even on a steep terrace where cells overlap.
export function readSquare(project,x,y,sea,state,legal=[],plate){
 const origin=project([0,0,0]);
 const axis=p=>{const q=project(p);return [q[0]-origin[0],q[1]-origin[1]]};
 const [xx,xy]=axis([1,0,0]),[yx,yy]=axis([0,1,0]),[zx,zy]=axis([0,0,1]);
 const sx=(a,h)=>origin[0]+a.x*xx+h*yx+a.z*zx;
 const sy=(a,h)=>origin[1]+a.x*xy+h*yy+a.z*zy;
 const allowed=new Set(legal),vx=xx*.5,vy=xy*.5;
 let best=Infinity,choice=null;
 for(const a of cells){
  const raised=Math.max(a.y,sea)+.047;
  const drop=glassfen?0:a.kind==='bridge'?.232:a.kind==='ramp'||a.kind==='stair'?.145:0;
  const dx=x-sx(a,raised),dy=y-sy(a,raised);
  const covered=state?.broken?.includes(a.id);
  for(const sign of [-1,1]){
   const rise=Math.max(a.y-drop*sign,sea)+.047-raised;
   const ux=zx*.5*sign+yx*rise,uy=zy*.5*sign+yy*rise,det=vx*uy-vy*ux;
   if(Math.abs(det)<.01)continue;
   const du=(dx*uy-dy*ux)/det,dv=(vx*dy-vy*dx)/det;
   if(dv<-.04||dv>1.085||Math.abs(du)>1.085)continue;
   const score=du*du+dv*dv+(allowed.has(a.id)?-.28:covered?.85:0);
   if(score<best){best=score;choice=a.id}
  }
 }
 if(choice&&best<.12&&allowed.has(choice))return choice;
 // A floating health bar or bell may cover a different square in the
 // playable foreground. Its own order wins outside the painted centre.
 if(plate)return plate;
 // A hit on an actual body also works. The projected shoulders retain their
 // width as the board rotates, and defeated figures never intercept taps.
 let target=null,dist=Infinity;
 const scale=Math.hypot(xx,zx);
 for(const u of state?.units||[]){
  if(!u.hp||u.safe||u.yielded)continue;
  const a=cell(u.at),h=Math.max(a.y,sea),feet=sy(a,h),head=sy(a,h+(glassfen?focusHeight(u.id)-.13:u.id==='knight'?2.02:1.4));
  const dx=x-sx(a,h),dy=y-Math.max(head,Math.min(feet,y));
  const radius=Math.max(9,scale*(u.id==='knight'||u.id==='thorn'?.478:.267));
  if(Math.hypot(dx,dy)>radius||y>feet+4)continue;
  const d=dx*dx+dy*dy;
  if(d<dist){dist=d;target=u.at}
 }
 if(target&&(!choice||allowed.has(target)||!allowed.has(choice)))return target;
 return choice;
}

// Auto can send an entire side through its orders in seconds. Hold the
// player's bearing for that sequence. The Act III V1 interface also uses
// this scene, so it shares the more restrained V1 attack framing.
export function tacticalBeat(base,e,progress,from,to,ratio,{auto,zoom,enemy}){
 const finishing=e.hits?.some(h=>h.dead)||e.order==='beacon';
 if(auto&&!finishing||progress<=0||progress>=1)return base;
 const envelope=smooth(0,.44,progress)*(1-smooth(.58,1,progress));
 const close=1-smooth(1,2.35,zoom);
 const group=e.hits?.length>1;
 const gain=auto?.14:group?.19:finishing?1.03:enemy?.21:.62;
 const room=Math.max(1,base.span/Math.max(4.2,ratio*2.67));
 const scale=Math.pow(Math.min(room,1+gain*close),envelope);
 // Hold on a fixed midpoint instead of chasing the projectile and then
 // reversing to catch the attacker's recovery pose.
 const distance=Math.hypot(to[0]-from[0],to[2]-from[2]);
 const focus=from.map((a,j)=>a+(to[j]-a)*(distance>2?.69:.52)+(j===1?.8:0));
 const center=auto?0:group?.12:enemy?.1:.28;
 const follow=1-(1-center*envelope)/scale;
 return {...base,span:base.span/scale,look:base.look.map((a,j)=>a+(focus[j]-a)*follow)};
}
