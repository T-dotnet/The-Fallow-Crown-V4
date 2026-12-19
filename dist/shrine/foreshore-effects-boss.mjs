// The last three adversaries share no footprint. Trace the still-open lanes
// for Veyra, both actual crossings for the angel, and only the undrained
// landings of Dask's causeway. The warning remains truthful after a key turns.
import {PI,TAU,arc,shift,sin,cos,smooth,lerp,sub,add,mul,cross,front,up} from './forge.mjs';
import {gilt,foil,paper,pearl,ice,lapis,sea,scarlet,flame,wine,stone} from '../v2/effects-paint.mjs';
import {raise,place,pulse,phase,flight,grain,stroke,sparks,flake,fork,icicle,wake} from './foreshore-effects-craft.mjs';

function lanes(c,axis){
 const rows=new Map();
 for(const id of c.e.targets){
  const q=c.tile(id),k=q[axis];
  if(!rows.has(k))rows.set(k,[]);
  rows.get(k).push(q);
 }
 return [...rows.values()].map(row=>row.sort((a,b)=>a[2-axis]-b[2-axis]));
}

function keyLight({f,model,origin,p},horse){
 const node=model?.root?.getObjectByName(horse?'The Last Key':'The master key');
 const key=place(node,horse?[0,.914,0]:[.053,-.46,.071],shift(origin,.34,horse?2:1.55,.47));
 const power=pulse(p,.043,.249,.581,.833);
 f.glow(key,.742,gilt,.49*power);
 f.gleam(key,.417,foil,power,p*.93);
 return key;
}

// A curling lapis wave follows the descent down the bridge stairs. Its
// thin ivory lip rolls over the shaded face at the front of each lane.
function bowWave(f,at,p,alpha){
 let prev;
 for(let i=0;i<=16;i++){
  const u=i/16,x=(u-.5)*.972,q=shift(at,x,0,.137-.329*x*x);
  const foam=.043*cos(u*21+p*9)+.068*sin(u*13+p*11);
  const height=(.164+1.23*x*x+foam)*alpha;
  const back=shift(q,0,.048,-.649),crest=shift(q,0,height,0);
  const lip=shift(crest,0,-.041,.087),toe=shift(q,0,.017,.127);
  if(prev){
   f.ink.quad(prev.back,back,crest,prev.crest,sea,.043*alpha,.472*alpha);
   f.ink.quad(prev.toe,toe,lip,prev.lip,lapis,.573*alpha,.887*alpha);
   f.ink.quad(prev.crest,crest,lip,prev.lip,pearl,.911*alpha);
   f.line(lip,prev.lip,.014,ice,alpha);
   f.line(crest,back,.012,pearl,alpha*.419,0);
   if(i%3===0)f.gleam(raise(crest,.091+.078*grain(i)),.076,foil,.89*alpha,p);
  }
  prev={back,crest,lip,toe};
 }
}

function charge(c){
 const {e,f,p,origin,target}=c,key=keyLight(c,true);
 const wind=pulse(p,.149,.38,.627,.884);
 const hurt=pulse(p,.451,.56,.594,.74);
 f.illuminate(lerp(key,raise(origin,.651),hurt),gilt,.498*wind+.89*hurt,.157*hurt);
 if(!wind)return;
 // White foam folds over azure enamel beneath the hooves. Gilt points run
 // down its outer edges like the teeth of the captain's hollow key.
 for(const row of lanes(c,0)){
  const start=shift(row[0],0,.087,-.45),end=shift(row.at(-1),0,.087,.45);
  const head=smooth(.207,.608,p),tail=smooth(.483,.859,p);
  const path=u=>{
   const q=lerp(start,end,u);
   q[1]=start[1]+(end[1]-start[1])*smooth(start[2]+.462,start[2]+1.418,q[2]);
   return q;
  };
  bowWave(f,path(head),p,wind);
  for(const s of [-1,1]){
   const at=u=>{
    const distance=head-u,theta=3.186*distance;
    return shift(path(u),.389*s*(1+.151*cos(theta*3)),
      .07+.111*wind+.058*cos(u*21+p*7)+.28*Math.exp(-distance*9));
   };
   stroke(f,at,ice,.041,wind,19,tail,head);
   stroke(f,u=>shift(at(u),-.11*s,.108),foil,.014,wind,19,tail,head);
   f.gleam(at(head),.244,pearl,wind,.26);
   const from=shift(origin,.183*s,.137,.187);
   stroke(f,u=>shift(from,s*(.184+.341*(1-u)),.413*(1-u)**2,-1.771*(1-u)),foil,.033,wind,10);
   for(let i=0;i<7;i++){
    const u=(i+.481+head*.516)/8;
    if(u<tail||u>head)continue;
    const q=at(u),top=shift(q,.046*s,.103+.137*grain(i),-.173);
    f.ink.tri(shift(q,-.098*s),q,top,lapis,.89*wind);
    f.line(q,top,.016,paper,.85*wind,.23*wind);
   }
  }
  for(const [i,q] of row.entries()){
   const t=p-.286-.063*i,a=pulse(t,.004,.09,.282,.471);
   if(!a)continue;
   for(let j=0;j<4;j++){
    const seed=17*i+j+q[0],v=j/4+.129*sin(seed),o=arc(q,v*TAU,.231,.068);
    const far=shift(o,.167*sin(TAU*v),.124+.272*grain(seed),.492);
    f.ink.facet(shift(o,-.084),shift(o,.084),far,stone,lapis,ice,.63*a);
    f.line(far,o,.012,pearl,.67*a,.08*a);
   }
   sparks(f,q,t,foil,6,.79,.38);
  }
 }
 if(e.hits.length)stroke(f,u=>flight(key,raise(target,.68),u,.22),gilt,.023,hurt,9);
 sparks(f,raise(origin,.12),p-.456,pearl,18,1.3);
}

const umber=[.27,.152,.108],ochre=[.732,.511,.322],chalk=[.932,.857,.74];
function rubble(f,q,t,seed,r,alpha){
 // Irregular, tumbling wedges of the same pale rock as the fallen angel.
 const spin=seed*1.72+t*(2.413+grain(seed)*4.07);
 const a=arc(q,spin,r,.27*r),b=arc(q,spin+2.661,r*.798,-.228*r);
 const c=arc(q,spin+4.032,r*.614,.43*r);
 const top=arc(q,spin+.793,.616*r,r*(.398+grain(seed+16)));
 const base=arc(q,spin+1.609,.497*r,-.571*r);
 f.ink.tri(a,b,base,umber,alpha);f.ink.tri(c,b,base,ochre,alpha);
 f.ink.facet(a,b,top,ochre,umber,chalk,alpha);
 f.ink.tri(a,c,top,chalk,alpha);f.ink.tri(b,c,top,ochre,alpha);
 f.line(c,top,.009,foil,.621*alpha,.186*alpha);
}

function stonePalm(c){
 const {f,p,props,target}=c;
 const power=pulse(p,.208,.441,.535,.76);
 const shock=pulse(p,.392,.459,.492,.685);
 const fingertips=props('Digit 3').map(n=>place(n,[1.119,0,.102]));
 for(const [i,row] of lanes(c,2).entries()){
  const end=i===0?row.at(-1):row[0];
  const finger=fingertips.find(q=>q[0]*end[0]>0)||raise(end,1.86);
  const contact=raise(end,.123);
  f.glow(finger,.77,foil,power*.55);
  const t=smooth(.31,.46,p);
  if(t>0&&power){
   stroke(f,u=>flight(finger,contact,u,.277),gilt,.039,power,13,0,t);
   f.gleam(finger,.46,foil,power,p);
  }
  wake(f,end,phase(p,.431,.916),foil,2.218);
  for(const [j,q] of row.entries()){
   const distance=i===0?row.length-1-j:j;
   const age=p-.439-distance*.011;
   const a=pulse(age,-.034,.047,.118,.389);
   if(!a)continue;
   // Limestone splinters and a broken illuminated seam follow the pressure.
   const chip=shift(q,.146*cos(j*4),.091,.161*sin(j*9));
   const seam=shift(chip,-.367,.011,.147*sin(j));
   const across=shift(chip,.431,.011,.082*cos(j));
   for(const to of [seam,across]){
    f.line(chip,to,.041,umber,a,.761*a,0,f.ink);
    f.line(chip,to,.017,flame,a,.531*a);
   }
   for(let k=0;k<4;k++){
    const n=j*4+k,r=grain(n+61),v=phase(age,.003+.024*grain(n),.193+.174*r),theta=TAU*(k+r*.37)/4;
    const tip=arc(q,theta,.477,.123);
    const jolt=arc(chip,theta+.13,.213,.019);
    f.line(chip,jolt,.023,flame,a*.89,a*.71);
    f.line(jolt,tip,.017,foil,a,.38*a);
    if(v<=0||v>=1)continue;
    const bottom=arc(chip,theta,.137+.543*v,(.929+2.373*r)*v*(1-v));
    rubble(f,bottom,v,n,.048+.099*grain(n+4),a*(1-smooth(.763,1,v)));
   }
   f.ink.spot(raise(q,.267),mul(f.x,.608),mul(f.y,.425),ochre,.447*a);
   f.glow(raise(q,.25),.734,gilt,.289*a,.437);
  }
 }
 f.illuminate(raise(target,.769),foil,.713*shock,.164*shock);
}

function iceShock(c){
 const {f,p,target}=c;
 const a=pulse(p,.213,.534,.633,.839);
 if(!a)return;
 for(const [i,row] of lanes(c,0).entries()){
  const start=raise(row[0],.26),end=raise(row.at(-1),.26);
  const t=smooth(.243,.56,p),v=lerp(start,end,t);
  fork(f,start,v,p,a,.027,2,i+1);
  f.gleam(v,.322,pearl,a,p);
  for(const [j,q] of row.entries()){
   const power=pulse(p,.383+j*.019,.563+.011*j,.68,.921);
   if(!power)continue;
   const x=i?.312:-.312;
   const b=shift(q,x,.039,.096*cos(j*1.617));
   icicle(f,b,x*6,(.369+.631*grain(j+7*i))*power,.193*power,power,.52);
   const rim=raise(q,.113);
   f.line(shift(rim,x,0,-.483),shift(rim,x,0,.483),.022,ice,power);
   if(j%2===0)sparks(f,raise(q,.205),p-.467-.0128*j,pearl,8,.868,.36);
  }
 }
 f.illuminate(raise(target,.72),ice,1.131*a,.107*a);
 wake(f,target,phase(p,.514,.91),sea,1.892);
}

function surge(c,key){
 const {e,p,f,target,tile}=c;
 const a=pulse(p,.226,.516,.633,.914);
 if(!a)return;
 const crest=pulse(p,.44,.55,.68,.935);
 const near=e.targets.map(tile).sort((a,b)=>Math.hypot(...sub(a,key))-Math.hypot(...sub(b,key)))[0];
 const arcTo=u=>flight(key,raise(near,.336),u,.873);
 stroke(f,arcTo,gilt,.037,a,13,smooth(.427,.682,p),smooth(.223,.456,p));
 for(const [i,id] of e.targets.entries()){
  const q=tile(id),dir=q[2]<0?front:q[2]===0?[-1,0,0]:front;
  const across=cross(dir,up);
  const age=p-.232-.0117*i,alpha=pulse(age,.021,.111,.32,.509);
  if(!alpha)continue;
  // Follow the fall of the actual torrent with loose, spinning kernels.
  // The lifted spray continues into the low road beyond the floodgate.
  const at=(w,t,h)=>add(raise(q,h),add(mul(dir,t),mul(across,w)));
  const u=phase(age,.038,.419),v=u*.96-.481;
  const swell=.372+.217*sin(q[0]*2.38+q[2]*1.147+u*5.11);
  f.ink.spot(at(0,v,.171),mul(f.x,.623),mul(f.y,.468),ochre,.563*alpha);
  for(let j=0;j<18;j++){
   const k=i*23+j,x=grain(k+71)-.5,h=alpha*(swell+.307*grain(k));
   const r=(u*1.51+grain(k+6))%1;
   const power=Math.min(1,6*r,6-6*r)*alpha;
   const kernel=t=>at(x+.081*sin(t*4+k),t-.5,.094+4*h*t*(1-t));
   const tip=kernel(r);
   if(j%3===0)f.line(kernel(r-.251),tip,.019,gilt,0,.817*power);
   flake(f,tip,r*PI*3+k,.062+.037*grain(k+17),j%2?foil:gilt,umber,power,.491);
   if(j%7===0)f.gleam(tip,.116,foil,.843*power,r);
  }
  if(i%2===0)sparks(f,raise(q,.381),age-.093,foil,7,.687);
 }
 f.illuminate(raise(target,.87),gilt,1.019*crest,.09*crest);
}

// A pressed sheaf within the Keeper's toothed border, like the gold relief
// above the doors. The taper is cut from alternating bright and dark facets.
function sheaf(f,h,r,power){
 const pt=(x,z)=>shift(h,x*r,.024,z*r);
 f.ring(h,.841*r,.013,foil,power);
 f.ring(h,.699*r,.011,gilt,power);
 f.line(pt(0,-.61),pt(0,.554),.027,foil,power);
 for(const side of [-1,1]){
  for(let i=0;i<4;i++){
   const z=.25-i*.18;
   const base=pt(0,z),tip=pt(side*(.387-.043*i),z-.251);
   const edge=pt(side*.142,z-.173),back=pt(side*.225,z-.058);
   f.light.tri(base,tip,edge,foil,power);
   f.light.tri(base,tip,back,gilt,power*.71);
  }
  f.line(pt(side*.233,.319),pt(0,.428),.023,foil,power);
 }
 for(let i=0;i<24;i++){
  const a=i*TAU/24;
  f.line(arc(h,a,.87*r),arc(h,a,.986*r),.015,i%3?gilt:paper,power);
 }
}

// When Dask marks Mara, the wax comes down on the place she was standing
// when he gave the order. The player can leave that place before it lands.
function seal(c,key){
 const {f,p,tile,state,target,e}=c;
 const q=tile(state.mark)||target;
 const fall=smooth(.327,.56,p),power=pulse(p,.134,.321,.573,.696);
 const h=raise(q,.134+2.19*(1-fall));
 if(power){
  const r=.521+.637*smooth(.17,.528,p),theta=p*.61;
  const at=(a,k=1)=>arc(h,a+theta,r*k);
  for(let i=0;i<32;i++){
   const a=i*TAU/32,b=(i+1)*TAU/32;
   f.ink.facet(h,at(a),at(b),scarlet,wine,wine,.813*power);
   f.ink.quad(at(a),at(b),raise(at(b),-.116),raise(at(a),-.116),i%2?flame:wine,power);
   if(i%4===0)f.line(at(a),arc(q,a+theta,r,.118),.013,gilt,.66*power,0);
  }
  sheaf(f,raise(h,.012),r,power);
  f.ring(h,r,.022,gilt,power);
  stroke(f,t=>flight(key,h,t,.581),flame,.023,power,16,smooth(.421,.589,p),smooth(.169,.346,p));
 }
 const smash=pulse(p,.497,.564,.633,.761);
 for(const id of e.targets){
  const hit=raise(tile(id),.092);
  f.glow(hit,.814,flame,.373*smash);
  f.gleam(raise(hit,.32),.429,foil,smash,.054);
 }
 wake(f,q,phase(p,.551,.864),flame,1.68);
 f.illuminate(raise(h,.396),flame,1.119*smash,.143*smash);
 sparks(f,raise(q,.281),p-.554,paper,29,1.544,.43);
}

export function boss(c){
 const {state,board}=c,even=state.turn%2===0;
 if(board.charge)charge(c);
 else if(board.frost)(even?iceShock:stonePalm)(c);
 else (even?seal:surge)(c,keyLight(c,false));
}
