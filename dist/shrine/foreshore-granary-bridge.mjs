// Footings, travertine, marble and iron. All changes of elevation on
// passable edges have treads, with a landing at the centre of each cell.
import {Forge,PI,TAU,sin,cos,shift,arc,lerp,zero,rng,tint,group,STONE,METAL,GLOW,
 WOOD,GLAZE,CLOTH} from './forge.mjs';
import {local,stamp,star,strut,slab} from './road-craft.mjs';
import {both,bronze,saffron,leaf,wine,red,navy,lapis,violet,royal,ink,limestone,shale,row,
 disk,jewel,ear} from './foreshore-granary-relief.mjs';

const pavement=['747887','87838a','838898','827974','8a8492','8c8c9a','8a8291','717587','827f89'];
const chalk=['b09b8c','b6a48e','a49794','c8ac92','c3b39c','aa9281','b49d87'];
const planks=['703c2c','8d5432','623827','925836','7a3d25'];
const dir=[[0,1],[1,0],[0,-1],[-1,0]];
function terrace(m,r,p){
 const c=r.pick(pavement);
 slab(m,r,p,.988,.988,.199,c,0,r(.048,.104));
 // A few cool hairlines and flecks of gold caught in the stone.
 if(r()<.454){
  let q=shift(p,r(-.302,.159),.005,.461);
  for(let i=0;i<5;i++){
   const v=shift(q,r(-.096,.125),0,-r(.036,.131));
   const hi=shift(v,.015);
   m.quad(q,v,hi,shift(q,.012),tint(c,.451),GLAZE);
   m.tri(shift(q,.012),hi,shift(q,.033,0,.013),tint(c,1.37),GLAZE);
   if(i===2)m.tri(q,shift(q,.016),shift(q,-.171,0,-.041),tint(c,.642),GLAZE);
   q=v;
  }
 }
 for(let i=0;i<14;i++){
  const q=shift(p,r(-.452,.444),.008,r(-.421,.371)),a=r(-2,2);
  m.tri(q,arc(q,a,r(.033,.128)),arc(q,a+1.191,r(.008,.028)),i===1?leaf:tint(c,r(.69,1.391)),i===1?METAL:GLAZE);
 }
}
function brassCorner(m,q,r){
 const v=shift(q,0,.012);
 for(let i=0;i<4;i++){
  const a=i*PI/2,t=a+.7854;
  m.quad(arc(v,a-.148,.047),arc(v,a,.251),arc(v,a+.148,.047),v,bronze,METAL);
  m.tri(arc(v,t-.384,.044),arc(v,t,.099),arc(v,t+.384,.044),saffron,METAL);
 }
 disk(m,shift(v,0,.003),.049,leaf,METAL,6);
}
function stairs(m,r,p,yaw,h){
 const n=h>.49?4:3,w=.986;
 stamp(m,p,yaw,1,o=>{
  for(let j=0;j<n;j++){
   const d=.302/n,y=-(j+1)*h/(n+1),z=.502+(j+.5)*d;
   o.box([0,y-h/(n+1)*.52,z],[w,h/(n+1)*1.02,d+.003],r.pick(chalk));
   o.box([0,y-.025,z+d*.5],[w,.014,.017],j%2?saffron:bronze,METAL);
   o.box([0,y-.133,z-.017],[w,.178,d],'4d4a52');
  }
  for(const s of both){
   const f=(t,y)=>[s*.463,-t*h+.022+y,.448+.376*t];
   strut(o,f(0,0),f(1,0),.052,r.pick(chalk),STONE,4);
   strut(o,f(0,.039),f(1,.039),.013,leaf,METAL,4);
  }
 });
}
function quay(m,r,p){
 for(let j=0;j<5;j++){
  const q=shift(p,0,-.076,(j-2)*.2);
  m.box(q,[.994,.147,.194],r.pick(planks),WOOD);
  for(const s of both){
   const f=shift(q,s*.408,.076);
   disk(m,f,.014,'472925',METAL,5);
  }
 }
 for(const s of both)m.box(shift(p,s*.339,-.196),[.121,.141,1.003],r.pick(planks),WOOD);
}
function ogee(m,r,p,w,d,top){
 const a=.242,oy=top-.224-a,point=local(p);
 const P=(u,y,v)=>point(u,y,v);
 for(const side of both){
  const q=P(0,a,d*.5*side);
  const path=(t,k,z)=>P(-w*k*cos(t*PI),a+oy*k*1.78*sin(t*PI),d*.5*side+z*side);
  for(let j=0;j<15;j++){
   const l=(j+.004)/15,u=(j+.996)/15,c=r.pick(chalk);
   const frame=z=>[path(l,.331,z),path(l,.436,z),path(u,.436,z),path(u,.331,z)];
   const stones=frame(.027);
   m.quad(...stones,c);m.join(stones,frame(-.133),tint(c,.766));
   m.quad(path(l,.408,.036),path(u,.408,.036),path(u,.423,.036),path(l,.423,.036),bronze,METAL);
   const lo=path(l,.434,-.008),hi=path(u,.434,-.008);
   m.quad(lo,hi,[hi[0],top-.202,hi[2]],[lo[0],top-.202,lo[2]],r.pick(shale));
  }
  m.box(shift(q,0,.759*oy,side*.039),[.192,.229,.117],r.pick(chalk));
  jewel(m,shift(q,0,.761*oy,side*.103),.062,.081,saffron);
  m.box(shift(q,0,oy-.034),[w,.134,.093],r.pick(chalk));
  m.box(shift(q,0,oy+.036),[w,.023,.118],leaf,METAL);
 }
 const vault=v=>row(16,t=>P(-w*.331*cos(t*PI),a+oy*.331*1.78*sin(t*PI),v));
 m.join(vault(-d*.5),vault(d*.5),'25263b',STONE,false);
 for(const s of both){
  m.box(P(s*w*.416,.047,0),[w*.167,.399,d+.032],r.pick(shale));
  m.box(P(s*w*.467,(top-.261)*.5,0),[w*.069,top-.261,d+.057],r.pick(shale));
  m.box(P(s*w*.43,.235,0),[w*.162,.132,d+.125],r.pick(chalk));
 }
}
function crossing(m,r){
 // Both half-barrels go right under the bridge. The water and wake are
 // visible between the foundations, also from the reverse shot.
 for(let i=0;i<2;i++)stamp(m,[0,0,2.749+2.5*i],PI/2,1,k=>ogee(k,r,zero,2.5,4.889,1.34));
 for(const side of both)ogee(m,r,[side*3.5,0,.5],2,1.941,1.34);
 for(let i=0;i<2;i++)ogee(m,r,[(i-.5)*2.5,0,6.31],2.5,.343,1.34);
 for(let i=0;i<17;i++){
  const q=[(i-8)*.279,1.365,6.409];
  m.box(q,[.277,.102,.136],r.pick(chalk));
  m.box(shift(q,0,.045,.016),[.258,.017,.1],i%4?bronze:saffron,METAL);
 }
}
function crest(m,r,p,h,w){
 const P=local(p);
 m.box(P(0,.418*h),[w,.871*h,w],r.pick(chalk));
 for(let i=0;i<3;i++){
  const a=[.046,.727,.913][i],s=i===1?1.061:1.192;
  m.box(P(0,a*h),[w*s,h*.151,w*s],i===1?bronze:r.pick(limestone),i===1?METAL:STONE);
  m.box(P(0,(a+.086)*h),[w*s,h*.023,w*s],leaf,METAL);
 }
 m.box(P(0,.472*h,w*.5),[w*.69,h*.48,.029],navy,GLAZE);
 jewel(m,P(0,.479*h,w*.5+.019),w*.199,h*.15,saffron);
 const tip=P(0,h),base=row(4,t=>arc(tip,t*TAU+PI/4,w*.781)).slice(1);
 m.fan(base,saffron,METAL,P(0,h+w*.389));
 for(let i=0;i<4;i++)strut(m,base[i],P(0,h+w*.37),.012,leaf,METAL,4);
}
function bounds(m,r,p,q,h,w){
 const length=Math.hypot(...q.map((x,i)=>x-p[i]));
 const n=Math.max(1,Math.floor(length/.475));
 const width=length/n,s=[(q[0]-p[0])/n,0,(q[2]-p[2])/n],yaw=Math.atan2(s[0],s[2]);
 for(let i=0;i<n;i++){
  const u=(i+.5)/n,v=lerp(p,q,u);
  m.box(shift(v,0,h*.406),[w,h*.87,width-.004],r.pick(shale),STONE,yaw);
  m.box(shift(v,0,h*.916),[w*1.291,.113,width-.003],r.pick(chalk),STONE,yaw);
  if(i%3===0)m.box(shift(v,0,h*.978),[w*1.32,.128,.071],saffron,METAL,yaw);
 }
}
function ribbon(m,p,h,w){
 const P=(u,v)=>shift(p,w*u+.086*v*v,-v*h*(1-.18*Math.abs(u)),.038+.037*sin(u*6+v*1.67)+.119*v*v);
 const bands=[0,.033,.066,.094,.871,.906,.952,.986,1];
 for(let i=0;i<18;i++)for(let j=1;j<bands.length;j++){
  const u=i/9-1,v=(i+1)/9-1,a=bands[j-1],b=bands[j];
  const edge=i===1||i===16||j===2||j===6;
  m.quad(P(u,a),P(v,a),P(v,b),P(u,b),edge?leaf:i%4===0?violet:i%3===1?royal:'63133f',edge?METAL:CLOTH);
 }
 for(let i=-1;i<=1;i++){
  const lo=P(.15*i,.709),hi=P(.456*i,.282+.076*Math.abs(i));
  ear(m,shift(lo,0,0,.097),shift(hi,0,0,.093),.819,3,leaf);
 }
 strut(m,shift(p,-w-.076,.019),shift(p,w+.076,.019),.02,saffron,METAL,6);
 for(const s of both){
  const q=shift(p,s*(w+.049));
  m.rod(q,shift(q,s*.053),.052,.017,leaf,METAL,6);
  strut(m,shift(q,0,0,-.138),q,.029,bronze,METAL);
 }
}
function banner(art,parent,p,h,w){
 const m=new Forge();ribbon(m,zero,h,w);
 const o=m.bake(parent,art.paint,p);o.name='Purple Guard standard';
 return o;
}
function fittings(art,root,m,r){
 const banners=[];
 for(const d of both){
  const x=2.523*d;
  // Dask’s rostrum includes a wall in place of each missing square.
  const stage=[d*2,2.42,-.953];
  m.box(shift(stage,0,-.678),[1,1.321,.996],'514851');
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   m.box(shift(stage,(j-1)*.336,-.159-i*.263,.479),[.33,.257,.131],r.pick(shale));
  }
  m.box(shift(stage,0,-.049),[1.083,.112,1.083],r.pick(chalk));
  m.box(shift(stage,0,-.11,.513),[1.087,.041,.093],saffron,METAL);
  for(const f of both){
   const post=shift(stage,.333*f,0,.417);
   crest(m,r,post,.203,.212);
  }
  banners.push(banner(art,root,[d*1.992,2.445,-.371],.942,.241));
  const top=[d*1.459,2.473,-1.519],foot=[d*1.459,1.394,-.059];
  strut(m,top,foot,.103,r.pick(limestone),STONE,4);
  strut(m,shift(top,0,.074),shift(foot,0,.074),.021,saffron,METAL,5);
  // Low coping runs down both sides, broken by gilded lantern caps.
  bounds(m,r,[x,1.331,1.451],[x,1.331,6.497],.243,.158);
  for(const z of [1.71,4.116,6.409]){
   const post=[x,1.32,z];
   crest(m,r,post,z===4.116?.411:.558,.318);
   m.box([x,.631,z],[.363,1.393,.414],r.pick(shale));
   m.box([x,.304,z],[.433,.198,.514],r.pick(chalk));
  }
  banners.push(banner(art,root,[x,1.709,4.351],.844,.164));
  banners.push(banner(art,root,[x,1.772,6.653],.953,.191));
  const ledge=[d*3.483,1.32,1.503];
  bounds(m,r,shift(ledge,-.944),shift(ledge,.944),.098,.089);
  for(const k of both)crest(m,r,shift(ledge,.89*k),.281,.217);
 }
 return t=>{
  for(let i=0;i<banners.length;i++){
   const b=banners[i];
   b.rotation.x=-.079+.074*sin(t*2.97+i*1.537);
   b.rotation.z=.027*sin(t*3.146+i*.732);
  }
 };
}
function floorSeal(m){
 const p=[0,2.433,-3],h=y=>shift(p,0,y);
 disk(m,p,1.461,navy,GLAZE,68);
 for(const [a,b,z,c] of [[1.397,1.467,.002,saffron],[1.283,1.305,.003,leaf],[1.097,1.117,.005,saffron],[.78,.833,.005,bronze],[.746,.756,.006,leaf]]){
  m.ring(h(z),a,b,c,METAL,72);
 }
 for(let i=0;i<36;i++){
  const t=TAU*i/36,f=(a,w,y)=>arc(p,t+a,w,y);
  m.quad(f(-.064,1.19,.006),f(0,1.291,.006),f(.064,1.19,.006),f(0,1.121,.006),i%2?wine:leaf,i%2?GLAZE:METAL);
  m.quad(f(-.019,1.19,.008),f(0,1.228,.008),f(.019,1.19,.008),f(0,1.148,.008),i%2?leaf:lapis,METAL);
  m.tri(f(-.076,.838,.004),f(0,1.091,.004),f(.062,.838,.004),i%2?bronze:lapis,GLAZE);
  m.tri(f(0,.873,.007),f(.014,.988,.007),f(.078,.86,.007),saffron,METAL);
 }
 star(m,h(.009),.736,bronze,16,'xz');
}
function passage(m,r,p,q){
 const direction=Math.atan2(q[0]-p[0],q[2]-p[2]);
 stamp(m,p,direction,1,s=>{
  for(let j=0;j<5;j++)for(const d of both){
   s.box([d*.247,-.206-j*.264,.462],[.487,.252,.093],r.pick(shale));
  }
  s.box([0,-.169,.487],[.991,.056,.076],r.pick(chalk));
  s.box([0,-.098,.491],[.991,.023,.046],bronze,METAL);
 });
}
function mosaic(m,r,cells){
 const at=(x,z)=>cells.find(({p})=>x===p[0]&&z===p[2]),corners=new Set();
 for(const {p} of cells){
  const [x,y,z]=p;
  if(y===.93)quay(m,r,p);
  else{
   terrace(m,r,p);
   for(const a of both)for(const b of both){
    const q=shift(p,a*.5,0,b*.5);
    const id=q.join(',');
    if(!corners.has(id)){brassCorner(m,q,r);corners.add(id)}
   }
   m.box(shift(p,0,-.224),[1,.093,1],r.pick(shale));
   if(z<0||z<2&&Math.abs(x)!==3&&Math.abs(x)!==4)m.box([x,y*.5-.169,z],[.999,y-.17,.997],r.pick(shale));
  }
  if(y<1.339)continue;
  for(const [a,b] of dir){
   const near=at(x+a,z+b);
   if(near){
    if(near.p[1]<y)stairs(m,r,p,Math.atan2(a,b),y-near.p[1]);
    continue;
   }
   if(z<0||z<2&&a)passage(m,r,p,shift(p,a,0,b));
  }
 }
 {
  m.box([0,.863,-4.991],[4.991,2.339,.978],r.pick(shale));
  m.box([0,2.21,-4.991],[5,.377,.988],r.pick(shale));
  // Reverse elevation, visible only with the high palace lifted out.
  for(const x of [-5,0,5]){
   const y=x===0?2.102:1.524;
   for(let j=0;j<5;j++){
    const u=x+(j-2)*.76;
    m.box([u,y*.5,-5.514],[.699,y,.041],r.pick(shale));
    m.box([u,y*.512,-5.549],[.287,y*.809,.105],r.pick(chalk));
    m.box([u,y*.817,-5.618],[.383,.097,.054],bronze,METAL);
    m.box([u,.418,-5.621],[.381,.188,.09],r.pick(chalk));
   }
   m.box([x,y,-5.566],[3.89,.063,.149],saffron,METAL);
  }
  for(let j=-2;j<=2;j++)slab(m,r,[j,2.422,-5],.991,.986,.176,r.pick(chalk));
 }
 // Dry faces between the terraces stop just under the spilled grain.
 for(let x=-6;x<=7;x++)if(!at(x,-1)&&Math.abs(x)>2){
  m.box([x,.516,-1],[.999,1.597,1],r.pick(shale));
  m.box([x,1.265,-1],[.996,.136,.999],r.pick(chalk));
 }
 m.box([7,.514,0],[.998,1.579,.998],r.pick(shale));
 slab(m,r,[7,1.34,0],.997,.989,.166,r.pick(shale));
 // The flooded upper apron continues under the burst door.
 for(const x of [5,6,7])for(let z=-5;z<=-2;z++){
  if(at(x,z))continue;
  m.box([x,.802,z],[1,1.774,1],r.pick(shale));
  slab(m,r,[x,1.88,z],.998,.996,.199,r.pick(chalk));
  if(z===-2)passage(m,r,[x,1.88,z],[x,1.88,z+1]);
 }
}
function lock(art,root,p,index){
 const bearing=group(root,p);
 bearing.scale.setScalar(index===2?.704:.893);
 const fixed=new Forge(),live=new Forge(),id=2-index;
 disk(fixed,zero,.441,ink,GLAZE,32);
 fixed.ring([0,.002,0],.393,.451,saffron,METAL,32);
 fixed.ring([0,.006,0],.342,.393,bronze,METAL,32);
 fixed.ring([0,.009,0],.342,.359,'ffc458',GLOW,32);
 for(let j=0;j<16;j++){
  const a=j*TAU/16,q=(t,d)=>arc(zero,a+t,d,.011);
  fixed.quad(q(-.079,.356),q(-.096,.437),q(.096,.437),q(.079,.356),j%4?leaf:red,METAL);
 }
 const core=[0,.033,index===2?.056:0];
 fixed.bake(bearing,art.paint,core).name='Dam lock bearing';
 disk(live,[0,.012,0],.332,bronze,METAL,32);
 live.ring([0,.016,0],.269,.302,leaf,METAL,32);
 for(let j=0;j<8;j++){
  const q=arc(zero,j*TAU/8,.214,.029);
  strut(live,q,arc(zero,j*TAU/8,.312,.046),.022,saffron,METAL,4);
 }
 // Negative space of the keyhole in the turning cap.
 disk(live,[0,.021,-.058],.098,ink,GLAZE,19);
 live.quad([-.039,.024,-.045],[.039,.024,-.045],[.079,.024,.159],[-.079,.024,.159],ink,GLAZE);
 const key=live.bake(bearing,art.paint,core);
 key.name='Bronze dam lock';
 const sigil=new Forge();
 sigil.ring([0,.019,0],.303,.323,'34bdb1',GLOW,32);
 for(const d of both)strut(sigil,[0,.041,.092],[.133*d,.041,-.052],.017,'83ece4',GLOW,4);
 const open=sigil.bake(bearing,art.paint,core);open.name='Released lock';
 return (t,v,state,flow)=>{
  const progress=flow[id];
  key.rotation.y=progress*PI*1.521;
  key.position.y=core[1]+.093*sin(progress*PI);
  open.visible=progress>.829;
 };
}
export function bridge(art,parent,board){
 const r=rng(31768),ground=new Forge(),rail=new Forge(),root=group(parent);
 root.name='Granary bridge and terraces';
 mosaic(ground,r,board.cells);crossing(ground,r);floorSeal(ground);
 ground.bake(root,art.paint).name='The public court';
 const flutter=fittings(art,root,rail,r);
 rail.bake(root,art.paint).name='Golden coping';
 const locks=board.controls.map((id,i)=>lock(art,root,board.cells.find(c=>c.id===id).p,i));
 return (...args)=>{flutter(args[0]);for(const turn of locks)turn(...args)};
}
