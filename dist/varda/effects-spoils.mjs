// Equipment changes hands on the same contact beat as the combat resolver.
// Sample visibility from the preceding state and this clip alone so stepping
// backwards through an interrupted or lethal break restores the shield.
import {Forge,TAU,PI,zero,add,mul,shift,arc,cos,sin,clamp,smooth,
 LEATHER,FUR,HORN,METAL,gold,gilt,brass} from '../shrine/forge.mjs';
import {foil,paper,gilt as sun,pearl} from '../v2/effects-paint.mjs';
import {ground,place,lift,impact,pulse} from '../v2/effects-motion.mjs';
import {flight,ribbon,grain,sparks} from '../v2/effects-trails.mjs';

const navy=[.046,.147,.255],silver=[.654,.85,.889],copper=[.568,.208,.065];
export const gathering=e=>e?.order==='sunder'||e?.order==='steal'||e?.order==='skin';

export function equipmentPose(a,u,e,t){
 const take=e?.target===u.id&&t>=impact;
 if(u.id==='mire'){
  const lost=take&&(e.order==='sunder'||e.loot?.shield);
  a.guard.visible=(!u.shieldState||u.shieldState==='intact')&&!lost;
  a.sidearm.visible=!u.disarmed&&!(take&&e.loot?.blade);
 }else if(u.id==='extra')a.purse.visible=u.purse!==0&&!(take&&e.loot?.silver);
 else if(u.id==='thorn')a.root.visible=!u.skinned&&!(take&&e.loot?.hide);
}

function sunder(f,shield,t){
 const flash=pulse(t,.248,impact,.49,.649),crack=pulse(t,.219,.397,impact,.492);
 const u=clamp((t-impact)/.454),fall=1-smooth(.581,.999,u);
 const center=place(shield,[0,.048,.129]);
 // Branches start in the boss and divide at the two gilded bands.
 for(let i=0;i<9;i++){
  const a=i*TAU/9,d=sin(a),h=cos(a);
  const elbow=place(shield,[d*.104,.012+h*.136,.139]);
  const edge=place(shield,[d*.211,h*.274,.118-.037*d*d]);
  f.line(center,elbow,.008,paper,crack,.83*crack);
  f.line(elbow,edge,.006,foil,.83*crack,.43*crack);
  if(!(u>0&&u<1))continue;
  // Two coloured sides to each bent piece. A short ballistic fall gives
  // the splash of metal a different weight from the rising motes.
  const r=grain(i+5),turn=a+(i%2?-1:1)*u*(5.53+3.67*r);
  const at=shift(elbow,d*u*(.291+.397*r),u*(.476+.91*r-2.31*u),h*u*(.213+.534*r));
  const A=arc(at,turn,.092,.032),B=arc(at,turn+1.26,.059,-.088);
  const C=arc(at,turn+3.161,.067,.086),D=arc(at,turn+4.751,.068,-.058);
  f.ink.facet(A,B,C,navy,navy,silver,fall);
  f.ink.facet(C,D,A,copper,sun,foil,fall);
  f.line(A,C,.006,foil,fall*.61);
 }
 f.gleam(center,.368,foil,flash,t*3.67);
 f.ring(center,.094+.496*smooth(.397,.701,t),.012,sun,flash,27,f.x,f.y);
 sparks(f,center,t-impact,sun,19,1.042,.471);
 f.illuminate(center,sun,.718*flash,.093*flash);
}

function coin(f,p,turn,k){
 const radius=.043,tilt=.133+.867*Math.abs(sin(turn));
 const at=a=>add(p,add(mul(f.x,radius*tilt*cos(a)),mul(f.y,radius*sin(a))));
 for(let j=0;j<8;j++){
  const a=TAU*j/8,b=TAU*(j+1)/8;
  f.ink.facet(at(a),p,at(b),j<4?pearl:navy,silver,j<4?silver:pearl,k);
  f.line(at(a),at(b),.004,foil,k*.727);
 }
}
function silverTrail(f,from,to,t,count){
 for(let i=0;i<count;i++){
  const u=clamp((t-impact-.013*i)/.339);
  if(u===0||u===1)continue;
  const rise=.384+.352*grain(i);
  const p=arc(flight(from,to,u,rise),i*2.4+u*1.14,.243*sin(u*PI));
  const k=pulse(u,.002,.093,.839,.99);
  coin(f,p,TAU*(i*.39+u*1.31),k);
  if(i%3===0)f.gleam(p,.118,pearl,k,u*PI);
 }
}

function bundle(art,horn){
 const m=new Forge();
 m.rod([-.171,0,0],[.171,0,0],.086,.091,'9a512e',LEATHER,13);
 for(const s of [-1,1]){
  const x=s*.12;
  m.rod([x-.017,0,0],[x+.017,0,0],.096,.096,'4e2718',LEATHER,12);
  m.rod([x-.005,0,0],[x+.005,0,0],.098,.098,gilt,METAL,12);
  const curl=Array.from({length:26},(_,j)=>{
   const r=.082-.0027*j;
   return [s*.173,r*cos(j*.537),r*sin(j*.537)];
  });
  m.tube(curl,.007,'f8c47b',FUR,4);
 }
 m.box([0,0,.095],[.063,.051,.017],brass,METAL);
 m.box([0,0,.103],[.039,.035,.013],gilt,METAL);
 if(horn){
  const path=Array.from({length:19},(_,i)=>[-.129+.277*i/18,.073+.136*sin(PI*i/18),0]);
  m.tube(path,path.map((_,j)=>.057-.003*j),'ffe8bd',HORN,8);
  for(const i of [0,3,6,9])m.rod(path[i],path[i+1],.061-.003*i,.058-.003*i,gold,METAL,8,false);
 }
 const mesh=m.bake(null,art.paint);
 mesh.name=horn?'Hide and ram horn':'Rolled hide';
 return mesh;
}

// Reuse the actual guard or sidearm geometry for the transfer. There is
// one temporary draw at most and no new geometry on a repeated order.
export function trophies(art,units){
 let token;
 const rolls=[];
 function reset(){if(token)token.visible=false}
 function animate(f,e,t,sea){
  const actor=units[e.actor],victim=units[e.target];
  if(e.order==='sunder')return sunder(f,victim.guard,t);
  const loot=e.loot,carving=!!loot.hide;
  const piece=carving?null:loot.blade?victim.sidearm:loot.shield?victim.guard:victim.purse;
  const from=carving?add(lift(ground(e.to,sea),.251),mul(f.eye,.354)):place(piece,zero);
  const to=place(actor.arms?.[0]?.hand,[0,.022,.097],lift(ground(e.from,sea),.858));
  const gather=pulse(t,.131,.347,.446,.575),caught=pulse(t,.693,.826,.874,.998);
  const u=clamp((t-impact)/.383),point=v=>flight(from,to,v,carving?.712:.51);
  const k=sin(u*PI);
  f.gleam(from,carving?.334:.197,foil,gather,t*3);
  f.ring(from,.088+.194*gather,.008,sun,.676*gather,23,f.x,f.y);
  if(carving){
   const p=lift(ground(e.to,sea),.094);
   const fold=pulse(t,.119,.394,.51,.711);
   f.ring(p,.519-.222*fold,.012,foil,fold,24);
   for(let j=0;j<11;j++){
    const base=arc(p,TAU*j/11+t,.496-.183*fold,.061);
    f.line(base,lift(base,.174+.33*grain(j)),.013,sun,.708*fold,0);
   }
  }
  if(loot.silver)silverTrail(f,from,to,t,loot.silver);
  else if(t>=impact&&u<1){
   const index=loot.horn?1:0;
   const original=piece||(rolls[index]??=bundle(art,loot.horn));
   if(!token){
    token=original.clone(false);
    art.actors.add(token);
   }
   token.material=original.material;token.geometry=original.geometry;
   token.name='Recovered · '+original.name;
   token.visible=true;
   token.position.set(...point(u));
   original.getWorldQuaternion(token.quaternion);
   original.getWorldScale(token.scale);
   token.rotateY(PI*u*1.8);
   token.rotateZ((carving?-.189:.693)*k);
   token.scale.multiplyScalar((carving?smooth(0,.172,u):1)*(1-smooth(.184,.999,u)));
  }
  ribbon(f,point,sun,.63*k,.026,14,Math.max(0,u-.651),u);
  f.gleam(to,.229,paper,caught,t*2.5);
  sparks(f,to,t-.746,foil,7,.529,.205);
  f.illuminate(point(u),sun,.271*gather+.434*k+.553*caught);
 }
 return {reset,animate};
}
