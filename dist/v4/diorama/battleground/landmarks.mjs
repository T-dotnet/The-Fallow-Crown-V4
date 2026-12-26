// Small versions of the skyline for the orthographic tabletop. These use
// the campaign's masons, pigments and goldwork with fewer branches and cuts.
import {Forge,PI,TAU,rng,arc,shift,lerp,cos,sin,blend,tint,WOOD,STONE,METAL,CLOTH,GLAZE,LEAF,GLOW,gilt,gold,brass,ink,ivory} from '../../../shrine/forge.mjs';
import {arch,pillar,star,pennon,slab,lantern,crag,strut} from '../../../shrine/road-craft.mjs';
import {copse,geode,basalt,column} from './outcrops.mjs';
import {outdoorSkyline} from './outdoor.mjs';
import {bells,firebird,hart,portcullis} from './crests.mjs';

function tree(m,r,palette,profile){
 const autumn=profile.id==='glassfen'||profile.theme==='falls'||palette.cover==='b16127'||palette.cover==='a48042';
 const foliage=autumn?['672223','a42b14','cc4811','ef7516','ffc241']:['183e36','205740','427739','7b973e','bdbe53'];
 const wood='582e20';
 const joints=[[0,0,0],[-.12,.47,.033],[.105,.83,.065],[.09,1.24,0],[.33,1.7,.046]];
 m.tube(joints,[.206,.132,.118,.087,.052],wood,WOOD,7,true);
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  const p=arc([0,0,0],a,.407);
  m.tube([p,arc([0,.15,0],a,.192),joints[1]],[.015,.106,.082],wood,WOOD,5);
  crag(m,r,p,.46,.38,.31,palette.stone,true);
 }
 // Each crown has a shadow mass, bent sprays and a few sunlit tips.
 for(let i=0;i<10;i++){
  const a=2.4*i,w=r(.54,.83)*(1-.047*i),h=1.19+i*.101;
  const seat=arc([.084,h,0],a,w),root=joints[1+Math.floor(i/4)];
  m.tube([root,shift(lerp(root,seat,.62),0,-.181),seat],[.081,.054,.026],'74402a',WOOD,5);
  const k=r(.388,.637);
  m.oval(seat,[k,k*.63,k*.77],foliage[i<5?0:1],LEAF,7,4,.16,([x,y,z])=>[x,y+r(-.045,.045),z]);
  for(let j=0;j<9;j++){
   const t=j*TAU/9;
   const leaf=arc(seat,t,k*r(.59,1.05),r(-.094,.29));
   const d=k*r(.29,.54),c=foliage[Math.min(4,Math.floor(r(1,3)+.189*i))];
   m.oval(leaf,[d,d*.76,d],c,LEAF,5,3,.21);
   if(autumn&&j%3===1){
    const length=r(.25,.63);
    for(let l=0;l<6;l++){
     const q=shift(leaf,.018*l,-length*l/6,.08);
     m.tri(shift(q,-.075),shift(q,.07),shift(q,r(-.12,.12),-.196,.06),r.pick(foliage.slice(1)),LEAF);
    }
   }
  }
 }
}

function dome(m,p,hue){
 m.lathe(p,[[0,.51],[.09,.57],[.16,.56],[.44,.445],[.71,.081],[.814,.044]],
  (j,i)=>j===0?gold:tint(hue,i%2?.84:1.17),GLAZE,16);
 for(let i=0;i<8;i++)m.tube([[.58,.105],[.56,.164],[.451,.442],[.086,.71]].map(([w,h])=>arc(p,i*PI/4,w,h)),.018,gold,METAL,4);
 m.rod(shift(p,0,.65),shift(p,0,1.072),.083,0,gilt,METAL,6);
}

function tower(m,r,k,spire=false){
 const {stone,edge,cloth}=k;
 slab(m,r,[0,.13,0],1.26,1.12,.19,edge);
 m.lathe([0,0,0],[[.12,.62],[.244,.618],[.337,.51],[1.26,.50],[1.43,.588],[1.554,.594]],
  (j,i)=>j===2?tint(stone,.89+i%3*.081):j===0?stone:edge,STONE,8,PI/8);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  const p=arc([0,.524,0],a,.469);
  m.box(shift(p,0,.291),[.229,.621,.056],ink,GLAZE,a);
  m.box(shift(arc(p,a,.036),0,.298),[.102,.505,.047],'ffad54',GLOW,a);
  strut(m,arc(p,a,.061),arc(p,a,.068,.662),.014,gilt,METAL);
 }
 if(spire){
  m.lathe([0,1.51,0],[[0,.686],[.134,.69],[.236,.579],[.962,.045],[1.22,.011]],(j,i)=>j===0||j===3?gold:tint(cloth,i%2?.78:1),GLAZE,8);
 }else dome(m,[0,1.52,0],cloth);
}

function effigy(m,p,k){
 // A small gilt mask in the arch of the fen, with the raised sun rays
 // carried in front of it so they remain readable at phone scale.
 m.oval(p,[.574,.699,.323],'c07831',METAL,14,9,.58);
 for(const s of [-1,1]){
  const brow=shift(p,.212*s,.14,.279);
  m.tube([shift(brow,-s*.129),shift(brow,0,.04),shift(brow,s*.146,-.013,-.039)],.029,brass,METAL,5);
  m.oval(shift(brow,0,-.098),[.12,.028,.03],ink,GLAZE,7,4);
 }
 m.rod(shift(p,0,.134,.289),shift(p,0,-.179,.392),.027,.078,gold,METAL,6);
 m.oval(shift(p,0,-.273,.307),[.115,.023,.032],'731e1d',GLAZE,6,3);
 for(let i=0;i<17;i++){
  const angle=i*PI/16;
  const at=(a,d)=>shift(p,d*cos(a),d*sin(a),.19);
  m.tri(at(angle-.097,.498),at(angle,.953),at(angle+.097,.498),i%2?gold:gilt,METAL);
 }
 star(m,shift(p,0,.526,.259),.179,k.cloth);
}

function wheel(m,p){
 for(let i=0;i<14;i++){
  const a=TAU*i/14;
  const end=shift(p,.95*cos(a),.95*sin(a),0);
  strut(m,p,end,.057,'9c592d',WOOD,5);
  m.rod(end,shift(end,0,0,-.42),.096,.091,'91552d',WOOD,6);
  m.oval(end,[.043,.043,.065],gilt,METAL,5,3);
 }
 for(const z of [0,-.384]){
  m.ring(shift(p,0,0,z),.791,.935,'6c391e',WOOD,28,'xy');
  m.ring(shift(p,0,0,z+.03),.87,.911,gold,METAL,28,'xy');
 }
 m.rod(shift(p,0,0,-.42),shift(p,0,0,.151),.181,.23,gold,METAL,9);
 star(m,shift(p,0,0,.16),.196,ink);
}

function portal(m,r,k,profile){
 const salt=k.shore==='salt',royal=k.shore==='canal',mill=['mill','ford','furrow'].includes(profile.id);
 const blocks=[k.stone,k.edge,blend(k.stone,k.edge,.56)];
 const dark=blend(k.cloth,ink,.52);
 slab(m,r,[0,.19,0],3.47,1.36,.28,k.stone);
 slab(m,r,[0,.23,.07],3.28,1.29,.06,k.edge);
 for(const s of [-1,1]){
  const x=1.224*s;
  pillar(m,r,[x,.218,0],1.926,.243,blocks);
  m.box([x,1.198,-.199],[.542,1.842,.63],k.stone,STONE);
  if(salt||royal)dome(m,[x,2.166,0],k.cloth);
  else pennon(m,r,[x,1.606,.263],1.21,-.045,k.cloth);
  lantern(m,[x,.242,.427],.77,true,k.cloth);
 }
 const p=[0,1.881,.322];
 arch(m,r,p,.92,1.296,0,PI,.694,blocks,STONE,17);
 arch(m,r,shift(p,0,0,.021),.951,1.205,0,PI,.049,[dark],GLAZE,19);
 for(const radius of [.91,1.22])m.ring(shift(p,0,0,.066),radius,radius+.064,gilt,METAL,34,'xy',0,PI);
 for(let j=0;j<13;j++)star(m,shift(p,1.08*cos(.111+.244*j),1.08*sin(.111+.244*j),.085),.098,gold);
 if(profile.id==='glassfen')effigy(m,[0,1.68,.024],k);
 else if(profile.id==='firebird')firebird(m);
 else if(profile.theme==='forest'||profile.id==='rimeway')hart(m,k);
 else if(profile.id==='bell'||profile.id==='choir'||profile.theme==='abbey')bells(m,k,profile.id==='choir');
 else if(k.shore==='fort')portcullis(m,k);
 else if(mill)wheel(m,[0,1.125,.478]);
 else{
  const gem=[0,1.83,.157];
  m.rod(shift(gem,0,0,-.16),gem,.69,.69,dark,GLAZE,20);
  m.ring(shift(gem,0,0,.023),.62,.711,gold,METAL,24,'xy');
  star(m,shift(gem,0,0,.032),.598,gilt,12);
  m.ring(shift(gem,0,0,.039),.245,.318,k.bloom,GLAZE,24,'xy');
  for(const x of [-.233,0,.233])strut(m,[x,2.419,0],[x,2.951,0],.026,gold,METAL);
 }
 star(m,[0,3.211,.44],.269,gilt);
}

export function skyline(profile,k){
 const r=rng(412),parts=[];
 const place=(make,u,h,scale,angle=0)=>{
  const batch=new Forge();
  make(batch,r,k,profile);
  parts.push({batch,u,h,scale,angle});
 };
 const spire=(m,r,k)=>tower(m,r,k,true);
 if(outdoorSkyline(place,profile,tree,spire,effigy))return parts;
 const treeLine={
  frost:[copse,geode],salt:[geode,tower],seam:[geode,spire],slag:[basalt,spire],
  vigil:[tower,spire],fort:[spire,tower],canal:[tower,spire],ruins:[column,tower],
  lagoon:[tree,tree],river:[tree,tower],grove:[tree,copse]
 }[k.shore];
 for(const d of [-1,1]){
  const [outer,inner]=treeLine;
  const short=outer===geode||outer===basalt||outer===column;
  place(outer,d*.787,.784,short?1.48:.814,.29*d);
  place(outer,d*.635,.916,short?2.1:1.014,-.26*d);
  place(inner,d*.421,.886,inner===geode?1.52:.85,.146*d);
 }
 place(portal,0,.883,profile.theme==='keep'?1.49:1.067,-.161);
 return parts;
}
