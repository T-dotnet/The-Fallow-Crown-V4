import * as T from '../shrine/vendor/three.module.min.js';

// All pigments are mixed in the same display space as Glassfen.
const ground=`
float hash(vec2 p){
 vec3 r=fract(p.xyx*vec3(.1031,.11369,.13787));
 r+=dot(r,r.zyx+19.19);
 return fract((r.x+r.y)*r.z);
}
float wash(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
const vec2 sunrise=vec2(.437,.152);
const vec3 blue=vec3(.21,.338,.438);
const vec3 wine=vec3(.86,.438,.221);
const vec3 amber=vec3(1.,.794,.403);
float aureole(vec2 p){
 vec2 d=(p-sunrise)*vec2(.89,1.);
 return 1./(1.+dot(d,d)*12.);
}
vec3 fog(vec2 p){
 return mix(vec3(.354,.484,.543),vec3(.985,.712,.416),aureole(p));
}
float rays(vec2 p){
 vec2 d=p-sunrise;
 float a=atan(d.x,d.y);
 float shaft=wash(vec2(a*17.1,3.1))*.72+wash(vec2(a*64.,1.54))*.28;
 return .4+shaft*shaft;
}
`;

// Draw a single sky triangle pair in clip space. Reconstruct the ray
// from the asymmetric frustum, including the subtitle-safe lens shift.
export function dawn(uniforms){
 const material=new T.ShaderMaterial({uniforms,depthWrite:false,vertexShader:`
 varying vec3 direction;
 void main(){
  vec2 uv=(position.xy+projectionMatrix[2].xy)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  direction=vec3(uv,-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,1.,1.);
 }`,fragmentShader:`
 uniform float time;
 varying vec3 direction;
 ${ground}
 void main(){
  vec2 p=direction.xy/max(.2,-direction.z);
  vec2 d=p-sunrise;
  float h=max(0.,p.y),g=aureole(p);
  float low=exp(-h*5.1);
  vec3 base=mix(vec3(.054,.102,.212),blue,exp(-h*2.71));
  base=mix(base,vec3(.722,.526,.413),low*.856);
  base+=wine*g*.49;
  vec2 q=p*vec2(4.2,15.4)+vec2(.017*time,.0);
  float tuft=.51*wash(q)+.269*wash(q*2.21)+.155*wash(q*5.43)+.065*wash(q*16.);
  float cloud=smoothstep(.346,.658,tuft+.18*h)*smoothstep(.018,.227,h);
  vec3 bank=mix(vec3(.085,.136,.236),vec3(.53,.384,.346),g*.72+tuft*.23);
  bank+=amber*g*max(0.,.61-tuft)*1.5;
  vec3 c=mix(base,bank,cloud*.97);
  float streak=rays(p);
  c+=amber*g*(.084+.212*streak)*smoothstep(-.28,.15,d.y*-1.);
  c+=vec3(1.,.771,.43)*(.24/(1.+110.*dot(d,d))+.54*(1.-smoothstep(.032,.034,length(d))));
  // A wooded bank behind another, softer than the foreground roofs.
  for(int i=0;i<3;i++){
   float k=float(i);
   vec2 f=vec2(p.x*4.18+2.11*k,13.*k+.3);
   float ridge=.011+(.167-.048*k)*(.68*wash(f)+.224*wash(f*5.)+.073*wash(f*21.)+.042*wash(f*139.));
   float mask=1.-smoothstep(ridge-.0012,ridge+.0012,h);
   vec3 hill=mix(vec3(.091,.16,.227),fog(p),.77-.167*k);
   c=mix(c,hill,mask);
  }
  c=mix(c,fog(p),.69*exp(-h*43.));
  gl_FragColor=vec4(c,1.);
 }`});
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material);
 mesh.frustumCulled=false;
 mesh.renderOrder=-2;
 return mesh;
}

export function enamel(uniforms){
 return new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
 attribute vec3 pigment;
 attribute float surface;
 varying vec3 world,N,paint,local;
 varying vec2 tex;
 varying float tag;
 uniform float time;
 void main(){
  vec4 v=modelMatrix*vec4(position,1.);
  local=position;
  if(abs(surface-2.)<.5||surface>24.5)v.x+=.041*sin(v.x*1.73+v.z+time*1.26)*sin(v.y*1.78);
  world=v.xyz;
  tex=uv;
  tag=surface;
  N=mat3(modelMatrix)*normal;
  paint=pigment;
  gl_Position=projectionMatrix*viewMatrix*v;
 }`,fragmentShader:`
 varying vec3 world,N,paint,local;
 varying vec2 tex;
 varying float tag;
 uniform sampler2D queen;
 uniform float tesserae;
 ${ground}
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-world);
  n*=dot(n,v)<0.?-1.:1.;
  vec3 l=normalize(vec3(.681,.543,-.702));
  vec2 p=-v.xy/max(.18,v.z);
  float edge=pow(max(0.,1.-dot(n,v)),3.);
  float lit=max(0.,dot(n,l));
  float fill=max(0.,dot(n,vec3(-.28,.76,.571)));
  float gold=abs(tag-1.)<.5?1.:0.;
  vec2 cell=local.xy+vec2(.813,.523)*local.z;
  if(tag>24.5){
   // A fringe of near-parallel leaves on every descending switch.
   float u=tex.x+.058*sin(tex.y*9.+world.z)+.009*sin(39.*tex.y+local.x);
   float strand=floor(u*14.);
   float life=hash(vec2(strand,45.));
   float width=fract(u*14.+.08*sin(tex.y*38.+strand));
   if(width>.96-.46*tex.y||tex.y>.51+.48*life||tex.y<.087*(1.-life))discard;
  }
  float grain=wash(cell*11.47);
  float scribble=wash(cell*73.);
  vec3 c=paint*vec3(.254,.293,.372);
  c+=paint*(fill*vec3(.184,.204,.23)+lit*vec3(.579,.394,.174));
  c*=.726+.363*grain+.214*scribble;
  if(abs(tag-7.)<.5){
   c*=.76+.42*wash(vec2(local.x*107.+grain*3.,local.z*5.));
   c+=paint*vec3(.103,.051,.019);
  }
  if(gold>0.){
   vec3 r=reflect(-v,n);
   float shine=max(0.,dot(n,normalize(v+l)));
   float band=pow(.5+.5*sin(11.3*r.x+5.45*r.y),7.);
   c+=paint*(.057+.241*band);
   c+=vec3(.826,.614,.307)*(.569*pow(shine,27.)+.94*pow(shine,112.));
   c+=paint*.361*edge;
  }
  if(abs(tag-6.)<.5&&tesserae>.5){
   vec3 portrait=texture2D(queen,tex).rgb;
   float arch=1.-smoothstep(.419,.49,length((tex-vec2(.5,.446))*vec2(.966,.88)));
   float brush=.423+.284*arch+.107*grain+.087*tex.x;
   c=portrait*vec3(.958,.931,.907)*brush;
   c+=vec3(.026,.045,.076);
  }
  c+=vec3(.021,.037,.06);
  // Amber light grazes the upper edges. The cold flame socket remains
  // dark, even where the sun's radial shafts pass through the masonry.
  c+=vec3(.158,.091,.046)*edge*lit;
  float farMist=1.-exp(-.00072*pow(max(0.,length(cameraPosition-world)-5.),1.79));
  float mist=farMist*.548+.241*exp(-max(0.,world.y)*1.7)*smoothstep(4.,34.,cameraPosition.z-world.z);
  c=mix(c,fog(p),mist);
  c+=amber*.127*aureole(p)*rays(p)*smoothstep(7.,32.,cameraPosition.z-world.z);
  gl_FragColor=vec4(c,1.);
 }`});
}

// Tessellation falls away towards the horizon. Reconstruct the normal
// from the same four crossing swells for continuous reflected streaks.
const waves=`
uniform float time;
vec3 swell(vec2 at,vec2 k,float rate,float h){
 float phase=dot(at,k)+time*rate;
 return vec3(sin(phase),k*cos(phase))*h;
}
vec3 sea(vec2 at){
 return swell(at,vec2(.64,1.71),-1.42,.082)
  +swell(at,vec2(1.39,-.62),1.32,.046)
  +swell(at,vec2(-1.32,3.75),-2.16,.031)
  +swell(at,vec2(2.75,6.32),-2.82,.016);
}
`;
export function fen(uniforms){
 const mesh=new T.PlaneGeometry(2,2,82,92);
 const a=mesh.attributes.position;
 for(let i=0;i<a.count;i++){
  const t=(1-a.getY(i))*.5;
  const depth=1.+t*16.+t*t*41.+125.*t**16;
  a.setXYZ(i,a.getX(i)*(depth*1.26+1.1),0,-depth);
 }
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
 varying vec3 world;
 ${waves}
 void main(){
  world=position+vec3(cameraPosition.x,0.,cameraPosition.z);
  world.y=sea(world.xz).x;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,fragmentShader:`
 varying vec3 world;
 ${ground}
 ${waves}
 void main(){
  vec3 ray=normalize(world-cameraPosition);
  vec2 uv=world.xz;
  float distanceZ=cameraPosition.z-world.z;
  vec3 wave=sea(uv);
  float ripples=wash(uv*vec2(2.4,8.7)-vec2(time*.21,time*1.2));
  float flecks=wash(uv*vec2(5.7,31.46)+vec2(time*.46,-time*3.1));
  float jitter=ripples*.144+flecks*.081-.113;
  vec3 n=normalize(vec3(-wave.y+jitter,1.,-wave.z+jitter));
  vec3 refl=reflect(ray,n);
  vec2 p=vec2(ray.x,-ray.y)/max(.21,-ray.z);
  p+=vec2((refl.x-ray.x)*.74,.49*refl.y+jitter*.21);
  float g=aureole(p);
  vec3 c=mix(vec3(.023,.087,.132),vec3(.099,.294,.342),smoothstep(-.18,.24,wave.x));
  c+=vec3(.043,.085,.124)*ripples;
  float light=smoothstep(-.36,.51,-wave.z+jitter);
  c=mix(c,vec3(.361,.511,.563),light*light*.68);
  // A broken reflection of the apse and its two stair landings. The
  // analytic silhouette avoids rendering a second scene on phones.
  vec2 wall=(world.xy+vec2(p.x,p.y)*(world.z+2.));
  float arch=2.47+4.43*sqrt(max(0.,1.-pow(clamp(abs(wall.x+3.91)/3.79,0.,1.),2.)));
  float high=max(arch,10.2*(1.-smoothstep(1.2,2.,abs(wall.x+11.))));
  float shade=(1.-smoothstep(high-.21,high+.18,wall.y))*(1.-smoothstep(1.4,2.23,wall.x));
  shade*=smoothstep(-2.,2.,world.z);
  float lamp=(1.-smoothstep(.442,1.126,abs(world.x-2.79+p.x*(world.z-4.4))))*(1.-smoothstep(3.9,4.62,p.y*(world.z-4.4)));
  c=mix(c,vec3(.054,.112,.162)+vec3(.038,.053,.071)*ripples,max(shade,lamp)*.764);
  vec2 delta=p-sunrise;
  float track=exp(-abs(delta.x)*8.7);
  float sheet=pow(max(0.,1.-abs(delta.y)*2.64),4.);
  float shard=smoothstep(.43,.68,.64*ripples+.36*flecks);
  c+=wine*g*(.071+.156*sheet);
  c+=vec3(1.,.788,.432)*track*(.127+.804*sheet+.62*shard)*(.33+shard*.96)*(1.-.92*shade);
  c+=vec3(.241,.367,.402)*smoothstep(.188,.265,wave.x+jitter)*shard;
  c=mix(c,fog(p),smoothstep(22.,122.,distanceZ)*.926);
  gl_FragColor=vec4(c,1.);
 }`});
 const result=new T.Mesh(mesh,material);
 result.frustumCulled=false;
 return result;
}
