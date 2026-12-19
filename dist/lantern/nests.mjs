// Bronze braziers from the same workshop, fired in three different glazes.
// The flared backs distinguish the broods even in the coloured light of battle.
import {Forge,group,arc,shift,zero,PI,TAU,sin,cos,rng,tint,smooth,clamp,
 STONE,METAL,ENAMEL,GLOW} from '../shrine/forge.mjs';
import {plume} from './phoenix-plume.mjs';
import {makeShell} from './nests-shell.mjs';
import {makeChick} from './nests-chick.mjs';

const kilns=[
 {id:'sun',glaze:'741427',dark:'361325',rim:'9e3927',jewel:'ed611b'},
 {id:'crescent',glaze:'182952',dark:'13162b',rim:'3d4773',jewel:'42cde5'},
 {id:'star',glaze:'10424d',dark:'121d27',rim:'11676e',jewel:'27d4b2'}
];
const gold='eca735',leaf='ffe695',bronze='8d4720';
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));

function crest(m,index,colors){
 const {glaze,jewel}=colors;
 if(index===0){
  // A fluted fan of sun rays, with longer quills over the shoulders.
  for(let i=-5;i<=5;i++){
   const a=i*.302,r=i%2?.541:.507;
   plume(m,arc(zero,PI+a,.38,.195),arc(zero,PI+a,r,.583+.233*cos(a)+(i%2?.109:0)),.081,
    [sin(a),0,cos(a)],{base:glaze,mid:i%2?'e88f22':jewel,tip:leaf,shaft:leaf,mat:METAL});
  }
 }else if(index===1){
  // The two upturned arms of a lunette.
  for(const s of [-1,1]){
   const bend=t=>[s*(.344+.19*sin(t*2.775)),.146+t*.744,-.094-.241*t];
   m.tube(samples(10,bend),samples(10,t=>.006+.064*(1-t)),gold,METAL,7);
   m.tube(samples(10,t=>shift(bend(t),0,0,.007+.059*(1-t))),samples(10,t=>.002+.021*(1-t)),glaze,ENAMEL,5);
   for(let i=0;i<5;i++){
    const start=bend(.18+i*.097);
    plume(m,start,shift(start,-s*.054,.123+i*.022,-.168),.055,[s*.64,0,.77],
     {base:glaze,mid:jewel,tip:leaf,shaft:true,mat:ENAMEL});
   }
  }
 }else{
  // Each lance has a deep-folded gilt kite around a green enamel core.
  for(let i=-3;i<=3;i++){
   const a=PI+i*.472,h=.637+(i%2?.139:.028),r=.508;
   const p=(u,y,d=0)=>arc(zero,a+u,r+d,y);
   const kite=[p(0,.148,-.106),p(-.203,h*.617),p(0,h),p(.203,h*.617)];
   const inner=[p(0,.244,-.041),p(-.14,h*.617,.019),p(0,h-.08,.018),p(.14,h*.617,.019)];
   m.join(kite,inner,j=>j%2?gold:leaf,METAL);
   m.fan(inner,glaze,ENAMEL,p(0,h*.61,.059));
   m.fan(kite,gold,METAL,p(0,h*.62,-.075));
   for(const s of [1,-1]){
    const d=s>0?.045:-.073;
    m.fan([p(0,.337,d),p(-.078,h*.617,d),p(0,h-.148,d),p(.078,h*.617,d)],jewel,ENAMEL,p(0,h*.619,d+.024*s));
   }
  }
 }
}

function brazier(m,index,colors){
 const r=rng(7524+index*39);
 // Crusted ash beneath the shell. Scatter broken fired tiles with a raw
 // ochre edge, then wind two strands of hammered wire through the gaps.
 m.lathe(zero,[[.008,.31],[.046,.405],[.126,.47],[.229,.45],[.26,.323],[.224,.241]],
  (j,i)=>j===0?'3a2431':j===4?'492131':i%3?'221c28':'4b4144',STONE,29,0,.22,
  (p,a,i,j)=>shift(p,r(-.018,.018),j?r(-.018,.024):0,r(-.012,.01)));
 for(let i=0;i<21;i++){
  const a=TAU*i/21,b=r(.085,.131),height=r(.181,.311);
  const p=(u,y,d=0)=>arc(zero,a+u,.463+d,y);
  const shards=[p(-b,.067,-.044),p(-b*1.21,.166),p(b*.375,height,.026),p(b,.172,.019),p(b,.1,-.009)];
  const inlay=shards.map(([x,y,z])=>[x*.904,y+.012,z*.904]);
  m.join(shards,inlay,'c38041',STONE);
  m.fan(shards,i%2?colors.glaze:colors.dark,ENAMEL,p(0,.133,.024));
  m.fan(inlay,'713927',STONE);
  m.tri(p(-.081,.167,.023),p(b*.375,height-.017,.029),p(.073,.178,.031),i%3?gold:colors.jewel,ENAMEL);
 }
 const strand=(n,t)=>{
  const a=TAU*(1.147*t+.018),braid=12*a+n*PI;
  return arc(zero,a,.488+.017*cos(braid),.102+.157*t+.021*sin(braid)+.022*sin(3*a));
 };
 for(let i=0;i<2;i++)m.tube(samples(68,t=>strand(i,t)),i?.014:.023,i?gold:bronze,METAL,i?4:5,true);
 for(let i=0;i<29;i++){
  const a=i*TAU/29,b=r(.061,.132),y=r(.226,.279),d=r(.31,.424);
  const c=arc(zero,a,d,y),p=arc(c,a-b,.093,.021),q=arc(c,a+b,-.081,.014);
  const x=arc(c,a+PI/2,.042,.007),z=arc(c,a-PI/2,.037);
  const ember=i%4===1;
  m.fan([x,p,z,q],ember?'ff7016':tint('544452',r(.68,1.36)),ember?GLOW:STONE,shift(c,0,r(.039,.074)));
  m.fan([q,z,p,x],ember?'9d311c':'322332',STONE,shift(c,0,-.031));
 }
 // A clinker bed remains when a bird flies out or its shell is smashed.
 for(let i=0;i<23;i++){
  const a=i*2.4,p=arc(zero,a,.057*Math.sqrt(i),.242+r(-.008,.006));
  const edge=Array.from({length:4},(_,j)=>arc(p,a+j*PI/2,r(.044,.06)));
  m.fan(edge,i%4?'302735':'bd3010',i%4?STONE:GLOW,shift(p,.009,r(.022,.049)));
  m.fan(edge.reverse(),'231625',STONE,shift(p,0,-.034));
 }
 crest(m,index,colors);
}

// The caller owns root's position and yaw. The chick transform is also
// caller-owned, so it can leave its cell without moving the empty brazier.
export function makeNest(art,index=0){
 const colors=kilns[index]||kilns[0];
 index=kilns.indexOf(colors);
 const root=group(art.solids),bowl=new Forge();
 root.name=colors.id+' brazier';
 brazier(bowl,index,colors);
 const vessel=bowl.bake(root,art.paint);
 vessel.name='Coiled bronze and ash';
 vessel.scale.set(.953,1,.953);
 const egg=makeShell(root,art.paint,index,colors);
 const {chick,animate}=makeChick(root,art.paint,index,colors);
 function pose(time,{heat=0,hatch=0,broken=0,hit=0,flight=0,fall=0}={}){
  const open=clamp(Math.max(hatch,flight)),split=Math.max(open,clamp(broken));
  egg(time,clamp(heat),split,clamp(hit));
  animate(time,smooth(.365,.94,open),clamp(flight),clamp(hit),clamp(fall));
 }
 pose(0);
 return {root,pose,chick};
}
