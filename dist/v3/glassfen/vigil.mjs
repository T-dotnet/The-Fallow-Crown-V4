// Glassfen's watch carries three variations of the broken sun in the cliff.
// Each fitting sits on a moving piece of the original patrol, in its own
// coordinates. In particular the .85 hood and the rolled shield keep their
// measurements, and nothing here touches the skinned cloth or live string.
import {Forge,PI,sin,cos,lerp,zero,METAL,ENAMEL} from '../../shrine/forge.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {frame,leaf,rays,stone,gold,garnet,amber} from './regalia-craft.mjs';

const fitted=new WeakSet(),both=[-1,1];
const peacock=['0f2438','085059','269c93','c2fad7'];
const red=['4a1424','8c1618','e04d21','ffc758'];
const ivory=['87502f','e1bb88','fff0c8','fffbe4'];
const shadow=['152033','183846','377387','b7e9e3'];

// The spokes stand on alternating plates in the old aureole. The broken
// tooth and the copper staple on the left stay completely exposed.
function sun(m,small){
 for(const s of both){
  for(const i of [0,2,3,5]){
   if(s<0&&i===3)continue;
   const a=.227+i*.208;
   const ray=(t,v,h)=>{
    const angle=a+.067*t*t+.131*v;
    const r=.174+[.156,0,.128,.119,0,.082][i]*t;
    return [s*r*sin(angle),.106+r*cos(angle),
     -.125+.049*sin(angle)+.004+.009*t+.021*h+.013*sin(PI*t)-.035*t*t];
   };
   leaf(m,small,ray,i===3?gold:i===2?peacock:red,gold,6,true);
   if(i===0||i===5){
    const p=frame(ray(.393,0,1),[s*.23,.18,1]);
    stone(m,small,p,.015,i===0?amber:garnet,gold,1.35);
   }
  }
 }
}

// A fan of folded vitreous feathers turns down each side of the icon.
// Work in the original shield blank before its .16 radian yaw in the hand.
function iconFrame(m,small){
 const blank=new Forge();
 for(const s of both){
  for(let i=0;i<3;i++){
   const wing=(u,v,h)=>{
    const t=i+u;
    return [s*(.175+.046*sin(t*.97)+.027*sin(PI*u)+v*.032),
     .263-.161*t+.012*v,.031+.014*cos(1.97*t)+.013*h+.013*sin(PI*u)];
   };
   leaf(blank,small,wing,i===1?peacock:shadow,gold,7,true);
  }
  const pivot=frame([s*.17,.238,.061],[s*.467,.18,1]);
  blank.rod(pivot(0,0,-.043),pivot(),.019,.022,gold[1],METAL,small?6:10);
  rays(blank,pivot,.048,8);
  stone(blank,small,pivot,.025,garnet,gold,1.26);
 }
 m.stamp(blank,zero,.16);
}

function lance(m,small){
 // Return both wings into the bronze sockets below the sharpened point.
 for(const s of both){
  leaf(m,small,(u,v,h)=>[s*(.023+.073*sin(u*2.84)+.021*v),
   .873+.229*u-.012*v,.008+.011*h+.016*sin(PI*u)],peacock,gold,7,true);
  const p=frame([.08*s,.95,.033],[.38*s,0,1]);
  stone(m,small,p,.014,amber);
 }
}

function ibis(m,small){
 // A pale fan on the free temple balances the original carved bird and
 // long red feathers on the right. Its tips curve clear of the quiver.
 const root=[-.108,.182,.073];
 for(const [i,tone] of [ivory,peacock,ivory].entries()){
  leaf(m,small,(t,v,h)=>[
   -.096-(.052+.051*i)*t-.018*sin(PI*t)+.026*v,
   .178+(.182-.061*i)*t+.034*sin(PI*t)+.019*v,
   .065-(.172+.017*i)*t+.015*h],tone,gold,8,true);
 }
 const p=frame(root,[-.62,.37,1]);
 rays(m,p,.051,10);
 stone(m,small,p,.03,peacock,gold,1.27);
}

function bow(m,small){
 // A split ivory flight below each recurve. The entire channel behind
 // the grip and between the nocks remains free for the working bowstring.
 for(const s of both){
  for(const i of [0,1]){
   leaf(m,small,(t,v,h)=>[
    .022-.011*t+.012*h,s*(.228+(.155-.039*i)*t+.009*v),
    .131+(.028+.036*i)*t+.027*v+.015*sin(PI*t)],i?peacock:ivory,gold,6);
  }
  stone(m,small,frame([.033,s*.265,.164],[.86,.28*s,.49]),.019,garnet);
 }
}

// The older boar has broad palm tines inside the rack. A bronze ferrule
// sits across the first bend of each horn. The ivory is shorter on the
// damaged side, leaving its repaired prong visible from the front.
function rack(m,small){
 for(const s of both){
  const a=[s*.209,.182,.066],b=[s*.264,.201,.043];
  for(const [t,u,r,q,tone,mat] of [[0,.184,.069,.067,gold[2],METAL],
   [.184,.807,.067,.057,red[1],ENAMEL],[.807,1,.057,.054,gold[2],METAL]]){
   m.rod(lerp(a,b,t),lerp(a,b,u),r,q,tone,mat,small?8:14,false);
  }
  for(const [i,tone] of [ivory,shadow,ivory].entries()){
   const palm=(t,v,h)=>[
    s*(.216+.026*i+.074*sin(PI*t)+(.061*i-.096)*t+.035*v),
    .19+(.16+i*.063-(s>0?.045:0))*t-.021*v,
    .059-.051*i*t-.081*t*t+.025*h+.018*v];
   leaf(m,small,palm,tone,gold,8,true);
  }
  const pin=frame([s*.244,.228,.096],[s*.28,.51,1]);
  rays(m,pin,.069,10);
  stone(m,small,pin,.036,garnet,gold,1.15);
 }
}

function mantle(m,small){
 // Echo the sun around the two existing flank icons. Each fan opens
 // away from the painted centre and above the foreleg's highest reach.
 for(const s of both){
  for(let i=-2;i<=2;i++){
   const plume=(t,v,h)=>{
    const a=i*.513+.242*v,r=.114+(.119-.014*Math.abs(i))*t;
    return [s*(.336+.036*sin(PI*t)+.021*h-.066*t*t),
     .156+r*cos(a),-.046+r*sin(a)-.043*t*t];
   };
   leaf(m,small,plume,i===0?red:i%2?shadow:peacock,gold,7,true);
  }
  const p=frame([s*.365,.282,-.046],[s,.38,0]);
  rays(m,p,.051,8);
  stone(m,small,p,.029,amber);
 }
}

const skin=joint=>joint.children.find(o=>o.isMesh);
function fit(parent,art,small,name,draw){
 const m=new Forge();
 draw(m,small);
 m.bake(parent,art.paint).name=name;
}

export function vigil(art,units){
 const canvas=art.gl?.domElement;
 const w=canvas?.clientWidth||globalThis.innerWidth||Infinity;
 const h=canvas?.clientHeight||globalThis.innerHeight||Infinity;
 const small=mobileDisplay()||Math.min(w,h)<=560;
 for(const id of ['mire','extra','thorn']){
  const a=units[id];
  if(!a?.neck||a.id!==id||fitted.has(a))continue;
  if(id==='mire'){
   fit(skin(a.neck),art,small,'Broken sun',sun);
   fit(a.guard,art,small,'Reliquary wings',iconFrame);
   fit(a.sword,art,small,'Reed hooks',lance);
  }else if(id==='extra'){
   fit(skin(a.neck),art,small,'Ibis flight',ibis);
   fit(a.sword,art,small,'Ivory recurves',bow);
  }else{
   fit(skin(a.neck),art,small,'Thornback · palms',rack);
   fit(skin(a.body),art,small,'Thornback · mantle rays',mantle);
  }
  fitted.add(a);
 }
 return units;
}
