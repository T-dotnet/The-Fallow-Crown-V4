// Granary hall, during the second watch. The two rescue craft form part of
// the board. The six square centres on each deck stay fixed as crews load.
import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,AdditiveBlending,
 DoubleSide} from '../shrine/vendor/three.module.min.js';
import {PI,TAU,cos,sin,shift,arc,lerp,zero,smooth,tint,STONE,METAL,GLAZE,
 WOOD,CLOTH,GLOW,brass,gold,gilt,ink,ivory} from '../shrine/forge.mjs';
import {strut,stamp,ray,star,lantern,cord,oak,inlay} from '../shrine/road-craft.mjs';
import {both,wheel,jewel,ear,sheaf} from '../shrine/foreshore-granary-relief.mjs';
import {sheave} from './land-tools.mjs';
import {arcade,medallion,cascade} from './finale-craft.mjs';

const dark='162438',copper='a8613c',aqua='1c777c',blue='172e5c',iron='334259',garnet='9e231e';
const marrow=['6f737a','a48a75','847a73','927257','b1a78b'];

// Each leaded petal has its own colour, two independent panes, a tiny
// pearl and a lancet of clear glass. The sheaf is cut into the boss.
function rose(m,p){
 const n=16,w=1.542;
 wheel(m,p,w,.121,dark,GLAZE,48);
 for(let i=0;i<n;i++){
  const a=i*TAU/n,rad=(d,u=0,z=.012)=>ray(p,w*d,a+u*PI/n,z);
  const shade=['235ac3','9a3023','128580','642b68'][i%4];
  const inside=rad(.203),tip=rad(.815),a1=rad(.607,-.831),a2=rad(.607,.831);
  m.tri(inside,a1,tip,shade,GLOW);m.tri(inside,tip,a2,tint(shade,1.73),GLOW);
  m.tri(rad(.336,0,.016),rad(.606,.327,.016),rad(.678,0,.018),i%2?'ffd25b':'5acfdb',GLOW);
  m.tri(rad(.336,0,.016),rad(.606,-.327,.016),rad(.678,0,.018),i%2?'ff8b31':'e2fbfb',GLOW);
  m.tube([inside,a1,tip,a2,inside].map(q=>shift(q,0,0,.031)),.024,gold,METAL,4);
  const bolt=rad(.866,0,.042);
  m.ring(bolt,.113,.135,gilt,METAL,9,'xy');
  jewel(m,bolt,.086,.111,i%2?'e97229':'99eceb');
  strut(m,rad(.244,1,.021),rad(.928,1,.021),.016,brass);
 }
 for(const [lo,hi,t,c] of [[.983,1.074,-.018,iron],[.953,.986,.023,gilt],[.932,.951,.018,copper],
   [.762,.778,.071,gilt],[.247,.26,.046,gilt]]){
  m.ring(shift(p,0,0,t),lo*w,hi*w,c,METAL,48,'xy');
 }
 medallion(m,shift(p,0,0,.091),.388,garnet);
}

function hall(m,r,s,miniature){
 m.box([0,2.09,-.414],[3.58,4.737,.824],dark);
 const outline=k=>Array.from({length:29},(_,i)=>[-1.805*k*cos(PI*i/28),4.47+1.98*k*sin(PI*i/28),-.028]);
 m.fan(outline(.992),blue);
 m.join(outline(1.066),outline(1),i=>r.pick(marrow),STONE,false);
 arcade(m,r,[0,4.43,.244],3.901,2.326,.539,0,marrow,gilt,blue,23,false);
 for(const [k,t,c] of [[1.013,.054,dark],[1.047,.041,gold],[1.071,.021,gilt]]){
  const track=Array.from({length:29},(_,i)=>[-1.955*k*cos(PI*i/28),4.43+2.326*k*sin(PI*i/28),.247]);
  m.tube(track,t,c,METAL,5);
 }
 rose(m,[0,4.52,.336]);
 for(const d of both){
  const x=d*1.663;
  m.box([x,2.143,-.046],[.399,4.649,.858],r.pick(marrow));
  for(let i=-1;i<=1;i++){
   m.lathe([x+.114*i,0,.433],[[0,.113],[2.18,.113],[2.305,.15],[2.381,.101],[4.106,.101],[4.298,.183],[4.42,.184]],
    (j)=>[dark,copper,gilt,iron,brass,gilt][j],METAL,7,0,.11,null,false);
  }
  m.box([x,4.46,.194],[.636,.189,.837],r.pick(marrow));
  for(let j=0;j<4;j++)m.box([x,4.621+.344*j,.156],[.474-.054*j,.34,.42],r.pick(marrow));
  m.rod([x,5.88,.156],[x,6.69,.156],.193,.007,gold,METAL,8);
  m.rod([x,6.114,.156],[x,6.201,.156],.139,.126,gilt,METAL,8);
 }
 m.box([0,2.617,.126],[3.247,.251,.476],r.pick(marrow));
 m.box([0,2.771,.121],[3.376,.072,.517],gold,METAL);
 for(let j=-1;j<=1;j++){
  const x=j*.938;
  m.box([x,1.347,.039],[.768,1.901,.061],blue,GLAZE);
  arcade(m,r,[x,1.89,.123],.926,.58,.174,0,marrow,gilt,garnet,9);
  ear(m,[x,1.07,.119],[x,2.196,.126],.85,4);
 }
 const crown=[0,6.822,.374];
 star(m,crown,.423,gilt,8);
 jewel(m,shift(crown,0,0,.013),.097,.134,'f69735');
 // The rear of the neighbouring arch disappears into the flood.
 if(miniature)return;
 for(let j=1;j<=2;j++){
  const x=s*(1.091+j*1.634),h=5.018-j*.69;
  m.box([x,h*.5,-.756],[1.632,h+.36,.936],iron);
  for(let i=0;i<3;i++){
   const y=.616+i*1.165;
   m.box([x,y,-.236],[1.374,.94,.163],dark);
   m.box([x,y+.51,-.036],[1.681,.136,.46],r.pick(marrow));
   for(const d of both){
    m.box([x+d*.284,y,-.144],[.285,.652,.057],i===1?'b76124':'1f5876',i===1?GLOW:GLAZE);
    strut(m,[x+d*.623,y-.524,.024],[x+d*.623,y+.502,.024],.099,r.pick(marrow),STONE,6);
   }
  }
 }
}

// The diffuse shafts stretch onto the road, but only the solid wall
// should lift away on an orbit. Copy that wall's visibility after culling.
function shafts({art,updates},parent,s){
 const position=[],colour=[];
 for(let i=0;i<7;i++){
  const x=(i-3)*.287,top=[x,4.722+.581*cos(i*1.391),.473];
  const bottom=[x*(1.19+.17*i)-s*2.889,.104,6.736+.279*i];
  const w=i%3===0?.194:.089,d=w*1.81;
  const row=[shift(top,-w),shift(top,w),shift(bottom,d),shift(bottom,-d)];
  const tint=i%3===0?[1,.698,.329]:i%2?[.348,.893,.949]:[.656,.711,1];
  for(const j of [0,1,2,0,2,3]){
   position.push(...row[j]);colour.push(...tint,j<2?.151:.008);
  }
 }
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new Float32BufferAttribute(position,3));
 geometry.setAttribute('color',new Float32BufferAttribute(colour,4));
 const glow=new Mesh(geometry,new MeshBasicMaterial({side:DoubleSide,depthWrite:false,transparent:true,
  vertexColors:true,blending:AdditiveBlending,forceSinglePass:true}));
 glow.name='Light through ironwork';
 glow.position.copy(parent.position);
 art.hidden.add(glow);
 updates.push(t=>{glow.visible=parent.visible;glow.material.opacity=.771+.111*sin(t*1.094+s)});
}

function hoist(ctx,s){
 const {make,landmark,r,updates}=ctx;
 const wall=landmark('Rose of the granary · '+s,[5.527*s,0,-6.258],m=>hall(m,r,s,ctx.art.diorama));
 const elevator=landmark('Seed elevator · '+s,[s*7.916,0,-4.076],m=>{
  m.box([0,2.363,-.298],[.909,5.113,.591],dark);
  for(const d of both){
   const x=d*.421;
   m.box([x,2.465,.044],[.173,5.289,.303],iron,METAL);
   strut(m,[x,.37,.204],[x,5.166,.204],.038,gold,METAL,6);
   for(let i=0;i<5;i++){
    m.box([x,.442+i,.086],[.233,.119,.394],i%2?copper:gilt,METAL);
    strut(m,[x,.43+i,-.591],[-x,1.27+i,-.584],.046,brass,METAL);
   }
  }
  for(const y of [.21,4.808]){
   m.box([0,y,.066],[1.09,.631,.693],copper,METAL);
   m.box([0,y+.303,.097],[1.201,.071,.751],gilt,METAL);
   m.box([0,y-.285,.089],[1.228,.093,.76],brass,METAL);
  }
  // Gable and a hanging signal at the crown of the chain.
  for(const d of both){
   const a=[d*.812,5.13,.447],b=[0,5.91,.447];
   m.quad(a,b,shift(b,0,0,-1.251),shift(a,0,0,-1.251),blue,GLAZE);
   strut(m,a,b,.05,gilt);
   m.tri(a,b,[0,5.13,.447],garnet);
  }
  jewel(m,[0,5.468,.468],.207,.243,gold);
  cord(m,[0,5.81,.052],[s*(-.729),5.86,-2.026],.033,.299,gold);
  for(const d of both)m.box([d*.18,2.49,.099],[.04,4.13,.072],copper,METAL);
 });
 const drum=make('Return wheel · '+s,[0,4.78,.609],m=>sheave(m,zero,.427,copper),elevator);
 const train=make('Bucket chain · '+s,zero,m=>{
  for(let i=0;i<10;i++){
   const p=[0,.127+i*.457,.151];
   m.box(p,[.584,.211,.236],i%2?brass:copper,METAL);
   m.box(shift(p,0,.087),[.642,.06,.289],gold,METAL);
   for(const d of both)jewel(m,shift(p,.21*d,-.017,.123),.036,.047,gilt);
   for(let j=-2;j<=2;j++)m.tri(shift(p,j*.091-.083,.113),shift(p,j*.091,.176,.091),
    shift(p,j*.091+.081,.113),j%2?gilt:'db8c27',METAL);
  }
 },elevator);
 updates.push(t=>{
  drum.rotation.z=-t*.619;
  train.position.y=(t*.266)%.457;
 });
 shafts(ctx,wall,s);
}

function passenger(m,p,coat,hood,scale){
 stamp(m,p,0,scale,t=>{
  t.lathe(zero,[[0,.116,.122],[.116,.114,.112],[.292,.092,.084],[.341,.143,.113],[.394,.067,.061]],coat,CLOTH,8,0,.37);
  t.oval([0,.466,0],[.106,.133,.107],hood,CLOTH,8,4);
  t.oval([0,.451,.059],[.078,.102,.081],'d68a5e',STONE,7,4);
  for(const d of both){
   const elbow=[d*.138,.188,.063],hand=[d*.042,.24,.136];
   strut(t,[d*.086,.339,0],elbow,.056,coat,CLOTH);
   strut(t,elbow,hand,.043,coat,CLOTH);
   t.rod(hand,shift(hand,-d*.034,.02,.022),.041,.031,'cd9164',STONE,6);
   strut(t,[d*.046,.461,.124],[d*.021,.463,.137],.009,ink,GLAZE,4);
  }
  t.rod([0,.43,.12],[0,.463,.153],.017,.006,'e99969',STONE,5);
 });
}
function barge(ctx,s){
 const {r,board,base:m,make,updates}=ctx,id=s<0?'B6':'N6',p=[s*6.5,board.cell(id).y,0];
 const beam=(f,w,h,l)=>shift(p,w*f,h,l);
 const hull=(w,h,l,k)=>[[-w*.64,-l],[-w,-l*k],[-w,l*k],[-w*.64,l],
   [w*.64,l],[w,l*k],[w,-l*k],[w*.64,-l]].map(([x,z])=>shift(p,x,h,z));
 let prior=hull(.72,-1.133,1.48,.65);
 for(const [w,y,l,c,mat] of [[.884,-.58,1.621,oak[2],WOOD],[1.016,-.309,1.891,oak[0],WOOD],
    [1.054,-.242,1.914,gold,METAL],[1.042,-.134,1.96,blue,GLAZE],[1.071,-.061,1.984,gilt,METAL]]){
  const row=hull(w,y,l,.755);
  m.join(prior,row,c,mat);prior=row;
 }
 m.fan(prior,oak[3],WOOD);
 for(let i=0;i<18;i++){
  const z=(i-8.5)/6;
  m.box(shift(p,0,-.048,z),[2.03,.092,.161],r.pick(oak),WOOD);
  for(const d of both)m.box(shift(p,d*.894,.001,z),[.026,.011,.024],gilt,METAL);
 }
 for(const d of both){
  for(const z of [-1.438,1.438]){
   const q=beam(d,.948,0,z);
   strut(m,shift(q,0,-.196),shift(q,0,.271),.064,gold,METAL,7);
   m.rod(shift(q,0,.274),shift(q,0,.351),.091,.016,gilt,METAL,7);
  }
  cord(m,beam(1,.934,.196,1.443*d),beam(-1,.934,.196,1.443*d),.029,.148,ivory);
 }
 for(let j=-2;j<=2;j++){
  const q=shift(p,.221*j,.028,1.658);
  m.lathe(q,[[0,.099],[.164,.123],[.279,.086],[.321,.03],[.379,.058]],j%2?'b36938':'ddb57d',CLOTH,7);
  m.rod(shift(q,0,.309),shift(q,0,.333),.051,.051,blue,CLOTH,7);
 }
 // Families wait on the raised quay behind each barge. Board from there
 // to the bench, clear of every playable square and the loading mark.
 const quay=shift(p,0,.379,-2.561);
 m.box(shift(quay,0,-.727),[1.709,1.336,.856],iron);
 m.box(shift(quay,0,-.106),[2.066,.171,1.094],marrow[1]);
 m.box(shift(quay,0,-.066,.546),[2.064,.066,.064],gold,METAL);
 for(const d of both){
  const q=shift(quay,.827*d);
  strut(m,q,shift(q,0,.469),.051,copper,METAL,7);
  m.rod(shift(q,0,.434),shift(q,0,.517),.091,.023,gilt,METAL,7);
 }
 const mooring=make('Ferry lines · '+id,shift(quay,0,.319),t=>{
  for(const d of both){
   const at=[d*.827,0,0],end=[d*.948,-.487,1.123];
   cord(t,at,end,.026,.126,ivory);
   strut(t,shift(end,0,-.078),shift(end,0,.047),.041,gold);
  }
 });
 const crew=make('Ferry families · '+id,quay,t=>{
  passenger(t,[-.41,0,0],aqua,ivory,1.092);
  passenger(t,[-.09,0,.03],garnet,blue,.812);
  passenger(t,[.278,0,0],blue,'ab5d25',1.177);
  t.box([0,.012,0],[1.328,.131,.344],oak[1],WOOD);
 });
 const post=beam(s,1.014,.17,-.29);
 strut(m,shift(post,0,-.227),shift(post,0,1.386),.042,brass,METAL,7);
 lantern(m,shift(post,0,1.369),.626,true,aqua);
 const flag=make('Rescue pennant · '+id,post,t=>{
  const f=(j,u)=>[s*(.024+j*.158),-.301*u+.049*sin(j*1.57),.069*cos(j*1.38)];
  for(let j=0;j<4;j++)t.quad(f(j,0),f(j+1,0),f(j+1,1),f(j,1),ivory,CLOTH);
  star(t,[s*.304,-.13,.013],.113,aqua,8);
 });
 inlay(m,board.point(id),blue,'a9f8f1','!');
 updates.push((time,state,v,still,clip)=>{
  const e=clip?.event;
  const load=e?.to===id&&['ring','beacon','rescue'].includes(e.kind)?smooth(.056,.862,clip.progress):+(state.bells??[]).includes(id);
  crew.position.y=quay[1]-.379*load+.115*sin(PI*load);
  crew.position.z=quay[2]+.855*load;
  // A severed mooring hangs from the bollard instead of disappearing.
  mooring.rotation.x=1.097*smooth(.521,.962,load);
  flag.visible=load>.024;
  flag.position.y=post[1]+1.307*load;
  flag.rotation.y=.129*sin(time*4+s);
 });
}

export function landscape(ctx){
 const {base:m,root,vents}=ctx;
 for(const s of both){
  hoist(ctx,s);
  barge(ctx,s);
  const x=2.5*s;
  const q=[x,1.054,-1.491];
  m.box(q,[.889,.617,.209],iron,METAL);
  m.box(shift(q,0,.239,.046),[1.007,.104,.203],gilt,METAL);
  m.box(shift(q,0,0,.091),[.752,.26,.069],dark);
  cascade(ctx,root,[[shift(q,0,-.01,.125),.986,.449,1.601,'17808e']]);
  vents.push([x,.094,.142],[s*6.48,.053,2.101]);
 }
}
