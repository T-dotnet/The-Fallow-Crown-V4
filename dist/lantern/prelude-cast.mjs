import {Forge,shift,PI,TAU,sin,cos,smooth,CLOTH,METAL,gilt} from '../shrine/forge.mjs';

// Tie four intact loops to the old bracelet. The three frayed ends show
// how the mason has been keeping time without a bell of his own.
function counter(pair,paint){
 const m=new Forge(),red='ab221e',ochre='e05725',linen='ffdb96';
 const at=t=>[.011*sin(7*t),-.294*t,.015*sin(PI*t)];
 m.tube(Array.from({length:17},(_,i)=>at(i/16)),.008,red,CLOTH,6,true);
 for(let i=0;i<4;i++){
  const h=.253+.194*i,c=at(h);
  const loop=Array.from({length:16},(_,j)=>{
   const a=TAU*j/15;
   return shift(c,.025*sin(a),.014*cos(a),.011*sin(2*a));
  });
  m.tube(loop,.0086,i%2?ochre:red,CLOTH,5);
  m.tube(loop.map(p=>shift(p,0,.002,.007)),.0023,linen,CLOTH,4);
  m.oval(shift(c,0,.003,.009),[.011,.011,.008],gilt,METAL,7,4);
 }
 for(let i=-1;i<=1;i++){
  const p=at(.98),q=shift(p,.017*i,-.031,.005*(i+1)),d=shift(q,i*.007,-.018+.007*i,.009);
  m.tube([p,q,d],[.005,.004,.002],i?ochre:linen,CLOTH,5,true);
 }
 const cord=m.bake(pair.petar,paint);cord.name='Four strokes left';
 return (t,still)=>{
  cord.position.copy(pair.mallet.position);
  cord.position.x+=.036;cord.position.z+=.013;cord.position.y-=.021;
  cord.rotation.x=still?-.042:-.073-.042*sin(t*2.837);
  cord.rotation.z=still?.066:.058+.078*sin(t*2.073);
 };
}

function quarry({pair,actors,world}){
 const {Mara,Tovin}=actors;
 const head=pair.petar.getObjectByName('Petar · stonecutter');
 const swing=counter(pair,world.art.paint);
 // The shear and the empty gallery are the first subjects in the picture.
 for(const id of ['thorn','mire','extra'])if(world.cast.units[id])world.cast.units[id].root.visible=false;
 return ({index:i},p,t,still)=>{
  if(still)p=.5;
  const beat=sin(PI*p),look=i===2?smooth(.67,1,p):i===3||i===4?1:i===5?1-smooth(.44,.89,p):0;
  const wrist=i===5?smooth(.29,.78,p):i===6?1-smooth(.31,.73,p):0;
  const warn=i===7?beat:0;
  Mara.root.rotation.y=2.33+.632*look-.277*warn;
  Mara.neck.rotation.x+=.288*wrist-.139*warn;
  Mara.neck.rotation.y+=.147*look;
  Mara.arms[1].shoulder.rotation.x-=.55*warn;
  Tovin.neck.rotation.x+=.216*wrist-.152*look;
  Tovin.neck.rotation.y+=.189*look;
  Tovin.arms[1].shoulder.rotation.x-=(i===3?.28:i===5?.452:0)*beat;
  head.rotation.y-=.339*look-.135*wrist;
  head.rotation.x+=.329*wrist-.089*look-.085*(i===4?beat:0);
  pair.mallet.rotation.z-=.081*wrist;
  swing(t,still);
 };
}

function rampart({actors,world}){
 const {Mara,Sera,Sela}=actors;
 const root=world.cast.crown.root,roll=root.getObjectByName('Hospital rolls');
 const hand=roll.parent,elbow=hand.parent;
 const head=root.getObjectByName('Oran Dask · the man behind the seal').parent;
 return ({index:i},p,t,still)=>{
  if(still)p=.5;
  const across=i<3?0:i===3?smooth(.49,.97,p):1;
  const lift=i<6?0:i===6?smooth(.49,.965,p):1,beat=sin(PI*p);
  Mara.root.rotation.y=-2.33-.666*across;
  Mara.neck.rotation.x-=.146*across;
  Mara.neck.rotation.y-=.094*across;
  Sera.root.rotation.y=.76+1.751*across;
  Sera.neck.rotation.x+=.187*(i===3?beat:0)-.136*across;
  Sera.arms[1].shoulder.rotation.x-=(i===1?.174:i===3?.38:0)*beat;
  Sela.neck.rotation.x-=.105*across;
  // A slight reading inclination exposes the seals to the reverse angle.
  const speaking=(i===4||i===6)&&!still;
  head.rotation.x+=.177*lift+.11*across+(speaking?.047*sin(t*4.3)*beat:0);
  head.rotation.y-=.161*lift;
  elbow.rotation.x-=.394*lift;
  hand.rotation.x+=.158*lift;
  roll.rotation.x+=.126*lift;
 };
}

// The engine has posed every actor before this hook. All additions are
// relative to that pose so seeking or reopening never compounds a gesture.
export function directPrelude(stage){
 if(stage.actors.Mara.guard)stage.actors.Mara.guard.visible=false;
 return stage.plan.id==='quarry'?quarry(stage):rampart(stage);
}
