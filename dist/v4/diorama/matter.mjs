// Physical surfaces for the Glassfen model. Everything is evaluated in board
// coordinates, in linear light, then developed once at the end. The figures
// keep their own paint. This only ever edits the page's private materials.
import {centre,size,chamfer} from '../scene/profile.mjs';
const list=v=>v.map(n=>n.toFixed(3)).join();
export const noise=`
float mHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float mNoise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(mHash(i),mHash(i+vec3(1.,0.,0.)),f.x),mix(mHash(i+vec3(0.,1.,0.)),mHash(i+vec3(1.,1.,0.)),f.x),f.y),
  mix(mix(mHash(i+vec3(0.,0.,1.)),mHash(i+vec3(1.,0.,1.)),f.x),mix(mHash(i+vec3(0.,1.,1.)),mHash(i+vec3(1.)),f.x),f.y),f.z);
}
float mFbm(vec3 p){return .53*mNoise(p)+.28*mNoise(p*2.07+3.1)+.19*mNoise(p*4.31+7.7);}
vec3 mDevelop(vec3 x){
 x=max(x,vec3(0.));
 x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
 return pow(clamp(x,0.,1.),vec3(.4545));
}
`;
const relief=`
// Jagged splits that open and close along their length.
float mCrack(vec3 p){
 vec3 q=p*2.3+.42*mNoise(p*8.7)+.22*mNoise(p*21.);
 float open=smoothstep(.47,.66,mNoise(p*1.15+31.));
 return open*(1.-smoothstep(.0,.021,abs(mNoise(q)-.5)));
}
float mStone(vec3 p,float fine){
 float bed=mNoise(vec3(p.x*2.1,p.y*15.,p.z*2.1));
 float chip=mNoise(p*8.3),pit=mNoise(p*27.);
 return .030*chip+.013*bed+.011*pit*fine-.013*mCrack(p);
}
float mSoil(vec3 p,float fine){return .055*mNoise(p*7.)+.030*mNoise(p*19.)+.016*mNoise(p*44.)*fine;}
float mWood(vec3 p,float fine){return .010*mNoise(vec3(p.x*3.,p.y*34.,p.z*34.))+.006*mNoise(vec3(p.x*9.,p.y*80.,p.z*80.))*fine;}
`;
// The small islands beyond the case keep the game's painted finish.
const ground=`
 vec2 beyond=abs(world.xz-vec2(${list(centre)}))-vec2(${list(size)});
 bool model=max(max(beyond.x,beyond.y),.7071*(beyond.x+beyond.y+${chamfer.toFixed(3)}))<.75;
 if(model&&figure<.5&&abs(mode-3.)>.25&&abs(mode-11.)>.25){
  vec3 P=world;
  float footprint=max(length(dFdx(P)),length(dFdy(P)));
  float fine=1.-smoothstep(.007,.026,footprint);
  bool earth=mode<.5&&col.g>col.r*1.12&&col.g>col.b*1.35;
  bool rock=mode<.5&&!earth,timber=abs(mode-7.)<.25,foliage=abs(mode-2.)<.25,metal=abs(mode-1.)<.25;
  float flatTop=smoothstep(.72,.94,n.y);
  float large=mFbm(P*1.37),middle=mFbm(P*5.1+2.);
  vec3 N=n,ex=dFdx(P),ey=dFdy(P);
  if(rock||earth||timber){
   vec3 r1=cross(ey,n),r2=cross(n,ex);float det=dot(ex,r1);
   float h0,hx,hy;
   if(rock){h0=mStone(P,fine);hx=mStone(P+ex,fine)-h0;hy=mStone(P+ey,fine)-h0;}
   else if(earth){h0=mSoil(P,fine);hx=mSoil(P+ex,fine)-h0;hy=mSoil(P+ey,fine)-h0;}
   else{h0=mWood(P,fine);hx=mWood(P+ex,fine)-h0;hy=mWood(P+ey,fine)-h0;}
   N=normalize(abs(det)*n-sign(det)*(hx*r1+hy*r2)*(1.-.45*flatTop)+n*1.e-9);
  }
  vec3 albedo=pow(max(col,vec3(0.)),vec3(2.2));
  float rough=.86,translucent=0.,spec=.035;
  float tone=dot(col,vec3(.3,.59,.11));
  // How far this point stands above the water of the current tide.
  float above=P.y-sea;
  if(rock){
   vec3 cool=vec3(.158,.156,.148),warmStone=vec3(.330,.286,.219);
   float warm=smoothstep(-.02,.15,col.r-col.b);
   albedo=mix(cool,warmStone,clamp(.23+.55*warm+.5*(large-.5),0.,1.))*(.58+.95*tone);
   albedo*=.69+.66*middle;
   // Rust seeps down the joints. Lichen dries to pale discs on the tops.
   float seep=smoothstep(.54,.75,mNoise(vec3(P.x*4.1,P.y*.8,P.z*4.1)))*(1.-flatTop);
   albedo=mix(albedo,albedo*vec3(.62,.47,.35),seep*.6);
   float lichen=smoothstep(.66,.74,mNoise(P*6.7+19.))*smoothstep(.38,.62,mNoise(P*31.));
   albedo=mix(albedo,vec3(.40,.39,.27),lichen*.46*(.3+.7*flatTop));
   albedo*=1.-.50*mCrack(P);
   // Moss takes the seams between paving squares and any damp ledge.
   vec2 joint=abs(fract(P.xz+.5)-.5);
   float seam=smoothstep(.39,.5,max(joint.x,joint.y)+.10*(middle-.5));
   float damp=1.-smoothstep(.05,1.3,above);
   float grow=.52*seam*flatTop+.56*(large-.39)+.21*damp+.13*(mNoise(P*17.)-.5)+.17*n.y-.18;
   float moss=smoothstep(.145,.27,grow)*smoothstep(-.35,.45,n.y);
   vec3 green=mix(vec3(.027,.040,.011),vec3(.100,.112,.030),mFbm(P*vec3(23.,23.,23.)));
   albedo=mix(albedo,green,moss*.93);
   rough=mix(rough,1.,moss);translucent=.12*moss;
   float algae=(1.-smoothstep(.03,.30+.22*(middle-.5),above));
   albedo=mix(albedo,vec3(.030,.035,.014),algae*.63*(1.-.55*flatTop));
  }else if(earth){
   vec3 mud=mix(vec3(.052,.035,.020),vec3(.128,.088,.050),middle);
   vec3 turf=mix(vec3(.034,.045,.013),vec3(.118,.116,.036),mFbm(P*13.));
   float grass=smoothstep(.06,.19,above+.17*(large-.5))*smoothstep(.45,.8,n.y);
   float gravel=smoothstep(.61,.70,mNoise(P*23.))*(1.-grass);
   albedo=mix(mud,turf,grass);
   albedo=mix(albedo,vec3(.21,.19,.155)*(.6+.7*mNoise(P*47.)),gravel*.72);
   rough=1.;translucent=.10*grass;
  }else if(timber){
   float grain=mNoise(vec3(P.x*3.,P.y*42.,P.z*42.));
   float weather=smoothstep(.34,.68,large+.23*n.y-.08);
   albedo=mix(vec3(.108,.057,.028),vec3(.205,.176,.142),weather)*(.48+.86*grain)*(.7+.6*tone);
   albedo=mix(albedo,vec3(.037,.050,.014),smoothstep(.6,.74,middle)*.5*(1.-smoothstep(.1,.6,above)));
  }else if(foliage){
   // Vary each spray, then let the low sun glow through its thin side.
   float red=smoothstep(.10,.42,col.r-col.g);
   albedo=mix(albedo,vec3(dot(albedo,vec3(.3,.6,.1))),.20);
   albedo=mix(albedo,vec3(.23,.066,.021)*(.35+1.5*tone),.62*red)*(.63+.72*middle)*.86;
   translucent=.55;rough=.72;spec=.025;
  }else if(metal){
   float worn=mFbm(P*9.);
   bool brassy=col.r-col.b>.12;
   if(brassy){
    albedo=mix(vec3(.145,.080,.027),vec3(.50,.315,.105),smoothstep(.34,.67,worn+.17*tone));
    albedo=mix(albedo,vec3(.070,.145,.112),smoothstep(.55,.72,mNoise(P*7.3+4.))*.55*(1.-.5*flatTop));
   }else albedo*=.75+.4*worn;
   rough=.38+.3*worn;spec=.34;
  }else if(abs(mode-6.)<.25){
   vec3 icon=pow(max(texture2D(queenMap,st).rgb,vec3(0.)),vec3(2.2));
   float grime=mFbm(P*2.7);
   icon=mix(vec3(dot(icon,vec3(.3,.59,.11))),icon,.74);
   albedo=icon*vec3(.78,.75,.78)*(.30+.62*grime);
   rough=.42;spec=.10;
  }else if(abs(mode-4.)<.25||abs(mode-14.)<.25){
   albedo=mix(albedo,vec3(dot(albedo,vec3(.33))),.13)*(.62+.6*middle);translucent=.23;
  }else{
   albedo=mix(vec3(dot(albedo,vec3(.3,.59,.11))),albedo,.66)*(.52+.55*middle);rough=.42;spec=.09;
  }
  float wet=(rock||earth||timber)?1.-smoothstep(.012,.15+.13*middle,above):0.;
  albedo*=1.-.52*wet;rough=mix(rough,.16,wet*.85);spec=mix(spec,.11,wet);
  float nl=dot(N,sun),direct=sat(nl)*sunValue;
  vec3 sunlight=vec3(3.55,2.86,2.02);
  vec3 skyLight=mix(vec3(.225,.205,.170),vec3(.62,.74,.93),.5+.5*N.y);
  skyLight*=mix(.60,1.,sunValue)*mix(.62,1.,smoothstep(-.1,1.1,above));
  vec3 lin=albedo*(sunlight*direct+skyLight);
  lin+=albedo*sunlight*translucent*(.18+.82*sunValue)*sat(.34-.66*nl)*vec3(.95,1.04,.55);
  vec3 H=normalize(sun+eye);
  float power=mix(160.,6.,rough);
  float fresnel=spec+(1.-spec)*pow(1.-sat(dot(eye,N)),5.)*(1.-rough)*.7;
  lin+=(metal?albedo*2.1:vec3(1.))*sunlight*direct*fresnel*pow(sat(dot(N,H)),power)*(power+8.)*.05;
  lin+=(metal?albedo*1.5:vec3(1.))*fresnel*mix(vec3(.16,.13,.10),vec3(.50,.60,.72),sat(.5+.6*reflect(-eye,N).y))*(1.-rough)*.75;
  // The K6 brazier warms the masonry around it.
  vec3 toLamp=flame-P;float lampRange=dot(toLamp,toLamp);
  lin+=albedo*vec3(3.4,1.27,.28)*beacon*sat(dot(N,toLamp*inversesqrt(lampRange+.001))*.7+.3)/(1.+2.6*lampRange);
  c=mDevelop(lin*.92);
  relief=.5;
 }
`;
const replaceOnce=(source,key,value)=>{
 const at=source.indexOf(key);
 if(at<0)throw Error('Diorama: missing shader anchor '+key);
 return source.slice(0,at)+value+source.slice(at+key.length);
};
export function groundMaterial(material){
 let s=material.fragmentShader;
 const uniforms=['queenMap','flame','beacon'].filter(name=>!new RegExp('uniform [^;]*\\b'+name+'\\b').test(s));
 const types={queenMap:'sampler2D',flame:'vec3',beacon:'float'};
 s=replaceOnce(s,'void main(){',uniforms.map(k=>'uniform '+types[k]+' '+k+';\n').join('')+noise+relief+'void main(){');
 // The local lamps and spells are added after this point as before.
 s=replaceOnce(s,'// Roll off sunlit stone',ground+'// Roll off sunlit stone');
 // Some block faces are wound inward. Lift the shadow lookup clear of its
 // own texel along the corrected normal instead of the stored one.
 s=replaceOnce(s,'shade(sunCoord.xyz,ndl)','shade((sunMatrix*vec4(world+n*.017,1.)).xyz,ndl)');
 if(!/uniform mat4 sunMatrix/.test(s))s=replaceOnce(s,'void main(){','uniform mat4 sunMatrix;\nvoid main(){');
 material.fragmentShader=s;
 material.needsUpdate=true;
}

// The current, shore survey, reflections, foam and tide warnings are the
// game's own. This replaces the painted cobalt with a clear, peaty pool.
export function waterMaterial(material){
 let s=material.fragmentShader;
 const end=s.lastIndexOf('gl_FragColor=');
 if(end<0)throw Error('Diorama: missing water output');
 const stop=s.indexOf(';',end)+1;
 const clear=`
 {
  float near=banks.r;
  vec2 w1=q*2.3+vec2(.11,-.17)*t,w2=q*5.7+vec2(-.16,.10)*t,w3=q*15.+vec2(.21,-.33)*t;
  float e=.045;
  #define MW(d) (.55*mNoise(vec3(w1+(d)*2.3,t*.17))+.29*mNoise(vec3(w2+(d)*5.7,t*.24))+.12*mNoise(vec3(w3+(d)*15.,t*.4)))
  float wv=MW(vec2(0.));
  vec2 slope=vec2(MW(vec2(e,0.))-wv,MW(vec2(0.,e))-wv)/e;
  float rough_=.030+.10*pressure;
  slope=slope*rough_+vec2(.02*roll,.02*slip)*.3+vec2(wakeWave+chime+impact)*.10;
  vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
  float deepness=smoothstep(.05,.92,1.-near+.10*(wv-.5));
  vec3 bed=mix(vec3(.105,.112,.050),vec3(.016,.050,.043),deepness);
  bed*=.45+.75*lit;
  // Light focused by the ripples settles on the shallow bottom.
  float net=1.-abs(mNoise(vec3(q*7.+slope*4.,t*.42))-.5)*2.;
  bed+=vec3(.115,.120,.056)*pow(net,9.)*lit*(1.-deepness)*(1.-below);
  vec2 su=clamp(vec2(uv.x,1.-uv.y)+N.xz*vec2(.42,.55),.002,.998);
  vec4 mir=texture2D(mirror,su);
  vec3 image=pow(max(mir.rgb,vec3(0.)),vec3(2.2));
  vec3 R=reflect(-eye,N);
  vec3 heaven=mix(vec3(.31,.27,.20),vec3(.19,.265,.355),smoothstep(.05,.75,R.y));
  image=mix(heaven,image,smoothstep(.05,.8,mir.a));
  float F=.055+.945*pow(1.-clamp(dot(eye,N),0.,1.),4.2);
  F=clamp(F*1.5,.07,.72);
  vec3 lin=mix(bed,image,F);
  vec3 H=normalize(normalize(vec3(-.84,1.,.43))+eye);
  lin+=vec3(3.1,2.5,1.75)*pow(max(dot(N,H),0.),420.)*lit*1.7;
  float bubbles=mNoise(vec3(q*26.+slope*3.,t*1.1))*.6+mNoise(vec3(q*61.,t*1.7))*.4;
  float white=clamp(pressure*.92+.5*foam*smoothstep(.42,.7,wash)+.6*froth+.5*(wakeWave+impact)+.25*birds,0.,1.);
  white*=smoothstep(.26,.68,bubbles+.42*white);
  lin=mix(lin,vec3(.56,.62,.60)*(.42+.62*lit),white*.86);
  lin+=vec3(.62,.27,.07)*lantern*beacon*(.10+.9*spark)*.42;
  vec3 real=mDevelop(lin*.95);
  real+=vec3(.55,.46,.17)*chime+energy*.40*exp(-1.41*length(q-spell.xz));
  real+=vec3(.05,.10,.11)*pulse*band(crossway.y,.68);
  float opacity=mix(.30,.95,smoothstep(.0,.72,1.-near+.05*(wv-.5)));
  opacity=max(opacity,max(white*.9,F));
  gl_FragColor=vec4(real,opacity*(1.-sub*.524*(1.-.7*white)));
 }`;
 s=s.slice(0,end)+clear+s.slice(stop);
 material.fragmentShader=replaceOnce(s,'void main(){',noise+'void main(){');
 material.needsUpdate=true;
}

// White water torn into strands, with the wet stone showing between them.
export function fallMaterial(material){
 let s=material.fragmentShader;
 const end=s.lastIndexOf('gl_FragColor=');
 if(end<0)throw Error('Diorama: missing fall output');
 const stop=s.indexOf(';',end)+1;
 s=s.slice(0,end)+`
 {
  float drop=path.y*path.z-time;
  vec3 strand=vec3(path.x*13.+path.w,drop*2.1,path.w);
  float thick=.55*mNoise(strand)+.45*mNoise(strand*vec3(2.7,2.3,1.)+4.);
  float bead=mNoise(vec3(path.x*44.,drop*11.,2.));
  float body=smoothstep(.30,.72,thick+.10*(bead-.5)+.16*v);
  float mistFoot=smoothstep(.80,1.,v);
  vec3 lin=mix(vec3(.060,.092,.085),vec3(.66,.72,.70),clamp(body*.80+mistFoot*.35,0.,1.));
  lin+=vec3(.5,.42,.30)*smoothstep(.70,.86,bead)*body;
  vec3 real=mDevelop(lin)+energy*.42*exp(-length(world-spell)*1.32);
  float cover=(.24+.68*body+.2*mistFoot)*smoothstep(0.,.13,edge+.05*(thick-.5));
  gl_FragColor=vec4(real,clamp(cover,0.,.93)*(1.-.6*torn));
 }`+s.slice(stop);
 material.fragmentShader=replaceOnce(s,'void main(){',noise+'void main(){');
 material.needsUpdate=true;
}

// A photographic finish: wide ambient occlusion, a soft highlight and the
// existing depth of field. No ink line and no value steps.
export function photograph(material){
 let s=material.fragmentShader;
 const from=s.lastIndexOf('void main(){');
 if(from<0||!s.includes('developLens'))throw Error('Diorama: missing lens');
 s=s.slice(0,from)+`
float occlude(vec2 dir,float radius,float centre,vec2 slope){
 // Depth is stored per pixel. Land on centres or tilted planes stipple.
 vec2 whole=floor(dir*radius+.5),o=whole*pixel;
 float a=textureLod(sceneDepth,tex+o,0.).r,b=textureLod(sceneDepth,tex-o,0.).r;
 float s=max(1.,length(whole))/unitPixels,away=dot(slope,whole);
 vec2 rise=(vec2(centre-a+away,centre-b-away))*depthRange;
 vec2 open=rise*inversesqrt(rise*rise+s*s);
 vec2 fall=1.-smoothstep(vec2(2.2*s),vec2(5.5*s),abs(rise));
 return dot(max(open-.19,0.),fall);
}
void main(){
 vec2 v=tex*2.-1.;
 vec4 ink=texture2D(picture,tex);
 vec3 c=ink.rgb;
 float grit=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(unitPixels>0.){
  float z=texture2D(sceneDepth,tex).r;
  float l=texture2D(sceneDepth,tex-vec2(pixel.x,0.)).r,r=texture2D(sceneDepth,tex+vec2(pixel.x,0.)).r;
  float d=texture2D(sceneDepth,tex-vec2(0.,pixel.y)).r,u=texture2D(sceneDepth,tex+vec2(0.,pixel.y)).r;
  vec2 slope=vec2(abs(l-z)<abs(r-z)?z-l:r-z,abs(d-z)<abs(u-z)?z-d:u-z);
  float shade=0.,total=0.;
  float angle=grit*.262;
  for(int i=0;i<12;i++){
   float f=(float(i)+.5+.4*(grit-.5))/12.;
   vec2 dir=vec2(cos(angle),sin(angle));angle+=2.39996;
   float radius=max(1.5,unitPixels*mix(.025,.42,f*f));
   float w=mix(1.25,.72,f);
   shade+=w*occlude(dir,radius,z,slope);total+=w;
  }
  float ao=clamp(shade/total*1.22,0.,.82)*smoothstep(.0,.25,ink.a);
  c*=mix(vec3(1.),vec3(.16,.17,.20),ao);
 }
 c=developLens(c,ink.rgb);
 vec3 glow=textureLod(picture,tex,3.6).rgb,wide=textureLod(picture,tex,5.2).rgb;
 c+=max(glow-.80,0.)*.24+max(wide-.74,0.)*.20;
 float light=dot(c,vec3(.27,.6,.13));
 c=mix(vec3(light),c,1.04);
 c=mix(c,c*c*(3.-2.*c),.24);
 c*=mix(vec3(.965,.99,1.045),vec3(1.025,1.,.955),smoothstep(.08,.62,light));
 c*=1.-.27*smoothstep(.35,1.75,dot(v,v));
 c+=(grit-.5)*.012;
 c=mix(c,c*vec3(.78,.89,1.08)+.07,hit*.65);
 gl_FragColor=vec4(c,1.);
}`;
 material.fragmentShader=s;material.needsUpdate=true;
}
