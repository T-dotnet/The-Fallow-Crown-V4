import * as T from '../../shrine/vendor/three.module.min.js';
import {Forge,PI,sin,cos,rng,shift,GLAZE,METAL} from '../../shrine/forge.mjs';

// Each row is a real lip, lower receiver and clear width. The south edge of
// the upper walk ends at z = −0.5. All the shelves are below that walk.
export const weirs=Object.freeze([
 [-.22,2.032,-.501,-.017,-.115,.324],
 [1.47,2.032,-.501,1.465,-.402,.318],
 [1.47,1.479,-.392,.929,-.291,.249],
 [1.47,.943,-.281,.489,-.178,.306],
 [1.47,.506,-.165,-.017,-.039,.327],
 [2.13,2.032,-.501,.926,-.337,.307],
 [2.13,.941,-.326,-.017,-.083,.277]
].map(Object.freeze));

function mouth(m,[x,h,z,b,target,w]){
 const lip=[x,h,z],sill=h>2;
 const depth=sill?.068:-z-.489;
 if(sill){
  m.box(shift(lip,0,-.021),[w+.075,.048,.116],'193744',GLAZE);
  m.box(shift(lip,0,-.022,.059),[w+.073,.013,.017],'f4c96e',METAL);
 }else{
  const open=shift(lip,0,-.023,depth*.79);
  const reach=depth*.79*-1+.033;
  m.lathe(open,[[-.195,.044,reach*.43],[-.139,w*.43,reach*.67],
   [-.04,w*.702,reach],[0,w*.729,reach+.012]],(j,i)=>j===1?(i%2?'27636a':'1f4758'):'b17635',GLAZE,12);
  for(const [dy,c] of [[-.037,'814a28'],[-.012,'f6cf79']])
   m.lathe(open,[[dy,w*.744,reach+.019],[dy+.011,w*.744,reach+.019]],c,METAL,12);
  for(let i=0;i<5;i++){
   const a=(i-2)*.49;
   const stone=shift(open,sin(a)*w*.699,-.083,cos(a)*reach*.958);
   m.oval(stone,[.014,.028,.011],i===2?'faaf54':'c18a46',METAL,4,2);
  }
  m.lathe(open,[[.001,w*.64,reach],[.01,w*.631,reach]],'66c9bd',GLAZE,16);
 }
 for(const s of [-1,1]){
  const p=shift(lip,(w*.5+.032)*s,-.041,.008);
  m.box(p,[.049,.092,.112],'3c4651');
  m.box(shift(p,0,.041),[.053,.009,.124],'dfa653',METAL);
  m.rod(shift(p,0,0,.053),shift(p,0,0,.067),.027,.016,'f4c776',METAL,6);
 }
}

const vertexShader=`
attribute vec4 flow;
uniform float time;
varying vec4 path;
varying vec3 world;
void main(){
 world=position;
 path=flow;
 float phase=flow.y*flow.z-time;
 float sway=sin(36.*flow.x+21.*phase)+.63*cos(13.*phase+11.*flow.x+flow.w);
 world.x+=.0094*sway*flow.y;
 world.z+=.006*sin(13.*flow.x+phase*29.)+.006*sway*flow.y;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const fragmentShader=`
uniform sampler2D grain;
uniform vec3 energy,spell;
uniform float time,sea;
varying vec4 path;
varying vec3 world;
void main(){
 if(world.y<sea-.002)discard;
 float v=path.y;
 vec2 uv=vec2(path.x+path.w,v*path.z-time);
 vec3 a=texture2D(grain,uv*vec2(.52,.582)).rgb;
 vec3 b=texture2D(grain,uv*vec2(1.47,1.07)+a.r*.067).rgb;
 float l=.62*a.g+.36*b.r;
 float edge=min(path.x,1.-path.x)+(.28*(a.r-.45)+.16*(b.g-.53))*(.29+v);
 float torn=smoothstep(.33,.86,v)*smoothstep(.54,.77,.53*a.g+.49*b.b+.114*sin(path.x*18.+path.w));
 float hair=1.-smoothstep(.018,.074,abs(path.x-.23-.18*cos(path.w)));
 float split=(.42+.42*smoothstep(.08,.58,v))*hair;
 float fringe=smoothstep(.0,.072,edge);
 float vein=sin(path.x*39.+a.r*9.4+b.r*6.2+path.w);
 float brush=smoothstep(.207,.792,l+.092*vein);
 float lace=clamp(.65*(1.-smoothstep(.0,.11,edge))+.55*(1.-smoothstep(.01,.23,v))+
   .67*smoothstep(.828,.99,v)+.49*(1.-smoothstep(.0,.102,world.y-sea))+
   smoothstep(.612,.824,l+.136*vein),0.,1.);
 vec3 c=mix(vec3(.021,.171,.228),vec3(.327,.663,.656),brush);
 c=mix(c,vec3(.835,.938,.91),lace);
 float sun=smoothstep(.81,.985,b.g)*(.4+.37*(1.-path.x));
 c=mix(c,vec3(1.,.876,.63),sun);
 c+=energy*.42*exp(-length(world-spell)*1.32);
 gl_FragColor=vec4(c,fringe*(.703+.259*lace)*(1.-.77*torn)*(1.-split));
}`;
const sprayVertex=`
attribute vec4 motion;
attribute vec2 sparkle;
uniform float time,sea;
uniform vec2 viewport;
varying float alpha,age;
void main(){
 vec3 q=position;
 float life=max(.12,sqrt(8.*motion.y/9.81));
 age=fract(motion.w+time/life);
 q.xz+=motion.xz*age;
 q.y=max(q.y,sea)+.017+4.*age*(1.-age)*motion.y;
 alpha=sin(3.141592*age)*sparkle.y;
 gl_PointSize=clamp(.5*viewport.x*projectionMatrix[0][0]*sparkle.x,1.,7.);
 gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
}`;
const sprayFragment=`
varying float alpha,age;
void main(){
 vec2 d=(gl_PointCoord-.5)*vec2(2.84,2.);
 gl_FragColor=vec4(mix(vec3(.97,.991,.948),vec3(.664,.911,.941),age),
  (1.-smoothstep(.08,1.,dot(d,d)))*alpha);
}`;

export function cataracts(art){
 const m=new Forge(),r=rng(52921);
 const points=[],paths=[],indices=[],beads=[],motion=[],sparkle=[];
 for(const row of weirs){
  mouth(m,row);
  const [x,y,z,base,target,width]=row;
  const drop=y-base,duration=Math.sqrt(2*drop/9.81),seed=r(0,23);
  const nx=10,ny=Math.ceil(drop*7)+8;
  for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){
   const u=j/nx,t=i/ny;
   const curl=.33*t+.67*(1-Math.exp(-7*t));
   const w=width*(1-.214*sin(PI*t)+.077*sin(16*t+seed));
   const v=points.length/3;
   points.push(x+w*(u-.5)+.013*t*sin(t*9+seed)+.035*sin(seed)*t,y-drop*t*t,
    z+curl*(target-z)+.009*Math.sin(seed+u*18+t*5));
   paths.push(u,t,duration,seed);
   if(i&&j)indices.push(v-nx-2,v-1,v,v,v-nx-1,v-nx-2);
  }
  const sea=base<0;
  for(let i=0;i<(sea?49:18);i++){
   const h=r(.021,sea?.221:.081)*r(.51,1.01);
   beads.push(x+r(-.49,.49)*width,base,target+r(-.031,.02));
   motion.push(r(-.13,.13),h,r(.014,sea?.21:.061),r());
   sparkle.push(r(.012,.036),r(.53,.967));
  }
 }
 m.bake(art.solids,art.paint).name='Cloisonné spill bowls';
 const uniforms={...art.u,time:{value:0}};
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setAttribute('flow',new T.Float32BufferAttribute(paths,4));
 g.setIndex(indices);g.computeBoundingSphere();g.boundingSphere.radius+=.063;
 const film=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
   transparent:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide});
 const falls=new T.Mesh(g,film);
 falls.name='The four descents';falls.renderOrder=1;art.hidden.add(falls);
 const spray=new T.BufferGeometry();
 spray.setAttribute('position',new T.Float32BufferAttribute(beads,3));
 spray.setAttribute('motion',new T.Float32BufferAttribute(motion,4));
 spray.setAttribute('sparkle',new T.Float32BufferAttribute(sparkle,2));
 spray.computeBoundingSphere();spray.boundingSphere.radius+=.752;
 const material=new T.ShaderMaterial({uniforms,vertexShader:sprayVertex,fragmentShader:sprayFragment,
  transparent:true,depthWrite:false});
 const drops=new T.Points(spray,material);
 drops.name='Splashes from the copper lips';drops.renderOrder=2;
 art.hidden.add(drops);
 return {falls,drops,tick(t){uniforms.time.value=t}};
}
