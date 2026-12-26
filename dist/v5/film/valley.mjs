import {group,rng,shift,lerp,arc,mix,smooth,zero,tint,sin,cos,PI,TAU,ivory,brass,gilt,gold} from '../../shrine/forge.mjs';
import {city} from './overture-set.mjs';
import {mountains} from './panorama.mjs';
import {river} from './river.mjs';
import {traveller} from './travellers.mjs';
import {cut} from '../../prologue/lesson-tools.mjs';
import {skiff,home,spire} from '../../shrine/atlas.mjs';
import {fir} from '../atlas/landmarks.mjs';

function orchard(m,r,p,h){
 const top=shift(p,r(-.11,.11),h);
 m.rod(p,top,.055,.016,'644027',0,6);
 for(let j=0;j<6;j++){
  const q=arc(top,j*TAU/6,h*.141,r(-.19,.023));
  const w=h*r(.099,.209);
  m.oval(q,[w,w*r(.96,1.53),w],r.pick(['a93117','d64a25','dc8725','e6b441']),0,6,4);
 }
}
export function basin(scene,{promise=false}={}){
 const water=river(scene,{size:216}),r=rng(8701),capital=group(scene,[0,.271,0]);
 city(capital);capital.scale.setScalar(4.45);
 cut(scene,m=>{
  for(let j=0;j<23;j++){
   const a=TAU*j/23+.18;
   const p=arc([0,.267,0],a,2.448);
   home(m,p,r(.206,.409),.52,r(.251,.572),j%2?'ae4021':'135454',a);
   if(j%3===0)spire(m,arc([0,.267,0],a,1.891),.137,r(.838,1.413),j%2?'2a5245':'982514');
  }
  for(let i=0;i<56;i++){
   const a=TAU*i/56,p=arc([0,.495,0],a,3.186);
   m.box(p,[.075,.116,.029],'773f2b',0,a);
   m.box(arc(p,a,.014),[.03,.072,.024],gilt,0,a);
   m.box(arc([0,.594,0],a,3.184),[.352,.027,.032],brass,0,a);
  }
 },.163,.722);
 // The camera starts in the waterway to the south of the royal island.
 // Reserve its whole arc, including the extra setback on portrait screens.
 const peaks=mountains(scene,zero,27);
 peaks.material.emissive.set(0x10273a);
 const hills=cut(scene,m=>{
  const loop=(a,y,spread=0)=>Array.from({length:144},(_,i)=>arc(zero,i*TAU/144,a+r(-spread,spread),y));
  const shore=loop(5.93,-.15,.19),lip=loop(5.801,.151,.14),marsh=loop(5.284,.207,.072),edge=loop(3.264,.238,.018);
  m.join(shore,lip,i=>i%3?'754833':'533335');
  m.join(lip,marsh,i=>i%3?'ae883c':'8f8237');
  m.join(marsh,edge,i=>i%3?'935332':'904e31');
  m.fan(edge,'bda26c',0,[0,.26,0]);
  for(let j=0;j<9;j++)m.ring([0,.244-j*.003,0],3.312+j*.235,3.333+j*.235,j%4===0?gold:'683825',0,144);
  for(let i=0;i<353;i++){
   const p=arc([0,.249,0],r(0,TAU),r(3.32,5.24));
   m.oval(p,[r(.037,.124),r(.007,.032),.037],r.pick(['743b2a','b1753e','985d34','cb914b']),0,6,3);
  }
  // Beaten copper footbridge to the queen's ferry.
  for(let i=0;i<23;i++){
   const z=5.411+i*.097;
   m.box([-.784,.218,z],[.612,.064,.093],i%2?'965129':'ad6d37');
   if(i%5===0)for(const s of [-1,1])m.rod([-.784+s*.252,-.113,z],[-.784+s*.252,.413,z],.038,.029,brass,0,6);
  }
  for(let i=0;i<28;i++){
   const a=i*TAU/28,p=arc(zero,a,r(9.112,11.451));
   if(p[2]>3.8)continue;
   const h=r(.376,1.812),width=r(1.62,2.467);
   const base=Array.from({length:19},(_,j)=>arc(p,j*TAU/19,width*r(.786,1.153),-.27));
   const mid=base.map(q=>shift(lerp(q,p,.119),0,h*.383));
   const crest=mid.map(q=>shift(lerp(q,p,.328),0,h*.672));
   m.join(base,mid,j=>j%3?'61403a':'ab6a42');m.join(mid,crest,j=>j%3?'998331':'546138');
   m.fan(crest,'88823d',0,shift(p,0,h+.084));
   if(i%3===0){
    home(m,shift(p,0,h),.717,.691,.831,'ae2c1b',a);
    spire(m,shift(p,.719,h-.196),.224,1.661,'186067');
   }
   for(let j=0;j<14;j++){
    const q=lerp(crest[j],mid[j],r(.01,.51));
    if(j%3===0)orchard(m,r,q,r(.592,1.129));
    else fir(m,q,r(.732,1.692),r.pick(['18473b','385034','075359','33735f']),i%4===0);
   }
  }
  // Rushes rooted in the exposed bank.
  for(let i=0;i<325;i++){
   const p=arc([0,.158,0],r(.01,TAU),r(5.34,5.69));
   for(let j=-1;j<=1;j++)m.tri(shift(p,-.022),shift(p,j*.052,r(.061,.32)),shift(p,.025),j===1?'af6d29':'d8a646');
  }
 },.086,.749);
 hills.name='The bare ring around Varda';
 const ferry=cut(scene,m=>skiff(m,zero,2.143,0),.131,.567);
 const boats=t=>{
  water.step(t);
  const a=.015+t*.047;
  water.float(ferry,6.5*sin(a),6.5*cos(a),t,-PI/2+a,.48,1.07,-.047);
 };
 if(promise){
  const child=traveller(scene,'child',[-.395,.212,4.84],-.218,.813);
  const queen=traveller(scene,'vesna',[.353,.209,4.86],.228,1.009);
  for(const [x,z] of [[-.395,4.84],[.353,4.86]]){
   cut(scene,m=>m.oval([x,.227,z],[.293,.016,.213],'512922',0,18,4),.002,1);
  }
  return (t,u,frame)=>{
   boats(t+4);
   const ask=smooth(3,5.75,t)*(1-smooth(9.8,12.7,t));
   const hand=smooth(8.6,12.81,t)*(1-smooth(17.1,21.6,t));
   const reply=smooth(6.34,8.13,t)*(1-smooth(10.2,12.73,t));
   const rest=smooth(13.1,15.41,t);
   queen.play(t,{turn:.71*ask+.18*rest,nod:.23*ask,lean:.054*ask,
    reachLeft:[-.226-.151*hand-.113*ask,.744+hand*.488+rest*.387,-.204-.309*hand+.154*rest],
    reachRight:[.223,.831+.326*hand,-.213-.306*hand]});
   child.play(t+.46,{turn:-.725*reply,nod:-.24*reply+.173*hand,reachLeft:[-.216,.86,-.236],reachRight:[.208,.811,-.256]});
   const widen=smooth(10,20,t),draw=smooth(0,7.7,t);
   frame([-.013,1.32+.11*widen,4.646],.24-.57*draw+.327*widen,.021+.029*u,
    4.65-1.373*draw+2.13*widen,2.18-.475*draw+.623*widen);
  };
 }
 return (t,u,frame)=>{
  boats(t);
  const lift=smooth(2.5,11.1,t),circle=smooth(8,20,t);
  frame([-.31+.51*u,1.174-.84*lift,.327+.38*circle],-.64+1.212*u,
   .132+.795*lift-.572*circle,10.1+9.726*lift-4.3*circle,6.38+7.13*lift-2.872*circle);
 };
}
