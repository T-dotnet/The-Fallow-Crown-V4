// A walnut case that holds a pool, a brass plate with the name of the place,
// and the painted river it stands in. Nothing here casts into the scene, so
// the model inside keeps its own light and reflections.
import {BufferGeometry,Float32BufferAttribute,Mesh,PlaneGeometry,ShaderMaterial,CanvasTexture,DoubleSide,LinearMipmapLinearFilter} from '../../../shrine/vendor/three.module.min.js';
import {noise} from '../matter.mjs';
export function outline({x,z0,z1,cut},grow=0){
 const a=x+grow,n=z0-grow,s=z1+grow,c=cut+grow*.414;
 return [[-a+c,n],[a-c,n],[a,n+c],[a,s-c],[a-c,s],[-a+c,s],[-a,s-c],[-a,n+c]];
}
function shell(shape,floor){
 const pos=[],norm=[],kind=[],path=[];
 // Offset from the pool, height, and what the face is made of.
 const profile=[[0,-.30,0],[0,.075,0],[.035,.095,1],[.095,.095,1],[.105,.075,0],[.115,.115,0],[.34,.115,0],[.38,.075,0],[.38,floor+.24,0],[.47,floor+.18,0],[.47,floor-.10,0]];
 const rows=profile.map(([grow,y])=>outline(shape,grow).map(([x,z])=>[x,y,z]));
 for(let j=1;j<rows.length;j++)for(let i=0;i<8;i++){
  const k=(i+1)%8,a=rows[j-1][i],b=rows[j-1][k],c=rows[j][k],d=rows[j][i];
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
  let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(q=>-q/l);
  for(const q of [a,b,c,a,c,d]){pos.push(...q);norm.push(...n);kind.push(profile[j][2]&&profile[j-1][2]?1:0);path.push(i)}
 }
 const g=new BufferGeometry();
 for(const [name,list,n] of [['position',pos,3],['normal',norm,3],['kind',kind,1],['side',path,1]])g.setAttribute(name,new Float32BufferAttribute(list,n));
 return g;
}
const vertex=`attribute float kind,side;varying vec3 w,n;varying float metal,board;
 void main(){metal=kind;board=side;w=(modelMatrix*vec4(position,1.)).xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const lit=`
 uniform vec3 sun,eye;
 vec3 polish(vec3 c,vec3 N,float brass){
  float light=max(dot(N,sun),0.);vec3 H=normalize(sun+eye);
  vec3 lin=c*(vec3(2.5,2.02,1.43)*light+mix(vec3(.17,.135,.10),vec3(.42,.47,.56),.5+.5*N.y));
  return lin+mix(vec3(.30,.27,.22)*.35,c*4.,brass)*pow(max(dot(N,H),0.),mix(44.,24.,brass))*light;
 }`;
export function showcase(art,shape,{floor=-1.06,title='',river}={}){
 const parts=[],scans=art.scans,shared={sun:art.u.sun,eye:art.u.eye,clock:art.u.clockTime,scanColour:scans.scanColour,scanRelief:scans.scanRelief};
 const add=(g,m,name,order=0)=>{const mesh=new Mesh(g,m);mesh.name='Diorama · '+name;mesh.renderOrder=order;mesh.frustumCulled=false;art.hidden.add(mesh);parts.push(mesh);return mesh};
 add(shell(shape,floor),new ShaderMaterial({side:DoubleSide,uniforms:shared,vertexShader:vertex,fragmentShader:noise+scans.glsl+lit+`
  varying vec3 w,n;varying float metal,board;
  void main(){
   vec3 N=normalize(n);if(dot(N,eye)<0.)N=-N;
   vec2 t=normalize(vec2(N.z,-N.x)+vec2(1.e-5,0.));
   bool top=abs(N.y)>.8;
   // Each of the eight boards runs lengthwise and has its own cut.
   float a=board*.785398;vec2 way=vec2(cos(a),sin(a));
   float along=dot(w.xz,top?way:t),over=top?dot(w.xz,vec2(-way.y,way.x)):w.y;
   vec2 cut=vec2(along*.23,over*.50+.37*board);
   vec3 c=pow(texture(scanColour,vec3(cut,S_WALNUT)).rgb,vec3(2.2)),r=texture(scanRelief,vec3(cut,S_WALNUT)).rgb;
   c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.35,.95,.62),.45)*1.2*mix(.7,1.1,r.z);
   c*=.80+.42*mFbm(w*vec3(.7,3.,.7));
   N=mTilt(N,vec3(t.x,0.,t.y)*(r.x*2.-1.)+vec3(0.,1.,0.)*(r.y*2.-1.),.45);
   if(metal>.5)c=mix(vec3(.24,.135,.045),vec3(.50,.32,.11),mNoise(w*vec3(14.,30.,14.)));
   vec3 lin=polish(c,N,metal);
   lin*=mix(.30,1.,smoothstep(${floor.toFixed(3)},${(floor+.5).toFixed(3)},w.y));
   gl_FragColor=vec4(mDevelop(lin),.4);
  }`}),'Walnut case');
 if(title){
  const pen=document.createElement('canvas');pen.width=1024;pen.height=192;
  const c=pen.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,1024,192);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
  c.font='600 92px Cinzel, Georgia, serif';c.letterSpacing='14px';c.fillText(title.toUpperCase(),519,102,900);
  c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(20,20,984,152);
  for(const x of [52,972]){c.beginPath();c.arc(x,96,9,0,7);c.fill()}
  const map=new CanvasTexture(pen);map.anisotropy=4;map.minFilter=LinearMipmapLinearFilter;map.generateMipmaps=true;
  const plate=add(new PlaneGeometry(2.72,.51),new ShaderMaterial({uniforms:{...shared,map:{value:map}},
   vertexShader:'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:noise+lit+`uniform sampler2D map;varying vec2 v;varying vec3 w;
    void main(){
     float ink=texture2D(map,v).r;vec2 g=vec2(dFdx(ink),dFdy(ink));
     vec3 c=mix(vec3(.26,.150,.050),vec3(.50,.325,.115),mFbm(w*vec3(3.,22.,1.)));
     c=mix(c,vec3(.030,.018,.012),ink);
     vec2 e=abs(v-.5);float edge=smoothstep(.49,.5,e.x)+smoothstep(.455,.5,e.y);
     vec3 N=normalize(vec3(-g.x*.35,.10+g.y*.35+.12*edge,1.));
     gl_FragColor=vec4(mDevelop(polish(c,N,1.-ink)*1.15),.4);
    }`}),'Name plate',1);
  plate.position.set(0,-.40,shape.z1+.392);
 }
 // The river below: broad opaque strokes, warm where the sky falls on it.
 const {x,z0,z1,cut}=shape,box=`vec4(${x.toFixed(3)},${z0.toFixed(3)},${z1.toFixed(3)},${cut.toFixed(3)})`;
 const inside=`float caseEdge(vec2 p,vec4 b){
  float mid=.5*(b.y+b.z),half_=.5*(b.z-b.y);vec2 q=abs(vec2(p.x,p.y-mid))-vec2(b.x,half_);
  float bevel=(q.x+q.y+b.w)*.7071;
  return max(length(max(q,0.))+min(max(q.x,q.y),0.),bevel);
 }`;
 if(river){
  const plane=add(new PlaneGeometry(130,130),new ShaderMaterial({uniforms:{...shared,deep:{value:river.deep},pale:{value:river.pale},glint:{value:river.glint},haze:{value:river.haze}},
   vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:noise+inside+`uniform vec3 deep,pale,glint,haze;uniform float clock;varying vec3 w;
    void main(){
     vec2 p=w.xz;float t=clock*.05;
     float d=caseEdge(p,${box})-.47;
     // Long strokes laid across the current, with smaller ones on top.
     float a=mFbm(vec3(p.x*.17+t,p.y*.62,2.)),b=mFbm(vec3(p.x*.50-t*1.3,p.y*2.3+a*2.,7.)),c=mFbm(vec3(p.x*1.3+t,p.y*6.5+b*1.5,4.));
     vec3 q=mix(deep,pale,smoothstep(.30,.74,.62*a+.38*b));
     q=mix(q,pale*1.32,smoothstep(.60,.71,c)*.55);
     float far=smoothstep(3.,-16.,p.y);
     q=mix(q,glint,smoothstep(.56,.70,b+.12*far)*(.18+.62*far)*smoothstep(.42,.60,c));
     // Contact shadow and two broken ripples round the case.
     q*=mix(.30,1.,smoothstep(-.1,1.35,d+.35*(a-.5)));
     float ring=smoothstep(.055,.0,abs(d-.20-.10*b));
     q+=pale*ring*smoothstep(.42,.60,c)*.75;
     q=mix(q,haze,smoothstep(7.,34.,length(p*vec2(.62,1.)))*.92);
     gl_FragColor=vec4(q,.12);
    }`}),'Painted river',-1);
  plane.rotation.x=-Math.PI/2;plane.position.y=floor;
 }
 // Keep the clear pool inside the case.
 const sea=art.water.material,key='void main(){';
 if(!sea.fragmentShader.includes('caseEdge')){
  const at=sea.fragmentShader.lastIndexOf(key);
  sea.uniforms.poolShape={value:null};
  sea.fragmentShader=sea.fragmentShader.slice(0,at)+inside+'uniform vec4 poolShape;\n'+key+' if(poolShape.x>0.&&caseEdge(p.xz,poolShape)>.03)discard;\n'+sea.fragmentShader.slice(at+key.length);
  sea.needsUpdate=true;
 }
 const pool=sea.uniforms.poolShape;
 return {show(on){for(const m of parts)m.visible=on;if(on)pool.value=vec(x,z0,z1,cut)},parts};
}
const vec=(x,y,z,w)=>({x,y,z,w});
