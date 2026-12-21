import * as T from './vendor/three.module.min.js';
import {Forge,group,clamp,sin,cos,PI,TAU,mix,lerp,shift,add,sub,mul,unit,cross,
 zero,side,gold,gilt,brass,METAL,smooth} from './forge.mjs';
import {sides,radial} from './thresher-craft.mjs';
import {point,cell,seats} from './thresher-board.mjs';
import * as mill from './thresher-engine.mjs';

const world=(node,p=zero)=>node.localToWorld(new T.Vector3(...p)).toArray();
const distance=v=>Math.hypot(...v);
const axis=new T.Vector3(...side);
const direct=(node,from,to,sign=1)=>{
 node.position.set(...from);
 node.scale.x=sign;
 node.quaternion.setFromUnitVectors(sign===1?axis:new T.Vector3(-1,0,0),new T.Vector3(...unit(sub(to,from))));
};
// Two lengths of pinned steel, with a plane chosen by the outboard crank.
// Solve both links at once so the hinge centres cannot slide or separate.
function elbow(a,b,l,r,pole){
 const line=sub(b,a),d=distance(line),x=unit(line);
 const normal=unit(cross(cross(x,pole),x));
 const run=(l*l-r*r+d*d)/(2*d),rise=Math.sqrt(Math.max(0,l*l-run*run));
 return add(a,add(mul(x,run),mul(normal,rise)));
}
function tether(art,root){
 // Pay out complete, interlocking links. Three short runs approximate the
 // changing bow in the chain, sharing the same prebuilt link geometry.
 const m=new Forge(),link=new Forge(),path=[];
 for(let i=0;i<=10;i++){
  const a=i*TAU/10;path.push([.134*cos(a),.067*sin(a),0]);
 }
 link.tube(path,.016,gilt,METAL,5);
 for(let i=0;i<32;i++)m.stamp(link,[(i+.5)*.19,0,0],0,1,(i%2)*PI*.5+.41);
 const runs=Array.from({length:3},()=>m.bake(root,art.paint));
 return (a,b,high)=>{
  if(!a){for(const chain of runs)chain.visible=false;return}
  const shape=u=>shift(lerp(a,b,u),0,high*4*u*(1-u));
  for(const [i,chain] of runs.entries()){
   const p=shape(i/3),q=shape((i+1)/3),d=distance(sub(q,p));
   const n=Math.max(2,Math.min(32,2*Math.round(d/.38)));
   chain.visible=d>.094;
   direct(chain,p,q);chain.scale.x=d/(n*.19);chain.geometry.setDrawRange(0,n*link.tags.length);
  }
 };
}

export function colossus(art){
 const root=group(art.actors),body=group(root,[0,0,-5.382]);
 root.name='Gilded Thresher';
 function cast(parent,p,build,...params){
  const m=new Forge();build(m,...params);
  const piece=m.bake(parent,art.paint,p);piece.name=build.name;
  return piece;
 }
 cast(body,zero,mill.chassis);
 const wheel=group(body,[0,4.689,.276]);
 const pieces=Array.from({length:4},(_,i)=>cast(wheel,zero,m=>{
  for(let k=0;k<3;k++)mill.vane(m,3*i+k);
 }));
 const falcon=cast(body,[0,4.689,.665],mill.falcon);
 const beak=cast(falcon,[0,-.224,.502],mill.mandible);
 const train=[-1,0,1].map(i=>cast(body,[1.229*i,2.002,.86],mill.gear,i?.555:.694,i?16:20,i?brass:gold));
 const axle=group(root,[0,1.952,-3.172]);
 const drive=cast(axle,zero,mill.drive),spur=cast(axle,[0,0,-.145],mill.gear,.796,24);
 const keys=['halo','hammer','censer'].map((id,i)=>({id,mesh:cast(axle,[0,0,.391],mill.lock,i)}));
 const upperLength=3.33,lowerLength=3.61;
 const arms=sides.map(sign=>{
  const id=sign<0?'hammer':'censer';
  const base=cast(body,[sign*2.221,3.456,.296],mill.hinge,.524);
  const elbowCap=cast(root,zero,mill.hinge);
  const arm=cast(root,zero,mill.beam,upperLength);
  const rod=cast(root,zero,mill.beam,lowerLength,true);
  const wrist=cast(root,zero,mill.hinge,.369);
  const tool=cast(root,zero,sign<0?mill.sickle:mill.burner);
  const grates=sign<0?[]:sides.map(side=>cast(tool,zero,mill.grate,side));
  return {id,sign,base,arm,rod,elbowCap,wrist,tool,grates};
 });
 const chain=tether(art,root);
 const anchor=id=>{
  switch(id){
   case 'hammer':return world(arms[0].tool,[0,0,.462]);
   case 'censer':return world(arms[1].tool,[0,-.067,.735]);
   case 'flame':return world(arms[1].tool,[0,1.185,-.081]);
   case 'halo':case 'head':case 'face':return world(falcon,[0,.066,.661]);
   case 'crest':return world(falcon,mill.crestJewel);
   case 'heart':return world(axle,[0,0,.457]);
   case 'drum':return world(body,[0,2.31,.755]);
  }
 };
 function update({time=0,parts={},event:e,t=0,reduce=false}={}){
  const kind=e?.attack||e?.kind,broken=e?.broken||e?.defeated||[],hits=e?.hits||[];
  const contact=e?.origin&&hits.includes(e.attacker)&&!e.warded?.61:.458;
  const age=clamp((t-contact)/(1-contact));
  const now=reduce?0:time,live=reduce?0:1;
  const fall=id=>broken.includes(id)?(reduce?Number(age>0):age):parts[id]?.hp===0?1:0;
  const loss=id=>parts[id]?.max?1-parts[id].hp/parts[id].max:0;
  const hit=id=>hits.includes(id)?live*sin(12*age)*Math.exp(-5*age)*(1-age):0;
  const pulse=(a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))*live;
  const load=pulse(.021,.284,.318,.477),stroke=pulse(.256,.451,.546,.942);
  const cut=kind==='slam'?1:0,blast=kind==='incense'?1:0,wind=kind==='toll'?1:0,crush=kind==='judgment'?1:0;
  const mark=e?.mark||e?.to;
  const focus=cell(mark)?point(mark):e?.target||point(seats.heart);
  const shatter=kind==='ruin'?(reduce?Number(t>.43):smooth(.097,.943,t)):fall('heart')===1&&!broken.includes('heart')?1:0;
  const shake=shatter*(1-shatter)*4;
  const clock=now*.637+TAU*smooth(.163,.782,t)*(wind+crush)*live;
  const running=1-shatter;
  const impact=.105*hit('heart')+.073*hit('halo')+.048*(hit('hammer')+hit('censer'));
  body.position.set(shake*.077*sin(48*t),.012*sin(6*now)*running-4.02*shatter**2-.18*impact,-5.382-.217*shatter);
  body.rotation.set(.022*(load-stroke)*(cut+blast+crush+wind)-.32*shatter-impact*.39,
   (cut-blast)*.025*(stroke-load),.054*shatter+.029*shake*sin(13*t)+.06*(hit('hammer')-hit('censer')));
  const fanLoss=fall('halo'),wear=loss('halo');
  wheel.visible=fanLoss<1;
  wheel.rotation.z=now*.353+wind*live*(TAU*2*smooth(.165,.789,t)-.21*load)+hit('halo')*.238;
  wheel.rotation.y=.013*sin(2.1*now)+.048*wear*sin(now*6.28);
  for(const [i,piece] of pieces.entries()){
   const a=PI*.5*i+.524,out=fanLoss*(2.68-.71*fanLoss);
   piece.position.set(sin(a)*out,cos(a)*out,-.186*fanLoss+.72*fanLoss*sin(a+.7));
   // Gravity is in world space even though the drum rotates.
   const drop=8.36*fanLoss**2;
   piece.position.x-=drop*sin(wheel.rotation.z);
   piece.position.y-=drop*cos(wheel.rotation.z);
   piece.rotation.set(fanLoss*(i-1.6)*2,fanLoss*sin(a)*2.65,.277*fanLoss*(i-1.38));
  }
  falcon.visible=fanLoss<1;
  falcon.position.set(0,4.689+.018*sin(2.06*now)+wind*(.19*load-.09*stroke)+1.08*fanLoss-7.5*fanLoss**2,
    .665+.172*wind*stroke+1.317*fanLoss);
  falcon.rotation.set(.166+.042*sin(now*.74)+wind*(.19*stroke-.189*load)+2.64*fanLoss,
    .105*sin(now*.73)+.165*(blast-cut)*load+wind*.041*focus[0]*stroke-.389*hit('halo'),.802*fanLoss);
  beak.rotation.x=wind*(.751*load+.491*stroke)+.036*sin(now*2.9);
  for(const [i,g] of train.entries())g.rotation.z=(i===1?1:-1.25)*.637*now+(i===1?1:-1)*TAU*smooth(.163,.782,t)*(wind+crush)*live;
  // Each lock is keyed to one outboard shaft. It springs out as soon as
  // its source is severed, uncovering a third of the central fire.
  const exposed=Math.min(...keys.map(k=>fall(k.id)));
  const lost=fall('heart');
  // With the top bearing gone the drive folds forward on a sprung shoe.
  // Leave the H2 landing and the people behind it visible in a front view.
  const hinge=smooth(.162,.942,fanLoss);
  axle.visible=lost<1;
  axle.position.set(.111*hit('heart'),1.952-.487*hinge+lost-2.437*lost*lost,
   -3.172+.213*hinge+.055*crush*(load-stroke)-.091*hit('heart')+.264*lost);
  axle.rotation.set(-.25-.986*hinge+.169*crush*load-.179*hit('heart')+.86*lost,0,.19*hit('heart')+.54*lost);
  axle.scale.setScalar((1-.231*hinge)*(1-.85*smooth(.337,1,lost)));
  spur.rotation.z=-clock;
  drive.rotation.z=now*.327+TAU*crush*live*smooth(.133,.738,t);
  drive.scale.setScalar(1+smooth(.36,.98,exposed)*(.067+.019*sin(now*5.2))+.097*load*crush);
  for(const [i,{mesh,id}] of keys.entries()){
   const f=fall(id);
   mesh.visible=f<1;
   mesh.position.set(...radial([0,-3.37*f*f,.391+.489*f],i*TAU/3,f*1.168));
   mesh.rotation.set(f*.78,f*(i-1)*1.3,-1.167*f);
  }
  chain(null);
  for(const {id,sign,base,arm,rod,elbowCap,wrist,tool,grates} of arms){
   const left=sign<0,engage=left?cut:blast;
   const f=fall(id),ouch=hit(id);
   const p=world(base,[0,0,-.139]);
   const kick=engage*(load*.929+stroke*.198);
   const hand=[sign*(4+.52*kick+.153*ouch),1.969+.043*sin(now*1.37+sign)+kick+.22*ouch,
    -1.51-.217*engage*load+.344*engage*stroke-.323*ouch];
   // A torsion spring folds the empty boom up against its own pier. Keep
   // the shattered tool on its ballistic path, independent of the boom.
   const folded=world(body,[sign*4.761,2.229,.179]);
   const retract=smooth(.15,.923,f);
   const mount=lerp(hand,folded,retract);
   const q=elbow(p,mount,upperLength,lowerLength,[sign,.27+.068*sin(now+sign)+.23*kick,-.071]);
   base.rotation.z=sign*(.014*sin(now)*running+.48*kick-.69*retract);
   direct(arm,p,q,sign);direct(rod,q,mount);
   elbowCap.position.set(...shift(q,0,0,.194));
   elbowCap.rotation.z=sign*(.446*kick-.28*ouch+.074*sin(now+sign));
   wrist.position.set(...mount);wrist.rotation.z=sign*clock;
   let position=shift(hand,0,0,left?.216:.32);
   if(left){
    // The cutting edge reaches the centre of the locked row at the exact
    // damage frame, then continues across the far side before retrieval.
    const cast=cut*pulse(.168,.378,.621,.983);
    if(cast){
     const rows=e?.tiles?.map(cell).filter(Boolean)||[];
     const lo=rows.length?Math.min(...rows.map(u=>u.x)):focus[0]-1.71;
     const hi=rows.length?Math.max(...rows.map(u=>u.x)):focus[0]+1.71;
     const centre=focus[0];
     const x=t<.458?mix(lo-.65,centre,clamp((t-.302)/.156)):mix(centre,hi+.639,clamp((t-.458)/.157));
     const blocking=!!e.origin&&!e.path;
     const floor=rows.reduce((best,c)=>Math.max(best,(c.y+.048)*smooth(1.69,.211,Math.abs(c.x-x))),.357);
     const point=[x,floor+1.018,focus[2]-(blocking?1.154:.821)];
     position=lerp(shift(position,-.35*load,.678*load),point,cast);
     position[1]+=1.09*sin(cast*PI);
     chain(mount,shift(position,0,0,-.083),.536*cast);
    }
    tool.rotation.set(-.223+.213*load*cut+.151*stroke*cut+1.6*f,
     .09+.046*sin(now)-.266*load*cut-.164*stroke*cut+1.46*f,
     .184+.113*sin(now*1.94)-.641*load*cut+.424*ouch-TAU*cut*live*smooth(.212,.792,t)+3.115*f);
   }else{
    tool.rotation.set(-.136+.053*sin(now)+blast*(-.344*load+.313*stroke)-.48*ouch-1.947*f,
     -.127+blast*stroke*Math.atan2(focus[0]-hand[0],Math.max(1,focus[2]-hand[2]))+1.51*f,-.055+.42*ouch+1.98*f);
    const open=blast*pulse(.12,.328,.587,.946);
    for(const [i,g] of grates.entries())g.position.x=sides[i]*(.216*open+.027*loss(id));
   }
   tool.visible=f<1;
   tool.position.set(...shift(position,sign*2.35*f,2.753*f-6.109*f*f,-.599*f));
  }
 }
 update();
 return {root,update,anchor};
}
