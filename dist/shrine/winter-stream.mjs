import * as T from './vendor/three.module.min.js';
import {Forge,sin,cos,shift,tint,FOAM} from './forge.mjs';

// Each ribbon is a separate lip of moving water, in the landmark's local
// frame. The square of travel time gives the drop. Rows of flecks follow the
// stream all the way into its own surface of foam at the next terrace.
const vertex=`
attribute vec3 pigment;
varying vec3 tint;
varying vec2 v;
uniform float time;
void main(){
 v=uv;tint=pigment;
 vec3 p=position;
 p.x+=.014*sin(v.y*13.+v.x*5.-time*19.)*v.y;
 p.z+=.018*cos(v.y*22.-time*11.+v.x*6.)*v.y;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const fragment=`
varying vec3 tint;
varying vec2 v;
uniform float time,night;
uniform sampler2D grain;
void main(){
 vec2 q=vec2(v.x,v.y-.927*time);
 vec3 a=texture2D(grain,vec2(q.x*.246,q.y*.379)).rgb;
 vec3 b=texture2D(grain,vec2(q.x*.449+a.x*.051,q.y*.787)).rgb;
 float thread=sin(q.x*59.22+5.7*a.x+3.26*b.y);
 float fleck=smoothstep(.531,.777,b.g+.182*(b.b-.5)+.113*thread);
 float pulse=smoothstep(.262,.77,a.x+.162*thread);
 float shade=1.-smoothstep(.0,.121,v.y);
 float foam=max(shade*.75,smoothstep(.766,1.,v.y+.242*(a.y-.5)));
 vec3 pale=vec3(.86,.948,.977);
 vec3 wash=mix(tint,pale,clamp(.171+pulse*.26+.49*fleck+.622*foam,0.,1.));
 wash*=mix(vec3(1.),vec3(.738,.907,.991),night);
 gl_FragColor=vec4(wash,1.);
}`;
export function pour(ctx,parent,segments,enabled=()=>true){
 const {r,art,animate}=ctx;
 const m=new Forge(),froth=new Forge();
 for(const [p,drop,width,reach,shade='258585',side=0] of segments){
  const n=Math.max(2,Math.ceil(width*8)),length=13,phase=r(1,21);
  const F=(x,t)=>shift(p,x*width+side*t+.04*sin(x*17+phase)*t,-drop*t*t,reach*t+.047*cos(x*21+phase));
  for(let i=0;i<n;i++){
   const a=i/n-.5,b=a+1.031/n,c=tint(shade,r(.711,1.123));
   for(let j=0;j<length;j++){
    const u=j/length,v=(j+1)/length;
    const tc=(x,t)=>[x*width+phase,t];
    m.quad(F(a,u),F(b,u),F(b,v),F(a,v),c,FOAM,null,[tc(a,u),tc(b,u),tc(b,v),tc(a,v)]);
   }
  }
  for(let i=0;i<Math.floor(10+width*21);i++){
   const q=shift(F(r(-.591,.591),1),0,r(.02,.076),r(-.069,.307));
   const w=r(.04,.137);
   froth.ring(q,.698*w,w,r.pick(['b5dffd','93cccc','d3eee3','ffffff']),FOAM,6,'xz',.51,4.4);
   froth.tri(shift(q,-.031,0,.013),shift(q,.022),shift(q,.036,r(.051,.183),.089),'b0e8ec',FOAM);
  }
 }
 const time={value:0};
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,
  uniforms:{time,grain:art.u.grain,night:art.u.night}});
 const obj=m.bake(parent,mat);
 obj.name='Running water';
 const spray=froth.bake(obj,art.paint);
 animate((t,v,reduce,state)=>{
  time.value=t;
  obj.visible=enabled(state);
  spray.position.y=.019*sin(t*4.97);
 });
 return obj;
}
