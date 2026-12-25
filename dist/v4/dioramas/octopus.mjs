// The octopus that holds the ship. It breathes, its arms sway, and one of
// them comes down on the marked strip of deck. Four lit lanterns send it home.
import * as T from '../../shrine/vendor/three.module.min.js';
import {PI,TAU,sin,cos,smooth,zero,arc,shift,mix,tint,unit,sub,add,mul,cross,GLOW,GLAZE,WOOD,CLOTH} from '../../shrine/forge.mjs';
import {sheet,drift} from './works.mjs';

const skin=['8e2438','a93040','6f1c38','c2463f'],belly=['efb48e','f6cfa4','dd9478'];
// An arm along a curve. Suckers run in two rows down the side facing `inward`.
export function arm(m,path,w,inward,{n=56,ring=14}={}){
 const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),line=curve.getPoints(n).map(p=>p.toArray());
 const width=t=>w*((1-t)**.8*.94+.06);
 const frames=line.map((p,i)=>{
  const d=unit(sub(line[Math.min(n,i+1)],line[Math.max(0,i-1)])),face=typeof inward==='function'?inward(p,i/n):inward;
  let a=sub(face,mul(d,face[0]*d[0]+face[1]*d[1]+face[2]*d[2]));if(Math.hypot(...a)<.05)a=cross(d,[0,0,1]);a=unit(a);
  return {p,d,a,b:cross(d,a)};
 });
 const at=(u,v)=>{const i=Math.round(v*n),f=frames[i],q=u*TAU,k=width(v),flat=cos(q)>0?.8:1;return add(f.p,add(mul(f.a,k*cos(q)*flat),mul(f.b,k*sin(q))))};
 sheet(m,at,(u,v)=>{const q=cos(u*TAU);if(q>.42)return tint(belly[Math.floor(v*n)%2],.94+.1*q);const s=drift(u*9+w*31,v*24);return s>.63?'e2893f':s>.55?skin[3]:tint(skin[Math.floor(v*30)%2],.82+.35*drift(u*6,v*40)-.12*q)},ring,n,GLAZE);
 for(let i=2;i<n-2;i++){const f=frames[i],k=width(i/n);if(k<.028||i%(k>.14?2:1)&&k>.14)continue;for(const s of [-1,1]){
  const c=add(f.p,add(mul(f.a,k*.76),mul(f.b,s*k*.42))),q=k*.27,R=(a,e,h)=>add(c,add(mul(f.a,h),add(mul(f.b,e*cos(a)),mul(f.d,e*sin(a)))));
  for(let j=0;j<8;j++){const a=j*TAU/8,b=a+TAU/8;m.quad(R(a,q*1.1,0),R(b,q*1.1,0),R(b,q*.72,q*.5),R(a,q*.72,q*.5),belly[1],GLAZE);m.tri(R(a,q*.72,q*.5),R(b,q*.72,q*.5),R(0,0,q*.2),'8a3a3e',GLAZE)}
 }}
}
function body(m){
 // The mantle leans back over the broken rail.
 const lump=(u,v)=>{
  const a=u*TAU,y=mix(-2.3,2.95,v),neck=y<.72,R=neck?mix(1.25,.92,smooth(-2.3,.72,y)):1.3*Math.sqrt(Math.max(0,1-((y-1.55)/1.4001)**2))**.9;
  const k=Math.max(neck?R:0,neck?0:Math.max(R,.94*(1-smooth(.72,1.05,y)))),fold=1+.035*sin(a*9+y*2)*smooth(2.4,.6,y);
  return [k*fold*sin(a)*1.02,y,k*fold*cos(a)*.88-.34*smooth(.6,2.9,y)];
 };
 sheet(m,lump,(u,v)=>{
  const front=cos(u*TAU),y=mix(-2.3,2.95,v),s=drift(u*16,v*13),t=drift(u*34+3,v*28);
  if(s>.66&&y>.7)return tint('ea9a48',.85+.3*t);
  if(s>.6&&y>.7)return 'c9573f';
  return tint(y<.4&&front>.2?'c4584c':skin[t>.6?1:0],.74+.5*t+.1*front);
 },64,58,GLAZE);
 // Warts and a pale crown of horns above the eyes.
 for(let i=0;i<46;i++){const u=drift(i*3.1,7)*2%1,v=mix(.58,.95,(i*.618)%1),p=lump(u,v);m.oval(p,[.05+.05*drift(i,2),.05,.05],i%3?skin[3]:'e8a052',GLAZE,8,5,.7)}
 for(const s of [-1,1]){
  const e=[s*.62,.62,.74],P=(x,y,z=0)=>shift(e,x,y,z);
  m.oval(P(0,0,-.1),[.42,.4,.36],skin[0],GLAZE,20,12,.9);
  m.oval(P(s*.03,-.01,.08),[.29,.27,.24],'ffc53d',GLOW,20,12);
  m.oval(P(s*.04,-.02,.27),[.19,.062,.07],'150c1c',GLAZE,14,7,.7);m.oval(P(s*.04-.09,.09,.31),[.035,.03,.02],'fffbe0',GLOW,8,5);
  // A heavy lid drawn down toward the middle gives it the scowl.
  m.tube(Array.from({length:9},(_,i)=>{const u=i/8-.5;return P(u*.8,.24+.09*cos(u*PI)+s*u*.26,.13-.5*u*u)}),[.03,.07,.095,.11,.115,.11,.095,.07,.03],skin[2],GLAZE,10,true);
  m.tube(Array.from({length:7},(_,i)=>{const u=i/6-.5;return P(u*.66,-.24-.06*cos(u*PI),.13-.4*u*u)}),[.02,.045,.06,.062,.06,.045,.02],skin[3],GLAZE,8,true);
  for(let i=0;i<3;i++)m.rod(P(s*(.05+.14*i),.36-.03*i,-.02),P(s*(.1+.2*i),.66-.09*i,-.1),.06-.01*i,.006,'e8a052',GLAZE,7);
 }
 // The siphon.
 m.tube([[.0,-.05,.86],[.05,.03,1.05],[.16,.02,1.2]],[.17,.15,.17],skin[1],GLAZE,14);m.oval([.17,.02,1.2],[.12,.12,.02],'2a0f20',GLAZE,12,5);
}
// Seen from behind, tall things at the back would hang over the whole deck.
export const fronted=view=>cos(view.yaw)>.1&&view.span>5;
export function octopus(ctx,{mast,far}){
 const {board:b,make,updates}=ctx,seat=[1.12,2.02,-5.6];
 const head=make('The octopus',seat,body);
 // Each arm turns about its root, so that it can sway and sink.
 const arms=[],limb=(name,root,path,w,face,sway=.03)=>{const o=make(name,root,m=>arm(m,path.map(p=>sub(p,root)),w,typeof face==='function'?(p,t)=>face(add(p,root),t):face));arms.push([o,root,sway,arms.length*1.7]);return o};
 const wind=(p,y0,y1,turns,R,from=0)=>Array.from({length:Math.round(turns*7)+1},(_,i)=>{const t=i/(turns*7);return [p[0]+R*(1-.3*t)*sin(from+t*turns*TAU),mix(y0,y1,t),p[2]+R*(1-.3*t)*cos(from+t*turns*TAU)]});
 const to=p=>q=>[p[0]-q[0],0,p[2]-q[2]];
 limb('Arm round the mainmast',[.2,.7,-5.6],[[.2,.7,-5.6],[-.5,1.55,-5.75],...wind(mast,1.75,3.75,2.3,.36,2.2),[-1.0,4.15,-4.95],[-.72,4.3,-4.75],[-.62,4.12,-4.62],[-.76,4.05,-4.66]],.27,to(mast),.006);
 limb('Arm round the mizzen',[2.2,.7,-5.7],[[2.2,.7,-5.7],[3.1,1.9,-5.95],...wind(far,2.75,4.1,1.6,.33,4.3),[4.9,4.45,-4.9],[5.1,4.6,-4.75],[5.02,4.42,-4.62]],.24,to(far),.006);
 limb('Reaching arm',[2.0,1.4,-5.4],[[2.0,1.3,-5.5],[2.7,2.4,-5.4],[3.25,3.6,-5.1],[3.0,4.7,-4.75],[2.35,5.05,-4.45],[1.95,4.7,-4.25],[2.15,4.35,-4.2],[2.4,4.5,-4.25],[2.36,4.65,-4.3]],.27,p=>[2.3-p[0],4.3-p[1],.6],.05);
 // Two hold the hull from the sea, and two rise beyond the reef.
 limb('Arm over the bow',[-5.6,-.4,.2],[[-5.6,-.45,.2],[-5.75,.7,-.05],[-5.35,1.9,-.5],[-4.8,2.72,-1.0],[-4.2,2.86,-1.32],[-3.85,2.62,-1.2],[-3.95,2.42,-1.0],[-4.12,2.5,-.98]],.25,p=>[.6,-.6,-.8],.012);
 limb('Arm in the west water',[-6.05,-.4,2.6],[[-6.05,-.5,2.6],[-6.15,.5,2.7],[-5.85,1.35,2.85],[-5.35,1.75,2.85],[-5.0,1.45,2.75],[-5.2,1.15,2.7],[-5.42,1.3,2.72]],.2,p=>[-5.3-p[0],1.3-p[1],0],.07);
 limb('Arm in the east water',[6.2,-.4,.6],[[6.2,-.5,.6],[6.35,.6,.5],[6.15,1.6,.55],[5.7,2.1,.7],[5.35,1.8,.8],[5.5,1.5,.82],[5.72,1.62,.8]],.2,p=>[5.7-p[0],1.7-p[1],0],.07);
 // The arm that strikes lies along one column of the deck.
 const slam=make('Striking arm',[0,0,-5.9],m=>arm(m,[[0,-.6,-.25],[.03,.1,.1],[-.04,.24,1.1],[.05,.2,2.2],[-.05,.17,3.3],[.06,.12,4.3],[.0,.1,4.95],[-.14,.16,5.2],[-.2,.3,5.12]],.27,[0,-1,0],{n:64}));slam.visible=false;
 make('Splintered rail',zero,m=>{for(let i=0;i<20;i++){const x=i<10?-.62-.02*i:2.8+.02*i,y=1.0+(i%10)*.06,a=(i<10?-1:1);m.rod([x,y,-5.4-(i%5)*.11],[x+a*-.32+.2*sin(i*3),y+.3+.2*sin(i*5),-5.2-(i%5)*.13],.045,.004,i%2?'8c9a94':'5d5248',WOOD,4)}});
 const foam=make('Broken water',zero,m=>{for(const [x,z,k] of [[-5.62,.12,.42],[-6.05,2.6,.36],[6.2,.6,.36]])for(let j=0;j<3;j++)for(let i=0;i<18;i++){const a=i*TAU/18,q=k*(.8+.34*j)+.03*sin(i*3+j);if((i*7+j*5)%9>1+j)m.quad(arc([x,.04,z],a,q),arc([x,.04,z],a+.3,q),arc([x,.04,z],a+.27,q+.05),arc([x,.04,z],a+.03,q+.05),j?'8fd8cc':'e8fbf2',CLOTH)}});
 updates.push((t,s,view,still,clip)=>{
  const e=clip?.event,k=clip?.progress??1,after=e?.frame?.solved&&!s.solved?smooth(.25,1,k):+!!s.solved,time=still?1.3:t;
  const breath=1+.018*sin(time*1.15);
  head.scale.set(breath,1/breath,breath);head.position.set(seat[0],seat[1]-6*after+.05*sin(time*.7),seat[2]);head.rotation.set(.03*sin(time*.6),.07*sin(time*.37),.025*sin(time*.5));head.visible=after<.98&&fronted(view);
  for(const [o,p,a,f] of arms){o.rotation.set(a*sin(time*.8+f),0,a*1.3*sin(time*.63+f));o.position.set(p[0],p[1]-5*after,p[2]);o.visible=after<.98}
  foam.visible=after<.98;foam.position.y=.008*sin(time*2);
  const hit=e?.kind==='surge'&&e.name==='Octopus slam';slam.visible=hit&&k<.97;
  if(hit){
   // Rear up, fall on the strip, lie there, and slide back.
   const c=b.cell(e.from),rise=smooth(0,.24,k),fall=smooth(.27,.4,k)**2,back=smooth(.68,.97,k),mean=.102+.38*c.level;
   slam.position.set(c.x,mix(-3,mean+.04,rise)-3.4*back,-5.95);slam.rotation.x=-1.25*(1-fall)*rise-.5*back+(k>.4&&k<.5?-.05*sin((k-.4)*10*PI):0);
  }
 });
}
