// The enamel works and the high sluice. Each roof, furnace and machine
// stands outside the walks so the board can turn all the way around.
import * as T from './vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,min,max,shift,arc,lerp,tint,STONE,METAL,GLOW,WOOD,GLAZE,FOAM,
 gold,gilt,brass,ivory,ink} from './forge.mjs';
import {arch,basalt,chalk,oak,copper,slab,crag,star,crown,stamp,local,ray,strut,
 pillar,lantern,cord,pennon,tassels} from './road-craft.mjs';

const blue='164668',azure='237c9a',lagoon='226468',vermilion='b32915',wine='691919';
const amber='ffb32f',hot='ffe77b',earth='8a3c21';
const redTiles=['89241b','ce4324','9c2117','bc3619','ae2a21','da551f'];
const blueTiles=['13395a','196383','1a4a70','163753','277ca1','134c6c'];
const signs=[-1,1];
const origin=[0,0,0];
const rim=(m,p,h,r,w,c=gold,n=16)=>m.lathe(p,[[h,r-w*.48],[h+w*.27,r],[h+w*.78,r],[h+w,r-w*.34]],(j,i)=>j===1?i%4?c:gilt:brass,METAL,n,0,0,null,false);
const disc=(m,p,r,d,c,mat=METAL,n=20)=>m.rod(shift(p,0,0,-d),p,r,r,c,mat,n);
const bezel=(m,p,ri,ro,c=gold,n=28)=>m.ring(p,ri,ro,c,METAL,n,'xy');

// Alternating pieces of blue enamel and fire-gilt copper set into each neck.
function brocade(m,p,h,r,k,n=12){
 for(let i=0;i<n;i++){
  const a=i*TAU/n,b=PI/n;
  const P=(u,y,v=.01)=>arc(p,a+u*b,r+v,h+k*y);
  m.quad(P(-1,.5),P(0,.01),P(1,.5),P(0,.99),i%2?gold:gilt,METAL);
  m.quad(P(-.65,.5,.021),P(0,.18,.021),P(.65,.5,.021),P(0,.82,.021),i%3?blue:vermilion,GLAZE);
  m.tri(P(-.18,.45,.024),P(.18,.45,.024),P(0,.65,.024),gilt,METAL);
 }
}
function stepPier(m,r,p,w,d,topColor){
 const [x,y,z]=p;
 for(let j=0;j<5;j++){
  const t=(j+1)/5;
  slab(m,r,[x,y*t-.14,z],w*(1.16-.17*t),d*(1.16-.17*t),y/5+.19,r.pick(basalt),0,.085);
 }
 slab(m,r,p,w+.12,d+.12,.188,topColor);
}
function enamelPot(m,r,p,k){
 const c=r.pick([azure,earth,'155574',blue,ivory,lagoon]);
 stamp(m,p,r(0,TAU),k,b=>{
  b.lathe(origin,[[0,.106],[.06,.124],[.13,.185],[.27,.207],[.345,.174],[.386,.09],[.426,.087],[.435,.12]],
   (j,i)=>j===3||j===6?gold:tint(c,i%4===0?.85:1),GLAZE,9,0,.41);
  b.ring([0,.439,0],.001,.098,ink,GLAZE,10);
  for(const s of signs)b.tube([[.12*s,.36,0],[.211*s,.399,0],[.257*s,.327,0],[.19*s,.243,0]],.02,brass,METAL,5);
 });
}
function torchShape(m,r,p,h,w){
 for(let j=0;j<7;j++){
  const a=j*TAU/7,b=arc(p,a,j?w*.54:0),s=w*(j?.424:.549),k=h*(j?r(.37,.87):1);
  m.lathe(b,[[0,s*.65],[.17*k,s],[.4*k,s*.72],[.6*k,s*.55],[.813*k,s*.278],[k,.001]],
   i=>(j?['ff9714','ff6a0a','f3480c','fa5b09','e02b09']:['fff2aa','ffe65b','ffd02d','ff8621','fc5a11'])[i],
   GLOW,5,a,0,(q,u,i,l)=>shift(q,.079*sin(l*1.51+a)*k+.143*q[1],0,.119*q[1]*cos(a+l*.97)),false);
 }
}
// Light is painted directly into the two hearths. The hot gas bends towards
// the upper flue, while sparks leave the chimney on a separate rising arc.
function flames(ctx,parent,sources,heat){
 const m=new Forge(),ranges=[];
 for(const [p,h,w] of sources){
  const i=m.pos.length;
  torchShape(m,ctx.r,p,h,w);
  ranges.push({i,end:m.pos.length,p,h,phase:ctx.r(.1,6.1)});
 }
 const obj=m.bake(parent,ctx.art.paint),pos=obj.geometry.attributes.position,rest=pos.array.slice();
 obj.name='Draft in the kiln';obj.geometry.boundingSphere.radius+=.35;
 let frame=-1,previousHeat=0;
 ctx.animate((t,view,reduce)=>{
  obj.visible=heat.value>.025;
  if(!parent.visible||!obj.visible)return;
  const next=reduce?0:Math.floor(t*24);
  if(next===frame&&previousHeat===heat.value)return;
  frame=next;previousHeat=heat.value;
  for(const {i,end,p,h,phase} of ranges){
   const q=frame*.32+phase,w1=sin(q),w2=sin(q*.71+.82),w3=sin(q*1.43);
   for(let j=i;j<end;j+=3){
    const y=rest[j+1]-p[1],f=y/h,x=rest[j]-p[0],z=rest[j+2]-p[2];
    pos.array[j]=rest[j]+y*(.18*w1*f-.098*w2+x*w3+.119*sin(f*6+q));
    pos.array[j+1]=p[1]+heat.value*y*(1+.147*w2+.102*w3+.65*x*w1);
    pos.array[j+2]=rest[j+2]+y*(.073*w3+z*w1*.49);
   }
  }
  pos.needsUpdate=true;
 });
}

// One transparent draw per independently culled landmark. The sparks are
// projected after their 3D flight, so they remain visible during a full orbit.
function radiance(ctx,parent,lights,heat={value:1}){
 const positions=[],params=[],quad=[],colors=[],index=[];
 for(const [p,k,isFire=false] of lights){
  for(let i=0;i<(isFire?26:1);i++){
   const j=positions.length/3,phase=ctx.r(0,TAU),size=ctx.r(.48,1);
   for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    positions.push(...p);params.push(k,i?1:0,phase,size);quad.push(x,y);
    colors.push(...(i?[1,.61,.09]:isFire?[1,.377,.027]:[1,.631,.19]));
   }
   index.push(j,j+1,j+2,j,j+2,j+3);
  }
 }
 const geo=new T.BufferGeometry(),clock={value:0};
 for(const [name,data,size] of [['position',positions,3],['details',params,4],['corner',quad,2],['fire',colors,3]])
  geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
 geo.setIndex(index);
 const mat=new T.ShaderMaterial({
  uniforms:{clock,heat},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   uniform float clock,heat;
   attribute vec4 details;
   attribute vec2 corner;
   attribute vec3 fire;
   varying vec2 uv0;
   varying vec4 light;
   void main(){
    vec3 p=position;
    float k=details.x,q=details.z,a=details.w,t=clock;
    float pulse=sin(q+8.5*t)*.11+.084*sin(q*2.+t*11.7);
    vec2 w=vec2(k*(1.+pulse));
    light=vec4(fire,.56+pulse);
    uv0=corner;
    if(details.y>.5){
     float f=fract(t*(.45+a*.47)+q);
     float spin=q+t*3.;
     p+=k*vec3(sin(spin)*a*.35+.48*f*f,f*1.54,cos(spin)*.31*a);
     float shine=4.*f*(1.-f);
     w=k*a*shine*vec2(.032,.068);
     light=vec4(fire,shine);
    }
    light.a*=heat;
    vec4 v=viewMatrix*vec4(p,1.);
    v.xy+=corner*w;
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`
   varying vec2 uv0;
   varying vec4 light;
   void main(){
    float f=max(0.,1.-length(uv0));
    gl_FragColor=vec4(light.rgb,light.a*f*f);
   }`
 });
 const glow=new T.Mesh(geo,mat);glow.frustumCulled=false;glow.renderOrder=5;
 glow.name='Lamplight and rising gold';ctx.art.hidden.add(glow);
 ctx.animate((t,v,reduce)=>{clock.value=reduce?.7:t;glow.visible=parent.visible});
}
function furnace(m,r,cool){
 // Bellied hand-laid courses draw in below the drum, then flare at its lip.
 const pigment=cool?blueTiles:redTiles;
 m.lathe(origin,[[0,1.02],[.13,1.06],[.24,1],[.98,.97],[1.16,.906],[1.38,.726],[1.56,.506],[1.95,.418],[2.13,.446]],
  (j,i)=>j<2?r.pick(copper):j===4?r.pick(blueTiles):r.pick(pigment),GLAZE,18,-PI/18,.19);
 for(const [h,radius,k,c] of [[.139,1.063,.079,brass],[.256,1.027,.058,gold],[1.041,.992,.058],
  [1.328,.801,.048],[1.536,.548,.069],[1.892,.484,.048],[2.087,.537,.11]])rim(m,origin,h,radius,k,c,18);
 brocade(m,origin,1.606,.475,.25,12);
 for(let i=0;i<18;i++){
  const a=i*TAU/18;
  const A=arc(origin,a,.99,.97),B=arc(origin,a,.526,1.547);
  m.tube([A,arc(origin,a,.921,1.17),arc(origin,a,.751,1.375),B],i%3?.015:.026,i%3?brass:gold,METAL,4);
  if(i>=2&&i<=16){
   strut(m,arc(origin,a,1.006,.252),A,.021,i%3?brass:gold);
   const p=arc(origin,a+.164,1.001,.654);
   stamp(m,p,a+.164,.131,b=>star(b,origin,1,i%2?gilt:gold,6));
  }
  m.tri(arc(origin,a-.114,.486,2.185),arc(origin,a+.114,.486,2.185),arc(origin,a,.502,2.288),gilt,METAL);
  const c=arc(origin,a,.362,2.197);
  m.oval(c,[.06,.029,.067],i%4?'b82d13':'482622',i%4?GLOW:STONE,5,3);
  if(i>=2&&i<=16&&i%2===0)stamp(m,arc(origin,a,.806,1.291),a,.091,b=>star(b,origin,1,gilt,4));
 }
 m.ring([0,2.195,0],.001,.44,'d6430d',GLOW,18);
 const p=[0,.627,1.025];
 // Hollow-looking small firebox, lined in firebrick, with a forged grille.
 for(const [w,z,c] of [[.441,1.027,'41171a'],[.359,1.046,'e63210'],[.273,1.061,'ff8b16']]){
  m.box([0,.402,z],[2*w,.46,.026],c,z>1.04?GLOW:STONE);
  m.ring([0,.63,z+.014],.001,w,c,z>1.04?GLOW:STONE,17,'xy',0,PI);
 }
 arch(m,r,shift(p,0,0,.065),.379,.553,0,PI,.22,copper,METAL,13);
 arch(m,r,shift(p,0,0,.079),.369,.398,0,PI,.245,gilt,METAL,17);
 for(const side of signs){
  const x=.476*side;
  m.box([x,.392,.936],[.163,.517,.29],r.pick(copper),METAL);
  m.box([x,.566,.965],[.204,.074,.29],gold,METAL);
 }
 for(let i=-2;i<=2;i++){
  const x=i*.124;
  strut(m,[x,.212,1.174],[x,.63+Math.sqrt(.375*.375-x*x),1.174],.022,'5c382c',METAL,5);
 }
 strut(m,[-.365,.443,1.17],[.365,.443,1.17],.026,brass);
 star(m,[0,1.149,1.137],.129,gilt,8);
 m.box([0,.163,1.066],[1.27,.113,.436],earth);
}
function kilnSeal(ctx,id,s){
 const {r,prop,board,animate,art}=ctx;
 const p=shift(board.point(id),.843*s,.005,-.817),yaw=-s*.217;
 const P=local(p,yaw),pivot=P(0,.816);
 const carrier=prop(P(0,.5),.355,m=>{
  stepPier(m,r,p,.567,.54,'ad7d56');
  m.lathe(p,[[0,.276],[.084,.302],[.139,.214],[.308,.155],[.412,.218]],i=>i%2?gold:brass,METAL,10);
  for(const a of signs){
   m.tube([P(.06*a,.29),P(.266*a,.424),P(.344*a,.701),P(.301*a,.913)],.045,brass,METAL,6);
   m.rod(P(.299*a,.894),P(.322*a,1.081),.042,0,gilt,METAL,5);
  }
 });
 const tablet=new Forge();
 disc(tablet,origin,.318,.074,blue,GLAZE,16);
 bezel(tablet,[0,0,.008],.249,.314,gold);
 bezel(tablet,[0,0,.011],.217,.233,gilt);
 star(tablet,[0,0,.017],.22,amber,8,'xy',GLOW);
 disc(tablet,[0,0,.033],.091,.02,vermilion,GLAZE,8);
 star(tablet,[0,0,.039],.068,hot,4,'xy',GLOW);
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  tablet.rod(ray(origin,.31,a,-.03),ray(origin,i%2?.373:.395,a,-.03),.037,.001,gilt,METAL,4);
 }
 const seal=tablet.bake(carrier,art.paint,pivot);seal.name='Fire seal '+id;
 animate((t,v,reduce,state)=>{
  seal.visible=!state?.seals?.includes(id);
  seal.position.y=pivot[1]+(reduce?0:.05*sin(t*2.7+s));
  seal.rotation.y=yaw+(reduce?0:.13*sin(t*1.43+s));
 });
}
// The state of the two seals drives all three chimneys. When a seal
// breaks, its flame contracts into the mouth and the glowing bricks cool.
function fireControl(ctx,carrier,x){
 const {surface,pigment}=carrier.geometry.attributes,lit=[];
 for(let i=0;i<surface.count;i++)if(surface.array[i]===GLOW){
  const k=i*3;lit.push([k,pigment.array[k],pigment.array[k+1],pigment.array[k+2]]);
 }
 const heat={value:1};
 let prev=null,change=-2,from=1;
 ctx.animate((t,v,reduce,state)=>{
  const seals=state?.seals||[];
  const power=x?(seals.includes(x<0?'C2':'I2')?0:1):seals.length>1?0:1;
  if(prev!==power){from=prev===null?power:heat.value;prev=power;change=t}
  const age=reduce||t<change?1:min(1,(t-change)*1.71);
  const k=from+(power-from)*age*age*(3-2*age);
  if(k===heat.value)return;
  heat.value=k;
  for(const [i,red,green,blue] of lit){
   pigment.array[i]=.119+(red-.119)*k;
   pigment.array[i+1]=.059+(green-.059)*k;
   pigment.array[i+2]=.048+(blue-.048)*k;
  }
  pigment.needsUpdate=true;
 });
 return heat;
}
function vents(ctx){
 for(const id of ['C5','E3','G3','I5']){
  const p=shift(ctx.board.point(id),0,.012),m=ctx.base;
  m.ring(p,0,.235,'3c1d19',GLAZE,10);
  m.ring(shift(p,0,.002),.224,.261,brass,METAL,10);
  for(let i=-2;i<=2;i++){
   const h=Math.sqrt(.055-i*i*.0064);
   m.box(shift(p,i*.08,.009),[.034,.015,2*h],i%2?'7f4426':'b07131',METAL);
  }
  for(const i of [1,3,5,7])m.box(arc(p,i*PI/4,.24,.012),[.043,.02,.043],gilt,METAL,PI/4);
 }
}
function timber(m,r,p,k){
 for(let layer=0;layer<3;layer++)for(let i=0;i<4-layer;i++){
  const a=shift(p,(i-(3-layer)*.5)*.167*k,(.084+layer*.139)*k,-k*r(.42,.55));
  const b=shift(a,r(-.016,.016),0,k*r(.806,.954));
  m.rod(a,b,.085*k,.08*k,r.pick(oak),WOOD,7);
  m.rod(b,shift(b,0,0,.005),.068*k,.068*k,'bf8754',WOOD,7);
 }
 for(const s of signs){
  const q=shift(p,0,0,.303*k*s);
  m.tube([shift(q,-.318*k),shift(q,-.176*k,.399*k),shift(q,.176*k,.399*k),shift(q,.319*k)],.012,'c6995f',WOOD,4);
 }
}
function kilns(ctx){
 const {base,r,prop}=ctx;
 vents(ctx);
 for(const [x,y,z,k,a] of [[0,1.88,-4.05,1.185,0],[-1.714,2.053,-3.529,.846,.196],[1.714,2.053,-3.529,.846,-.196]]){
  const p=[x,y,z],P=local(p,a),flue=P(0,2.197*k),door=P(0,.227*k,1.119*k);
  const carrier=prop(P(0,.953*k),k*1.01,m=>{
   stepPier(m,r,p,2.15*k,2.083*k,earth);
   stamp(m,p,a,k,b=>furnace(b,r,!x));
   if(!x){
    for(let i=-3;i<=3;i++){
     m.box(P(i*.331,-.252,1.271),[.292,.207,.07],i%2?blue:wine,GLAZE);
     star(m,P(i*.331,-.251,1.313),.089,gilt,4);
    }
    strut(m,P(-1.144,-.138,1.289),P(1.144,-.138,1.289),.036,gold);
    strut(m,P(-1.144,-.366,1.289),P(1.144,-.366,1.289),.033,brass);
   }
  });
  carrier.name=x?'Royal enamel kiln':'The great blue kiln';
  const heat=fireControl(ctx,carrier,x);
  flames(ctx,carrier,[[flue,k*.788,k*.371],[door,.601*k,.195*k]],heat);
  radiance(ctx,carrier,[[shift(flue,0,.225*k),k*1.124,true],[shift(door,0,.273*k,.065),k*.762]],heat);
 }
 for(const s of signs){
  kilnSeal(ctx,s===1?'I2':'C2',s);
  // Clay yards, cooling vessels and dyers' standards flank the two climbs.
  for(const [x,z,y,k] of [[4.24,-.31,1.123,.833],[3.777,2.521,.609,.661],[2.43,3.911,.413,.531]]){
   const p=[x*s,y,z];
   crag(base,r,shift(p,0,-.125),k*1.91,k*1.94,y+.17,r.pick(basalt));
   slab(base,r,p,k*1.58,k*1.36,.18,r.pick(oak),.08*s,.064,WOOD);
   if((s<0&&z>.1)||(s>0&&z<.1))timber(base,r,p,k);
   else for(let i=-1;i<=1;i++)enamelPot(base,r,shift(p,i*k*.426,.008,i%2?.126:-.142),k*r(.79,1.26));
   for(const e of signs)strut(base,shift(p,.561*k*e,-.039,.528*k),shift(p,.561*k*e,-y-.033,.528*k),.056,oak[2],WOOD,6);
   tassels(base,r,shift(p,.44*k*s,.003,k*.688),k*.573);
  }
  const q=[s*5.033,1.021,-1.69];
  crag(base,r,q,.891,1.27,1.34,r.pick(basalt));
  prop(q,.287,m=>{
   pennon(m,r,q,2.524,-.26*s,blue);
   tassels(m,r,shift(q,0,-.012,.464),.76);
  });
 }
}

// The sluice uses two split oak rims, cross-pinned buckets, a through-shaft
// and a smaller ratchet that can be reached from the centre of the high walk.
function millwheel(r){
 const m=new Forge(),n=24;
 for(const z of [-.212,.212]){
  const p=[0,0,z];
  arch(m,r,p,1.136,1.368,0,TAU,.102,oak,WOOD,n);
  arch(m,r,shift(p,0,0,.026),1.313,1.381,0,TAU,.139,copper,METAL,n);
  bezel(m,shift(p,0,0,.022),1.141,1.188,gold,48);
  bezel(m,shift(p,0,0,.021),1.282,1.307,gilt,48);
 }
 for(let i=0;i<n;i++){
  const t=TAU*i/n,k=PI/n;
  const P=(d,x,z)=>ray([0,0,z],d,t+x);
  // Shallow tilted buckets catch the stream ahead of the vertical.
  const a=P(1.195,-k*.51,-.296),b=P(1.545,.31*k,-.296);
  const c=shift(b,0,0,.558),d=shift(a,0,0,.558);
  const row=[a,b,c,d],back=row.map(p=>shift(p,-sin(t)*.052,cos(t)*.052));
  m.quad(...row,oak[i%oak.length],WOOD);m.join(row,back,brass,METAL);m.quad(...back,'6d3621',WOOD);
  strut(m,b,c,.023,gold);
  if(i%2===0){
   const beam=(rad,w,z)=>[P(rad,w,z),P(rad,-w,z)];
   const front=[...beam(.215,.24,.155),...beam(1.236,.051,.155).reverse()];
   m.panel(front,r.pick(oak),WOOD,.381,'4b261d');
   strut(m,P(.234,0,.172),P(1.158,0,.172),.026,gold,METAL,5);
   m.quad(P(.462,0,.207),P(.81,.106,.207),P(1.092,0,.207),P(.81,-.106,.207),gilt,METAL);
   m.quad(P(.534,0,.216),P(.81,.069,.216),P(1.035,0,.216),P(.81,-.069,.216),blue,GLAZE);
  }
  disc(m,P(1.233,0,.259),i%2?.036:.053,.05,i%2?brass:gilt,METAL,6);
  if(i%2===1){
   m.quad(P(.506,0,.088),P(.871,k,.088),P(1.125,0,.088),P(.871,-k,.088),copper[i%5],METAL);
   m.quad(P(.624,0,.097),P(.874,k*.739,.097),P(1.051,0,.097),P(.874,-k*.739,.097),lagoon,GLAZE);
  }
 }
 disc(m,[0,0,.25],.429,.543,blue,GLAZE,24);
 bezel(m,[0,0,.26],.367,.431,gold);
 star(m,[0,0,.274],.356,amber,12,'xy',GLOW);
 disc(m,[0,0,.338],.177,.075,brass,METAL,10);
 disc(m,[0,0,.36],.122,.027,gilt,METAL,10);
 return m;
}
function sluice(ctx){
 const p=[0,2.911,-4.01],{r,prop,animate,art}=ctx;
 const carrier=prop(p,1.52,m=>{
  const z=-4.53;
  stepPier(m,r,[0,1.46,z],3.823,1.225,'766658');
  arch(m,r,[0,2.91,z],1.626,1.88,0,PI,.557,chalk,STONE,23);
  arch(m,r,[0,2.91,z+.041],1.645,1.705,0,PI,.598,copper,METAL,23);
  arch(m,r,[0,2.91,z+.045],1.808,1.839,0,PI,.607,gilt,METAL,23);
  for(const s of signs){
   pillar(m,r,[s*1.737,1.433,z-.235],1.49,.18);
   strut(m,[s*1.523,1.38,z+.077],[0,2.91,z+.077],.132,'633619',WOOD,8);
   // Counterweights are fed by the two chains hanging from the winch.
   for(const e of signs)strut(m,[s*1.554+e*.046,1.246,z+.244],[s*1.554+e*.046,3.54,z+.244],.017,brass);
   disc(m,[s*1.554,3.54,z+.303],.121,.122,brass,METAL,9);
   star(m,[s*1.554,3.54,z+.311],.093,gilt,6);
  }
  m.box([0,4.729,z-.081],[.356,.22,.52],ivory);
  crown(m,[0,4.747,z+.202],.464);
  strut(m,[0,2.911,z-.703],[0,2.911,z+.391],.187,brass,METAL,10);
  // A low open channel connects the wheel race to the player's capstan.
  for(const s of signs){
   m.box([s*.386,1.201,-2.661],[.176,.673,1.704],r.pick(basalt));
   strut(m,[s*.386,1.562,-3.527],[s*.386,1.562,-1.815],.038,gold);
  }
  stepPier(m,r,[0,1.661,-1.953],.659,.599,'ac936f');
  m.box([0,1.968,-1.963],[.193,.621,.192],oak[2],WOOD);
  strut(m,[0,2.212,-2.107],[0,2.212,-1.71],.087,brass,METAL,8);
 });
 carrier.name='Lantern Gate · upper arch';
 const wheel=millwheel(r).bake(carrier,art.paint,p);wheel.name='The high wheel';
 const handle=new Forge();
 arch(handle,r,origin,.237,.306,0,TAU,.061,copper,METAL,12);
 for(let i=0;i<6;i++)strut(handle,[0,0,-.021],ray(origin,.398,i*PI/3,-.021),.024,gilt);
 disc(handle,[0,0,.026],.107,.11,blue,GLAZE,8);
 star(handle,[0,0,.032],.09,hot,6,'xy',GLOW);
 const crank=handle.bake(carrier,art.paint,[0,2.212,-1.68]);crank.name='Hold F3 · capstan';
 const weights=signs.map(s=>{
  const m=new Forge();
  m.box(origin,[.223,.43,.207],lagoon,GLAZE);
  for(const d of signs)m.box([0,.204*d,0],[.263,.043,.249],gold,METAL);
  star(m,[0,0,.108],.104,gilt,6);
  const a=m.bake(carrier,art.paint,[s*1.554,1.688,-4.264]);
  a.name='Sluice weight '+s;
  return a;
 });
 let elapsed=0,from=0,dest=0,prior=null;
 animate((t,v,reduce,state)=>{
  const progress=state?.held||0;
  if(progress!==prior){
   dest=-TAU*progress;elapsed=t;from=prior===null?dest:wheel.rotation.z;prior=progress;
  }
  const u=reduce?1:min(1,max(0,(t-elapsed)/.982));
  const spin=from+(dest-from)*u*u*(3-2*u);
  const drift=reduce?0:.026*sin(t*1.73)+.007*sin(t*4.68);
  wheel.rotation.z=spin+drift;crank.rotation.z=-wheel.rotation.z;
  for(let i=0;i<2;i++)weights[i].position.y=1.738+1.452*min(1,max(0,-spin/TAU-i));
 });
 return carrier;
}
function onion(m,r,p,k){
 stamp(m,p,0,k,b=>{
  const curve=[[0,.711],[.055,.687],[.162,.738],[.344,.698],[.523,.571],[.697,.367],[.847,.176],[.949,.069],[1.034,.023]];
  b.lathe(origin,curve,(j,i)=>j===0?gold:i%4===0?'ecac4d':i%2?'236678':'2d8993',METAL,16,0,.38);
  for(let i=0;i<16;i++)b.tube(curve.slice(1).map(([h,d])=>arc(origin,TAU*i/16,d+.008,h)),.013,gold,METAL,4);
  b.oval([0,1.04,0],[.084,.109,.084],gilt,METAL,8,4);
  strut(b,[0,1.09,0],[0,1.42,0],.024,gilt);
  strut(b,[-.114,1.318,0],[.114,1.318,0],.023,gilt);
 });
}
function bellhouse(ctx,s,carrier){
 const {r,prop}=ctx;
 const foot=[3.436*s,1.672,-4.216],P=local(foot,-.181*s);
 const tower=prop(P(0,1.138),.811,m=>{
  stepPier(m,r,foot,1.605,1.554,chalk[3]);
  stamp(m,foot,-.181*s,.884,b=>{
   slab(b,r,[0,.192,0],1.526,1.39,.202,chalk[4]);
   for(const d of signs){
    for(const z of [-.453,.454])pillar(b,r,[d*.556,.187,z],1.282,.103);
    strut(b,[d*.281,.15,0],[d*.281,1.757,0],.015,gold);
   }
   for(let j=0;j<4;j++)stamp(b,origin,j*PI/2,1,wall=>{
    arch(wall,r,[0,1.36,.598],.443,.627,0,PI,.206,chalk,STONE,11);
    arch(wall,r,[0,1.36,.618],.426,.457,0,PI,.234,gold,METAL,11);
   });
   slab(b,r,[0,2.003,0],1.462,1.404,.141,chalk[4]);
   rim(b,origin,2.02,.704,.062);
   onion(b,r,[0,2.077,0],1.027);
   lantern(b,[0,.291,0],2.42,true,blue);
   for(let i=0;i<6;i++){
    const t=i*TAU/6;
    const a=arc(origin,t,.309,.824);
    stamp(b,a,t,.147,c=>star(c,origin,1,brass,4));
   }
   for(const j of [.552,.988])rim(b,origin,j,.333,.032,gold,12);
   strut(b,[0,1.421,0],[0,1.937,0],.023,brass);
   for(const d of signs)tassels(b,r,[d*.49,.197,.736],.71);
  });
  pennon(m,r,P(.711*s,.118,-.325),2.334,.22*s,vermilion);
 });
 const chainwork=new Forge(),a=P(-s*.533,1.658,.098),b=[s*1.704,3.505,-4.531];
 cord(chainwork,a,b,.017,.336,brass,METAL);
 const c=shift(lerp(a,b,.5),0,-.335);
 strut(chainwork,c,shift(c,0,-.22),.012,brass);
 lantern(chainwork,shift(c,0,-.525),.702,true,vermilion);
 const lamp=chainwork.bake(carrier,ctx.art.paint);
 ctx.animate(()=>lamp.visible=tower.visible);
 tower.name='High sluice lantern '+s;
 radiance(ctx,tower,[[P(0,.72,.132),1.23]]);
}
// The sheet is parameterized by time in free fall, rather than by distance.
// Thin threads of cool opaque foam break the darker, transparent water.
function flume(ctx,pier,x){
 // Eight shallow courses carry the highlights over the lip and into free fall.
 const pos=[],uv=[],index=[],n=20,run=8;
 for(let j=0;j<=n+run;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j<run?(j-run)*1.92/run:(j-run)/n,fall=max(v,0);
  pos.push(x+(u-.5)*(.816+.068*fall),2.205-2.227*fall*fall,
   -1.726+.896*v+(.034*sin(u*30)+.021*cos(u*21))*fall);
  uv.push(u,v);
  if(i&&j){
   const b=j*(n+1)+i;
   index.push(b-n-2,b-n-1,b,b-n-2,b,b-1);
  }
 }
 const geo=new T.BufferGeometry(),clock={value:0};
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);
 const mat=new T.ShaderMaterial({
  uniforms:{clock,grain:ctx.art.u.grain||{value:null},sea:ctx.art.u.sea||{value:0}},
  transparent:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,
  vertexShader:`
   varying vec2 flow;
   varying float above;
   uniform float clock,sea;
   void main(){
    vec3 p=position;
    flow=uv;above=p.y-sea;
    float t=.67*uv.y-clock;
    float fall=max(0.,uv.y);
    p.x+=.018*fall*sin(21.*t+7.*uv.x);
    p.z+=.021*fall*sin(26.*t+13.*uv.x);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec2 flow;
   varying float above;
   uniform sampler2D grain;
   uniform float clock;
   void main(){
    if(above<0.)discard;
    float u=flow.x,v=flow.y;
    float t=.68*v-clock;
    vec3 ink=texture2D(grain,vec2(u*.39,t*.17)).rgb;
    float band=sin(28.*u+ink.x*2.7)+.62*cos(51.*u-ink.y*3.);
    vec3 fleck=texture2D(grain,vec2(u*.88+.019*band,t*.45)).rgb;
    float edge=min(u,1.-u)+.17*(ink.r+fleck.g-1.)*(.29+max(0.,v));
    float fall=smoothstep(-.08,.12,v);
    float crest=1.-smoothstep(.0,.142,abs(v+.052*(fleck.x-.5)));
    float chalk=1.-smoothstep(.02,.38,above);
    float lace=smoothstep(.49,.71,.12*band+.31*ink.b+.43*ink.r+.24*fleck.g);
    float thread=smoothstep(.732,.813,.39*ink.y+.61*fleck.r);
    vec3 jade=mix(vec3(.055,.218,.253),vec3(.241,.521,.545),ink.x+band*.21);
    jade=mix(vec3(.108,.477,.505)+.16*ink.r,jade,fall);
    float amount=clamp((.69*lace+.48*thread)*(.36+.64*fall)+.43*crest+.77*chalk+.54*(1.-smoothstep(.0,.094,edge)),0.,1.);
    vec3 color=mix(jade,vec3(.846,.945,.946),amount);
    color+=vec3(.12,.06,-.015)*max(0.,band)*.326;
    gl_FragColor=vec4(color,smoothstep(-.044,.056,edge)*(.55+.293*fall+.151*amount));
   }`
 });
 const water=new T.Mesh(geo,mat);water.renderOrder=4;water.name='White water '+x;pier.add(water);
 const m=new Forge();
 for(let i=0;i<36;i++){
  const a=ctx.r(-.52,.52),z=ctx.r(-.142,.177),k=ctx.r(.044,.109);
  m.oval([a,.022+ctx.r(0,.026),z],[k,k*.37,k*.8],ctx.r.pick(['699da5','9bb8ba','d9ded0','b3d4d8']),FOAM,5,3);
 }
 const foam=m.bake(pier,ctx.art.paint,[x,.025,-.823]);
 ctx.animate((t,v,reduce,state)=>{
  water.visible=foam.visible=(state?.held||0)<2;
  clock.value=reduce?.7:t;
  foam.position.y=(ctx.art.u.sea?.value||0)+.017;
  foam.scale.set(1+.034*sin(6.764*clock.value),1+.31*cos(7.5*clock.value),1+.1*sin(6.11*clock.value));
 });
}

function weirs(ctx,s){
 const {r,prop,base}=ctx,x=s*4.318;
 const pier=prop([x,1.469,-2.416],.711,m=>{
  stepPier(m,r,[x,2.166,-2.688],1.25,1.94,chalk[1]);
  for(const d of signs){
   m.box([x+d*.521,2.317,-2.619],[.226,.359,1.896],chalk[3]);
   m.box([x+d*.521,2.489,-2.619],[.261,.067,1.964],gold,METAL);
   m.box([x+d*.516,2.495,-1.784],[.234,.169,.385],chalk[4]);
  }
  for(const side of signs){
   const a=[x+side*.359,2.167,-3.447],b=[x+side*.359,2.167,-1.751];
   strut(m,a,b,.062,'297487',GLAZE,6);
   tassels(m,r,[x+side*.567,2.341,-1.675],.966);
  }
  m.box([x,2.177,-2.577],[.835,.028,1.779],'46878a',GLAZE);
 });
 flume(ctx,pier,x);
 const streams=Array.from({length:22},()=>[r(-.399,.399),r(.688,1.164),r(.1,6.17),r(.593,1.14)]);
 // Silver fragments accelerate as they fall; the same stream curves up in
 // a crown of spray at the waterline. The spill stops when the gates close.
 const drops=new Forge(),paths=[];
 for(let i=0;i<72;i++){
  const [a,k,p,rate]=streams[i%22],splash=i>=26;
  const q=drops.pos.length,d=splash?.013:.018;
  drops.rod([0,-d,0],[0,d,0],d,.001,ivory,FOAM,3,false);
  paths.push([q,drops.pos.length,a,k,p+i*.207,rate,splash,r(-.18,.18),r(.09,.291)]);
 }
 const spray=drops.bake(pier,ctx.art.paint);spray.frustumCulled=false;
 const positions=spray.geometry.attributes.position,rest=positions.array.slice();
 let frame=-1;
 ctx.animate((t,v,reduce,state)=>{
  const now=reduce?0:Math.floor(t*24);
  spray.visible=(state?.held||0)<2;
  if(!spray.visible||!pier.visible||now===frame)return;
  frame=now;
  for(const [q,end,a,k,p,rate,splash,drift,lift] of paths){
   const u=(p+now*.071*rate)%1,size=4*u*(1-u);
   const cx=x+a+(splash?drift*u:.16*u*a),cy=splash?.036+size*lift:2.208-2.182*u*u;
   const cz=-1.708+(splash?k+.32*u:k*u);
   for(let j=q;j<end;j+=3){
    positions.array[j]=cx+rest[j]*size;
    positions.array[j+1]=cy+(splash?(ctx.art.u.sea?.value||0):0)+rest[j+1]*size*(splash?1.12:2.33+u*5);
    positions.array[j+2]=cz+rest[j+2]*size;
   }
  }
  positions.needsUpdate=true;
 });
 for(let i=0;i<9;i++)crag(base,r,[x+r(-.48,.57),r(.021,.18),r(-1.422,-.414)],r(.154,.38),r(.164,.462),.399,r.pick(basalt),i%2);
}
function gate(ctx){
 const carrier=sluice(ctx);
 for(const s of signs){
  bellhouse(ctx,s,carrier);weirs(ctx,s);
  const p=[4.782*s,.462,2.156];
  crag(ctx.base,ctx.r,p,.733,.996,.619,'33444c',true);
  ctx.prop(p,.262,m=>{
   lantern(m,p,1.557,true,lagoon);
   tassels(m,ctx.r,shift(p,0,-.073,.319),.553);
  });
 }
}
export function heights(ctx){
 if(ctx.board.id==='kiln')kilns(ctx);
 else if(ctx.board.id==='gate')gate(ctx);
}
