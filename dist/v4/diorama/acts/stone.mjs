// The stone, soil and light of the campaign's crossings. One program for all
// of them: a map names the photographs for its walls, paving, growth and
// shore, and the colours each should come out as.
import {rgb} from '../../../shrine/forge.mjs';

// Mean colour of every photograph, in linear light, so a map can ask for the
// colour it wants instead of a multiplier.
const means={ashlar:[.164,.119,.062],brick:[.105,.072,.050],cliff:[.212,.131,.073],cobble:[.226,.207,.172],flags:[.121,.083,.055],leaves:[.135,.080,.028],
 ochre:[.383,.267,.137],rubble:[.164,.142,.097],salt:[.293,.264,.228],sandstone:[.445,.253,.122],snow:[.205,.204,.211],straw:[.330,.235,.153],
 ash:[.081,.060,.042],basalt:[.035,.027,.019],slabs:[.042,.034,.026],slate:[.116,.121,.120],travertine:[.425,.327,.185],limestone:[.316,.261,.198],
 moss:[.179,.108,.030],mud:[.058,.045,.028],paving:[.370,.314,.250],pebbles:[.177,.149,.117],turf:[.065,.037,.012],
 timber:[.337,.250,.158],plaster:[.241,.371,.347]};
const linear=c=>rgb(c).map(v=>v**2.2);
const vec=v=>'vec3('+v.map(n=>(+n).toFixed(4)).join()+')';
const dye=(layer,colour)=>{const m=means[layer];if(!m)throw Error('Diorama: unmeasured surface '+layer);return vec(linear(colour).map((v,i)=>v/m[i]))};

export function setting({light}){
 const rows={SUNLIGHT:vec(light.sun),SKYLIGHT:vec(light.sky),GROUNDLIGHT:vec(light.ground),LAMPLIGHT:vec(light.lamp),EXPOSURE:light.exposure.toFixed(3),MOSAIC:'vec2(96.)'};
 return Object.entries(rows).map(([k,v])=>`#define ${k} ${v}\n`).join('');
}
export function stone(theme){
 const of=part=>theme.layers.find(l=>l.startsWith(part+'=')).split('=')[1];
 const {wall,top,cover,shore}=theme,n=v=>(+v).toFixed(3);
 return `
  float wild=step(39.,st.x)*(1.-step(41.,st.x));
  vec3 paintHue=albedo/max(dot(albedo,vec3(.33)),.01);
  if(wild>.5){
   // Open ground: shore, broken rock where it is steep, growth where it is dry.
   Scan low=mScan(P,n,ex,ey,S_SHORE,${n(shore.scale)},vec2(.3)),bare=mScan(P,n,ex,ey,S_WALL,.58,vec2(.4,.1)),coat=mScan(P,n,ex,ey,S_COVER,${n(cover.scale)},vec2(.5,.2));
   low.colour*=${dye(of('shore'),shore.colour)};bare.colour*=${dye(of('wall'),wall.colour)}*mix(vec3(1.),min(paintHue,1.8),.3);coat.colour*=${dye(of('cover'),cover.colour)}*(.70+.62*large);
   float steep=1.-smoothstep(.62,.86,n.y+.18*(middle-.5));
   float grown=smoothstep(.03,.16,above+.20*(large-.5)+.10*(.5-low.height))*smoothstep(.62,.86,n.y+.12*(middle-.5))*smoothstep(${n(1-theme.ground.cover)},${n(1.35-theme.ground.cover)},large*.6+middle*.55);
   float boulder_=step(.5,st.y);
   Scan soil=mBlend(low,bare,max(steep*.9,boulder_));
   soil=mBlend(soil,coat,grown*(1.-.72*boulder_));
   albedo=soil.colour*mix(.62,1.14,soil.height)*(boulder_>.5?.62+.7*tone:1.);
   vec3 slope=soil.slope;
   if(fine>0.){Scan tooth=mScan(P,n,ex,ey,S_TOP,2.4,vec2(.37,.11));slope+=.32*fine*tooth.slope;}
   N=mTilt(n,slope,1.15);rough=.96;translucent=.08*grown;
   if(${n(theme.ground.heat||0)}>0.){
    // Slag still hot between the bricks of the bank.
    float net=abs(mNoise(P*4.6+1.6*mNoise(P*2.1))-.5),vein=1.-smoothstep(.010,.06,net);
    float heat=vein*smoothstep(.50,.80,large+.3*(middle-.5))*(.7+.3*sin(clockTime*1.5+P.x*3.))*${n(theme.ground.heat||0)}*step(reflection,.5);
    emit+=mix(vec3(1.,.06,.004),vec3(3.4,.62,.05),heat*heat)*heat;albedo*=1.-.6*heat;
   }
  }else{
   Scan face;
   vec2 flag=floor(P.xz+.5);
   float a_=mHash(vec3(flag,1.)),b_=mHash(vec3(flag,7.)),d_=mHash(vec3(flag,4.));
   if(flatTop<1.){face=mScan(P,n,ex,ey,S_WALL,${n(wall.scale)},vec2(${n(wall.shift??0)}));face.colour*=${dye(of('wall'),wall.colour)};}
   if(flatTop>0.){
    // Every flag is cut from its own part of the slab, and turned.
    float turn=step(.5,mHash(vec3(flag,13.)))*${n(top.turn??1)};
    vec3 Q=turn>.5?vec3(-P.z,P.y,P.x):P,nq=turn>.5?vec3(-n.z,n.y,n.x):n,eq=turn>.5?vec3(-ex.z,ex.y,ex.x):ex,fq=turn>.5?vec3(-ey.z,ey.y,ey.x):ey;
    Scan laid=mScan(Q,nq,eq,fq,S_TOP,${n(top.scale)},vec2(a_,b_));
    if(turn>.5)laid.slope=vec3(laid.slope.z,laid.slope.y,-laid.slope.x);
    laid.colour*=${top.second?`mix(${dye(of('top'),top.colour)},${dye(of('top'),top.second)},step(${n(1-top.share)},mHash(vec3(flag,23.))))`:dye(of('top'),top.colour)}*mix(${vec(linear(top.vary?.[0]??'ffffff'))},${vec(linear(top.vary?.[1]??'ffffff'))},b_)*(.80+.34*d_);
    vec2 rim=abs(fract(P.xz+.5)-.5);float lip=max(rim.x,rim.y)+.035*(mNoise(P*9.)-.5);
    laid.colour*=mix(1.,.36,smoothstep(.462,.495,lip))*(1.+.34*smoothstep(.41,.445,lip)*(1.-smoothstep(.45,.47,lip)));
    if(flatTop<1.)face=mBlend(face,laid,flatTop);else face=laid;
   }
   albedo=face.colour*mix(vec3(1.),min(paintHue,2.),mix(${n(theme.hue)},${n(top.hue??theme.hue)},flatTop))*(.56+.86*tone)*(.82+.36*middle)*mix(.70,1.10,face.height);
   vec3 slope=face.slope;
   if(fine>0.){
    Scan tooth=mScan(P,n,ex,ey,S_TOP,2.35,vec2(.37,.11));
    slope+=.42*fine*tooth.slope;
    albedo*=mix(1.,clamp(.55+.45*dot(tooth.colour,vec3(.33))/${n(means[of('top')].reduce((s,v)=>s+v)/3)},.62,1.35),.6*fine);
   }
   // Rust and damp run down the joints.
   albedo=mix(albedo,albedo*${vec(theme.seep??[.58,.44,.31])},seepEdge(P)*(1.-flatTop)*.55);
   vec2 joint=abs(fract(P.xz+.5)-.5);
   float seam=smoothstep(.37,.5,max(joint.x,joint.y)+.12*(middle-.5));
   float damp=1.-smoothstep(.05,1.3,above);
   float grow=.50*seam*flatTop+.56*(large-.39)+.21*damp+.13*(mNoise(P*17.)-.5)+.17*n.y-.19+${n(cover.bias)};
   float laidOver=smoothstep(.12,.24,grow+.30*(.52-face.height))*smoothstep(-.35,.45,n.y);
   // Keep the middle of a playable square readable.
   laidOver*=mix(1.,smoothstep(.16,.46,max(joint.x,joint.y)+.34*(middle-.5)+.22*(large-.5)),flatTop*${n(cover.clear??.75)});
   if(laidOver>.004){
    Scan coat=mScan(P,n,ex,ey,S_COVER,${n(cover.scale)},vec2(.2,.6));
    vec3 lay=coat.colour*${dye(of('cover'),cover.colour)}*(.70+.60*middle);
    albedo=mix(albedo*mix(1.,.66,smoothstep(0.,.5,laidOver)),lay,smoothstep(.25,.75,laidOver));
    slope=mix(slope,coat.slope*1.25,laidOver);
   }
   rough=mix(${n(theme.rough??.80)},1.,laidOver);translucent=.10*laidOver;
   N=mTilt(n,slope,mix(${n(wall.relief??1)},${n(top.relief??.85)},flatTop));
   float algae=(1.-smoothstep(.03,.30+.22*(middle-.5),above));
   albedo=mix(albedo,albedo*${vec(theme.tide??[.38,.45,.24])},algae*.8*(1.-.55*flatTop));
  }
`;}
