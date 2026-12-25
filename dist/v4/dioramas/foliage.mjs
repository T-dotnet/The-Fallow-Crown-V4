// Trees in the manner of the willow at Glassfen: painted bark that follows
// each bend, and leaves pulled with one stroke of a loaded brush. A palette
// sets the colours. Leaves between a fighter and the eye lose their ink.
import * as T from '../../shrine/vendor/three.module.min.js';
import {add,sub,mul,lerp,shift,arc,unit,cross,front,rgb,sin,cos,TAU,PI,mix,clamp,smooth,WOOD,LEAF} from '../../shrine/forge.mjs';

export function limb(m,path,widths,knots=.066,turns=2){
 const count=widths[0]>.09?16:8,curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
 const line=curve.getPoints(turns*(path.length-1)).map(p=>p.toArray());
 let across,last,along=0;
 for(let j=0;j<line.length;j++){
  const k=j/turns,i0=Math.min(widths.length-1,Math.floor(k)),w=mix(widths[i0],widths[Math.min(widths.length-1,i0+1)],k-i0);
  if(j)along+=Math.hypot(...sub(line[j],line[j-1]));
  const dir=unit(sub(line[Math.min(line.length-1,j+1)],line[Math.max(0,j-1)])),other=unit(cross(dir,across??front));
  across=cross(other,dir);
  const ring=[];
  for(let i=0;i<=count;i++){
   const u=i/count,a=u*TAU,n=add(mul(across,sin(a)),mul(other,cos(a))),swell=1+knots*sin(5*a+.58*along)+knots*.62*cos(3*a-1.76*along);
   ring.push({p:add(line[j],mul(n,w*swell)),n,uv:[u*Math.max(1,Math.round(w*5)),along]});
   if(j&&i){const a=ring[i-1],b=ring[i],d=last[i-1],e=last[i];m.quad(a.p,b.p,e.p,d.p,'50342c',WOOD,[a.n,b.n,e.n,d.n],[a.uv,b.uv,e.uv,d.uv])}
  }
  last=ring;
 }
 return t=>curve.getPoint(t).toArray();
}
// Tone runs from shade to light. The second number marks a leaf that has turned.
export function blade(m,p,tip,w,angle,bow,tone,turned=0){
 const dir=unit(sub(tip,p)),side=unit(cross(dir,Math.abs(dir[2])>.8?[0,1,0]:front)),axis=add(mul(side,cos(angle)),mul(cross(dir,side),sin(angle))),n=cross(axis,dir);
 let previous;
 for(const [t,width] of [[0,.095],[.2,.86],[.42,1],[.7,.68],[1,.012]]){
  const middle=add(lerp(p,tip,t),mul(bow,t*(1-t)*4)),off=mul(axis,width*w);
  const row=[-1,1].map(s=>[add(middle,mul(off,s)),n,[tone*(1+s*.07),turned,0],LEAF,[s,t]]);
  if(previous){m.v(...previous[0]);m.v(...previous[1]);m.v(...row[1]);m.v(...previous[0]);m.v(...row[1]);m.v(...row[0])}
  previous=row;
 }
}
// A spray of paired leaves on a thin twig that arches and then hangs.
export function spray(m,r,p,a,{reach=.45,hang=.5,lift=.1,leaves=12,size=.055,long=.24,tone=1,turned=.1}={}){
 const phase=r(0,TAU),bend=r(-.3,.3),path=Array.from({length:7},(_,i)=>{const k=i/6;return shift(arc(p,a+bend*k,reach*(1-Math.exp(-3.2*k)),lift*sin(PI*k)-hang*k*k),.02*sin(phase+9*k)*k,0,.02*cos(phase+8*k)*k)});
 limb(m,path,path.map((_,i)=>.011*(1-i/7)+.002),0,1);
 const gone=r()<turned;
 for(let i=0;i<leaves;i++){
  const k=(i+r(.1,.8))/leaves,j=Math.min(5,Math.floor(k*6)),q=lerp(path[j],path[j+1],k*6-j),s=i%2?1:-1,l=long*r(.75,1.25)*(1-.3*k);
  const tip=shift(arc(q,a+s*r(.5,1.4),l*r(.45,.85),-l*r(.25,.8)*(hang>.3?1.2:.5)),0,r(-.02,.03));
  blade(m,q,tip,size*r(.75,1.25)*(1-.25*k),r(-1.2,1.2),arc([0,0,0],a,.04,.03),tone*r(.8,1.18)*(1.08-.25*k),gone||r()<turned*.35?r(.6,1):0);
 }
}
const vertexShader=`
attribute float surface;attribute vec3 pigment;
uniform mat4 sunMatrix;uniform float windTime,reflection,closeView,rooted;uniform vec3 focus;uniform vec4 protect[8];
varying float kind,cover;varying vec3 world,colour,normalWorld,ray,still;varying vec2 stroke;
void main(){
 kind=surface;colour=pigment;stroke=uv;still=position;
 vec3 q=position;float t=windTime,w=.79*sin(t*1.16+q.z*.75)+.39*cos(t*2.17+q.x*.67),k=smoothstep(rooted,rooted+3.6,q.y);
 if(abs(kind-2.)<.1){
  float f=.033*sin(q.x*4.+q.z*3.9+t*2.97+1.8*q.y);
  q+=k*vec3(.07*w+f,.035*cos(q.y*3.2+t*1.33+q.x),.03*w-.4*f);
 }else q+=k*vec3(.05*w,0.,.013*w);
 world=(modelMatrix*vec4(q,1.)).xyz;normalWorld=normalize(mat3(modelMatrix)*normal);
 ray=(sunMatrix*vec4(world+normalWorld*.003,1.)).xyz*.5+.5;cover=1.;
 if(reflection<.5){
  for(int i=0;i<8;i++){
   vec3 gap=mat3(viewMatrix)*(world-protect[i].xyz);
   cover=min(cover,1.-(1.-smoothstep(.7,1.2,length(gap.xy*vec2(1.4,.83))))*protect[i].w*smoothstep(.3,.7,gap.z));
  }
  vec3 c=mat3(viewMatrix)*(world-focus);
  cover=min(cover,1.-(1.-smoothstep(.57,1.76,length(c.xy)))*smoothstep(.19,.89,c.z)*closeView);
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const fragmentShader=`
uniform sampler2D shadowInk,gouache;
uniform vec3 energy,spell,sun,eye,leafDark,leafShade,leafBody,leafLight,leafTurn,barkDark,barkBody,barkLight;
uniform float reflection,sea;
varying float kind,cover;varying vec3 world,colour,normalWorld,ray,still;varying vec2 stroke;
void main(){
 if(reflection>.5&&world.y<sea-.012)discard;
 float gap=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(cover<.999&&gap>cover)discard;
 vec3 n=gl_FrontFacing?normalWorld:-normalWorld;
 float light=dot(sun,n),edge=1.-abs(dot(eye,n)),direct=step(ray.z-.0011,texture2D(shadowInk,ray.xy).r);
 direct=mix(direct,1.,smoothstep(.41,.498,max(abs(ray.x-.5),abs(ray.y-.5))));
 vec2 panel=still.yx+still.z*vec2(.147,.426);vec3 c;
 if(abs(kind-2.)<.1){
  float load=texture2D(gouache,panel*vec2(.336,.478)).g,dry=texture2D(gouache,panel*vec2(.83,2.1)+.033*stroke.yx).g;
  float ridge=smoothstep(.47,.91,stroke.x+.37*(dry-.53)),gleam=smoothstep(.52,.74,dry+.043*stroke.y);
  float v=.42*colour.r+.14*direct+.17*abs(light)+.13*stroke.y+.9*(load-.54)+.6*(dry-.54);
  c=mix(mix(leafDark,leafShade,smoothstep(.12,.42,v)),mix(leafBody,leafLight,smoothstep(.62,1.02,v)),smoothstep(.34,.74,v));
  c=mix(c,leafTurn*(.55+.75*v),colour.g*.86);
  c+=leafLight*.3*gleam*ridge+.12*leafLight*(dry-.54);
 }else{
  vec2 g=stroke.y==0.?panel:vec2(stroke.y,stroke.x+.053*sin(stroke.y*3.142));
  float grain=texture2D(gouache,g*vec2(.32,2.)).g,bristle=texture2D(gouache,g*vec2(.63,5.)).g;
  float v=.34+.15*direct+.28*light+.71*(grain-.54)+.95*(bristle-.54);
  c=mix(barkDark,barkBody,smoothstep(.1,.62,v));
  c=mix(c,barkLight,smoothstep(.56,.98,v)*.8);
  c+=barkLight*.75*smoothstep(.583,.808,bristle)*(.5+.4*direct);
  c+=barkLight*.3*edge*edge*max(0.,light+.43);
 }
 c+=energy*exp(-1.364*length(world-spell));
 gl_FragColor=vec4(c,reflection>.5?1.:.53);
}`;
const names=['leafDark','leafShade','leafBody','leafLight','leafTurn','barkDark','barkBody','barkLight'];
export function foliage(ctx,palette,rooted=2){
 const {art,board}=ctx,clock={value:0},spots=Array.from({length:8},()=>new T.Vector4()),near={value:0},focus={value:new T.Vector3()};
 const colours=Object.fromEntries(names.map(k=>[k,{value:new T.Vector3(...rgb(palette[k]))}]));
 const material=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,
  uniforms:{...art.u,...(art.u.gouache?{}:{gouache:art.u.grain}),...colours,windTime:clock,rooted:{value:rooted},protect:{value:spots},closeView:near,focus}});
 ctx.updates.push((t,s,view,still,clip)=>{
  clock.value=t;near.value=1-smooth(5.5,9.3,view.span);focus.value.set(...view.look);
  const e=clip?.event;let i=0;
  for(const u of s.units){
   const c=board.cell(u.at);if(!u.hp||!c||i>7)continue;
   const p=spots[i++].set(c.x,c.y+.69,c.z,1);
   if(e?.kind!=='move'||e.actor!==u.id||!e.path?.length)continue;
   const f=clamp(clip.progress)*(e.path.length-1),k=Math.floor(f),a=board.cell(e.path[k]),b=board.cell(e.path[k+1])??a;
   p.set(mix(a.x,b.x,f-k),mix(a.y,b.y,f-k)+.69,mix(a.z,b.z,f-k),1);
  }
  while(i<8)spots[i++].w=0;
 });
 return material;
}
