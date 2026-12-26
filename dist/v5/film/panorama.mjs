// A curved cyclorama for the mountains of Varda. The gold light breaks
// through the blue hour above a series of separately cut mountain ridges.
import * as T from '../../shrine/vendor/three.module.min.js';
import {shift,rng,lerp,PI,TAU,sin,cos,blend,tint} from '../../shrine/forge.mjs';
import {cut} from '../../prologue/lesson-tools.mjs';

// Fine broken strokes stay registered to the carving while the lens moves.
// No screen-space grain. The coarser marks survive a distant camera.
export function woodcut(root,scale=1){
 const seen=new Set();
 root.traverse(o=>{
  const m=o.material;
  if(!m?.isMeshStandardMaterial||!m.vertexColors||seen.has(m))return;
  seen.add(m);
  m.customProgramCacheKey=()=> 'v5-woodcut';
  m.onBeforeCompile=s=>{
   s.uniforms.scaleOfBrush={value:scale};
   s.vertexShader='varying vec3 carved;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\ncarved=position;');
   s.fragmentShader=`varying vec3 carved;
    uniform float scaleOfBrush;
    float burr(vec2 p){
     vec3 k=fract(p.xyx*vec3(.1231,.1561,.1043));k+=dot(k,k.yzx+31.9);return fract((k.x+k.y)*k.z);
    }
    float wash(vec2 v){
     vec2 p=floor(v),f=fract(v);f=f*f*(3.-2.*f);
     return mix(mix(burr(p),burr(p+vec2(1.,0.)),f.x),mix(burr(p+vec2(0.,1.)),burr(p+1.),f.x),f.y);
    }
   `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 xy=vec2(carved.x+carved.z*.618,carved.y-carved.z*.817)*scaleOfBrush;
    float washWide=wash(14.*xy);
    float paper=burr(floor(xy*710.));
    float variation=.581+.42*washWide+.398*wash(xy*vec2(46.,155.))+.185*(paper-.5);
    float scratch=sin(xy.y*840.+xy.x*210.+5.*wash(xy*44.));
    float strength=1.-smoothstep(.001,.016,length(fwidth(xy)));
    diffuseColor.rgb*=variation+strength*.097*scratch;
   `);
  };
 });
}

export function skyCloth(parent,{star=[-.35,.19],storm=false}={}){
 const daylight={value:.31},clock={value:0};
 const backdrop=new T.Mesh(new T.SphereGeometry(72,60,26),
  new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{
   daylight,clock,star:{value:new T.Vector2(...star)},storm:{value:+storm}
  },vertexShader:`
   varying vec3 v;
   void main(){
    v=position;
    vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=p.xyww;
   }
  `,fragmentShader:`
   uniform float daylight,clock,storm;
   uniform vec2 star;
   varying vec3 v;
   float grain(vec2 p){
    vec3 u=fract(p.xyx*vec3(.1031,.1030,.0973));u+=dot(u,u.yzx+33.33);
    return fract((u.x+u.y)*u.z);
   }
   float billow(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),
     mix(grain(i+vec2(0.,1.)),grain(i+1.),f.x),f.y);
   }
   float lace(float x,float w){return 1.-smoothstep(w,w+fwidth(x),abs(x));}
   void main(){
    vec3 dir=normalize(v);
    vec2 q=vec2(atan(dir.x,-dir.z),asin(dir.y));
    vec2 st=q*vec2(4.,14.)-vec2(.027*clock,0.);
    float clouds=.5*billow(st)+.27*billow(st*1.82)+.18*billow(st*4.)+.05*billow(st*9.);
    float h=q.y+.049*clouds;
    vec3 gold=vec3(1.,.711,.326),blue=vec3(.04,.098,.19);
    vec3 top=mix(blue,vec3(.117,.353,.454),daylight);
    vec3 glow=mix(vec3(.621,.274,.183),vec3(1.,.744,.435),daylight);
    vec3 c=mix(glow,top,smoothstep(-.107,.349,h));
    c=mix(c,blue,smoothstep(.28,1.3,q.y));
    c+=vec3(.153,.147,.118)*smoothstep(.41,.81,clouds);
    c+=gold*.19*lace(clouds-.606,.002)*(1.-smoothstep(.11,.46,h));
    vec2 cell=q*188.;
    float point=grain(floor(cell));
    float starLight=(1.-smoothstep(.01,.213,length(fract(cell)-.5)))*step(.986,point);
    c+=.896*starLight*gold*(.83+.17*sin(clock+point*461.))*(1.-.7*daylight);
    vec2 p=q-star;
    float radius=length(p),a=atan(p.y,p.x);
    float rays=pow(.5+.5*cos(30.*a),10.);
    c+=gold*(.56*exp(-radius*9.)+.174*rays*exp(-radius*12.));
    c+=gold*(.29*lace(radius-.079,.00048)+.42*lace(radius-.067,.00083));
    c+=gold*.33*lace(radius-.057-.014*rays,.0006);
    c=mix(c,vec3(1.,.934,.693),1.-smoothstep(.042,.044,radius));
    c=mix(c,vec3(.038,.082,.121)+vec3(.153,.234,.247)*clouds,storm*.923);
    gl_FragColor=vec4(c*(.946+.108*grain(floor(q*2400.))),1.);
   }`}));
 backdrop.frustumCulled=false;backdrop.renderOrder=-100;
 parent.add(backdrop);
 return {backdrop,step(t,sun){clock.value=t;daylight.value=sun}};
}

export function mountains(parent,origin,size,moody=false){
 const r=rng(304149);
 return cut(parent,m=>{
  const azure=moody?'243347':'28546a';
  for(let band=0;band<3;band++){
   const radius=[1,.855,.731][band],n=128;
   const base=moody?['536070','273e54','142c45'][band]:['997672','56657a','243e50'][band];
   const points=Array.from({length:n},(_,i)=>{
    const a=i*TAU/n;
    const peak=.075+.027*sin(6.*a)+.038*cos(12.*a)+.054*sin(22.*a)+r(.001,.067);
    const h=Math.max(.04,peak*[1.34,.84,.56][band])+.038;
    const at=(radius,y,da)=>shift(origin,size*radius*sin(a+da),size*y,-size*radius*cos(a+da));
    return [at(radius,-.01,0),at(radius+.012,h*.5,.012),at(radius+.041,h,.029)];
   });
   for(let i=0;i<n;i++){
    if(cos(TAU*i/n)<-.21)continue;
    const [p,a,b]=points[i],[q,c,d]=points[(i+1)%n];
    const col=blend(base,azure,r(.0,.53));
    m.quad(p,q,c,a,col);
    const mid=shift(lerp(a,d,.5),r(-.02,.02)*size,.013*size,.038*size);
    m.tri(a,mid,b,tint(col,.72));m.tri(b,mid,d,tint(col,1.12));
    m.tri(mid,c,d,tint(col,.88));m.tri(a,c,mid,col);
    if(band===0){
     const lo=shift(lerp(b,mid,.37),0,.012*size);
     m.tri(b,lerp(b,d,.83),lo,'ffd9a2');
     m.tri(shift(b,0,.001*size),lo,lerp(b,a,.59),'a7c1d6');
    }
   }
  }
 },.07,.81);
}
