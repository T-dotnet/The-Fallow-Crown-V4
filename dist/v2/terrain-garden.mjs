import {Forge,group,PI,TAU,rng,sin,cos,tint,blend,arc,shift,spin,add,sub,mul,lerp,
 METAL,GLAZE,LEAF,CLOTH,WOOD} from '../shrine/forge.mjs';
import {cell,cells} from './board.mjs';
import {candles} from './sanctuary-votives.mjs';

const bronze='9e6d3d',gold='ddb35e';
const blue='233c5d';
const leafPigment=['d73412','b82613','ec4d19','ad1a0d','ef5a18','971c14','ce1808','ff8627'];
const greens=['69692b','787438','505c32','787634','857332','4e4e25','5f682d'];
const chips=['b8ab9f','aea392','e3ccb1','a68f78','9e8159','968677','d2b793'];
const at=(p,dx,dz,dy=0)=>[p[0]+dx,p[1]+dy,p[2]+dz];

function plinth(m,p,width,height,r){
 const w=width,d=.266,h=height;
 const blocks=[[h*.21,w*.944,d*.945],[h*.52,w*.801,d*.816],[h*.16,w,d],[h*.11,w*.984,d]];
 let y=0;
 for(const [j,[size,x,z]] of blocks.entries()){
  m.box(shift(p,0,y+size*.5),[x,size,z],j===3?gold:j===1?blue:r.pick(chips),j===3?METAL:j===1?GLAZE:0);
  y+=size;
 }
 for(const s of [-1,1]){
  m.box(shift(p,w*.32*s,h*.50,d*.433),[.031,h*.574,.03],gold,METAL);
  m.box(shift(p,w*.26*s,h*.96,d*.423),[.062,.026,.072],bronze,METAL);
 }
 m.box(shift(p,0,h*.53,d*.429),[w*.09,h*.547,.027],gold,METAL);
 m.box(shift(p,0,h*.562,d*.429),[w*.32,h*.126,.028],gold,METAL);
}

function scatter(m,r,tile){
 const {x,y,z,kind}=tile;
 if(!['court','terrace','high','stair','ramp'].includes(kind))return;
 const dist=Math.hypot((x+7.13)*.661,z+.1);
 const raked=1-Math.min(1,dist/6.62);
 const total=Math.floor(3.2*r()+raked*raked*r(18,76));
 const stair=kind==='stair'||kind==='ramp';
 const rise=kind==='stair'?.31:.235;
 for(let i=0;i<total;i++){
  const u=r(-.46,.46);
  let v=r(-.46,.46);
  if(!stair&&r()<.36)v=Math.sign(v)*r(.386,.469);
  const height=y+.01+(stair?-Math.round(v*5)*.202*rise:0);
  const p=[x+u,height,z+v];
  if(Math.abs(x)<2.5&&r()<.74)continue;
  if(r()<.17){
   const radius=r(.011,.044);
   m.oval(p,[radius,.411*radius,.75*radius],r.pick(chips),0,4,2);
  }else if(raked>0||r()>.64){
   const angle=r(0,TAU);
   const length=r(.032,.122),w=length*r(.24,.427);
   const c=r.pick(leafPigment);
   const P=(u,v,h=0)=>add(p,spin([u,h,v],angle));
   const a=P(0,-length*.5),b=P(0,length*.5,r(.006,.039));
   const l=P(-w,-.007,r(.005,.023)),d=P(w,.004,r(.003,.016));
   m.tri(a,b,l,c,CLOTH);m.tri(a,d,b,tint(c,.73),CLOTH);
   if(r()<.48)m.tri(a,P(-.006,-.007,.014),b,'fb9f36',CLOTH);
  }
 }
}

// A different run of moss grows along each wet joint. The strand is
// attached to the vertical side of the slab, away from moving figures.
function tendril(m,r,p,angle,depth,width,bunches){
 const q=(x,y,z)=>add(p,spin([x,y,z],angle));
 for(let j=0;j<bunches;j++){
  const dx=r(-width,width),dz=r(0,.033),span=depth*r(.45,1.05);
  const path=[];
  const n=Math.max(3,Math.floor(span/.036));
  let prev=dx;
  for(let i=0;i<=n;i++){
   const k=i/n;
   const x=prev+r(-.026,.026);
   const y=.019-k*span;
   const z=.028+dz+.028*sin(PI*k)+.009*j;
   const a=q(x,y,z);
   path.push(a);
   if(i===n)continue;
   prev=x;
   for(const s of [-1,1]){
    if(r()<.27)continue;
    const size=r(.026,.078)*(1-.32*k);
    const mid=q(x+s*size*.43,y-size*.31,z+.026);
    const tip=q(x+s*size*.87,y-size,z+.008);
    const tone=tint(r.pick(greens),r(.79,1.24));
    m.tri(a,mid,tip,tone,LEAF);
    m.tri(a,q(x+s*size*.23,y-size*.725,z+.003),tip,tint(tone,.715),LEAF);
   }
  }
  m.tube(path,r(.004,.008),r.pick(greens),CLOTH,3);
  const base=q(dx,.018,-.042);
  for(let i=0;i<4;i++){
   const a=arc(base,r(0,TAU),r(.025,.073));
   const b=arc(a,r(0,TAU),r(.025,.096),r(.012,.079));
   m.tri(a,b,base,r.pick(greens),LEAF);
  }
 }
}

function reeds(m,r,p,count,reach){
 for(let i=0;i<count;i++){
  const a=arc(p,r(0,TAU),r(.021,.162));
  const size=r(.092,reach);
  const b=arc(a,r(0,TAU),r(.013,.083),size*.69);
  const d=arc(b,r(0,TAU),r(.013,.079),size*.31);
  const u=shift(a,r(-.018,.027),0,r(-.017,.023));
  const v=shift(b,.012,0,.009);
  const col=r.pick(greens);
  m.quad(a,u,v,b,tint(col,.73),LEAF);
  m.tri(b,v,d,tint(col,1.17),LEAF);
  if(r()<.181)m.rod(shift(d,0,-.013),shift(d,0,.053),.009,.013,'c99038',WOOD,4,false);
 }
}
function cheek(m,p,r){
 m.box(shift(p,0,.032),[.193,.064,.186],r.pick(chips));
 m.box(shift(p,0,.136),[.141,.186,.143],r.pick(chips));
 m.box(shift(p,0,.195),[.161,.041,.161],blue,GLAZE);
 m.box(shift(p,0,.227),[.178,.026,.177],gold,METAL);
 m.box(shift(p,0,.284),[.189,.079,.186],'d4c1a6');
 m.lathe(shift(p,0,.323),[[0,.076],[.026,.069],[.04,.04],[.087,.049],[.122,.023],[.15,.006]],
   i=>i===2?bronze:gold,METAL,6);
}
export function courtyardGarden(art,root){
 const stone=new Forge(),details=new Forge(),groups=[],r=rng(7845612);
 for(const sign of [-1,1]){
  const candlestands=[
   [5.517,.62,-1.433,.444,.222,4],[1.447,.62,-1.41,.349,.172,3],
   [3.483,.075,.987,.259,.26,2],[6.533,.017,2.27,.398,.46,4],
   [3.438,1.24,-4.393,.326,.168,3]
  ];
  for(const [x,y,z,width,height,count] of candlestands){
   const p=[sign*x,y,z];
   plinth(stone,p,width,height,r);
   groups.push([shift(p,0,height),count]);
  }
  for(const [x,y,z] of [[1.523,.534,-.446],[1.536,.281,.377],[5.49,.62,.432],[5.507,.176,1.425]]){
   const p=[sign*x,y,z];
   stone.box(shift(p,0,-y*.5),[.19,y,.19],r.pick(chips));
   cheek(stone,p,r);
  }
  for(const [x,y,z,a,h,w,n] of [
    [5.27,.64,-.42,0,.619,.171,3],[4.727,.64,-.416,0,.379,.156,3],
    [5.368,.626,.124,-sign*PI/2,.618,.161,4],
    [5.264,.603,-2.445,0,.311,.185,4],
    [1.587,.634,-.855,sign*PI/2,.537,.14,3],
    [1.421,.62,-.486,0,.319,.127,2],[1.621,.98,-2.133,sign*PI/2,.717,.184,3],
    [3.58,.65,-.42,0,.349,.136,3],[3.58,.168,1,sign*PI/2,.164,.214,4],
    [2.615,.18,1.461,PI,.152,.162,3],[5.43,.168,2.452,0,.167,.172,3],
    [4.57,.161,3.54,0,.169,.154,3],[2.665,.17,5.48,0,.208,.148,2],
    [4.52,1.248,-2.462,0,.369,.115,3],[1.623,1.244,-2.444,0,.361,.132,3]]){
    tendril(details,r,[sign*x,y,z],a,h,w,n);
  }
  for(const [x,z,n,h] of [[4.84,-.23,11,.226],[5.416,.05,14,.241],[1.57,-.479,10,.237],[3.57,.821,15,.231],[5.58,2.769,23,.319],[6.182,2.633,14,.228],[3.81,4.677,12,.213]])reeds(details,r,[sign*x,-.018,z],n,h);
 }
 for(const t of cells)scatter(details,r,t);
 stone.bake(root,art.paint).name='Stone votive lamps';
 details.bake(root,art.paint).name='Rowan leaves and water moss';
 if(art.hidden)candles(art,root,groups,4733);
}
