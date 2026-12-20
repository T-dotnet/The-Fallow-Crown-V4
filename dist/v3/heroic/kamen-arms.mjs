import {Vector3,Quaternion,Euler} from '../../shrine/vendor/three.module.min.js';
import {PI,TAU,sin,cos,atan2,clamp,smooth,hypot,zero,arc,add,sub,mul,unit,dot,shift,lerp,tint,
 Forge,ENAMEL,STEEL,BROCADE,GLOW,METAL} from '../../shrine/forge.mjs';
import {piece,path,polar,halo,jewel,blade,ridge,rivet,fissure,chain,sides,iron,basalt,
 obsidian,slate,ash,brass,gold,leaf,bone,red,lapis,peacock,turquoise,coal,flame,sun} from './kamen-craft.mjs';

const upperLength=1.913,lowerLength=2.019;

function upper(m){
 // Both halves of the arm are built pointing along local +Y. The
 // articulation leaves a scorched, toothed break when a gauntlet falls.
 m.lathe(zero,[[-.184,.409],[.179,.742],[.59,.712],[1.339,.53],[1.924,.441],[2.11,.217]],
  (j,i)=>i%3?iron:slate,STEEL,10);
 for(let i=0;i<9;i++){
  const a=i*TAU/9;
  const A=arc(zero,a,.541,.338),B=arc(zero,a+.23,.549,1.431);
  const C=arc(zero,a+.191,.633,1.601+.263*cos(3.193*i));
  m.rod(A,B,.227,.186,i%3?basalt:slate,STEEL,6);
  m.rod(B,C,.182,.041,i%2?ash:slate,STEEL,6);
  m.rod(arc(zero,a,.721,.462),arc(zero,a+.218,.716,1.268),.046,.023,i%2?sun:flame,GLOW,5);
 }
 m.lathe(zero,[[.411,.819],[.513,.867],[.699,.831],[.726,.817],[.879,.828],[.957,.756]],
  j=>[brass,gold,leaf,lapis,gold][j],METAL,12);
 m.lathe(zero,[[1.366,.747],[1.431,.771],[1.569,.746],[1.602,.704]],
  j=>[brass,gold,leaf][j],METAL,12);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  m.rod(arc(zero,a,.798,.621),arc(zero,a,.946,.612),.093,0,leaf,METAL,5);
 }
 m.oval([0,1.85,0],[.489,.427,.486],coal,GLOW,8,4);
 m.oval([0,1.94,0],[.403,.383,.411],sun,GLOW,8,4);
}

function fracture(m,s){
 // A broken vambrace leaves a fringe of split stone and an empty length
 // of chain. The exposed seam is visible through the gaps between shards.
 for(let i=0;i<11;i++){
  const a=i*TAU/11;
  const h=.31+.23*(1+sin(i*4.827+s));
  const A=arc(zero,a,.417,-.228),B=arc(zero,a+.06,.481,.136),C=arc(zero,a+.11,.37+.127*cos(i*4.361),h);
  m.rod(A,B,.173,.181,i%2?basalt:iron,STEEL,5);
  m.rod(B,C,.178,.026,i%3?slate:ash,STEEL,5);
  if(i%3===0)m.rod(arc(zero,a,.591,.027),shift(C,0,-.061),.037,.012,flame,GLOW,4);
 }
 const top=[s*.23,.137,.381],end=[s*1.133,1.243,.025];
 chain(m,top,end,.065,8,.103);
 m.rod(end,shift(end,s*.209,.292,-.083),.167,.032,brass,METAL,6);
 m.rod(end,shift(end,s*.074,.118,-.03),.181,.119,leaf,METAL,6);
}

function bracer(m){
 m.lathe(zero,[[-.18,.488],[.214,.663],[.462,.578],[1.139,.654],[1.814,.531],[2.156,.489]],
  (j,i)=>j<2?iron:i%3?lapis:peacock,ENAMEL,12);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  const p=(d,r,y)=>arc(zero,a+d,r,y);
  const edge=[p(0,.77,-.05),p(-.241,.743,.161),p(-.237,.748,.78),p(-.127,.799,1.215),
   p(0,.743,1.638),p(.127,.798,1.215),p(.237,.748,.78),p(.241,.743,.161)];
  const keel=p(0,.933,.638);
  const inside=edge.map(v=>lerp(v,keel,.137));
  m.join(edge,inside,leaf,METAL);
  m.fan(inside,i%3===0?red:i%2?gold:brass,i%3===0?BROCADE:METAL,keel);
  m.fan(edge.reverse(),brass,METAL,p(0,.641,.438));
  m.rod(p(0,.862,.502),p(0,.961,.502),.102,.064,leaf,METAL,5);
  m.rod(p(0,.872,.694),p(0,.763,1.323),.043,.017,i%3?brass:sun,i%3?METAL:GLOW,5);
 }
 for(const [y,r,d] of [[.174,.851,.167],[1.468,.722,.089],[1.677,.746,.224],[1.942,.653,.075]]){
  m.lathe([0,y,0],[[-.052,.96*r],[0,r],[d,r],[d+.029,r*.958]],
   j=>[brass,y===1.677?red:gold,leaf][j],METAL,16);
 }
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  m.rod(arc(zero,a,.723,1.792),arc(zero,a,.817,1.792),.077,0,i%3?leaf:turquoise,i%3?METAL:GLOW,6);
 }
}

function finger(m,i){
 // The phalanges curl around the haft. The inside of every joint is dark
 // leather; separate raised nails carry a narrow stripe of enamel.
 const row=path(7,t=>[0,.217-.713*t,.177+.321*sin(PI*t*.993)]);
 m.tube(row,.182,obsidian,STEEL,7,true);
 m.lathe(zero,[[-.146,.121,.177,0,.446],[-.077,.158,.216,0,.423],[.136,.165,.247,0,.389],
  [.27,.136,.239,0,.353],[.352,.092,.182,0,.282]],(j,k)=>j===0||k===1?brass:j===3?leaf:gold,METAL,8);
 m.lathe(zero,[[-.482,.107,.116,0,.28],[-.383,.146,.204,0,.378],[-.218,.142,.222,0,.409],[-.166,.139,.223,0,.421]],
  (j,k)=>j===2?leaf:k===2?brass:gold,METAL,8);
 blade(m,[0,-.074,.669],[0,.349,.551],.087,.053,i%2?brass:lapis,ENAMEL,leaf);
 rivet(m,[0,.081,.695],.062);
 blade(m,[0,-.245,.637],[0,-.473,.427],.097,.053,brass,METAL,leaf);
}

function claw(m,s){
 m.lathe([0,0,-.019],[[-.642,.481,.402],[-.464,.713,.527],[.283,.689,.582],[.487,.528,.437]],
  (j,i)=>i%3?obsidian:iron,STEEL,10);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.319;
  const knuckle=new Forge();
  finger(knuckle,i);
  m.stamp(knuckle,[s*x,-.025-.068*x,-.303*x*x+.016],.073*s*x,1-.056*x,.093,-s*.064);
 }
 const p=(x,y,z)=>[x*s,y,z];
 const thumb=[p(-.532,.004,-.128),p(-.759,.103,.182),p(-.73,.227,.406),
  p(-.582,.293,.545),p(-.413,.331,.564),p(-.317,.27,.546)];
 m.tube(thumb,[.279,.246,.209,.191,.181,.143],brass,METAL,8,true);
 m.rod(thumb[0],thumb[2],.247,.221,gold,METAL,8);
 m.rod(thumb[2],thumb[3],.24,.19,leaf,METAL,8);
 m.rod(thumb[3],thumb[5],.198,.161,gold,METAL,8);
 jewel(m,p(-.668,.242,.642),.116,.122,lapis,ENAMEL,6);
 // Draped back across the metacarpals.
 m.lathe(zero,[[.212,.642,.431],[.358,.72,.503],[.49,.641,.407],[.592,.421,.32]],
  j=>[brass,gold,leaf][j],METAL,10);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.303;
  blade(m,p(x,.302,.473-.346*x*x),p(x*.589,.427,-.544),.15,.122,
   i%2?brass:gold,METAL,leaf);
 }
 const signet=new Forge();
 halo(signet,zero,.247,.043,.097,gold,METAL,12);
 jewel(signet,zero,.209,.205,s===1?turquoise:flame,GLOW);
 m.stamp(signet,p(s===1?.366:0,.586,.001),0,1,-1.427,0);
}

const hammerY=1.562,hammerX=1.079;
function hammer(m){
 // An ironwood haft with a faceted counterweight. The square face is
 // offset from the hand, so a swing describes an arc around the wrist.
 m.lathe(zero,[[-.849,.076],[-.746,.164],[-.611,.135],[.731,.115],[1.287,.149],[2.063,.09]],
  j=>[gold,brass,red,iron,brass][j],METAL,9);
 for(const [y,r] of [[-.727,.192],[-.612,.162],[.614,.165],[.764,.164],[1.032,.22],[1.121,.252],[2.104,.244]]){
  m.lathe([0,y,0],[[-.047,r*.808],[-.021,r],[.047,r],[.069,r*.811]],
   j=>[brass,gold,leaf][j],METAL,10);
 }
 for(let i=0;i<4;i++)m.rod(arc([0,.631,0],i*PI/2,.132),arc([0,.998,0],i*PI/2,.129),.021,.021,
  leaf,METAL,5);
 // Octagonal square sections, cut back at the corners.
 const cut=[[-.62,1],[.62,1],[1,.62],[1,-.62],[.62,-1],[-.62,-1],[-1,-.62],[-1,.62]];
 const rows=[[-1.222,.047,.061],[-.663,.392,.348],[-.602,.469,.443],[-.474,.461,.46],
  [-.419,.414,.421],[.422,.425,.421],[.462,.472,.466],[.583,.498,.473],[.637,.471,.447],
  [.872,.521,.49],[.932,.56,.553],[1.013,.55,.548],[hammerX,.48,.483]];
 const band=rows.map(([x,h,d])=>cut.map(([y,z])=>[x,hammerY+h*y,d*z]));
 const stone=[obsidian,brass,leaf,gold,iron,brass,gold,leaf,slate,brass,gold,leaf];
 for(let i=1;i<band.length;i++){
  const col=stone[i-1];
  m.join(band[i-1],band[i],j=>j%2?tint(col,1.153):col,[obsidian,iron,slate].includes(col)?STEEL:METAL);
 }
 m.fan(band[0],leaf,METAL);
 m.fan(band.at(-1),basalt,STEEL);
 const seal=new Forge();
 halo(seal,[0,0,.012],.386,.066,.037,gold,METAL,16);
 halo(seal,[0,0,.013],.315,.026,.02,flame,GLOW,16);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  blade(seal,polar(zero,a,.011,.029),polar(zero,a,i%2?.191:.316,.029),.053,.028,sun,GLOW,flame);
 }
 m.stamp(seal,[hammerX,hammerY,0],PI/2);
 for(const s of sides){
  const panel=new Forge();
  const p=(x,y,z)=>[x*s,y,z];
  const mark=[p(-.361,.215,.018),p(0,.383,.018),p(.361,.217,.018),p(.361,-.219,.018),p(0,-.391,.018),p(-.361,-.215,.018)];
  ridge(panel,mark,[0,0,.116],lapis,ENAMEL,leaf,.056);
  jewel(panel,[0,0,.111],.188,.286,flame,GLOW,8);
  jewel(panel,[0,0,.194],.107,.197,sun,GLOW,6);
  for(const d of sides)rivet(panel,p(d*.253,0,.136),.062,leaf);
  fissure(panel,[p(.643,-.142,.055),p(.743,.011,.078),p(.709,.112,.091),p(.892,.241,.124)],.031);
  fissure(panel,[p(-1.22,0,-.348),p(-.965,.083,-.166),p(-.926,-.064,-.131),p(-.673,.044,-.034)],.034);
  m.stamp(panel,[0,hammerY,.423*s],s===1?0:PI);
 }
 m.lathe([0,hammerY+.428,0],[[0,.261],[.107,.233],[.219,.152],[.417,.031]],
  (j,i)=>j===1?peacock:i%2?leaf:gold,METAL,8);
}

const worldY=new Vector3(0,1,0);
function span(mesh,a,b,length){
 const direction=new Vector3(...sub(b,a));
 mesh.position.set(...a);
 mesh.scale.y=direction.length()/length;
 mesh.quaternion.setFromUnitVectors(worldY,direction.normalize());
}
function orient(x,y,z){return new Quaternion().setFromEuler(new Euler(x,y,z,'YXZ'))}

// The hand and hammer have their own socket. Beyond a normal arm's reach
// the gauntlet leaves its vambrace on a chain, like a pit weight. The
// shoulder, elbow and wrist remain a fixed-length two-bone assembly.
export function arm(parent,paint,s){
 const id=s<0?'left':'right';
 const limb=piece(parent,paint,id+' · the black rock',zero,upper);
 const fractureEdge=piece(limb,paint,id+' · the broken chain',[0,upperLength,0],m=>fracture(m,s));
 const br=piece(parent,paint,id+' · vambrace',zero,bracer);
 const tether=piece(parent,paint,id+' · the pit chain',zero,m=>{
  chain(m,zero,[0,3.54,0],0,18,.112);
  m.rod([0,.046,0],[0,3.5,0],.028,.028,sun,GLOW,4);
 });
 const hand=piece(parent,paint,id+' · '+(s>0?'the great hammer':'the gold fist'),zero,m=>{
  claw(m,s);
  if(s>0)hammer(m);
 });
 const point=s>0?[hammerX,hammerY,0]:[0,-.642,0];
 function pose(time,{spine,enter,actor,attack,target,phase,broken,hurt,fall,reduce,section,bearing}){
  const moving=actor===id,quake=actor==='boss';
  const power=moving?attack:quake?attack:0;
  const rise=smooth(.008,.292,power);
  const plunge=smooth(.277,.472,power)**2;
  const impact=smooth(.431,.46,power);
  const withdraw=smooth(.535,.975,power);
  const swing=clamp(plunge+(1-plunge)*impact)*(1-withdraw);
  const lift=rise*(1-plunge)*(1-impact)+.421*sin(PI*withdraw);
  const emerge=1-smooth(.067+(s+1)*.059,.899,enter);
  const breathe=reduce?0:sin(time*2.087+s*.573);
  const tremor=reduce||phase!==2?0:.031*sin(time*6.32+s);
  const react=reduce?0:hurt;
  const lost=smooth(0,.732,broken);
  // Sockets are expressed in local model coordinates, never in the
  // world frame, so the exact same rig can be used as a tiny summon.
  const shoulder=new Vector3(s*1.871,2.284,-.019).applyQuaternion(spine.quaternion).add(spine.position).toArray();
  // As the table is turned, lay the hammer flat into the cut behind its
  // plinth. The knuckles stay on their own target without hiding an ally
  // on the next step. A committed swing still uncoils to its full reach.
  const recoil=1-smooth(.02,.23,power)*(1-smooth(.63,.98,power));
  const retreat=Math.max(section,smooth(.478,.977,-s*sin(bearing)))*recoil;
  const scale=1-.438*retreat;
  const rest=[s*(3.026+.037*breathe+.122*react),-.063+.038*breathe+.362*react+tremor,.984-.05*breathe-.331*react];
  rest[0]-=s*.134*retreat;
  rest[1]-=.328*retreat;
  rest[2]-=.467*retreat;
  const wind=[s*(3.87-.426*fall),3.207+(s<0?.394:-.214),-.376];
  const yaw=atan2(target[0]-shoulder[0],target[2]-shoulder[2]);
  const dir=[sin(yaw),0,cos(yaw)];
  const contact=s===1?add(shift(target,0,hammerX),mul(dir,-hammerY)):shift(target,0,.642);
  const goal=moving?contact:[s*2.784,-.121,1.08];
  let p=lerp(lerp(rest,wind,lift),goal,swing);
  p=shift(p,s*(.42*emerge+.618*lost+.953*fall),-1.818*emerge-.911*lost-1.133*fall,-.68*emerge-.983*lost-.772*fall);
  hand.position.set(...p);
  const hold=orient(-.168+react*.124,-s*.198,s>0?-.293+.034*breathe:-.022);
  if(s>0)hold.slerp(orient(-1.519,-.166,.084),retreat);
  const raised=orient(-.568,-.588*s,s>0?.124:-.677);
  const slam=moving?(s>0?orient(0,yaw-PI/2,-PI/2):orient(0,yaw,0)):orient(.003,-s*.124,-.194*s);
  hand.quaternion.copy(hold).slerp(raised,lift).slerp(slam,swing).multiply(orient(-lost*.668+fall*.568,0,s*(lost*.981+fall*1.469)));
  hand.scale.setScalar(scale*(1-.838*lost));
  hand.visible=broken<.679;
  const axis=unit(sub(p,shoulder)),reach=hypot(...sub(p,shoulder));
  const len=clamp(reach-.336,.577,upperLength+lowerLength-.052);
  const pole=[s*.893,-.271,-.747];
  const side=unit(sub(pole,mul(axis,dot(pole,axis))));
  const along=(upperLength**2-lowerLength**2+len**2)/(2*len);
  const bend=Math.sqrt(Math.max(0,upperLength**2-along**2));
  const elbow=add(shoulder,add(mul(axis,along),mul(side,bend)));
  const stump=shift(shoulder,s*1.235,-1.347,-.491);
  const joint=lerp(elbow,stump,lost);
  const wrist=lerp(add(shoulder,mul(axis,len)),shift(stump,s*.051,-.13,.027),lost);
  span(limb,shoulder,joint,upperLength);
  span(br,joint,wrist,lowerLength);
  br.scale.x=br.scale.z=1-.321*retreat;
  br.visible=broken<.818;
  fractureEdge.visible=broken>.432;
  fractureEdge.scale.setScalar(.016+.984*smooth(.432,.899,broken));
  const hook=add(p,mul(axis,-.342));
  tether.visible=reach-len>.636&&broken<.108;
  if(tether.visible)span(tether,wrist,hook,3.54);
 }
 return {id,hand,limb,br,point,tether,pose};
}
