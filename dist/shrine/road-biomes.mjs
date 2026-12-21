// Beyond the grid. The carved banks and glacial rafts are scenery, so no
// legal step or target depends on the position of a drifting ice floe.
import {Forge,PI,TAU,rng,shift,arc,cos,sin,tint,blend,WOOD,STONE,GLOW,LEAF,FOAM,GLAZE,gold,gilt} from './forge.mjs';
import {crag,rush,local} from './road-craft.mjs';
import {leaf} from './garden.mjs';

const diorite=['2d3340','272435','434052','49434b','322f40','2d2b37'];
const slate=['636470','4c5467','77716b','514951','475258'];
const willow=['736938','6a6f42','655130','4e592e','565333','82723d'];
const salt=['e2f8f6','80becf','bde8ed','cce4ed','96b6dc'];
const seas={ford:1,ferry:2,archive:3,kiln:4,gate:5};
const limestone=['476b82','557490','7089a7','79b8c0'];
const haze={ford:[.086,.145,.116],ferry:[.034,.077,.166],archive:[.24,.363,.473],kiln:[.134,.043,.039],gate:[.055,.15,.165]};

// The faceted mountain planes borrow their outline from the gilded atlas.
// A different profile sits on each side so the peaks do not form a border.
function needle(m,r,p,radius,h,c,cap){
 const a0=r(-.42,.42),count=7,lean=r(-.36,.42)*radius;
 const circle=Array.from({length:count},(_,i)=>[a0+TAU*(i+r(-.231,.231))/count,radius*r(.81,1.19),r(-.102,.102)]);
 const band=(k,y,jag=1)=>circle.map(([a,v,j])=>arc(shift(p,lean*y,h*(y+j*jag)),a,v*k));
 const root=band(1,-.09),foot=band(.82,.31),lower=band(.58,.42),shoulder=band(.48,.69),summit=band(.187,.94,.33);
 const peak=shift(p,lean,h*1.013);
 for(const [a,b,size] of [[root,foot,.58],[foot,lower,.73],[lower,shoulder,.88],[shoulder,summit,.94]]){
  m.join(a,b,i=>size>.9&&cap?blend(c,cap,i%2?.88:.51):tint(c,size*r(.78,1.24)));
 }
 m.fan(summit,cap||c,STONE,peak);
 for(let i=0;i<3;i++){
  const n=2*i+(i===1?1:0);
  m.tube([foot[n],lower[n],shoulder[n],summit[n]],radius*.014,cap||tint(c,1.54),STONE,3);
 }
}
function cypress(m,r,p,h,w){
 const core=r.pick(['0c312b','193333','172b2c','102a2a']);
 m.rod(p,shift(p,.01,h*.7),.059,.024,'4a251b',WOOD,5);
 for(let j=0;j<4;j++){
  const u=j*.158*h,dx=r(-.073,.073)*w;
  const span=w*(1-.178*j);
  m.lathe(shift(p,dx,u+.032*h),[[0,.42*span],[.082*h,span],[.237*h,.838*span],[.502*h,.056*span]],(l,i)=>blend(core,'698362',r(.05,.4)*(l===2?.99:.36)),LEAF,7,j*.86,.02,
   q=>shift(q,r(-.041,.039)*w,r(-.021,.021)*h,r(-.04,.04)*w));
 }
}
function escarpment(ctx,r){
 const {prop,board}=ctx;
 const ice=board.id==='archive',lava=board.id==='kiln';
 const points=ice?[[-5.96,-3.96,2.41],[4.92,-4.76,3.54],[-5.74,-.31,1.1],[6.79,-.56,1.28]]:
  lava?[[-5.25,-3.44,2.74],[4.68,-4.14,2.05],[-6.3,-1.7,1.21],[6.47,.341,1.3]]:
  [[-5.31,-4.37,3.5],[5.98,-3.61,3.19],[-6.46,-1.89,1.41],[6.58,-.32,1.13]];
 for(const [x,z,height] of points){
  const center=[x,.13,z];
  prop(shift(center,0,height*.44),1.85,m=>{
   for(let i=0;i<9;i++){
    const a=TAU*i/9;
    const q=arc(center,a,r(.9,1.49));
    const h=height*r(.054,.223);
    crag(m,r,shift(q,0,h),r(.63,1.29),r(.83,1.39),h+.77,r.pick(ice?limestone:lava?diorite:slate),!ice&&!lava);
    if(!ice&&!lava&&i%2)cypress(m,r,shift(q,0,h),r(.67,1.72),r(.073,.193));
   }
   for(let i=0;i<8;i++){
    const q=arc(center,r(0,TAU),i===0?0:r(.52,1.32),-.246);
    const size=i===0?height:r(.25,.78)*height;
    if(!lava)needle(m,r,q,i===0?.97:r(.249,.72),size,r.pick(ice?limestone:slate),ice?'daffff':height>2?'efe1b9':null);
    else basalt(m,r,q,r(.21,.56),size,i%3===0);
   }
  });
 }
}
function basalt(m,r,p,w,h,hot){
 const yaw=r(0,.71);
 const top=shift(p,0,h);
 const profile=[[0,w*1.07],[h*.42,w],[h*.91,w*.89],[h,w*.81]];
 m.lathe(p,profile,(j,i)=>j===2?'443a41':r.pick(diorite),STONE,6,yaw,0,q=>shift(q,0,r(-.05,.05)*w));
 if(!hot)return;
 const path=[arc(top,yaw,.07,-.009),arc(top,yaw+.12,w*.788),arc(p,yaw,w*.918,h*.893),arc(p,yaw-.07,w*1.02,h*.497),arc(p,yaw+.16,w*1.116,.153)];
 m.tube(path,[.005,.014,.026,.015,.008],r.pick(['ff5913','fc3510','ffad20']),GLOW,4);
}
function char(ctx,r){
 const {base:m}=ctx;
 // Beyond the brass edge is blackened slag. Glowing cracks converge on
 // the furnace rather than painting the walkable water tiles as lava.
 for(let i=0;i<104;i++){
  const t=TAU*i/104;
  const z=4.8*cos(t),x=6.01*sin(t);
  const a=r(.922,1.38);
  const p=[a*x,-.39,a*z+.043];
  if(Math.abs(p[0])<4.96&&Math.abs(p[2])<4.87)continue;
  const w=r(.104,.691);
  basalt(m,r,p,w,r(.426,.774),i%4===0);
  if(i%3===1){
   const f=shift(p,0,.402);
   m.ring(f,w*.813,w*1.62,'ec520c',GLOW,7,'xz',t+.37,t+1.91);
  }
 }
}
function floes(ctx,r){
 const {art,animate}=ctx;
 const floating=[];
 // Surrounding brine carries separate rafts of salt ice. Their shared
 // material still receives sunlight, reflections and the combat shadows.
 for(let k=0;k<4;k++){
  const batch=new Forge();
  for(let i=k;i<57;i+=4){
   const a=TAU*i/57;
   const scale=r(.85,1.54),q=[6.5*sin(a)*scale,.04,5.67*cos(a)*scale+.06];
   const w=r(.11,.87),h=r(.054,.156);
   const v=Array.from({length:6},(_,j)=>arc(q,j*PI/3+r(-.142,.142),w*r(.61,1.06),h+r(-.028,.028)));
   const low=v.map(p=>shift(p,0,-.196));
   batch.fan(v,r.pick(salt),GLAZE);batch.join(low,v,j=>r.pick(limestone));
   for(let j=0;j<6;j++)batch.rod(v[j],v[(j+1)%6],.011,.011,'b5f7ff',FOAM,3,false);
  }
  floating.push(batch.bake(art.actors,art.paint));
 }
 animate(t=>{
  for(const [i,m] of floating.entries()){
   m.position.set(.051*cos(.53*t+i),art.u.sea.value+.031*sin(.84*t+i*1.72),.064*sin(.454*t+i));
   m.rotation.y=.013*sin(t*.211+i);
  }
 });
}
function shallows(ctx,r){
 const {base:m,art,animate}=ctx;
 const group=new Forge();
 for(let i=0;i<174;i++){
  const t=TAU*i/174;
  const k=r(.841,1.38),p=[6.927*k*sin(t),r(.014,.057),5.541*k*cos(t)+.072];
  if(p[0]<-5.19&&p[2]<1.11||p[0]>4.88&&p[2]<2.13||p[2]>4.54&&Math.abs(p[0])<1.38){
   const h=r(.03,.25);
   crag(m,r,shift(p,0,h),r(.33,1.18),r(.37,.88),.51,r.pick(willow),true);
   for(let n=0;n<3;n++)rush(m,r,arc(p,r(0,TAU),.229,h-.09),r(.24,.56),7,true);
  }else if(i%4===0)crag(m,r,p,r(.11,.25),r(.17,.48),.456,r.pick(slate));
  for(let j=0;j<3;j++){
   const q=arc(p,r(0,TAU),r(.06,.714),.003);
   leaf(group,q,arc(q,r(.1,6.2),r(.073,.172),.005),r(.017,.041),r(-.71,.71),r.pick(['e34615','efb438','cc6025','86702a']));
  }
 }
 const leaves=group.bake(art.actors,art.paint);
 animate(t=>{leaves.position.y=art.u.sea.value;leaves.rotation.y=t*.0086});
}
export function outerBanks(ctx){
 const {board,art}=ctx;
 const r=rng(ctx.palette.seed*179);
 if(art.u.climate)art.u.climate.value=seas[board.id];
 if(art.u.horizon)art.u.horizon.value.set(...haze[board.id]);
 // The edge of a mounted miniature replaces the distant river banks.
 if(art.diorama)return;
 if(board.id==='ford')shallows(ctx,r);
 if(['archive','kiln','gate'].includes(board.id))escarpment(ctx,r);
 if(board.id==='archive')floes(ctx,r);
 if(board.id==='kiln')char(ctx,r);
}
