// An animal cast from the votives of the flooded chapel. Its candlesticks,
// chains, keeper's mark and the five live wicks stay on their original rig.
import {Matrix4} from '../../shrine/vendor/three.module.min.js';
import {zero,shift,lerp,blend,sin,cos,rng,PI,TAU,LEATHER,HORN,ENAMEL,METAL,GLOW,gold,gilt} from '../../shrine/forge.mjs';
import {remake,engrave,sides} from '../../v2/glassfen/foes-craft.mjs';
import {creatureEye} from '../../lantern/foes-work.mjs';
import {form} from './coat.mjs';
import {plantedLeg} from './stride.mjs';

const soot='1e111d',resin='9d4b25',scarlet='9c1b1b',wax='e5b773',cream='ffedba',fire='ffae13';
function drip(m,a,h,w,c=cream){
 const end=shift(a,0,-h);
 m.tube([a,shift(a,0,-h*.32),shift(a,0,-h*.72),shift(a,0,-h*.94),end],
  [w*1.4,w*.8,w*.46,w*.69,w*.79],c,HORN,7);
 m.oval(end,[w*.79,w*.9,w*.79],c,HORN,8,5,.85);
}
function skull(m){
 const random=rng(3047);
 form(m,[[-.202,.064,-.117,.09],[-.139,.151,-.166,.148],[-.041,.192,-.153,.189],
  [.053,.174,-.129,.181],[.12,.145,-.099,.151],[.175,.109,-.062,.104],
  [.231,.082,-.045,.081],[.307,.083,-.052,.066],[.351,.079,-.05,.069],
  [.395,.056,-.045,.046],[.415,.03,-.022,.024]],
  (u,a)=>blend(wax,cream,.52+.42*cos(3*a)),22,HORN);
 form(m,[[.346,.058,-.015,.062],[.382,.075,-.024,.083],[.416,.066,-.023,.079],
  [.437,.041,.003,.055],[.442,.01,.018,.039]],soot,18,LEATHER);
 for(const s of sides){
  const P=(x,y,z)=>[s*x,y,z];
  m.oval(P(.039,.032,.436),[.017,.012,.005],'060710',ENAMEL,8,5,.78);
  m.tube([P(.018,.042,.439),P(.035,.053,.434),P(.057,.052,.423)],[.002,.006,.001],'6c4145',LEATHER,6);
  const edge=[P(.042,.126,.051),P(.095,.27,-.011),P(.183,.36,-.084),
   P(.192,.223,-.065),P(.172,.118,-.026),P(.115,.084,.048)];
  const center=P(.134,.192,-.042),rim=edge.map(v=>shift(lerp(v,center,.22),0,0,.011));
  m.fan(edge,resin,HORN,P(.127,.186,-.108));
  m.join(edge,rim,i=>i<3?cream:wax,HORN);
  m.fan(rim,'54212a',LEATHER,center);
  m.tube(edge.slice(0,5),[.012,.018,.006,.016,.026],wax,HORN,9);
  m.tube([P(.021,.104,.175),P(.076,.127,.162),P(.147,.147,.117),P(.19,.116,.049)],
   [.014,.039,.032,.009],cream,HORN,10);
  const pit=P(.102,.071,.164);
  m.oval(pit,[.061,.051,.046],soot,LEATHER,14,8,.81);
  creatureEye(m,P(.116,.071,.193),s,.051,.56,fire,resin);
  m.tube([P(.061,.041,.208),P(.117,.018,.188),P(.146,.049,.158),P(.177,.093,.094)],
   [.008,.021,.017,.007],wax,HORN,8);
  m.tube([P(.043,.031,.227),P(.078,.011,.247),P(.088,.007,.313),P(.056,-.011,.394)],
   [.016,.018,.016,.007],cream,HORN,8);
  for(let i=0;i<8;i++){
   const t=i/7,z=.193+.172*t;
   const a=P(.078-.022*t*t,-.029,z);
   m.tube([a,shift(a,.002*s,-.024,-.002),shift(a,-.002*s,-.041-.016*(i%2),-.014)],
    [.014,.011,.001],cream,HORN,7);
  }
  for(let i=0;i<6;i++){
   const t=i/5;
   drip(m,P(.14+.041*sin(PI*t),.018+.027*sin(4*t),.13-.222*t),
    random(.091,.225),random(.011,.029),i%2?wax:cream);
  }
  drip(m,P(.186,.199,-.053),.121,.011);
  drip(m,P(.074,-.014,.356),.076,.007);
  m.tube([P(.134,.156,.09),P(.171,.145,.038),P(.18,.108,-.074),P(.105,.081,-.177)],
   [.008,.012,.013,.006],gold,METAL,8);
  m.oval(P(.173,.133,.05),[.012,.022,.022],scarlet,ENAMEL,8,5);
  m.tube([P(.085,-.018,.287),P(.094,-.064,.305),P(.094,-.119,.321),P(.09,-.166,.3)],
   [.023,.021,.012,.0006],cream,HORN,8);
 }
 // Wax gathers in rings around the little ember set into the brow.
 m.oval([0,.147,.139],[.066,.073,.037],resin,HORN,14,7);
 m.oval([0,.144,.161],[.048,.056,.026],gold,METAL,12,7);
 m.oval([0,.142,.176],[.031,.041,.021],scarlet,ENAMEL,12,7);
 m.oval([0,.143,.195],[.014,.028,.01],fire,GLOW,10,4);
 m.tube([[0,.198,.089],[0,.168,.159],[0,.128,.179],[0,.09,.176]],
  [.014,.013,.008,.004],gilt,METAL,6);
}
function maw(m){
 form(m,[[-.09,.093,-.048,.027],[.029,.107,-.077,.032],[.087,.091,-.081,.011],
  [.157,.073,-.069,.013],[.256,.061,-.054,.018],[.309,.048,-.043,.009],[.322,.014,-.024,.008]],
  (u,q)=>cos(q)>.28?soot:blend(resin,wax,u+.08),18,HORN);
 form(m,[[.034,.059,-.009,.037],[.152,.063,.002,.032],[.243,.046,.003,.025],[.287,.027,.008,.02]],
  'f55a14',12,GLOW);
 for(const s of sides)for(let j=0;j<6;j++){
  const t=j/5,x=s*(.076-.036*t),z=.114+.166*t;
  m.tube([[x,-.008,z],[x,.026,z],[x,.046+(j===4?.039:0),z-.012]],[.014,.011,.001],cream,HORN,8);
 }
 for(let i=0;i<4;i++)drip(m,[.025*(i-1.5),-.032,.29-.014*(i%2)],.056+.022*sin(i*5),.009);
}
function paw(m){
 m.lathe(zero,[[0,.05,.069,0,.029],[.012,.081,.102,0,.044],[.042,.074,.081,0,.028],
  [.078,.056,.062],[.11,.047,.055],[.129,.037,.044]],j=>j===0?resin:j===3?cream:wax,HORN,14,0,.8);
 for(let i=-1;i<=1;i++){
  const x=.047*i,z=.105-.014*i*i;
  m.oval([x,.031,z],[.026,.031,.058],cream,HORN,10,6,.79);
  m.tube([[x,.034,z+.028],[x*1.06,.037,z+.06],[x*1.21,.004,z+.086]],[.016,.012,.001],soot,ENAMEL,7);
 }
}
function taper(m,i){
 const k=i===4?1.2:.94;
 m.lathe(zero,[[-.012,.007],[.006,.025],[.034,.045],[.054,.044],
  [.08,.036,.032,.005],[.115*k,.02,.02,.009],[.145*k,.009,.01,.003],
  [.182*k,.001,.001,-.012]],j=>['af210d','dc360b','fd5312','ff8c13','ffae28','ffd73c','fff094'][j],GLOW,12,0,.84);
 for(let j=0;j<10;j++){
  const t=j*TAU/10,u=sin(t),v=cos(t);
  m.tube([[0,.017,0],[u*.041,.036,v*.041],[u*.034,.067,v*.033],
   [u*.024,.092+.012*sin(j),v*.024]],[.009,.011,.009,.001],'fff4ae',GLOW,6);
 }
}
// When a hound rolls, the candles, shoulder and folded legs can all
// touch first. Project the posed vertices into the tile's local frame.
function restOnSide(base,outer){
 let low=Infinity;
 function visit(o,parent){
  if(!o.visible)return;
  o.updateMatrix();
  const m=new Matrix4().multiplyMatrices(parent,o.matrix);
  if(o.isMesh){
   const p=o.geometry.attributes.position.array,e=m.elements;
   for(let i=0;i<p.length;i+=3)low=Math.min(low,e[1]*p[i]+e[5]*p[i+1]+e[9]*p[i+2]+e[13]);
  }
  for(const child of o.children)visit(child,m);
 }
 visit(base,outer);
 base.position.y-=low/outer.elements[5];
 base.updateMatrix();
}
export function fitCandleHound(actor,small){
 const {root,base}=actor;
 const lights=root.getObjectsByProperty('name','Flame');
 lights.forEach((o,i)=>remake(o,m=>taper(m,i)));
 if(actor.kennel)return;
 const lookup=k=>root.getObjectByName(k);
 // Adornments on the former rigid leg extend well below a moving paw.
 for(const name of ['Head finery','Leg finery']){
  for(const plate of root.getObjectsByProperty('name',name)){
   plate.removeFromParent();plate.geometry.dispose();
  }
 }
 remake(lookup('Head'),skull);remake(lookup('Jaw'),maw);
 const paws=root.getObjectsByProperty('name','Leg');
 engrave(lookup('Wax body'),m=>{
  const r=rng(67);
  for(const s of sides)for(let i=0;i<8;i++){
   const z=.36-i*.097;
   drip(m,[s*(.239-.68*z*z),-.046,z],r(.056,.187),r(.013,.024),r()>.43?cream:wax);
  }
 });
 const p={coat:'c88440',light:wax,leg:'d7a458',pale:cream,strap:scarlet,metal:gilt,surface:HORN};
 const legs=paws.map(o=>{
  const fore=o.position.z>0,s=Math.sign(o.position.x);
  remake(o,paw);o.name='Wax paw';
  return plantedLeg(o,p,s,fore,small,{stance:1.28,span:1.08,ankle:.074,width:1.14,height:.95});
 });
 const original=actor.pose,identity=new Matrix4(),combined={matrix:new Matrix4()};
 actor.planted=true;
 actor.pose=pose=>{
  original(pose);
  const {t,move,wind,push,fall,guard,outer}=pose;
  base.updateMatrix();
  const parent=outer?.matrix||identity;
  combined.matrix.multiplyMatrices(parent,base.matrix);
  combined.pawRoute=outer?.pawRoute;
  // The trot lifts the shoulders. Only the attack carries every paw up.
  combined.jump=.15*push+Math.max(0,parent.elements[13]);
  for(const place of legs)place(.599,0,t*13,move,wind,push,fall,guard,fall>0?null:combined);
  if(fall>0)restOnSide(base,parent);
 };
 actor.pose({t:0,move:0,wind:0,push:0,hit:0,fall:0,guard:0});
}
