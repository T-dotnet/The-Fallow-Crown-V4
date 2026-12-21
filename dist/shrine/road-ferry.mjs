// Three Lanterns. The wake, the gilded prows and the signal fires all ride the
// same water plane as the tactical board, including its reflected camera.
import * as T from './vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,abs,clamp,tint,shift,arc,lerp,
 WOOD,CLOTH,METAL,GLOW,GLAZE,gold,gilt,brass,ink} from './forge.mjs';
import {local,stamp,cord,strut,star,lantern,oak,tassels} from './road-craft.mjs';

const navy='122944',lapis='164374',blue='295990',red='d32d19',madder='891c22',ochre='cc7d35';
const alabaster='fff2d1',sun='ffcc5d',shell='ede2c2',shade='3b1f1b';
const origin=[0,0,0],both=[-1,1];
const band=(m,p,r,h,c=gold,n=8)=>m.rod(p,shift(p,0,h),r,r,c,METAL,n);
const foil=(m,a,b,w,c=gold)=>strut(m,a,b,w,c,METAL,4);

// A sheaf, repeated on the woven sails and on the signal housings.
function sheaf(m,P,w,h,c=gilt){
 const f=(x,y)=>P(x*w,y*h);
 m.quad(f(-.035,0),f(.035,0),f(.024,.87),f(-.024,.87),c,METAL);
 m.quad(f(0,.719),f(.157,.9),f(0,1.08),f(-.157,.9),gilt,METAL);
 for(let i=0;i<3;i++)for(const s of both){
  const y=.124+i*.218,k=1-i*.11;
  m.quad(f(0,y),f(.338*s*k,y+.08),f(.499*s*k,y+.278),f(.219*s*k,y+.18),c,METAL);
 }
}
function swan(m){
 // A curved keel turns into a carved neck, a gilded mane and a narrow head.
 const profile=[[1.24,.235,.192],[1.56,.663,.179],[1.655,.911,.139],[1.605,1.096,.113],
  [1.507,1.264,.081],[1.514,1.394,.082],[1.598,1.493,.09],[1.669,1.495,.102]];
 const path=profile.map(([x,y])=>[x,y,0]);
 m.tube(path,profile.map(([x,y,k])=>k),shell,GLAZE,8);
 m.tube(profile.map(([x,y,k])=>[x-.93*k,y+.015,0]),[.086,.092,.057,.047,.03,.044,.047,.034],gold,METAL,5);
 m.oval([1.66,1.492,0],[.159,.127,.108],alabaster,GLAZE,9,5);
 m.rod([1.752,1.488,0],[1.928,1.403,0],.083,.015,ochre,METAL,7);
 m.rod([1.755,1.484,0],[1.793,1.469,0],.086,.07,ink,GLAZE,7);
 band(m,[1.507,1.278,0],.094,.042);
 for(const s of both){
  m.oval([1.723,1.524,.092*s],[.032,.03,.015],ink,GLAZE,6,3);
  m.oval([1.735,1.531,.107*s],[.009,.009,.006],gilt,GLOW,5,2);
  // Overlapping quills sweep back from the breast onto the gunwales.
  for(let i=0;i<5;i++){
   const h=i*.046,k=.89-.096*i;
   const a=[1.525,.477+h,.174*s],b=[1.22,.49+h,.318*s];
   const d=[k,.758+h,.441*s],e=[1.283,.571+h,.298*s];
   m.quad(a,b,d,e,i%2?gilt:shell,i%2?METAL:GLAZE);
  }
 }
 for(let i=-1;i<=1;i++)m.rod([1.626+i*.056,1.58,0],[1.598+i*.087,1.695-.046*abs(i),0],.038,.003,gilt,METAL,5);
}
function hull(m,r){
 const n=20;
 const P=(u,y,v)=>[u*1.541,y+.353*u**4,v*(.455-.171*u*u-.248*u**6)];
 for(const s of both){
  const stripes=[[-.169,.398],[.011,.716],[.112,.84],[.177,.884],[.352,1],[.384,1.02],[.437,1.02],[.459,.88],[.121,.76]];
  const rows=stripes.map(([y,w])=>Array.from({length:n+1},(_,i)=>P(i*2/n-1,y,w*s)));
  for(let i=0;i<rows.length-1;i++){
   const c=[shade,'88351b',gold,ochre,brass,lapis,gilt,'8f4524'][i];
   m.join(rows[i],rows[i+1],()=>tint(c,r(.89,1.087)),[2,4,6].includes(i)?METAL:i===5?GLAZE:WOOD,false);
  }
  m.tube(rows[6],.021,gilt,METAL,4);
  // Quartered shields hang on the outside of the hull.
  for(let i=-3;i<=2;i++){
   const u=i*.165,a=P(u,.328,1.033*s),b=shift(a,0,0,.041*s);
   m.rod(a,b,.129,.135,gold,METAL,10);
   m.rod(b,shift(b,0,0,.01*s),.107,.11,i%2?red:lapis,GLAZE,9);
   star(m,shift(b,0,0,.012*s),.087,gilt,i%2?6:8);
  }
 }
 for(let i=-6;i<=6;i++){
  const u=i*.14,[x,y,w]=P(u,.15,.78);
  m.box([x,y,0],[.211,.045,w*2],r.pick(oak),WOOD);
  if(i%2)m.box([x,y+.176,0],[.149,.058,w*2.35],ochre,WOOD);
 }
 m.tube([[-1.385,.37,0],[-1.55,.751,0],[-1.64,.948,0],[-1.58,1.079,0],[-1.476,1.102,0],[-1.423,1.032,0],[-1.47,1.001,0]],
  [.132,.092,.067,.053,.043,.039,.034],gold,METAL,6,true);
 swan(m);
}

// The square sail is cut in narrow, separate gores. All ornament is projected
// onto the same bellied surface, so it remains stitched in place as it fills.
function sail(m,r,reverse){
 const P=(u,v,d=0)=>{
  const edge=sin(PI*v);
  // The reinforced medallion flattens the fine pleats beneath it.
  const pleat=clamp(7.5*(u*u+3.16*(v-.493)**2-.144));
  return [u*(1.021+.155*v-.06*edge),2.819-1.865*v+.172*v*v*(1-u*u)-.062*(1-u*u),
   .044+.119*v+(.125+.198*(1-u*u))*edge+.032*pleat*sin(9*PI*u+.35*v)*(.12+edge)+d];
 };
 const n=9,w=2/n;
 for(let i=0;i<n;i++)for(let j=0;j<8;j++){
  const base=(i%2===0)!==reverse?(i%4?red:'ef4827'):(i%4===1?lapis:blue);
  for(let h=0;h<3;h++){
   const a=-1+w*(i+h/3),b=a+w/3,u=j/8,v=u+.125;
   m.quad(P(a,u),P(b,u),P(b,v),P(a,v),tint(base,[.849,1.029,.938][h]),CLOTH);
  }
 }
 for(let i=0;i<=n;i++){
  const x=i*w-1;
  const path=Array.from({length:9},(_,j)=>P(x,j/8,.007));
  m.tube(path,i===0||i===n?.019:.008,gilt,METAL,3);
 }
 for(let i=0;i<27;i++){
  const a=2*i/27-1,b=a+2/27;
  for(const [v,t,c] of [[.016,.031,gilt],[.044,.086,navy],[.086,.102,gold],[.898,.917,gilt],[.917,.961,navy],[.961,.979,gold]]){
   m.quad(P(a,v,.013),P(b,v,.013),P(b,t,.013),P(a,t,.013),c,c===navy?CLOTH:METAL);
  }
  m.tri(P(a,.992),P(b,.992),shift(P((a+b)*.5,1),0,-r(.022,.096)),i%2?gilt:gold,METAL);
 }
 // An enamel medallion sewn to the central three panels.
 const circle=size=>Array.from({length:32},(_,i)=>P(.378*size*cos(i*TAU/32),.493+.211*size*sin(i*TAU/32),.047));
 const edge=circle(.914),inner=circle(.478);
 m.join(circle(1),edge,gilt,METAL);m.join(edge,inner,navy,CLOTH);
 m.fan(inner,navy,CLOTH,P(0,.493,.05));
 sheaf(m,(x,y)=>P(x,.632-y,.097),.328,.261);
 for(const s of both)for(let j=0;j<2;j++){
  const u=s*(j*2+2)*w;
  const p=P(u,.513,.09);
  star(m,p,j?.104:.142,gilt,8);
 }
}
function vessel(m,r,canvas,angle){
 hull(m,r);
 if(canvas){
  const q=local(origin,angle);
  m.rod([0,.148,0],[0,3.126,0],.066,.034,oak[1],WOOD,8);
  for(const y of [.473,.545,2.875,3.003])band(m,[0,y,0],y<1?.071:.053,.052);
  m.rod([0,3.056,0],[0,3.28,0],.097,.001,gilt,METAL,6);
  for(const [y,z,d] of [[2.818,.027,1.161],[.942,.119,1.246]]){
   strut(m,q(-d,y,z),q(d,y,z),.033,oak[1],WOOD,7);
   for(const s of both)foil(m,q(d*s,y,z),q((d+.062)*s,y,z),.044,gilt);
  }
  for(const s of both){
   cord(m,q(0,3.041),q(s*1.064,2.816,.034),.012,.077);
   cord(m,[s*1.388,.715,0],[0,3.06,0],.012,.083,'d8a85f');
   cord(m,[s*1.402,.746,.028],q(s*1.122,.971,.154),.013,.106,gold);
  }
  const f=(i,y)=>[-.133*i,3.019+.061*sin(i*1.119)+y,.068*cos(.789*i)];
  for(let i=0;i<6;i++)m.quad(f(i,0),f(i,.164),f(i+1,i===5?.031:.164),f(i+1,0),i===1?gilt:red,CLOTH);
 }else{
  lantern(m,[-1.202,.511,0],.94,true,navy);
  for(const e of both)for(const d of both){
   const a=[d*.376,.486,.11*e],b=[d*.376-.574,.044,.859*e];
   strut(m,a,b,.023,ochre,WOOD);
   m.rod(lerp(a,b,.789),b,.055,.092,'a5522c',WOOD,5);
  }
 }
}
function boat(ctx,p,k,yaw,angle,phase,name){
 const {r,prop,animate,art}=ctx,canvas=angle!=null;
 const carrier=prop(shift(p,0,k*(canvas?1.57:.47)),1.057*k,m=>vessel(m,r,canvas,angle));
 carrier.name=name;carrier.position.set(...p);carrier.scale.setScalar(k);carrier.rotation.order='YXZ';
 let linen,rest,frame=-1;
 if(canvas){
  const cloth=new Forge();sail(cloth,r,phase>2);
  const object=cloth.bake(carrier,art.paint);
  object.rotation.y=angle;object.name='Brocade sail';object.geometry.boundingSphere.radius+=.2;
  linen=object.geometry.attributes.position;rest=linen.array.slice();
 }
 let winAt=null;
 animate((t,v,reduce,state)=>{
  const now=reduce?.41:t,wave=now*1.48+phase,sea=art.u.sea?.value||0;
  if(state?.result==='win')winAt??=t;
  else winAt=null;
  const approach=winAt===null?0:reduce?1:clamp((t-winAt)*.52);
  carrier.position.set(p[0]+.046*sin(wave*.438),sea+p[1]+.042*sin(wave),p[2]+.051*cos(.653*wave)+approach*approach*(canvas?.229:.097));
  carrier.rotation.set(.029*cos(1.235*wave),yaw+.017*sin(wave*.51),.019*sin(wave*.887),'YXZ');
  if(!canvas||!carrier.visible)return;
  const f=Math.floor(now*18);
  if(frame===f)return;
  frame=f;
  const x=f*.107+phase;
  for(let i=0;i<rest.length;i+=3){
   const u=rest[i],v=rest[i+1],b=clamp((v-.936)*(2.829-v)*1.25);
   linen.array[i+2]=rest[i+2]+b*(.066*sin(x+u*1.077)+.031*sin(1.831*x+u*4.68-v));
  }
  linen.needsUpdate=true;
 });
 return carrier;
}

// A shore light has a flared timber footing, a six-sided enamel reliquary
// and an open brass cage. The curved eaves are visible even from overhead.
function beacon(m,goal){
 const polish=goal?madder:lapis;
 const n=6,A=PI/6;
 m.lathe(origin,[[0,.437],[.136,.439],[.203,.387],[.31,.329],[1.281,.249],[1.344,.384],[1.414,.45]],
  (j,i)=>[navy,brass,gold,i%2?tint(polish,.81):polish,brass,gilt][j],GLAZE,n,A);
 band(m,[0,.134,0],.415,.064,gold,10);
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  const P=local(origin,a);
  foil(m,P(.17,.24,.286),P(.126,1.288,.216),.024,gilt);
  sheaf(m,(x,y)=>P(x,.409+y,.297-y*.066),.224,.627);
  foil(m,P(.152,1.093,.218),P(.232,1.476,.397),.036);
 }
 band(m,[0,1.377,0],.476,.083,brass,12);
 band(m,[0,1.459,0],.488,.039,gilt,12);
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  const p=local(origin,a);
  m.rod(p(.208,1.484,.364),p(.208,2.44,.364),.042,.031,brass,METAL,5);
  for(const s of both){
   foil(m,p(.202*s,2.143,.366),p(.126*s,2.293,.366),.019);
   foil(m,p(.126*s,2.293,.366),p(0,2.342,.366),.019,gilt);
   foil(m,p(0,1.63,.37),p(.204*s,1.817,.37),.012,brass);
  }
  stamp(m,p(0,1.634,.379),a,.116,b=>star(b,origin,1,gold,6));
  band(m,p(.208,2.279,.364),.053,.091,gold,6);
 }
 band(m,[0,2.386,0],.467,.061,gilt,12);
 const profile=[[2.431,.432],[2.484,.623],[2.524,.608],[2.628,.467],[2.834,.356],[2.919,.213],[3.082,.071]];
 m.lathe(origin,profile,(j,i)=>j<2?j?gilt:brass:(i%4<2?polish:goal?'b92d1d':blue),GLAZE,12,A);
 for(let i=0;i<12;i++){
  const a=i*TAU/12+A;
  m.tube(profile.slice(1).map(([h,k])=>arc(origin,a,k+.004,h)),i%2?.014:.023,gilt,METAL,4);
  if(i%2===0)m.rod(arc(origin,a,.589,2.48),arc(origin,a,.621,2.304),.036,.003,gilt,METAL,5);
 }
 band(m,[0,2.5,0],.621,.037,gold,12);
 band(m,[0,3.027,0],.111,.087,gold);
 m.oval([0,3.139,0],[.094,.109,.094],gilt,METAL,7,4);
 foil(m,[0,3.178,0],[0,3.693,0],.031);
 foil(m,[-.167,3.483,0],[.167,3.483,0],.028,gilt);
 foil(m,[-.104,3.597,0],[.104,3.597,0],.019,gilt);
}
function landing(m,r,p){
 const P=local(p);
 for(let i=-2;i<=2;i++){
  m.box(P(.197*i,-.069),[.19,.137,.968],r.pick(oak),WOOD);
  for(const s of both)m.box(P(.197*i,.004,.37*s),[.023,.014,.026],gilt,METAL);
 }
 for(const s of both){
  m.box(P(0,-.139,.438*s),[1.074,.159,.079],ochre,WOOD);
  for(const d of both){
   const q=P(.411*d,.021,.411*s);
   m.rod([q[0],-.39,q[2]],q,.107,.079,r.pick(oak),WOOD,6);
   band(m,shift(q,0,-.181),.098,.041,brass,6);
   band(m,q,.09,.04,gold,6);
  }
 }
}
function tower(ctx,lights,id,p,k){
 const {base,r,prop,animate,art}=ctx,goal=id===ctx.board.goal;
 landing(base,r,p);
 if(id===ctx.board.lanterns[1]){
  for(let i=0;i<4;i++)base.box(shift(p,.222,-.083,.581+.168*i),[.627,.112,.159],r.pick(oak),WOOD);
  for(const s of both)base.box(shift(p,.222+s*.257,-.169,.817),[.049,.091,.93],brass,WOOD);
 }
 const P=(x,y,z)=>shift(p,x*k,y*k,z*k);
 if(goal)for(let i=0;i<4;i++)base.box(shift(p,.176+i*.109,-.096,.224+i*.114),[.676,.098,.155],r.pick(oak),WOOD,.765);
 const stand=prop(P(0,1.787,0),k*.392,m=>stamp(m,p,0,k,b=>beacon(b,goal)));
 stand.name='Shore light '+id;
 const faces=new Forge();
 const bell=[[1.471,.311],[1.562,.369],[2.289,.369],[2.412,.275]];
 faces.lathe(origin,bell,(j,i)=>j===1?i%2?sun:'ffe290':'f77b1b',GLOW,6,PI/6);
 const lit=faces.bake(stand,art.paint,p);lit.scale.setScalar(k);lit.name='Fire at '+id;
 const light={p:P(0,1.939,0),k:k*1.387,owner:stand,power:goal?0:1};
 lights.push(light);
 if(goal){
  const dull=new Forge();
  dull.lathe(origin,bell,(j,i)=>i%2?'254674':'33749a',GLAZE,6,PI/6);
  const lens=dull.bake(stand,art.paint,p);
  lens.scale.setScalar(k);lens.name='Unlit blue panes';
  let litAt=null;
  animate((t,v,reduce,state)=>{
   const win=state?.result==='win';
   if(!win)litAt=null;else litAt??=t;
   const f=!win?0:reduce?1:clamp((t-litAt)*2.71);
   light.power=f*(2-f)+.55*sin(f*PI);
   lens.visible=!win;lit.visible=win;
   lit.scale.x=lit.scale.z=k*(.87+.13*light.power);
  });
 }
 return {stand,at:P(0,1.421,0),p};
}
function post(ctx,p,h){
 const {r,prop}=ctx;
 const q=shift(p,0,h);
 const mesh=prop(shift(p,0,h*.53),.179,m=>{
  m.rod(shift(p,0,-.341),q,.114,.057,r.pick(oak),WOOD,8);
  band(m,q,.08,.063,gold);
  for(const y of [.27,.333,.397,h-.21,h-.133])band(m,shift(p,0,y),y<1?.112:.072,.043,'ba8e56');
  m.rod(shift(q,0,.056),shift(q,0,.282),.078,.003,gilt,METAL,6);
 });
 return {at:q,stand:mesh};
}
// The side landings sit below the jetty. A few wet casks, the weighted
// edge of a fishing net and a coil of rope mark them as working wharves.
function stores(ctx,lights,p,a){
 const {base:m,r}=ctx,P=local(p,a);
 landing(m,r,p);
 const c=P(-.164,0,-.139);
 m.lathe(c,[[0,.184],[.071,.216],[.245,.23],[.408,.214],[.479,.187]],(j,i)=>i%2?ochre:'a6562c',WOOD,10,a);
 for(const [h,w] of [[.031,.211],[.204,.236],[.391,.221],[.452,.211]])band(m,shift(c,0,h),w,.023,h>.4?gold:brass,10);
 for(let i=0;i<3;i++)m.box(shift(c,.103*(i-1),.483),[.096,.013,i===1?.342:.271],r.pick(oak),WOOD);
 const rope=P(.206,.031,.18);
 for(let i=0;i<3;i++)m.ring(shift(rope,0,i*.014),.047*i+.023,.047*i+.069,'c38746',CLOTH,12);
 const q=P(.252,.021,-.228);
 lantern(m,q,.771,true,madder);
 lights.push({p:shift(q,0,.191),k:.678,owner:ctx.art.solids,power:.79});
 const net=(u,v)=>P(.783*(u-.5),.016-.284*v-.111*sin(PI*u),.511+.067*sin(u*7)+v*.057);
 for(let i=0;i<8;i++){
  const u=i/8,v=u+.125;
  for(const [s,t] of [[u,v],[v,u]])strut(m,net(s,0),net(t,1),.006,'ba9058',CLOTH,3);
  if(i%2===0)m.oval(net(u,1),[.021,.067,.034],brass,METAL,5,2);
 }
 tassels(m,r,P(.341,.011,.448),.344,['d15831','d9973d','9e251d'],3,a);
}
// Hiding either anchor hides the entire span on a close-up.
function festoon(ctx,lights,a,b,count,sag){
 const {art,animate}=ctx;
 const P=u=>shift(lerp(a.at,b.at,u),0,-sin(u*PI)*sag);
 const m=new Forge();
 cord(m,a.at,b.at,.019,sag,brass,METAL);
 for(let i=1;i<=count;i++){
  const t=i/(count+1),q=P(t),k=i%2?.728:.543;
  const p=shift(q,0,-.081-.457*k);
  foil(m,q,shift(p,0,k*.46),.012);
  lantern(m,p,k,true,i%2?red:lapis);
  lights.push({p:shift(p,0,k*.211),k:k*.715,owner:a.stand,other:b.stand,power:.91});
 }
 const strand=m.bake(a.stand,art.paint);strand.name='Lantern chain';
 animate(()=>strand.visible=b.stand.visible);
}

function lamplight(ctx,lights){
 // One transparent draw for every source. The panes also contribute to the
 // mirrored world pass, while the small haloes fall off above the water.
 const pos=[],rays=[],index=[],color=[];
 for(const {p,k} of lights){
  const q=pos.length/3;
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   pos.push(...p);rays.push(a,b,k,q*.286);color.push(1);
  }
  index.push(q,q+1,q+2,q,q+2,q+3);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('ray',new T.Float32BufferAttribute(rays,4));
 geo.setAttribute('amount',new T.Float32BufferAttribute(color,1));
 geo.setIndex(index);
 const clock={value:0};
 const mat=new T.ShaderMaterial({
  uniforms:{clock},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   attribute vec4 ray;
   attribute float amount;
   varying vec2 uv0;
   varying float power;
   uniform float clock;
   void main(){
    vec4 p=viewMatrix*vec4(position,1.);
    float a=sin(ray.w+clock*4.76)*.08+.063*sin(ray.w*1.31+clock*7.26);
    uv0=ray.xy;
    power=amount*(.866+a);
    p.xy+=uv0*ray.z*(1.+a);
    p.z+=.366*ray.z;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 uv0;
   varying float power;
   void main(){
    float f=max(0.,1.-length(uv0));
    vec3 c=mix(vec3(.94,.222,.036),vec3(1.,.839,.327),f*f);
    gl_FragColor=vec4(c,power*f*f*.815);
   }`
 });
 const glow=new T.Mesh(geo,mat);glow.frustumCulled=false;glow.renderOrder=5;
 ctx.art.hidden.add(glow);glow.name='Ninth bell · amber bloom';
 const power=geo.attributes.amount;
 ctx.animate((t,v,reduce)=>{
  clock.value=reduce?.7:t;
  let changed=false;
  for(let i=0;i<lights.length;i++){
   const l=lights[i],a=Math.fround(l.owner.visible&&l.other?.visible!==false?l.power:0);
   if(power.array[i*4]===a)continue;
   power.array.fill(a,i*4,i*4+4);changed=true;
  }
  if(changed)power.needsUpdate=true;
 });
}
// Thin silver banks drift across the outer water. The horizon fades but
// the central board stays clear and the silhouettes keep their hard edges.
function riverFog(ctx){
 const centers=[],bands=[],indices=[];
 for(const [x,z,width,height] of [
  [-4,-5.7,4.71,.97],[2,-5.81,4.07,.842],[6.54,-2.61,2.77,.676],
  [-6.19,-.46,2.61,.564],[5.3,4.48,2.69,.526],[-2.8,5.08,3.21,.398],[1.33,5.22,2.311,.36]
 ]){
  const i=centers.length/3;
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   centers.push(x,.134,z);bands.push(a,b,width,height);
  }
  indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 const geometry=new T.BufferGeometry(),clock={value:0};
 geometry.setAttribute('position',new T.Float32BufferAttribute(centers,3));
 geometry.setAttribute('sheet',new T.Float32BufferAttribute(bands,4));geometry.setIndex(indices);
 const material=new T.ShaderMaterial({
  uniforms:{clock,sea:ctx.art.u.sea||{value:0},grain:ctx.art.u.grain||{value:null}},
  transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec4 sheet;
   uniform float clock,sea;
   varying vec2 q,flow;
   void main(){
    vec3 c=position;
    c.y+=sea;
    vec4 p=viewMatrix*vec4(c,1.);
    q=sheet.xy;
    flow=q*.47+position.xz-.023*clock*vec2(1.,.017);
    p.xy+=q*sheet.zw+vec2(.31*sin(.32*clock+c.z),.067*cos(clock*.73+c.x));
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform sampler2D grain;
   varying vec2 q,flow;
   void main(){
    vec3 cloud=texture2D(grain,flow*.279).rgb;
    vec3 lace=texture2D(grain,flow*.879+.093*cloud.r).rgb;
    float u=1.-smoothstep(.07,1.,length(q+.268*(cloud.xy-.5)));
    float f=smoothstep(.259,.731,.7*cloud.g+.3*lace.x);
    gl_FragColor=vec4(vec3(.481,.678,.771),u*u*(.096+.312*f));
   }`
 });
 const mist=new T.Mesh(geometry,material);
 mist.name='Mist on the river';mist.renderOrder=2;mist.frustumCulled=false;
 ctx.art.hidden.add(mist);
 ctx.animate((t,view,reduce)=>{clock.value=reduce?.7:t;mist.visible=view.span>6.05});
}
export function ferry(ctx){
 const lights=[];
 const [first,second,third]=ctx.board.lanterns;
 const p1=tower(ctx,lights,first,shift(ctx.board.point(first),1.983,.022,-.179),.887);
 const p2=tower(ctx,lights,second,shift(ctx.board.point(second),-.343,.012,-1.617),.831);
 const p3=tower(ctx,lights,third,shift(ctx.board.point(third),-.741,.038,-.952),1.087);
 const west=post(ctx,[-5.864,.03,-.475],1.946);
 const east=post(ctx,[4.883,.026,-1.445],2.261);
 const north=post(ctx,[4.473,.019,-2.962],2.715);
 festoon(ctx,lights,p3,west,4,.361);
 festoon(ctx,lights,p2,north,5,.336);
 festoon(ctx,lights,east,p1,5,.352);
 boat(ctx,[-2.462,.015,-4.091],1.175,-.064,-.096,.714,'The Red Sister');
 boat(ctx,[2.536,.014,-4.372],.911,.196,-.521,3.656,'The Pilgrim');
 boat(ctx,[-5.959,.014,1.515],.886,-1.426,.917,1.455,'The Gold Wing');
 boat(ctx,[5.599,.015,-.384],.726,-1.649,null,2.916,'Signal skiff');
 boat(ctx,[-3.763,.018,3.556],.711,-.739,null,4.194,'Rescue skiff');
 stores(ctx,lights,[-.031,.367,4.156],0);
 stores(ctx,lights,[4.073,.367,4.078],PI*.5);
 stores(ctx,lights,[-4.174,.367,-.013],-PI*.5);
 lamplight(ctx,lights);
 if(!ctx.art.diorama)riverFog(ctx);
}
