// Hospital lamplighter and river watch. These fittings use the original
// joints and materials, with no new scene nodes or extra texture sheets.
import {Quaternion} from '../shrine/vendor/three.module.min.js';
import {PI,TAU,zero,arc,rgb,blend,mix,sin,cos,smooth,
 METAL,CLOTH,WOOD,GLAZE,GLOW,ENAMEL,STEEL,BROCADE,LEATHER,gilt,gold,brass} from '../shrine/forge.mjs';
import {direct,engrave,remake,line,wire,bezel,sides} from '../v2/glassfen/foes-craft.mjs';
import {rollWeave,shoulderPanels} from './civic-weave.mjs';

const ox='5e2020',hide='733825',honey='bc7037',shadow='2a1822',flax='ffe4ad',
 petrol='125264',lapis='172b4f',wave='55bebe',iron='405975',silver='bed7df',lac='b61d19';

// The fine woven face cards, skin and throat are left alone. The winter
// outfits originally used a single family colour for each layer, including
// the linen rolls and the deck boots. Pick out the working materials.
function dye(mesh,fn){
 const {surface,position:p,pigment,uv}=mesh.geometry.attributes;
 for(let i=0;i<p.count;i+=3){
  const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3;
  const y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3;
  const z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  const fabric=fn(surface.getX(i),x,y,z);
  if(!fabric)continue;
  const [tag,colour,keepUV]=fabric;
  for(let j=i;j<i+3;j++){
   surface.setX(j,tag);
   const c=typeof colour==='function'?colour(p.getX(j),p.getY(j),p.getZ(j)):colour;
   pigment.setXYZ(j,...rgb(c));if(!keepUV)uv.setXY(j,0,0);
  }
 }
 for(const key of [surface,pigment,uv])key.needsUpdate=true;
}

function clothing(a,lamp,trim){
 const torso=direct(a.torso);
 if(trim)rollWeave(torso);
 // Across the front, the turned edge of the scarf dips with the neck.
 const scarf=(x,y,z)=>{
  const h=y+.43*Math.max(0,z)+.018*sin(24*x);
  return lamp?blend(ox,'d1a877',smooth(.383,.455,h)):blend(lapis,petrol,smooth(.345,.433,h));
 };
 dye(torso,(type,x,y,z)=>{
  if(type===BROCADE)return [CLOTH,scarf,trim];
  if(type===WOOD)return [LEATHER,hide];
  if(type===CLOTH&&y<.073)return [LEATHER,shadow];
  if(!lamp)return;
  if(type===GLAZE&&y<.06)return [ENAMEL,x<-.16?petrol:wave];
  if(type===CLOTH&&x<-.108&&z>.03&&y<.149)return [CLOTH,flax];
  if(type===CLOTH&&Math.abs(x-(y-.183)*.85)<.036&&z>.081)return [LEATHER,hide];
 });
 for(const {shin,foot} of a.legs){
  dye(direct(shin),(type,x,y)=>type===CLOTH?[LEATHER,y<-.093?shadow:hide]:null);
  remake(direct(foot),m=>boot(m,lamp));
 }
 for(const {shoulder,elbow,sign} of a.arms){
  const sleeve=direct(shoulder),cuff=direct(elbow);
  if(lamp)dye(sleeve,type=>type===CLOTH?[CLOTH,ox]:null);
  dye(cuff,(type,x,y)=>{
   if(type===METAL&&!lamp&&y<-.056&&y>-.143)return [STEEL,iron];
   if(type===CLOTH)return [LEATHER,lamp?hide:shadow];
  });
  engrave(cuff,m=>{
   // A leather wrist guard, strapped twice and bound at the rolled lip.
   for(const [y,r] of [[-.165,.043],[-.068,.056]]){
    m.lathe(zero,[[y,r,r+.004],[y+.005,r+.002,r+.006],[y+.026,r+.002,r+.006]],
     i=>i?shadow:brass,LEATHER,10,0,.2,null,false);
    m.box([sign*(r+.004),y+.014,0],[.009,.024,.035],gold,METAL);
    m.box([sign*(r+.01),y+.014,-.004],[.006,.012,.021],ox,LEATHER);
   }
  });
  engrave(sleeve,m=>shoulderFold(m,lamp,sign,trim));
 }
}

function boot(m,lamp){
 // A raised heel, a closer arch, an articulated instep and a welt that
 // follows the footprint. Leave the original floor and ankle pivots fixed.
 const profile=[[-.074,.055,.109,.034],[-.054,.056,.111,.034],[-.042,.057,.111,.034],
  [-.027,.056,.109,.034],[-.015,.053,.097,.027],[.014,.05,.068,0],[.031,.048,.058,0]];
 const rows=profile.map(([y,x,z,o])=>line(16,t=>{
  const a=(t-.5)*TAU;
  return [x*sin(a)*(1+.147*cos(a)),y,z*cos(a)+o];
 }));
 m.fan(rows[0].slice(0,-1).reverse(),shadow,LEATHER);
 for(let j=0;j<6;j++)for(let i=0;i<16;i++){
  const tip=!lamp&&i>=5&&i<11&&j>=2&&j<4;
  m.quad(rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i],
   tip?iron:j>0&&j<5?hide:shadow,tip?STEEL:LEATHER);
 }
 wire(m,rows[1],.0025,honey,LEATHER);
 wire(m,rows[4].slice(5,12),.0032,lamp?honey:gold,lamp?LEATHER:METAL);
 wire(m,rows[5],.0043,ox,LEATHER);
}

function shoulderFold(m,lamp,s,trim){
 // The lamplighter's short waxed capelet rolls over the sleeve. Separate
 // raised courses of steel turn outwards over the watchman's hook arm.
 const P=(a,h,d=0)=>{
  const reach=lamp?.105:.114;
  const r=reach*(.19+.81*sin((.069+.5*h)*PI)) + d;
  return [s*(.011+r*sin(a)),(lamp?.072:.103)-h*(lamp?.164:.199)-.035*sin(a)*h+
   (.016+.008*s)*cos(a*3)*h*h,(r+.009)*cos(a)];
 };
 const rows=lamp?[0,.16,.34,.6,.805,.846,.93,1]:[0,.18,.351,.566,.73,.783,.956,1];
 const colours=lamp?[ox,lac,'bf301b',lac,gold,ox,honey]:[iron,petrol,lapis,iron,gold,petrol,brass];
 const strip=y=>line(14,t=>P((t-.084)*PI*1.2,y));
 shoulderPanels(m,P,rows,colours,lamp?CLOTH:STEEL,s,trim);
 const tuck=q=>[q[0]*.62,q[1]+.009,q[2]*.62];
 const hem=strip(1);
 m.join(hem,hem.map(tuck),lamp?ox:lapis,LEATHER,false);
 for(const a of [-.084,.916]){
  const seam=rows.map(y=>P(a*PI*1.2,y));
  m.join(seam,seam.map(tuck),lamp?ox:iron,lamp?CLOTH:STEEL,false);
 }
 for(let j=0;j<5;j++){
  const a=(j+1)*PI/6;
  const q=(h,w=0)=>P(a+w,h,.004);
  if(lamp)wire(m,[q(.29),q(.55),q(.808)],.0021,'db7634',CLOTH);
  else bezel(m,[q(.176),q(.516,-.114),q(.706),q(.506,.117)],q(.509),j%2?petrol:wave,gold);
 }
}

// The front rolls up clear of the eyes. Rain drains from the longer
// back edge, over a second turn of dark leather underneath the binding.
export function rainBrim(m){
 const P=(a,u,h=0)=>{
  const r=.103+u*(.099-.029*cos(a)),roll=Math.max(0,-sin(a))**3;
  return [r*sin(a),.181-.032*u+.054*u*u*roll+.014*u*cos(3*a)+h,
   (r+.008)*cos(a)];
 };
 const ring=(u,h=0)=>line(40,t=>P(TAU*t,u,h));
 for(const [u,v,c] of [[0,.34,ox],[.34,.854,lac],[.854,1,'87231c']])
  m.join(ring(u),ring(v),c,LEATHER,false);
 m.join(ring(1),ring(1,-.009),honey,LEATHER,false);
 for(let j=0;j<3;j++)m.join(ring(j/3,-.009),ring((j+1)/3,-.009),ox,LEATHER,false);
 wire(m,ring(1,-.002),.0042,gilt);
 wire(m,ring(.861,.002),.0022,gold);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  wire(m,line(4,t=>P(a,.077+t*.76,.003)),.0021,'ee9747',CLOTH);
  for(let j=0;j<3;j++){
   const x=a+.112+j*.15;
   m.rod(P(x,.929,.002),P(x+.079,.929,.002),.0016,.0016,flax,CLOTH,4,false);
  }
 }
}

// A ribbed steel nape and folded kingfisher feathers fixed to the helmet
// hinge. The blue vanes sweep back clear of both the eyes and the shield.
function riverHelm(m){
 const strip=(j,k)=>line(26,u=>{
  const a=.986+4.311*u,r=.127+j*.004+k*.012;
  return [r*sin(a),.162-j*.044-k*.054+.025*cos(a)-.006*k*cos(u*12*PI),r*cos(a)];
 });
 for(let i=0;i<3;i++){
  m.join(strip(i,0),strip(i,.911),j=>j%2?lapis:iron,STEEL,false);
  m.join(strip(i,.911),strip(i,1),i===2?gold:silver,METAL,false);
 }
 for(const s of sides){
  for(let j=0;j<3;j++){
   const P=(u,v,h=0)=>{
    const base=.129-.017*j;
    return [s*(base+.056*sin(u*1.344)+h),.137+.053*j+(.048+.041*j)*u+.039*sin(PI*u)+v,
     .031-.057*j-u*(.188-.036*j)];
   };
   const width=u=>.028*sin(PI*(.149+.838*u));
   for(let i=0;i<6;i++){
    const a=i/6,b=(i+1)/6;
    for(const d of sides)m.quad(P(a,0,.013),P(a,d*width(a)),P(b,d*width(b)),P(b,0,.013),
     d>0?j===2?wave:petrol:iron,j===2?ENAMEL:STEEL);
   }
   wire(m,line(6,t=>P(t,0,.013)),.0033,gold);
   wire(m,line(6,t=>P(t,width(t))),.0023,gilt);
  }
  // The ferryman's lamp hangs at the pin, below the swept plates.
  m.tube([[s*.128,.137,.054],[s*.132,.152,.012],[s*.123,.189,-.021],[s*.097,.245,-.072]],
   [.013,.02,.019,.016],brass,METAL,7);
  m.rod([s*.103,.137,.057],[s*.141,.137,.057],.019,.014,gold,METAL,8);
  m.rod([s*.14,.137,.057],[s*.149,.137,.057],.012,.006,petrol,ENAMEL,8);
 }
}

// Marko bears the three piers of the toll bridge, two returning waves
// and the risen sun. Fit every fillet to the curvature of the shield.
export function bridgeShield(m){
 const P=(x,y,z=0)=>[x,y,.091-.077*((x/.23)**2+(y/.273)**2)+z];
 const A=(a,r,z=0)=>P(sin(a)*.229*r,cos(a)*.266*r-.042*r**4*Math.max(0,-cos(a))**8,z);
 const rim=(r,z)=>line(32,t=>A(t*TAU,r,z));
 m.fan(rim(1,-.044).slice(0,-1),shadow,LEATHER,[0,0,-.046]);
 m.join(rim(1,-.044),rim(1,.008),brass,METAL,false);
 const bands=[.2,.4,.59,.759,.799,.865,.926,.995];
 m.fan(rim(.2).slice(0,-1),lapis,ENAMEL,P(0,0));
 for(let i=1;i<bands.length;i++)m.join(rim(bands[i-1]),rim(bands[i]),[lapis,lapis,lapis,lapis,gold,petrol,iron,gold][i],
  i===4||i===7?METAL:i===6?STEEL:ENAMEL,false);
 for(const d of [.756,.855,.998])wire(m,rim(d,.006),.0046,gilt);
 for(let i=0;i<16;i++)m.rod(A(i*PI/8,.919,.004),A(i*PI/8,.919,.019),.012,.006,gilt,METAL,6);
 for(const center of [-.059,.059]){
  const arch=r=>line(10,t=>P(center+r*cos(t*PI),-.011+r*sin(t*PI),.012));
  m.join(arch(.043),arch(.067),gold,METAL,false);
  wire(m,arch(.065),.0028,gilt);
 }
 for(const i of [-1,0,1]){
  const x=i*.114;
  m.panel([P(x-.012,.081,.016),P(x+.012,.081,.016),P(x+.01,-.047,.016),P(x-.019,-.05,.016)],gold,METAL,.013,brass);
  m.rod(P(x,.071,.014),P(x,.102,.014),.019,.003,gilt,METAL,6);
 }
 wire(m,line(14,t=>P((t-.5)*.272,.055+.008*sin(PI*t),.016)),.0067,gilt);
 m.rod(P(0,.132,.001),P(0,.132,.023),.03,.022,gold,METAL,14);
 for(let j=0;j<9;j++){
  const a=TAU*j/9,s=(w,r)=>P(r*sin(a+w),.132+r*cos(a+w),.014);
  m.tri(s(-.211,.034),s(.211,.034),s(0,j%2?.046:.058),gilt,METAL);
 }
 for(let j=0;j<3;j++){
  const stripe=d=>line(24,t=>{
   const x=(t-.5)*(.316-j*.044);
   return P(x,-.068-.033*j+.013*sin(t*PI*4.1+j*.93)+d,.012);
  });
  m.join(stripe(0),stripe(.014),j===1?wave:silver,j===1?ENAMEL:STEEL,false);
  wire(m,stripe(.015),.0023,gilt);
 }
}

// Only the hot part of the wick moves. All coordinates come from the
// original flame, even on a replay jump or on the frame after a reverse.
function light(mesh){
 const {surface,position:p}=mesh.geometry.attributes;
 const start=surface.array.indexOf(GLOW),end=surface.array.lastIndexOf(GLOW)+1;
 const src=p.array.slice(3*start,3*end);
 let lastWave,lastHeat;
 return (u,e,t,time,reduce)=>{
  const casting=e?.actor===u.id&&(e.kind==='ember'||e.kind==='strike');
  const quiet=reduce||!u.hp||t>=.46&&e?.hits?.some(h=>h.id===u.id&&h.dead);
  const heat=!quiet&&casting?pulse(t,.04,.301,.463,.733)*(e.kind==='ember'?1:.46):0;
  const wave=quiet?0:sin(time*7.4)+.386*sin(time*16.2);
  if(lastWave===wave&&lastHeat===heat)return;
  lastWave=wave;lastHeat=heat;
  for(let i=0;i<src.length;i+=3){
   const h=src[i+1],wind=smooth(.248,.396,h);
   p.setXYZ(start+i/3,src[i]+.022*wave*wind,h+wind*(.013*wave+.068*heat),src[i+2]+wind*(.011*wave+.039*heat));
  }
  p.clearUpdateRanges?.();p.addUpdateRange?.(start*3,src.length);p.needsUpdate=true;
 };
}

const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
function bearing(a,lamp,p,e,t,options){
 const acting=e.actor===a.id;
 const struck=e.hits?.includes(a.id),fade=pulse(t,0,.16,.81,1);
 const walking=acting&&['move','enemy-move','jump'].includes(e.kind);
 const travel=walking?(options.footing?.active??fade):0;
 // Blend back to the original grip before a strike, guard or parry
 // makes contact. An observer can still see both faces between turns.
 const idle=1-(walking?travel:acting||struck?fade:0);
 if(lamp)p.hand.x+=.032*idle;
 // A Guard order finishes braced. The tide releases that brace on
 // the same beat as the body returns to standing in performance.mjs.
 const held=options.bearingGuard??!!options.guard;
 const carry=held?(e.kind==='tide'?smooth(.59,1,t):0):
  acting&&e.kind==='guard'?1-smooth(0,.16,t):e.attacker===a.id?0:idle;
 a.restingTool(p,options.lowering?mix(carry,1,smooth(.72,1,t)):carry);
 const scan=sin(p.clock*PI*.4+.63),rock=sin(p.clock*PI*.6);
 // Lida checks the wick, Marko scans the far bank above his buckler.
 p.look+=(lamp?.074*scan:-.113*scan)*(1-travel);
 p.pitch+=(lamp?.037+.052*rock:-.019+.026*rock)*(1-travel);
 p.roll+=(lamp?-.026*scan:.021*scan)*(1-travel);
 if(walking)return;
 if(struck){
  const jolt=pulse(t,.47,.586,.624,.86);
  p.look+=jolt*(lamp?.078:-.042);p.pitch+=jolt*(lamp?-.057:.049);
 }
 if(!acting)return;
 const set=pulse(t,.027,.157,.193,.323),release=pulse(t,.526,.631,.683,.8);
 const settle=pulse(t,.718,.834,.866,.978);
 const lift=pulse(t,.112,.313,.441,.839);
 if(lamp){
  const dress=e.order==='dressing'||e.kind==='rally';
  // For a dressing, lean towards the wound, then nod as the cloth is
  // pulled tight. To cast, follow the embers up and watch them land.
  const flare=e.order==='ember';
  p.pitch+=(dress?.156:flare?-.111:-.041)*lift+.063*settle;
  p.look+=(dress?-.15:flare?.098:.042)*set-.097*release;
  p.roll+=(dress?.092:-.047)*lift;
  p.turn+=.074*set-.093*release+.056*settle;
  p.lean+=(dress?.084:-.04)*set+.055*release;
  p.flex+=.041*set+.064*release;
 }else{
  const hook=e.kind==='spear'||e.order==='hook';
  // The hook leads with a glance over the shield, then checks back
  // against the pull. A bash sets the chin behind the top of the rim.
  p.pitch+=(hook?-.046:.117)*lift-.052*release;
  p.look+=(hook?-.123:.09)*set+.102*release-.062*settle;
  p.turn+=(hook?.128:-.085)*set+(hook?-.122:.094)*release;
  p.lean+=.058*set-.043*release+.032*settle;
  p.tilt+=(hook?-.05:.042)*set+.034*release;
  p.flex+=.056*set+.072*release;
 }
}

export function civicKit(a,lamp,trim=false){
 clothing(a,lamp,trim);
 if(lamp){
  a.sword.scale.set(.792,1,.792);
  engrave(a.sword,m=>{
   m.lathe(zero,[[-.116,.027],[-.106,.03],[.12,.03],[.131,.023]],i=>i===1?ox:honey,LEATHER,10);
   wire(m,line(72,t=>arc(zero,t*TAU*6,.0316,t*.216-.102)),.0029,honey,LEATHER);
   m.lathe(zero,[[.137,.039],[.153,.047],[.16,.063]],i=>i?brass:petrol,ENAMEL,10);
  });
  a.civicTick=light(a.sword);
 }else engrave(direct(a.neck),riverHelm);
 const pitch=new Quaternion();
 a.restingTool=(p,weight)=>{
  if(!weight)return;
  // The lantern rides at Lida's hip. Marko balances the long hook
  // nearly upright, outside the plumage of his helmet.
  if(lamp){
   p.hand.x+=.089*weight;
   p.hand.y-=.146*weight;
   p.hand.z-=.109*weight;
  }else{
   p.hand.x+=.011*weight;
   p.hand.z-=.132*weight;
   const half=-.212*weight;
   p.sword.premultiply(pitch.set(sin(half),0,0,cos(half)));
  }
 };
 a.vardaBearing=(p,e,t,options)=>bearing(a,lamp,p,e,t,options);
}
