// In the last two acts and below the river the travelling root belongs
// to the board. Solve in its frame so leaning the breastplate or taking
// a hit doesn't take the animal's feet with it.
import {Matrix4,Vector3,Quaternion} from '../../../shrine/vendor/three.module.min.js';
import {PI,clamp,sin,cos,smooth,mix} from '../../../shrine/forge.mjs';
import {hinge,link} from '../../../lantern/foes-work.mjs';
import {trot} from '../realm/footfalls.mjs';
import {waxHound} from '../dungeon/wax-hound.mjs';

const arc=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const shapes={
 candleHound:{chest:'Wax body',width:.21,reach:.292,offset:.064,lift:.142,cadence:1.48},
 wolf:{chest:'Rime ribs',width:.142,reach:.285,offset:.071,lift:.138,cadence:1.48},
 bull:{chest:'Crown of amethyst',width:.189,reach:.268,offset:.052,lift:.096,cadence:1.78}
};

// A moving board supplies distances. A turntable has no route, so it
// keeps the free-running gait driven by the model's own clock.
export function pawRoute(actor,{step,move=0,attack=0,hit=0,fall=0,reduce}){
 const {root,body_}=actor,points=step?.footing?.points,build=shapes[actor.type];
 if(!build||fall)return;
 const route=!reduce&&move&&!attack&&points?.length>1&&Number.isFinite(step.travel)?
  trot(step.travel,points.length-1,build.cadence,step.footing,root):null;
 const stair=actor.stairAt?.(root);
 if(!stair&&!route)return;
 // Centre the hips over the free part of the landing, then put each
 // paw on its own tread. Release the feet as the creature springs.
 const hold=reduce?1:1-smooth(0,.27,Math.max(attack,hit));
 if(!hold&&!route)return;
 const dx=(stair?.x||0)*hold,dz=(stair?.z||0)*hold;
 body_.position.x+=dx;body_.position.z+=dz;
 return (side,front,x,rest,run)=>{
  const foot=route?.foot(side,front,x,rest,run,build.lift)||{x,y:0,z:rest,lift:0,toe:0};
  foot.x+=dx;foot.z+=dz;
  if(stair)foot.y+=(1-(route?move:0))*hold*stair.level(foot.x,foot.z);
  return foot;
 };
}

// The lowest stair occupies part of the next tile. Give a resting paw
// room on the tread. The actor and the board keep their own coordinates.
export function landing(board,clearance=.143){
 const flights=[];
 for(const [a,b] of board?.stairs||[]){
  const p=board.point(a),q=board.point(b);
  const [low,high]=p[1]<q[1]?[p,q]:[q,p];
  const h=high[1]-low[1];
  if(h<.29||h>.77)continue;
  flights.push({low,dx:high[0]-low[0],dz:high[2]-low[2],h});
 }
 return root=>{
  const {x,y,z}=root.position;
  const near=flights.find(({low})=>Math.abs(x-low[0])<.49&&Math.abs(z-low[2])<.49&&Math.abs(y-low[1])<.08);
  if(!near)return null;
  const {dx,dz,h,low}=near,theta=root.rotation.y;
  const along=(x-low[0])*dx+(z-low[2])*dz;
  const u=dx*cos(theta)-dz*sin(theta),v=dx*sin(theta)+dz*cos(theta);
  const weight=(1-smooth(.09,.48,Math.hypot(x-low[0],z-low[2])))
    *(1-smooth(.01,.08,Math.abs(y-low[1])))/root.scale.y;
  return {x:-clearance*u*weight,z:-clearance*v*weight,level(x,z){
   const d=along+(x*u+z*v)*root.scale.x;
   // Match the down-going faces cut by incline in land-road.mjs.
   const n=Math.ceil(h/.183),run=.38/(n-1);
   let height=0;
   for(let j=0;j<n-1;j++)height+=smooth(.103+j*run,.142+j*run,d);
   return h/n*weight*height;
  }};
 };
}

function limbs(base,bull){
 const all=name=>base.children.filter(o=>o.name===name);
 const shins=all('Cannon'),soles=all(bull?'Cloven shoe':'Frost paw');
 return base.children.filter(o=>o.name==='Shoulder'||o.name==='Haunch').map((thigh,i)=>({
  thigh,shin:shins[i],sole:soles[i],fore:thigh.name==='Shoulder',side:i<2?-1:1
 }));
}

export function stride(actor,board){
 const {type,root,base}=actor,build=shapes[type];
 if(!build)return;
 const wax=type==='candleHound',ox=type==='bull';
 const legs=wax?waxHound(actor):limbs(base,ox);
 const chest=base.getObjectByName(build.chest),head=base.getObjectByName(wax?'Head':'Brow');
 const jaw=head.getObjectByName('Jaw'),neck=wax?head:base.getObjectByName('Ruff');
 const tail=wax?null:base.getObjectByName('Brush');
 const upper=wax?.302:.298,lower=wax?.292:.274;
 const relative=new Matrix4(),ankle=new Vector3(),angle=new Quaternion(),flat=new Quaternion();
 const stairs=landing(board);
 return (time,state)=>{
  const {reduce,phase=0,step,fall=0}=state,carrier=actor.body_;
  const t=reduce?0:state.attack||0,move=reduce?0:state.move||0;
  const alive=1-smooth(0,.9,fall),hold=alive*(1-arc(t,.188,.408,.585,.94));
  const clock=reduce?0:time+phase,pace=step?.footing?.points;
  const road=pace?.length>1&&!reduce?trot(step.travel,pace.length-1,build.cadence,step.footing,root):null;
  const beat=PI*(road?.phase||0),gait=alive*move;
  const breath=reduce?0:sin(clock*(ox?1.85:2.48))*hold;
  const gather=arc(t,.004,.158,.216,.369),land=arc(t,.515,.602,.659,.862);
  const rest=stairs(root),shiftX=(rest?.x||0)*hold,shiftZ=(rest?.z||0)*hold;
  carrier.position.x+=shiftX;carrier.position.z+=shiftZ;
  chest.position.x=alive*(.012*gait*cos(beat)+.014*breath);
  chest.position.y+=(wax?-.025:ox?-.009:.012)*hold-.029*gather-.033*land
    +gait*((ox?.026:.044)*sin(beat)**2-.021)+.009*breath;
  if(wax)chest.rotation.set(0,0,0);
  chest.rotation.x+=hold*(ox?.045:wax?.054:.092)+.094*gather
    +gait*(.034*sin(beat*2-.5)+clamp(.46*(road?.slope||0),-.29,.29));
  chest.rotation.y+=hold*(ox?.067:-.074)+gait*.057*cos(beat-.37);
  chest.rotation.z+=.025*gait*sin(beat)+.014*breath;
  neck.rotation.x+=(wax?-.099:ox?.158:-.106)*hold-.052*gait*sin(beat*2-.75);
  neck.rotation.y+=(ox?-.126:.119)*hold+(step?.footing?.bank||0)*.184*gait;
  neck.rotation.z+=.053*hold-.044*gait*sin(beat);
  jaw.rotation.x+=.038*breath+.052*gait*(1+sin(beat*2));
  if(tail)tail.rotation.y+=.24*gait*cos(beat-.65)-.11*hold;
  if(wax){
   // Uncoil low and spring forward. The authored bite still owns impact.
   // Roll onto the outside shoulder, rather than through the floor.
   const roll=smooth(.33,.95,fall);
   base.position.x+=.208*roll;
   base.position.y+=.118*roll-.026*gather;
   base.rotation.x+=.065*gather-.047*land;
  }
  base.updateMatrix();carrier.updateMatrix();
  relative.multiplyMatrices(carrier.matrix,base.matrix).invert();
  angle.multiplyQuaternions(carrier.quaternion,base.quaternion).invert();
  for(const {side,fore,thigh,shin,sole} of legs){
   const dir=fore?1:-1;
   const x=side*(build.width+(fore?.012:-.009));
   const z=dir*build.reach-side*build.offset-(wax?0:.041);
   const mark=road?.foot(side,fore,x,z,dir*(wax?.293:.248)-(wax?0:.041),build.lift);
   const lead=side<0;
   const bound=arc(t,fore?.175:.258,fore?.35:.44,.469,fore?(lead?.542:.576):.641);
   const reset=arc(t,fore?.65:.614,fore?.757:.729,.777,fore?.936:.884);
   const advance=arc(t,fore?.251:.329,.515,fore?.654:.637,.907);
   const spring=(wax?.515:ox?.094:.194)*advance;
   const lift=(mark?.lift||0)+(fore?.179:.111)*bound+.07*reset;
   const px=(mark?.x??x)+shiftX,pz=(mark?.z??z)+shiftZ+spring;
   const ground=clamp(mark?.y||0,-.068,.129)+(rest?.level(px,pz)||0)*(1-gait)*hold;
   const contact=ankle.set(px,ground+lift,pz).applyMatrix4(relative);
   const toe=(mark?.toe||0)+.194*bound+.101*reset;
   sole.position.copy(contact);
   sole.quaternion.copy(angle);sole.rotateX(toe);
   const B=ankle.set(px,ground+lift+.082,pz).applyMatrix4(relative).toArray();
   const A=[side*(wax?.164:ox?.154:.107)+chest.position.x,chest.position.y-(wax?.026:.035),
    (fore?(wax?.265:.227):(wax?-.276:-.243))+chest.position.z];
   if(fall){
    const f=smooth(0,1,fall);
    const end=[wax&&side<0?-.095:x*1.28,ox?.094:.13,z-.092*dir];
    for(let i=0;i<3;i++)B[i]=mix(B[i],end[i],f);
    for(const [i,k] of ['x','y','z'].entries())sole.position[k]=mix(sole.position[k],end[i]-(i===1?.082:0),f);
    sole.quaternion.slerp(flat,f);
   }
   // Allow the shoulder blade to glide before stretching a link.
   const length=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]);
   const slip=clamp(1-(upper+lower-.006)/length,0,.25);
   for(let i=0;i<3;i++)A[i]=mix(A[i],B[i],slip);
   const joint=hinge(A,B,upper,lower,[side*.055,0,ox?dir:-dir]);
   link(thigh,A,joint,upper);link(shin,joint,B,lower);
  }
 };
}
