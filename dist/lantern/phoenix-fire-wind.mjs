import {PI,TAU,sin,cos,mul,shift,side,front,lerp,mix,clamp,smooth,arc} from '../shrine/forge.mjs';
import {flame,scarlet,gilt,paper,foil} from '../v2/effects-paint.mjs';
import {grain,fract,stroke,flake,blaze,sun,gale,smoke,soot,windowAt} from './phoenix-fire-brush.mjs';

// Split a sweep into a descending jet and a low rolling front, following
// the actual height and lateral limits of each struck row of the stair.
function rowsOf(points){
 const rows=[];
 for(const [x,y,z] of points){
  let row=rows.find(r=>r.z===z);
  if(!row){row={z,top:y,left:x,right:x};rows.push(row)}
  row.top=Math.max(y,row.top);row.left=Math.min(x,row.left);row.right=Math.max(x,row.right);
 }
 return rows.sort((a,b)=>a.z-b.z);
}
function current(rows,hand,lane){
 const origin=lerp(hand.wrist(),hand.quill(4),.371+.288*lane);
 const head=rows[0],foot=rows.at(-1),dz=Math.max(1,foot.z-head.z);
 const bias=hand.sign;
 return u=>{
  const roll=clamp((u-.32)/.547,0,1.48);
  const z=head.z+dz*roll;
  const index=rows.findIndex(r=>r.z>z);
  const a=index<0?foot:rows[index-1],b=index<0?foot:rows[index];
  const k=smooth(a.z,b.z+.001,z),ease=smooth(0,.435,u);
  const x=mix(mix(a.left,a.right,lane),mix(b.left,b.right,lane),k)+.59*(lane-.5);
  const y=mix(a.top,b.top,k)+.768;
  return [mix(origin[0],x,ease)+bias*(.365*sin(PI*ease)+.427*roll),
    mix(origin[1],y,ease)+.691*sin(PI*ease),mix(origin[2],z,smooth(0,.32,u))];
 };
}

// Multiple pressure rolls leave the joint fractionally apart. The escaping
// fragments revolve around each axis and fall away as the hot front passes.
function gust(f,hand,rows,t,reduce){
 const k=hand.sign;
 const power=windowAt(.112,.246,.563,.772,t)*(reduce?.63:1);
 if(power<.01)return;
 const end=reduce?.939:(t-.128)*2.232;
 const start=reduce?.275:Math.max(0,end-.647);
 const lanes=reduce?2:f.compact?3:5;
 for(let j=0;j<lanes;j++){
  const lane=(j+.5)/lanes;
  const along=current(rows,hand,lane);
  const advance=Math.max(.01,end-.081*Math.abs(lane-.5)-.037*sin(j*4));
  const phase=j*2.417+(reduce?0:t*17.817);
  const curl=(u,angle=0,radius=1)=>{
   const a=angle+phase-10.516*u,r=.419*radius*smooth(.018,.31,u)*(1+.291*sin(9*u+phase));
   return shift(along(u),k*r*cos(a),r*sin(a),-.28*r*cos(a));
  };
  const flow=(u,angle,r)=>curl(mix(start,advance,u),angle,r);
  const w=.088+.071*sin(PI*lane);
  stroke(f,u=>flow(u,0,.91),w,power,j%2?gale:blaze,18);
  if(reduce)continue;
  stroke(f,u=>flow(u,PI*.72,1.27),w*.475,power*.929,j%2?blaze:gale,16);
  if(!f.compact||j===1)stroke(f,u=>flow(u,PI,1.15),w*1.825,power*.304,smoke,13);
  for(let i=0;i<(f.compact?6:11);i++){
   const seed=17*j+i+51*k;
   const u=fract(1.91*t+grain(seed));
   const orbit=grain(seed+3)*TAU,r=1.37*grain(seed+11)+.397;
   const p=flow(u,orbit,r),q=flow(u+.016+.064*grain(seed+42),orbit+.218,r);
   const alpha=sin(PI*u)*power;
   f.line(p,q,.012+.027*grain(seed-6),i%3?gilt:paper,.08*alpha,alpha,.547);
   if(i%2===0)flake(f,q,.047+.073*grain(seed),phase+u*7,alpha,i%4?flame:foil,soot);
  }
 }
 if(reduce)return;
 // These nearly horizontal arcs sweep across the whole width at the nose.
 const left=current(rows,hand,0),right=current(rows,hand,1);
 for(let j=0;j<3;j++){
  const shell=u=>{
   const a=end-.123*(2*u-1)**2-.061*j;
   return shift(lerp(left(a),right(a),u),0,.582-.41*j+.114*cos(PI*u*5+t*14),.281*sin(PI*u));
  };
  stroke(f,shell,j===2?.164:.06,power*(j===0?.96:.744),j===2?blaze:gale,14);
 }
}

function burn(f,p,i,t,impact,reduce,dive,step){
 const fade=windowAt(impact-.033,impact+.043,.808,1,t);
 if(fade<.01)return;
 const hot=windowAt(impact-.041,impact,impact+.033,impact+.181,t);
 const size=(dive?1.12:.919)*(reduce?.658:1);
 const at=shift(p,0,.058,0);
 f.ink.spot(at,mul(side,.583),mul(front,.673),soot,fade*.932);
 f.line(shift(at,-.136,0,-.396),shift(at,.081,.011,.374),.285,scarlet,fade*.446,fade*.61,.985);
 f.glow(at,.642*size,flame,fade*.284+hot*.311,.544*size);
 if(reduce||i%step!==0)return;
 if(dive){
  for(const s of [-1,1]){
   const x=s*.17;
   const gouge=shift(at,x-.13,.017,-.472),end=shift(at,x+.091,.017,.431);
   f.line(gouge,end,.072,soot,.17*fade,.787*fade,.21,f.ink);
   f.line(gouge,end,.026,gilt,.652*fade,.29*fade,.78);
  }
 }
 const a=grain(i+131)*TAU;
 const angle=a+17.23*t,high=size*(.219+.261*grain(13+i)+.74*hot);
 const path=u=>arc(at,angle+u*5.629,u*.177,u*high);
 stroke(f,path,.11*size,fade,blaze,7);
 const leaf=path(.74);
 f.glow(leaf,.214,flame,.31*fade);
 if(i%(dive?2:3)===0)stroke(f,u=>shift(leaf,.261*sin(a+t*7.5+u*4)*u,u*.767,.127*u),
  dive?.216:.131,fade*(1-hot)*.616,smoke,7);
 const spark=fract(t*3.43+grain(i+16));
 flake(f,arc(leaf,a,.19*spark,.622*spark),.054+.047*hot,a+13*t,fade*sin(PI*spark),i%2?foil:gilt);
}

function recoil(f,p,q,t,strike,reduce){
 if(!p)return;
 const a=windowAt(strike-.06,strike,strike+.046,strike+.227,t);
 if(a<.004)return;
 const from=shift(p,0,.672,0),to=shift(q||p,0,.764,0);
 const v=smooth(strike,strike+.197,t),center=lerp(from,to,v);
 const r=reduce?.42:.91;
 f.glow(center,r,gilt,.458*a);
 f.gleam(center,r*.65,foil,.923*a,.72);
 if(reduce)return;
 for(let j=0;j<5;j++){
  const orbit=u=>{
   const k=mix(Math.max(0,v-.419),v,u);
   const b=j*TAU/5+4.21*u;
   return shift(lerp(from,to,k),.417*cos(b),.573*sin(b),u*.446-.18);
  };
  stroke(f,orbit,.052,a,j%2?sun:gale,8);
 }
}

export function sweep(f,body,ground,e,t,reduce){
 const points=e.tiles.map(ground).filter(Boolean);
 if(!points.length)return;
 for(const hand of body.hands){
  const k=hand.sign;
  if(e.actor!=='boss'&&e.actor!==(k<0?'left':'right'))continue;
  const rows=rowsOf(e.actor==='boss'?points.filter(p=>p[0]*k>=0):points);
  if(rows.length)gust(f,hand,rows,t,reduce);
 }
 const rows=rowsOf(points),z0=rows[0].z,dz=rows.at(-1).z-z0;
 const step=Math.ceil(points.length/(f.compact?12:24));
 points.forEach((p,i)=>burn(f,p,i,t,dz?.498+.084*(p[2]-z0)/dz:.54,reduce,false,step));
 for(const h of e.hits??[])recoil(f,ground(h.at),ground(h.to),t,.54,reduce);
}

export function dive(f,body,ground,e,t,reduce){
 // Veyra's Hour leaves the flight intact but takes the fire out of it.
 if(e.power===0&&!e.tiles.length)return;
 const target=ground(e.to);
 if(!target)return;
 const p=shift(target,0,.113,0);
 const streak=windowAt(.109,.351,.602,.746,t);
 const hot=windowAt(.489,.599,.632,.803,t);
 const entry=smooth(.242,.597,t);
 const source=shift(ground(e.from)||target,0,8.1,-2.27);
 if(!reduce&&streak>.01){
  // The burning keel draws a scythe from the launch arc to the struck tile.
  // Leave the tip there briefly as the bird climbs back out of the dive.
  const tip=lerp(body.heart,p,entry);
  const lift=smooth(.61,.789,t);
  for(let j=-2;j<=2;j++){
   const trace=u=>{
    const a=j*1.37+u*5.84;
    const r=sin(PI*u);
    const q=lerp(tip,source,lift+u*(1-lift));
    return shift(q,j*(.242+.71*u)+.31*r*sin(a),1.051*r+.249*r*cos(a),-.733*r);
   };
   stroke(f,trace,j===0?.332:.157,streak*(1-Math.abs(j)*.17),j%2?sun:blaze,17);
   for(let i=0;i<5;i++){
    const u=fract(grain(6*j+i)-2.611*t);
    f.line(trace(u),trace(u+.047),.029,i%2?gilt:paper,streak*(1-u),.071*streak,.86);
   }
  }
 }
 if(hot>.006){
  const progress=smooth(.567,.801,t);
  f.glow(p,reduce?.862:2.131,flame,(reduce?.36:.738)*hot);
  f.ring(p,.283+1.622*(reduce?.64:progress),.038,gilt,hot*.891);
  if(!reduce){
   f.gleam(shift(p,0,.513),1.137,foil,hot,.16);
   for(let i=0;i<17;i++){
    const a=TAU*(i+grain(i)*.54)/17;
    const end=arc(p,a,(.338+progress)*(1.081+grain(i)),sin(progress*PI)*(.411+1.628*grain(14+i)));
    stroke(f,u=>shift(lerp(p,end,u),0,.319*sin(u*PI),0),.096*grain(i)+.028,hot,i%3?blaze:gale,7);
    flake(f,end,.128,a+t*16,hot,foil);
   }
  }
 }
 const step=Math.ceil(e.tiles.length/(f.compact?12:24));
 e.tiles.forEach((id,i)=>{
  const tile=ground(id);
  if(tile)burn(f,tile,i,t,.599+.019*Math.min(4,Math.hypot(tile[0]-p[0],tile[2]-p[2])),reduce,true,step);
 });
 for(const h of e.hits??[])recoil(f,ground(h.at),ground(h.to),t,.6,reduce);
}

// Intersect the flying silhouette with each threatened flagstone. Clipping
// keeps a single shadow legible on the stairs without covering safe tiles.
function clip(points,axis,bound,direction){
 if(points.length<3)return [];
 const out=[];
 let a=points.at(-1),da=(a[axis]-bound)*direction;
 for(const b of points){
  const db=(b[axis]-bound)*direction;
  if((da<0)!==(db<0)){
   const k=da/(da-db);
   out.push([mix(a[0],b[0],k),mix(a[1],b[1],k)]);
  }
  if(db>=0)out.push(b);
  a=b;da=db;
 }
 return out;
}
export function laneShadow(f,cells,clock,a){
 if(a<.01||!cells.length)return;
 const rows=rowsOf(cells);
 const span=Math.max(...rows.map(row=>row.right-row.left+1));
 const top=rows[0].z,height=rows.at(-1).z-top+1;
 const z=top+(height-1)*(.5+.158*sin(clock*1.754));
 const row=rows.reduce((r,q)=>Math.abs(q.z-z)<Math.abs(r.z-z)?q:r);
 const x=(row.left+row.right)*.5;
 const w=Math.min(2.362,.487*span),h=Math.min(1.806,.434*height);
 const sweep=.098*sin(4.71*clock);
 const panels=[[[0,.79],[-.182,.165],[0,-.686],[.182,.165]]];
 for(const k of [-1,1]){
  panels.push([[0,.304],[k*.475,.247],[k*.963,.449+sweep],[k*.697,-.051],[0,-.321]]);
  for(let j=0;j<4;j++){
   panels.push([[k*.418,.278],[k*(.987-.061*j),.367+sweep-.163*j],[k*.579,-.118]]);
  }
  panels.push([[0,-.283],[0,-.669],[k*.206,-.939],[k*.106,-.206]]);
 }
 for(const polygon of panels){
  for(const p of polygon){p[0]=p[0]*w+x;p[1]=p[1]*h+z}
 }
 for(const p of cells){
  const center=shift(p,0,.051);
  f.ink.spot(center,mul(side,.796),mul(front,.84),soot,.623*a);
  if(Math.abs(p[0]-x)>w+.53||Math.abs(p[2]-z)>h+.52)continue;
  for(const shape of panels){
   let q=clip(shape,0,p[0]-.485,1);
   q=clip(q,0,p[0]+.485,-1);
   q=clip(q,1,p[2]-.485,1);
   q=clip(q,1,p[2]+.485,-1);
   const pt=i=>[q[i][0],center[1],q[i][1]];
   for(let i=1;i<q.length-1;i++)f.ink.tri(pt(0),pt(i),pt(i+1),[.026,.017,.054],.816*a);
  }
 }
}
