import * as T from '../../shrine/vendor/three.module.min.js';
import {Forge,group,shift,mix,smooth,rng,zero,PI,sin,cos,ivory,brass,gold,gilt} from '../../shrine/forge.mjs';
import {cut} from '../../prologue/lesson-tools.mjs';
import {rain} from '../../prologue/bell-rain.mjs';
import {ferry} from '../../prologue/crossing-ferry.mjs';
import {shore,relics} from '../../prologue/crossing-shore.mjs';
import {enamel} from '../../prologue/crossing-light.mjs';
import {arch,home,spire} from '../../shrine/atlas.mjs';
import {basilica} from '../atlas/landmarks.mjs';
import {traveller} from './travellers.mjs';
import {river} from './river.mjs';
import {mountains} from './panorama.mjs';

const wood='502424',walnut='844028',deep='171d2d',blue='1b4c5b',wine='821917',red='bc2821',clay='ab4f2d';
const sides=[-1,1];
function casements(scene){
 const r=rng(43677),glass=[];
 cut(scene,m=>{
  for(const s of sides)for(let i=0;i<8;i++){
   const height=r(2.95,5.117),shade=r.pick(['b98c62','ded6b8','975435','c0a573','ad805c']);
   const side=r(2.19,2.633),z=.583-i*2.241;
   const q=(v,h,d=0)=>[s*(side-d),h,z+v];
   const panel=(v,h,d,w,l,j,c)=>m.box(q(v,h,d),[j,l,w],c);
   panel(0,(height-.562)*.5,-.835,2.19,height+.56,1.67,shade);
   for(const t of sides){
    panel(t*1.04,height*.5,0,.099,height,.144,wood);
    panel(t*.889,height*.5,.041,.052,height,.021,brass);
    for(let j=0;j<2;j++){
     const y=height*(.175+j*.41)+.25;
     panel(t*.466,y,.056,.603,.888,.111,wood);
     panel(t*.466,y,.125,.555,.78,.025,deep);
     for(const u of sides)for(const w of sides){
      const p=q(t*.466+u*.108,y+w*.166,.15),v=[.023,.29,.185];
      if(r()>.287)glass.push([p,v,r.pick(['e39632','fbca6c','ffde9e'])]);
      else m.box(p,v,'364455');
     }
     panel(t*.466,y-.429,.158,.709,.081,.225,walnut);
    }
    const tip=q(0,height+.836,-.873),foot=q(t*1.095,height,-.873);
    m.tri(q(t*1.095,height,.131),q(0,height+.836,.131),q(0,height,.131),clay);
    m.quad(q(t*1.116,height,.205),q(0,height+.856,.205),q(0,height+.856,-1.737),q(t*1.116,height,-1.737),i%2?wine:blue);
    m.rod(q(t*1.116,height,.205),q(0,height+.856,.205),.064,.064,brass,0,7);
    m.rod(foot,tip,.072,.057,gold,0,6);
   }
   for(const y of [height*.403,height-.119,height])panel(0,y,.092,2.217,.108,.169,wood);
   panel(0,height-.055,.167,2.247,.044,.066,gilt);
   const hook=q(1.04,2.653,.546);
   m.rod(q(1.04,2.653,0),hook,.055,.051,wood,0,6);
   m.rod(hook,shift(hook,0,-.381),.013,.014,brass,0,6);
   const lamp=shift(hook,0,-.539);
   m.lathe(lamp,[[-.231,.048],[-.181,.148],[.124,.148],[.207,.021]],j=>j===1?red:brass,0,8);
   glass.push([lamp,[.259,.236,.259],'ffb749']);
  }
  arch(m,[0,-.33,-12.61],4.895,3.037,.942);
  for(const s of sides)spire(m,[s*2.101,2.744,-12.851],.566,4.33,blue);
  for(let i=-25;i<=25;i++)m.box([i*.107,2.646,-12.53],[.075,.346,.869],ivory);
  m.box([0,2.429,-12.59],[5.513,.268,.94],gold);
  basilica(m,[0,2.644,-12.58],wine,true);
 },.098,.76);
 const panes=cut(scene,m=>{for(const a of glass)m.box(...a)});
 panes.material.dispose();panes.material=new T.MeshBasicMaterial({vertexColors:true});
}

function bed(m){
 for(const s of sides){
  m.box([s*.469,.047,0],[.093,.236,1.91],wood);
  m.box([s*.476,.108,0],[.094,.027,1.91],gold);
  for(const t of sides){
   const p=[s*.458,0,t*.911],h=t>0?.482:.789;
   m.lathe(p,[[-.387,.056],[.047,.058],[.086,.081],[.142,.077],[.172,.056],[h,.043],[h+.054,.068]],j=>j===2||j===5?brass:walnut,0,9);
   m.oval(shift(p,0,h+.074),[.081,.099,.081],gold,0,8,5);
  }
  const y=s<0?.64:.366;
  m.box([0,y,s*.912],[.958,.112,.081],walnut);
  m.box([0,y+.052,s*.912],[.94,.025,.087],gold);
  for(let j=-4;j<=4;j++)m.rod([j*.088,.132,s*.912],[j*.088,y,s*.912],.021,.02,wood,0,7);
 }
 m.box([0,.14,0],[.87,.162,1.76],'ead7af');
 m.oval([.016,.246,-.66],[.398,.114,.188],'f3dfae',0,18,10);
 // The coverlet's turned edge and the two embroidered borders.
 for(let i=0;i<24;i++){
  const p=(j,z)=>[j/24*.866-.433,.257+.033*cos(j*.486+z*2.23)+.038*sin(j*PI/24),z];
  for(let j=0;j<25;j++){
   const z=j*.049-.399;
   m.quad(p(i,z),p(i+1,z),p(i+1,z+.049),p(i,z+.049),
    j<3?ivory:j===3||j===5||i===1||i===22||j===22?gold:j===4?blue:(i+Math.floor(j/4))%2?wine:red);
  }
 }
}

export function flood(scene,{key}){
 casements(scene);
 const water=river(scene,{storm:true}),bedstead=cut(scene,bed,.086,.61);
 bedstead.name='The bed from Candle Row';
 const downpour={time:{value:0},shutter:{value:.923}};
 scene.add(rain(downpour));
 const lamp=new T.PointLight(0xff9439,14,6.8);
 lamp.position.set(1.29,1.754,-.6);scene.add(lamp);
 const debris=Array.from({length:12},(_,i)=>{
  const mesh=cut(scene,m=>{
   if(i%4)m.box(zero,[.126,.091,.79],i%2?walnut:wood);
   else m.lathe(zero,[[-.24,.156],[-.155,.188],[-.117,.19],[.115,.19],[.15,.188],[.22,.161]],j=>j%2?brass:walnut,0,10);
  },.117,.56);
  return {i,mesh};
 });
 return (t,u,frame)=>{
  water.step(t);downpour.time.value=t;
  const flash=Math.exp(-(((t-4.23)/.162)**2))+.63*Math.exp(-(((t-4.76)/.086)**2));
  key.intensity=1.727+4.9*flash;
  lamp.intensity=9.945+.373*cos(t*17);
  const z=-7.63+t*.892,x=.127+.36*sin(t*.79);
  water.float(bedstead,x,z,t,.621+.133*t+.145*sin(t*.97),.934,1.764,-.037);
  water.wake(bedstead,.961,1.869);
  for(const {i,mesh} of debris){
   const px=(i%2?1:-1)*(1.307+.336*sin(i+t*.75));
   const pz=-12.34+(i*5.63+t*1.344)%15.56;
   water.float(mesh,px,pz,t,i*.46+t*(i%3?.44:-.22),.251,.481);
  }
  const catchUp=smooth(2.168,8.1,t);
  frame([x*.89,1.576-1.327*catchUp,mix(-4.376,z,catchUp)],-.094+.202*u,.118+.213*catchUp,7.694-3.116*catchUp,4.126-1.397*catchUp);
 };
}

export function passage(scene){
 const r=rng(19935),water=river(scene,{size:145});
 const mountainside=mountains(scene,[0,0,-29],43);
 mountainside.material.emissive.set(0x102537);
 const boat=group(scene);
 const carved=cut(boat,ferry,.225,.592);
 carved.name='The school ferry';
 // The crossing set is shot from inside the hull and ends at the lens.
 // Continue the gunwales through the stern for this view from the quay.
 cut(boat,m=>{
  for(let j=0;j<15;j++){
   const z=-.519+j*.121,w=2.092-.0035*j*j;
   m.box([0,.412,z],[w,.104,.119],j%2?wood:walnut);
   for(const s of sides){
    m.box([s*w*.52,.602,z],[.13,.427,.129],walnut);
    m.box([s*w*.52,.823,z],[.156,.033,.137],gold);
    m.box([s*w*.52,.312,z],[.127,.258,.134],wood);
   }
  }
  m.box([0,.558,1.209],[1.516,.518,.127],wood);
  m.box([0,.822,1.209],[1.577,.044,.139],gold);
  m.box([0,.676,.747],[1.831,.146,.267],walnut);
  m.box([0,.793,.742],[1.87,.085,.279],wine);
  for(const s of sides)m.lathe([s*.686,.703,1.131],[[0,.082],[.146,.071],[.167,.079],[.19,.057]],j=>j?gold:brass,0,9);
  m.box([0,.798,-1.569],[1.722,.091,.276],walnut);
 },.191,.619);
 cut(scene,m=>{
  for(const s of sides)for(let j=0;j<9;j++){
   const z=-2.044-j*1.692,x=s*(8.335+1.431*cos(j*1.313+s));
   m.oval([x,-.474,z],[3.037,.97,1.791],j%2?'734831':'446043',0,12,6);
   if(j%3===0)home(m,[x,.365,z],1.233,1.466,1.266,red,-s*.837);
   for(let k=0;k<4;k++){
    const q=[x+r(-1.71,.31),.338,z+r(-1,.0)];
    m.rod(q,shift(q,0,1.43),.104,.055,wood,0,7);
    m.oval(shift(q,0,1.423),[.592,r(.758,1.512),.585],r.pick(['c73d11','8b3213','c27a22','dda944']),0,9,6);
   }
  }
 },.114,.79);
 const bank=group(scene,[0,0,-32.06]),quay=new Forge();
 const light={time:{value:0},tesserae:{value:0},queen:{value:null}};
 const paint=enamel(light);
 if(typeof document!=='undefined'){
  let gone=false;
  light.queen.value=new T.TextureLoader().load(new URL('../../shrine/art/queen.webp',import.meta.url).href,()=>{if(!gone)light.tesserae.value=1});
  paint.addEventListener('dispose',()=>{gone=true;light.queen.value.dispose()});
 }
 shore(quay);quay.bake(bank,paint);relics(bank,paint);
 const mara=traveller(boat,'mara',[-.326,.465,.143],-.195,.977);
 const pilot=traveller(boat,'boatman',[.377,.469,-.618],.39,1.027);
 const stick=cut(boat,m=>{
  m.rod([0,-2.726,0],[0,.659,0],.027,.032,'c78f54',0,10);
  for(const y of [.504,.556,.611])m.lathe([0,y,0],[[0,.036],[.023,.036]],gold,0,10);
 },.154,.67);
 return (t,u,frame)=>{
  const z=2.132-4.84*u,x=.387*cos(.51*t);
  light.time.value=t;
  water.step(t);water.float(boat,x,z,t,.074*sin(t*.39),2.061,3.76,-.214);
  water.wake(boat,2.15,2.61);
  const turn=smooth(4.44,6.48,t)*(1-smooth(9.45,11.914,t));
  const answer=smooth(7.27,9.34,t)*(1-smooth(10.16,12.06,t));
  const pull=.29*sin(1.337*t);
  stick.position.set(.89,1.763,-.722+pull);
  stick.rotation.set(.051+.294*cos(t*1.337),0,.194,'ZXY');
  const pos=y=>new T.Vector3(0,y,0).applyEuler(stick.rotation).add(stick.position).sub(pilot.root.position)
   .applyAxisAngle(new T.Vector3(0,1,0),-pilot.root.rotation.y).multiplyScalar(1/1.027).toArray();
  pilot.play(t,{turn:.95*turn,lean:.031,reachRight:pos(.027),reachLeft:[-.221,.751,-.227]});
  mara.play(t+.243,{turn:-.73*answer,nod:.063+.143*answer,reachLeft:[-.132,.971,-.267],reachRight:[.114,1.04,-.262]});
  const close=smooth(.35,6.64,t),drift=smooth(6.6,12,t);
  frame([x,1.377+.256*close,z-.311-.396*drift],.358-.524*u,.136-.081*close,6.914-3.68*close+.745*drift,3.741-1.697*close+.39*drift);
 };
}
