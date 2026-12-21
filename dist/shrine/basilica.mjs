// The Drowned Bell · a broken east rose, flooded ambulatory and inlaid crossing.
// Every walkable surface and rise is generated from the encounter's own cells.
import * as T from './vendor/three.module.min.js';
import {dressFace} from './road-craft.mjs';
import {Forge,PI,TAU,sin,cos,min,max,rng,lerp,shift,add,mul,sub,spin,arc,dot,tint,rgb,clamp,unit,cross,up,
 STONE,METAL,GLOW,GLAZE,CLOTH,LEAF,WOOD,gold,gilt,brass,ivory} from './forge.mjs';

const ink='0a1a2e',enamel='173651',verdigris='255667',worn='b5823f';
const marble=['b29e8a','d9c29c','ad9581','cfb99f','d6b694','a68f81','c8ac89'];
const granite=['344254','374557','455365','474856','514b57','525768','353949'];
const ashlar=['292d44','3e3f54','494355','252f43','35445b','1d273b'];
const petals=['df271d','ff5e20','bb110b','e7391b','9e1416','732322','ff8937'];
const cornice=['9e793f','c99449','e7a149','bb7f38','e9b05c'];
const zero=[0,0,0];
const polar=(p,r,a,z=0)=>shift(p,r*cos(a),r*sin(a),z);
const local=(p,angle)=>(x,y,z=0)=>add(p,spin([x,y,z],angle));
const straight=(m,a,b,w,c=gold,matter=METAL)=>m.rod(a,b,w,w,c,matter,4,false);

// Hand-cut chamfers catch a sliver of light without hiding the tile seams.
function block(m,random,p,width,depth,height,color,yaw=0,chip=.065){
 const x=width/2,z=depth/2,k=min(chip,x*.32,z*.32),cut=()=>k*random(.51,1.31);
 const path=[[-x,-z+cut()],[-x,z-cut()],[-x+cut(),z],[x-cut(),z],[x,z-cut()],[x,-z+cut()],[x-cut(),-z],[-x+cut(),-z]];
 // Only the top edge of rubble and underwater masonry is ever exposed.
 if(width<.66||depth<.38){
  const rim=path.map(([u,v])=>add(p,spin([u,0,v],yaw)));
  m.fan(rim,color);m.join(rim,rim.map(q=>shift(q,0,-height)),tint(color,.73));
  return;
 }
 const ring=(y,a,b)=>path.map(([u,v])=>add(p,spin([u*a,y,v*b],yaw)));
 const face=ring(0,1-k*.24/x,1-k*.24/z),lip=ring(-min(height*.38,k*.27),1,1);
 m.fan(face,color);
 m.join(face,lip,tint(color,1.36));
 m.join(lip,ring(-height,.996,.996),tint(color,.73));
}

// Oblique cracks are cut through the arch mouldings at the same angles as
// the voussoirs. A damaged arc can end anywhere, not just at a quarter turn.
function archivolt(m,r,p,ri,ro,a,b,depth,n,colors,material=STONE){
 for(let i=0;i<n;i++){
  const t=a+(b-a)*(i+.014)/n,v=a+(b-a)*(i+.986)/n;
  const section=z=>[polar(p,ri,t,z),polar(p,ro,t,z),polar(p,ro,v,z),polar(p,ri,v,z)];
  const color=Array.isArray(colors)?r.pick(colors):colors;
  const edge=section(0),back=section(-depth);
  m.quad(...edge,color,material);
  m.join(edge,back,tint(color,.68),material);
  m.quad(...back.reverse(),tint(color,.77),material);
 }
}

function shaft(m,r,p,h,w,broken=false){
 const center=y=>shift(p,0,y);
 const base=min(.21,h*.21),neck=h-min(.24,h*.18);
 m.box(center(base*.25),[w*3.1,base*.54,w*3.1],r.pick(marble));
 m.lathe(p,[[base*.49,1.54*w],[base*.62,w*1.52],[base*.73,w*1.29],[base,w*1.19]],i=>i===1?worn:r.pick(marble),STONE,8);
 const cap=broken?Array.from({length:12},(_,i)=>w*(randomFracture(i)+r(-.31,.31))):null;
 function randomFracture(i){return cos(i*PI/6-.4)*.69}
 const body=r.pick(marble);
 const rings=m.lathe(p,[[base,w],[base+.042,w],[broken?h:neck,w*.8]],(i,j)=>j%2?body:tint(body,.83),STONE,12,0,.29,
  (q,t,i,j)=>broken&&j===2?shift(q,0,cap[i]):q);
 for(let i=0;i<6;i++){
  const j=i*2;
  straight(m,rings[1][j],rings[2][j],w*.069,i%3===0?worn:'756558',STONE);
 }
 for(const y of broken?[base]:[base,neck-.05])m.lathe(center(y),[[0,w*1.11],[.019,w*1.15],[.043,w*1.04]],gold,METAL,8,0,0,null,false);
 if(broken)return;
 const e=h-neck;
 m.lathe(center(neck),[[0,w*.95],[e*.49,w*1.23],[e*.59,w*1.48],[e*.83,w*1.55]],i=>i===1?gold:ivory,STONE,8,0,0,null,false);
 for(let i=0;i<8;i++){
  const t=i*PI/4;
  m.quad(arc(p,t,w*.87,neck),arc(p,t-.34,w*1.41,neck+e*.49),arc(p,t,w*1.54,neck+e*.78),arc(p,t+.34,w*1.41,neck+e*.49),i%2?brass:gold,METAL);
 }
 m.box(center(h-e*.113),[w*3.18,e*.23,w*3.18],r.pick(marble));
}

function leaf(m,p,q,w,angle,color){
 const d=unit(sub(q,p)),center=lerp(p,q,.38);
 const u=unit(cross(d,Math.abs(d[1])>.87?[0,0,1]:up));
 const v=unit(cross(u,d));
 const a=add(mul(u,w*cos(angle)),mul(v,w*sin(angle)));
 const tip=add(center,mul(cross(d,a),.52));
 m.tri(p,add(center,a),tip,color,LEAF);m.tri(tip,add(center,a),q,tint(color,.85),LEAF);
 m.tri(p,tip,sub(center,a),tint(color,.69),LEAF);m.tri(q,sub(center,a),tip,tint(color,1.21),LEAF);
}
function ivy(m,r,p,yaw,length,n=4){
 const P=local(p,yaw);
 for(let k=0;k<n;k++){
  const x=r(-.16,.16),a=r(0,6),len=length*r(.31,1.08),count=Math.ceil(9*len);
  let prev=P(x,0);
  for(let i=1;i<=count;i++){
   const t=i/count;
   const q=P(x+.055*sin(a+t*7),-.04-len*t,.029+.035*sin(a+t*11));
   m.rod(prev,q,.007,.004,'683c27',WOOD,3,false);
   const v=P(x+.057*sin(a+t*7)+(i%2?1:-1)*r(.063,.138),-len*t-r(.081,.175),.082+r(.023,.1));
   leaf(m,q,v,r(.028,.053),r(-1,1),r()<.32?r.pick(petals):r.pick(['9f5128','9b6325','8b5223','7d622a','ae2a0a','8a2924']));
   prev=q;
  }
 }
}

// Tracery follows radial geometry, including the empty parts of a shattered
// window. The coloured chunks sit behind the dark lead and raised gold beads.
function rose(m,r,p,R,breakAt,missing=0){
 const n=14,a=TAU/n;
 const P=(u,t,z=0)=>polar(p,u*R,t,z*R);
 const absent=t=>missing&&Math.abs(Math.atan2(sin(t-breakAt),cos(t-breakAt)))<missing;
 const colors=['195e93','3f4398','2368b6','5f4b93','16778e','3a3875'];
 const ruby=['902622','b83225','ec5524','ab1129','a6244f'];
 const glazing=(path,c)=>path.length===3?m.tri(...path,c,GLOW):m.quad(...path,c,GLOW);
 const rim=(ra,rb,col,z,a0=0,a1=TAU,N=40)=>m.ring(shift(p,0,0,z*R),ra*R,rb*R,col,METAL,N,'xy',a0,a1);
 for(let i=0;i<n;i++){
  const t=i*a;
  if(absent(t))continue;
  const A=t-a*.5,B=t+a*.5;
  const chip=missing&&absent(t+a);
  // A sapphire and a citron lancet share a circular trefoil.
  m.quad(P(.246,A,-.03),P(.934,A,-.03),P(.934,B,-.03),P(.246,B,-.03),ink);
  for(const s of [-1,1]){
   const u=t+s*a*.42;
   const panes=[P(.218,t,-.011),P(.527,u,-.011),P(.77,t+s*a*.28,-.011),P(.819,t,-.011)];
   if(!chip||s<0)glazing(panes,r.pick(colors));
   if(!missing||r()>.09)glazing([P(.611,t+s*a*.423,-.009),P(.777,t+s*a*.295,-.009),P(.878,u,-.009)],r.pick(ruby));
   m.quad(P(.24,t,.01),P(.546,t+s*a*.359,.01),P(.72,t,.01),P(.531,t+s*a*.18,.01),i%2?'c44420':'ab2844',GLOW);
   m.tri(P(.33,t,.014),P(.515,t+s*a*.13,.014),P(.689,t,.014),i%2?'ffc35a':'68bacd',GLOW);
   const vein=[P(.212,t,.019),P(.461,t+s*a*.41,.019),P(.587,t+s*a*.409,.019),P(.734,t+s*a*.317,.019),P(.799,t+s*a*.184,.019),P(.828,t,.019)];
   m.tube(vein,.014*R,i%2?gold:worn,METAL,3);
  }
  straight(m,P(.17,A,.028),P(.944,A,.028),R*.018,'503d39',METAL);
  straight(m,P(.232,A,.041),P(.934,A,.041),R*.0054,gilt);
  m.quad(P(.759,t,.024),P(.855,t-a*.14,.024),P(.938,t,.024),P(.855,t+a*.14,.024),gilt,GLOW);
  m.oval(P(.54,t,.02),[R*.035,R*.044,R*.025],gilt,METAL,5,2);
  rim(.876,.904,r.pick(cornice),.023,A,B,4);
  for(let j=0;j<4;j++)m.quad(P(.906,A+a*j/4,.01),P(.954,A+a*j/4,.01),P(.954,A+a*(j+1)/4,.01),P(.906,A+a*(j+1)/4,.01),j===1?gilt:r.pick(ruby),GLOW);
 }
 const start=breakAt+missing,stop=breakAt+TAU-missing;
 const segments=Math.ceil((stop-start)*4);
 archivolt(m,r,shift(p,0,0,R*.069),R*.934,R*.991,start,stop,R*.18,segments,cornice,METAL);
 archivolt(m,r,shift(p,0,0,R*.041),R*.992,R*1.12,start,stop,R*.29,segments,marble);
 archivolt(m,r,shift(p,0,0,R*.069),R*1.12,R*1.157,start,stop,R*.31,segments,brass,METAL);
 rim(.201,.241,gilt,.058);
 rim(.161,.19,brass,.046);
 m.fan(Array.from({length:28},(_,i)=>P(.21,i*PI/14,.036)),'6a1527',GLOW);
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  m.tri(P(.053,a-.26,.052),P(i%2?.13:.216,a,.052),P(.053,a+.26,.052),i%2?gold:gilt,GLOW);
 }
 m.oval(shift(p,0,0,R*.074),[.064*R,.064*R,.038*R],'ffeeb5',GLOW,8,4);
}

function needle(m,r,p,w,h){
 m.lathe(p,[[0,w*1.41],[h*.05,w*1.39],[h*.14,w],[h*.18,w],[h*.29,w*.75],[h*.49,w*.72],[h*.54,w*.89],[h*.65,w*.61],[h*.78,w*.44],[h,.01]],
  i=>i===0||i===2||i===5?gold:i>5?verdigris:r.pick(marble),STONE,8,PI/8);
 for(let k=0;k<4;k++){
  const a=PI*.5*k;
  straight(m,arc(p,a,w*.89,h*.55),shift(p,0,h),.014,gold);
 }
 m.rod(shift(p,0,h),shift(p,0,h+w*.93),.034,.009,gilt,METAL,6);
 m.oval(shift(p,0,h+w),[.036,.068,.036],gold,METAL,5,2);
}

const sides=[[0,1],[1,0],[0,-1],[-1,0]];
const square=(x,z)=>x+','+z;
const lookUp=(cells,t,index)=>{
 const [x,z]=sides[(index+4)%4];
 return cells.get(square(t.x+x,t.z+z));
};
const higher=(a,b)=>a&&b&&b.level&&a.level>b.level&&a.links.includes(b.id);
const stepDepth=.334;

function flight(m,r,cells,low,index){
 const high=lookUp(cells,low,index);
 const n=3,dy=(high.y-low.y)/n;
 const P=local([low.x,low.y,low.z],index*PI*.5);
 // Adjacent perpendicular flights meet on a miter. That leaves a landing in
 // the centre even when a path can ascend in three directions from one cell.
 const extent=(s,z)=>s*(higher(lookUp(cells,low,index+s),low)?z-.003:.486);
 let front=.5-stepDepth;
 for(let j=0;j<n;j++){
  const h=dy*(j+1),back=.5-stepDepth*(1-(j+1)/n),w=.012;
  const left=extent(-1,front),right=extent(1,front);
  const a=P(left,h,front),b=P(right,h,front),c=P(extent(1,back),h,back),d=P(extent(-1,back),h,back);
  m.quad(a,d,c,b,r.pick(['9d8b7b','766f6a','8e7c74','898178','908577']));
  m.quad(a,b,P(right,h-w*1.7,front-w),P(left,h-w*1.7,front-w),j===2?gold:ivory,j===2?METAL:STONE);
  m.quad(P(left,h-w*1.7,front-w),P(right,h-w*1.7,front-w),P(right,0,front-w),P(left,0,front-w),tint(r.pick(granite),.91));
  for(const s of [-1,1]){
   const f=extent(s,front),g=extent(s,back);
   m.quad(P(f,0,front-w),P(f,h,front),P(g,h,back),P(g,0,back),r.pick(ashlar));
   m.quad(P(f,h+.002,front),P(g,h+.002,back),P(g-.047*s,h+.002,back),P(f-.047*s,h+.002,front),gold,METAL);
  }
  m.quad(P(-.026,h+.003,front+.066),P(0,h+.003,front+.103),P(.026,h+.003,front+.066),P(0,h+.003,front+.028),j===2?gilt:worn,METAL);
  front=back;
 }
}
function timber(m,r,p){
 for(let j=0;j<7;j++){
  const center=shift(p,0,-.048+r(-.004,0),(j-3)/7),width=r(.91,1);
  m.box(center,[width,.094,.134],r.pick(['9a6636','915739','a26637','724324','734633']),WOOD,r(-.013,.013));
  for(const s of [-1,1])m.box(shift(center,s*.353,.048),[.034,.009,.034],r.pick(cornice),METAL);
 }
 for(const s of [-1,1]){
  m.box(shift(p,.354*s,-.153),[.131,.14,1.01],'603728',WOOD);
  for(const j of [-1,1]){
   const post=shift(p,s*.442,0,j*.411);
   m.rod(shift(post,0,-.72),shift(post,0,.142),.066,.054,'593228',WOOD,8);
   m.lathe(shift(post,0,.05),[[0,.064],[.045,.066],[.069,.059]],gold,METAL,8);
  }
 }
}
function reeds(m,r,p){
 for(const s of [-1,1])for(let i=0;i<18;i++){
  const base=shift(p,s*r(.17,.398),0,r(-.29,.29));
  const top=shift(base,s*r(.023,.126),r(.124,.353),r(-.047,.082));
  m.tri(shift(base,.013),shift(base,-.013),top,r.pick(['8f531f','974721','c69a42','be6d28','9e772c']),LEAF);
  if(i%4===0)m.rod(top,shift(top,.01,.063,.01),.017,.009,'f6992c',CLOTH,4);
 }
}

// A single, continuous celestial chart was laid into the nave before it sank.
// Clip each piece to real slab edges so it stays split across every stairway.
function inlay(m,r,slabs){
 function clip(path,axis,at,s){
  if(!path.length)return path;
  const out=[];
  let last=path.at(-1),d=(last[axis]-at)*s;
  for(const p of path){
   const f=(p[axis]-at)*s;
   if(d*f<0){
    const t=d/(d-f);
    out.push([last[0]+t*(p[0]-last[0]),last[1]+t*(p[1]-last[1])]);
   }
   if(f>=0)out.push(p);
   last=p;d=f;
  }
  return out;
 }
 function lay(path,y,c,mat=METAL){
  const u=path.map(q=>q[0]),v=path.map(q=>q[1]);
  const l=min(...u),b=min(...v),h=max(...u),e=max(...v);
  for(const box of slabs){
   if(box.left>h||box.right<l||box.back>e||box.front<b)continue;
   let q=clip(path,0,box.left,1);
   q=clip(q,0,box.right,-1);q=clip(q,1,box.back,1);q=clip(q,1,box.front,-1);
   if(q.length<3)continue;
   const a=q.map(([x,z])=>[x,box.y+y,z]);
   for(let j=1;j<a.length-1;j++){
    const u=sub(a[j],a[0]),v=sub(a[j+1],a[0]);
    if(Math.abs(u[0]*v[2]-u[2]*v[0])>1e-8)m.tri(a[0],a[j],a[j+1],c,mat);
   }
  }
 }
 const P=(d,t)=>[d*sin(t),1+d*cos(t)];
 const strip=(a,b,d,f,h,c,mat)=>lay([P(d,a),P(f,a),P(f,b),P(d,b)],h,c,mat);
 for(let i=0;i<144;i++){
  const a=TAU*i/144,b=TAU*(i+1)/144,t=(a+b)*.5;
  for(const [x,z,color,mat] of [[1.117,1.134,worn,METAL],[1.174,1.205,brass,METAL],[1.813,1.84,gold,METAL],[2.697,2.719,worn,METAL],[2.748,2.992,ink,STONE],[2.992,3.019,worn,METAL],[3.046,3.063,gold,METAL],[3.86,3.892,worn,METAL],[3.92,3.932,gold,METAL]]){
   if(r()<.059)continue;
   strip(a,b,x,z,.003,color,mat);
  }
  if(i%2===0)lay([P(2.777,t),P(2.86,t-.032),P(2.96,t),P(2.86,t+.032)],.006,r.pick(cornice));
  else strip(a+.012,b-.012,2.845,2.888,.006,r.pick(['963333','b94a28','337096','556990']),GLAZE);
  if(i%3===0)lay([P(1.829,t),P(1.94,t-.021),P(i%12===0?2.54:2.144,t),P(1.94,t+.021)],.005,r.pick(cornice));
  if(i%9===0){
   for(const s of [-1,1]){
    lay([P(2.778,t),P(2.577,t+s*.048),P(2.17,t+s*.035),P(2.54,t+s*.029)],.004,brass);
    lay([P(2.779,t),P(2.713,t+s*.073),P(2.49,t+s*.151),P(2.57,t+s*.074)],.004,r.pick(['46687a','7e714c','373653']),STONE);
   }
  }
 }
}

function font(m,p){
 const q=shift(p,0,.02);
 m.ring(q,.007,.421,ink,GLAZE,32);
 for(const [n,c] of [[.206,gold],[.315,'8eead8'],[.411,gold]])m.ring(shift(q,0,.003),n-.016,n,c,n===.315?GLOW:METAL,32);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  m.quad(arc(q,a,.045,.009),arc(q,a-.223,.176,.009),arc(q,a,i%2?.236:.368,.009),arc(q,a+.223,.176,.009),i%2?'51c8a9':'fff4b1',GLOW);
 }
 m.oval(shift(q,0,.014),[.081,.029,.081],'89fff8',GLOW,10,3);
}

function nave(m,r,field){
 const cells=new Map(field.map(t=>[square(t.x,t.z),t])),slabs=[];
 for(const a of field){
  if(a.kind==='~')continue;
  const p=[a.x,a.y,a.z];
  if(a.kind==='='){timber(m,r,p);continue}
  m.box(shift(p,0,-a.y/2-.181),[.987,a.y+.165,.987],r.pick(ashlar));
  const c=a.kind==='^'?tint(r.pick(marble),.79):r.pick(granite);
  const head=m.tags.length;
  block(m,r,p,.997,.997,.142,c,0,.049);
  dressFace(m,head,p);
  const limits=[];
  for(let j=0;j<4;j++){
   const b=lookUp(cells,a,j);
   const higherCell=higher(b,a);
   const exposed=!b||b.kind==='~'||(a.level>b.level&&!a.links.includes(b.id));
   limits.push(higherCell?.5-stepDepth-.015:exposed?.351:.47);
   if(higherCell)flight(m,r,cells,a,j);
   if(!exposed)continue;
   const yaw=j*PI*.5,P=local(p,yaw);
   const side=a.y-(b?.y||0);
   m.quad(P(-.464,.008,.368),P(.464,.008,.368),P(.464,.008,.49),P(-.464,.008,.49),enamel,GLAZE);
   for(const z of [.365,.489])
    m.quad(P(-.468,.012,z-.009),P(.468,.012,z-.009),P(.468,.012,z+.009),P(-.468,.012,z+.009),gold,METAL);
   for(let i=0;i<7;i++){
    const x=(i-3)*.131;
    m.quad(P(x+.057,.013,.43),P(x,.013,.481),P(x-.057,.013,.43),P(x,.013,.376),r.pick(cornice),METAL);
   }
   m.box(P(0,-.081,.497),[.964,.074,.033],r.pick(marble),STONE,yaw);
   m.box(P(0,-.119,.508),[.963,.021,.023],gold,METAL,yaw);
   if(side>.71&&(a.col+a.row+j)%3!==2){
    m.box(P(0,-side*.5-.097,.502),[.623,side-.218,.034],'173044',GLAZE,yaw);
    const curve=Array.from({length:10},(_,i)=>P(.307*cos(i*PI/9),-.48+.29*sin(i*PI/9),.525));
    m.tube([P(.307,-side,.525),...curve,P(-.307,-side,.525)],.029,worn,METAL,4);
    straight(m,P(0,-side+.06,.519),P(0,-.307,.519),.016,gold);
    for(const s of [-1,1])for(let n=0;n<3;n++){
     const y=-.436-n*.164;
     if(-y+.209>side)break;
     m.quad(P(0,y-.186,.53),P(s*.16,y-.113,.53),P(s*.187,y,.53),P(s*.033,y-.087,.53),gold,METAL);
    }
    for(const s of [-1,1])m.box(P(s*.425,-side/2-.07,.496),[.136,side-.173,.122],r.pick(granite),STONE,yaw);
   }else{
    const rows=Math.ceil((side-.12)/.262);
    for(let n=0;n<rows;n++)for(const s of [-1,1]){
     const d=side/rows;
     block(m,r,P(s*.246,-.131-d*n,.492),.475,.1+r(.032,.16),d+.023,r.pick(ashlar),yaw,.042);
    }
   }
   if(r()<.28&&side>.364)ivy(m,r,P(r(-.38,.38),.012,.588),yaw,side*.82,3);
  }
  slabs.push({y:a.y,left:a.x-limits[3],right:a.x+limits[1],back:a.z-limits[2],front:a.z+limits[0]});
  if(a.kind==='r')reeds(m,r,p);
  if(a.kind==='+')font(m,p);
  if(a.kind==='^')for(const s of [-1,1])for(const t of [-1,1]){
   m.quad(shift(p,s*.31,.018,t*.44),shift(p,s*.204,.018,t*.309),shift(p,s*.314,.018,t*.21),shift(p,s*.444,.018,t*.305),brass,METAL);
  }
  for(let i=0;i<3;i++){
   let x=r(-.39,.39),z=r(-.39,.39),sign=z<0?1:-1;
   for(let n=0;n<4;n++){
    const u=x,v=z;x=clamp(x+r(-.068,.073),-.45,.45);z+=sign*r(.018,.064);
    m.tri(shift(p,u,.009,v),shift(p,u+.009,.009,v),shift(p,x,.009,z),n===3&&i===1?worn:'1d2c37',STONE);
   }
  }
  if(a.kind!=='+'&&r()<.72)for(let k=0;k<5;k++){
   const root=arc(p,r(0,TAU),r(.254,.453),.022);
   m.tri(root,shift(root,-.021,.001,.024),shift(root,.045,.002,.056),r.pick(petals),LEAF);
  }
 }
 inlay(m,r,slabs);
}

// A small two-centred arch. The face is a chain of individually cut stones.
function lancet(m,r,p,radius,h,crown=true){
 const w=radius,q=1.42*w,s=q-w,head=Math.acos(s/q);
 const rise=Math.sqrt(q*q-s*s);
 for(const side of [-1,1]){
  const pivot=shift(p,-s*side,h);
  const a=side===1?0:PI-head,b=side===1?head:PI;
  archivolt(m,r,pivot,q,q+.106,a,b,.239,5,marble);
  archivolt(m,r,shift(pivot,0,0,.026),q-.034,q,a,b,.271,6,cornice,METAL);
 }
 if(crown){
  m.box(shift(p,0,h+rise+.09,-.122),[.143,.221,.28],ivory);
  m.quad(shift(p,0,h+rise-.031,.025),shift(p,-.066,h+rise+.067,.025),
   shift(p,0,h+rise+.19,.025),shift(p,.066,h+rise+.067,.025),gold,METAL);
 }
}
function standard(m,r,p,w,l){
 const finial=shift(p,0,.163);
 straight(m,shift(p,-w*.686),shift(p,w*.686),.022,gold);
 for(const s of [-1,1])m.oval(shift(p,s*w*.68),[.057,.042,.044],gilt,METAL,5,3);
 m.rod(p,finial,.063,.003,gilt,METAL,7);
 const start=m.pos.length;
 const fray=Array.from({length:11},()=>r(-.052,.096));
 const P=(u,v,z=0)=>shift(p,w*(u-.5)+v*v*l*.11,-v*l+(v===1?fray[Math.round(u*10)]+.24*l*Math.abs(u-.5):0),
  (.043+.063*v)*sin(u*9-v*2.7)+v*v*l*.185+z);
 for(let i=0;i<10;i++)for(let j=0;j<14;j++){
  const u=i*.1,v=j/14,t=(j+1)/14;
  const c=i===0||i===9?'aa5a1d':i===1||i===8?'7e1219':j===1||j===11?'93231f':'bd2619';
  m.quad(P(u,v),P(u+.1,v),P(u+.1,t),P(u,t),c,CLOTH);
 }
 for(const s of [-1,1]){
  const a=s*.4+.5;
  m.tube(Array.from({length:10},(_,i)=>P(a,i*.091,.019)),.008,gilt,METAL,4);
 }
 // The royal bell and the two airborne wings of the old order.
 for(const s of [-1,1]){
  const F=(x,y)=>P(.5+s*x,y,.036);
  m.quad(F(0,.29),F(.112,.34),F(.158,.492),F(0,.47),gilt,METAL);
  m.tri(F(0,.47),F(.158,.493),F(0,.53),gold,METAL);
  m.quad(F(.079,.391),F(.294,.284),F(.252,.392),F(.093,.451),gilt,METAL);
  m.tri(F(.126,.551),F(.031,.581),F(.022,.723),gold,METAL);
 }
 m.oval(P(.5,.251,.023),[.039,.061,.031],gilt,METAL,6,3);
 m.oval(P(.5,.55,.033),[.027,.049,.024],gilt,METAL,6,3);
 return {start,end:m.pos.length,length:l};
}

// Each wing and aisle is stamped once into its own empty batch. Fold just the
// standard's vertex range so the embroidery moves with it, including in the
// shadow and reflection passes. Its crossbar stays pinned to the masonry.
function wind(mesh,cloth){
 if(!cloth)return;
 const {start,end,length}=cloth,attribute=mesh.geometry.attributes.position;
 const rest=attribute.array.slice(start,end),wave=new Float32Array(rest.length);
 let top=-Infinity,previous=-1;
 for(let i=1;i<rest.length;i+=3)top=max(top,rest[i]);
 for(let i=0;i<rest.length;i+=3){
  const drop=(top-rest[i+1])/length,phase=rest[i]*.7+rest[i+2]*.36+drop*4.85;
  wave[i]=drop*drop;
  wave[i+1]=sin(phase);wave[i+2]=cos(phase);
 }
 return seconds=>{
  const frame=Math.floor(24*seconds);
  if(frame===previous||!mesh.visible)return;
  previous=frame;
  const t=frame/24,s=sin(t*3.1),c=cos(t*3.1),gust=cos(t*1.41)*.034;
  for(let i=0;i<rest.length;i+=3){
   const weight=wave[i],a=wave[i+1]*c-wave[i+2]*s,b=wave[i+2]*c+wave[i+1]*s;
   attribute.array[start+i]=rest[i]+weight*(.073*a+gust);
   attribute.array[start+i+1]=rest[i+1]+weight*.039*b;
   attribute.array[start+i+2]=rest[i+2]+weight*(.081*b+gust);
  }
  attribute.clearUpdateRanges();attribute.addUpdateRange(start,end-start);attribute.needsUpdate=true;
 };
}
function wing(m,r,s){
 const p=(x,y,z=0)=>[x*s,y,z];
 for(let i=-1;i<4;i++){
  const x=i*.819;
  block(m,r,p(x,.94,.037),.816,1.03,1.27,r.pick(granite),0,.081);
  block(m,r,p(x,1.03,.024),.828,.91,.168,r.pick(marble));
  if(i<2)block(m,r,p(x,.621,.628),.843,.425,.935,r.pick(ashlar),0,.081);
 }
 for(const x of [-1.416,3.015]){
  m.box(p(x,.411,-.047),[.462,1.08,.842],granite[1]);
  m.box(p(x,.996,-.047),[.481,.061,.871],marble[0]);
 }
 // The two flanking roses have lost different panels in the collapse.
 const center=p(0,3.012,.063);
 rose(m,r,center,1.203,s===1?.864:3.294,s===1?.362:.182);
 for(let j=-1;j<2;j++){
  const x=j*.826;
  lancet(m,r,p(x,1,.047),.338,.615,false);
  const c=shift(p(x,1.278),0,0,-.142);
  const body=.244;
  m.box(c,[.529,.581,.075],ink);
  for(const d of [-1,1])for(let i=0;i<3;i++){
   const F=(a,b)=>shift(c,a*body*d,b,-.002+.056);
   const v=i*.143-.258;
   m.quad(F(0,v),F(.698,v+.071),F(.91,v+.22),F(.16,v+.116),d===1?worn:gold,METAL);
  }
  m.box(shift(c,0,.02,.055),[.023,.533,.026],gold,METAL);
 }
 for(const d of [-1,1]){
  const left=d<0;
  shaft(m,r,p(d*.414,1.04,-.048),.759,.092);
  shaft(m,r,p(d*1.277,1.018,-.015),2.127,.163);
  m.box(p(d*1.277,2.033,-.309),[.34,2.09,.336],r.pick(granite));
  needle(m,r,p(d*1.277,3.13,-.049),.18,(s===1&&left||s===-1&&!left)?1.114:.557);
  const g=p(d*1.274,.98,.3);
  m.box(shift(g,0,.503),[.345,1.032,.157],tint(enamel,.78));
  for(const x of [-.173,.173])m.box(shift(g,x,.503,.072),[.035,1.08,.054],gold,METAL);
  m.box(shift(g,0,1.04),[.409,.069,.235],gold,METAL);
  for(let i=0;i<4;i++)m.quad(shift(g,0,.066+.229*i,.093),shift(g,-.072,.174+.229*i,.093),shift(g,0,.268+.229*i,.093),shift(g,.072,.174+.229*i,.093),i%2?gold:worn,METAL);
 }
 for(let j=0;j<2;j++){
  const x=1.277+(j+1)*.84;
  shaft(m,r,p(x,1.01,-.064),j?1.082:1.739,.132,j>0);
  if(!j)lancet(m,r,p(x-.42,1.04,.046),.362,1.61);
  if(j===0)needle(m,r,p(x,2.74,-.064),.152,.731);
  else{
   const a=s===1?PI-.602:0,b=s===1?PI:.602;
   archivolt(m,r,p(x-.449,2.44,-.058),.384,.507,a,b,.175,3,marble);
  }
 }
 for(const x of [-.617,1.024,2.164])ivy(m,r,p(x,1.073,.543),0,r(.83,1.51),4);
 return standard(m,r,p(1.71,2.533,.332),.568,1.61);
}
function rubble(m,r,p,spread,count,scale=1){
 for(let j=0;j<count;j++){
  const t=r(0,TAU),v=r(0,1),h=r(.056,.364)*scale;
  const q=shift(p,spread[0]*cos(t)*v,h*(1-v*.57),spread[1]*sin(t)*v);
  block(m,r,q,r(.21,.6)*scale,r(.136,.361)*scale,h*1.456,r.pick(j%2?marble:granite),t,.071*scale);
 }
}
function precinct(m,r,s){
 // Low, partly submerged outer seats trace the nave's original circular plan.
 const hub=[0,0,.47],a=.367,b=2.715;
 for(let j=0;j<3;j++){
  const ri=5.057+j*.461,ro=ri+.45;
  for(let i=0;i<18;i++){
   const start=a+(b-a)*i/18,end=start+(b-a)*.0543;
   if(j===2&&i>=5&&i<=8||i>13&&r()<.36||i<4&&j<1||i>8&&i<13)continue;
   const h=r(.044,.144)+j*.176-(i<4?.19:0),c=r.pick(ashlar);
   const P=(v,t,y)=>arc(hub,t*s,v,y);
   const slab=y=>[P(ri,start,y),P(ro,start,y),P(ro,end,y),P(ri,end,y)];
   m.quad(...slab(h),tint(c,1.18));m.join(slab(h),slab(-.27),c);
   if(r()<.7)m.quad(P(ri+.014,start,h+.006),P(ri+.039,start,h+.006),P(ri+.039,end,h+.006),P(ri+.014,end,h+.006),worn,METAL);
  }
 }
 const foot=(x,y,z)=>[x*s,y,z];
 for(const [x,z,height,w] of [[5.087,.428,.787,.177],[5.803,.115,1.089,.215],[4.904,2.123,.628,.209],[3.474,3.453,.899,.177],[2.013,4.455,.443,.163],[.724,5.55,.305,.127]]){
  const y=r(.073,.451),h=height*r(.68,1.14);
  const q=foot(x,y,z);
  block(m,r,q,w*5.2,w*4.74,y+.2,r.pick(granite),.16*s,.087);
  shaft(m,r,q,h,w,true);
  rubble(m,r,q,[.63,.32],6,.59);
  if(w>.17)ivy(m,r,shift(q,.084,0,w*2.47),.02,.52,3);
 }
 const lintel=foot(4.024,.23,2.762);
 for(let i=0;i<3;i++)block(m,r,shift(lintel,-s*.43*i,-.056*i,.33*i),.583,.41,.42,r.pick(marble),s*.61,.077);
 for(const q of [[5.02,.496,-1.47],[4.82,.285,1.15],[1.49,.114,4.86]]){
  const p=foot(...q);
  block(m,r,p,.899,.71,p[1]+.131,r.pick(granite),.28);
  rubble(m,r,p,[.41,.2],7,.66);
 }
 for(let j=0;j<11;j++){
  const a=r(.21,2.168)*s;
  const root=arc(hub,a,r(4.95,6.18),.018);
  for(let i=0;i<18;i++){
   const u=shift(root,r(-.55,.55),r(-.004,.012),r(-.28,.28));
   m.tri(u,shift(u,r(.021,.054),.001,-.017),shift(u,r(.047,.105),.002,.027),r.pick(petals),LEAF);
  }
 }
}

function arcade(m,r,s){
 const p=(x,y,z)=>[x*s,y,z];
 block(m,r,p(5.853,.673,-1.74),1.265,1.808,.93,r.pick(ashlar),s*.13,.097);
 block(m,r,p(5.965,.551,-.634),1.05,.924,.853,r.pick(granite));
 const q=new Forge();
 for(let i=0;i<4;i++){
  const x=i*1.02-1.42,broken=i===3||i===2&&s<0;
  // The end posts stand beyond the surviving stone lintel.
  if(i===0||i===3){
   q.box([x,-.405,0],[.68,.814,.649],r.pick(granite));
   q.box([x,-.063,0],[.726,.119,.695],r.pick(marble));
  }
  shaft(q,r,[x,0,0],broken?r(.88,1.749):2.43,.152,broken);
  if(!broken){
   needle(q,r,[x,2.43,0],.17,i===0?1.28:.63);
   if(i>0)lancet(q,r,[x-.51,0,.068],.448,2.24);
  }else if(i===2&&s<0||i===3&&s>0)archivolt(q,r,[x-.51,2.264,.093],.432,.568,PI*.751,PI,.178,4,marble);
 }
 const cloth=s>0&&standard(q,r,[.61,2.207,.184],.565,1.779);
 ivy(q,r,[-.294,2.414,.164],0,1.23);
 m.stamp(q,p(5.968,.601,-1.427),-PI*.478*s);
 return cloth;
}

function brazier(m,p,scale=1){
 const P=(d,t,h)=>arc(p,t,d*scale,h*scale);
 const shell=[[0,.291],[.079,.315],[.115,.247],[.186,.245],[.325,.161],[.417,.181],[.44,.251],[.489,.254],[.544,.194],[.652,.324],[.716,.347],[.737,.292]].map(([h,d])=>[h*scale,d*scale]);
 m.lathe(p,shell,j=>[brass,ivory,'803b25',verdigris,worn,gold,'b12c13',gilt,brass,gold,worn][j],METAL,10);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  m.quad(P(.286,a,.59),P(.365,a-.261,.712),P(.388,a,i%2?.873:.813),P(.365,a+.261,.712),i%2?worn:gold,METAL);
  m.tri(P(.23,a,.741),P(.23,a+.524,.741),P(0,0,.747),i%2?'f58a32':'c94612',GLOW);
 }
}
// One transparent batch for the six hearths. Geometry bends with the draught,
// embers leave each flame at its own rate and petals drift in the same wind.
// Drawing it once after the mirror and depth passes keeps the eaves sharp.
function lamplight(art,fires,r){
 const positions=[],offsets=[],types=[],colors=[];
 function primitive(p,vertices,color,type,scale,phase,weight=1){
  for(const v of vertices){
   positions.push(...p);offsets.push(...v);
   colors.push(...rgb(color));types.push(type,scale,phase,weight);
  }
 }
 const square=[[-1,-1,0],[1,-1,0],[1,1,0],[-1,-1,0],[1,1,0],[-1,1,0]];
 for(const {p,scale} of fires){
  const phase=r(0,TAU);
  for(let i=0;i<6;i++){
   const k=i===0?0:1,theta=TAU*i/5;
   const foot=arc(zero,theta,k*.145,0),radius=k?.092:.153,h=k?r(.17,.335):.468;
   const waist=arc(foot,theta+.2,k*.046,h*.32),tip=arc(foot,theta+.51,k*.069,h);
   const phi=phase+.91*i;
   for(let j=0;j<5;j++){
    const a=TAU*j/5,b=TAU*(j+1)/5;
    const A=arc(foot,a,radius),B=arc(foot,b,radius);
    const C=arc(waist,b,radius*.612),D=arc(waist,a,radius*.612);
    primitive(p,[A,B,C,A,C,D],k?'ff9639':'ffed7d',0,scale,phi);
    primitive(p,[D,C,tip],k?(j%2?'f94c1b':'ff741f'):(j%2?'ff9d29':'ffd050'),0,scale,phi);
   }
  }
  for(let j=0;j<14;j++)primitive(p,square,r.pick(['fff4b1','ff9436','ffba37']),1,scale,r(0,TAU),r(.3,.93));
  primitive(shift(p,0,.191*scale),square,'ff7b12',2,scale*.89,phase,.49);
  primitive(shift(p,0,.087*scale),square,'ffda72',2,scale*.4,phase,.315);
  // One of the water reflections is already supplied by lacquer's beacon.
  if(p[0]!==4.68)primitive([p[0],.014,p[2]],square,'ff9b37',4,scale,phase,.71);
 }
 for(let j=0;j<110;j++){
  const p=arc([0,0,.47],r(0,TAU),r(j%4?4.07:2.1,art.diorama?5.53:7.56));
  const color=r.pick(petals),k=r(.047,.105),phase=r(0,TAU);
  primitive(p,[[-.55,0,0],[.143,.136,.328],[.51,.03,0]],color,3,k,phase);
  primitive(p,[[-.55,0,0],[.042,.193,-.264],[.51,.03,0]],tint(color,.69),3,k,phase);
 }
 const geometry=new T.BufferGeometry();
 for(const [key,data,size] of [['position',positions,3],['offset',offsets,3],['kind',types,4],['pigment',colors,3]])
  geometry.setAttribute(key,new T.Float32BufferAttribute(data,size));
 const time={value:0};
 const mat=new T.ShaderMaterial({
  uniforms:{seconds:time,sea:art.u?.sea||{value:0}},transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`
   attribute vec3 offset,pigment;
   attribute vec4 kind;
   uniform float seconds,sea;
   varying vec4 color;
   varying vec3 coord;
   void main(){
    float slot=kind.x,k=kind.y,phase=kind.z,amp=kind.w;
    float t=seconds,beat=sin(phase+t*8.6)+.52*cos(phase*5.+t*13.4);
    vec3 p=position;
    vec2 screen=vec2(0.);
    color=vec4(pigment,1.);
    coord=vec3(offset.xy,slot);
    if(slot<.5){
     vec3 q=offset;
     q.x+=q.y*(.14+.145*sin(t*7.+phase+q.y*5.));
     q.z+=q.y*.12*cos(phase*1.72+t*5.2);
     q.y*=1.+.164*beat;
     p+=k*q;
     color=vec4(pigment*.852,.85);
    }else if(slot<1.5){
     float rise=fract(t*amp+phase);
     float a=phase*6.66+t*1.5;
     p+=k*vec3(sin(a)*.193+.39*rise*rise,.18+.85*rise,cos(a)*.182);
     screen=offset.xy*vec2(.01,.021)*k*amp*(1.-rise*rise);
     screen.x+=screen.y*.51;
     color=vec4(pigment*(1.-rise*rise),0.);
    }else if(slot<2.5){
     screen=offset.xy*k*(1.+beat*.065);
     color=vec4(pigment*amp,0.);
    }else if(slot<3.5){
     float fall=fract(phase+t*(.094+k*.421)),a=phase*11.+fall*9.;
     p+=vec3(.39*cos(a)+2.1*fall-1.,4.93*(1.-fall),.31*sin(a*1.42));
     vec3 q=offset*k;
     float f=phase+t*3.1;
     q.yz=mat2(cos(f),sin(f),-sin(f),cos(f))*q.yz;
     q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy;
     p+=q;
     color*=smoothstep(.0,.11,fall)*(1.-smoothstep(.935,1.,fall));
    }else{
     vec2 axis=normalize(vec2(viewMatrix[0][2],viewMatrix[2][2]));
     p.y+=sea;
     p.xz+=k*(vec2(-axis.y,axis.x)*offset.x*.754+axis*(offset.y+1.)*1.953);
     color=vec4(pigment*amp,0.);
    }
    vec4 projected=viewMatrix*vec4(p,1.);
    projected.xy+=screen;
    gl_Position=projectionMatrix*projected;
   }`,
  fragmentShader:`
   uniform float seconds;
   varying vec4 color;
   varying vec3 coord;
   void main(){
    vec4 c=color;
    if(coord.z>1.5&&coord.z<2.5){
     float r=max(0.,1.-length(coord.xy));
     c*=r*r*r;
    }else if(coord.z>3.5){
     vec2 uv=coord.xy;
     float n=sin(uv.y*63.+seconds*3.2+uv.x*.82)+.38*sin(uv.y*141.-seconds*4.48);
     float light=exp(-abs(uv.x+n*.178)*4.)*smoothstep(.52,1.3,n);
     c*=light*max(.0,1.-uv.y*uv.y);
    }
    gl_FragColor=c;
   }`
 });
 const flame=new T.Mesh(geometry,mat);
 flame.name='Votive fires and windblown petals';
 flame.frustumCulled=false;flame.renderOrder=2;
 art.hidden.add(flame);
 return t=>{time.value=t};
}

export function buildBasilica(art,field){
 const r=rng(639731),walls=[],core=new Forge(),fires=[];
 nave(core,r,field);
 for(const s of [-1,1]){
  precinct(core,r,s);
  const apse=new Forge(),blockset=new Forge();
  const flag=wing(apse,r,s);
  const p=[s*4.416,0,-3.94];
  blockset.stamp(apse,p,-s*.516);
  const rear=blockset.bake(art.solids,art.paint);
  rear.name='East rose '+s;
  walls.push({mesh:rear,p:[s*4.416,2.78,-3.94],flutter:wind(rear,flag)});
  const side=new Forge();
  const hanging=arcade(side,r,s);
  const aisle=side.bake(art.solids,art.paint);
  aisle.name='Drowned colonnade '+s;
  walls.push({mesh:aisle,p:[s*5.98,1.83,-1.46],flutter:wind(aisle,hanging)});
  for(const [x,h,z,k] of [[4.83,1.12,-2.14,1.19],[4.68,.74,1.414,1],[2.61,.365,3.918,.713]]){
   const q=[s*x,h,z];
   block(core,r,q,k*.83,k*.884,h+.267,r.pick(granite),s*.14,.072);
   block(core,r,shift(q,0,.078),k*.87,k*.884,.116,r.pick(marble),s*.14,.061);
   brazier(core,shift(q,0,.08),k);
   fires.push({p:shift(q,0,.08+.724*k),scale:k});
  }
 }
 const floor=core.bake(art.solids,art.paint);floor.name='The Drowned Bell · nave';
 const animate=lamplight(art,fires,r);
 function tick(seconds,view,reduce=false){
  animate(reduce?0:seconds);
  const {yaw,pitch,span,look}=view;
  const forward=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
  for(const {mesh,p,flutter} of walls){
   mesh.visible=dot(sub(p,look),forward)<min(1.65,.23*span);
   flutter?.(reduce?0:seconds);
  }
 }
 return {floor,tick};
}
