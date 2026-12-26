// The octopus that holds the ship. Seven arms wrap the wreck and its reef.
// The eighth reaches over the marked deck during a slam.
import * as T from '../../shrine/vendor/three.module.min.js';
import {PI,TAU,sin,cos,smooth,zero,arc,shift,mix,tint,unit,sub,add,mul,cross,lerp,dot,rng,GLOW,GLAZE,WOOD} from '../../shrine/forge.mjs';
import {sheet,drift} from './works.mjs';

const oxblood='74122e',coral='db423c',wine='461531',cream='ffe1aa',peach='ec9176';
const hide=(u,v)=>[42+u,v],tentacle=(u,v)=>[44+u,v];
const path=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n));

// Raised, hollow cups. Tilt each pair away from the centre of the web and
// space them by the local arm diameter, even on a tightly curled tip.
function cup(m,f,k,s){
 const axis=unit(add(f.a,mul(f.b,.51*s))),across=cross(f.d,axis);
 const centre=add(f.p,add(mul(f.a,k*.677),mul(f.b,k*s*.385)));
 const ring=(r,h)=>path(8,u=>add(centre,add(mul(axis,h*k),
  add(mul(across,k*r*cos(u*TAU)),mul(f.d,k*r*sin(u*TAU))))));
 const base=ring(.289,0),lip=ring(.337,.17),rim=ring(.241,.232),bore=ring(.18,.139);
 m.join(base,lip,'c75f4e',GLAZE,false);
 m.join(lip,rim,cream,GLAZE,false);
 m.join(rim,bore,'dc8a60',GLAZE,false);
 m.fan(bore,wine,GLAZE,add(centre,mul(axis,.123*k)));
}
export function arm(m,knots,w,inward,{n=64,ring=20}={}){
 const curve=new T.CatmullRomCurve3(knots.map(p=>new T.Vector3(...p)));
 const line=curve.getPoints(n).map(p=>p.toArray()),frames=[];
 const width=t=>w*(.944*(1-t**1.36)**.872+.056);
 for(let i=0;i<=n;i++){
  const p=line[i],d=unit(sub(line[Math.min(n,i+1)],line[Math.max(0,i-1)]));
  const project=v=>sub(v,mul(d,dot(v,d)));
  let face=project(typeof inward==='function'?inward(p,i/n):inward);
  const old=i?project(frames[i-1].a):null;
  if(Math.hypot(...face)<.04)face=old||cross(d,[1,0,0]);
  const a=old?unit(lerp(unit(old),unit(face),.42)):unit(face);
  frames.push({p,d,a,b:cross(d,a)});
 }
 const at=(u,v)=>{
  const f=frames[Math.round(v*n)],q=u*TAU;
  const k=width(v)*(1+.028*sin(44*v+q*2)+.018*cos(7*q+v*12));
  return add(f.p,add(mul(f.a,k*cos(q)*(cos(q)>0?.81:1)),mul(f.b,k*sin(q))));
 };
 sheet(m,at,u=>cos(u*TAU)>.44?peach:coral,ring,n,GLAZE,false,tentacle);
 // The edge of the web and two fine ridges of muscle run round every bend.
 for(const side of [-1,1])for(const u of [.173,.211]){
  const rail=path(n,t=>at(side*u,t)),girth=path(n,t=>width(t)*(u<.2?.059:.031));
  m.tube(rail,girth,u<.2?'ffbf83':oxblood,GLAZE,5);
 }
 let span=0;
 for(let i=1;i<n-1;i++){
  span+=Math.hypot(...sub(line[i],line[i-1]));
  const k=width(i/n);
  if(k<.042||span<.707*k)continue;
  for(const s of [-1,1])cup(m,frames[i],k,s);
  span=0;
 }
}

// Several widths along a single spline give the mantle a pointed rear, a
// low brow, a narrow neck and a skirt that fans out into the arms.
const profile=new T.CatmullRomCurve3([
 [1.32,-2.61,0],[1.385,-1.37,.024],[1.281,-.52,.055],[1.124,.171,.098],
 [1.173,.821,.092],[1.358,1.337,.026],[1.533,2.074,-.105],
 [1.468,2.716,-.32],[1.075,3.291,-.53],[.572,3.594,-.697],[.004,3.703,-.748]
].map(p=>new T.Vector3(...p)),false,'catmullrom',.465);
function mantle(u,v){
 const a=u*TAU,{x:r,y,z}=profile.getPoint(v),web=1-smooth(.263,.596,v);
 const d=r*(1+web*(.071*cos(a*9+v*4)+.04*sin(a*5-v*7))+
   .022*sin(a*13+3.12*v)*sin(v*PI)+.028*(drift(sin(a)*3+5*v,cos(a)*3+v*4)-.5));
 return [d*sin(a)+.181*smooth(.472,.946,v),y,z+.893*d*cos(a)];
}
function body(m){
 sheet(m,mantle,()=>coral,80,74,GLAZE,false,hide);
 const r=rng(476);
 for(const side of [-1,1]){
  // Swept brow ridges, with the largest crease beside the eye socket.
  for(let i=0;i<7;i++){
   const line=path(24,t=>mantle(side*(.037+i*.031+.264*t*t+.052*sin(PI*t)),.451+.433*t-.031*i));
   m.tube(line,path(24,t=>.007+(.051-.004*i)*sin(PI*t)),i%2?oxblood:'f05536',GLAZE,6);
  }
  for(let i=0;i<5;i++){
   const line=path(13,t=>mantle(side*(.029+i*.046+.017*sin(PI*t)),.316-.23*t+.01*i));
   m.tube(line,path(13,t=>.028+.058*sin(PI*t)),i%2?oxblood:'c63634',GLAZE,7);
  }
  const p=[side*.689,.874,.918],P=(x,y,z=0)=>shift(p,side*x,y,z);
  m.oval(P(.039,0,-.076),[.565,.576,.404],oxblood,GLAZE,26,17,.965);
  m.oval(P(.034,0,.115),[.425,.439,.299],wine,GLAZE,26,16,.965);
  for(const [h,q,c] of [[.346,.147,oxblood],[.417,.075,coral],[.489,.045,'fe8651'],[-.344,.083,'d83d39'],[-.425,.037,oxblood]]){
   const upper=h>0;
   const crease=path(14,t=>{const x=t-.5;return P(x*1.151,h+(upper?.126:-.077)*cos(x*PI)+x*(upper?.426:.158),.291-.796*x*x)});
   m.tube(crease,path(14,t=>q*(.153+.847*sin(t*PI))),c,GLAZE,8);
  }
  // Papillae above each eye, receding towards the mantle.
  for(let i=0;i<5;i++){
   const q=P(.214+i*.094,.551-i*.071,.058-i*.078);
   m.tube([q,shift(q,.115*side,.244,-.073),shift(q,(.21+.047*i)*side,.533-.063*i,-.168)],
    [.151,.103,.004],i%2?'e15834':'ee7031',GLAZE,8);
  }
 }
 // Concentrate the raised spots along the flanks, leaving the face clear.
 for(let i=0;i<158;i++){
  const u=r(.056,.944),v=r(.518,.924),p=mantle(u,v),d=r(.022,.088);
  m.oval(p,[d,d*.789,d],i%9===0?'ffb45c':i%3?oxblood:'d44736',GLAZE,7,4,.85);
 }
 // The funnel is tucked to one side under the mantle.
 const duct=[[.812,.134,.612],[1.027,-.139,.771],[1.267,-.217,.815],[1.364,-.285,.898]];
 m.tube(duct,[.213,.164,.149,.155],oxblood,GLAZE,12);
 m.oval(duct.at(-1),[.109,.117,.063],wine,GLAZE,12,6);
}
// The horizontal pupil and two reflected highlights shut with the iris.
function eye(m){
 m.oval(zero,[.371,.332,.258],'ffae21',GLOW,32,20,1);
 for(let i=0;i<44;i++){
  const a=i*TAU/44;
  const iris=t=>[.37*t*cos(a),.33*t*sin(a),.009+.258*Math.sqrt(1-t*t)];
  m.tube([iris(.31),iris(.57),iris(.79),iris(.967)],[.006,.014,.016,.005],
   i%3?'ffe573':'cc561a',i%3?GLOW:GLAZE,5);
 }
 m.oval([0,0,.239],[.306,.101,.063],'130c21',GLAZE,26,12,.984);
 m.oval([-.088,.078,.304],[.056,.038,.019],'ffffdf',GLOW,12,6);
 m.oval([-.015,.042,.306],[.019,.016,.013],'ffe48c',GLOW,8,4);
}

// Fit the striking arm to the *announced* column. A hit can run from a
// high quarterdeck down to the reef, with safe shelter between. Deform the
// rest mesh once per change of target, never from a previous deformation.
function strikingArm(mesh,board){
 const origin=-5.95;
 let lane=-1,rest;
 return function aim(e,k){
  const first=board.cell(e.from);
  if(lane!==first.col){
   lane=first.col;
   const {position,normal}=mesh.geometry.attributes;
   rest??={p:position.array.slice(),n:normal.array.slice()};
   const cells=board.cells.filter(c=>c.col===lane).sort((a,b)=>a.z-b.z);
   const length=(board.cell(e.to).z+.207-origin)/5.2;
   const height=z=>{
    if(z<=cells[0].z)return cells[0].y;
    for(let i=1;i<cells.length;i++){
     if(z>cells[i].z)continue;
     const a=cells[i-1],b=cells[i];
     return mix(a.y,b.y,smooth(a.z,b.z,z));
    }
    return cells.at(-1).y;
   };
   for(let i=0;i<position.count;i++){
    const j=i*3,z=rest.p[j+2]*length,at=z+origin;
    position.setXYZ(i,rest.p[j],rest.p[j+1]+height(at)-first.y,z);
    const slope=(height(at+.031)-height(at-.031))/.062;
    normal.setXYZ(i,...unit([rest.n[j],rest.n[j+1],rest.n[j+2]/length-slope*rest.n[j+1]]));
   }
   position.needsUpdate=normal.needsUpdate=true;
   mesh.geometry.computeBoundingSphere();
  }
  const rise=smooth(0,.24,k),fall=smooth(.27,.426,k)**2,back=smooth(.654,.97,k);
  const impact=.052*sin(PI*smooth(.426,.559,k));
  mesh.position.set(first.x,mix(-3,first.y+.109,rise)-3.4*back,origin);
  mesh.rotation.x=-1.118*(1-fall)*rise-.522*back-impact;
  mesh.scale.z=(.39+.61*fall)*(1-.68*back);
 };
}

export function octopus(ctx,{mast,far}){
 const {board:b,make,landmark,updates}=ctx,seat=[1.186,2.492,-5.72];
 const head=landmark('The octopus',seat,body);
 const eyes=[-1,1].map(s=>make('Eye of the deep '+s,[s*.731,.853,1.187],eye,head));
 // Each arm turns about its root, so that it can sway and sink.
 const arms=[],limb=(name,root,path,w,face,sway=.03)=>{const o=make(name,root,m=>arm(m,path.map(p=>sub(p,root)),w,typeof face==='function'?(p,t)=>face(add(p,root),t):face));arms.push([o,root,sway,arms.length*1.7]);return o};
 const wind=(p,y0,y1,turns,R,from=0)=>Array.from({length:Math.round(turns*7)+1},(_,i)=>{const t=i/(turns*7);return [p[0]+R*(1-.3*t)*sin(from+t*turns*TAU),mix(y0,y1,t),p[2]+R*(1-.3*t)*cos(from+t*turns*TAU)]});
 const to=p=>q=>[p[0]-q[0],0,p[2]-q[2]];
 limb('Arm round the mainmast',[.2,.7,-5.6],[[.2,.7,-5.6],[-.5,1.55,-5.75],...wind(mast,1.75,3.75,2.3,.36,2.2),[-1.0,4.15,-4.95],[-.72,4.3,-4.75],[-.62,4.12,-4.62],[-.76,4.05,-4.66]],.27,to(mast),.006);
 limb('Arm round the mizzen',[2.2,.7,-5.7],[[2.2,.7,-5.7],[3.1,1.9,-5.95],...wind(far,2.75,4.1,1.6,.33,4.3),[4.9,4.45,-4.9],[5.1,4.6,-4.75],[5.02,4.42,-4.62]],.24,to(far),.006);
 limb('Reaching arm',[2.0,1.4,-5.4],[[2.0,1.3,-5.5],[2.7,2.4,-5.4],[3.361,3.735,-4.712],[3.235,4.947,-4.133],[2.49,5.336,-3.817],[2.109,4.953,-3.723],[2.254,4.559,-3.628],[2.585,4.682,-3.65],[2.531,4.945,-3.748]],.388,p=>[2.75-p[0],4.6-p[1],1.3],.05);
 // A seventh arm curls round the broken foremast. The eighth is the
 // striking arm that rises from the water on the enemy turn.
 limb('Arm beyond the broken mast',[-1.16,.2,-5.72],[[-1.16,.2,-5.72],[-2.63,1.51,-5.68],[-3.61,2.96,-5.63],[-4.74,3.84,-5.46],[-4.953,4.812,-5.17],[-4.26,5.562,-5.02],[-3.58,5.292,-4.918],[-3.575,4.785,-4.827],[-3.94,4.65,-4.831],[-4.054,4.958,-4.924]],.449,p=>[-4.01-p[0],4.984-p[1],1.35],.038);
 limb('Arm over the bow',[-5.78,-.47,.105],[[-5.78,-.47,.105],[-5.916,.831,-.094],[-5.643,2.23,-.637],[-5.075,3.188,-1.097],[-4.46,3.272,-1.32],[-4.061,2.85,-1.231],[-4.187,2.58,-.965],[-4.495,2.691,-.881]],.394,p=>[-4.986-p[0],1.814-p[1],1.121],.027);
 limb('Arm in the west water',[-6.047,-.36,2.138],[[-6.047,-.36,2.138],[-6.015,.573,2.196],[-5.387,1.56,2.684],[-4.601,1.989,2.916],[-4.099,1.707,2.962],[-4.148,1.231,2.915],[-4.516,1.222,2.884],[-4.602,1.449,2.93]],.322,p=>[-4.932-p[0],1.156-p[1],1.348],.056);
 limb('Arm in the east water',[6.21,-.51,.397],[[6.21,-.51,.397],[6.346,.662,.52],[6.193,1.94,.76],[5.656,2.782,.742],[5.141,2.594,.805],[5.078,2.139,.818],[5.365,2.066,.847],[5.471,2.281,.803]],.373,p=>[5.21-p[0],1.421-p[1],1.17],.051);
 // The arm that strikes lies along one column of the deck.
 const slam=make('Striking arm',[0,0,-5.9],m=>arm(m,[[0,-.6,-.25],[.03,.1,.1],[-.04,.24,1.1],[.05,.2,2.2],[-.05,.17,3.3],[.06,.12,4.3],[.0,.1,4.95],[-.14,.16,5.2],[-.2,.3,5.12]],.417,[0,-1,0],{n:72}));slam.visible=false;
 const strike=strikingArm(slam,b);
 make('Splintered rail',zero,m=>{for(let i=0;i<20;i++){const x=i<10?-.62-.02*i:2.8+.02*i,y=1.0+(i%10)*.06,a=(i<10?-1:1);m.rod([x,y,-5.4-(i%5)*.11],[x+a*-.32+.2*sin(i*3),y+.3+.2*sin(i*5),-5.2-(i%5)*.13],.045,.004,i%2?'8c9a94':'5d5248',WOOD,4)}});
 const foam=make('Broken water',zero,m=>{
  const r=rng(581);
  for(const [x,z,k] of [[-5.798,.105,.438],[-6.031,2.173,.362],[6.222,.503,.392]]){
   for(let i=0;i<24;i++){
    const a=TAU*i/24,d=k*r(1.032,1.646),p=arc([x,.049,z],a,d),w=r(.053,.151);
    m.oval(p,[w,w*r(.647,1.241),w],i%2?'f6fff4':'9ae7e2',GLAZE,7,4);
    if(i%3)continue;
    const q=arc(p,a,.166,r(.214,.517));
    m.tube([p,shift(lerp(p,q,.5),0,.072),q],[w*.626,w*.409,.006],'c0f1f3',GLAZE,5);
    m.oval(arc(q,a,.067,.098),[.033,.052,.034],'e1fffc',GLAZE,6,4);
   }
   for(let i=0;i<3;i++){
    const swell=path(25,t=>arc([x,.044,z],t*TAU,k*(1.231+.322*i+.064*sin(TAU*t*6)),.008*sin(TAU*t*3)));
    m.tube(swell,.012,i%2?'4886ad':'a3dfdf',GLAZE,4);
   }
  }
 });
 updates.push((t,s,view,still,clip)=>{
  const e=clip?.event,k=clip?.progress??1,after=e?.frame?.solved&&!s.solved?smooth(.25,1,k):+!!s.solved,time=still?1.3:t;
  const hit=!s.solved&&e?.kind==='surge'&&e.name===b.dungeon.hazard.name;
  const recoil=hit?sin(PI*smooth(.26,.64,k)):0,breath=1+.025*sin(time*1.15);
  head.scale.set(breath,1/breath,breath);
  head.position.set(seat[0],seat[1]-7*after+.071*sin(time*.7)-.258*recoil,seat[2]);
  head.rotation.set(-.062+.031*sin(time*.6)+.093*recoil,-.194+.057*sin(time*.37),.023*sin(time*.5));
  head.visible=after<.98;
  const blink=still?0:smooth(.984,1,cos(time*1.313));
  for(let i=0;i<eyes.length;i++){
   const iris=eyes[i];
   iris.rotation.set(-.233,(i?1:-1)*.177+.046*sin(time*.918),i?.21:-.21);
   iris.scale.y=1-.988*blink-.18*recoil*(1-blink);
  }
  for(const [o,p,a,f] of arms){o.rotation.set(a*sin(time*.8+f),0,a*1.3*sin(time*.63+f));o.position.set(p[0],p[1]-6.2*after,p[2]);o.visible=after<.98}
  foam.visible=after<.98;foam.scale.y=1+.157*sin(time*2.7)+recoil*.969;
  slam.visible=hit&&k<.97;
  if(slam.visible)strike(e,k);
 });
}
