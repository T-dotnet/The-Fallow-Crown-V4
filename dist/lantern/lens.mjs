import {frameCourt,homeAngle,screenPoint,panCourt,zoomCourt,turnCourt,frameSquare,tacticalBeat} from '../v2/framing.mjs';
import {battleFocus,followAction,between} from '../v2/action-camera.mjs';
import {focusLock,trackActor} from '../v2/turn-focus.mjs';
import {mobileDisplay} from '../shrine/resolution.mjs';
import {mix,smooth,shift} from '../shrine/forge.mjs';
import {rigOf} from '../dungeon/rules.mjs';
import {sightline} from '../siege/sightline.mjs';
import {actionSubjects} from '../shrine/action-focus.mjs';
import {isV5} from '../v5/film/edition.mjs';

// The combat squares of these giants are several storeys below their
// faces and weapons. The cuts use their reach through a whole swing.
// Taking a fresh measurement of a moving wrist on every frame would pull
// the camera with it and make a replay depend on its previous frame.
const parts=['boss','left','right'];
const giants={
 quarry:{
  face:[0,6.94,-2.86],arm:[3,2.7,-2],crest:[0,10.48,-5.3],reach:4.54,
  front:-.193,bank:-.378,pitch:.343
 },
 rimeway:{
  face:[0,6.56,-1.23],arm:[2.13,8,-1.782],crest:[3.25,10.84,-2.43],reach:4.56,
  front:-.483,bank:-.357,pitch:.338
 },
 stormlift:{
  face:[0,5.25,-2.718],arm:[3,3.06,-1.986],crest:[0,6.931,-3.591],reach:6.79,
  front:-.361,bank:-.428,pitch:.371
 },
 daybreak:{
  face:[0,6.56,-2.49],arm:[3,2.61,-1.91],crest:[0,10.64,-5.99],reach:4.73,
  front:-.433,bank:-.388,pitch:.294
 },
 // The five bodies of the Dungeon's bosses.
 othrak:{face:[0,6.9,-2.6],arm:[3,3.2,-2],crest:[0,10.7,-3.4],crowned:true,reach:4.4,front:-.2,bank:-.37,pitch:.34},
 cindermane:{face:[0,5.4,-1.9],arm:[2.4,3.4,-2],crest:[0,8.9,-2.6],crowned:true,reach:4.2,front:-.3,bank:-.36,pitch:.34},
 shroud:{face:[0,6.9,-2.6],arm:[3,3.1,-2],crest:[0,10.2,-2.8],crowned:true,reach:4.6,front:-.25,bank:-.39,pitch:.34},
 throne:{face:[0,6.7,-3.3],arm:[3.2,3.4,-2],crest:[0,10.3,-3.6],crowned:true,reach:4.8,front:-.36,bank:-.38,pitch:.33},
 king:{face:[0,6.9,-2.5],arm:[3,3.4,-2],crest:[0,10.9,-2.8],crowned:true,reach:4.9,front:-.28,bank:-.38,pitch:.33}
};

// Fit both the near boot and the far crown in the actual orthographic
// axes. The command deck hides during an order. Reserve only the narrow
// caption and, in Auto, its separate stop control.
function compose(points,yaw,pitch,size,auto,minSpan,film=false){
 const [w,h]=size;
 const bar=h*(w>h?.14:.07);
 const top=film?bar:Math.min(.058*h,33),bottom=film?bar:Math.min(.36*h,(auto?123:69)+(w<536?27:0));
 const s=Math.sin(yaw),c=Math.cos(yaw),v=Math.sin(pitch),u=Math.cos(pitch);
 let left=Infinity,right=-Infinity,low=Infinity,high=-Infinity,near=-Infinity,far=Infinity;
 for(const [x,y,z,r] of points){
  const px=x*c-z*s,depth=x*s+z*c,py=y*u-depth*v;
  left=Math.min(left,px-r);right=Math.max(right,px+r);
  low=Math.min(low,py-r);high=Math.max(high,py+r);
  near=Math.max(near,depth);far=Math.min(far,depth);
 }
 const span=Math.max(minSpan,(right-left)/.891,(high-low)*w/(h-top-bottom));
 const x=(left+right)*.5,y=(high+low+(top-bottom)*span/w)*.5,z=(near+far)*.5;
 return {yaw,pitch,span,look:[x*c+z*s,(y+z*v)/u,z*c-x*s]};
}

// The lily faces the front of the orchard. Frame the full flower through
// the bite and the return arc. A field attack has several impact sites,
// often well outside the line between its first and last squares.
function lilyShot(b,e,size,auto,film,flat){
 const sweep=e.kind==='attack'&&(e.actor==='extra'||e.actor==='thorn'),field=e.kind==='surge';
 const heart=e.from===b.goal||e.to===b.goal||e.hits?.some(h=>h.id==='mire');
 if(!sweep&&!field&&!heart)return;
 const center=b.point(b.goal),points=[];
 const side=e.actor==='extra'?-1:1;
 const pitch=field?.94:sweep?.59:.47;
 const yaw=field?-.12:sweep?side*.68:-.23;
 const seat=at=>{
  const p=b.point(at);
  if(!p||at===b.goal)return;
  points.push([...p,.58],[...shift(p,0,1.8),.55]);
 };
 // Tabletop petals face the screen. The 3D crown tilts back and
 // extends behind the stem, lifting the far tips in projection.
 if(flat)points.push([...shift(center,0,2.22/Math.cos(pitch)),2.48]);
 else points.push([...shift(center,0,2.36),3.08]);
 points.push([...center,.65]);
 if(sweep&&!flat){
  // The sickle pivots at the stem, well past the square of its joint.
  points.push([...shift(center,side*4.4,.62,1.4),.68],[...shift(center,side*2,-.5,5.65),.66]);
 }
 if(sweep||field)for(const at of e.tiles)seat(at);
 seat(e.from);seat(e.to);
 for(const h of e.hits||[]){seat(h.at);if(h.to)seat(h.to)}
 return compose(points,yaw,pitch,size,auto,5.7,film);
}

function heroicShot(b,s,e,size,auto){
 const id=rigOf(b,s),g=giants[id],kind=e.kind;
 if(!g||['move','end','guard','loss','weather','tide','interrupt'].includes(kind))return;
 const quarry=id==='quarry',hart=id==='rimeway',wolf=id==='daybreak';
 const cut=kind==='breach'||kind==='win',strike=kind==='sweep'||kind==='decree';
 const hit=new Set([e.actor,...(e.hits||[]).map(h=>h.id)]);
 for(const id of parts)if(b.spawn[id]===e.to&&s.units.some(u=>u.id===id&&u.hp))hit.add(id);
 if(!cut&&!strike&&!parts.some(id=>hit.has(id)))return;

 const points=[];
 const add=([x,y,z],r=.33)=>points.push([x,y,z,r]);
 const seat=(at,person=false)=>{
  if(!at||!b.cell(at))return;
  const p=b.point(at);
  add(p,.364);
  if(person)add(shift(p,0,1.644),.496);
 };
 const limb=sign=>[sign*g.arm[0],g.arm[1],g.arm[2]];
 const side=e.actor==='left'?-1:e.actor==='right'?1:0;
 const source=b.point(e.from)||b.point(b.spawn.boss),target=b.point(e.to)||source;
 if(wolf&&e.order==='feed'){
  add(g.face,1.67);add([0,4.05,-2.61],1.487);
  return compose(points,.416,.192,size,auto,6.082);
 }
 if(wolf&&(strike||cut)){
  // The leap carries the entire wolf off the dais. Reserve the high
  // arc of the scythe and the paw that follows behind the landing.
  for(const d of [-1,1]){
   add([g.reach*d,7.41,-5.175],.47);
   if(strike&&d===side)add([d*5.783,7.706,-3.43],.458);
  }
  if(cut)add([-.6,3.48,-1.76],1.019);
  else if(side){
   add(shift(target,-side*5.417,3.334,-2.66),.815);
   add(shift(target,-side*2.206,8.339,-5.989),.86);
  }else{
   add(shift(target,0,1.382,.492),1.032);
   for(const d of [-1,1])add(shift(target,3.16*d,2.368,.591),.662);
  }
 }
 if(id==='stormlift'&&(strike||cut)){
  // Volnya's leading pinions rise and fold behind her head before
  // the dive. Keep the high beat and the landing in the same cut.
  for(const d of [-1,1]){
   add([g.reach*d,7.81,-4.87],.33);
   add([5.68*d,6.57,-6.7],.33);
  }
  if(kind==='win')add([-.26,.653,-3.69],.34);
 }
 if(cut){
  // The antlers have already shattered by the time the Hart is
  // exposed. Move in to his bare nimbus and leave room for the fall.
  add(b.point(b.spawn.boss),.63);add(g.face,hart?2.49:1.817);
  if(quarry||wolf||g.crowned)add(g.crest,.346);
  for(const d of [-1,1])add([d*(quarry?3.7:hart?2.447:4.29),g.face[1]-.92,-3],.411);
  return compose(points,g.front,quarry?.216:.273,size,auto,hart?6.87:8.83);
 }
 // Any push, spring or counter can have more than one landing. Keep
 // the recoil and the original caster in frame for the entire action.
 seat(e.from,!parts.includes(e.actor));
 seat(e.to,true);
 for(const h of e.hits||[]){
  seat(h.at,true);
  if(h.to!==h.at)seat(h.to,true);
 }
 for(const at of e.path||[])seat(at,true);

 if(strike){
  add(g.face,.843);
  const horned=hart&&s.units.some(u=>u.hp&&(u.id==='left'||u.id==='right'));
  if(horned||!hart){
   add(g.crest,.321);
   if(horned)add([-g.crest[0],g.crest[1],g.crest[2]],.321);
  }else add(g.face,1.801);
  for(const d of [-1,1]){
   const p=limb(d);
   add(p,hart&&!horned?.147:.779);
   if(!hart||horned)add([g.reach*d,hart?8.952:quarry?4.796:5.126,-2.77],.337);
   if(quarry&&d===side)add(shift(p,0,3.426),1.342);
  }
  for(const at of e.tiles||[])seat(at);
  const yaw=side?hart&&side<0?-.134:g.bank*side:wolf?(target[0]<0?.613:-.613):g.front;
  return compose(points,yaw,g.pitch,size,auto,10.714);
 }

 // An attacking hero can stand on either side of the same hand.
 // Choose the flank which separates the two figures in projection.
 const contact=parts.includes(e.actor)?source:target;
 const actor=parts.includes(e.actor)?target:source;
 const dx=actor[0]-contact[0],dz=actor[2]-contact[2];
 const yaw=(dx*dz>0||dx*dz===0&&dx<=0?-1:1)*((hart||wolf)&&hit.has('boss')?.648:.418);
 for(const id of parts){
  if(!hit.has(id))continue;
  const p=id==='boss'?g.face:limb(id==='left'?-1:1);
  add(p,id==='boss'?1.786:1.101);
  if(wolf&&id!=='boss')add([id==='left'?-3.51:3.51,5.22,-2.21],.599);
  if(id!=='boss'&&hart){
   const d=id==='left'?-1:1;
   add([3.21*d,10.792,-2.481],.522);
   const other=id==='left'?'right':'left';
   if(s.units.some(u=>u.id===other&&u.hp))add([-3.21*d,10.792,-2.481],.412);
   add(g.face,.629);
  }
 }
 return compose(points,yaw,hart?.294:.353,size,auto,5.352);
}

// H3 is the foot of the roost. The phoenix's head is 5.4 units up and
// the wrists are two squares outside G3/I3. Use the reach of the actual
// pose through contact, not a close shot of the occupied squares.
function phoenixShot(b,s,e,size,auto){
 const {kind,actor}=e;
 if(['move','end','guard','loss','win','weather','tide','interrupt'].includes(kind))return;
 const hit=new Set([actor,...(e.hits||[]).map(h=>h.id)]);
 for(const id of parts)if(b.spawn[id]===e.to&&s.units.some(u=>u.id===id&&u.hp))hit.add(id);
 const dive=kind==='dive',rise=kind==='launch',gust=kind==='gust';
 if(!dive&&!rise&&!gust&&kind!=='rebirth'&&!parts.some(id=>hit.has(id)))return;
 const points=[];
 function seat(at){
  if(!at||!b.cell(at))return;
  const p=b.point(at);
  points.push([...p,.342],[...shift(p,0,1.58),.41]);
 }
 if(!rise){
  seat(e.from);seat(e.to);
  for(const h of e.hits||[]){seat(h.at);if(h.to!==h.at)seat(h.to)}
 }
 // Keep the crest and the coiling path back to the perch in one cut.
 points.push([0,7.88,-2.36,.74],[0,9.43,-3.23,.37]);
 if(dive||rise){
  for(const d of [-1,1]){
   points.push([d*4.56,7.3,-2.85,.61],[d*1.63,12.96,-2.74,.61]);
   if(dive&&b.cell(e.to))points.push([...shift(b.point(e.to),d*3.13,4.52,-.72),.87]);
  }
  if(rise)points.push([0,3.87,-3,.86]);
  return compose(points,dive?-.457:-.327,dive?.38:.255,size,auto,10.43);
 }
 for(const id of ['left','right'])if(hit.has(id)||gust&&s.units.some(u=>u.id===id&&u.hp)){
  const d=id==='left'?-1:1;
  points.push([d*3.36,5.79,-2.67,1.09],[d*4.472,7.16,-2.69,.713]);
 }
 const side=actor==='left'?-1:actor==='right'?1:0;
 const x=b.point(e.from)?.[0]??0;
 const yaw=side?side*.385:x<0?.399:-.399;
 return compose(points,yaw,gust?.367:.265,size,auto,gust?8.23:6.11);
}

function spectacle(b,s,e,ratio,mobile){
 const shot=(look,width,height,yaw,pitch)=>({look,span:Math.max(width,height*ratio),yaw,pitch});
 const at=b.point(e.to);
 if(e.kind==='launch')return shot([-1.48,8.38,-3.91],mobile?10.4:16.55,8.98,-.403,.366);
 if(e.kind==='dive')return shot(shift(at,-.37,2.75,-1.62),mobile?8.13:15.7,9.97,-.617,.52);
 if(e.kind==='gust'){
  const side=e.actor==='left'?-1:1;
  return shot([side*2.71,3.45,-1.1],mobile?9:14.8,10.14,side*.46,.42);
 }
 if(e.kind==='rebirth')return shot([0,4.36,-2.32],mobile?9.57:15.5,10.52,-.15,.31);
 if(e.kind==='breach')return shot([0,3.2,-2.57],mobile?9.76:15.56,9.04,-.117,.422);
 if(e.kind==='decree'||e.kind==='sweep'){
  const side=e.actor==='left'?-1:e.actor==='right'?1:0;
  return shot([side*2.2,2.21,-1.78],mobile?10.33:15.2,10.1,-.174+side*.29,.59);
 }
 return null;
}
const home=()=>({yaw:homeAngle,zoom:1,x:0,z:0});
export function makeLens(world,board,ui,actor,refresh){
 const focus=battleFocus(),cam=home();
 const third=globalThis.document?.documentElement?.dataset?.edition==='v3'||String(ui.edition)==='3';
 // A castle does not fit the frame at a playable size. Begin beside the
 // active hero, and look across to any order given out of view.
 const broad=board.scale||1,aside=[0,0,0],sight=board.dungeon?.siege?sightline(board):undefined;
 const behind={};
 let opened=broad===1||!!ui.capture,seen=0,looking=false;
 let size=[1280,800],bounds={},glide,locked,time=0,tactical,manual;
 const view=()=>frameCourt(...size,cam,bounds);
 const garden=board.dungeon?.diorama==='bloom'?
  (event,film=false)=>lilyShot(board,event,size,ui.auto,film,!!world.art?.counters):null;
 function resize(dim,insets){
  if(size[0]!==dim[0]||size[1]!==dim[1])focus.reset();
  size=dim;
  bounds=insets;
  if(!opened&&size[0]>1){
   opened=true;
   frameSquare(cam,size,bounds,actor().at,.032,height,broad);
   // The opening camp can be right against a castle wall or river bank.
   // Show more of the approach without shrinking the reachable squares.
   if(isV5()){
    const [w,h]=size,v=view(),top=bounds.top||0,bottom=h-(bounds.bottom||0);
    const room=bottom-top,margin=Math.max(18,w/v.span);
    const reserve=w<=620&&h>510?88:42;
    const edge=Math.max(...board.cells.map(a=>screenPoint([a.x,a.y,a.z],v,w,h)[1]));
    const shift=Math.min(room*.24,bottom-edge-margin-reserve);
    if(shift>0)panCourt(cam,size,bounds,0,shift);
   }
  }
 }
 function glance(base,e,now){
  if(broad===1)return base;
  const from=e&&board.cell(e.from)&&board.point(e.from),to=e&&board.cell(e.to)&&board.point(e.to);
  let want=[0,0,0];
  if(from&&to){
   const [w,h]=size,half=[(w-(bounds.left||0)-(bounds.right||0))*.36,(h-(bounds.top||0)-(bounds.bottom||0))*.33];
   const mid=from.map((a,i)=>(a+to[i])*.5),[x,y]=screenPoint(mid,base,...size);
   if(Math.abs(x-w*.5)>half[0]||Math.abs(y-h*.5)>half[1])want=mid.map((a,i)=>a-base.look[i]);
  }
  const k=ui.reduce?1:1-Math.exp(-Math.min(.1,Math.max(0,(now-seen)/1000))*7);
  seen=now;looking=false;
  for(let i=0;i<3;i++){
   aside[i]+=(want[i]-aside[i])*k;
   if(Math.abs(want[i]-aside[i])<.004)aside[i]=want[i];else looking=true;
  }
  return aside.some(Boolean)?{...base,look:base.look.map((a,i)=>a+aside[i])}:base;
 }
 const height=1.52;
 function toSquare(at,zoom=false){
  const tile=board.cell(at);
  if(!tile)return;
  if(zoom)locked=focusLock(at,.032,height,ui.auto);
  else if(!locked?.follow)locked=null;
  ease(next=>frameSquare(next,size,bounds,at,.032,height,zoom));
 }
 function track(state,event,length){
  if(!locked?.follow)return;
  if(glide){Object.assign(cam,glide.to);glide=null}
  return trackActor(cam,locked,state,event,{size,bounds,length,reduce:ui.reduce,height});
 }
 function refit(){
  if(locked&&!glide)frameSquare(cam,size,bounds,locked.id,locked.sea,locked.height,true);
 }
 function ease(change,length=185){
  const next={...(glide?.to||cam)};
  if(change(next)===false)return;
  if(ui.reduce||!length||ui.capture){Object.assign(cam,next);glide=null}
  else glide={at:performance.now(),length,from:{...cam},to:next};
  refresh();
 }
 function alter(){
  focus.interrupt(time);locked=null;
 }
 function pan(dx,dy){
  alter();glide=null;
  panCourt(cam,size,bounds,dx,dy);
  refresh();
 }
 function zoom(factor,from,to,level,source){
  alter();ease(next=>zoomCourt(next,size,bounds,factor,level,from,to),source==='wheel'?95:0);
 }
 function rotate(angle){
  focus.interrupt(time);
  if(!locked?.follow)locked=null;
  glide=null;turnCourt(cam,size,bounds,angle,locked);refresh();
 }
 function button(id){
  focus.interrupt(time);
  const at=ui.target||actor().at;
  if(id==='focus'){toSquare(at,true);return}
  if(id==='reset'){
   locked=null;ease(next=>Object.assign(next,home()));return;
  }
  if(id==='rotate-left'||id==='rotate-right'){
   ease(next=>turnCourt(next,size,bounds,(id==='rotate-left'?-1:1)*Math.PI/4,locked));return;
  }
  if(id==='in'||id==='out'){
   const p=board.point(at),[x,y]=screenPoint(p,view(),...size);
   zoom(id==='in'?1.24:1/1.24,{x,y},{x,y},p[1],'wheel');
  }
 }
 function sample(s,clip,clock,now){
  time=clock;
  if(glide){
   const k=smooth(0,1,(now-glide.at)/glide.length);
   for(const key of ['zoom','yaw','x','z'])cam[key]=mix(glide.from[key],glide.to[key],k);
   if(k>=1)glide=null;
  }
  clip?.track?.(clip.progress);
  const e=clip?.event,t=clip?.progress,base=glance(view(),e,now);
  tactical=base;manual=false;
  const walking=clip?.track&&e.kind==='move';
  if(ui.reduce||!ui.cinema||walking||s.result&&!(board.heroic&&e?.kind==='win')){focus.reset();return base}
  const [width,height]=size,ratio=width/height;
  const mobile=mobileDisplay()||width<740||height<505;
  if(e?.kind==='summon'){if(third||!mobile)focus.reset();return world.summonView(s,e,t,ratio,base)}
  const special=e&&(board.heroic?heroicShot(board,s,e,size,ui.auto):
   third&&board.id==='firebird'?phoenixShot(board,s,e,size,ui.auto):spectacle(board,s,e,ratio,mobile));
  if(special){if(third||board.heroic||!mobile)focus.reset();return special}
  const point=id=>board.cell(id)?board.point(id):null;
  const options={time,width,height,insets:bounds,phone:mobile,progress:t,point,
   surfaces:board.cells,units:s.units,event:e,auto:ui.auto,finished:!!s.result,includeLandings:third,sight,actionShot:garden};
  if(followAction({phone:mobile,edition:ui.edition,auto:ui.auto,cinema:ui.cinema,reduce:ui.reduce}))return focus.follow(base,options);
  // On a computer the board stays put for the player's own orders, unless a
  // castle wall stands in front of the blow. Then look round it and come back.
  if(sight&&e&&board.cell(e.from)&&board.cell(e.to)&&!['move','guard','end','win','loss'].includes(e.kind)){
   if(behind.event!==e){behind.event=e;behind.wall=sight(actionSubjects(e,options),base.yaw,base.pitch)>.3}
   if(behind.wall)return between(base,focus.follow(base,options),1-smooth(.8,1,t));
  }
  if(focus.live)focus.reset();
  if(!e||!board.cell(e.from)||!board.cell(e.to)||['move','guard','end','win','loss'].includes(e.kind))return base;
  manual=!ui.auto&&!mobile;
  return tacticalBeat(base,e,t,board.point(e.from),board.point(e.to),ratio,{
   auto:ui.auto,zoom:cam.zoom,enemy:s.units.find(a=>a.id===e.actor)?.side!=='hero'
  });
 }
 // Cinematic Auto films from a full-screen home view. Summons and giants keep
 // the shots composed for them.
 function film(s,clip){
  const base=frameCourt(...size,home(),{top:0,bottom:0,left:0,right:0});
  const e=clip?.event,[width,height]=size,ratio=width/height;
  let authored=null;
  if(e&&!ui.reduce){
   const mobile=mobileDisplay()||width<740||height<505;
   authored=e.kind==='summon'?world.summonView(s,e,clip.progress,ratio,base):
    garden?garden(e,true):board.heroic?heroicShot(board,s,e,size,true):
    board.id==='firebird'?phoenixShot(board,s,e,size,true):spectacle(board,s,e,ratio,mobile);
  }
  return {base,authored};
 }
 function release(){if(locked?.follow)locked=null}
 function resume(){toSquare(actor().at,locked?.follow)}
 return {cam,sight,view,button,resize,pan,zoom,rotate,toSquare,track,resume,release,sample,film,refit,reset:focus.reset,get sliding(){return !!glide||looking},
  get tactical(){return tactical},get tracking(){return focus.live},get manual(){return manual},get locked(){return locked?.id}};
}
