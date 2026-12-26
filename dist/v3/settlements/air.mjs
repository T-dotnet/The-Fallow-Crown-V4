import * as T from '../../shrine/vendor/three.module.min.js';
import {Forge,rng,shift,rgb,TAU,lerp,gilt} from '../../shrine/forge.mjs';
import {strut,star} from '../../shrine/road-craft.mjs';

// A cold evening sky over the estuary and a ground of hammered gold over
// Chalk Hollow. The metal leaf and star positions are fixed in the world.
// A pan reveals a different part of the same vault.
const vaultVertex=
'varying vec3 site; void main(){site=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const vaultFragment=[
'varying vec3 site; uniform float evening; uniform sampler2D grain;',
'float rnd(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}',
'float fog(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(rnd(i),rnd(i+vec2(1,0)),u.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),u.x),u.y);}',
'void main(){',
' vec2 p=site.xy;float y=smoothstep(.04,4.23,p.y);',
' vec4 gouge=texture2D(grain,p*vec2(.254,.32));',
' float flecks=(gouge.y-.5)*.51+(gouge.z-.5)*.34+(.52-gouge.w)*.68;',
' float ridge=fog(p*vec2(.61,4.16)+2.41*gouge.r);',
' float dust=fog(p*6.8)+fog(p*1.6+2.18*gouge.y)*.5;',
' vec3 col; vec2 center=evening>.5?vec2(2.274,3.165):vec2(-7.329,3.711);',
' vec2 ray=p-center; float d=length(ray),a=atan(ray.y,ray.x);',
' if(evening>.5){',
'  col=mix(vec3(.94,.39,.19),vec3(.213,.174,.389),smoothstep(.64,2.411,p.y+.23*ridge+.19*gouge.r));',
'  col=mix(col,vec3(.019,.087,.229),smoothstep(1.47,3.72,p.y+ridge*.215));',
'  float stain=texture2D(grain,p*vec2(.072,.265)).g;',
'  float wisp=smoothstep(.641,.906,ridge*.594+.51*stain+flecks*.15);',
'  col+=vec3(.52,.297,.143)*wisp*(1.-.83*y)+vec3(.097,.107,.18)*dust*.29;',
'  vec2 field=p*2.35;vec2 star=fract(field)-.5;float seed=rnd(floor(field));',
'  star+=.316*sin(vec2(47.2,89.3)*seed);float dist=length(star);',
'  float beam=exp(-134.*abs(star.x)-11.*abs(star.y))+exp(-124.*abs(star.y)-17.*abs(star.x));',
'  col+=vec3(1.,.809,.421)*step(.513,seed)*(exp(-43.*dist)+.967*beam*step(.899,seed));',
'  col+=vec3(.619,.361,.196)*exp(-d*1.519);',
'  float moon=1.-smoothstep(.459,.483,d);',
'  float shade=1.-smoothstep(.441,.456,length(ray-vec2(.182,.147)));',
'  col=mix(col,vec3(.09,.127,.254)*(.871+.191*dust+.263*flecks),moon*shade);',
'  col=mix(col,vec3(1.164,.986,.624)*(.83+.24*dust+.512*flecks),moon*(1.-shade));',
'  float ticks=smoothstep(.891,.96,cos(a*48.))*(1.-smoothstep(.014,.057,abs(d-.638)));',
'  float pen=1.-smoothstep(.005,.017,abs(d-.547));',
'  col+=vec3(.97,.749,.351)*(pen+.559*ticks);',
' }else{',
'  vec2 tile=p*vec2(.631,.757)+gouge.z*.016;',
'  vec2 edge=abs(fract(tile)-.5);float seam=smoothstep(.481,.505,max(edge.x,edge.y));',
'  float leaf=rnd(floor(tile));float tone=.86+.214*leaf+.266*flecks+.083*ridge-.238*seam;',
'  col=mix(vec3(1.05,.846,.394),vec3(.987,.562,.147),y)*tone;',
'  col+=vec3(.236,.149,.029)*dust;',
'  float spoke=sin(a*23.+.641*sin(13.*d));',
'  float lobes=smoothstep(.78,.93,spoke)*smoothstep(.361,.51,d)*(1.-smoothstep(.791,2.183,d));',
'  float line=smoothstep(.928,.996,cos(51.*a+.299*sin(4.*d)))*(1.-smoothstep(.518,2.956,d));',
'  col=mix(col,vec3(.823,.177,.046)*tone,.87*lobes);col+=.203*line;',
'  col=mix(col,vec3(.861,.158,.026)*tone,1.-smoothstep(.401,.438,d));',
'  col+=vec3(.432,.261,.049)*(1.-smoothstep(.019,.039,abs(d-.44)));',
'  col+=vec3(.344,.191,.021)*smoothstep(.41,.82,sin(a*11.+d*12.))*(1.-smoothstep(.248,.39,d));',
' }',
// The long backboard meets the painted river in layers of cut, gilded hills.
'#ifdef MINIATURE',
' for(int layer=0;layer<3;layer++){',
'  float i=float(layer),x=p.x*(.52+i*.18)+i*3.48;',
'  float peak=.89-i*.59+.33*sin(x)+.158*sin(x*2.347)+.223*abs(sin(x*1.387));',
'  float edge=peak-p.y+.12*(ridge-.48)+.136*flecks;',
'  vec3 hill=mix(vec3(.8,.393,.163),vec3(.31,.189,.147),i*.5);',
'  hill=mix(hill,mix(vec3(.381,.202,.265),vec3(.061,.098,.201),i*.5),evening);',
'  float cut=step(.51,fract(x*.87-.76*p.y+.139*gouge.r));',
'  hill*=.902+.12*ridge+.055*dust+.151*cut;',
'  col=mix(col,hill,smoothstep(-.017,.041,edge));',
'  col+=vec3(.34,.187,.055)*(1.-smoothstep(.012,.057,abs(edge)));',
' }',
' col=mix(mix(vec3(.071,.189,.222),vec3(.029,.075,.15),evening),col,smoothstep(-1.07,-.42,p.y));',
'#endif',
' col+=vec3(.117,.162,.209)*flecks;gl_FragColor=vec4(col,1.);',
'}'
].join('\n');

// A votive ship, the Wain and a single star in the dark limb of the
// moon. They hang just in front of the vault, behind the chapel dome.
function mariners(art){
 const m=new Forge();
 const links=(path,diam=.085)=>{
  const rope=path.map(([x,y])=>[x,y,-12.706]);
  for(let i=1;i<rope.length;i++){
   const A=rope[i-1],B=rope[i];
   for(let j=0;j<7;j++)strut(m,lerp(A,B,j/7),lerp(A,B,(j+.83)/7),.009,'715625',0,4);
  }
  for(const [j,p] of rope.entries()){
   star(m,p,diam*(j%3?.647:1),gilt,4);
   if(j%3===0)m.ring(p,diam*.61,diam*.738,'c99a47',0,12,'xy');
  }
 };
 links([[-6.337,2.489],[-5.691,2.117],[-4.384,2.186],[-3.724,2.623],[-5.223,2.473],[-6.337,2.489]],.087);
 links([[-5.223,2.473],[-5.133,3.779],[-4.082,2.891],[-5.187,2.726]],.112);
 links([[-5.189,3.552],[-6.019,2.743],[-5.491,2.772]],.063);
 links([[3.571,2.697],[4.02,3.186],[4.508,3.525],[5.01,3.466],[5.399,2.927],[6.104,3.148],[6.092,3.793],[5.01,3.466]],.096);
 star(m,[2.439,3.309,-12.711],.144,gilt,8);
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
  opacity:.89,blending:T.AdditiveBlending,depthWrite:false});
 const section=m.bake(art.hidden,material);
 section.geometry.setAttribute('color',section.geometry.getAttribute('pigment'));
 section.name='The ship and the Wain';
}
export function vault(art,night,model=false){
 const mat=new T.ShaderMaterial({vertexShader:vaultVertex,fragmentShader:vaultFragment,defines:model?{MINIATURE:1}:{},
  uniforms:{evening:{value:night?1:0},grain:art.u?.grain||{value:null}},side:T.DoubleSide});
 const loom=new T.PlaneGeometry(model?200:33,model?76:12);
 loom.translate(0,model?36.8:5,-12.86);
 const ceiling=new T.Mesh(loom,mat);
 ceiling.name=night?'The crescent over the harbour':'Solstice · beaten gold';
 art.hidden.add(ceiling);
 if(night)mariners(art);
}

const particleVertex=[
'attribute vec2 corner;attribute vec4 nature;attribute vec3 ink;',
'uniform float moment;varying vec2 v;varying vec4 wash;varying float kind;',
'void main(){',
' vec3 point=position;kind=nature.x;float radius=nature.y,alpha=nature.w,t=moment+nature.z;',
' if(kind<.5){alpha*=.875+.114*sin(4.541*t)+.079*cos(7.21*t);}',
' else{',
'  float life=fract(t*(kind<1.5?.179:.719));',
'  float h=kind<1.5?1.283:1.027;',
'  alpha*=4.*life*(1.-life);point.y+=h*life;',
'  point.x+=life*(kind<1.5?.539+.133*sin(t*3.54):.344*sin(t*4.32));',
'  point.z+=.072*sin(t*.71);radius*=kind<1.5?(.5+life):1.;',
' }',
' v=corner;wash=vec4(ink,alpha);',
' vec4 p=modelViewMatrix*vec4(point,1.);p.xy+=corner*radius;p.z+=.021;gl_Position=projectionMatrix*p;',
'}'
].join('\n');
const particleFragment=[
'varying vec2 v;varying vec4 wash;varying float kind;',
'void main(){float d=dot(v,v);float alpha=kind<.5?exp(-6.43*d)+.87*exp(-62.*d):exp(-4.75*d);',
' gl_FragColor=vec4(wash.rgb,alpha*wash.a);}'
].join('\n');

// One depth-tested layer. The glow remains behind a passing figure, and
// the worker can interrupt a spark as it rises out of the furnace.
export function embers(art,night,lights,ticks,chimney){
 const p=[],v=[],params=[],colors=[],r=rng(39974);
 const add=(point,kind,radius,c,alpha)=>{
  const phase=r(0,TAU);
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   p.push(...point);v.push(x,y);params.push(kind,radius,phase,alpha);colors.push(...rgb(c));
  }
 };
 for(const point of lights){
  add(point,0,night?.931:.821,'ff9329',night?.41:.237);
  add(point,0,.389,'ffdc72',night?.331:.19);
 }
 for(let i=0;i<19;i++)add(chimney||[-8.607,night?4.964:5.107,-.542],1,.42,
   chimney?'a6bdc3':'dcc594',chimney?.067:night?.114:.158);
 if(!night&&!chimney){
  const kiln=[6.333,1.274,6.926];
  add(kiln,0,1.985,'ff6c14',.472);
  add(kiln,0,.941,'ffb535',.482);
  for(let i=0;i<27;i++)add(shift(kiln,r(-.326,.353),0,r(.033,.246)),2,r(.021,.048),'ff9e22',1.731);
 }
 const cloud=new T.BufferGeometry();
 for(const [name,array,size] of [['position',p,3],['corner',v,2],['nature',params,4],['ink',colors,3]])
  cloud.setAttribute(name,new T.Float32BufferAttribute(array,size));
 const moment={value:0};
 const mat=new T.ShaderMaterial({vertexShader:particleVertex,fragmentShader:particleFragment,transparent:true,
  depthWrite:false,blending:T.AdditiveBlending,uniforms:{moment}});
 const air=new T.Mesh(cloud,mat);air.name='Lamp oil, hearth smoke and cinders';air.frustumCulled=false;air.renderOrder=5;
 art.hidden.add(air);ticks.push(t=>moment.value=t);
}
