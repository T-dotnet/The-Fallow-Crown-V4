import {fittingRoom} from '../../shrine/island.mjs';
import {Forge,group,TAU,arc,shift,zero,gilt,gold,brass,ivory,STONE,METAL,GLOW,clamp} from '../../shrine/forge.mjs';

const width=2.04,rise=2.04,step=2.18;
const cast=['ivo','sela','guard','healer','smith','scout','torch','marshal']
const station=(row,i,count,levels)=>[(i-(count-1)/2)*width,1+row*rise,((levels-1)/2-row)*step]

export function composition(all,w,h,party=['ivo','sela'],roster=cast){
 const shape=all?w/h>1.54?'wide':'tall':'single'
 const rest=cast.filter(id=>roster.includes(id)&&!party.includes(id))
 const mid=Math.ceil(rest.length/2)
 const plan=!all?[['mara']]:!rest.length?[]:shape==='wide'||rest.length<=3?[rest]:[rest.slice(mid),rest.slice(0,mid)]
 if(all)plan.push([party[0]||'open1','mara',party[1]||'open2'])
 const levels=plan.length,columns=Math.max(...plan.map(line=>line.length))
 const stations=plan.flatMap((line,row)=>line.map((id,i)=>({
  id,p:station(row,i,line.length,levels)
 })))
 return {shape,levels,columns,stations,all}
}

// A thin gilded sun in dark enamel. All nine copies use the same geometry.
function disc(art){
 const m=new Forge();
 m.lathe(zero,[[-.244,.961],[-.182,.963],[-.151,.928],[-.139,.927],[-.095,.874],[-.058,.901],[-.03,.86],[-.018,.801]],
  i=>['d7bc91','f0d9ae','fff8e2','f0d9ae','fff9ef','d7bc91','fff8e2'][i],STONE,64);
 m.lathe(zero,[[-.119,.913],[-.101,.895],[-.096,.884]],i=>i?brass:gilt,METAL,64,0,0,null,false);
 m.lathe(zero,[[-.039,.836],[-.026,.849],[-.013,.823],[-.002,.755]],
  i=>[brass,gold,'fff6df'][i],METAL,64);
 for(const [r,w,col] of [[.725,.008,gilt],[.686,.004,brass],[.52,.006,gold],[.42,.004,brass]]){
  m.ring(zero,r-w,r,col,METAL,64);
 }
 for(let i=0;i<48;i++){
  const t=TAU*i/48,at=(a,r)=>arc(zero,t+a,r,.001);
  const a=at(0,.682),b=at(-.048,.616),c=at(0,i%3?.574:.531),d=at(.048,.616);
  m.tri(a,b,c,i%3?'9c6a37':gilt,METAL);
  m.tri(a,c,d,i%3?brass:gold,METAL);
  if(i%3===0)m.ring(zero,.461,.487,gilt,METAL,3,'xz',t-.026,t+.026);
 }
 return m.bake(null,art.paint);
}

function candle(m,p,h,w){
 const wax=shift(p,0,h);
 m.lathe(p,[[0,.057],[.009,.064],[.021,.045],[.04,.024],[.072,.013],[.096,.052],[.103,.052]],
  (j,k)=>j===1||k%3?gold:gilt,METAL,10);
 m.lathe(p,[[.103,w],[h-.016,w*.92],[h,w*.78]],ivory,STONE,9);
 m.lathe(wax,[[0,.006],[.028,.017],[.053,.009,.009,.004],[.084,.001,.001,.014]],
  j=>['ff7821','ffef85','fff9c6'][j],GLOW,7);
 return shift(wax,0,.033);
}

// The tall and wide arrangements use true stepped terraces. The second and
// third rows can still be inspected at the same angle as a single actor.
function gallery(art,plan,pedestal){
 const {shape,levels,stations}=plan;
 const root=group(art.solids),m=new Forge(),lamps=[];
 root.name='Glassfen · '+shape;
 for(const {p} of stations){
  const copy=pedestal.clone();
  copy.position.set(...p);
  root.add(copy);
 }
 const half=!plan.all?4.84:Math.max(4.84,plan.columns*width/2+.54);
 for(let row=0;row<levels;row++){
  const [,y,z]=station(row,0,1,levels),lip=z+1.037,top=y-.119;
  m.box([0,top-1.08,z-.22],[2*half,2,2.51],'d7bc91',STONE);
  const count=Math.ceil(half/.7)*2;
  for(let i=0;i<count;i++){
   const x=(i+.5)*2*half/count-half;
   m.box([x,top-.071,z-.22],[2*half/count-.005,.142,2.51],i%2?'fff6e8':'f4ebd9',STONE);
  }
  for(const [h,d,col] of [[.025,.012,gold],[.05,.006,brass],[.143,.021,brass],[.184,.011,gilt]]){
   m.box([0,top-h,lip],[half*2,d,.02],col,METAL);
  }
  if(row>0){
   // Alternating inset panels beneath each choir stall.
   for(let i=-11;i<=11;i++){
    const x=i*.823;
    if(Math.abs(x)>half-.38)continue;
    const c=[x,top-.981,lip-.012];
    m.box(c,[.777,1.49,.018],i%2?'f0d9ae':'f6e8d4',STONE);
    for(const sign of [-1,1])m.box(shift(c,.35*sign,0,.013),[.008,1.391,.012],brass,METAL);
    m.ring(shift(c,0,0,.02),.301,.307,brass,METAL,32,'xy');
   }
  }
  for(const sign of [-1,1]){
   const n=plan.all?4:10;
   for(let i=0;i<n;i++){
    const x=sign*((plan.all?half-.704:.801)+i*.144);
    lamps.push(candle(m,[x,top,z-.59+.136*(i%3)],.262+[.04,.17,0,.091,.239][i%5],.024));
   }
  }
 }
 m.bake(root,art.paint);
 return {root,lamps};
}

export function theatre(art){
 const pedestal=disc(art),galleries=new Map();
 // Centre the original Glassfen apse behind the turntable. Retain the
 // mosaic's own UVs and relief rather than flattening it into a backdrop.
 const apse=group(art.solids);
 const wall=fittingRoom({...art,solids:apse});
 wall.position.set(-2.6,-2.23,3.95);
 apse.rotation.y=.41;
 return plan=>{
  const key=plan.shape+'/'+plan.levels+'/'+plan.stations.length;
  if(!galleries.has(key))galleries.set(key,gallery(art,plan,pedestal));
  for(const [shape,g] of galleries)g.root.visible=shape===key;
  const scale=!plan.all?1:Math.max(1.69,plan.columns*.38);
  apse.scale.setScalar(scale);
  apse.position.set(0,.828+(plan.levels-1)*rise,-(plan.levels-1)*step/2-scale*1.35);
  return galleries.get(key).lamps;
 };
}

export function viewpoint(plan,w,h,{hero,action,zoom=1,lift=0,pan=0}){
 const {levels,shape}=plan;
 const single=!plan.all;
 const high=action==='strike'||action==='art'||action==='dodge';
 const staff=hero==='scout'&&(action==='hit'||action==='defeat');
 // Leave room for Borin to lift the mill hammer over his head and for
 // Zora's entire spear as it swings sideways during a dodge.
 const hammer=hero==='smith'&&(action==='strike'||action==='art');
 const long=hero==='scout'||hero==='smith';
 const space=single?(staff?2.74:hammer?2.55:high?2.39:long?2.17:2.32):3.12+(levels-1)*2.46;
 const weapon=hero==='scout'&&action==='dodge'?3.76:
  action==='defeat'||staff?2.77:high?2.929:2.38;
 const breadth=single?weapon:plan.columns*width+.44;
 zoom=clamp(zoom,.84,3.3);
 const span=Math.max(breadth,space*w/h)/zoom;
 const half=(levels-1)*rise*.5,limit=Math.max(0,zoom-1)/zoom;
 const maxPan=limit*breadth*.52,maxLift=limit*space*.55;
 const centre=staff?1.01:hammer?.993:high?.901:long?.798:.761;
 const y=1+(single?centre:.772)+half;
 return {look:[clamp(pan,-maxPan,maxPan),y+clamp(lift+(single?.346:0)*limit,-maxLift,maxLift),0],
  span,yaw:0,pitch:.153};
}
