// Physical surfaces for the Glassfen model. Everything is evaluated in board
// coordinates, in linear light, then developed once at the end. The figures
// keep their own paint. This only ever edits the page's private materials.
import {centre,size,chamfer} from '../scene/profile.mjs';
import {scan,scanUniforms} from './scans.mjs';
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
// The small islands beyond the case keep the game's painted finish.
const ground=`
 vec2 beyond=abs(world.xz-vec2(${list(centre)}))-vec2(${list(size)});
 bool model=max(max(beyond.x,beyond.y),.7071*(beyond.x+beyond.y+${chamfer.toFixed(3)}))<.75;
 if(model&&figure<.5&&abs(mode-3.)>.25&&abs(mode-11.)>.25){
  vec3 P=world;
  float footprint=max(length(dFdx(P)),length(dFdy(P)));
  // The mirror under the water needs no fine grain.
  float fine=reflection>.5?0.:1.-smoothstep(.007,.026,footprint);
  bool earth=mode<.5&&col.g>col.r*1.12&&col.g>col.b*1.35;
  bool rock=mode<.5&&!earth,timber=abs(mode-7.)<.25,foliage=abs(mode-2.)<.25,metal=abs(mode-1.)<.25;
  float flatTop=smoothstep(.72,.94,n.y);
  float large=mFbm(P*1.37),middle=mFbm(P*5.1+2.);
  vec3 N=n,ex=dFdx(P),ey=dFdy(P);
  vec3 albedo=pow(max(col,vec3(0.)),vec3(2.2));
  float rough=.86,translucent=0.,spec=.035;
  float tone=dot(col,vec3(.3,.59,.11));
  // How far this point stands above the water of the current tide.
  float above=P.y-sea;
  if(rock){
   // Quarried faces below, and flags cut from a finer bed on top. Every
   // flag comes from its own part of the slab.
   vec2 flag=floor(P.xz+.5);
   Scan face;
   if(flatTop<1.)face=mScan(P,n,ex,ey,S_LIMESTONE,.60,vec2(0.));
   if(flatTop>0.){
    Scan top=mScan(P,n,ex,ey,S_PAVING,.56,vec2(mHash(vec3(flag,1.)),mHash(vec3(flag,7.))));
    top.colour*=.82+.30*mHash(vec3(flag,4.));
    if(flatTop<1.)face=mBlend(face,top,flatTop);else face=top;
   }
   // Ease the darkest veins of the scan, so blocks still read as blocks.
   face.colour=mix(max(face.colour,vec3(.085,.073,.058)),vec3(.27,.232,.180),.20*(1.-flatTop));
   float warm=smoothstep(-.02,.15,col.r-col.b);
   albedo=face.colour*mix(vec3(.74,.84,.96),vec3(1.04,1.,.92),clamp(.25+.6*warm+.7*(large-.5),0.,1.));
   albedo*=(.60+.72*tone)*(.80+.42*middle)*mix(.72,1.08,face.height);
   vec3 slope=face.slope;
   // A second, smaller sampling carries the grain of the stone up close.
   if(fine>0.){
    Scan tooth=mScan(P,n,ex,ey,S_PAVING,2.35,vec2(.37,.11));
    slope+=.42*fine*tooth.slope;
    albedo*=mix(1.,clamp(.55+1.42*dot(tooth.colour,vec3(.33)),.6,1.35),.6*fine);
   }
   // Rust seeps down the joints. Lichen dries to pale discs on the tops.
   float seep=smoothstep(.54,.75,mNoise(vec3(P.x*4.1,P.y*.8,P.z*4.1)))*(1.-flatTop);
   albedo=mix(albedo,albedo*vec3(.58,.42,.29),seep*.55);
   // Moss starts in the cracks of the scan, the seams and any damp ledge.
   vec2 joint=abs(fract(P.xz+.5)-.5);
   float seam=smoothstep(.39,.5,max(joint.x,joint.y)+.10*(middle-.5));
   float damp=1.-smoothstep(.05,1.3,above);
   float grow=.50*seam*flatTop+.56*(large-.39)+.21*damp+.13*(mNoise(P*17.)-.5)+.17*n.y-.19;
   float moss=smoothstep(.12,.24,grow+.30*(.52-face.height))*smoothstep(-.35,.45,n.y);
   if(moss>.004){
    Scan green=mScan(P,n,ex,ey,S_MOSS,.95,vec2(.2,.6));
    float body=dot(green.colour,vec3(.3,.6,.1));
    vec3 leafy=mix(vec3(body)*vec3(.60,.80,.27),green.colour*vec3(.50,.80,.52),.38)*(.70+.60*middle);
    albedo=mix(albedo*mix(1.,.62,smoothstep(0.,.5,moss)),leafy,smoothstep(.25,.75,moss));
    slope=mix(slope,green.slope*1.25,moss);
   }
   rough=mix(.80,1.,moss);translucent=.12*moss;
   N=mTilt(n,slope,mix(.92,.80,flatTop));
   float algae=(1.-smoothstep(.03,.30+.22*(middle-.5),above));
   albedo=mix(albedo,albedo*vec3(.34,.42,.20),algae*.8*(1.-.55*flatTop));
  }else if(earth){
   Scan mud=mScan(P,n,ex,ey,S_MUD,.62,vec2(.3));
   Scan shingle=mScan(P,n,ex,ey,S_PEBBLES,.85,vec2(.1,.7));
   Scan turf=mScan(P,n,ex,ey,S_TURF,.72,vec2(.5,.2)),moss=mScan(P,n,ex,ey,S_MOSS,.66,vec2(.8,.4));
   float body=dot(turf.colour,vec3(.3,.6,.1)),pile=dot(moss.colour,vec3(.3,.6,.1));
   turf.colour=mix(vec3(body)*vec3(1.45,1.80,.62),vec3(pile)*vec3(.70,.80,.29),smoothstep(.40,.62,middle+.35*(moss.height-.5)))*(.72+.62*large);
   mud.colour*=1.18;
   float gravel=smoothstep(.40,.60,mFbm(P*2.3+4.)+.25*(shingle.height-.5)-.25*smoothstep(.10,.32,above));
   Scan soil=mBlend(mud,shingle,gravel*.92);
   float grass=smoothstep(.05,.17,above+.17*(large-.5)+.09*(.5-soil.height))*smoothstep(.45,.8,n.y);
   soil=mBlend(soil,turf,grass);
   albedo=soil.colour*mix(.66,1.12,soil.height);
   N=mTilt(n,soil.slope,1.15);
   rough=1.;translucent=.10*grass;
  }else if(timber){
   // Boards run along z on the bridge. Trunks and stakes take bark.
   Scan wood=mScan(P.zyx,n.zyx,ex.zyx,ey.zyx,S_TIMBER,.86,vec2(.13*floor(P.x*7.),0.));
   wood.slope=wood.slope.zyx;
   float weather=smoothstep(.34,.68,large+.23*n.y-.08),line=dot(wood.colour,vec3(.33));
   albedo=mix(wood.colour*vec3(.62,.45,.32),vec3(line)*vec3(.80,.76,.69),weather)*(.52+.62*tone)*mix(.62,1.1,wood.height);
   albedo=mix(albedo,albedo*vec3(.42,.60,.24),smoothstep(.52,.70,middle+.2*(.5-wood.height))*.7*(1.-smoothstep(.1,.6,above)));
   N=mTilt(n,wood.slope,1.1);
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
export function sway(material){
 // Gusts cross the board from the west. Planted growth bends from its own
 // root, and the willow answers as the same front reaches it.
 let v=material.vertexShader;
 const a=v.indexOf('if(abs(mode-2.)<.1){'),b=v.indexOf('\n }',a);
 if(a<0||b<0)throw Error('Diorama: missing leaf motion');
 v=v.slice(0,a)+`vec2 windward=vec2(.8645,.5026);
 float front=.5+.5*sin(dot(q.xz,windward)*.9-clockTime*1.25+.8*sin(q.z*.7+clockTime*.21));
 float gust=front*front*(3.-2.*front);
 if(abs(mode-2.)<.1&&uv.x>59.){
  float h=uv.y,bend=pow(max(h,0.),1.35)*(.07+.50*gust);
  float shiver=.10*pow(max(h,0.),1.3)*sin(clockTime*5.1+q.x*9.+q.z*7.)*(.35+gust);
  q.xz+=windward*bend+vec2(-windward.y,windward.x)*shiver;q.y-=1.1*bend*bend;
 }else `+v.slice(a,b)+`
  q.xz+=windward*.075*gust*smoothstep(1.2,3.6,q.y);`+v.slice(b);
 material.vertexShader=v;
}
export function groundMaterial(material,scans){
 material.uniforms.scanColour=scans.scanColour;material.uniforms.scanRelief=scans.scanRelief;
 let s=material.fragmentShader;
 const uniforms=['queenMap','flame','beacon'].filter(name=>!new RegExp('uniform [^;]*\\b'+name+'\\b').test(s));
 const types={queenMap:'sampler2D',flame:'vec3',beacon:'float'};
 s=replaceOnce(s,'void main(){',uniforms.map(k=>'uniform '+types[k]+' '+k+';\n').join('')+noise+scan+'void main(){');
 // The local lamps and spells are added after this point as before.
 s=replaceOnce(s,'// Roll off sunlit stone',ground+'// Roll off sunlit stone');
 // Some block faces are wound inward. Lift the shadow lookup clear of its
 // own texel along the corrected normal instead of the stored one.
 s=replaceOnce(s,'shade(sunCoord.xyz,ndl)','shade((sunMatrix*vec4(world+n*.017,1.)).xyz,ndl)');
 if(!/uniform mat4 sunMatrix/.test(s))s=replaceOnce(s,'void main(){','uniform mat4 sunMatrix;\nvoid main(){');
 material.fragmentShader=s;
 sway(material);
 material.needsUpdate=true;
}

// The current, shore survey, reflections, foam and tide warnings are the
// game's own. This replaces the painted cobalt with a clear, peaty pool.
export function waterMaterial(material,scans){
 material.uniforms.scanColour=scans.scanColour;material.uniforms.scanRelief=scans.scanRelief;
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
  // River stones on the bottom, displaced by the ripples above them.
  vec2 floorAt=q*.72+slope*.55-eye.xz*.035*deepness;
  vec3 stones=pow(texture(scanColour,vec3(floorAt,5.)).rgb,vec3(2.2)),silt=pow(texture(scanColour,vec3(floorAt*.8,4.)).rgb,vec3(2.2));
  stones=mix(silt*1.9,stones,smoothstep(.36,.60,mFbm(vec3(q*1.1,3.))));
  vec3 bed=mix(stones*vec3(.74,.80,.46),stones*vec3(.10,.26,.20)+vec3(.012,.042,.036),deepness);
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
 material.fragmentShader=replaceOnce(s,'void main(){',noise+scanUniforms+'void main(){');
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

// The willow is painted by its own program. Give it bark, and thin leaves
// that glow where the sun stands behind them.
export function willowMaterial(material,scans){
 material.uniforms.scanColour=scans.scanColour;material.uniforms.scanRelief=scans.scanRelief;
 let s=material.fragmentShader;
 s=replaceOnce(s,'void main(){',noise+scan+'void main(){');
 s=replaceOnce(s,' c+=energy*exp(-1.364*length(world-spell));',`
 {
  vec3 P=still,ex=dFdx(P),ey=dFdy(P),N=normalize(n),albedo;
  float lit=0.;
  for(int i=0;i<4;i++){
   vec2 o=vec2(i&1,i>>1)-.5;
   lit+=.25*step(ray.z-.0016,texture(shadowInk,ray.xy+o*.0011).r);
  }
  lit=mix(lit,1.,smoothstep(.41,.498,max(abs(ray.x-.5),abs(ray.y-.5))));
  float broad=mFbm(P*1.9),translucent=0.;
  vec3 gleam=vec3(0.),H=normalize(sun+eye);
  if(abs(kind-2.)<.1){
   float green=smoothstep(.0,.16,colour.g-.55*colour.r);
   float vein=1.-smoothstep(.0,.10,abs(stroke.x));
   float mottle=mNoise(P*31.);
   albedo=mix(vec3(.115,.010,.008),vec3(.37,.030,.013),smoothstep(.30,.72,broad+.30*(colour.r-.6)+.22*(mottle-.5)));
   albedo=mix(albedo,vec3(.46,.155,.022),smoothstep(.60,.80,broad+.2*mottle)*.42);
   albedo=mix(albedo,vec3(.10,.12,.022),green*.7)*(.74+.45*mottle)*(1.+.25*vein);
   translucent=.75;
   gleam=vec3(.20,.17,.13)*pow(max(dot(N,H),0.),22.);
  }else{
   Scan bark=mScan(P,N,ex,ey,S_BARK,.95,vec2(0.));
   albedo=mix(bark.colour*vec3(3.1,2.9,2.7),vec3(dot(bark.colour,vec3(.33)))*vec3(3.6,3.3,2.8),.35)*mix(.50,1.25,bark.height);
   float moss=smoothstep(.50,.66,broad+.25*(.5-bark.height)+.16*N.y-.10*smoothstep(1.4,3.2,P.y));
   if(moss>.004){
    Scan soft=mScan(P,N,ex,ey,S_MOSS,1.3,vec2(.4));
    albedo=mix(albedo,vec3(dot(soft.colour,vec3(.3,.6,.1)))*vec3(.60,.78,.27),moss*.8);
   }
   N=mTilt(N,bark.slope,1.35);
  }
  float key=max(dot(N,sun),0.)*lit;
  vec3 warmSun=vec3(3.55,2.86,2.02),lin=albedo*(warmSun*key+mix(vec3(.225,.205,.170),vec3(.62,.74,.93),.5+.5*N.y)*mix(.62,1.,lit));
  lin+=albedo*warmSun*translucent*(.16+.84*lit)*max(0.,.30-.75*dot(N,sun))*vec3(1.15,.95,.6);
  lin+=gleam*warmSun*lit;
  c=mDevelop(lin*.92);
 }
 c+=energy*exp(-1.364*length(world-spell));`);
 material.fragmentShader=s;material.needsUpdate=true;
}

// A photographic finish: wide ambient occlusion, a soft highlight and the
// existing depth of field. No ink line and no value steps.
export function photograph(material){
 let s=material.fragmentShader;
 s=replaceOnce(s,'float blur=t*mix(.46,1.,t);','float blur=bokeh*t*mix(.46,1.,t);');
 s=replaceOnce(s,'uniform float lensTilt;','uniform float lensTilt;\nuniform float bokeh;');
 const from=s.lastIndexOf('void main(){');
 if(from<0||!s.includes('developLens'))throw Error('Diorama: missing lens');
 s=s.slice(0,from)+`
float occlude(vec2 dir,float radius,float centre,vec2 slope){
 // Depth is stored per pixel. Land on centres or tilted planes stipple.
 vec2 whole=floor(dir*radius+.5),o=whole*pixel;
 float a=textureLod(sceneDepth,tex+o,0.).r,b=textureLod(sceneDepth,tex-o,0.).r;
 // Relief thinner than an inlay is colour, not a hollow.
 float s=max(max(1.,length(whole))/unitPixels,.026),away=dot(slope,whole);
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
  // At a crest the nearer side says nothing about the plane beneath it.
  vec2 slope=vec2((z-l)*(r-z)<0.?.5*(r-l):abs(l-z)<abs(r-z)?z-l:r-z,(z-d)*(u-z)<0.?.5*(u-d):abs(d-z)<abs(u-z)?z-d:u-z);
  float shade=0.,total=0.;
  float angle=grit*.14;
  for(int i=0;i<16;i++){
   float f=(float(i)+.5+.22*(grit-.5))/16.;
   vec2 dir=vec2(cos(angle),sin(angle));angle+=2.39996;
   float radius=max(1.5,unitPixels*mix(.025,.42,f*f));
   float w=mix(1.25,.72,f);
   shade+=w*occlude(dir,radius,z,slope);total+=w;
  }
  float ao=clamp(shade/total*1.22,0.,.82)*smoothstep(.0,.25,ink.a);
  c*=mix(vec3(1.),vec3(.16,.17,.20),ao);
  // Light catches worn outer edges. Skip silhouettes against the distance.
  vec2 bow=vec2(2.*z-l-r,2.*z-d-u)*depthRange*unitPixels;
  float arris=smoothstep(.5,2.2,max(-bow.x,-bow.y))*(1.-smoothstep(9.,22.,max(-bow.x,-bow.y)));
  c+=c*.20*arris*smoothstep(.3,.45,ink.a)*(1.-smoothstep(.55,.70,ink.a));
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
 material.uniforms.bokeh={value:1};
 material.fragmentShader=s;material.needsUpdate=true;
}
