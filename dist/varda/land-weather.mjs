import {BufferGeometry,Float32BufferAttribute,DoubleSide,Mesh,ShaderMaterial} from '../shrine/vendor/three.module.min.js';
import {rgb} from '../shrine/forge.mjs';

// Folded paper, leaves, driven rain, drips and hoarfrost all share one
// dynamic draw. The paper turns edge-on as it falls. Each drop terminates
// on its own terrace so bursts of rain never run up the sides of a dais.
const vertexShader=`
attribute vec3 origin;
attribute vec4 drift;
uniform float time,tide;
varying vec2 pane;
varying float strength;
varying float index;
void main(){
 vec2 p=position.xy;
 pane=p;
 index=drift.x;
 float life=fract(time*drift.z+drift.x);
 float h=1.-life;
 float phase=time*1.7+drift.x*63.;
 float fac=smoothstep(.0,.1,h)*(1.-smoothstep(.84,1.,h));
 vec3 q=origin;
 q.y=max(q.y,tide)+h*drift.y;
 #ifdef SHOWER
  q+=vec3(.011*p.x+.028*p.y,.095*p.y,0.)*drift.w;
  #ifdef OPEN_AIR
   q.x+=.33*h*drift.y;
   q.z+=.058*h*drift.y;
  #endif
  strength=(.12+.39*drift.w)*fac;
 #else
  float bend=.038*p.y*drift.w;
  q.x+=cos(phase*.84)*.205+h*1.42;
  q.z+=sin(phase*.63)*.22;
  q.y+=.085*sin(phase)+bend*cos(phase);
  q.x+=.014*p.x*drift.w+.72*bend*sin(phase);
  q.z+=.018*p.x*drift.w*cos(phase*1.7)+bend*.58*sin(phase);
  strength=(.38+.55*drift.w)*fac;
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
}`;
const fragmentShader=`
uniform vec3 light;
varying vec2 pane;
varying float strength;
varying float index;
void main(){
 vec2 v=abs(pane);
 float alpha=1.-smoothstep(.86,1.,v.y+.48*v.x);
 vec3 c=mix(light,vec3(.96,.93,.84),index*.72);
 #ifdef SHOWER
  c=vec3(.63,.82,.98);
  alpha*=1.-v.x*.74;
 #else
  c*=1.-.14*step(pane.x,0.);
 #endif
 gl_FragColor=vec4(c,alpha*strength);
}`;

export function weather({art,board,r,k,updates}){
 const shower=['rain','drips'].includes(k.air),sky=k.air!=='drips';
 const positions=[],origins=[],drift=[];
 for(let i=0;i<(shower?497:201);i++){
  let x=r(-8,8),z=r(-6.5,6.5);
  if(!sky){
   const tile=board.cell(r.pick(board.pools));
   x=tile.x+r(-.414,.414);z=tile.z+r(-.411,.411);
  }
  const id=board.coords(Math.round(x+(board.width-1)/2),Math.round(z+(board.height-1)/2));
  const y=board.cell(id)?.y??.03;
  const v=[r(),r(3,6.6),shower?r(.84,1.53):r(.078,.127),r(.61,1.26)];
  if(k.air==='snow')v[3]*=.63;
  for(const [u,w] of [[-1,1],[-1,-1],[1,-1],[-1,1],[1,-1],[1,1]]){
   positions.push(u,w,0);origins.push(x,y,z);drift.push(...v);
  }
 }
 const geometry=new BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['origin',origins,3],['drift',drift,4]])
  geometry.setAttribute(name,new Float32BufferAttribute(data,size));
 const time={value:0};
 const air=new Mesh(geometry,new ShaderMaterial({
  vertexShader,fragmentShader,uniforms:{time,tide:art.u.sea,light:{value:rgb(k.air==='gold'?'ffba4c':'f2e6cd')}},
  defines:{...(shower?{SHOWER:1}:{}),...(sky?{OPEN_AIR:1}:{})},
  transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true
 }));
 air.name='Weather · '+k.air;air.frustumCulled=false;air.renderOrder=5;
 art.hidden.add(air);
 updates.push((t,state,view,still)=>{time.value=t;air.visible=!still});
}
