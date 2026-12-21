// The old mill answers the seal. Its articulated wrist casts the same
// sickle and chain as the winter fight, now over the current battlefield.
import {group,shift,add,mul,arc,lerp,spin,zero,PI,TAU,sin,cos,smooth} from '../shrine/forge.mjs';
import {colossus} from '../shrine/thresher-rig.mjs';
import {gilt,foil,pearl,wine,flame} from '../v2/effects-paint.mjs';
import {pulse,impact,lift,place,grain,sparks,flight,ribbon} from '../v2/effects-strokes.mjs';
import {frame,cut} from './scene-lens.mjs';

function stage(board,e){
 const hero=e.originPoint??board.point(e.from);
 const targets=e.hits.filter(h=>h.id!=='mara'&&h.damage).map(h=>{
  const foot=h.foot??board.point(h.at);
  return {id:h.id,foot,aim:h.anchor??lift(foot,h.id==='boss'?1.73:h.id==='thorn'?.61:.96)};
 });
 const middle=targets.length?mul(targets.map(o=>o.foot).reduce(add,zero),1/targets.length):hero;
 const floor=lift(middle,.19);
 // The old giants fill the north wall. Bring the answering mill over the
 // opposite shoulder so the two sets of wheels and arms read separately.
 if(targets.some(o=>['halo','hammer','censer','heart'].includes(o.id))){
  const side=hero[0]>0?-1:1;
  return {targets,floor,hub:[3.917*side,7.142,1.332],yaw:-.348*side,rival:true};
 }
 const yaw=Math.atan2(hero[0]-middle[0],hero[2]-middle[2]);
 return {targets,floor,hub:add(floor,spin([0,2.961,-2.672],yaw)),yaw};
}

function ears(f,p,alpha,t){
 // Pairs of enamel grains open in sequence up a curved stem.
 for(let j=0;j<9;j++){
  const a=j*TAU/9;
  const at=v=>arc(p,a,.288+v*.592+.055*sin(5*v),v*(.42+.488*grain(j))*alpha);
  f.line(at(.02),at(1),.009,gilt,.15*alpha,alpha);
  for(let i=0;i<4;i++){
   const v=.379+.132*i;
   const q=arc(at(v),a+(i%2?1:-1),.112,.073);
   f.gem(at(v),q,.025,wine,foil,alpha,a+t);
  }
 }
}
function reap(f,p,end,t,i){
 const flash=pulse(t,.381,impact,.529,.76);
 const down=smooth(.298+i*.017,impact,t),cut=pulse(t,.28,.43,.504,.689);
 const path=v=>flight(p,end,v,.446+i*.143);
 ribbon(f,path,flame,.821*cut,.046,21,smooth(.46,.622,t),down);
 f.gleam(path(down),.304,foil,cut,t*7);
 const v=smooth(.347,.568,t);
 // Two edges plane through a single contact point at the damage beat.
 for(const s of [-1,1]){
  const arcAt=u=>shift(end,1.385*(u-.5),s*(.338*sin(PI*u)-.334),.457*sin(TAU*u));
  ribbon(f,arcAt,s<0?gilt:foil,flash,.054,21,Math.max(0,v-.74),v);
 }
 f.gleam(end,.546,pearl,flash,PI*.265);
 sparks(f,end,t-impact,gilt,19,1.22,.398);
}
export function harvest(art,board,units){
 const root=group(art.actors);
 root.name='Summon · Gilded Thresher';root.visible=false;
 let mill;
 function camera(s,e,t,ratio,base){
  const {floor,hub,targets,yaw,rival}=stage(board,e);
  const portrait=frame([lift(hub,-1.83),lift(hub,1.42)],ratio,yaw-.379+.87*t,.081,6.27,.592);
  const points=[hub,lift(hub,1.184),floor,...targets.flatMap(o=>[o.foot,o.aim])];
  if(rival)for(const x of [-3.26,3.26])points.push(add(hub,spin([x,-1.61,1.8],yaw)));
  const action=frame(points,ratio,yaw+.282-.476*t,.364,8.55,1.187);
  return cut(base,portrait,action,t,.223,.423);
 }
 function update(f,s,e,t,time,view){
  mill??=colossus({...art,actors:root});
  const {targets,floor,hub,yaw}=stage(board,e);
  const rise=pulse(t,.012,.208,.695,.98),wind=pulse(t,.021,.157,.243,.463);
  const cut=pulse(t,.303,.451,.52,.792),after=pulse(t,.474,.569,.771,.974);
  const size=.563*rise;
  // The original mill solves both elbows in the stationary winter frame.
  // Finish that pose before scaling and carrying it over a different field.
  root.scale.setScalar(1);root.position.set(0,0,0);root.rotation.y=0;
  mill.update({time:t*5.4,t,event:{kind:'slam',target:[0,.593,-.422]}});
  root.scale.setScalar(Math.max(.0001,size));
  root.position.set(...add(hub,spin([0,-4.638*size-.31*cut+.092*sin(t*18),4.927*size],yaw)));
  root.rotation.y=yaw-.24*wind+.17*after;
  root.updateMatrixWorld(true);
  const blade=mill.anchor('hammer'),crest=mill.anchor('crest'),kiln=mill.anchor('flame');
  const seal=place(units.mara.sword,[0,.844,0]);
  const vertical=[sin(yaw+PI*.5),0,cos(yaw+PI*.5)];
  const spoke=lift(hub,.1);
  art.u.night.value=Math.min(.93,art.u.night.value+.346*rise);
  f.medallion(spoke,2.302*rise,gilt,.75*rise,t*2.8,vertical,[0,1,0],12);
  // Catch the summoning thread on the ruby above the two lamp eyes.
  const thread=v=>flight(seal,crest,v,1.437);
  ribbon(f,thread,gilt,wind,.046,26,smooth(.203,.387,t),smooth(.039,.205,t));
  f.glow(crest,.376,flame,.174*rise);
  f.gleam(crest,.211,foil,.834*wind,2.06*t);
  f.glow(kiln,.93,flame,.46*rise);
  f.gleam(blade,.433,foil,.86*rise,5.73*t);
  // Three bands describe the sweep of the mill. Their endpoints follow
  // the moving crank and their widths fall away toward the scythe.
  for(let i=0;i<3;i++){
   const angle=yaw-2.3+3.971*smooth(.294,.592,t)+i*.041;
   const at=u=>arc(floor,angle-1.779*(1-u),1.748+.572*u,.818+i*.173+.168*sin(3.1*u));
   ribbon(f,at,i===1?foil:flame,.72*cut,i===1?.051:.029,22);
  }
  for(const [i,target] of targets.entries()){
   const q=target.id==='boss'&&units.boss?.seat?place(units.boss.seat,[0,.143,0]):target.aim;
   reap(f,blade,q,t,i);
   const p=lift(target.foot,.081);
   f.ring(p,.471+.369*after,.015,gilt,.88*after,26);
   if(after>.01)ears(f,p,after,t);
  }
  for(let i=0;i<57;i++){
   const q=(t*1.432+grain(i))%1,a=i*2.39+.621*q;
   const at=arc(hub,a,.748+1.749*q,-.831+1.397*grain(i+112)+q*1.953-2.937*q*q);
   const k=sin(PI*q)*rise;
   f.gem(at,arc(at,a+q,.061,.071),.023,gilt,foil,k,a);
   f.line(at,lift(at,-.133),.007,foil,.69*k,0);
  }
  // Keep the strong flash on the blade at contact, clear of the face.
  f.illuminate(lerp(crest,blade,cut),gilt,.364*rise+1.218*cut,.171*cut);
 }
 return {root,camera,update};
}
