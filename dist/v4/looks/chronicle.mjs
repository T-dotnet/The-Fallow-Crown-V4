// CHRONICLE. The battle as Mara set it down: four inks and a burin on the
// diary's own paper, stood on its gold-tooled cover. Shade is a matter of line. Each line belongs to the
// stone it is cut for, so the hatching stays put when the camera moves.
import {Group,Mesh,PlaneGeometry,ShaderMaterial,DoubleSide} from '../../shrine/vendor/three.module.min.js';
import {Forge,GLAZE,METAL} from '../../shrine/forge.mjs';
import {noise as NOISE} from '../diorama/matter.mjs';
import {centre,size,chamfer,outline} from '../scene/profile.mjs';
import {ornament} from './ornament.mjs';
import {craft} from './craft.mjs';
import {skirt,skirtVertex,finials} from './mount.mjs';

const library=`
uniform float ratio;
// The ink is a thinned sepia. Black lines closed the drawing up.
const vec3 INK=vec3(.300,.215,.225),DEEP=vec3(.150,.060,.075),CLOTH=vec3(.036,.118,.142),PAPER=vec3(.945,.885,.755),VERMILION=vec3(.80,.205,.115),
 OCHRE=vec3(.885,.625,.225),VERDIGRIS=vec3(.405,.645,.600),SLATE=vec3(.640,.680,.740);
${craft}// One set of parallel cuts. The blade is pressed harder in deeper shade.
float cCut(float x,float shade){
 float aa=max(fwidth(x)*1.15,.0005),d=abs(fract(x)-.5)*2.;
 return smoothstep(-aa,aa,d-(1.-shade))*(1.-smoothstep(.55,1.05,aa));
}
// Keep about the same distance between lines on screen at any zoom. Every
// second line fades in or out, so none of them slides over the surface.
float cHatch(vec2 p,vec2 dir,float shade,float gap){
 float px=max(unitPixels,70.),want=log2(gap*max(ratio,1.)/px),k=floor(want),f=want-k;
 if(shade<=.0)return 0.;
 float x=dot(p,dir)+.018*(mNoise(vec3(p*2.3,1.))-.5)+.006*(mNoise(vec3(p*11.,4.))-.5);
 float s=shade*(.80+.42*mNoise(vec3(p*3.1,7.)));
 return max(cCut(x*exp2(-k),s*(1.-.7*f))*(1.-smoothstep(.72,1.,f)),cCut(x*exp2(-k-1.),s))*smoothstep(.02,.12,s);
}
`;
const paint=`
{
 vec3 P=world;
 bool person=figure>.5;
 float sunlit=smoothstep(.10,.42,ndl*sunValue);
 float topness=smoothstep(.55,.8,n.y);
 vec3 o;float line=0.;float id=.5;
 if(mode<.5&&!person){
  // Bare paper in the sun. Walls take a tint block and level courses.
  float turn=dot(n,normalize(vec3(-.78,0.,.62)))*.5+.5;
  vec3 wall=mix(SLATE*.92,mix(PAPER,OCHRE,.16),smoothstep(.45,.85,turn));
  wall=mix(wall,SLATE*.78,.55*(1.-sunlit)*smoothstep(.4,.8,turn));
  vec3 floorTone=mix(mix(SLATE,PAPER,.42),PAPER*1.02,sunlit);
  o=mix(wall,floorTone,topness);
  float shade=mix(mix(.44,.10,smoothstep(.45,.85,turn))+.14*(1.-sunlit),.28*(1.-sunlit),topness);
  vec2 face=topness>.5?P.xz:vec2(P.x*.8+P.z,P.y);
  line=cHatch(face,topness>.5?vec2(.42,.91):vec2(.0,1.),shade,6.5);
  float deep=mix(smoothstep(.62,.40,turn),0.,topness)*(1.-sunlit);
  line=max(line,cHatch(face,vec2(.78,.62),.34*deep,8.));
  // A few chips and joints, as the block was found.
  float nick=mFbm(vec3(face*3.7,2.));
  line=max(line,.85*smoothstep(.022,.0,abs(nick-.60))*smoothstep(.55,.7,mNoise(vec3(face*1.3,9.))));
  float foot=1.-smoothstep(.0,.10,P.y-sea);
  o=mix(o,VERDIGRIS*.92,.7*foot*(1.-topness));
 }else if(abs(mode-7.)<.3){
  o=mix(vec3(.50,.30,.19),vec3(.80,.57,.36),mix(.35,1.,sunlit));
  line=cHatch(restPoint.xz+restPoint.y,vec2(.2,.98),.26+.25*(1.-sunlit),7.);
 }else if(abs(mode-2.)<.3&&!person){
  id=.32;
  bool sere=col.g>col.r*.92;
  o=sere?mix(VERDIGRIS*.55,mix(VERDIGRIS,OCHRE,.55),sunlit):mix(VERMILION*vec3(.60,.42,.62),VERMILION*1.08,sunlit);
 }else if(abs(mode-3.)<.3||abs(mode-11.)<.3){
  o=mode>4.?PAPER:mix(OCHRE,vec3(1.,.93,.70),smoothstep(.55,.95,col.g))*1.06;id=.9;
 }else if(abs(mode-5.)<.3||abs(mode-9.)<.3){
  o=c*1.10+.02;id=.9;
 }else if(abs(mode-6.)<.3){
  // The icon keeps her drawing and gives up her gilding.
  float v=dot(c,vec3(.3,.58,.12));
  float cut=v+.10*sin((st.x+st.y*.35)*560.)*smoothstep(110.,240.,unitPixels);
  vec3 plate=mix(DEEP,VERMILION*.78,smoothstep(.10,.24,cut));
  plate=mix(plate,OCHRE,smoothstep(.22,.40,cut));
  o=mix(plate,PAPER,smoothstep(.46,.70,cut));id=.9;
 }else{
  bool gilt=(abs(mode-1.)<.3||abs(mode-13.)<.3)&&col.r-col.b>.13;
  float shadeSide=1.-smoothstep(.12,.40,ndl*sunValue+.16*max(0.,n.y)+(person?.10:0.));
  if(gilt){
   o=mix(OCHRE*1.05,OCHRE*vec3(.72,.55,.52),shadeSide);
   o=mix(o,vec3(1.,.93,.72),smoothstep(.80,.95,gloss)*(1.-shadeSide));
  }else{
   // Cloth keeps the owner's colour, pulled towards the nearest ink.
   vec3 hue=mix(base,col,.70);float v=dot(hue,vec3(.3,.58,.12));
   hue=mix(vec3(v),hue,1.28);hue=hue/(max(max(hue.r,hue.g),hue.b)+.25)*(.42+.95*sqrt(max(v,0.)));
   o=mix(hue*1.08+.03,hue*vec3(.58,.54,.70)+vec3(.02,.02,.05),shadeSide);
  }
  id=person?1.:.62;
  // Dark armour is printed as a mid blue-grey, or it closes up solid.
  if(person){float v=dot(o,vec3(.3,.58,.12));o=mix(o,o*.55+vec3(.255,.275,.345),1.-smoothstep(.10,.42,v));}
  float deep=person?.30*shadeSide*smoothstep(150.,260.,unitPixels):.32*shadeSide;
  line=cHatch(vec2(restPoint.x+restPoint.z*.7,restPoint.y),vec2(.5,.866),deep,person?5.:6.);
 }
 // Tinted by hand over card and plaster: the wash pools in the low tooth,
 // dries to a darker rim, and the high fibres stay bare.
 if(abs(mode-5.)>.3&&abs(mode-9.)>.3&&abs(mode-6.)>.3){
  vec3 at=person?restPoint*1.6:P;
  float tooth_=kHeight(at),pool=mFbm(P*2.1+5.),tide=abs(pool-.52);
  float strength=person?.55:1.;
  o*=mix(vec3(1.),vec3(.87,.80,.73),strength*smoothstep(.50,.28,tooth_));
  o*=mix(vec3(1.),vec3(.90,.83,.75),strength*(.8*smoothstep(.44,.66,pool)+.55*(1.-smoothstep(.0,.020,tide))));
  o+=strength*vec3(.17,.155,.125)*smoothstep(.60,.76,tooth_+.35*edge)*(.4+.6*sunlit)*.62;
  if((abs(mode-1.)<.3||abs(mode-13.)<.3)&&col.r-col.b>.13){
   float stroke=kStroke(P),rub=mNoise(P*7.+31.)*.55+mNoise(P*29.)*.45;
   o*=.76+.46*stroke;
   if(!person)o=mix(o,vec3(.47,.150,.085),.65*smoothstep(.63,.71,rub));
  }
 }
 c=mix(o,INK,clamp(line,0.,1.)*(person?.34:.50));
 if(!person){
  float far=smoothstep(7.5,13.,length(P.xz-vec2(.2,-.9)));
  c=mix(c,CLOTH*2.2,far*.30);
 }
 c+=energy*localLight(n,world,spell,vec3(1.),2.6)*.7;
 relief=id;
}
`;
const water=`
{
 float bed=stone+.030*(wash-.5)+.012*line;
 vec3 o=mix(VERDIGRIS*vec3(.86,.93,.97),VERDIGRIS*1.13,smoothstep(.35,.70,wash+.05*line));
 o=mix(o,vec3(.27,.46,.52),.62*smoothstep(.22,.75,bed));
 // Reflections become a darker block with a ragged edge.
 float seen=smoothstep(.42,.58,bounce.a+.35*chop);
 o=mix(o,mix(o*.70,bounce.rgb*vec3(.62,.80,.80),.36),seen*.62);
 o*=mix(.80,1.,lit);
 // Coast lines close beside the banks and open out into deep water.
 float steps=pow(max(bed,0.)/.052,.78)-.10*t;
 float coast=cCut(steps,.30*(1.-smoothstep(.10,.44,bed)));
 float swell=q.y+.075*sin(q.x*1.9+.31*t+4.*a.r)+.030*sin(q.x*5.3-.47*t);
 float broke=smoothstep(.44,.60,mNoise(vec3(q.x*1.05-.10*t,floor(swell*5.2)*3.7,2.)));
 float ripple=cCut(swell*5.2,.17*broke)*smoothstep(.12,.32,bed);
 float glints=cCut(swell*5.2+.42,.12*broke)*smoothstep(.2,.4,bed);
 o=mix(o,PAPER,.75*glints);
 o=mix(o,vec3(.13,.31,.36),.62*max(coast,ripple));
 // Gouache over card: brush streaks along the stream.
 float gouache=mNoise(vec3(q*vec2(3.,31.),5.))*.55+mNoise(vec3(q*vec2(9.,77.),2.))*.45;
 o*=.80+.40*gouache;
 float lip=foam*smoothstep(.36,.60,wash+.12*line)+froth+pressure*smoothstep(.3,.8,tumble+.4*wash)+wakeWave+birds+impact;
 o=mix(o,PAPER*1.03,smoothstep(.32,.52,lip));
 o+=vec3(.5,.42,.16)*chime+energy*.46*exp(-1.41*length(q-spell.xz));
 gl_FragColor=vec4(o,gl_FragColor.a);
}
`;
const willow=`
{
 float tone=.40*colour.r+.34*direct+.30*max(0.,light)+.12*(mNoise(world*3.)-.5);
 if(abs(kind-2.)<.1){
  c=mix(VERMILION*vec3(.62,.42,.70),VERMILION*vec3(.98,.95,.95),smoothstep(.10,.18,tone));
  c=mix(c,vec3(.92,.33,.16),smoothstep(.30,.38,tone));
  c=mix(c,mix(VERMILION,OCHRE,.85),smoothstep(.62,.70,tone));
 }else{
  c=mix(vec3(.27,.17,.20),vec3(.62,.44,.32),smoothstep(.22,.55,direct*.5+max(0.,light)*.6));
  c=mix(c,INK,.5*cHatch(vec2(stroke.y*1.4,stroke.x*.35),vec2(.96,.28),.30-.18*direct,6.));
 }
}
`;
const falls=`
{
 float cuts=cCut(path.x*9.+.35*sin(v*7.-time*1.4)+.4*a.r,.24);
 vec3 o=mix(VERDIGRIS*1.04,PAPER*1.02,smoothstep(.40,.55,lace+.2*brush));
 gl_FragColor=vec4(mix(o,vec3(.13,.31,.36),.45*cuts*(1.-.6*lace))+energy*.42*exp(-length(world-spell)*1.32),smoothstep(.12,.30,gl_FragColor.a)*.97);
}
`;
const develop=`
float cDepth(vec2 o){return textureLod(sceneDepth,clamp(tex+o*pixel,pixel,1.-pixel),0.).r;}
void main(){
 vec2 v=tex*2.-1.;
 vec2 sheet=gl_FragCoord.xy/max(ratio,1.);
 float grit=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec4 ink=texture2D(picture,tex);
 vec3 c=ink.rgb;
 float z=cDepth(vec2(0.)),nib=(.66+.50*mNoise(vec3(sheet*.035,3.)))*max(ratio,1.);
 float outline=0.,crease=0.,outer=0.;
 for(int i=0;i<4;i++){
  vec2 o=(i==0?vec2(1.,0.):i==1?vec2(0.,1.):i==2?vec2(.707,.707):vec2(-.707,.707))*nib;
  float bend=(2.*z-cDepth(o)-cDepth(-o))*depthRange;
  outer=max(outer,smoothstep(.75,1.30,bend));
  outline=max(outline,smoothstep(.10,.20,bend));
  crease=max(crease,smoothstep(.62,1.25,abs(bend)*max(unitPixels,60.)/nib));
 }
 // Leaves only take the outer contour. A line inside each would clog.
 float leafy=smoothstep(.22,.28,ink.a)*(1.-smoothstep(.36,.44,ink.a));
 float table=1.-smoothstep(.04,.14,ink.a);
 float dry=smoothstep(.22,.42,mNoise(vec3(sheet*.21,8.))+.25);
 outline=mix(outline,outer*.9,leafy);
 float cut=max(outline*(1.-table*.6),crease*.66*(1.-leafy)*(1.-table)*dry);
 c=mix(c,mix(INK,c*.42,.45),cut*.80);
 vec3 soft=developLens(c,ink.rgb);
 c=soft;
 // The press leaves less ink where the fibres sit low.
 float fibre=mNoise(vec3(sheet*vec2(.55,.09),1.))+.6*mNoise(vec3(sheet*vec2(.12,.62),5.));
 float light=dot(c,vec3(.27,.6,.13));
 c+=(1.-light)*vec3(.075,.070,.050)*smoothstep(.95,1.30,fibre)*(1.-.75*table)+(fibre-.8)*.012;
 c+=(grit-.5)*.020;
 c*=1.-.13*smoothstep(.45,1.75,dot(v,v))*vec3(.8,1.,1.35);
 c=mix(c,PAPER,hit*.35);
 gl_FragColor=vec4(c,1.);
}`;

export const chronicle=()=>({
 id:'chronicle',leaf:'(kind<2.1&&kind>1.9?.32:.5)',air:[.10,.11,.20],sun:[-.84,1,.43],library,paint,water,willow,falls,develop,
 drift:`gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.80,.205,.115),.7);gl_FragColor.a=step(.4,gl_FragColor.a);`,
 stand(art,shared){
  const group=new Group();art.hidden.add(group);
  // A board skirt, painted by hand and gilded, with the sea held inside it.
  const m=new Forge(),y=.150,brim=outline(.115,y),inner=outline(-.03,y),drop=outline(-.03,-.12);
  m.join(outline(.115,y-.05),brim,'d9a441',METAL);m.join(brim,inner,'d9a441',METAL);
  m.join(inner,drop,'5fa198',GLAZE);m.fan(drop,'3f7d78',GLAZE);
  m.bake(group,art.paint);finials(group,art.paint,'a52c1b',.150);
  const u={...art.u,...shared};
  const side=new Mesh(skirt([[.105,-.642,0],[.095,.110,0]]),new ShaderMaterial({uniforms:u,side:DoubleSide,vertexShader:skirtVertex,
   fragmentShader:`uniform vec3 eye,sun;uniform float unitPixels;varying vec3 world,norm;varying vec2 run;varying float up_;
   ${NOISE}${library}${ornament}
   void main(){
    vec3 n=normalize(norm);float h=(world.y+.642)/.752,aa=1.2/max(unitPixels,50.);
    float warm=.56+.50*max(0.,dot(n,normalize(vec3(sun.x,.0,sun.z))));
    float stroke=kStroke(world),tooth_=kHeight(world);
    float fit=max(1.,floor(run.y/.74+.5));
    vec2 orn=oArcade(vec2(run.x/run.y*fit,(h-.16)/.64),aa/.48);
    float band=step(.16,h)*step(h,.84),foot=1.-smoothstep(.10,.11,h);
    vec3 c=mix(vec3(.060,.210,.245),vec3(.640,.135,.080),orn.y*band)*(.74+.52*stroke);
    float gold=max(orn.x*band,foot);gold=max(gold,oLine(h-.145,.008,aa/.75));gold=max(gold,smoothstep(.87,.88,h));
    float rub=mNoise(world*7.+31.)*.55+mNoise(world*29.)*.45;
    c=mix(c,mix(OCHRE*1.05*(.72+.5*stroke),vec3(.47,.150,.085),.7*smoothstep(.62,.70,rub)),gold);
    c*=mix(vec3(.80,.72,.68),vec3(1.),smoothstep(.28,.50,tooth_));
    c+=vec3(.15,.13,.10)*smoothstep(.62,.78,tooth_);
    c=mix(c,INK,.42*cHatch(vec2(run.x,world.y),vec2(.0,1.),.34*(1.12-warm),6.));
    gl_FragColor=vec4(c*warm*(.55+.45*smoothstep(0.,.35,h)),.6);
   }`}));
  side.userData.stand=true;side.frustumCulled=false;side.name='Painted skirt';group.add(side);
  const page=new Mesh(new PlaneGeometry(110,110),new ShaderMaterial({uniforms:u,vertexShader:`
   varying vec3 world;
   void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
   fragmentShader:`uniform float unitPixels;varying vec3 world;
   ${NOISE}${library}${ornament}
   float octagon(vec2 p){vec2 e=abs(p)-vec2(${size[0].toFixed(3)},${size[1].toFixed(3)});return max(max(e.x,e.y),.7071*(e.x+e.y+${chamfer.toFixed(3)}));}
   void main(){
    vec2 p=world.xz-vec2(${centre.map(n=>n.toFixed(3)).join()});
    float d=octagon(p),shadow=octagon(p-vec2(.62,-.34));
    float laid=mFbm(vec3(p*.55,3.)),fine=mFbm(vec3(p*3.1,8.));
    // The closed diary: blue-green cloth over boards, rubbed at the edges.
    vec2 half_=vec2(10.6,9.5),mid=vec2(0.,.5),edge=abs(p-mid)-half_;
    float leaf=max(edge.x,edge.y);
    float weave=(mNoise(vec3(p*vec2(9.,46.),1.))+mNoise(vec3(p*vec2(46.,9.),4.)))*.5-.5;
    float key=smoothstep(15.,1.,length(p-vec2(-3.5,2.)));
    vec3 c=CLOTH*mix(.50,1.30,key)*(.90+.42*(laid-.5)+.40*weave*smoothstep(40.,110.,unitPixels));
    c=mix(c,vec3(.34,.24,.14),.52*smoothstep(-.42,.0,leaf+.7*(fine-.5)));
    // Years of handling: rubbed nap, a ring from a cup, scuffs to the board.
    float nap=mNoise(vec3(p*6.,8.))*.45+mNoise(vec3(p*27.,5.))*.55;
    c=mix(c,CLOTH*2.4*key,.34*smoothstep(.50,.72,nap)*smoothstep(.40,.64,laid));
    c=mix(c,vec3(.33,.255,.165)*key,.60*smoothstep(.70,.80,nap+.10*(laid-.5)));
    float cup=length(p-vec2(8.2,5.3));c*=1.-.30*exp(-pow((cup-.62)*22.,2.))*smoothstep(.3,.6,fine);
    // The hinge, pressed in beside the spine.
    float hinge=abs(p.x+9.35);
    c*=1.-.42*exp(-hinge*hinge*90.);c+=CLOTH*.6*exp(-pow(p.x+9.18,2.)*160.);
    // Tooled in gold leaf like a Gospel cover: a border of kokoshniki round
    // the board, a medallion at each corner.
    vec2 band=oRound(p,1.05,.86);float aa_=1.6/max(unitPixels,50.);
    vec2 orn=oArcade(vec2(band.x,(band.y-.66)/.76),aa_/.76);
    float print=orn.x;
    print=max(print,max(oLine(band.y-.55,.024,aa_),oLine(band.y-.45,.008,aa_)));
    print=max(print,oLine(band.y-1.55,.009,aa_));
    c=mix(c,vec3(.36,.062,.050)*mix(.55,1.15,key)*(.9+.3*(fine-.5)),orn.y*.88);
    print=max(print,step(leaf,0.)*max(oLine(leaf+.46,.030,aa_),oLine(leaf+.62,.009,aa_)));
    vec2 boss=abs(p-mid)-half_+1.55;
    float medal=length(boss)/1.05;
    c=mix(c,vec3(.36,.062,.050)*mix(.55,1.15,key),(1.-smoothstep(.76,.78,medal))*.88);
    print=max(print,oRosette(boss/1.05,aa_/1.05));
    print*=1.-.60*smoothstep(.56,.74,mNoise(vec3(p*8.,6.))*.5+mNoise(vec3(p*37.,2.))*.5);
    vec3 gold=vec3(.90,.62,.24)*mix(.42,1.12,key)*(.86+.5*(fine-.5));
    c=mix(c,gold,print*.92);
    float under=1.-smoothstep(.02,.42,shadow);
    c*=mix(vec3(1.),vec3(.40,.42,.50),under);
    c*=1.-.45*exp(-max(0.,d-.15)*6.);
    // Page edges and the desk under them.
    vec3 desk=mix(vec3(.070,.056,.066),vec3(.030,.028,.045),smoothstep(10.,22.,length(p)))*(.85+.4*mFbm(vec3(p*vec2(.35,3.2),2.)));
    desk*=mix(.35,1.,smoothstep(0.,.9,leaf));
    float aa=fwidth(leaf);
    c=mix(c,desk,smoothstep(0.,aa*1.5,leaf));
    gl_FragColor=vec4(c,0.);
   }`}));
  page.rotation.x=-Math.PI/2;page.position.y=-.644;page.userData.stand=true;page.name='The closed diary';group.add(page);
  return {group};
 }
});
