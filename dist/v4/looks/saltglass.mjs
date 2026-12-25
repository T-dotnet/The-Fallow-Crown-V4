// SALTGLASS. A handmade miniature. Carved plaster stands in a cloudy resin
// pour, with gold leaf brushed over red bole on every edge a mason once cared
// for. Nothing here is polished: washes sit in the pits, a dry brush on the rims.
import {Group,Mesh,PlaneGeometry,ShaderMaterial,DoubleSide} from '../../shrine/vendor/three.module.min.js';
import {noise as NOISE} from '../diorama/matter.mjs';
import {centre,size,chamfer,outline} from '../scene/profile.mjs';
import {hearth} from '../../v2/glassfen/beacon.mjs';
import {ornament} from './ornament.mjs';
import {craft} from './craft.mjs';
import {skirt,skirtVertex,finials} from './mount.mjs';

const library=`
uniform float ratio;
const vec3 SALT=vec3(.960,.915,.825),UMBER=vec3(.330,.225,.155),AQUA=vec3(.300,.560,.500),BOTTLE=vec3(.026,.120,.128),
 CLAY=vec3(.335,.088,.060);
const vec3 HEARTH=vec3(${hearth.map(n=>n.toFixed(3)).join()});
${craft}
// Leaf laid by hand over red bole. The brush shows in it, it breaks on the
// high places, and it is sealed matt, so it glows more than it shines.
vec3 gLeaf(vec3 P,vec3 n,vec3 e,float direct,float tone,float spark){
 vec3 r=reflect(-e,n);
 float stroke=kStroke(P),sheet=mFbm(P*2.3+9.);
 float up_=r.y+.55*(stroke-.5)+.35*(sheet-.5);
 vec3 room=mix(vec3(.50,.35,.22),vec3(1.02,.95,.82),smoothstep(-.6,.8,up_));
 vec3 c=vec3(.98,.690,.285)*room*(.42+.74*direct)*mix(.55,1.10,tone)*(.72+.56*stroke);
 c+=vec3(1.,.82,.50)*spark*(.10+.25*direct)*smoothstep(.45,.75,stroke);
 float worn=mNoise(P*6.+31.)*.45+mNoise(P*27.)*.35+.20*stroke;
 c=mix(c,vec3(.42,.135,.080)*(.35+.65*direct),smoothstep(.61,.69,worn)*.75);
 return mix(c,SALT*(.35+.6*direct),smoothstep(.75,.79,worn));
}
float gVein(vec3 p){
 float w=mFbm(p*.62+vec3(3.));
 float a=abs(mNoise(p*vec3(.9,1.7,.9)+2.2*w)-.5);
 return (1.-smoothstep(.0,.050,a))*smoothstep(.40,.66,w);
}
float gCaustic(vec2 q,float t){
 // Ridges between drifting cells, the net that light draws under water.
 float net=0.;
 for(int i=0;i<2;i++){
  vec2 p=q*(1.5+.9*float(i))+float(i)*4.7;p+=.22*sin(p.yx*1.7+t*.5);
  vec2 c=floor(p);float a=9.,b=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   vec2 o=c+vec2(float(x),float(y));
   vec2 s=o+.5+.42*sin(t*.55+6.283*vec2(mHash(vec3(o,1.)),mHash(vec3(o,2.))))-p;
   float d=dot(s,s);if(d<a){b=a;a=d;}else b=min(b,d);
  }
  net+=(1.-smoothstep(.0,.20,sqrt(b)-sqrt(a)))*(.75-.25*float(i));
 }
 return clamp(net*net,0.,1.);
}
`;
const paint=`
{
 vec3 P=world;
 vec2 rim=abs(P.xz-vec2(${centre.map(n=>n.toFixed(3)).join()}))-vec2(${size[0].toFixed(3)},${size[1].toFixed(3)});
 bool aground=max(rim.x,rim.y)>.02;
 float tide_=aground?-.644:sea;
 bool person=figure>.5;
 float grit_=kHeight(P);
 vec3 bumped=reflection>.5?n:kBump(n,P,grit_,person?.0025:abs(mode-7.)<.3?.004:.0085);
 // The base painter's own stone and timber plates, taken as relief.
 float plate=clamp(dot(base,vec3(.32,.51,.17))/max(dot(col,vec3(.32,.51,.17)),.02),.35,1.55);
 float direct=max(0.,dot(bumped,sun))*sunValue;
 // One warm lamp on a workbench, and a dim grey room.
 vec3 sky=mix(vec3(.285,.240,.220),vec3(.450,.450,.470),.5+.5*bumped.y);
 vec3 sunlight=vec3(1.10,.930,.705);
 vec3 o;
 float held=1.-smoothstep(.55,1.05,length((P-HEARTH)*vec3(1.,.55,1.)));
 bool gilt=(abs(mode-1.)<.3||abs(mode-13.)<.3)&&col.r-col.b>.13;
 bool enamel=!gilt&&(abs(mode-8.)<.3||abs(mode-13.)<.3);
 if(person){
  // The figures are painted: washes in the folds, dry brush on the edges.
  vec3 clean=mix(c,mix(base,col,.5)*(.55+.62*direct+.25*up),.42);
  o=clean*mix(vec3(1.18,1.16,1.20),vec3(1.10,1.05,1.),min(direct,1.));
  o=mix(vec3(dot(o,vec3(.27,.6,.13))),o,1.06);
  float dab=mNoise(restPoint*34.)*.6+mNoise(restPoint*83.)*.4;
  o*=.92+.24*dab;
  o=mix(o,o*vec3(.46,.38,.36),.55*smoothstep(.40,.16,dot(o,vec3(.3,.58,.12)))*(1.-dab));
  o+=(o*.45+.05)*smoothstep(.62,.80,dab+.22*n.y)*(.35+.65*direct);
  o*=.90+.10*smoothstep(-.2,.6,n.y);
 }else if(abs(mode-3.)<.3){o=c*1.05;
 }else if(abs(mode-2.)<.3){
  // Rushes and ivy cut from painted paper.
  float dab=mNoise(P*31.);
  vec3 leaf=mix(vec3(.060,.120,.090),vec3(.36,.46,.29),clamp(.15+.75*direct+.5*(dab-.5),0.,1.));
  o=leaf*(.80+.4*dab);
 }else if(abs(mode-7.)<.3){
  // The causeway is the one warm, breakable thing that crosses the water.
  float ring=mNoise(vec3(restPoint.x*3.,restPoint.y*20.,restPoint.z*24.));
  vec3 w=mix(vec3(.250,.150,.095),vec3(.520,.350,.215),.25+.6*ring)*plate;
  w=mix(w*.62,w,smoothstep(.30,.55,grit_));
  o=w*(sky*1.1+sunlight*direct*.95);
  o+=vec3(.30,.25,.19)*smoothstep(.60,.78,grit_+.10*n.y)*(.25+.75*direct)*.6;
 }else if(abs(mode-6.)<.3){
  // She is beaten in gold over the salt. Read the old plate as depth.
  float v=dot(texture2D(queenMap,st).rgb,vec3(.3,.58,.12));
  vec2 e=vec2(.0032,0.);
  float dx=dot(texture2D(queenMap,st+e.xy).rgb-texture2D(queenMap,st-e.xy).rgb,vec3(.33));
  float dy=dot(texture2D(queenMap,st+e.yx).rgb-texture2D(queenMap,st-e.yx).rgb,vec3(.33));
  float cut=clamp(.5+1.1*(-dx*.75+dy*.75),0.,1.);
  vec3 leafed=mix(vec3(.135,.040,.035),vec3(.470,.170,.060),smoothstep(.03,.17,v));
  leafed=mix(leafed,vec3(.900,.560,.170),smoothstep(.14,.36,v));
  leafed=mix(leafed,vec3(1.04,.880,.610),smoothstep(.36,.68,v));
  float stroke=kStroke(P),worn=mNoise(P*5.+31.)*.45+mNoise(P*23.)*.35+.2*stroke;
  leafed*=(.62+.50*cut)*(.72+.30*direct)*(.78+.44*stroke);
  o=mix(leafed,vec3(.40,.130,.080),.50*smoothstep(.63,.72,worn)*smoothstep(.10,.3,v));
  o*=mix(.74,1.,smoothstep(.30,.52,grit_));
 }else{
  // Carved plaster: a bone ground, umber washed into the pits and joints,
  // then a nearly dry brush dragged over whatever stands proud.
  float cloud=mFbm(P*.85+4.),blot=mFbm(P*2.6+11.);
  vec3 salt=mix(SALT,vec3(.790,.765,.725),.60*smoothstep(.40,.66,cloud));
  salt=mix(salt,vec3(.840,.700,.540),.32*smoothstep(.50,.68,blot));
  salt*=mix(1.,plate,.40);
  if(!gilt&&mode>.5){
   float v=dot(col,vec3(.3,.58,.12));
   salt=mix(salt*mix(.62,1.,smoothstep(.02,.35,v)),col*1.4,.25+.7*held);
  }else salt*=mix(.80,1.,smoothstep(.02,.40,dot(col,vec3(.3,.58,.12))));
  float low=smoothstep(.50,.32,grit_+.25*(blot-.5));
  salt=mix(salt,salt*UMBER*1.9,.60*low);
  // Drips and damp run down the walls; moss takes the foot of them.
  float wall=1.-smoothstep(.35,.7,abs(n.y)),run_=mNoise(vec3((P.x+P.z)*7.,P.y*.55,P.z*3.));
  salt=mix(salt,salt*vec3(.60,.50,.40),wall*.42*smoothstep(.54,.76,run_));
  float moss=(aground?.4:1.)*exp(-max(0.,P.y-sea)*2.6)*smoothstep(.38,.62,blot+.25*(grit_-.5));
  salt=mix(salt,vec3(.250,.290,.165)*(.6+.8*grit_),.55*moss);
  // The tide leaves salt behind: a white crust, thick in the corners.
  float reach_=P.y-sea-.05-.10*blot-.05*grit_,crust=aground?0.:(1.-smoothstep(-.03,.03,reach_))*smoothstep(.40,.56,mNoise(P*15.)*.5+grit_*.5+.10);
  salt=mix(salt,vec3(1.02,1.,.94)*(.72+.42*mNoise(P*46.)),.85*crust);
  o=salt*(sky+sunlight*direct*.92);
  float dry=smoothstep(.58,.76,grit_+.55*edge+.06*n.y);
  o+=vec3(.36,.33,.27)*dry*(.22+.78*direct)*.62;
  float tone=smoothstep(.10,.62,dot(col,vec3(.3,.58,.12)));
  if(gilt)o=gLeaf(P,bumped,eye,direct,tone,smoothstep(.72,1.,gloss)*sunValue)*mix(.55,1.,smoothstep(.28,.50,grit_));
  if(enamel){
   // Two thin coats of verdigris paint, chipped to the plaster.
   float coat=kStroke(P.yxz),chip=mNoise(P*9.+5.)*.5+mNoise(P*33.)*.5;
   vec3 pane=mix(vec3(.030,.150,.160),vec3(.120,.400,.375),smoothstep(.02,.40,dot(col,vec3(.3,.58,.12))))*(.66+.68*coat);
   o=mix(pane*(sky*1.2+sunlight*direct*1.05),o,smoothstep(.62,.68,chip));
   o+=vec3(.20,.24,.20)*smoothstep(.60,.78,grit_+.5*edge)*direct*.5;
  }
  // Light comes back up out of the glass.
  float near=(aground?0.:1.)*exp(-max(0.,P.y-sea)*1.9)*(1.-smoothstep(.75,.98,n.y));
  o+=AQUA*near*.05;
  o=mix(o,aground?o*vec3(.62,.42,.38):BOTTLE*1.5,.62*(1.-smoothstep(-.02,.09,P.y-tide_)));
 }
 c=o+localLight(n,world,flame,vec3(.95,.42,.10)*beacon,2.0)*o;
 c+=energy*localLight(n,world,spell,vec3(1.),2.6);
 relief=person?.95:abs(mode-2.)<.3?.42:.60;
}
`;
const water=`
{
 // Tinted resin, poured in layers. Clouds hang at three depths and slide
 // against each other as the camera turns.
 float slope=length(eye.xz)/max(eye.y,.25);
 vec2 inward=-dir*slope;
 float deep_=pow(smoothstep(.0,.78,stone+.10*(wash-.5)),.8);
 vec3 o=mix(AQUA*.92,mix(vec3(.070,.290,.275),BOTTLE*1.25,.32+.4*depth),deep_);
 float cloudA=mFbm(vec3((q+inward*.35)*.9,2.)),cloudB=mFbm(vec3((q+inward*.95)*.62,6.));
 o=mix(o,AQUA*.62,.42*smoothstep(.50,.72,cloudA));
 o=mix(o,BOTTLE*.7,.50*smoothstep(.48,.72,cloudB)*deep_);
 // The drowned court is still under there, laid out in the same squares.
 vec2 sunk=q+inward*.62;
 vec2 joint=abs(fract(sunk+.5)-.5);joint=.5-joint;
 float pave=1.-smoothstep(.012,.050,min(joint.x,joint.y));
 float slab=mNoise(vec3(floor(sunk+.5)*3.1,1.));
 o+=AQUA*(.050*(slab-.35)-.055*pave)*(1.-.5*deep_)*smoothstep(.35,.62,cloudB+.25*slab);
 // Ripples are gloss gel stippled on by hand: short raised dabs.
 vec2 g_=q*vec2(5.2,11.)+vec2(.8*wash,t*.10);
 float dabs_=mNoise(vec3(g_,1.))*.6+mNoise(vec3(g_*2.3,4.))*.4;
 o*=.84+.34*dabs_;
 o+=vec3(.30,.38,.33)*smoothstep(.62,.80,dabs_+.14*chop)*(.25+.75*lit)*.42;
 o+=AQUA*.12*gCaustic(q+inward*.45,t)*lit*(1.-.45*deep_);
 vec2 seed=floor((q+inward*.22)*9.);float bead=mHash(vec3(seed,3.));
 vec2 cell=fract((q+inward*.22)*9.)-.5-.25*(vec2(mHash(vec3(seed,5.)),mHash(vec3(seed,8.)))-.5);
 o+=vec3(.55,.80,.76)*step(.90,bead)*smoothstep(.13,.04,abs(length(cell)-.10*bead))*.38;
 o*=mix(.66,1.,lit);
 // A polished top. Reflections are clear and only slightly bent.
 vec4 still=texture2D(mirror,clamp(vec2(uv.x,1.-uv.y)+.011*vec2(line,chop),.002,.998));
 float graze=.10+.34*pow(1.-clamp(eye.y,0.,1.),2.);
 o=mix(o,still.rgb*vec3(.80,.94,.92),still.a*graze);
 float lip=clamp(foam*.55*smoothstep(.3,.7,wash+.1*line)+froth+pressure*(.32+.5*tumble)+.6*wakeWave+birds+impact,0.,1.);
 // Broken water is white paint, dabbed with a torn sponge.
 lip*=.55+.9*smoothstep(.35,.62,mNoise(vec3(q*21.,2.))*.6+mNoise(vec3(q*49.,3.))*.4);
 o=mix(o,vec3(.80,.82,.75),clamp(lip,0.,1.)*.72);
 o+=vec3(.5,.42,.16)*chime+energy*.46*exp(-1.41*length(q-spell.xz));
 o+=vec3(1.,.50,.14)*lantern*(.16+.5*spark)*beacon;
 gl_FragColor=vec4(o,gl_FragColor.a);
}
`;
const willow=`
{
 if(abs(kind-2.)<.1){
  // Leaves punched from painted paper, each batch a little different.
  float t=.42*colour.r+.36*direct+.18*abs(light)+.22*(mNoise(world*5.)-.5)+.16*(mNoise(world*37.)-.5);
  c=mix(vec3(.040,.095,.080),vec3(.135,.265,.195),smoothstep(.10,.40,t));
  c=mix(c,vec3(.420,.500,.300),smoothstep(.40,.86,t));
 }else{
  float grainy=mFbm(vec3(stroke.y*2.4,stroke.x*.7,3.));
  // Wire and putty, scored along the limb while it was soft.
  float bark=kHeight(world*1.3)*.5+.5*mNoise(vec3(stroke.y*13.,stroke.x*2.2,8.));
  c=mix(SALT*UMBER*1.3,SALT*.86,.25+.75*direct)*(.62+.48*max(0.,light)+.22*(grainy-.5));
  c=mix(c,c*vec3(.45,.36,.30),.45*smoothstep(.40,.70,grainy));
  c=mix(c,c*UMBER*1.7,.75*smoothstep(.52,.34,bark));
  c+=vec3(.26,.24,.20)*smoothstep(.56,.74,bark)*(.3+.7*direct);
 }
}
`;
const falls=`
{
 float strand=.5+.5*sin(path.x*52.+5.*a.r+path.w);
 vec3 o=mix(AQUA*.80,vec3(.80,.84,.78),clamp(.65*lace+.55*strand*brush,0.,1.));
 gl_FragColor=vec4(o+energy*.42*exp(-length(world-spell)*1.32),gl_FragColor.a*.92);
}
`;
const develop=`
void main(){
 vec2 v=tex*2.-1.;
 vec4 ink=texture2D(picture,tex);
 vec3 c=ink.rgb;
 float grit=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(unitPixels>0.){
  // Wide occlusion, tinted like a wash that ran into the corners.
  float z=texture2D(sceneDepth,tex).r,sum=0.,fine=0.,a=grit*6.283;
  for(int i=0;i<14;i++){
   float f=(float(i)+.5)/14.,r=max(1.5,unitPixels*mix(.02,.52,f*f));
   vec2 o=vec2(cos(a),sin(a))*r*pixel;a+=2.39996;
   vec2 dz=(vec2(z)-vec2(texture2D(sceneDepth,tex+o).r,texture2D(sceneDepth,tex-o).r))*depthRange;
   float s=r/unitPixels;vec2 open=dz*inversesqrt(dz*dz+s*s);
   sum+=max(0.,dot(open,1.-smoothstep(vec2(2.*s+.1),vec2(4.5*s+.3),abs(dz)))-.10);
  }
  float ao=min(.80,sum*.105)*smoothstep(.05,.3,ink.a);
  c*=mix(vec3(1.),vec3(.300,.215,.170),ao);
 }
 c=developLens(c,ink.rgb);
 vec3 g1=textureLod(picture,tex,3.2).rgb,g2=textureLod(picture,tex,5.2).rgb;
 c+=max(g1-.86,0.)*.14+max(g2-.74,0.)*vec3(.16,.13,.10);
 c*=1.13;c=c*(1.+.20*c)/(1.+.32*c*c);
 c=mix(vec3(dot(c,vec3(.27,.6,.13))),c,1.02);
 c*=1.-.24*smoothstep(.45,1.8,dot(v,v));
 c+=(grit-.5)*.022;
 c=mix(c,c*vec3(.78,.89,1.08)+.07,hit*.65);
 gl_FragColor=vec4(c,1.);
}`;

export const saltglass=()=>({
 id:'saltglass',air:[.30,.115,.08],sun:[-.95,.92,.30],library,paint,water,willow,falls,develop,
 drift:`gl_FragColor.rgb=mix(vec3(.06,.13,.10),vec3(.42,.50,.30),clamp(colour.r*1.1,0.,1.));`,
 stand(art,shared){
  const group=new Group();art.hidden.add(group);
  const u={...art.u,...shared};
  const g=skirt([[-.05,-.640,0],[.010,-.585,0],[.010,-.02,1],[-.012,.0,2]]);
  const wall=new Mesh(g,new ShaderMaterial({uniforms:u,side:DoubleSide,vertexShader:skirtVertex,
   fragmentShader:`uniform vec3 eye,sun;uniform float clockTime,sea,unitPixels,beacon;varying vec3 world,norm;varying vec2 run;varying float up_;
   ${NOISE}${library}${ornament}
   void main(){
    vec3 n=normalize(norm);vec2 side=vec2(-n.z,n.x);
    float s=dot(world.xz,side),h=(world.y+.64)/(sea+.64),facing=clamp(dot(n,eye),0.,1.);
    // Look through the face to three sheets hanging behind it.
    vec2 skew=vec2(dot(eye.xz,side),eye.y)/max(facing,.25);
    vec3 c=mix(BOTTLE*.62,vec3(.050,.220,.212),smoothstep(.0,1.,h));
    for(int i=0;i<3;i++){
     float k=float(i),d=.28+.42*k;vec2 p=vec2(s,world.y)-skew*d;
     float rock=mFbm(vec3(p*vec2(.85,1.5)+k*7.,k));
     float shape=smoothstep(.50,.60,rock-.45*(p.y+.20));
     c=mix(c,mix(vec3(.26,.42,.37),BOTTLE,.30+.28*k),shape*(.52-.13*k));
     c+=AQUA*gCaustic(p*vec2(1.1,1.7)+k*3.,clockTime*.8)*(.05-.012*k)*smoothstep(-.1,.9,h);
    }
    vec2 cell=vec2(s,world.y)*11.-skew*1.2;vec2 id=floor(cell);
    c+=vec3(.45,.72,.68)*step(.93,mHash(vec3(id,2.)))*smoothstep(.16,.05,abs(length(fract(cell)-.5)-.15))*.5;
    // Edges of a cast block carry the brightest colour.
    float corner=min(run.x-floor(run.x/999.),999.);
    float lipLight=smoothstep(.86,1.,h);
    c+=vec3(.36,.62,.54)*(lipLight*.24+pow(lipLight,6.)*.3);
    // Sanded, not polished. The scratches run along the block.
    float sand=mNoise(vec3(s*9.,world.y*140.,1.))*.6+mNoise(vec3(s*31.,world.y*260.,2.))*.4;
    c*=.80+.40*sand;c+=vec3(.10,.13,.12)*smoothstep(.62,.80,sand)*.5;
    c=mix(c,CLAY*.62+BOTTLE*.5,.55*smoothstep(.20,.0,h));
    float lightSide=max(0.,dot(n,normalize(vec3(sun.x,0.,sun.z))));
    c*=.80+.42*lightSide;
    
    // The block is held in a gilded mount, as an icon is in its cover.
    float wide=.74,fit=max(1.,floor(run.y/wide+.5)),aa=1.2/max(unitPixels,50.);
    vec2 orn=oArcade(vec2(run.x/run.y*fit,(h-.10)/.54),aa/.40);
    float foot=1.-smoothstep(.085,.10,h),band=step(h,.66);
    float leaf=max(foot,orn.x*band);
    vec3 enamel=mix(vec3(.250,.045,.032),vec3(.480,.110,.065),.35+.65*lightSide)*(.7+.6*kStroke(world));
    c=mix(c,enamel+vec3(.5,.3,.25)*pow(1.-facing,3.)*.3,orn.y*band*.90);
    c=mix(c,gLeaf(world,normalize(n+vec3(0.,.55,0.)),eye,.35+.65*lightSide,1.,.18*lightSide),leaf);
    if(up_>1.)c=mix(c,vec3(.62,.76,.68),clamp((up_-1.)*1.2,0.,1.)*(.55+.35*lightSide));
    gl_FragColor=vec4(c,.0);
   }`}));
  wall.userData.stand=true;wall.name='Cast glass';wall.frustumCulled=false;group.add(wall);
  const table=new Mesh(new PlaneGeometry(110,110),new ShaderMaterial({uniforms:u,vertexShader:`
   varying vec3 world;
   void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
   fragmentShader:`uniform float clockTime,unitPixels;uniform vec3 eye;varying vec3 world;
   ${NOISE}${library}${ornament}
   float octagon(vec2 p){vec2 e=abs(p)-vec2(${size[0].toFixed(3)},${size[1].toFixed(3)});return max(max(e.x,e.y),.7071*(e.x+e.y+${chamfer.toFixed(3)}));}
   void main(){
    vec2 p=world.xz-vec2(${centre.map(n=>n.toFixed(3)).join()});float r=length(p);
    float d=octagon(p),cast_=octagon(p-vec2(.98,-.31)),far=octagon(p-vec2(1.7,-.55));
    float cloud=mFbm(vec3(p*.32,2.)),trowel=mFbm(vec3(p*vec2(1.3,2.7)+cloud*2.,5.)),pit=mNoise(vec3(p*21.,1.));
    vec3 c=CLAY*(.80+.30*cloud+.20*(trowel-.5)+.040*(pit-.5));
    float key=smoothstep(17.,2.,length(p-vec2(-4.5,2.5)));
    c*=mix(.40,1.16,key);
    c=mix(c,c*vec3(.86,.78,.92),smoothstep(6.,20.,r)*.6);
    // An icon board: bole brushed over gesso, crazed with age and rubbed back.
    float bris=mNoise(vec3(p*vec2(1.6,34.),7.))*.55+mNoise(vec3(p*vec2(4.,83.),3.))*.45;
    c*=.72+.56*bris;
    float scratch=smoothstep(.66,.80,mNoise(vec3(p*5.5,8.))*.5+mNoise(vec3(p*24.,5.))*.5);
    c=mix(c,vec3(.50,.40,.29)*key,scratch*.55);
    vec2 craze_=p+.16*vec2(mNoise(vec3(p*3.,1.)),mNoise(vec3(p*3.,5.)));
    float crack=abs(mNoise(vec3(craze_*4.2,3.))-.5);
    c*=1.-.50*(1.-smoothstep(.0,.020+1.5/max(unitPixels,50.)*.3,crack))*smoothstep(.40,.60,cloud+.25*(trowel-.5));
    // Red bole is the ground laid under gold. Leaf went down in one border
    // of kokoshniki round the block, with a rosette before each long side.
    vec2 band=oRound(p,1.15,1.0);float aa=1.6/max(unitPixels,50.);
    vec2 orn=oArcade(vec2(band.x,(band.y-.82)/.78),aa/.78);
    float gold=orn.x;
    gold=max(gold,oLine(band.y-.70,.022,aa));gold=max(gold,oLine(band.y-.60,.007,aa));
    gold=max(gold,oLine(band.y-1.72,.009,aa));
    c=mix(c,c*vec3(.42,.34,.46),orn.y*.9);
    float rub=mNoise(vec3(p*6.,6.))*.5+mNoise(vec3(p*29.,2.))*.5;
    gold*=1.-.70*smoothstep(.54,.66,rub);
    c=mix(c,gLeaf(world,vec3(0.,1.,0.),eye,1.15*key-.10,1.,.05*key),gold*.97);
    // Glass throws a coloured shadow with bright water inside it.
    float shade=1.-smoothstep(-.10,.30,cast_),edge=smoothstep(.0,.05,d);
    vec3 stained=c*vec3(.30,.52,.54)+vec3(.0,.040,.042);
    c=mix(c,stained,shade*.86*edge);
    float net=gCaustic(p*1.15+3.,clockTime*.8);
    c+=vec3(.30,.44,.34)*net*(1.-smoothstep(-.7,.35,far))*edge*.12;
    c+=vec3(.95,.62,.42)*exp(-abs(cast_-.32)*9.)*edge*.13;
    c*=1.-.55*exp(-max(0.,d+.05)*7.);
    gl_FragColor=vec4(c,0.);
   }`}));
  table.rotation.x=-Math.PI/2;table.position.y=-.644;table.userData.stand=true;table.name='Fired clay';group.add(table);
  finials(group,art.paint,'124a4c');
  return {group};
 }
});
