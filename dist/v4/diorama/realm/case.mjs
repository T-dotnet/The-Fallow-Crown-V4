// A lacquered case that holds a pool, a brass plate with the name of the place,
// and the painted river it stands in. Nothing here casts into the scene, so
// the model inside keeps its own light and reflections.
import {Mesh,PlaneGeometry,ShaderMaterial,CanvasTexture,LinearMipmapLinearFilter} from '../../../shrine/vendor/three.module.min.js';
import {noise} from '../matter.mjs';
import {rim} from '../../scene/diorama.mjs';
export function outline({x,z0,z1,cut},grow=0){
 const a=x+grow,n=z0-grow,s=z1+grow,c=cut+grow*.414;
 return [[-a+c,n],[a-c,n],[a,n+c],[a,s-c],[a-c,s],[-a+c,s],[-a,s-c],[-a,n+c]];
}
const lit=`
 uniform vec3 sun,eye;
 vec3 polish(vec3 c,vec3 N,float brass){
  float light=max(dot(N,sun),0.);vec3 H=normalize(sun+eye);
  vec3 lin=c*(vec3(2.5,2.02,1.43)*light+mix(vec3(.17,.135,.10),vec3(.42,.47,.56),.5+.5*N.y));
  return lin+mix(vec3(.30,.27,.22)*.35,c*4.,brass)*pow(max(dot(N,H),0.),mix(44.,24.,brass))*light;
 }`;
export function showcase(art,shape,{floor=-1.06,title='',river,act=1,plaqueScale=1}={}){
 const parts=[],shared={sun:art.u.sun,eye:art.u.eye,clock:art.u.clockTime};
 const add=(g,m,name,order=0)=>{const mesh=new Mesh(g,m);mesh.name='Diorama · '+name;mesh.renderOrder=order;mesh.frustumCulled=false;art.hidden.add(mesh);parts.push(mesh);return mesh};
 // V4's lacquer and gold leaf, drawn deeper so that it stands on the river.
 const case_=rim(art,(grow,y)=>outline(shape,grow).map(([x,z])=>[x,y,z]),y=>floor+(y+.632)*(.115-floor)/.948,act);
 case_.name='Diorama · Lacquer and gold leaf';parts.push(case_);
 if(title){
  const pen=document.createElement('canvas');pen.width=1024;pen.height=192;
  const c=pen.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,1024,192);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
  c.font='600 92px Cinzel, Georgia, serif';c.letterSpacing='14px';c.fillText(title.toUpperCase(),519,102,900);
  c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(20,20,984,152);
  for(const x of [52,972]){c.beginPath();c.arc(x,96,9,0,7);c.fill()}
  const map=new CanvasTexture(pen);map.anisotropy=4;map.minFilter=LinearMipmapLinearFilter;map.generateMipmaps=true;
  const plate=add(new PlaneGeometry(2.72*plaqueScale,.51*Math.sqrt(plaqueScale)),new ShaderMaterial({uniforms:{...shared,map:{value:map}},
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
  plate.position.set(0,-.40,shape.z1+.2);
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
     float d=caseEdge(p,${box})-.18;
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
