// All travel and debris are sampled from the same clip clock as the rigs.
// The live tips can move right through impact; neither endpoint is cached.
import {PI,sin,smooth,clamp,arc,mul,add,sub,cross,unit,dot,lerp} from '../shrine/forge.mjs';
import {gilt,foil,paper,pearl,ice,lapis,sea,flame,stone} from '../v2/effects-paint.mjs';
import {impact,flight,grain,lift,place,pulse,ribbon} from '../v2/effects-strokes.mjs';
import {stroke,flake,bronze,sun} from './phoenix-fire-brush.mjs';

const amethyst=[.79,.32,1],plum=[.27,.091,.35],verdigris=[.033,.31,.47];
const frost={base:verdigris,wash:ice,fillet:pearl},copper={base:bronze,wash:flame,fillet:foil};
const both=[-1,1];

// Cut chips turn over in flight. A cut through the face alternates a
// stroke of leaf with the local stone, even against the pale quarry.
export function chips(f,p,t,i,wet=false,n=4){
 const v=clamp((t-.435)/.398);
 if(v<=0||v>=1)return;
 for(let j=0;j<n;j++){
  const k=i*13+j,a=k*2.4,h=grain(k+31),r=grain(k+8);
  const q=arc(p,a,.093+v*(.19+.44*r),4*v*(1-v)*(.207+.63*h));
  flake(f,q,.041+.064*h,a+v*(4+3*r),1-smooth(.51,1,v),wet?pearl:j%3?foil:amethyst,wet?verdigris:plum);
 }
}
function hammer({f,t,src,base,tiles,travel,cast,burst}){
 const end=lift(base,.085),at=u=>flight(src,end,u,.62);
 stroke(f,u=>at(u*travel),.121,cast*travel,sun,15);
 for(const [i,p] of tiles.entries()){
  const k=pulse(t,.413,.48,.581,.872);
  const a=i*2.4,tip=arc(p,a,.33,.015);
  const q=arc(p,a+1,.103,.014),r=arc(p,a+PI,.39,.017);
  for(const [x,y] of [[tip,q],[q,r],[q,arc(p,a-1.73,.3,.02)]]){
   f.line(x,y,.037,plum,.92*k,.68*k,0,f.ink);
   f.line(x,y,.016,gilt,k,k*.61);
  }
  f.gem(tip,arc(tip,a,.094*k,(.148+.3*grain(i))*k),.1*k,plum,i%2?amethyst:gilt,k);
  chips(f,p,t,i,false,f.compact?3:6);
 }
 f.glow(end,.68,gilt,.56*burst,.307);
 return at(travel);
}
function prism({f,t,src,goal,tiles,travel,cast,burst}){
 const cut=lerp(src,goal,.352),open=smooth(.095,.279,t)*(1-smooth(.49,.742,t));
 f.gem(lift(cut,-.224*open),lift(cut,.302*open),.179*open,plum,amethyst,open,t*PI);
 f.ring(cut,.29*open,.014,foil,.82*open,6,f.x,f.y,-t);
 const ray=lerp(src,goal,travel);
 f.line(src,ray,.044,plum,.89*cast,.67*cast,.18,f.ink);
 f.line(src,ray,.063,amethyst,cast,.82*cast,.873);
 f.line(src,ray,.014,paper,.85*cast,cast);
 if(travel>.352){
  const v=(travel-.352)/.648;
  for(const side of both){
   const q=add(ray,mul(f.x,.167*side*sin(PI*v*.84)));
   ribbon(f,u=>add(lerp(cut,q,u),mul(f.x,side*.109*sin(PI*u)*v)),side>0?ice:gilt,cast,.035,8);
  }
 }
 // A salt lens can reach a square past its initial target. Let a final
 // refraction touch that square even if the original mark has moved.
 const shaft=sub(goal,src),length=dot(shaft,shaft);
 if(burst>.01&&length>.04)for(const p of tiles){
  const q=lift(p,.521),u=dot(sub(q,src),shaft)/length;
  if(u<=1.035)continue;
  const end=lerp(goal,q,smooth(.392,.477,t));
  f.line(goal,end,.049,amethyst,.82*burst,.67*burst,.71);
  f.line(goal,end,.012,pearl,.746*burst,.31*burst);
  f.gleam(end,.147,foil,.74*burst,.38);
 }
 f.gleam(ray,.17+.25*burst,pearl,cast,.78);
 return ray;
}
function gore({f,t,src,goal,tiles,travel,cast,right}){
 for(const side of both){
  const at=u=>add(flight(src,goal,u,.063),mul(right,side*(.179+.24*sin(u*PI))));
  stroke(f,u=>at(travel*u),.079,cast*travel,copper);
  const tip=at(travel);
  f.gem(at(.84*travel),lift(tip,.14),.081,plum,foil,cast*travel,side);
 }
 for(const [i,p] of tiles.entries()){
  const a=i%2?-1:1,k=pulse(t,.387,.47,.552,.834);
  const b=add(p,mul(right,a*.298));
  f.gem(b,lift(add(b,mul(right,a*.094*k)),.449*k),.104*k,plum,amethyst,k);
  chips(f,p,t,i,false,3);
 }
 return lerp(src,goal,travel);
}

// The barbed head returns empty on a miss or a block. On a successful
// pull the chain takes up the slack as the victim's root slides and rises.
function hook({f,t,src,goal,e,units,ground,travel}){
 const h=e.hits?.[0],caught=h?.to&&h.at!==h.to;
 const v=smooth(.44,.935,t);
 const target=caught?place(units[h.id]?.root,[0,.752,0],
  lift(lerp(ground(h.at),ground(h.to),v),.72+.284*sin(PI*v))):goal;
 const back=smooth(caught?.782:.527,caught?.966:.805,t);
 const end=flight(src,target,travel*(1-back),.266);
 const a=pulse(t,.239,.337,.767,.969)*(1-back);
 const sag=.082+.187*(1-smooth(.391,.53,t))+.164*back;
 const length=Math.hypot(...sub(src,end)),stride=Math.max(f.compact?.2:.139,length/38);
 const n=Math.ceil(length/stride);
 if(n&&a>.01){
  const at=u=>flight(src,end,u,-sag*Math.min(1,length));
  const axis=unit(sub(end,src)),side=unit(cross(axis,f.eye));
  for(let i=0;i<n;i++){
   const x=at(i*stride/length),y=at(Math.min(1,(i+1)*stride/length));
   const mid=lerp(x,y,.5),w=mul(side,i%2?.039:.016);
   for(const sign of both){
    const m=add(mid,mul(w,sign));
    for(const [l,r] of [[x,m],[m,y]]){
     f.line(l,r,.019,stone,a,a,0,f.ink);
     f.line(l,r,.011,sign===1?foil:sea,a*.894,a*.679);
    }
   }
  }
  const barb=sub(end,mul(axis,.193));
  f.gem(barb,end,.057,stone,pearl,a);
  for(const sign of both)f.line(end,add(barb,mul(side,sign*.101)),.024,foil,a,a*.5);
  f.gleam(end,.164,ice,a,.41);
 }
 return end;
}
function hail({f,t,src,base,tiles,travel}){
 for(const [i,p] of tiles.entries()){
  const v=smooth(.189+.036*grain(4+i),impact+.029*grain(i),t);
  const h=1.19+.888*grain(i+41),tip=flight(src,p,v,h);
  const a=pulse(t,.183,.292,.463,.619);
  const tail=flight(src,p,Math.max(0,v-.089),h);
  f.line(flight(src,p,Math.max(0,v-.197),h),tip,.046,ice,.01,.85*a,.85);
  f.gem(tail,tip,.092,verdigris,pearl,a*v,i);
  f.glow(tip,.232,ice,a*.43);
  chips(f,p,t,i,true,f.compact?2:4);
 }
 return flight(src,base,travel,1.45);
}
function bite({f,t,src,goal,travel,cast,right,burst}){
 // Two opposing half-moons of rime close around the strike.
 const p=flight(src,goal,travel,.079),open=1-smooth(.324,.49,t);
 for(const sign of both){
  const at=u=>lift(add(p,mul(right,(u-.5)*.882)),sign*(.033+(.184+.348*open)*sin(PI*u)));
  stroke(f,at,.052,cast,frost,10);
  for(const j of [.212,.394,.607,.79]){
   const q=at(j);
   f.gem(q,lift(q,-sign*(j<.25||j>.75?.214:.128)),.062,verdigris,pearl,cast,j);
  }
 }
 f.glow(p,.397,sea,.4*burst);
 chips(f,p,t,0,true,7);
 return p;
}

// A bolt keeps the same elbows throughout its life. Only their offset
// breathes, so a slowed replay doesn't turn into a flickering random walk.
export function bolt(f,x,y,t,k,a,w=.029,n=9){
 if(a<.005)return;
 let last=x;
 for(let i=1;i<=n;i++){
  const u=i/n,r=k*71+i;
  const q=i===n?y:arc(lerp(x,y,u),r*2.4+t*5,
   (.085+.168*grain(r))*sin(PI*u),(.314*grain(r+23)-.157)*sin(PI*u));
  f.line(last,q,w*3.62,lapis,.452*a,.48*a,1);
  f.line(last,q,w,ice,.83*a,.97*a,.56);
  f.line(last,q,w*.365,pearl,.96*a,.89*a);
  last=q;
 }
}
function discharge({f,t,src,goal,tiles,travel,cast,burst}){
 const p=lerp(src,goal,travel);
 bolt(f,src,p,t,13,cast,.044,14);
 // Each copper plate takes its spark from a live pin on the nearest
 // stretch of cable. The branches stay anchored as the coil opens.
 const charged=[src,p],a=pulse(t,.37,.452,.515,.687);
 for(const [i,q] of tiles.entries()){
  const end=lift(q,.095);
  let x=src,best=Infinity;
  for(const v of charged){
   const d=sub(v,end),dd=dot(d,d);
   if(dd<best){best=dd;x=v}
  }
  charged.push(end);
  bolt(f,x,end,t,i,.72*a,.023,5);
  f.ring(end,.271,.021,gilt,.8*burst,6,undefined,undefined,t);
  if(!f.compact)chips(f,q,t,i,false,2);
 }
 return p;
}
function lance({f,t,src,goal,tiles,travel,cast}){
 for(const [i,p] of tiles.entries()){
  const end=lift(p,.126),at=u=>flight(src,end,u,1.34+.129*i);
  const a=at(travel*.847),b=at(travel);
  stroke(f,u=>at(travel*u),.062,cast*travel,copper,16);
  f.gem(a,b,.099,lapis,pearl,cast*travel,i);
  bolt(f,at(travel*.35),b,t,i,cast*travel,.026,7);
  chips(f,p,t,i);
 }
 return flight(src,goal,travel,1.268);
}
function arcFlash({f,t,src,goal,travel,tiles,right,cast,burst}){
 const at=u=>add(flight(src,goal,u,.221),mul(right,.283*sin(PI*u)*sin(11*u-8*t)));
 const p=at(travel);
 stroke(f,u=>at(travel*u),.066,cast*travel,frost,25);
 ribbon(f,at,sea,cast*.73,.069,14,Math.max(0,travel-.39),travel);
 f.gleam(p,.31,pearl,cast,.68);
 for(const [i,q] of tiles.entries()){
  const v=smooth(.389,.484,t);
  bolt(f,p,lerp(p,lift(q,.112),v),t,i,.79*burst,.022,6);
  if(!f.compact)f.glow(q,.287,ice,burst*.48,.184);
 }
 return p;
}

export const strikes={Hammer:hammer,Prism:prism,Gore:gore,Hook:hook,Hail:hail,Bite:bite,
 Discharge:discharge,'Sky lance':lance,Arc:arcFlash};
