// One set of physical surfaces for the three studies. Each page picks a look:
// the fired gate (0), the river village (1) or the company's chapel (2).
// Living figures keep their own paint. Lamps are real lights here.
import {noise} from '../matter.mjs';
export const lampLimit=10;
const replaceOnce=(source,key,value)=>{
 const at=source.indexOf(key);
 if(at<0)throw Error('Diorama: missing shader anchor '+key);
 return source.slice(0,at)+value+source.slice(at+key.length);
};
const rockGate=`
  float wild=step(30.,st.x)*(1.-step(8.,mode));
  if(wild>.5){
   // Open ground: cooled flows, cinders on every ledge, coals in the cracks.
   Scan face=mScan(P,n,ex,ey,S_BASALT,.52,vec2(.3)),cinder=mScan(P,n,ex,ey,S_ASH,.70,vec2(.6,.1));
   vec3 dye=mix(vec3(.74,.80,1.08),vec3(1.40,.78,.56),smoothstep(.56,.76,large+.18*(middle-.5)));
   albedo=face.colour*4.3*dye*(.35+1.7*tone)*mix(.45,1.25,face.height);
   float lie=smoothstep(.62,.92,n.y)*smoothstep(.40,.60,.55*large+.45*middle+.10*(.5-face.height))*(1.-smoothstep(.5,.9,st.y));
   albedo=mix(albedo,cinder.colour*vec3(.78,.74,.82),lie*.85);
   vec3 slope=mix(face.slope*1.5,cinder.slope*1.2,lie);
   if(fine>0.){Scan tooth=mScan(P,n,ex,ey,S_PAVING,2.6,vec2(.37,.11));slope+=.5*fine*tooth.slope;}
   float glass=(1.-lie)*smoothstep(.60,.70,mFbm(P*2.3+9.));
   rough=mix(mix(.72,.98,lie),.22,glass);spec=mix(.05,.10,glass);albedo*=1.-.5*glass;
   N=mTilt(n,slope,1.35-.6*glass);
   if(st.y>.02&&reflection<.5){
    float net=abs(mNoise(P*5.3+1.7*mNoise(P*2.1))-.5),vein=1.-smoothstep(.012,.055,net);
    float heat=vein*smoothstep(.25,1.,st.y+.35*(middle-.5))*(.65+.35*sin(clockTime*1.6+P.x*3.+large*9.));
    emit+=mix(vec3(1.0,.06,.004),vec3(3.6,.70,.06),heat*heat)*heat;albedo*=1.-.6*vein*st.y;
   }
  }else{
   Scan face=mScan(P,n,ex,ey,S_BASALT,.46,vec2(0.));
   face.colour*=3.1;
   if(flatTop>0.){
    vec2 flag=floor(P.xz+.5);
    vec2 lay=vec2(mHash(vec3(flag,1.)),mHash(vec3(flag,7.)));
    // Broken volcanic slabs bedded in rust, each flag cut from its own piece.
    // Turn every other flag, and let some keep one unbroken face.
    float turn=mHash(vec3(flag,13.)),whole=step(.62,mHash(vec3(flag,17.)));
    vec3 Q=turn>.5?vec3(-P.z,P.y,P.x):P,nq=turn>.5?vec3(-n.z,n.y,n.x):n,eq=turn>.5?vec3(-ex.z,ex.y,ex.x):ex,fq=turn>.5?vec3(-ey.z,ey.y,ey.x):ey;
    Scan top=mScan(Q,nq,eq,fq,S_SLABS,.62,lay),skin=mScan(P,n,ex,ey,S_BASALT,.80,lay.yx);
    if(turn>.5)top.slope=vec3(top.slope.z,top.slope.y,-top.slope.x);
    float bed=smoothstep(1.5,2.7,top.colour.r/max(top.colour.b,.004));
    if(whole>.5){Scan one=mScan(P,n,ex,ey,S_PAVING,.40,lay);top.slope=one.slope*1.15;top.height=one.height;bed=0.;}
    float grit=dot(skin.colour,vec3(.33))*11.;
    vec3 stone=mix(vec3(.172,.160,.205),vec3(.300,.222,.186),mHash(vec3(flag,9.)))*(.62+.62*mHash(vec3(flag,4.)))*clamp(.30+grit,.35,1.7);
    top.colour=mix(stone,mix(vec3(.040,.034,.042),vec3(.115,.052,.028),step(.72,mHash(vec3(flag,21.))))*(.6+.5*grit),bed);
    top.slope=top.slope*1.2+skin.slope*1.5;
    top.height=mix(clamp(.45+.5*grit,0.,1.),.05,bed);
    vec2 rim=abs(fract(P.xz+.5)-.5);float lip=max(rim.x,rim.y)+.05*(mNoise(P*9.)-.5);
    top.colour*=mix(1.,.26,smoothstep(.455,.492,lip))*(1.+.5*smoothstep(.40,.44,lip)*(1.-smoothstep(.445,.465,lip)));
    face=mBlend(face,top,flatTop);
   }
   albedo=face.colour*(.50+.95*tone)*mix(vec3(.93,.92,1.08),vec3(1.10,.98,.88),clamp(.5+2.6*(col.r-col.b),0.,1.))*mix(.66,1.12,face.height);
   vec3 slope=face.slope;
   if(fine>0.){Scan tooth=mScan(P,n,ex,ey,S_PAVING,2.35,vec2(.37,.11));slope+=.45*fine*tooth.slope;albedo*=mix(1.,clamp(.5+1.5*dot(tooth.colour,vec3(.33)),.6,1.35),.6*fine);}
   // Cinders drift into the joints and gather in every sheltered corner.
   vec2 joint=abs(fract(P.xz+.5)-.5);
   float seam=smoothstep(.37,.5,max(joint.x,joint.y)+.13*(middle-.5));
   float drift=smoothstep(.42,.66,.46*seam+.62*large+.26*(middle-.5)+.18*(.5-face.height))*flatTop;
   if(drift>.004){
    Scan cinder=mScan(P,n,ex,ey,S_ASH,.80,vec2(.2,.6));
    albedo=mix(albedo,cinder.colour*vec3(.88,.86,.92),drift*.86);slope=mix(slope,cinder.slope*1.2,drift);
   }
   rough=mix(.62,.98,max(drift,.4*large));spec=.05;
   N=mTilt(n,slope,mix(1.45,1.15,flatTop));
   // Fire still runs under the slabs beside a nest and below the roost.
   float close=0.;
   for(int i=0;i<LAMPS;i++)if(lamps[i].w>.9){vec3 d=P-lamps[i].xyz;close=max(close,1.-smoothstep(.45,1.9+.6*large,length(d*vec3(1.,.55,1.))));}
   if(close>.01&&reflection<.5){
    vec2 piece=floor(P.xz+.5);
    Scan crack=mScan(P,n,ex,ey,S_SLABS,.62,vec2(mHash(vec3(piece,1.)),mHash(vec3(piece,7.))));
    float vein=smoothstep(2.0,3.6,crack.colour.r/max(crack.colour.b,.004));
    float breath=.62+.38*sin(clockTime*1.7+6.*large+P.x*.8);
    float heat=vein*close*breath*(1.-.6*drift);
    albedo=mix(albedo,albedo*.45,close*.5);
    albedo*=1.-.75*vein*close;
    emit+=mix(vec3(1.5,.10,.006),vec3(3.2,.62,.05),heat*heat*heat)*heat;
   }
  }
`;
const rockVillage=`
   float blue=smoothstep(.02,.16,col.b-col.r);
   // A pitched face is a roof. Courses run along the eaves, up the slope.
   float pitched=smoothstep(.16,.24,n.y)*(1.-smoothstep(.93,.97,n.y))*smoothstep(1.1,1.3,above);
   Scan face;
   if(pitched*blue>.5){
    face=roof(P,n,ex,ey);
    vec3 dye=pow(max(col,vec3(0.)),vec3(1.5));
    albedo=mix(face.colour,vec3(dot(face.colour,vec3(.33)))*(dye/max(dot(dye,vec3(.33)),.02)),.86)*(.62+.85*tone)*mix(.55,1.1,face.height);
    rough=.55;spec=.06;
    N=mTilt(n,face.slope,1.05);
    float lichen=smoothstep(.60,.76,mFbm(P*3.7)+.12*(.5-face.height));
    albedo=mix(albedo,vec3(.13,.14,.045),lichen*.45);
   }else{
    face=mScan(P,n,ex,ey,flatTop>.5?S_PAVING:S_LIMESTONE,flatTop>.5?.56:.62,vec2(.13,.4));
    if(blue>.01&&flatTop<.5){
     // Indigo limewash, worn through to the masonry below.
     Scan wash_=mScan(P,n,ex,ey,S_PLASTER,.36,vec2(.2));
     vec3 dye=pow(max(col,vec3(0.)),vec3(2.0));
     float coat=blue*smoothstep(.22,.36,.55*middle+.45*wash_.height+.24*smoothstep(.1,1.2,above)-.10*seepEdge(P));
     wash_.colour=vec3(dot(wash_.colour,vec3(.33)))*(dye/max(dot(dye,vec3(.33)),.015))*vec3(.90,.97,1.04)*.92;
     face=mBlend(face,wash_,coat);
    }
    albedo=face.colour*mix(vec3(1.),vec3(.70,.84,1.12),blue*.8*flatTop)*(.40+.72*tone)*(.80+.42*middle)*mix(.68,1.1,face.height);
    N=mTilt(n,face.slope,.95);
    float damp=1.-smoothstep(.02,.9+.4*middle,above);
    float moss=smoothstep(.50,.66,.55*large+.30*damp+.22*n.y*(1.-blue*.4)+.16*(.5-face.height));
    if(moss>.004){Scan green=mScan(P,n,ex,ey,S_MOSS,.95,vec2(.2,.6));albedo=mix(albedo,vec3(dot(green.colour,vec3(.3,.6,.1)))*vec3(.60,.80,.27),moss*.85);N=mix(N,mTilt(n,green.slope,1.2),moss);rough=1.;}
   }
`;
const rockHall=`
   // Honed limestone on the steps, worn dull where the company stands.
   Scan face=mScan(P,n,ex,ey,S_TRAVERTINE,.34,vec2(.1,.23));
   Scan vein=mScan(P,n,ex,ey,S_LIMESTONE,.42,vec2(.6,.1));
   float pale=smoothstep(.42,.80,tone);
   vec3 honed=mix(face.colour*vec3(1.02,1.04,1.12),vein.colour*vec3(1.35,1.38,1.50),.42);
   albedo=honed*(.42+.60*tone)*(.86+.28*middle);
   albedo=mix(albedo*col*1.25,albedo,smoothstep(.28,.55,min(col.r,col.b)));
   vec3 slope=mix(face.slope*.5,vein.slope*.55,.5);
   if(fine>0.){Scan tooth=mScan(P,n,ex,ey,S_PAVING,2.6,vec2(.37,.11));slope+=.20*fine*tooth.slope;albedo*=mix(1.,clamp(.7+.9*dot(tooth.colour,vec3(.33)),.75,1.2),.45*fine);}
   rough=.30+.42*middle;spec=.055;
   N=mTilt(n,slope,mix(.75,.42,flatTop));
`;
const paint=(look,extent,own)=>`
 vec3 emit=vec3(0.);
 if(figure<.5&&abs(mode-3.)>.25&&abs(mode-11.)>.25${extent}){
  vec3 P=world,R0=restPoint;
  float footprint=max(length(dFdx(P)),length(dFdy(P)));
  float fine=reflection>.5?0.:1.-smoothstep(.007,.026,footprint);
  bool rock=mode<.5${look===0?'||(abs(mode-8.)<.25&&max(col.r,max(col.g,col.b))<.28&&col.b-col.r<.1)':''},timber=abs(mode-7.)<.25,foliage=abs(mode-2.)<.25,metal=abs(mode-1.)<.25||abs(mode-15.)<.25;
  bool feather=abs(mode-16.)<.25,quill=feather&&st.x>15.;
  float flatTop=smoothstep(.72,.94,n.y),above=P.y-sea;
  float large=mFbm(P*1.37),middle=mFbm(P*5.1+2.);
  vec3 N=n,ex=dFdx(P),ey=dFdy(P);
  vec3 albedo=pow(max(col,vec3(0.)),vec3(2.2));
  float rough=.86,translucent=0.,spec=.035;
  float tone=dot(col,vec3(.3,.59,.11));
  if(rock){${own??[rockGate,rockVillage,rockHall][look]}
  }else if(timber){
   bool along=length(vec2(n.x,0.))<.5;
   Scan wood=mScan(along?P.zyx:P.xzy,along?n.zyx:n.xzy,along?ex.zyx:ex.xzy,along?ey.zyx:ey.xzy,S_TIMBER,.86,vec2(.13*floor((along?P.x:P.z)*5.),0.));
   wood.slope=along?wood.slope.zyx:wood.slope.xzy;
   float weather=smoothstep(.34,.68,large+.23*n.y-.08),line=dot(wood.colour,vec3(.33));
   vec3 stain=mix(vec3(.80,.55,.36),albedo/max(dot(albedo,vec3(.33)),.01),.35);
   albedo=mix(wood.colour*stain,vec3(line)*vec3(.86,.79,.70),weather*.7)*(.62+.9*tone)*mix(.62,1.1,wood.height);
   N=mTilt(n,wood.slope,1.1);rough=.74;
  }else if(quill){
   // A vane of barbs either side of the shaft, combed towards the tip.
   float W=floor(st.x/16.)*.01,L=mod(st.x,16.),y=abs(st.y)*W;
   float barb=L-.85*y,pitchw=max(fwidth(barb),1e-5);
   float clump=barb*(7.+22.*smoothstep(.22,.05,W))+.9*mNoise(vec3(barb*9.,y*14.,W*40.));
   float ragged=smoothstep(.45,1.,abs(st.y)+.10*(mNoise(vec3(clump*3.,W*60.,2.))-.5));
   float gap=abs(fract(clump)-.5);
   if(reflection<.5&&ragged>.02&&gap<.20*ragged*ragged*step(.42,mHash(vec3(floor(clump),W*90.,3.))))discard;
   float hair=clamp(.0042/pitchw,0.,1.);
   float comb=sin(barb*430.)*hair*.55+sin(barb*158.+3.*mNoise(vec3(barb*20.,y*20.,1.)))*.62*clamp(.013/pitchw,0.,1.);
   float shaft=1.-smoothstep(.030,.060+.5*fwidth(st.y),abs(st.y));
   vec3 hot=vec3(1.,.36,.05);
   float edgeGlow=smoothstep(.35,1.,abs(st.y));
   albedo=mix(albedo,albedo*vec3(1.25,.80,.55),.35*edgeGlow)*(.82+.34*comb)*(.80+.42*mNoise(R0*9.));
   albedo=mix(albedo*mix(.62,1.,smoothstep(0.,.3,abs(st.y))),vec3(.62,.36,.10),shaft*.75);
   vec3 run=normalize(ex*1.+vec3(1.e-6));
   N=normalize(n+.34*comb*cross(n,run)+.10*(vec3(mNoise(R0*31.),mNoise(R0*31.+7.),mNoise(R0*31.+13.))-.5));
   // Warm feathers hold a coal under the surface; dark ones shift to teal.
   float warm=smoothstep(.02,.35,col.r-col.b);
   float smoulder=smoothstep(.50,.78,mFbm(R0*2.3+vec3(0.,-clockTime*.20,0.)));
   emit+=hot*albedo*warm*(.20+1.5*smoulder*edgeGlow)*(1.-.5*shaft);
   emit+=vec3(1.9,.52,.07)*warm*pow(edgeGlow,6.)*smoulder*.75;
   albedo+=(1.-warm)*vec3(.0,.085,.10)*pow(fres,1.4);
   translucent=.60;rough=.42;spec=.05;
  }else if(feather){
   float down=mNoise(R0*vec3(46.,17.,46.))*.6+mNoise(R0*vec3(97.,31.,97.))*.4;
   albedo*=.62+.75*down;N=normalize(n+.5*(vec3(mNoise(R0*41.),mNoise(R0*41.+7.),mNoise(R0*41.+13.))-.5));
   translucent=.35;rough=.8;emit+=albedo*vec3(1.,.4,.1)*.16*smoothstep(.02,.35,col.r-col.b);
  }else if(foliage){
   albedo=mix(albedo,vec3(dot(albedo,vec3(.3,.6,.1))),.14)*(.63+.72*middle);
   translucent=.55;rough=.72;
  }else if(metal){
   vec3 M=LOOKDOWN(R0,P);
   float worn=mFbm(M*9.),beat_=mNoise(M*34.);
   bool brassy=col.r-col.b>.12;
   if(brassy){
    albedo=mix(vec3(.17,.090,.028),mix(vec3(.46,.265,.075),albedo*.72,.26),smoothstep(.30,.66,.75*worn+.30*mFbm(M*31.)+.16*tone));
    albedo=mix(albedo,vec3(.070,.145,.112),smoothstep(.60,.76,mNoise(M*7.3+4.))*.40*(1.-.5*flatTop));
   }else albedo*=.75+.4*worn;
   N=normalize(n+.16*(vec3(beat_,mNoise(M*34.+5.),mNoise(M*34.+11.))-.5));
   rough=.24+.30*worn;spec=.40;
  }else if(abs(mode-6.)<.25){
   vec3 icon=pow(max(texture2D(queenMap,st).rgb,vec3(0.)),vec3(2.2));
   // Hand-set tesserae: each catches the light at its own angle.
   vec2 cell=st*MOSAIC,id=floor(cell),in_=abs(fract(cell)-.5);
   float w=max(fwidth(cell.x),fwidth(cell.y)),show=1.-smoothstep(.25,.6,w);
   vec3 lean=vec3(mHash(vec3(id,1.)),mHash(vec3(id,2.)),mHash(vec3(id,3.)))-.5;
   float grout=smoothstep(.40,.47,max(in_.x,in_.y))*show;
   N=normalize(n+.34*show*lean);
   float gold=smoothstep(.10,.34,icon.r-icon.b);
   albedo=icon*(.72+.42*mHash(vec3(id,5.))*show)*mix(1.,.30,grout)*(.62+.5*mFbm(P*2.7));
   rough=mix(.34,.20,gold);spec=mix(.08,.34,gold);
  }else if(abs(mode-4.)<.25||abs(mode-14.)<.25||abs(mode-12.)<.25){
   float weave=sin(R0.x*310.+R0.z*120.)*sin(R0.y*330.)*clamp(.004/footprint,0.,1.);
   albedo*=(.66+.55*middle)*(1.+.16*weave);translucent=.26;rough=.9;
  }else{
   // Fired enamel and lacquer: colour pooled under a clear, crazed glaze.
   float pool=mFbm(R0*6.),craze=abs(mNoise(R0*23.)-.5);
   albedo*=(.62+.62*pool)*mix(.70,1.,smoothstep(.0,.045,craze));
   N=normalize(n+.10*(vec3(mNoise(R0*17.),mNoise(R0*17.+7.),mNoise(R0*17.+13.))-.5));
   rough=.16+.2*pool;spec=.09;
  }
  float wet=(rock||timber)?1.-smoothstep(.012,.15+.13*middle,above):0.;
  albedo*=1.-.52*wet;rough=mix(rough,.16,wet*.85);spec=mix(spec,.11,wet);
  float nl=dot(N,sun),direct=sat(nl)*sunValue;
  vec3 skyLight=mix(GROUNDLIGHT,SKYLIGHT,.5+.5*N.y)*mix(.60,1.,sunValue);
  vec3 lin=albedo*(SUNLIGHT*direct+skyLight);
  lin+=albedo*SUNLIGHT*translucent*(.18+.82*sunValue)*sat(.34-.66*nl)*vec3(1.05,1.,.65);
  vec3 H=normalize(sun+eye);
  float power=mix(190.,6.,rough),fr=pow(1.-sat(dot(eye,N)),5.);
  float fresnel=spec+(1.-spec)*fr*(1.-rough)*.7;
  vec3 tintSpec=metal?albedo*2.2:vec3(1.);
  lin+=tintSpec*SUNLIGHT*direct*fresnel*pow(sat(dot(N,H)),power)*(power+8.)*.05;
  lin+=tintSpec*fresnel*mix(GROUNDLIGHT*.8,SKYLIGHT*.9,sat(.5+.6*reflect(-eye,N).y))*(1.-rough)*.85;
  for(int i=0;i<LAMPS;i++){
   float w=lamps[i].w;if(w<=0.)continue;
   vec3 ray=lamps[i].xyz-P;float d2=dot(ray,ray);if(d2>40.)continue;
   vec3 l=ray*inversesqrt(d2+.001);
   float flick=1.+.10*sin(clockTime*9.+float(i)*2.4)+.05*sin(clockTime*23.+float(i));
   float fall=w*flick/(.16+d2)*(1.-smoothstep(20.,40.,d2));
   float lam=sat(dot(N,l)*.75+.25);
   lin+=albedo*LAMPLIGHT*fall*(lam+.35*translucent);
   lin+=tintSpec*LAMPLIGHT*fall*fresnel*pow(sat(dot(N,normalize(l+eye))),power)*(power+8.)*.03;
  }
${look===0?`  // Light from the running fire, taken from a map of where it lies.
  {vec4 lv=texture2D(lavaMap,(P.xz+vec2(9.,8.3))/vec2(18.,14.75));vec2 to=lv.rg*2.-1.;
   float reach=lv.b*lv.b*lavaPower*exp(-.8*max(0.,above-.12))*(.93+.07*sin(clockTime*3.1+P.x));
   lin+=albedo*vec3(5.6,1.62,.24)*reach*sat(.42+.75*dot(N,normalize(vec3(to.x,-.18,to.y)))+.4*translucent);
   if(foliage)emit+=albedo*vec3(1.,.42,.12)*.42*smoothstep(.02,.35,col.r-col.b);}
`:''}  c=mDevelop((lin+emit)*EXPOSURE);
  relief=.5;
 }
`;
const settings=[
 // The gate at dusk: a low ember sun, violet air and the bird's own fire.
 `#define SUNLIGHT vec3(3.05,1.98,1.30)
#define SKYLIGHT vec3(.50,.46,.78)
#define GROUNDLIGHT vec3(.23,.13,.14)
#define LAMPLIGHT vec3(3.0,1.02,.20)
#define EXPOSURE 1.34
#define MOSAIC vec2(90.)
`,
 // Late afternoon over the river, with the lamps already lit.
 `#define SUNLIGHT vec3(3.05,2.18,1.32)
#define SKYLIGHT vec3(.46,.55,.78)
#define GROUNDLIGHT vec3(.25,.21,.17)
#define LAMPLIGHT vec3(2.5,1.24,.36)
#define EXPOSURE .98
#define MOSAIC vec2(96.)
`,
 // Candlelit chapel with one tall window on the left.
 `#define SUNLIGHT vec3(2.55,2.06,1.46)
#define SKYLIGHT vec3(.42,.46,.58)
#define GROUNDLIGHT vec3(.30,.23,.16)
#define LAMPLIGHT vec3(2.4,1.30,.46)
#define EXPOSURE .92
#define MOSAIC vec2(210.)
`];
const helpers=`
#define LAMPS ${lampLimit}
uniform vec4 lamps[LAMPS];
uniform sampler2D lavaMap;uniform float lavaPower;
#define LOOKDOWN(a,b) (a)
float seepEdge(vec3 p){return smoothstep(.54,.75,mNoise(vec3(p.x*4.1,p.y*.8,p.z*4.1)));}
`;
const roof=`
Scan roof(vec3 P,vec3 n,vec3 ex,vec3 ey){
 // Snap the bearing, so the facets of a cone share whole courses.
 vec3 t=normalize(vec3(n.z,0.,-n.x)),b=normalize(cross(n,t));if(b.y<0.)b=-b;
 vec2 at=vec2(dot(P,t),P.y/max(b.y,.2))*.62;
 vec2 dx=vec2(dot(ex,t),ex.y/max(b.y,.2))*.62,dy=vec2(dot(ey,t),ey.y/max(b.y,.2))*.62;
 Scan s=Scan(vec3(0.),vec3(0.),0.);mTake(at,dx,dy,S_SLATE,1.,t,b,s);return s;
}
`;
export function surface(material,scans,lamps,{look,extent='',rock,setting}){
 Object.assign(material.uniforms,{scanColour:scans.scanColour,scanRelief:scans.scanRelief,lamps,lavaMap:{value:null},lavaPower:{value:0}});
 let s=material.fragmentShader;
 const types={queenMap:'sampler2D',flame:'vec3',beacon:'float'};
 const missing=Object.keys(types).filter(name=>!new RegExp('uniform [^;]*\\b'+name+'\\b').test(s));
 s=replaceOnce(s,'void main(){',missing.map(k=>'uniform '+types[k]+' '+k+';\n').join('')+(setting??settings[look])+noise+helpers+scans.glsl+(look===1?roof:'')+'void main(){');
 s=replaceOnce(s,'// Roll off sunlit stone',paint(look,extent,rock)+'// Roll off sunlit stone');
 s=replaceOnce(s,'shade(sunCoord.xyz,ndl)','shade((sunMatrix*vec4(world+n*.017,1.)).xyz,ndl)');
 if(!/uniform mat4 sunMatrix/.test(s))s=replaceOnce(s,'void main(){','uniform mat4 sunMatrix;\nvoid main(){');
 material.fragmentShader=s;material.needsUpdate=true;
}
