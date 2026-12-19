// The same locked cells drive the danger crosses, impacts, chain and wind.
// Everything, including ballistic debris, can be sampled at arbitrary time.
import * as T from './vendor/three.module.min.js';
import {strokes} from './miracles.mjs';
import {PI,TAU,sin,min,max,rng,shift,add,sub,mul,lerp,arc,unit,clamp,smooth,mix} from './forge.mjs';
import {cell,point,seats} from './thresher-board.mjs';
import {radial,sides} from './thresher-craft.mjs';

const white=[1,.98,.89],honey=[1,.664,.074],orange=[1,.311,.018],red=[1,.066,.021];
const ochre=[.71,.391,.089],blue=[.104,.49,1],ice=[.37,.943,1],lilac=[.358,.407,1],pearl=[1,.776,.53];
const metals=[ochre,[.38,.214,.107],[.089,.117,.18],[.324,.147,.048],[.83,.58,.21]];
const palette={slam:ice,incense:orange,toll:honey,judgment:red};
const age=(t,a,b)=>clamp((t-a)/(b-a));
const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const fract=x=>x-Math.floor(x);
const rand=rng(87264);
const seed=Array.from({length:192},()=>[rand(0,TAU),rand(),rand(),rand(),rand()]);
const fragment=(art)=>{
 const buffer=new T.InterleavedBuffer(new Float32Array(7*8192),7).setUsage(T.DynamicDrawUsage);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0));
 geometry.setAttribute('dye',new T.InterleavedBufferAttribute(buffer,4,3));
 const material=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
  vertexShader:'attribute vec4 dye; varying vec4 c; void main(){c=dye;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec4 c;void main(){gl_FragColor=c;}'});
 const mesh=new T.Mesh(geometry,material);
 mesh.name='Thresher · chaff and brass';mesh.frustumCulled=false;mesh.renderOrder=13;art.hidden.add(mesh);
 const raw=buffer.array;
 let i=0;
 function vertex(p,c,a){
  raw[i++]=p[0];raw[i++]=p[1];raw[i++]=p[2];raw[i++]=c[0];raw[i++]=c[1];raw[i++]=c[2];raw[i++]=a;
 }
 function tri(p,q,r,c,a){vertex(p,c,a);vertex(q,c,a);vertex(r,c,a)}
 function husk(p,w,a,c,opacity){
  const u=arc(p,a,w*1.41,.4*w),v=arc(p,a,-w*1.36,-.41*w),h=arc(p,a+1.57,.51*w,-.24*w);
  tri(u,h,v,c,opacity);tri(u,v,arc(p,a-1.57,.477*w,.324*w),mul(c,.63),opacity);
 }
 function flush(){
  mesh.visible=i>0;
  if(i){
   const n=min(i,raw.length);buffer.clearUpdateRanges();buffer.addUpdateRange(0,n);
   buffer.needsUpdate=true;geometry.setDrawRange(0,n/7);
  }
  i=0;
 }
 return {husk,flush};
};

export function bellFX(art,units,giant){
 const ink=strokes(art),{glow,flash,ring,ray,quad}=ink;
 const dust=fragment(art),{husk}=dust;
 const {u}=art;
 function tile(s,id){
  const c=cell(id);
  const h=c.y+(c.kind==='='?.048:0);
  return [c.x,max(h,u.sea.value+(s.ice[id]?.038:0))+.057,c.z];
 }
 function light(p,c,k,hit=0){
  if(k<=0)return;
  u.spell.value.set(...p);u.energy.value.set(...mul(c,min(k,.963)));
  u.hit.value=max(u.hit.value,min(.365,hit));
 }
 function shower(p,t,c,size,count,offset=0){
  if(t<=0||t>=1)return;
  for(let i=0;i<count;i++){
   const [a,b,x,y,z]=seed[(offset+i)%seed.length],q=clamp(t*(1+z*.84)),k=1-smooth(.441,1,q);
   if(!k)continue;
   const path=u=>arc(p,a,size*(x+.48)*u,size*(u*(1.71+3.031*b)-u*u*3.989));
   const v=path(q);
   if(i%4===0)husk(v,size*(.027+.046*y),a+11*q,metals[i%5],k);
   else ray(v,path(max(0,q-.029-y*.07)),(.006+.017*x)*size,i%3?c:white,k*.924,.033,.08);
  }
 }
 function tongue(p,h,w,t,a,c,k,vapor){
  const path=x=>arc(p,a+1.311*x+.21*sin(t),w*x*(.469+.964*sin(x*5.113+t)),h*x);
  let prev;
  for(let j=0;j<=5;j++){
   const x=j*.2,v=path(x),d=w*(1-x*x)*(.798+.19*sin(6*x+t));
   const left=arc(v,a,d),right=arc(v,a,-d);
   if(prev){
    quad(prev.left,prev.right,right,left,c,k*(.42-x*.212),k*(.368-x*.241));
    ray(prev.v,v,.21*d,vapor?ice:honey,.65*k,.673,.37);
   }
   prev={left,right,v};
  }
 }
 function idle(s,time,reduce){
  if(s.foes.find(v=>v.id==='censer')?.hp){
   const chimney=giant.anchor('flame'),mouth=giant.anchor('censer');
   u.flame.value.set(...shift(mouth,0,0,.307));
   u.beacon.value=.619+.106*sin(time*6.41);
   for(let i=-1;i<=1;i++){
    const p=shift(chimney,.323*i,-Math.abs(i)*.221);
    const scale=.533+.087*sin(time*7.31+i);
    tongue(p,scale,.123,time*6.41+i,.952+.829*i,orange,.89);
    glow(p,.463,.536,orange,.429);
   }
   if(!reduce)for(let i=0;i<18;i++){
    const [a,b,x,y,z]=seed[i],f=fract(b+time*(.53+.61*y));
    const q=arc(chimney,a+.34*f,.337*x,f*(.52+z*.69)-.068);
    ray(q,shift(q,.013,.043),.011+.008*x,i%2?honey:orange,sin(f*PI),.105);
   }
   glow(mouth,.649,.629,orange,.438);
  }else{
   u.flame.value.set(...giant.anchor('heart'));
   u.beacon.value=s.result?0:.72;
  }
  if(s.foes.find(v=>v.id==='halo')?.hp){
   const p=giant.anchor('halo');
   for(const side of sides)glow(shift(p,side*.262,-.14,.093),.267,.131,ice,.387+.068*sin(time*4.211));
  }
  if(s.result)return;
  const p=giant.anchor('heart');
  if(s.foes.filter(v=>v.hp).length===1)glow(p,.925,1.016,orange,.497+.098*sin(time*5.8));
 }
 function sickle(s,t,mark,ids){
  const blade=giant.anchor('hammer'),at=tile(s,mark);
  const k=pulse(t,.076,.293,.624,.873),hit=pulse(t,.39,.456,.483,.762);
  for(let i=0;i<3;i++){
   const a=t*18+i*2.091;
   const q=shift(blade,0,0,-.076);
   let prev;
   for(let j=0;j<=12;j++){
    const u=j/12,b=a+1.86*u;
    const v=radial(q,b,.931-.153*u),w=radial(q,b,1.076+.322*u);
    if(prev){
     quad(prev.v,prev.w,w,v,blue,k*.376*(1-u),.15*k*(1-u));
     ray(prev.v,v,.016,ice,k*.782*(1-u),.89,.77);
    }
    prev={v,w};
   }
  }
  flash(blade,.284,ice,k*.937,t*3);
  const cols=ids.map(id=>cell(id).x),left=min(...cols),right=max(...cols);
  for(const [i,id] of ids.entries()){
   const p=tile(s,id);
   const from=p[0]<at[0]?max(1,at[0]-left):max(1,right-at[0]);
   const start=.453+.138*(p[0]-at[0])/from;
   const q=age(t,start,start+.35),pulse=sin(q*PI);
   if(pulse<.002)continue;
   const h=p[1]+.328+sin(i+.8)*.076;
   for(let j=0;j<4;j++){
    const z=p[2]-.137+j*.083,y=h-.306*seed[i+j][1];
    const x=p[0]-.607+q*.694;
    ray([x,y,z],[x+.961,y+.056,z],.081-j*.011,j?blue:ice,pulse*(.528-.071*j),.051);
   }
   shower(p,q,ice,1.027,17,7*i);
  }
  light(blade,ice,.693*k+.138*hit,.237*hit);
 }
 // Each projectile flies to the first cell of its own lane. The fire runs
 // across only the marked squares. Ice leaves a cool vapour plume instead.
 function fire(s,t,mark,ids){
  const source=giant.anchor('censer'),origin=tile(s,mark);
  const heat=pulse(t,.091,.316,.428,.713),splash=pulse(t,.371,.457,.574,.922);
  glow(source,1.147,1.051,red,.442*heat);flash(source,.548,orange,.89*heat,2*t);
  const lanes=new Map();
  for(const id of ids){
   const x=cell(id).x;
   if(!lanes.has(x))lanes.set(x,[]);
   lanes.get(x).push(id);
  }
  for(const [x,list] of lanes){
   const z=cell(list[0]).z;
   const to=list.reduce((a,b)=>Math.abs(cell(a).z-origin[2])<Math.abs(cell(b).z-origin[2])?a:b);
   const end=tile(s,to);
   const path=u=>shift(lerp(source,end,u),.282*sin(u*PI)*Math.sign(x),sin(u*PI)*(1.03+.086*Math.abs(x-z)));
   const f=smooth(.188,.45,t);
   for(let i=0;i<18;i++){
    const a=path(f*i/18),b=path(f*(i+1)/18),w=.076*heat*(.356+.744*i/18);
    ray(a,b,w*2.86,red,.239*heat);ray(a,b,w,orange,.622*heat);ray(a,b,w*.364,honey,.789*heat);
   }
   glow(path(f),.419,.349,orange,.719*heat);
  }
  for(const [i,id] of ids.entries()){
   const p=tile(s,id),[a,b,x,y]=seed[i],c=cell(id);
   const delay=Math.abs(p[2]-origin[2])*.008;
   const f=pulse(t,.376+delay,.46+delay,.579+y*.08,.897+x*.086);
   if(f<.003)continue;
   const vapor=c.kind==='~'||s.ice[id]||s.steam[id]||c.kind==='='&&u.sea.value>.3;
   const color=vapor?ice:orange,scale=.65+.65*b;
   tongue(p,f*scale,.21,t*18+a,a,color,f,vapor);
   tongue(arc(p,a,.194),f*scale*.727,.152,t*24,a+2.01,color,f,vapor);
   glow(shift(p,0,.196),.672,.584,vapor?blue:red,.341*f);
   shower(p,age(t,.417+delay,.941),vapor?ice:honey,.65,6,i*3);
  }
  light(t<.376?source:shift(origin,0,.526),orange,.43*heat+.694*splash,.167*splash);
 }
 function gust(s,t,mark,ids){
  const source=giant.anchor('halo'),end=tile(s,mark);
  const draw=pulse(t,.073,.261,.423,.614),blast=pulse(t,.241,.453,.541,.876);
  for(let j=0;j<6;j++){
   let prev;
   for(let i=0;i<=26;i++){
    const q=i/26,b=q*smooth(.192,.46,t);
    const a=TAU*j/6+4.628*b-8.687*t;
    const base=lerp(source,end,b);
    const p=radial(base,a,mix(1.49,.113,b)+.117*sin(b*6.28),.18*sin(b*PI));
    if(prev)ray(prev,p,.011+.042*draw*(1-b),j%2?white:honey,draw*.414);
    if(i%5===0)husk(p,.106,a,ochre,draw*.814);
    prev=p;
   }
  }
  for(const [i,id] of ids.entries()){
   const p=tile(s,id),v=unit(sub(p,end));
   for(let j=0;j<6;j++){
    const [a,x,b,y,z]=seed[(i*6+j)%seed.length],q=fract(t*3.54+b);
    const center=arc(p,a,x*.44,.114+z*.455);
    const path=u=>shift(add(center,mul(v,u*1.41-.548)),.088*sin(7*u+a),.121*sin(a+4*u));
    const k=sin(q*PI)*blast;
    ray(path(q),path(q-.466),.009+y*.023,j%3?pearl:ice,k*.847,.062,.032);
    husk(path(q),.09+.046*y,a+12.56*q,j%2?honey:ochre,k);
   }
   if(i%3===0)glow(p,.542,.452,honey,.157*blast);
  }
  for(let i=0;i<3;i++){
   const f=age(t,.368+i*.052,.816+i*.054);
   ring(end,.34+2.89*f,.041*(1-f),i?ice:honey,blast*(1-f));
  }
  flash(source,.374,honey,draw*.576,-t);
  light(t<.413?source:end,honey,.561*draw+.436*blast,.113*blast);
 }
 function measure(s,t,mark,ids){
  const source=giant.anchor('heart'),end=tile(s,mark),focus=shift(end,0,.172);
  const draw=pulse(t,.057,.313,.459,.694),blast=pulse(t,.363,.453,.583,.911);
  for(let i=0;i<8;i++){
   const k=i*PI/4+TAU*t;
   let prev;
   for(let j=0;j<=16;j++){
    const f=j/16*smooth(.191,.453,t),a=k+f*2.675;
    const p=radial(lerp(source,focus,f),a,.423*(1-f),.051);
    p[1]+=.664*sin(f*PI);
    if(prev)ray(prev,p,.016+.039*f,i%2?orange:red,draw*.613);
    prev=p;
   }
  }
  flash(source,.534,red,draw,.81*t);
  for(let i=0;i<3;i++)ring(focus,.471+i*.168,.026,orange,.67*draw,.126+i*1.615+t*TAU,4.132);
  for(const [i,id] of ids.entries()){
   const p=tile(s,id),delay=.011*Math.hypot(...sub(p,end));
   const k=pulse(t,.373+delay,.451+delay,.54+delay,.836+delay);
   if(!k)continue;
   const safe=!!s.steam[id]&&!s.light,c=safe?ice:orange;
   const h=(.827+.592*seed[i][1])*k;
   const direction=unit(sub(p,end));
   const v=add(p,mul(direction,-.717));
   const u=add(p,mul(direction,.717));
   for(const sign of sides){
    const q=shift(p,0,h*.419);
    const start=shift(sign===1?v:u,0,.071),tip=shift(p,0,h);
    quad(start,p,tip,q,safe?blue:red,.296*k,.118*k);
    ray(tip,start,.024,c,.829*k,.169);
    ray(q,start,.039,c,k,.128);
   }
   const point=shift(p,0,h*1.293);
   glow(shift(p,0,.217),.74,h,c,.263*k);
   ray(p,point,.049,c,k*.833,.063);
   shower(p,age(t,.414+delay,.941),safe?ice:honey,.867,9,i*5);
  }
  flash(shift(end,0,.604),.701,orange,.743*blast,-t);
  light(t<.366?source:shift(end,0,.628),red,.561*draw+.647*blast,.272*blast);
 }
 function split(id,t){
  const p=point(seats[id]);
  const start=shift(p,0,id==='halo'?3.348:id==='heart'?.614:1.027);
  const c=id==='hammer'?ice:id==='censer'?orange:honey;
  const k=sin(t*PI);
  shower(start,t,c,id==='halo'?2.081:1.481,52);
  flash(start,.648,c,k*(1-t),t*2.4);
  for(let i=0;i<29;i++){
   const [a,x,b,y,z]=seed[i];
   const q=arc(start,a,t*(.884+2.139*x),t*(1.932+2.413*b)-7.013*t*t);
   husk(q,(.056+.087*y)*k,a+t*13.4,metals[i%5],.914);
  }
 }
 function ruin(t){
  const axle=[0,1.688,-3.077],mill=[0,4.168,-4.982];
  const flashAt=pulse(t,.014,.139,.217,.472),blast=pulse(t,.203,.411,.527,.912);
  const f=smooth(.163,.823,t),p=lerp(mill,[0,.212,-5.24],f);
  flash(axle,.784,honey,flashAt,.266*t);
  flash(p,1.261,orange,blast*.837,-.636*t);
  for(let i=0;i<4;i++){
   const k=age(t,.105+i*.08,.749+i*.067);
   ring([0,.098,-4.807],k*(3.429+i*.835),.097*(1-k),i%2?white:ice,blast*(1-k));
  }
  for(const [i,[a,x,b,y,z]] of seed.entries()){
   const q=age(t,.082+b*.269,.77+.227*z);
   if(!q||q===1)continue;
   const origin=shift(mill,(x-.5)*5.109,-2.682*y,-.254);
   const v=arc(origin,a,q*(1.328+3.954*z),q*(2.128+x*5.229)-10.973*q*q);
   const k=sin(q*PI);
   husk(v,(.036+.113*y)*k,a+13*q,metals[i%5],.904);
   if(i%4===0)glow(v,.183,.126,honey,k*.526);
  }
  shower(mill,age(t,.183,.862),honey,2.284,77,9);
  light(p,orange,.65*blast+.42*flashAt,.334*blast);
 }
 return function update(s,e,t,time,reduce,poses,view){
  ink.setup(view||{yaw:0,pitch:.457});
  if(giant.root.parent?.visible!==false)idle(s,reduce?0:time,reduce);
  if(e&&!reduce){
   const kind=e.attack||e.kind,mark=e.mark||(e.origin?e.from:e.to),ids=e.tiles||[];
   if(kind==='ruin')ruin(t);
   if(palette[kind]&&cell(mark)&&ids.length){
    const k=pulse(t,.061,.225,.418,.694);
    if(k>0)for(const id of ids){
     const p=tile(s,id);
     for(const a of sides)for(const b of sides){
      const q=shift(p,.413*a,0,.413*b);
      ray(q,shift(q,-.134*a),.019,palette[kind],.817*k,.39,.39);
      ray(q,shift(q,0,0,-.134*b),.019,palette[kind],.817*k,.39,.39);
     }
    }
    if(kind==='slam')sickle(s,t,mark,ids);
    if(kind==='incense')fire(s,t,mark,ids);
    if(kind==='toll')gust(s,t,mark,ids);
    if(kind==='judgment')measure(s,t,mark,ids);
   }
   if(e.attack&&(e.kind==='parry'||e.kind==='counter')){
    const p=shift(point(e.from),0,.818,-.281),k=pulse(t,.374,.464,.513,.727);
    flash(p,.431,ice,k,1.06);
    ring(p,.478,.02,ice,k,.91,TAU,true);
    if(e.hits.includes(e.attacker)){
     const q=giant.anchor(e.attacker),age=pulse(t,.527,.609,.684,.821);
     ray(p,q,.061,honey,.89*age,.153);flash(q,.371,honey,age,.18);
    }
   }
   for(const id of e.defeated||[])if(seats[id]){
    const f=age(t,e.kind==='counter'||e.kind==='parry'?.61:.458,.988);
    if(f>0&&f<1)split(id,f);
   }
  }
  dust.flush();ink.flush();
 };
}
