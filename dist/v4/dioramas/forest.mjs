// Two old oaks have grown together over a gilded stag. A spring rises at
// its feet and drops through the hill to the ford.
import * as T from '../../shrine/vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,zero,arc,shift,mix,tint,unit,sub,STONE,METAL,WOOD,GLOW,GLAZE,CLOTH,gold,gilt,brass} from '../../shrine/forge.mjs';
import {star,arch,slab,rush,tassels} from '../../shrine/road-craft.mjs';
import {ENAMEL} from '../../shrine/materials.mjs';
import {pier,ear} from '../../shrine/lapidary.mjs';
import {limb,spray,blade,foliage} from './foliage.mjs';
import {dome,ogee,belfry,cross,candles,standard} from './holy.mjs';

const pale=['cbb28f','b49c80','dcc59d','c2a886'],bone=['9fabb0','8e9aa0','b2bdc0','7f8b92'];
export const look={
 name:'The Stag Gate',crest:[[-6.4,5.15,-2.4],[-3.4,5.9,-2.6],[0,6.9,-5.3],[4.9,5.6,-4.8]],
 light:{act:'The Stag Gate',kind:'quarry',dusk:.05,mist:.03,horizon:'7b8a4a',sunrise:'f2cf7c',sky:'4d7a5a',deep:'0d3433',shoal:'3f8a6d',skyDistance:11.4,
  stone:['a39c8c','b3aa96','978f82','c0b69c'],wall:['5b5a50','6a675a','4d4f49','77725f'],lacquer:'205c46',leaf:'ffe29a',glow:'ffe08a',metal:'b98a3c',flame:[0,3,-4]},
 ground:{beds:['6b5138','7c6043','5a4a34','8a6d4b','5f6640'],drape,rock:['626c75','727b82','565f6b','7f878c','6a7278'],flag:['717d86','828d94','66737e','8f999e'],soil:['6a4a34','785540'],
  turf:['5d7a34','6d8a3a','527030','7d9440'],blades:['86a344','a5b84e','6a8d3c','c2c765','55793a'],wear:['e0b04a','c4682e','f0d27a'],enamel:'2a6a4c',
  rough(m,r,p){for(let i=0;i<3;i++)fern(m,r,shift(p,r(-.38,.38),0,-.36+.07*i),r(.3,.42))}},
 leaves:{leafDark:'14322a',leafShade:'2c5f34',leafBody:'8fa336',leafLight:'f6dc72',leafTurn:'e2702a',barkDark:'241d2c',barkBody:'6b4f42',barkLight:'e6b878'},
 copper:{leafDark:'3a1a2a',leafShade:'87301f',leafBody:'d8742a',leafLight:'ffd06a',leafTurn:'b9c04a',barkDark:'241d2c',barkBody:'6b4f42',barkLight:'e6b878'},
 fir:{leafDark:'0d2632',leafShade:'1a4a48',leafBody:'3f7f5a',leafLight:'c3cf7c',leafTurn:'8fae58',barkDark:'241d2c',barkBody:'5f4a40',barkLight:'c99e6a'}
};
// Ivy has the cliffs. Its leaves turn at the ends.
function drape(m,r,P,drop){
 for(let i=0;i<3;i++){
  let x=r(-.4,.4),y=.02;const l=drop*r(.55,1),n=Math.round(l/.075);
  for(let j=0;j<n;j++){
   x+=r(-.04,.04);y-=l/n;const s=j%2?1:-1,k=r(.045,.075),q=P(x+s*.035,y,.565+r(0,.05)),c=j>n-3?r.pick(['d8742a','e2a83a']):r.pick(['3f6b34','568a3c','78a043','2f5a38']);
   m.quad(q,shift(q,k*s,k*.5,.015),shift(q,k*1.5*s,-k*.3,.02),shift(q,k*.5*s,-k,.03),c,CLOTH);
  }
 }
}
function fern(m,r,p,k){
 for(let i=0;i<7;i++){
  const a=i*TAU/7+r(-.2,.2),at=t=>arc(p,a,k*t,k*(1.1*t-1.15*t*t));
  for(let j=1;j<8;j++){const t=j/8,q=at(t),w=k*.2*(1-t*.8);for(const s of [-1,1])m.tri(q,at(t+.1),shift(arc(q,a+s*1.15,w),0,-.01),r.pick(['6f9a3c','8bb04a','557f34','a9bf58']),CLOTH)}
 }
}
function roots(m,r,seat,k,n=9){
 for(let i=0;i<n;i++){const a=i*TAU/n+r(-.2,.2),e=r(.55,.95)*k;limb(m,[shift(seat,.06*sin(a),r(.35,.7)*k,.06*cos(a)),arc(seat,a,.24*k,.22*k),arc(seat,a+.12,.46*k,.05),arc(seat,a-.05,e,-.04),arc(seat,a-.1,e*1.1,-.35)],[.13*k,.12*k,.085*k,.05*k,.015],.08,2)}
}
// Leaves gather in rounded masses at the ends of the boughs.
function mass(m,r,p,k,n=15){
 for(let i=0;i<n;i++){
  const a=i*2.4,h=1-2*(i+.5)/n,q=Math.sqrt(1-h*h),c=shift(arc(p,a,.34*k*q),0,.24*k*h);
  spray(m,r,c,a+r(-.4,.4),{reach:r(.2,.38)*k,hang:r(.05,.24)*k,lift:.12*k*(h+.4),leaves:9,size:.062*k,long:.2*k,tone:.72+.38*(h+1)*.5+r(-.08,.1),turned:.1});
 }
}
function boughs(m,r,at,from,to,n,{k=1,out=1.1,up=.5,side=0,wide=1.6,size=1}={}){
 for(let i=0;i<n;i++){
  const t=mix(from,to,n===1?1:i/(n-1)),q=at(t),a=side+(i%2?1:-1)*r(.25,1)*wide*.5+(i%3===2?PI*.5:0),o=out*r(.7,1.2)*k,h=up*r(.5,1.2)*k;
  const path=[q,arc(q,a,o*.4,h*.6),arc(q,a+.2,o*.75,h*.85),arc(q,a+.05,o,h)],line=limb(m,path,[.085*k,.06*k,.035*k,.012],.05,2);
  mass(m,r,line(1),size*k*r(.95,1.25));mass(m,r,line(.62),size*k*r(.7,.95),10);
 }
}
function fir(m,r,seat,h){
 limb(m,[shift(seat,0,-.2,0),shift(seat,.02,h*.4,0),shift(seat,0,h*.97,0)],[.13*h/3,.09*h/3,.012],.06,3);
 for(let i=0;i<7;i++){const a=i*TAU/7;limb(m,[shift(seat,0,.25,0),arc(seat,a,.16,.08),arc(seat,a,.36,-.05)],[.05,.05,.012],.05,1)}
 const tiers=13;
 for(let j=0;j<tiers;j++){
  const t=j/tiers,y=h*mix(.17,.98,t),R=h*.27*(1-t)**.85+.05,n=Math.round(mix(11,5,t));
  for(let i=0;i<n;i++){
   const a=i*TAU/n+j*.7+r(-.1,.1),q=shift(seat,0,y,0),l=R*r(.85,1.12),tip=arc(q,a,l,-l*.42);
   for(let k=0;k<4;k++){const u=k/4,c=shift(arc(q,a,l*u,-l*.42*u*u),0,.02);for(const s of [-1,1])blade(m,c,arc(c,a+s*mix(.75,.35,u),l*mix(.42,.3,u),-l*.17),.05+.02*(1-t),s*.35,[0,.03,0],r(.62,1.05)*(1.1-.3*u)*mix(.85,1.15,t))}
   blade(m,arc(q,a,l*.55,-l*.12),tip,.055,0,[0,.02,0],r(.9,1.25));
  }
 }
}
// The stag: a carved mask, a collar of gilded leaves and a crown of antlers.
function stag(m,r,P){
 const rows=[[-.66,.075,.52],[-.6,.135,.6],[-.45,.15,.57],[-.22,.155,.47],[.02,.215,.4],[.2,.285,.36],[.38,.27,.33],[.52,.2,.27],[.62,.1,.17]];
 const ring=([y,w,d])=>Array.from({length:9},(_,i)=>{const a=(i/8-.5)*PI;return P(w*sin(a)*(1-.1*cos(a)),y,.04+d*Math.abs(cos(a))**.72)});
 for(let j=1;j<rows.length;j++){const a=ring(rows[j-1]),b=ring(rows[j]);for(let i=0;i<8;i++){const mid=i===3||i===4;m.quad(a[i],a[i+1],b[i+1],b[i],mid&&j>2?j>5?gilt:gold:tint(bone[(i+j)%2],1-.07*Math.abs(i-3.5)),mid&&j>2?METAL:STONE)}}
 m.fan(ring(rows[0]).reverse(),'2b2126');m.fan(ring(rows.at(-1)),bone[1]);
 m.oval(P(0,-.55,.61),[.085,.055,.05],'2b2126',ENAMEL,10,5);
 for(const s of [-1,1]){
  const Q=(x,y,z)=>P(s*x,y,z);
  m.oval(Q(.2,.12,.3),[.052,.062,.052],'1c1620',ENAMEL,10,6);m.oval(Q(.212,.13,.345),[.016,.02,.014],'ffe9a8',GLOW,6,4);
  m.tube([Q(.1,.13,.42),Q(.19,.22,.36),Q(.275,.14,.22)],.018,gold,METAL,5);m.tube([Q(.12,.07,.42),Q(.2,.03,.36),Q(.265,.08,.24)],.013,brass,METAL,5);
  // Ear, lined with red enamel.
  const ear=[Q(.24,.36,.12),Q(.42,.5,.1),Q(.68,.5,.08),Q(.82,.4,.08),Q(.6,.33,.12),Q(.38,.28,.14)];m.panel(ear,bone[0],STONE,.05,gold);
  m.fan([Q(.36,.38,.15),Q(.48,.445,.13),Q(.66,.44,.11),Q(.5,.37,.14)],'8f2f22',ENAMEL);
  // Antlers sweep out, then in, with five tines each.
  const beam=[[.1,.56,.2],[.24,.78,.16],[.5,.98,.1],[.86,1.22,.06],[1.06,1.58,.04],[1.02,1.96,.05],[.84,2.26,.08]];
  m.tube(new T.CatmullRomCurve3(beam.map(q=>new T.Vector3(...Q(...q)))).getPoints(24).map(v=>v.toArray()),Array.from({length:25},(_,i)=>mix(.062,.016,i/24)),gilt,METAL,8,true);
  for(const [x,y,z,X,Y,Z,w] of [[.24,.78,.16,.3,1.02,.42,.036],[.42,.92,.12,.36,1.36,.14,.04],[.7,1.1,.08,.62,1.62,.1,.042],[.98,1.4,.05,1.36,1.7,.08,.038],[1.06,1.64,.04,.78,1.96,.08,.034],[1.05,1.84,.05,1.34,2.1,.06,.028]])
   m.tube([Q(x,y,z),Q(mix(x,X,.5)+.05,mix(y,Y,.45),mix(z,Z,.5)),Q(X,Y,Z)],[w,w*.72,.006],gold,METAL,7,true);
  m.lathe(Q(.1,.53,.2),[[0,.08],[.03,.092],[.06,.075]],brass,METAL,10);
 }
 for(let j=0;j<3;j++)for(let i=0;i<13-j*2;i++){
  const n=13-j*2,a=mix(-1.75,1.75,i/(n-1)),R=.4+.14*j,p=P(sin(a)*R*.78,-.16-cos(a)*R*.72,.2-.07*j),q=P(sin(a)*(R+.33),-.2-cos(a)*(R+.4),.1-.07*j),c=P(sin(a)*(R+.18),-.18-cos(a)*(R+.17),.24-.07*j);
  const s=[cos(a)*.085,sin(a)*.085];for(const e of [-1,1])m.tri(p,q,shift(c,s[0]*e,s[1]*e,-.05),e>0?(j+i)%3?gold:gilt:brass,METAL),m.tri(p,q,c,(j+i)%3===1?'2d7a52':gilt,(j+i)%3===1?ENAMEL:METAL);
 }
 star(m,P(0,.33,.37),.1,'ffe9a8',8,'xy',GLOW);
 // The cross that the huntsman saw between the antlers.
 const c=P(0,1.52,.02);m.ring(shift(c,0,0,-.02),.0,.4,'8e1f1c',ENAMEL,28,'xy');m.ring(shift(c,0,0,.01),.38,.44,gilt,METAL,28,'xy');cross(m,shift(c,0,-.34,.05),.72);
 for(let i=0;i<16;i++){const a=i*TAU/16,l=i%2?.54:.64;m.tri(shift(c,.44*cos(a-.1),.44*sin(a-.1),.01),shift(c,.44*cos(a+.1),.44*sin(a+.1),.01),shift(c,l*cos(a),l*sin(a),.01),i%2?gold:gilt,METAL)}
}
function gate(m,r){
 const P=(x,y,z=0)=>[x,y,z],R=1.42,S=.72;
 for(let i=0;i<7;i++)slab(m,r,[(i-3)*.62,.02,-.02],.64,.95,.5,r.pick(pale),0,.03);
 // Night-green enamel with a gold sky behind the stag.
 const at=(a,q,z=-.12)=>P(q*cos(a),S+q*sin(a),z);
 for(let i=0;i<36;i++){const a=PI*i/36,b=PI*(i+1)/36;m.tri(P(0,S,-.12),at(a,R),at(b,R),'123c36',ENAMEL)}
 m.quad(P(-R,0,-.12),P(R,0,-.12),P(R,S,-.12),P(-R,S,-.12),'123c36',ENAMEL);
 for(let i=0;i<25;i++){const a=PI*(i+.5)/25,q=i%2?R*.94:R*.8;for(const [k,z,c] of [[.028,-.105,i%2?gold:gilt]])m.tri(at(a-k,.5,z),at(a+k,.5,z),at(a,q,z),c,METAL)}
 for(const q of [.98,.66])for(let i=0;i<30;i++){const a=PI*(i+.5)/30;star(m,at(a,R*q-.03,-.09),.028,gilt,4)}
 arch(m,r,P(0,S,.1),R,R+.07,0,PI,.36,gold,METAL,34);arch(m,r,P(0,S,.13),R+.07,R+.33,0,PI,.44,pale,STONE,17);arch(m,r,P(0,S,.16),R+.33,R+.38,0,PI,.46,gilt,METAL,34);
 for(let i=0;i<17;i++){const a=PI*(i+.5)/17,c=at(a,R+.2,.14),k=.07;m.fan([shift(c,-k,0),shift(c,0,-k),shift(c,k,0),shift(c,0,k)],i%4===0?'a8301e':i%2?gilt:'2d7a52',i%2&&i%4?METAL:ENAMEL,shift(c,0,0,.035))}
 for(const s of [-1,1]){pier(m,P(s*(R+.2),.02,.08),S+.02,.15,'dcc59d');m.box(P(s*(R+.2),S+.03,.02),[.46,.08,.5],gold,METAL)}
 stag(m,r,(x,y,z=0)=>P(x*.78,.86+y*.78,.02+z*.8));
 // A painted gable closes the arch, and a gold dome stands on it.
 ogee(m,P(0,S+R+.22,.06),1.15,.86,'8e1f1c',{icon:true,deep:.4});dome(m,P(0,S+R+.72,-.3),.42,{kind:'gold',drum:.42});
 for(const s of [-1,1])dome(m,P(s*1.18,S+R*.62+.36,-.2),.24,{kind:'blue',drum:.3});
}
function cascades(ctx,runs,pools){
 const {art,root,updates}=ctx,pos=[],uv=[],mode=[],clock={value:0};
 const quad=(a,b,c,d,U,k)=>{for(const i of [0,1,2,0,2,3]){pos.push(...[a,b,c,d][i]);uv.push(...U[i]);mode.push(k)}};
 for(const [x,z,w,top,low] of runs){
  const n=12,at=(u,i)=>{const t=i/n,fall=Math.max(0,t-.16)/.84;return [x+u*w*(1+.1*fall),top+.022-(top-low)*fall**1.7,z-.12+.2*Math.min(1,t/.16)+.17*Math.sqrt(fall)]};
  for(let i=0;i<n;i++)quad(at(-.5,i),at(.5,i),at(.5,i+1),at(-.5,i+1),[[0,i/n*(top-low+.3)],[1,i/n*(top-low+.3)],[1,(i+1)/n*(top-low+.3)],[0,(i+1)/n*(top-low+.3)]],1);
  for(let j=0;j<1;j++)quad([x-w*.75,low+.03,z+.02],[x+w*.75,low+.03,z+.02],[x+w*.85,low+.03,z+.62],[x-w*.85,low+.03,z+.62],[[0,0],[1,0],[1,1],[0,1]],2);
 }
 for(const [x,y,z] of pools)quad([x-.46,y,z-.46],[x+.46,y,z-.46],[x+.46,y,z+.5],[x-.46,y,z+.5],[[0,0],[1,0],[1,1],[0,1]],0);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('mode',new T.Float32BufferAttribute(mode,1));
 const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...art.u,clock},
  vertexShader:'attribute float mode;varying float k;varying vec2 q;varying vec3 w;void main(){q=uv;k=mode;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D grain;uniform float clock;varying float k;varying vec2 q;varying vec3 w;
void main(){
 vec3 c;float a;
 if(k>1.5){
  vec2 p=vec2((q.x-.5)*1.5,q.y);float d=length(p),n=texture2D(grain,w.xz*.5+vec2(0.,-clock*.12)).r,ring=sin(d*24.-clock*5.+n*6.);
  c=vec3(.86,.95,.9);a=smoothstep(.9,.1,d)*smoothstep(.25,.75,n+.32*ring*(1.-d)+.42*(1.-d))*.9;
 }else if(k>.5){
  vec2 p=vec2(q.x*.8+w.z*.1,q.y*.36-clock*.42);
  float n=texture2D(grain,p*vec2(.7,.5)).r,f=texture2D(grain,p*vec2(1.5,1.1)+n*.16).g,e=min(q.x,1.-q.x);
  float strand=smoothstep(.38,.74,n*.62+f*.44+.035*sin(q.x*31.+n*14.+q.y*2.));
  c=mix(vec3(.13,.4,.38),vec3(.93,.98,.93),strand);c=mix(c,vec3(1.,.86,.5),.35*smoothstep(.7,.9,f));
  a=smoothstep(0.,.07+.12*n,e)*(.68+.32*strand);
 }else{
  float n=texture2D(grain,w.xz*.42+vec2(.02*sin(clock),-clock*.05)).r,f=texture2D(grain,w.xz*vec2(.9,.4)+vec2(n*.2,-clock*.09)).g;
  float line=1.-smoothstep(0.,.05,abs(fract(w.z*2.4+n*1.6-clock*.16)-.5)-.02);
  c=mix(vec3(.05,.25,.25),vec3(.25,.6,.5),smoothstep(.3,.75,n));c+=vec3(.75,.62,.3)*line*smoothstep(.5,.7,f)*.7;a=.96;
 }
 gl_FragColor=vec4(c,a);
}`});
 const mesh=new T.Mesh(g,mat);mesh.name='The spring';mesh.renderOrder=3;art.hidden.add(mesh);
 updates.push((t,s,v,still)=>{clock.value=still?2.4:t});
}
export function scenery(ctx){
 const {art,board:b,root,r,make,landmark}=ctx,green=foliage(ctx,look.leaves,2.6),copper=foliage(ctx,look.copper,1.8),dark=foliage(ctx,look.fir,1.8);
 const solid=q=>{const c=b.solids.find(c=>c.id===q);return [c.x,c.y,c.z]};
 const plant=(name,material,draw,cut=true)=>{const m=new Forge();draw(m);const o=m.bake(root,material);o.name=name;if(cut)ctx.cutaways.push({o});return o};
 landmark('The stag gate',[0,2.38,-5.12],m=>gate(m,r));
 for(const s of [-1,1])landmark('Bell arcade '+s,[s*2.42,2.38,-5.2],m=>belfry(m,r,zero,{w:.82,h:1.12,size:.25}));
 standard(ctx,shift(b.point('D2'),-.36,0,-.36),1.35);standard(ctx,shift(b.point('I2'),.36,0,-.36),1.35);
 const crown=plant('The joined oaks',green,m=>{
  for(const s of [-1,1]){
   const p=[s*3.55,1.98,-5.3],P=(x,y,z=0)=>shift(p,-s*x,y,z);
   roots(m,r,p,.95);
   const at=limb(m,[P(0,-.2),P(-.05,.4,.02),P(-.14,1.1,.05),P(.1,1.8,0),P(.6,2.6,-.03),P(1.2,3.15,s*.08),P(1.75,3.4,s*.12)],[.36,.3,.22,.2,.17,.12,.05],.13,3);
   boughs(m,r,at,.36,.6,4,{k:.95,out:.95,up:.5,side:s*PI/2,wide:2.3,size:.95});
   boughs(m,r,at,.62,1,5,{k:.85,out:.42,up:.52,side:0,wide:3,size:.9});
  }
 },false);
 // Seen from behind, the crown would hang over the whole hill.
 ctx.updates.push((t,s,view)=>{crown.visible=cos(view.yaw)>.1&&view.span>5});
 plant('The copper oak',copper,m=>{
  const p=shift(solid('A4'),.0,-.02,0),P=(x,y,z=0)=>shift(p,x,y,z);roots(m,r,p,1.05,10);
  const at=limb(m,[P(0,-.3),P(.03,.4),P(-.12,1.1,.06),P(.1,1.8,-.02),P(.02,2.5,.02),P(.2,3.1)],[.36,.28,.21,.19,.13,.05],.13,3);
  for(const [t,a,o,h] of [[.42,1.2,1.35,.5],[.5,-1.7,1.05,.6],[.56,.1,1.05,.55],[.64,2.6,1,.6],[.7,1.75,1.45,.72],[.78,-.7,.95,.6],[.86,-2.4,.85,.6],[.95,.6,.8,.5]]){
   const q=at(t),line=limb(m,[q,arc(q,a,o*.35,h*.6),arc(q,a+.18,o*.72,h*.8),arc(q,a+.04,o,h)],[.1,.075,.045,.014],.05,2);
   for(const [u,k,n] of [[1,1.12,16],[.72,.92,12],[.45,.62,7]])mass(m,r,shift(line(u),0,.05),k,n);
  }
  mass(m,r,at(1),1.15,18);
 },false);
 for(const [i,[q,h,x,z]] of [['K2',3.7,.1,-.25],['J2',2.9,.05,-.4],['L3',3.1,.1,0],['B2',2.9,-.1,-.25],['C1',3.3,-.3,-.1]].entries())plant('Fir '+i,dark,m=>fir(m,r,shift(solid(q),x,0,z),h));
 make('Undergrowth',zero,m=>{
  for(const q of ['A6','K7','C10','J10','B2','K2','L3']){const p=solid(q);for(let i=0;i<4;i++)fern(m,r,shift(p,r(-.36,.36),0,r(-.1,.42)),r(.26,.44))}
  for(const q of ['A6','K7','C10','J10']){const p=solid(q);slab(m,r,shift(p,r(-.15,.15),.3,-.1),.55,.46,.4,r.pick(look.ground.rock),r(0,3),.13);slab(m,r,shift(p,.25,.17,.12),.3,.3,.25,r.pick(look.ground.rock),r(0,3),.09)}
  for(const [q,x,z,k] of [['A6',.3,.3,1.1],['A6',.1,.42,.7],['K7',-.3,.35,1],['C10',.3,.35,.9],['C10',.42,.2,.6],['J10',-.3,.3,.8]]){
   const p=shift(solid(q),x,0,z);m.rod(p,shift(p,.01,.2*k,0),.045*k,.032*k,'f0e4c4',STONE,8);
   m.lathe(shift(p,.01,.17*k,0),[[0,.15*k],[.025*k,.165*k],[.09*k,.12*k],[.14*k,.02]],i=>i?'c62a18':'f0e4c4',ENAMEL,12);
   for(let i=0;i<6;i++)m.oval(arc(shift(p,.01,.17*k,0),i*TAU/6+.2,.115*k,.085*k),[.018*k,.012*k,.018*k],'fff3d6',STONE,6,3);
  }
  for(const [x,z] of [[-6.6,.6],[-6.5,2.6],[-5,4.4],[6.5,2.3],[6.6,.5],[5.2,4.5],[2.4,4.9],[-.4,4.9]])rush(m,r,[x,-.02,z],r(.6,.9),13,true);
  for(const [x,z] of [[-5.6,3.3],[6.2,3.6],[1.6,5]])slab(m,r,[x,.16,z],.7,.55,.5,r.pick(look.ground.rock),r(0,3),.14);
 });
 const g3=b.point('G3'),g4=b.point('G4');
 cascades(ctx,[[g3[0],g3[2]+.5,.8,g3[1],g4[1]],[g4[0],g4[2]+.5,.84,g4[1],.03]],[[g3[0],g3[1]+.02,g3[2]],[g4[0],g4[1]+.02,g4[2]]]);
 // Leaves let go of the oaks and drift down over the hill.
 const leaves=Array.from({length:14},(_,i)=>make('Falling leaf '+i,zero,m=>{const c=r.pick(['e2702a','f2b63c','c9b43a','d8482a']);m.quad([-.05,0,0],[0,0,-.09],[.05,0,0],[0,.02,.1],c,CLOTH)}));
 const paths=leaves.map(()=>[r(-6,5.5),r(4,5.6),r(-4.8,-.5),r(.045,.09),r(0,1)]);
 ctx.updates.push((t,s,v,still)=>leaves.forEach((o,i)=>{
  const [x,y,z,rate,off]=paths[i],u=(t*rate+off)%1;o.visible=!still;
  o.position.set(x+1.4*u+.3*sin(u*17+i),mix(y,.2,u),z+2.6*u+.25*cos(u*13+i));o.rotation.set(sin(u*21+i),u*11,cos(u*16));o.scale.setScalar(Math.min(1,u*8,(1-u)*8));
 }));
}
