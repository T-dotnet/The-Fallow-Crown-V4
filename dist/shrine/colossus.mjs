import * as T from './vendor/three.module.min.js';
import {Forge,group,clamp,sin,cos,PI,TAU,mix,lerp,shift,add,sub,mul,arc,unit,cross,rgb,rng,zero,front,side,up,gold,gilt,brass,ivory,red,METAL,GLOW,GLAZE,CLOTH,MOSAIC,tint,smooth} from './forge.mjs';

import {ENAMEL,BROCADE,STEEL} from './materials.mjs';
import {isPainted} from '../v3/routes.mjs';

const iron='233344', blue='1a4550', verdigris='3c7773', pitch='101420', bronze='744122', wine='74191a', ember='ff7821', lit='ffdb64', glass='53cabb';
const sides=[-1,1];
const path=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const xy=(p,a,r,d=0)=>shift(p,sin(a)*r,cos(a)*r,d);
function jewel(m,p,w,h,d,c,mat=METAL){
 const pts=[shift(p,0,h),shift(p,-w),shift(p,0,-h),shift(p,w)];
 m.fan(pts,c,mat,shift(p,0,0,d));
 m.fan(pts,bronze,METAL,shift(p,0,0,-.045));
}
function trim(m,p,a,b,r,c,mat=METAL,thickness=.02){
 m.tube(path(Math.ceil(Math.abs(b-a)*r*7)+2,t=>xy(p,mix(a,b,t),r)),thickness,c,mat);
}

// The tesserae from Glassfen follow a sculpted death mask, including the bridge,
// eyelids, cheek planes and philtrum. Sections in source portrait coordinates.
export function effigy(m,scars){
 const rows=[
 // y, half width, depth, outer rim, nose ridge, orbital depth, cheek
 [101,12,.29,.26,0,0,0],[119,53,.34,.15,0,0,0],[142,74,.38,.095,0,0,0],
 [159,81,.392,.067,.01,0,0],[169,85,.373,.056,.03,-.007,0],
 [182,86,.347,.052,.064,-.037,0],[191,86,.352,.062,.083,-.003,0],
 [200,86,.335,.072,.113,-.035,.005],[210,85,.339,.08,.134,-.026,.018],
 [223,85,.346,.105,.148,-.016,.031],[240,81,.353,.108,.166,-.007,.019],
 [248,79,.355,.101,.181,0,.01],[255,77,.348,.09,.13,0,0],
 [261,75,.355,.084,.013,0,0],[273,73,.371,.086,.02,0,0],
 [282,70,.383,.082,.022,0,0],[287,68,.372,.088,.011,0,0],
 [292,66,.388,.092,.012,0,0],[300,63,.348,.095,0,0,0],
 [312,57,.341,.118,0,0,0],[326,49,.358,.16,0,0,0],
 [339,35,.319,.19,0,0,0],[345,19,.269,.226,0,0,0],[347,7,.25,.24,0,0,0]];
 function surface(row,x){
  const [y,w,d,edge,nose,eye,cheek]=row,k=Math.min(1,Math.abs(x)/w),v=Math.abs(x);
  const clip=(c,r)=>Math.max(0,1-Math.abs(v-c)/r);
  const z=mix(d,edge,.49*k*k+.51*k**5)+nose*clip(0,y>=235?21:15)+eye*clip(46,27)+cheek*clip(55,31);
  return [x*.0064,(222-y)*.0058,z];
 }
 function sample(x,y){
  let j=0;while(j<rows.length-2&&rows[j+1][0]<y)j++;
  return lerp(surface(rows[j],x),surface(rows[j+1],x),(y-rows[j][0])/(rows[j+1][0]-rows[j][0]));
 }
 // The porcelain is fired smooth: splines run down and across the carved
 // stations, and each corner takes its light from the curve it lies on.
 const across=[-1,-.9,-.76,-.62,-.51,-.39,-.28,-.19,-.107,-.048,0,.048,.107,.19,.28,.39,.51,.62,.76,.9,1];
 const spline=(a,b,c,d,f)=>b.map((v,k)=>.5*(2*v+(c[k]-a[k])*f+(2*a[k]-5*v+4*c[k]-d[k])*f*f+(3*v-a[k]-3*c[k]+d[k])*f*f*f));
 const refine=(line,n)=>line.slice(1).flatMap((_,i)=>path(n+1,f=>spline(
  line[Math.max(0,i-1)],line[i],line[i+1],line[Math.min(line.length-1,i+2)],f)).slice(i?1:0));
 // The V4 icon sits differently on its plate, so its painted brow, closed
 // eyes, nose and lips are pinned to the carved ones.
 const plated=isPainted();
 const pins=[[101,160],[182,196],[198,230],[250,292],[278,325],[347,378]];
 const painted=y=>{
  if(!plated)return y;
  const i=Math.max(1,pins.findIndex(p=>p[0]>=y)),[a,b]=[pins[i-1],pins[i]];
  return mix(a[1],b[1],(y-a[0])/(b[0]-a[0]));
 };
 const carved=rows.map(row=>across.map(k=>{
  const x=k*row[1];return [...surface(row,x),(276+x*(plated?.96:1))/550,1-painted(row[0])/550];
 }));
 const tall=across.map((_,i)=>refine(carved.map(row=>row[i]),3));
 const rings=tall[0].map((_,j)=>refine(tall.map(column=>column[j]),2));
 const normal=rings.map((row,j)=>row.map((_,i)=>{
  const along=sub(row[Math.min(row.length-1,i+1)],row[Math.max(0,i-1)]);
  const down=sub(rings[Math.min(rings.length-1,j+1)][i],rings[Math.max(0,j-1)][i]);
  const n=unit(cross(along.slice(0,3),down.slice(0,3)));
  return n[2]<0?n.map(v=>-v):n;
 }));
 const porcelain=rgb(ivory);
 const corner=(j,i)=>{
  const [x,y,z,u,v]=rings[j][i];
  m.pos.push(x,y,z);m.norm.push(...normal[j][i]);m.tone.push(...porcelain);m.tags.push(MOSAIC);m.uv.push(u,v);
 };
 for(let j=1;j<rings.length;j++)for(let i=1;i<rings[j].length;i++)
  for(const [a,b] of [[j,i-1],[j,i],[j-1,i],[j,i-1],[j-1,i],[j-1,i-1]])corner(a,b);
 for(const crack of [
  [[33,119],[27,133],[42,144],[39,156],[51,168],[45,173],[61,192]],
  [[39,156],[18,151],[8,153]],
  [[61,201],[55,223],[65,214],[72,225],[82,229]],
  [[-32,328],[-26,317],[-36,311],[-28,296],[-35,284]]
 ]){
  splitPlate(scars,crack.map(([x,y])=>shift(sample(x,y),0,0,.007)),'ffab35',.011);
 }
 m.oval([0,.045,-.218],[.654,.852,.44],pitch,CLOTH,15,11);
 // A pleated lining extends beneath the brow band and bridges the centre seam.
 m.lathe([0,0,-.224],[[.47,.621,.505],[.634,.657,.6],[.723,.606,.56],[.871,.226,.398],[.912,.065,.136]],
   (j,i)=>j===2?(i%2?wine:blue):iron,BROCADE,20);
 m.tube([[0,.831,.273],[0,.902,.114],[0,.927,-.117],[0,.853,-.539],[0,.627,-.971]],.03,brass,METAL);
 m.lathe([0,-1.1,-.068],[[0,.401],[.095,.424],[.18,.398],[.255,.412],[.34,.403],[.48,.367]],j=>j%2?gold:bronze,METAL,15);
 for(const s of sides){
  const eye=path(9,t=>shift(sample(s*(19+t*53),196+4.4*sin(t*PI)-1.9*t),0,0,.008));
  m.tube(eye,[.002,.007,.012,.014,.014,.014,.012,.008,.001],pitch,GLAZE,4);
  const tear=path(19,t=>shift(sample(s*(46+2*sin(8*t)-4*t),201+119*t),0,0,.008));
  m.tube(tear,.0055,'84fff4',GLOW,4);
  jewel(m,shift(tear.at(-1),0,-.016),.021,.053,.025,glass,GLOW);
  for(let i=0;i<4;i++){
   const lock=path(22,t=>[s*(.47+.063*i+.08*sin(PI*t)+.06*sin(14*t+i)+.12*t*t),.59-1.6*t,.089-i*.092-.16*t+.055*sin(18*t+i)]);
   m.tube(lock,.116,'2b1d21',CLOTH,7);
   m.tube(lock.map(p=>shift(p,0,0,.116)),.014,i===0?gold:brass,METAL,4);
  }
  const hem=path(24,t=>[s*(-.002+.692*sin(Math.min(1,t*2.7)*1.57)+.38*t**4),.84-2.02*t*t,.22-.17*t+.105*sin(12*t)]);
  let a=hem;
  for(let i=1;i<=9;i++){
   const b=hem.map(([x,y,z],j)=>[x*(1+.26*sin(i*.36)),y+(.092-.21*j/24)*sin(i*.33)-.41*(i/9)**3,z-i*.139]);
   m.join(a,b,[gold,wine,red,blue,iron,blue,verdigris,iron,blue][i-1],i===1?METAL:i===5?CLOTH:BROCADE,false);
   if(i===2||i===4)m.tube(b,.018,gold,METAL,5);
   a=b;
  }
  m.tube(hem,.036,gilt,METAL,6);
 }
 for(const s of sides){
  const chain=path(10,t=>[s*(.621+.051*sin(PI*t)),.292-1.024*t,.216+.078*sin(PI*t)]);
  m.tube(chain,.016,gold,METAL,4);
  for(const [i,p] of chain.entries()){
   if(i%2===0)m.oval(p,[.034,.054,.034],gilt,METAL,6,3);
  }
  jewel(m,chain.at(-1),.061,.144,.069,gold);
  jewel(m,shift(chain.at(-1),0,0,.039),.038,.079,.047,glass,GLOW);
 }
 const circlet=path(24,t=>[.69*sin((t-.5)*3.2),.656-.069*Math.abs(2*t-1),.406*cos((t-.5)*3.2)]);
 m.tube(circlet,.065,gold,METAL,6);
 m.tube(circlet.map(p=>shift(p,0,-.056)),.012,gilt,METAL,5);
 for(let i=-3;i<=3;i++){
  const a=i*.47,p=[.69*sin(a),.673-.035*Math.abs(i),.404*cos(a)];
  const tip=shift(p,.16*sin(a),i===0?.37:Math.abs(i)===2?.29:.18,-.034);
  m.tube([p,lerp(p,tip,.45),tip],[.08,.054,.001],gilt,METAL,6);
  jewel(m,shift(p,0,0,.049),.06,.105,.046,gold);
  jewel(m,shift(p,0,0,.093),.039,.061,.036,i?'92181b':glass,i?ENAMEL:GLOW);
 }
}
function nimbus(m,r,sector){
 const n=20;
 for(let i=0;i<n;i++){
  if(Math.floor(((i+2)%n)/4)!==sector)continue;
  const c=i*TAU/n,a=c-PI/n+.01,b=c+PI/n-.01;
  const point=(k,r,d)=>xy(zero,k,r,d);
  const body=[point(a,1.14,0),point(b,1.14,0),point(b,1.49,0),point(a,1.49,0)];
  m.panel(body,bronze,METAL,.155,iron);
  for(let j=0;j<4;j++)for(let k=0;k<4;k++){
   const l=mix(a,b,j*.25),t=mix(a,b,j*.25+.234),lo=1.145+k*.083,hi=lo+.078;
   m.quad(point(l,lo,.004),point(t,lo,.004),point(t,hi,.004),point(l,hi,.004),r.pick([gold,gold,'b77126','f09e29','ffa934']),METAL);
  }
  for(const z of [1.113,1.48])trim(m,front.map(v=>v*.018),a,b,z,gilt,METAL,.036);
  const broken=[2,6,17].includes(i);
  const height=broken?1.594:1.757+r(-.08,.094);
  const q=point(c,1.405,.074),v=point(c,height,.081);
  const l=point(c-.081,1.49,.045),h=point(c+.081,1.49,.045);
  m.panel([q,l,v,h],blue,METAL,.11,brass);
  m.tube([l,v,h],.023,gold,METAL,5);
  m.fan([q,lerp(l,q,.19),lerp(v,q,.23),lerp(h,q,.19)],i%2?'26897c':'951e1a',ENAMEL,point(c,1.523,.156));
  if(i%2===0&&!broken){
   m.rod(point(c,1.45,-.03),point(c,i===0?1.95:1.908,-.06),.037,.003,gilt,METAL,5);
   m.rod(point(c-.044,1.82,-.025),point(c+.044,1.82,-.025),.018,.018,gold,METAL,4);
  }
  // Fire-blackened faults split the glass and interrupt the gilding.
  if(broken){
   const fault=[point(c+.043,1.125,.051),point(c-.017,1.218,.059),point(c+.061,1.411,.097),point(c-.029,1.514,.169),point(c+.022,height,.117)];
   m.tube(fault,.019,pitch,METAL,4);
   m.tube(fault.map(p=>shift(p,0,0,.014)),.006,lit,GLOW,4);
  }
  m.rod(point(c,1.123,.059),point(c,1.472,.082),.016,.025,gold,METAL,5);
  m.oval(point(c,1.237,.072),[.048,.052,.042],gilt,METAL,6,3);
 }
}
export function bell(m){
 const p=zero;
 m.lathe(p,[[-.405,.14],[-.38,.198],[-.354,.192],[-.324,.16],[-.25,.134],[-.12,.117],[-.072,.09],[-.048,.048],[-.024,.048],[0,.027]],j=>[bronze,gold,gilt,brass,gold,gold,gilt,brass,gilt][j],METAL,12);
 m.rod([0,-.031,0],[0,.039,-.184],.034,.029,bronze,METAL,6);
 m.oval([0,0,0],[.056,.054,.05],gold,METAL,7,3);
 m.rod([0,-.25,0],[0,-.443,0],.02,.024,brass,METAL);
 m.oval([0,-.443,0],[.045,.055,.045],gilt,METAL,7,3);
 m.rod([0,-.268,0],[0,-.246,0],.15,.146,bronze,METAL,12);
 m.rod([0,-.324,0],[0,-.303,0],.168,.157,'61331c',METAL,12);
 for(const a of [-.95,0,.95]){
  m.tube([arc(zero,a,.094,-.074),arc(zero,a,.125,-.156),arc(zero,a,.146,-.259)],.008,gilt,METAL,4);
 }
 jewel(m,[0,-.216,.127],.038,.074,.025,lit,GLOW);
}
function cuirass(m){
 m.lathe([0,0,-.08],[[-2.9,1.36,.96],[-1.42,.98,.69],[-1,.88,.68],[-.29,1.14,.86],[.48,1.44,.95],[.81,1.51,.79],[1,.77,.67],[1.68,.46,.39]],(j,i)=>[iron,blue,iron,'233546',blue][i%5],STEEL,20,0,.15);
 for(let i=0;i<4;i++){
  const y=-1.98+i*.45,w=1+i*.047;
  const warp=([x,h,z],a)=>[x,h-.37*Math.max(0,cos(a))**4,z];
  m.lathe(zero,[[y,w,.79],[y+.062,w+.01,.804],[y+.13,w,.79],[y+.53,w-.1,.69]],(j,k)=>j===0?gold:j===1?bronze:k%2?blue:iron,METAL,16,0,0,warp);
 }
 m.lathe(zero,[[.5,.9,.81],[.57,.96,.89],[.72,.87,.82],[.86,.97,.79],[.93,1,.76],[1,.81,.74],[1.25,.7,.58]],j=>[gold,wine,red,gold,brass,wine][j],BROCADE,18,0,.26);
 for(const s of sides){
  for(let k=0;k<4;k++){
   const p=[s*(1.42-k*.077),.85-k*.34,.269];
   const q=[s*.17,-.04-k*.242,1.01];
   const line=path(6,t=>shift(lerp(p,q,t),0,-.084*sin(PI*t),.238*sin(PI*t)));
   const top=line.map((v,i)=>shift(v,0,.22+.08*cos(i),-.052));
   m.join(top,line,k%2?blue:iron,k%2?ENAMEL:STEEL,false);
   // A punched reed on each lamella. Its two folds meet along a gilt vein.
   for(let j=0;j<4;j++){
    const at=(u,v)=>shift(lerp(lerp(line[j],top[j],v),lerp(line[j+1],top[j+1],v),u),s*.008,0,.012);
    const root=at(.14,.37),tip=at(.84,.72);
    m.tri(root,at(.47,.73),tip,j%2?gold:brass,METAL);
    m.tri(root,tip,at(.55,.36),j%2?brass:verdigris,j%2?METAL:ENAMEL);
   }
   m.tube(line,.039,k%2?brass:gold,METAL,5);
   m.tube(top,.016,gilt,METAL,4);
  }
 }
}
function lantern(m){
 const p=[0,0,0];
 for(const [r,w,c] of [[.58,.116,bronze],[.626,.031,gilt],[.526,.032,gold],[.469,.021,ember]]){
  m.tube(path(33,t=>[r*sin(TAU*t),r*1.17*cos(TAU*t),.049]),w,c,c===ember?GLOW:METAL);
 }
 m.oval([0,0,-.09],[.61,.71,.22],'631b10',ENAMEL,15,8);
 m.oval([0,0,.092],[.429,.543,.251],'ed5413',GLOW,12,6);
 for(let i=-2;i<=2;i++){
  const a=i*.184;
  const line=path(9,t=>[a*(.2+.8*sin(PI*t)),mix(-.58,.58,t),.13+.24*sin(t*PI)-a*a*.42]);
  m.tube(line,.029,bronze,METAL,5);
  m.tube(line.map(p=>shift(p,-.01,0,.03)),.011,gold,METAL,4);
 }
 jewel(m,[0,0,.392],.27,.483,.141,gilt,METAL);
 jewel(m,[0,0,.437],.217,.39,.164,'ffdc43',GLOW);
 jewel(m,[0,0,.517],.122,.241,.124,'fffad7',GLOW);
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  jewel(m,[.608*sin(a),.717*cos(a),.144],.063,.089,.059,gilt);
 }
}
// Separate chains are bound to each living seal. The terminal ruby and
// lock rise clear of the vessel as the last seal comes off.
function restraint(m,id){
 if(id==='halo'){
  const p=[0,.317,1.519];
  for(const s of sides){
   const cord=path(9,t=>[s*(.688-.68*t),.96-.666*t,.728+.868*sin(1.386*t)]);
   m.tube(cord,.024,brass,METAL);
   cord.forEach((v,i)=>{if(i%2===0)m.oval(v,[.047,.048,.045],gold,METAL,6,3)});
  }
  jewel(m,p,.177,.23,.118,gilt);
  jewel(m,shift(p,0,0,.077),.127,.174,.08,wine,ENAMEL);
  jewel(m,shift(p,0,0,.144),.064,.105,.043,lit,GLOW);
  return;
 }
 const s=id==='hammer'?-1:1;
 const at=t=>{
  const k=t<.56?t/.56:(1-t)/.44;
  return [s*mix(1.092,-.827,t),mix(.759,-.855,t),.836+.842*Math.sin(.5*PI*k)+s*.041];
 };
 m.tube(path(24,at),.023,pitch,METAL,4);
 for(let i=0;i<20;i++){
  const p=at(i/20),q=at((i+1)/20),c=lerp(p,q,.5);
  const tangent=unit(sub(q,p)),axis=unit(cross(tangent,i%2?front:side));
  m.tube(path(9,t=>add(c,add(mul(tangent,.112*sin(t*TAU)),mul(axis,.051*cos(t*TAU))))),.022,i%2?gold:brass,METAL,4);
 }
 for(const p of [at(0),at(1)])jewel(m,p,.113,.153,.079,gold);
}

function mantle(m,s){
 // Woven procession banners hanging from the scapulae, split at the hem.
 let last,pathLeft;
 for(let i=0;i<=11;i++){
  const u=i/11;
  const edge=path(15,t=>{
   const tail=(.21+.135*sin(22*u)+.36*(i%3===0))*t**6;
   return [s*(.751+1.236*u+.907*t-.161*t*t),.91-2.418*t-tail+.16*u,
    -.23-.319*sin(t*PI)+.167*sin(u*6*PI+t*3)+.069*t];
  });
  if(last)m.join(last,edge,i===1||i===11?brass:[red,'8b1e19','a62215',wine,'5c161f'][i%5],i===1||i===11?CLOTH:BROCADE,false);
  if(i===2||i===9)m.tube(edge,.015,gold,METAL,4);
  if(i===4||i===7)pathLeft=edge;
  if(i===5||i===8)for(let j=2;j<10;j+=2){
   const a=pathLeft[j],b=edge[j+1];
   m.tri(a,b,lerp(pathLeft[j+1],b,.6),gold,METAL);
  }
  last=edge;
 }
}
function shoulder(m,s){
 for(let j=0;j<3;j++){
  const p=[s*(.41-j*.21),-.44+j*.27,0],w=.68+j*.069;
  m.lathe(p,[[-.21,w,w*1.04],[-.15,w+.017,w*1.055],[-.115,w,w*1.04],[.183,w*.914,w],[.412,w*.57,w*.61],[.506,w*.25,w*.29]],(k,i)=>k===0?gold:k===1?bronze:i%2?blue:'325961',METAL,12,0,.1,([x,y,z])=>[x,y-s*x*.27,z]);
 }
 for(let i=-3;i<=3;i++){
  const a=.43*i;
  const p=[.67*sin(a),.184,.78*cos(a)];p[1]-=.24*p[0]*s;
  m.tube([p,shift(p,0,.16,.017),[p[0]*.63,p[1]+.32,p[2]*.64],[0,.642,0]],.023,gold,METAL,5);
  jewel(m,shift(p,0,0,.046),.061,.132,.066,gold);
 }
 const crest=[.211*s,.042,.84];
 m.oval(crest,[.223,.222,.087],s===1?wine:blue,ENAMEL,10,5);
 trim(m,shift(crest,0,0,.049),0,TAU,.19,gilt,METAL,.027);
 for(let i=0;i<6;i++){
  const q=shift(crest,0,0,.091);
  m.tri(xy(q,TAU*i/6-.36,.053),xy(q,TAU*i/6+.36,.053),xy(q,TAU*i/6,.155),gold,METAL);
 }
 jewel(m,shift(crest,0,0,.097),.073,.115,.045,s===1?ember:glass,GLOW);
 for(let i=0;i<3;i++){
  const p=[s*(.267+i*.199),.062-i*.067,.729-i*.127];
  m.tube([p,shift(p,s*.037,-.162,-.042),shift(p,s*.059,-.335,-.013)],.018,brass,METAL,4);
  jewel(m,shift(p,s*.059,-.346),.052,.111,.042,gilt);
 }
 m.lathe([0,.59,0],[[0,.235],[.072,.207],[.14,.14],[.19,.166],[.29,.061],[.57,.008]],j=>j===2?verdigris:gold,METAL,9);
}
function limb(m,s,forearm){
 m.lathe(zero,[[0,.29],[.13,.442],[.24,.434],[.29,.456],[.63,.536],[.72,.554],[.76,.501],[.91,.427],[1,.31]],(k,i)=>k===2||k===4?gold:k===5?bronze:i%2?blue:iron,METAL,12);
 // Raised lancets around the rerebrace and vambrace. Each pair of small
 // staggered plates leaves a dark seam when the elbow bends.
 for(let i=0;i<12;i++){
  const a=TAU*(i+.5)/12;
  const lo=arc(zero,a,.477,.317),hi=arc(zero,a,.526,.619);
  const l=arc(zero,a-.206,.516,.473),h=arc(zero,a+.206,.516,.473);
  m.fan([lo,l,hi,h],(i+(s===-1?1:0))%2?iron:forearm?verdigris:blue,i%2?STEEL:ENAMEL,arc(zero,a,.535,.462));
  m.tube([l,hi,h],.012,brass,METAL,4);
  if(i%2===0){
   const p=arc(zero,a,.547,.463);
   m.fan([arc(zero,a,.527,.346),arc(zero,a-.098,.536,.451),arc(zero,a,.539,.562),arc(zero,a+.098,.536,.451)],forearm?gold:brass,METAL,p);
  }
 }
 for(const [y,r,c] of [[.171,.45,bronze],[.227,.453,gilt],[.74,.542,bronze],[.788,.51,gold],[.842,.49,brass]]){
  m.rod([0,y,0],[0,y+.021,0],r,r-.009,c,METAL,12,false);
 }
 for(let i=0;i<12;i+=2){
  const p=arc(zero,i*TAU/12,.556,.675);
  m.rod(p,arc(zero,i*TAU/12,.598,.675),.039,.028,gilt,METAL,5);
 }
}
function palm(m,s){
 const c=s<0?'978a76':blue;
 m.lathe(zero,[[-.49,.47,.45],[-.28,.61,.534],[.21,.618,.586],[.411,.54,.489],[.51,.404,.365]],(j,i)=>j===2?gold:i%2?c:tint(c,.73),METAL,10,PI/10);
 for(let i=-2;i<=2;i++){
  const a=PI*i/5;
  const face=arc(zero,a,.56,.117);
  const p=arc(zero,a,.543,.303);
  m.fan([arc(zero,a-.227,.599,.213),p,arc(zero,a+.227,.599,.213),arc(zero,a,.619,-.052)],s<0?'b1a288':verdigris,s<0?STEEL:ENAMEL,arc(zero,a,.644,.151));
  m.tube([arc(zero,a-.227,.599,.213),arc(zero,a,.623,-.052),arc(zero,a+.227,.599,.213)],.019,brass,METAL,5);
  m.rod(face,arc(zero,a,.674,.143),.055,.046,gold,METAL,5);
 }
 m.rod([0,.396,0],[0,.556,0],.43,.388,gold,METAL,10);
 m.rod([0,.536,0],[0,.572,0],.325,.331,iron,STEEL,10);
 if(s<0){
  for(let i=0;i<7;i++)m.rod(arc([0,.579,0],i*TAU/7,.285),arc([0,.817,0],i*TAU/7,.314),.072,.007,gilt,METAL,5);
  m.oval([0,.61,0],[.165,.124,.165],glass,GLOW,8,4);
 }else{
  m.lathe(zero,[[.574,.29],[.772,.499],[.833,.543],[.87,.53],[.921,.474]],j=>[bronze,blue,gold,gilt][j],METAL,12);
  for(let i=0;i<8;i++){
   const a=i*TAU/8;
   m.rod(arc(zero,a,.417,.712),arc(zero,a,.574,.973),.061,.007,gilt,METAL,5);
   if(i%2===0){
    m.tube([arc(zero,a,.476,.854),arc(zero,a,.46,1.079),arc(zero,a,.374,1.321),arc(zero,a,.174,1.51),[0,1.61,0]],.03,gold,METAL,5);
    jewel(m,arc(zero,a,.485,1.077),.047,.086,.036,gilt);
   }
  }
  m.lathe(zero,[[1.483,.219],[1.545,.214],[1.619,.113],[1.69,.041]],j=>j===1?bronze:gold,METAL,9);
  trim(m,[0,1.753,0],0,TAU,.102,gilt,METAL,.026);
 }
}
function flames(m,r){
 for(let i=0;i<12;i++){
  const a=i*TAU/12;
  m.tube([arc(zero,a,.281,-.06),arc(zero,a-.19,.236,.13),arc(zero,a,.195,r(.25,.39)),arc(zero,a+.67,.221,r(.36,.79))],[.151,.133,.067,.002],i%3?ember:'ffad27',GLOW,5);
 }
 m.lathe(zero,[[-.11,.402],[.079,.31],[.353,.14],[.622,.014]],j=>j?'ffb217':lit,GLOW,8);
}
function digit(m,s,thumb){
 const c=s<0?'93836b':blue;
 if(thumb){
  m.tube([[0,0,0],[-s*.199,-.154,.213],[-s*.13,-.355,.494],[s*.188,-.46,.614]],[.218,.183,.196,.137],c,METAL,7,true);
  m.rod([-s*.154,-.292,.404],[-s*.132,-.354,.486],.194,.205,gold,METAL,7);
  m.rod([s*.027,-.414,.557],[s*.16,-.451,.611],.18,.149,brass,METAL,7);
 }else{
  m.lathe(zero,[[-.757,.095,.13,0,-.074],[-.689,.128,.203,0,-.028],[-.545,.131,.218],[-.487,.127,.211],[-.44,.138,.226],[-.38,.13,.224],[-.347,.142,.239],[-.305,.148,.258],[-.032,.155,.232],[.079,.134,.159]],j=>[brass,c,bronze,gold,c,bronze,gold,c,ivory][j],METAL,7);
  jewel(m,[0,-.18,.233],.068,.121,.046,gold);
  jewel(m,[0,-.18,.264],.038,.079,.027,s<0?glass:ember,GLOW);
 }
}
function elbowJoint(m,s){
 m.oval(zero,[.412,.412,.412],iron,METAL,10,6);
 for(let i=0;i<3;i++){
  const p=[s*.11*i,0,0];
  m.rod(shift(p,.114*s),shift(p,.213*s),.399-i*.059,.382-i*.059,i===1?verdigris:brass,METAL,10);
 }
 m.rod([s*.399,0,0],[s*.49,0,0],.16,.114,gold,METAL,8);
}
function piston(m){
 // The hammer is fired from the bracer. Gilded links keep the launched fist
 // tethered even at the opposite end of the nave.
 m.rod(zero,up,.07,.07,ember,GLOW,6);
 for(let i=0;i<14;i++){
  const p=[0,(i+.5)/14,0];
  const loop=path(9,t=>shift(p,.139*sin(t*TAU)*(i%2),.049*cos(t*TAU),.139*sin(t*TAU)*((i+1)%2)));
  m.tube(loop,.033,i%2?gold:brass,METAL,5);
 }
}
function splitPlate(m,points,c,w=.023){
 m.tube(points,w,pitch,METAL,5);
 m.tube(points.map(p=>shift(p,0,0,w)),w*.46,c,GLOW,4);
}
function gauntletCracks(m,s){
 const c=s===1?ember:glass;
 splitPlate(m,[[.184*s,.501,.363],[.089*s,.378,.535],[.14*s,.268,.581],[.06*s,.155,.656],[.11*s,.07,.63],[.03*s,-.043,.623]],c);
 splitPlate(m,[[.06*s,.155,.656],[.266*s,.117,.555],[.365*s,.076,.542],[.47*s,.125,.392]],c,.013);
}
function heartCracks(m){
 for(const a of [-.894,.86,2.4]){
  const arc=[.469,.532,.594,.653,.721].map((r,i)=>{
   const k=a+[.053,-.031,.057,-.027,-.004][i];
   return [sin(k)*r,cos(k)*1.17*r,.162-.059*Math.abs(i-2)/2];
  });
  splitPlate(m,arc,'ffe375',.022);
 }
}

// A single additive draw call. Every quad has coincident vertices until the
// view-space pass expands it, so no billboard casts a rectangle into the depth map.
function radiance(root){
 const stride=11,stream=new T.InterleavedBuffer(new Float32Array(32*6*stride),stride);
 stream.setUsage(T.DynamicDrawUsage);
 const g=new T.BufferGeometry();
 for(const [key,n,off] of [['position',3,0],['tint',4,3],['radius',2,7],['uv',2,9]]){
  g.setAttribute(key,new T.InterleavedBufferAttribute(stream,n,off));
 }
 const m=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   attribute vec4 tint;
   attribute vec2 radius;
   varying vec4 c;
   varying vec2 d;
   void main(){
    c=tint;d=uv;
    vec4 p=modelViewMatrix*vec4(position,1.);
    p.xy+=radius*d;
    p.z+=radius.y*.25;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec4 c;
   varying vec2 d;
   void main(){
    float f=max(0.,1.-dot(d,d));
    gl_FragColor=vec4(c.rgb,c.a*f*f*f);
   }`
 });
 const mesh=new T.Mesh(g,m);
 mesh.frustumCulled=false;mesh.renderOrder=10;root.add(mesh);
 const corners=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]],data=stream.array;
 let i=0;
 function add([x,y,z],w,h,[r,g,b],a){
  if(a<.001)return;
  for(const [u,v] of corners){
   data[i++]=x;data[i++]=y;data[i++]=z;data[i++]=r;data[i++]=g;data[i++]=b;data[i++]=a;
   data[i++]=w;data[i++]=h;data[i++]=u;data[i++]=v;
  }
 }
 function flush(){
  g.setDrawRange(0,i/stride);
  mesh.visible=i>0;
  stream.clearUpdateRanges();stream.addUpdateRange(0,i);stream.needsUpdate=true;
  i=0;
 }
 return {add,flush};
}

function collapseChip(m,r){
 const w=r(.042,.117),p=[w*1.2,w*1.7,-w];
 m.panel([[0,w*2,w*.5],[w*1.8,w*.38,w],[-w,.18*w,0],[-w,-w,-w]],r.pick([blue,gold,brass,ivory,verdigris]),METAL,w*.76,bronze);
 m.tri(p,[0,w*2,w*.5],[w*1.8,w*.38,w],r.pick([ember,glass]),GLOW);
}
function eyeLight(m){
 for(const s of sides){
  const upper=path(8,t=>[s*(.116+.336*t),.148+.061*sin(t*PI),.362-.139*t+.034*sin(PI*t)]);
  const lower=upper.map(([x,y,z],i)=>[x,y-.068*sin(i/7*PI),z+.009]);
  m.join(upper,lower,'ffde65',GLOW,false);
  m.tube(lower,.009,'fff8c4',GLOW,4);
 }
}

export function colossus(art){
 const root=group(art.actors),r=rng(141888);
 root.name='The Drowned Bell';
 const shine=radiance(root),scars=new Forge();
 function part(parent,p,build,...args){const m=new Forge();build(m,...args);return m.bake(parent,art.paint,p)}
 const chest=part(root,[0,2.4,-2.62],cuirass),heart=part(chest,[0,0,.954],lantern);
 const head=part(chest,[0,1.95,.145],effigy,scars),halo=group(head,[0,-.016,-.257]);
 const eyes=part(head,zero,eyeLight),maskCrack=scars.bake(head,art.paint);
 const vesselCracks=part(heart,zero,heartCracks);
 const crown=Array.from({length:5},(_,i)=>part(halo,zero,nimbus,r,i));
 const bells=path(9,(_,i)=>part(halo,xy(zero,(i-4)*.328,1.42,.23),bell));
 const bindings=['hammer','censer','halo'].map(id=>({id,mesh:part(chest,zero,restraint,id)}));
 const arms=sides.map(s=>{
  const shoulderMesh=part(chest,[1.55*s,.718,0],shoulder,s);
  const cape=part(chest,zero,mantle,s);
  const upper=part(root,zero,limb,s,false),lower=part(root,zero,limb,s,true);
  const socket=part(root,zero,elbowJoint,s);
  const hand=part(root,[3*s,1.68,0],palm,s);
  const cracks=part(hand,zero,gauntletCracks,s);
  const fingers=path(4,(_,i)=>part(hand,[s*(i-1.5)*.273,-.023,.429-.039*(i-1.5)**2],digit,s,false));
  const thumb=part(hand,[-s*.46,.234,.04],digit,s,true);
  const fire=s===1?part(hand,[0,.86,0],flames,r):null;
  const chain=s===-1?part(root,zero,piston):null;
  return {s,id:s<0?'hammer':'censer',shoulderMesh,cape,upper,lower,socket,hand,cracks,fingers,thumb,fire,chain};
 });
 const chips=Array.from({length:15},()=>({mesh:part(root,zero,collapseChip,r),a:r(0,TAU),speed:r(.55,1.79),h:r(3.6,6.7)}));
 const world=(m,p=zero)=>m.localToWorld(new T.Vector3(...p)).toArray();
 function anchor(id){
  if(id==='heart')return world(heart,[0,0,.49]);
  if(id==='halo')return world(head,[0,.948,.32]);
  if(id==='head'||id==='face')return world(head,[0,0,.376]);
  if(id==='flame')return world(arms[1].hand,[0,1.204,0]);
  return world(arms[id==='hammer'?0:1].hand);
 }
 const north=new T.Vector3(0,1,0),v=new T.Vector3();
 function aim(m,a,b){
  v.set(...sub(b,a));m.position.set(...a);m.scale.y=v.length();m.quaternion.setFromUnitVectors(north,v.normalize());
 }
 function update({time=0,parts={},event,t=0,reduce=false}={}){
  const now=reduce?0:time,breath=sin(now*1.22),strength=reduce?.23:1;
  const kind=event?.attack||event?.kind,target=Array.isArray(event?.target)?event.target:[0,.482,4];
  const pulse=(a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
  const attack=name=>kind===name?1:0;
  const slam=attack('slam'),incense=attack('incense'),toll=attack('toll'),judgment=attack('judgment');
  const attacking=slam+incense+toll+judgment;
  const wind=attacking*pulse(0,.29,.302,.46),drive=attacking*pulse(.31,.462,.488,.926);
  const blocking=slam&&event?.origin&&!event.path;
  const riposte=blocking&&event.hits?.includes('mara');
  const contact=kind==='counter'||riposte?.61:.46;
  const dt=clamp((t-contact)/(1-contact));
  const broken=event?.broken||event?.defeated||[],hits=event?.hits||[];
  const fall=id=>kind==='ruin'?1:broken.includes(id)?(reduce?Number(dt>0):dt):parts[id]?.hp===0?1:0;
  const hit=id=>hits.includes(id)||broken.includes(id)?strength*sin(9*dt)*Math.exp(-4.4*dt)*(1-dt):0;
  const damage=id=>{
   const part=parts[id];
   // A caller that still shows the health from before the blow says so,
   // and its wounds already on show stay there while the next one falls.
   if(!part?.max||!event?.prior&&hits.includes(id)&&t<contact)return 0;
   return 1-part.hp/part.max;
  };
  const shock=hit('heart')+.53*hit('halo')+.26*(hit('hammer')+hit('censer'));
  const collapse=kind==='ruin'?smooth(.06,1,t):fall('heart')===1&&!broken.includes('heart')?1:0;
  const shiver=collapse*(1-collapse)*4;
  const strike=(slam+incense+judgment)*drive;
  chest.position.set(strength*(.22*(-slam+incense)*(drive-wind)+.055*shiver*sin(27*t)),
    2.4+.043*breath+strength*(.207*wind-.14*strike+.16*toll*drive)-.19*shock-6.12*collapse**2,
    -2.62+strength*(.42*strike-.191*wind)-.34*shock-.27*shiver);
  chest.rotation.set(strength*(.168*strike-.115*wind-.13*toll*drive)-.134*shock+.26*collapse,
    strength*((incense-slam)*.31*(wind-drive)+.082*judgment*drive*target[0])+.22*(hit('hammer')-hit('censer'))+.24*collapse,
    strength*.124*(slam-incense)*(drive-wind)+.12*(hit('censer')-hit('hammer'))-.28*collapse);
  head.rotation.set(-.075+.028*sin(1.33*now)+strength*(.14*wind-.096*strike-.32*toll*wind+.23*toll*drive)-.39*hit('halo')+.2*shiver,
    -.068+.08*sin(.66*now)+strength*(strike*(.122*target[0])+.12*(incense-slam)*wind),.056*sin(.88*now)-.22*shiver);
  eyes.visible=(wind+.86*drive>.18||hit('halo')>.04)&&!collapse;
  const loss=fall('halo'),lost=fall('heart');
  halo.visible=loss<1;
  maskCrack.visible=damage('halo')>.58||loss>.27;
  vesselCracks.visible=damage('heart')>.25;
  const tilt=damage('halo')>.32?.139:0;
  halo.rotation.z=strength*(.025*sin(now)+toll*(.29*wind-.107*drive+.05*sin(25*t)*drive))+.376*hit('halo');
  for(const [i,piece] of crown.entries()){
   const a=(i-.125)*TAU/5,out=loss*(2.5-loss);
   piece.position.set(sin(a)*out,cos(a)*out-7*loss*loss,out*.4);
   piece.rotation.set(.72*loss*cos(a),loss*sin(a),.52*loss*sin(a+.7));
  }
  for(const [i,b] of bells.entries()){
   const a=(i-4)*.328;
   b.position.set(...xy(zero,a,1.42+loss*2,.23+loss*.4));b.position.y-=8.1*loss*loss+(i===2||i===7?tilt:0);
   b.rotation.z=(i===2?-tilt*2.7:i===7?tilt*2.1:0)+.074*sin(now*2+i)+strength*toll*(.72*wind-.87*sin(24*(t-.375)+.11*i)*drive)+a*loss*2;
   b.rotation.x=.07*sin(now*1.51+i*.74)+strength*toll*(-.56*wind+.737*drive)+1.4*loss;
  }
  heart.visible=lost<.8;
  heart.rotation.set(.21*hit('heart'),0,.143*hit('heart')+.42*lost);
  heart.scale.setScalar((1+.025*breath+strength*judgment*(.201*wind+.072*drive))*(1-smooth(.2,.8,lost)));
  let sealed=false;
  for(const {id,mesh} of bindings){
   const f=fall(id);
   mesh.visible=f<1;
   mesh.position.set((id==='hammer'?-1:id==='censer'?1:0)*.62*f,-2.61*f*f,.48*f);
   mesh.rotation.set(-.42*f,.128*sin(4*f),id==='hammer'?-.59*f:.55*f);
   if(f<.61)sealed=true;
  }
  if(!sealed)heart.scale.multiplyScalar(1.114+.057*sin(now*5.2));
  for(const {s,id,shoulderMesh,cape,upper,lower,socket,hand,cracks,fingers,thumb,fire,chain} of arms){
   const f=fall(id),ouch=hit(id),acting=s===-1?slam:incense;
   const move=acting*strength;
   cape.rotation.set(-.045*sin(now*2+s)-.125*move*wind,s*.084*sin(.91*now),s*.073*sin(now*1.364+s));
   const rest=[s*3,1.68,0];
   let p=rest,elbow=[s*3.052,1.884+.047*sin(now*1.28+s),-2.01];
   let throwAt=0;
   if(s===-1&&slam){
    const lift=smooth(0,.296,t),land=smooth(.294,.46,t);
    const withdraw=smooth(blocking?(riposte?.566:.471):.545,.999,t);
    // A block catches the blow on Mara's raised shield, leaving her visible.
    const facing=unit([-3-target[0],0,-.415-target[2]]);
    const contactPoint=blocking?add(target,mul(facing,.82)):target;
    const high=[-2.54,4.598,-.065],impact=shift(contactPoint,0,blocking?1.169:.759);
    throwAt=land*(1-withdraw);
    const swing=lerp(lerp(rest,high,lift),impact,land);
    swing[1]+=.55*sin(PI*land)+1.29*sin(PI*withdraw)+.129*drive*sin(PI*dt*6)*Math.exp(-5*dt);
    p=lerp(rest,lerp(swing,rest,withdraw),strength);
    elbow=shift(elbow,move*(-.38*wind+.57*drive),move*(1.19*wind+.26*drive),move*(.41*wind+.59*drive));
   }
   if(s===1&&incense){
    const sweep=pulse(.207,.427,.58,.982),across=smooth(.327,.673,t);
    const aimX=target[0]>=0?2.459:1.829;
    p=shift(p,move*(.72*wind+(aimX+.801-1.643*across-3)*sweep),move*(1.64*wind+.85*sweep),move*(.51*wind+.779*sweep));
    elbow=shift(elbow,move*(.45*wind-.424*drive),move*(1.12*wind+.42*drive),move*(.738*drive));
   }
   p=shift(p,s*(.42*ouch+f*.947),.44*ouch+2.7*f-5.8*f*f,-.511*ouch-.944*f);
   hand.position.set(...p);
   const roll=move*(s<0?.21*wind:.28*wind+.95*drive);
   hand.rotation.set(-.037+move*(-.64*wind+.27*drive)-.55*ouch+f*2.7,s*(.052+.021*sin(now*.74+s)+.11*move*(wind+drive)-.64*f),roll+s*(.041-.161*ouch+.68*f));
   hand.visible=f<1;
   cracks.visible=damage(id)>.34||f>0;
   hand.scale.setScalar(1-.51*smooth(.28,1,f));
   shoulderMesh.rotation.set(.106*move*wind,.064*sin(now*.71+s),s*(.022*breath+.31*move*wind-.37*f));
   for(const [i,d] of fingers.entries()){
    const fan=move*(s<0?.5*wind:drive)+.72*ouch;
    d.rotation.set(.078+.039*sin(now*1.76+i*1.13+s)+.34*move*wind-.39*fan+s*i*.03+.59*f,0,s*(i-1.5)*(.027+.177*fan+.301*f));
   }
   thumb.rotation.set(.09*breath-.43*move*wind+.41*f,-s*(.12*move*(wind+drive)+f*.51),-s*(.09+.37*move*drive));
   if(fire){
    fire.rotation.set(-.06*breath+.38*move*drive,.92*now,.11*sin(4*now)-.31*move*wind);
    fire.scale.set(1+.387*move*drive,1+.196*sin(7.7*now)+move*(1.55*drive+.62*wind),1+.196*sin(5.1*now));
    fire.visible=f<.43;
   }
   const start=world(shoulderMesh);
   elbow=lerp(elbow,[s*2.064,1.46,-2.84],smooth(.05,.775,f));
   elbow=shift(elbow,0,-6.1*collapse**2,-.55*collapse);
   socket.position.set(...elbow);
   const wrist=lerp(shift(p,0,0,-.266),[s*2.31,.45,-2.68],smooth(.05,.735,f));
   const ray=sub(wrist,elbow),dist=Math.hypot(...ray);
   const end=chain&&dist>2.91?add(elbow,mul(ray,2.91/dist)):wrist;
   lower.visible=f<1;
   aim(upper,start,elbow);
   aim(lower,elbow,end);
   if(chain){
    chain.visible=throwAt>0&&dist>2.91;
    if(chain.visible)aim(chain,end,wrist);
   }
  }
  const sources=['hammer','censer','halo','heart'].filter(id=>fall(id)>0&&fall(id)<1);
  for(const [i,{mesh,a,speed,h}] of chips.entries()){
   mesh.visible=sources.length>0;
   if(mesh.visible){
    const id=sources[i%sources.length],f=fall(id),origin=id==='halo'?[0,4.63,-2.32]:id==='hammer'?[-3,1.71,0]:id==='censer'?[3,1.71,0]:[0,2.4,-1.23];
    mesh.position.set(...arc(origin,a,(.24+f*2)*speed,h*f-11*f*f));
    mesh.rotation.set(a+f*h*1.42,speed-f*h,a*f);
    mesh.scale.setScalar(1-smooth(.54,1,f));
   }
  }
  // Light follows its source bone, including the flying fist and tumbling bells.
  if(fall('censer')<.37){
   const source=anchor('flame'),hot=[1,.336,.022];
   shine.add(source,.97,.92,hot,.49+.055*sin(now*7));
   shine.add(source,.59,.56,[1,.68,.069],.55);
   for(let i=0;i<7&&!reduce;i++){
    const f=(i*.163+now*(.55+.02*i))%1;
    const p=arc(source,i+3.1*f,.18+f*.23,f*1.193);
    shine.add(p,.023+.026*f,.058+.052*f,[1,.75,.19],1.5*sin(f*PI));
   }
  }
  if(fall('hammer')<.48){
   shine.add(world(arms[0].hand,[0,.761,0]),.613,.533,[.122,.85,.96],.265+.27*slam*wind);
  }
  if(heart.visible){
   shine.add(world(heart,[0,0,.68]),1.069,1.124,[1,.261,.052],(sealed?.219:.491)+.044*sin(now*5.2));
  }
  if(collapse<.72){
   for(const s of sides){
    shine.add(world(head,[.267*s,-.571,.257]),.116,.138,[.127,.916,.992],.32);
    if(eyes.visible){
     const gaze=world(head,[.283*s,.143,.383]);
     shine.add(gaze,.315,.243,[1,.492,.048],.61);
     shine.add(gaze,.543,.056,[1,.819,.278],.54);
    }
   }
  }
  shine.flush();
 }
 update();
 return {root,update,anchor};
}
