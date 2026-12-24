import{portraitFrames}from"./part-FPZDCSOY.js";import{GLAZE,METAL,PI,STONE,add,clamp,cos,mul,rng,sin}from"./part-NJEMUQSR.js";import{Bs,Da,Gi,Ms,Ol,Qr,Rt,Un,Yn,_i,_s,_t,ar,fc,gl,ih,jt,kc,kt,la,mn,p,pt,qt,ra,ua,wt,yt}from"./part-F33OJNUO.js";import{mobileDisplay,rasterSize,surfaceDetail}from"./part-5XZAPMF6.js";function carvingStrength({x,y,mode,detailed},coarse){if(!detailed||!(mode==="high"||mode==="auto"))return 0;if(coarse)return mode==="high"?.32:0;const minimum=mode==="high"?.37:0;return Math.max(minimum,Math.min(1,(x*y-192e4)/98e4))}var finishes=`
uniform float carving;
// Phone tiers stop at .57. The broad sheen below uses the original surface
// samples there. Sub-pixel thread, scale and folded steel need a dense panel.
float fineCloth(){return smoothstep(.58,1.,detailTier);}
// An almond leaf with a punched seed and a raised rim. The punch repeats
// in staggered rows, inside each plate's own unposed coordinate system.
// Leave the silhouette clean once the die is less than ten pixels across.
vec3 damascene(vec3 c,vec2 p,vec3 wire,float key,float strength){
 vec2 pitch=fwidth(p);
 float footprint=max(pitch.x,pitch.y);
 float weight=strength*(1.-smoothstep(.039,.096,footprint));
 if(weight<=0.)return c;
 vec2 q=p;
 q.x+=.5*mod(floor(p.y+.5),2.);
 vec2 a=fract(q+.5)-.5;
 float leaf=abs(a.x)+1.75*a.y*a.y-.252;
 float spine=abs(a.x)+max(.0,abs(a.y)-.156);
 float seed=length(a*vec2(1.,1.32))-.054;
 float aa=max(.007,.61*footprint);
 float channel=min(abs(leaf),min(spine,abs(seed)));
 float cut=1.-smoothstep(.007,.027+aa,channel);
 float lip=1.-smoothstep(.004,.018+aa,abs(leaf-.049));
 float bevel=clamp(.58+.96*a.y-.85*a.x,.12,1.);
 c=c*(1.-weight*.54*cut)+wire*weight*(.47+.61*key)*(.48*lip*bevel+.12*cut);
 // Hairline veins cut into the two sides of each leaf, and a raised
 // dot of wire between leaves. Their cadence is fixed to the die.
 float chasing=weight*max(0.,detailTier-1.)*(1.-smoothstep(.025,.048,footprint));
 if(chasing>0.){
  float vein=abs(fract(6.*a.y-3.8*abs(a.x)+.5)-.5);
  float recess=(1.-smoothstep(.037,.22,vein))*(1.-smoothstep(-.055,-.03,leaf));
  float bead=length(vec2(abs(a.x)-.413,a.y));
  float pin=1.-smoothstep(.024,.046+aa,bead);
  c*=1.-chasing*(.247*recess+.31*(1.-smoothstep(.052,.074+aa,bead)));
  c+=wire*chasing*pin*(.28+.44*key);
 }
 return c;
}
float fibre(float phase){
 float f=fwidth(phase);
 return sin(phase)*(1.-smoothstep(1.09,3.04,f));
}
float loom(vec2 p){
 // Paired warp and weft, crossed in a fine twill.
 vec2 q=vec2(p.x*.936+p.y*.352,p.y*.936-p.x*.352);
 float warp=fibre(q.x*883.);
 float weft=fibre(q.y*708.);
 float nap=fibre(380.*q.x-328.*q.y);
 float weave=(.046+.016*weft)*warp-.032*weft+.024*nap;
 if(detailTier>.58){
  // A broken herringbone through the coarser twill. Attenuate on the
  // continuous coordinates, before folding them over the seam.
  vec2 cloth=q*vec2(23.,34.);
  vec2 width=fwidth(cloth);
  float coverage=1.-smoothstep(.22,.48,width.y+1.34*width.x);
  float line=cloth.y+abs(fract(cloth.x)-.5)*1.34;
  weave+=fineCloth()*coverage*(.046*sin(6.283185*line)+.021*nap);
  weave+=max(0.,detailTier-1.)*coverage*.047*warp*weft;
 }
 return weave;
}
vec3 silk(vec3 dye,vec3 lighting,vec2 p,vec4 wash,float rim,float bright){
 vec3 c=dye*lighting*(.985+loom(p)+.31*wash.y+.186*wash.z+.26*wash.x);
 // A staggered row of small eight-point rosettes between doubled bands.
 vec2 weave=p*vec2(12.,10.);
 vec2 pitch=fwidth(weave);
 float zoom=1.-smoothstep(.049,.135,max(pitch.x,pitch.y));
 vec2 a=abs(fract(weave+.5)-.5);
 vec2 b=.5-a;
 float border=min(a.x+a.y,b.x+b.y);
 float cross1=abs(a.x+a.y-.5);
 float cross2=abs(cross1-.074);
 float aa=max(.008,.53*length(pitch));
 float cord=1.-smoothstep(.004,.012+aa,cross1);
 float stitch=1.-smoothstep(.002,.006+aa,cross2);
 vec2 seed=border<.37?(a.x+a.y<.5?a:b):vec2(.5);
 float radial=min(max(seed.x,seed.y),.70*(seed.x+seed.y));
 float petal=1.-smoothstep(.004,.012+aa,abs(radial-.138));
 float heart=1.-smoothstep(.031,.057+aa,radial);
 float bud=petal+heart;
 float thread=clamp(.24*cord+.11*stitch+.29*bud,0.,.39);
 vec3 accent=vec3(.976,.722,.324);
 // Pale garments retain a darker honey-coloured stitch in direct sun.
 accent=mix(accent,vec3(.63,.327,.088),smoothstep(.48,.84,dye.g)*.93);
 c=mix(c,accent*(lighting*.72+.25),zoom*thread*(.88+.20*wash.z));
 return c+vec3(.86,.61,.296)*(.11*rim*rim+.09*bright*thread*zoom);
}
vec3 hideFinish(vec3 dye,vec3 lighting,vec2 p,vec4 grainMark,float rim,float bright){
 // Short, broken creases interrupted by the grain of stretched leather.
 float raw=fibre(p.y*472.+p.x*91.+grainMark.y*4.);
 float marks=smoothstep(.103,.302,-grainMark.w-grainMark.y*.4);
 float edge=rim*rim;
 vec3 rubbed=mix(dye,vec3(.73,.377,.176),.144*edge+.086*marks);
 float weight=1.+.23*grainMark.x+.49*grainMark.y+.235*grainMark.z+.26*grainMark.w+.026*raw;
 if(detailTier>.58){
  // Creased hide with a warm, polished side to the grain. Coarser
  // fibres remain visible for longer than the tiny dimples between.
  float crease=fibre(193.*p.y-61.*p.x+3.2*grainMark.x+1.31*grainMark.z);
  weight+=fineCloth()*.063*crease*(.73+.56*marks);
  if(detailTier>1.){
   vec2 q=p*vec2(76.,104.)+grainMark.xz*.23;
   float scale=1.-smoothstep(.079,.229,length(fwidth(q)));
   q.x+=.5*mod(floor(q.y),2.);
   vec2 pit=fract(q)-.5;
   float d=dot(pit,pit);
   weight+=(detailTier-1.)*scale*(.071*(1.-smoothstep(.028,.16,d))-.293*(1.-smoothstep(.004,.053,d)));
  }
 }
 return rubbed*lighting*weight+vec3(.71,.389,.166)*(.109*edge+.069*bright);
}
vec3 enamelFinish(vec3 pigment,vec3 lighting,vec4 grainMark,float rim,float gleam,float keyLight){
 // Clear glaze catches a cool narrow highlight above the underpainting.
 float edge=rim*rim;
 float pool=smoothstep(-.17,.23,grainMark.x+.54*grainMark.y);
 vec3 c=pigment*lighting*(.76+.32*pool+.16*grainMark.y+.17*grainMark.w);
 c+=vec3(.32,.68,.67)*(.21*edge+.043*pool);
 c+=vec3(.94,.948,.806)*(.50*smoothstep(.94,.999,gleam+.045*grainMark.y)*keyLight+.16*edge*edge);
 return c;
}
vec3 steelFinish(vec3 pigment,vec3 lighting,vec2 p,vec4 grainMark,vec3 normal,float rim,float gleam,float keyLight){
 // Ground steel reflects the cool sky on one side and the furnace on the other.
 float fine=fibre(1280.*p.x+85.*p.y+grainMark.y*1.35);
 float longMark=fibre(526.*p.x+17.*p.y+grainMark.x*1.65);
 float bevel=sin(dot(normal,vec3(3.83,6.45,3.14))+grainMark.y*.71);
 float blue=smoothstep(-.48,.61,bevel);
 vec3 c=pigment*lighting*(.81+.195*blue+.17*grainMark.x+.38*grainMark.y+.24*grainMark.z+.334*grainMark.w+.033*fine+.029*longMark);
 vec3 sky=mix(vec3(.86,.517,.258),vec3(.466,.741,.94),blue);
 c+=sky*(.137*blue+.175*rim*rim);
 if(detailTier>.58){
  // Swept, layered steel runs the length of the edge. A second fine
  // pass picks out the lips of individual folds in close portraits.
  float strata=236.*p.x+33.*p.y+1.82*sin(42.*p.y+16.*p.x)+.87*grainMark.y;
  float fold=fibre(strata);
  float lip=fibre(2.*strata+.86);
  c*=1.+fineCloth()*(.069*fold+.031*lip);
  if(detailTier>1.){
   float grind=fibre(1013.*p.x+426.*p.y+2.6*grainMark.z);
   c+=sky*(detailTier-1.)*(.069*grind+.046*lip)*(.42+.58*keyLight);
  }
 }
 float glint=smoothstep(.868,.998,gleam+.096*grainMark.y+.014*longMark);
 return c+vec3(1.,.945,.799)*(.38*glint+.113*max(bevel,0.))*(.36+.64*keyLight);
}
vec3 furFinish(vec3 dye,vec3 lighting,vec2 p,vec4 brushMark,float rim,float bright){
 // Soft, irregular tufts at the roots. The blue channel supplies individual
 // barbs. All three settle back into a broad wash at tactical distance.
 float barb=brushMark.z;
 float breaks=smoothstep(-.19,.24,brushMark.y+.38*barb);
 vec3 under=dye*lighting*(.98+.43*brushMark.x+.77*brushMark.y+.41*barb+.16*brushMark.w);
 vec3 tips=mix(dye,vec3(.923,.759,.518),.33);
 if(detailTier>.58){
  // Glints taper at the ends of the longer guard hairs.
  float curl=p.x+.14*p.y+.018*brushMark.x;
  float hairs=fibre(curl*1097.+brushMark.y*3.);
  float shine=smoothstep(.07,.38,barb+.078*hairs);
  under+=tips*(.08+.06*fineCloth())*shine*breaks*(.46+.54*bright);
 }
 return under+tips*rim*rim*(.17+.28*bright)*(.58+.61*breaks+.54*barb);
}
vec3 hornFinish(vec3 dye,vec3 lighting,vec2 p,vec4 mark,float rim,float bright){
 // Tapered bands of old and new growth in horn, antlers and pale teeth.
 float band=fibre(p.y*298.+11.8*p.x+mark.x*.96);
 float split=fibre(p.x*740.-58.*p.y+mark.y);
 float stain=smoothstep(.03,.24,-mark.x+.42*mark.w);
 vec3 bone=mix(dye,vec3(.491,.237,.07),.19*stain);
 vec3 core=bone*lighting*(.982+.052*band+.035*split+.36*mark.y+.21*mark.w);
 if(detailTier>.58){
  float ring=127.*p.y+9.*p.x+mark.z*1.2;
  core*=1.+fineCloth()*.069*fibre(ring);
  if(detailTier>1.)core+=bone*(detailTier-1.)*.058*fibre(4.*ring+.65);
 }
 return core+vec3(.951,.65,.327)*(.126*rim*rim+.072*bright);
}
vec3 scaleFinish(vec3 dye,vec3 lighting,vec2 p,vec4 mark,float rim,float gleam,float keyLight){
 // Overlapping arcs of polished keratin. The exposed lip picks up blue
 // skylight and a thin amber edge as the animal turns.
 vec2 q=p*vec2(12.,17.);
 vec2 spread=fwidth(q);
 float zoom=1.-smoothstep(.068,.23,max(spread.x,spread.y));
 float dx=fract(q.x+.5*mod(floor(q.y),2.))-.5;
 float v=fract(q.y)-.83+1.55*dx*dx;
 float line=exp(-106.*v*v)*zoom;
 float bead=exp(-290.*(v+.063)*(v+.063))*zoom;
 vec3 c=dye*lighting*(.951+.42*mark.x+.22*mark.y+.177*mark.w-.32*line);
 if(detailTier>.58){
  // Short radial grooves stop at the lacquered edge of each scale.
  float fade=1.-smoothstep(.024,.07,spread.x+spread.y);
  float ray=cos(dx*(32.+14.*v))*sin(3.141593*fract(q.y));
  c*=1.+fineCloth()*.093*fade*ray*(1.-line);
  if(detailTier>1.)c+=vec3(.23,.56,.72)*(detailTier-1.)*.13*fade*ray*bead;
 }
 c+=vec3(.21,.57,.621)*(.079+.27*rim*rim+.102*bead)*(.6+.4*keyLight);
 c+=vec3(.95,.777,.418)*(.10*bead+.29*smoothstep(.88,.994,gleam+mark.y*.069))*keyLight;
 return c;
}
// A narrow warm terminator on skin and a cool sky edge on plate. Use the
// existing pigment wash, surface normals and active spell light. No extra
// texture reads, render passes or light lists, including on touch screens.
#define PORTRAIT_GLAZE
vec3 portraitGlaze(vec3 c,float surface,vec3 dye,vec2 p,vec4 wash,vec3 N,
 float rim,float key,float gloss,float lit,vec3 pos,vec3 viewRay){
 bool face=abs(surface-5.)<.25||abs(surface-9.)<.25||abs(surface-10.)<.25;
 bool plate=abs(surface-13.)<.25||abs(surface-15.)<.25;
 bool cloth=abs(surface-4.)<.25||abs(surface-14.)<.25;
 // Brown curls and the warm black glaze used on hair. Leave blue water
 // pottery, mirrors, timber, ice, masonry and gold-ground icons alone.
 bool hair=abs(surface-8.)<.25&&dye.r<.61&&dye.r>dye.g*1.2&&dye.b<.28;
 if(!face&&!plate&&!cloth&&!hair)return c;
 float grade=min(1.,detailTier);
 float tooth=wash.y-.5;
 float edge=rim*rim;
 if(detailTier>.58&&(plate||cloth)){
  // Read the nap and the basin of the glaze at the scale between the
  // silhouette and the tiny punched motifs. Both are tied to the same
  // piece of the unposed costume as the thread and polished ridges.
  vec2 pitch=fwidth(p);
  float study=smoothstep(.58,.94,detailTier)*(1.-smoothstep(.017,.059,max(pitch.x,pitch.y)));
  float bed=.67*(wash.r-.5)+.22*tooth+.083*(wash.w-.5);
  float transition=smoothstep(-.137,.083,bed);
  float crest=4.*transition*(1.-transition);
  if(plate){
   // A deep enamel glaze gathers in the hollow. The much shallower
   // grind of a steel plate holds a broader reflection of the sky.
   bool enamel=surface<14.;
   float hollow=(1.-transition)*study*(enamel?.144:.096);
   c*=1.-hollow*(.84-.47*key);
   vec3 returnLight=enamel?mix(dye,vec3(.759,.934,.966),.55):vec3(.62,.809,.972);
   float sheen=(.018+.081*gloss*gloss+.051*edge)*(.58+.42*key);
   c+=returnLight*crest*study*sheen*(1.-.63*sat(c.g));
  }else{
   // Only raised folds take the light. Let the shadows between folds
   // retain the garment dye under both the town and the battle lights.
   float litThread=study*crest*(.38+.62*key)*(1.-.58*sat(c.r));
   c*=1.-.094*study*(1.-transition)*(1.-.41*key);
   c+=mix(dye,vec3(.89,.717,.417),.35)*litThread*(.023+.041*edge);
  }
 }
 if(face){
  float warmth=smoothstep(.01,.25,dye.r-dye.g);
  float shade=smoothstep(-.55,.29,lit);
  float plane=(key-.32)*.133+(N.y-.07)*.074;
  // Retain the painted value of a dark lash and the cool iris beneath it.
  c*=1.+(.54+.46*warmth)*plane-.086*edge;
  c+=vec3(.069,.021,.007)*warmth*(1.-shade)*(.38+rim);
  c+=vec3(.043,.03,.02)*smoothstep(.865,.995,gloss)*warmth;
  if(detailTier>.65){
   // Pigment drag across the lit cheek. Suppress all ridges below the
   // resolvable scale so neither the lashes nor the silhouette shimmer.
   float drag=fibre(313.*p.x+209.*p.y+2.1*tooth);
   float amount=smoothstep(.65,1.5,detailTier)*warmth;
   c*=1.+amount*(.048*tooth+.010*drag);
  }
 }else if(hair){
  // Light follows a bent tress, with a wider chestnut reflection under
  // the bright strand. Filtering is in the original rig's coordinates.
  float sweep=1.-smoothstep(.09,.47,abs(N.y-.19+.16*tooth));
  float lock=0.;
  if(detailTier>.65){
   float section=p.x-.14*p.y+.006*tooth;
   float bend=section+.0036*sin(52.*p.y+tooth);
   lock=fibre(415.*bend)+.47*fibre(843.*bend+.71);
   c*=1.+.077*lock*smoothstep(.65,1.42,detailTier);
  }
  c+=vec3(.169,.092,.056)*sweep*(.16+.69*key+.235*edge)*(.67+.18*lock);
 }else if(plate){
  float roll=smoothstep(.24,.79,N.y+.12*tooth);
  c+=vec3(.077,.116,.146)*roll*(.36+.64*edge);
  c+=vec3(.082,.052,.029)*smoothstep(.886,.995,gloss)*(.46+key);
 }else{
  // Velvet edge on the folds and a cool, shaded underside.
  float fibreLight=edge*(.43+.57*max(.0,N.y));
  c+=mix(dye,vec3(.863,.736,.552),.46)*fibreLight*(.104+.062*grade);
  c*=1.-.071*max(.0,-N.y);
 }
 // The brightest specular stroke moves with the actual orb or blade.
 // The softer diffuse spill remains in the shared scene lighting.
 if(dot(energy,energy)>.005){
  vec3 ray=spell-pos;
  float d=dot(ray,ray);
  if(d<6.25){
   vec3 L=ray*inversesqrt(.0001+d);
   float back=sat(dot(N,L));
   float gain=(1.-.16*d)/(.83+1.24*d);
   if(plate){
    vec3 h=viewRay+L;
    float spec=sat(dot(N,h)*inversesqrt(.001+dot(h,h)));
    float peak=smoothstep(.868,.997,spec+.018*tooth);
    c+=energy*gain*back*(.34*peak+.12*edge);
   }else{
    float scatter=face?.062:hair?.124:.088;
    c+=energy*gain*scatter*(.17+.83*back)*(.29+edge);
   }
  }
 }
 return c;
}
`;var engravingSize=1024;var compactSize=256;var mobileSize=512;var largeSize=2048;function engravingPlate({x,y,px,mode,detailed},coarse,limit,detail){if(!detailed||detail<=0||mode==="low"||mode==="balanced")return 0;if(coarse){if(mode==="auto"&&(detail<.285||px<1.49))return 0;return mode==="high"&&limit>=mobileSize?mobileSize:compactSize}if(limit>=largeSize&&x*y>=28e5)return largeSize;return limit>=engravingSize?engravingSize:limit>=mobileSize?mobileSize:compactSize}function engrave(n=engravingSize){if(![compactSize,mobileSize,engravingSize,largeSize].includes(n))throw new RangeError("Unknown engraving size");const scale=n/engravingSize;const mask=n-1,plate=new Uint8ClampedArray(n*n*4).fill(128),r=rng(619270);const put=(x,y,ch,amount)=>{plate[((y&mask)*n+(x&mask)<<2)+ch]+=amount};function gouge(ch,x,y,direction,len,size,ink,bend){len*=scale;bend*=scale;const dx=cos(direction),dy=sin(direction);const w=Math.ceil(size*1.6);for(let i=0;i<len;i++){const t=i/len,sway=4*bend*t*(1-t);const px=x+dx*i-dy*sway,py=y+dy*i+dx*sway;const gain=Math.min(1,7*t,4*(1-t))*ink;for(let j=-w;j<=w;j++){const value=gain*(Math.max(0,1-Math.abs(j/size-.91))*.79-Math.max(0,1-Math.abs(j/size+.25)));if(!value)continue;const u=px-dy*j,v=py+dx*j;const a=Math.floor(u),b=Math.floor(v),s=u-a,h=v-b;put(a,b,ch,value*(1-s)*(1-h));put(a+1,b,ch,value*s*(1-h));put(a,b+1,ch,value*(1-s)*h);put(a+1,b+1,ch,value*s*h)}}}for(let i=0;i<510*scale;i++){const ch=i<270*scale?0:3,angle=ch?r(-.93,-.22):r(-.45,.21);const x=r(0,n),y=r(0,n),pitch=r(3.9,7.9),count=r(2,9);for(let j=0;j<count;j++){const step=j*pitch;gouge(ch,x-step*sin(angle)+r(-3,4),y+step*cos(angle)+r(-1,1),angle+r(-.052,.052),ch?r(5,26):r(8,47),r(.94,2.65),r(28,97),r(-1,1))}}for(let i=0;i<42*scale;i++){let x=r(0,n),y=r(0,n),a=r(-.83,.54);const count=r(3,16);for(let j=0;j<count;j++){const len=r(7,35),strength=r(.41,1)*Math.min(1,(count-j)*.29);a+=r(-.57,.57);gouge(1,x,y,a,len+3,r(1.45,3.85),strength*159,r(-1.5,1.6));if(r()<.46)gouge(1,x,y,a+r.pick([-1,1])*r(.43,1.6),r(7,29),1.37,strength*92,1.6);x+=cos(a)*len*scale;y+=sin(a)*len*scale}}for(let i=0;i<342*scale;i++){const x=r(0,n),y=r(0,n),angle=PI*.5+r(-.041,.041),bend=r(-2.8,2.8);for(let j=0;j<7;j++)gouge(2,x+j*3.8,y+r(-41,57),angle,r(9,111),r(.75,1.76),r(18,93),bend)}for(let i=0;i<89*scale;i++){const ch=r.pick([0,3,0,2]),x=r(0,n),y=r(0,n);const a=ch===2?PI*.5+r(-.025,.025):ch===3?r(-.84,-.38):r(-.47,.16);const len=r(43,129),width=r(1.86,4.1),ink=r(22,54);gouge(ch,x,y,a,len,width,ink,r(-1.18,2.08));gouge(ch,x+.28*len*scale*cos(a)-5*sin(a),y+.28*len*scale*sin(a)+5*cos(a),a+.041,len*.63,width*.55,ink*.79,-.71)}if(n===largeSize)for(let i=0;i<2900;i++){const x=r(0,n),y=r(0,n),type=r.pick([0,1,2,3]);const theta=type===2?PI*.5+r(-.021,.021):r(-.72,.197);const count=r(2,6),pitch=r(2.3,4.8);for(let j=0;j<count;j++){const s=j*pitch,a=x-s*sin(theta),b=y+s*cos(theta);gouge(type,a+r(-4,4),b,theta,r(1.8,7),r(.7,1.32),r(26,86),r(-.4,.4))}}return new Uint8Array(plate.buffer)}var edgeLight=`
uniform bool resolveCorners;
vec3 stepLight(vec3 pigment,float contrast){
 if(!resolveCorners||contrast<=.046)return pigment;
 // At the viewport rim clamping would turn a straight hatch into a corner.
 if(any(lessThan(min(tex,1.-tex),pixel)))return pigment;
 vec2 x=vec2(pixel.x,0.),y=vec2(0.,pixel.y);
 vec3 a=textureLod(picture,tex-x,0.).rgb;
 vec3 b=textureLod(picture,tex+x,0.).rgb;
 vec3 c=textureLod(picture,tex-y,0.).rgb;
 vec3 d=textureLod(picture,tex+y,0.).rgb;
 const vec3 tone=vec3(.27,.59,.14);
 vec2 slope=abs(vec2(dot(b-a,tone),dot(d-c,tone)));
 float minor=min(slope.x,slope.y);
 float major=max(slope.x,slope.y);
 vec3 across=a+b-2.*pigment,along=c+d-2.*pigment;
 // At a corner both axes bend toward the same side of the edge. The
 // second difference rejects a continuous ramp and adjacent gold wires.
 float bend=dot(across,tone)*dot(along,tone);
 float coverage=smoothstep(.006,.032,bend)*smoothstep(.065,.16,minor);
 coverage*=smoothstep(.21,.85,minor/max(.001,major))*smoothstep(.046,.11,contrast);
 return pigment+.091*coverage*(across+along);
}
`;var strokes;var coatSize=512;function coatPlate(){if(strokes)return strokes;const n=coatSize,wrap=n-1,ink=new Float32Array(n*n),random=rng(731509);function stroke(x,y,length,lean,bend,width,value){for(let j=0;j<length;j++){const t=(j+.5)/length,k=4*t*(1-t);const cx=x+t*lean+k*bend;const w=.43+k*width*(1.34-t);const row=(y+j&wrap)*n;const a=value*k/(w<1?1.26:1);for(let i=Math.ceil(cx-w);i<=cx+w;i++){const d=(i-cx)/w;ink[row+(i&wrap)]+=a*(1-d*d)}}}for(let i=0;i<1050;i++){const x=random()*n,y=Math.floor(random()*n);const length=Math.floor(random(23,66));const lean=length*random(-.23,.23),bend=random(-3.9,3.9);stroke(x,y,length,lean,bend,random(3.2,6.6),-27);stroke(x+3.1,y,length,lean-.76,bend,1.56,35);for(let h=0;h<5;h++){const shift=random(-4,4);stroke(x+shift,y+Math.floor(random(-5,5)),length*random(.68,1.1),lean-.74*shift,bend+random(-1,1),random(.37,1),random(-67,82))}}let mean=0;for(let i=0;i<ink.length;i++)mean+=ink[i];mean/=ink.length;strokes=new Uint8Array(ink.length);for(let i=0;i<ink.length;i++)strokes[i]=clamp(Math.round(128+ink[i]-mean),0,255);return strokes}var coatShader=`
uniform sampler2D coatPlate;
uniform bool coatEnabled;
vec3 combCoat(vec3 c,vec3 dye,vec3 p,float key,float rim){
 vec3 dx=dFdx(p),dy=dFdy(p);
 float footprint=max(length(dx),length(dy));
 float amount=1.-smoothstep(.0024,.0084,footprint);
 vec3 area=abs(cross(dx,dy));
 vec3 weights=area/max(max(area.x,area.y),max(area.z,1.e-10));
 weights=smoothstep(vec3(.23),vec3(1.),weights);
 weights/=max(dot(weights,vec3(1.)),.0001);
 float cheek=p.y-.39*p.z;
 float lengthwise=p.z+.39*p.y;
 vec2 flank=vec2(cheek+.012*sin(25.*lengthwise),lengthwise);
 vec2 top=vec2(p.x*(1.+.11*sin(16.*lengthwise)),p.z+.05*p.y);
 vec2 front=vec2(p.x*(1.+.12*sin(14.*p.y)),p.y-.071*p.z);
 vec2 a=flank*vec2(1.81,1.34);
 vec2 b=top*vec2(1.89,1.38),f=front*vec2(1.89,1.38);
 vec2 ax=dFdx(a),ay=dFdy(a),bx=dFdx(b),by=dFdy(b),fx=dFdx(f),fy=dFdy(f);
 if(amount<=0.)return c;
 float hair=0.;
 if(weights.x>0.)hair+=weights.x*(textureGrad(coatPlate,a,ax,ay).r-128./255.);
 if(weights.y>0.)hair+=weights.y*(textureGrad(coatPlate,b,bx,by).r-128./255.);
 if(weights.z>0.)hair+=weights.z*(textureGrad(coatPlate,f,fx,fy).r-128./255.);
 vec3 gold=mix(dye,vec3(.99,.78,.49),.22);
 return c*(1.+amount*.92*hair)+gold*amount*(.10+.23*key+.12*rim)*max(0.,hair);
}
`;var stonework=`
uniform float engraving;
uniform sampler2D cuts;
// On a curved piece the three smooth normals can each choose a different
// pair of coordinates. Interpolating those pairs then stretches a tiny
// patch of hair across a whole sheet of grain. Derivatives of the original
// positions give one plane per facet even on a bent or nonuniformly scaled
// rig. Keep a small tie band for mitred corners at exactly 45 degrees.
vec3 facetBrush(vec3 p){
 vec3 area=abs(cross(dFdx(p),dFdy(p)));
 float major=.993*max(area.x,max(area.y,area.z));
 vec2 face=area.y>=major?p.xz:area.z>=major?p.xy:p.zy;
 return vec3(face,p.y*475.+p.x*36.);
}
float incised(float phase,float radius){
 float w=max(.00001,fwidth(phase));
 return (1.-smoothstep(max(.0,radius-.46*w),radius+.58*w,abs(fract(phase+.5)-.5)))*
         (1.-smoothstep(.26,.65,w));
}
// Lift the ridges in the actual painted grain. Reconstruct the slope in
// world space so the lit edge stays on the sunward side during an orbit.
// This reuses the filtered atlas colour, without a second height map.
float rakeLight(vec3 position,vec3 sun,float height){
 vec3 dx=dFdx(position),dy=dFdy(position);
 vec3 normal=cross(dx,dy);
 vec3 uphill=dFdx(height)*cross(dy,normal)+dFdy(height)*cross(normal,dx);
 return clamp(-dot(uphill,sun)/max(1.e-14,dot(normal,normal)),-1.,1.);
}
// The northern road has a dressed face, a worn margin, and a deeper
// fracture under the skim of snow. The edge follows the stone, the
// drift crosses neighbouring stones. Work in pigment, before lighting.
float terrace(inout vec3 base,vec2 local,vec3 p,vec4 wash,float body,vec3 sun,bool fine){
 vec2 q=abs(local);
 float lip=max(max(q.x,q.y),q.x+q.y-.43);
 float width=max(fwidth(p.x),fwidth(p.z));
 float focus=1.-smoothstep(.025,.075,width);
 float cold=climate==6.?1.:climate==9.?.72:climate==15.?.53:climate==12.?.32:0.;
 // The first pass only uses the pigment and paper already on the stone.
 // Broad directional strokes remain visible on the compact phone pass.
 vec4 grainy=wash-.5;
 float worn=grainy.r*.68+grainy.g*.31+body*.85;
 float shoulder=smoothstep(.315,.493,lip+worn*.18);
 float drift=worn+.106*shoulder+.064*local.x;
 float fracture=0.,quartz=0.,dust=0.,rake=0.;
 float hd=min(1.,detailTier)*focus;
 if(fine&&hd>0.){
  // A long dry brush dragged across the bedding. Sample gradients before
  // warping the contour, or the ridges bleed into one another at a tilt.
  vec2 bed=mat2(.906,.423,-.423,.906)*p.xz;
  vec2 uv=bed*vec2(.487,1.836)+vec2(.143,.76);
  vec4 stroke=textureGrad(grain,uv,dFdx(uv),dFdy(uv))-.5;
  drift+=hd*(.235*stroke.r+.087*stroke.g+.024*stroke.b);
  // A fault turns at a hard angle, with a thinner spur beside it.
  float seam=bed.y*1.183+.241*abs(fract(bed.x*1.417)-.5)+.081*grainy.r+
             .041*stroke.r+.401*base.b;
  float cut=incised(seam,.009)+.76*incised(seam+.127*abs(fract(bed.x*.87)-.5),.004);
  float chalk=incised(seam-.014,.007);
  float trace=hd*smoothstep(.352,.574,wash.r+.254*stroke.r+.091*grainy.g);
  fracture=cut*trace;
  quartz=chalk*trace;
  dust=hd*(.22*stroke.r+.15*stroke.g+.082*stroke.b);
  // The same contour supplies both the snow line and its fine cast edge.
  rake=hd*rakeLight(p,sun,.007*smoothstep(-.084,.011,drift)+.012*stroke.r);
 }
 float cap=cold*smoothstep(-.109,.048,drift);
 float ice=cold*smoothstep(-.088,-.018,drift)*(1.-smoothstep(-.017,.047,drift));
 vec3 exposed=base*mix(vec3(1.),vec3(.527,.644,.774),cold);
 // Scuffed slate, terracotta or jade, according to the court palette.
 base=mix(exposed,base*vec3(1.061,1.052,1.044),cap);
 base*=1.+clamp(.44*worn+dust+.153*rake,-.255,.221)-.24*shoulder*(1.-.53*cap);
 base*=1.-.419*fracture*(1.-.47*cap);
 base+=mix(vec3(.393,.286,.126),vec3(.274,.384,.407),cold)*quartz;
 base+=vec3(.044,.092,.112)*ice;
 // Dark arris paired with the return of light on its inward edge.
 float rim=lip-.457+.056*worn+.008*grainy.g;
 float wear=focus*smoothstep(.19,.58,wash.r-.22*grainy.g);
 base*=1.-.262*wear*incised(rim,.009);
 base+=vec3(.154,.137,.119)*wear*incised(rim+.016,.006);
 // Varda uses small chips of brass in the mortar. The points catch
 // the light near the court borders and dissolve at a distance.
 if(climate==17.){
  float goldDust=smoothstep(.71,.943,wash.b+.34*grainy.a);
  float flake=goldDust*shoulder*focus*(.19+.81*hd);
  base=mix(base,vec3(.96,.537,.115),.66*flake);
 }
 return cap*.68;
}
// Raking sunlight for a face of chiseled stone or a worn plank. Reuse the
// atlas wash at its existing mip. The shadow and the warm lip separate in
// opposite directions when the light moves across the grain. The shorter
// phone pass uses this even when the fine engraving plate is switched off.
vec3 surfaceLight(vec3 c,vec3 position,vec3 n,vec3 sun,float key,vec4 wash,float body,
                  float wet,float snow,bool wood,bool top){
 vec3 pixel=fwidth(position);
 float crisp=1.-smoothstep(.023,.077,max(pixel.x,max(pixel.y,pixel.z)));
 float exposure=min(detailTier,1.)*(.39+.61*crisp);
 float cut=rakeLight(position,sun,body*(wood?.022:.029)+.008*wash.r+.003*wash.a);
 // Wide, low-frequency boundaries between planes. Let the high pass add
 // the smaller cuts, without outlining stones across projected silhouettes.
 float lift=exposure*cut*(1.-.73*snow)*(.22+.54*key);
 c*=1.+.43*min(0.,lift);
 vec3 glint=wood?vec3(.36,.201,.089):mix(vec3(.297,.237,.168),vec3(.116,.217,.215),wet);
 c+=glint*max(0.,lift)*(1.-.42*sat(c.g));
 if(detailTier>.58){
  // A worn plank has a narrow burnished side. Dressed stone carries a
  // less regular, wider band. Reuse the filtered atlas wash and the
  // existing light slope so this remains quiet in the tactical view.
  float planeTone=smoothstep(-.118,.113,body*.71+.29*(wash.x-.5)+.119*(wash.y-.5));
  float strength=smoothstep(.58,.964,detailTier)*(.23+.77*crisp)*(1.-.84*snow);
  float flank=4.*planeTone*(1.-planeTone);
  float ridge=flank*strength*(.35+.65*key)*(.198+.802*max(cut,0.));
  c*=1.-(wood?.092:.068)*strength*(1.-planeTone)*(.54+.46*(1.-key));
  c+=glint*ridge*(wood?.267:.204)*(1.-.67*sat(c.g));
 }
 if(!top){
  float h=position.y-sea;
  float zone=(1.-smoothstep(.04,.98,h))*smoothstep(-.08,.09,h);
  float pulse=.5+.5*sin(14.1*h+2.84*wash.r+.89*clockTime+1.76*dot(position.xz,n.zx));
  float bounce=(.25+.75*pulse)*zone*exposure*(.94-.55*key);
  vec3 reflected=climate>3.5&&climate<4.5?vec3(.162,.048,.011):vec3(.026,.097,.107);
  c+=reflected*bounce*(wood?.68:1.);
 }
 return c;
}
vec3 tablet(vec3 c,vec2 p,vec2 cell,vec3 col,vec4 wash,float key,float wet,float snow,bool top,bool wood,bool lime,vec3 position,vec3 sun,float body){
 vec2 pixel=fwidth(p);
 float focus=1.-smoothstep(.012,.036,max(pixel.x,pixel.y));
 // A long shallow edge may still span many pixels in one direction.
 // Suppress grit as the other axis narrows, while retaining the broad wash.
 float narrow=min(pixel.x,pixel.y);
 float close=1.-smoothstep(.004,.016,mix(narrow,max(pixel.x,pixel.y),.46));
 if(focus<=0.&&close<=0.)return c;
 vec2 salt=col.rg*vec2(4.172,6.639);
 vec2 bias=salt+(wash.r-.5)*vec2(.019,.028);
 vec2 q=mat2(.8253,.5646,-.5646,.8253)*p;
 vec2 page=wood?p*vec2(2.044,.794):q*(lime?1.732:1.415);
 vec3 tooth=swatch(cell,page+bias);
 vec2 nib=wood?p*vec2(8.7,1.13):p*3.823+salt;
 vec4 ink=textureGrad(grain,nib,dFdx(nib),dFdy(nib))-vec4(.5);
 float stroke=dot(tooth,vec3(.29,.55,.16))-(wood?.273:lime?.36:.29);
 float pore=ink.g*.18+ink.b*.107+ink.r*.087;
 float fleck=smoothstep(.271,.52,ink.g+ink.r*.68+.21*ink.b);
 if(wood){
  // Ring-porous oak, planed but darkened by water. Bend the cut around
  // a knot, then lay an intermittent strip of exposed sapwood beside it.
  vec2 k=fract(p*vec2(1.84,.933)+salt)-.5;
  float fall=dot(k,k*vec2(1.21,.764));
  float knot=exp(-fall*63.);
  float grainLine=34.2*p.x+.628*sin(p.y*6.79+p.x*11.)+.35*wash.x+ink.r*.21;
  grainLine+=knot*(k.x*19.+.51);
  float annual=incised(grainLine,.05);
  float raw=incised(grainLine+.097,.031);
  float detail=fibre(grainLine*19.724+ink.x*2.114);
  float age=mix(.82,1.,smoothstep(.07,.77,wash.r));
  c*=1.+focus*(clamp(stroke*.98,-.21,.27)+ink.g*.17+ink.r*.11-.257*annual-.39*knot);
  c+=close*(vec3(.038,.021,.009)*detail+vec3(.266,.134,.05)*raw*age)*(.48+.84*key);
  c+=vec3(.091,.06,.035)*focus*fleck;
  c=mix(c,c*vec3(.64,.77,.89),wet*.41);
 }else{
  // Layered schist, with fine warm mineral seams running obliquely to
  // the primary fracture. Smooth worn limestone has shorter tool marks.
  float seam=q.y*(lime?3.9:2.86)+col.r*.98+wash.x*.64+.027*sin(q.x*29.+salt.x)+ink.x*.027;
  float scar=incised(seam,.008);
  float lip=incised(seam-.015,.007);
  float mica=smoothstep(.12,.42,ink.g+stroke*.6);
  float aggregate=1.-snow*.69;
  float mineral=smoothstep(.23,.61,wash.x*.75+.29*ink.g+.3*wash.w);
  float plane=.195*ink.w+.87*stroke+.028*fibre(q.y*284.+ink.x*2.4);
  c*=1.+clamp(plane*focus+pore*close,-.236,.237)*aggregate;
  c*=1.-.246*scar*mineral*focus;
  c+=mix(vec3(.30,.213,.136),vec3(.382,.448,.502),wet)*lip*mineral*focus*(.54+.71*key)*aggregate;
  c+=mix(vec3(.174,.121,.072),vec3(.162,.207,.242),snow)*focus*(.61+key)*fleck;
  // Facets and spun ice catch at close range. Pale carved stone is
  // flecked with ochre. Shade the crevices instead of blackening slabs.
  c+=close*mica*vec3(.047,.046,.048)*(.58+key)*(.59+snow);
  if(!top){
   float stain=smoothstep(.30,.69,ink.x*.48+wash.x*.74+.15*ink.g);
   c=mix(c,c*vec3(.54,.91,.81)+vec3(.008,.066,.029),wet*stain*aggregate*.69);
  }
  if(lime)c+=vec3(.065,.033,.011)*focus*smoothstep(.09,.27,stroke);
 }
 if(detailTier>0.){
  // Use a different section of the plate per dressed block. The red
  // and alpha cuts belong to slate and limestone, green to mineral
  // seams, blue to the upright grain of oak. Preserve the snow cover.
  vec2 uv=(wood?p*vec2(.54,.38):q*.372)+salt+.014*wash.r;
  vec4 marks=textureGrad(cuts,uv,dFdx(uv),dFdy(uv))-vec4(128./255.);
  float hd=min(detailTier,1.)*(.75*focus+.25*close);
  float ultra=max(0.,detailTier-1.)*close;
  if(ultra>0.){
   vec2 nib=uv*(wood?vec2(1.81,1.53):vec2(1.94,-1.94))+vec2(.39,.82);
   marks+=ultra*.65*(textureGrad(cuts,nib,dFdx(nib),dFdy(nib))-vec4(128./255.));
  }
  float cut=wood?marks.b:lime?marks.a:marks.r;
  float light=.48+.63*key;
  c*=1.+clamp(cut,-.38,.38)*hd*(wood?1.09:.96)*(1.-snow*.89);
  vec3 highlight=wood?vec3(.29,.154,.047):mix(vec3(.193,.166,.137),vec3(.194,.26,.317),wet);
  c+=highlight*hd*max(cut,0.)*light;
  // The glancing side of a housing joint catches a thin warm return.
  // The bevel is sampled from the same gouge as its darker edge.
  float bevel=rakeLight(position,sun,(cut+.37*marks.g)*.0032);
  c+=highlight*hd*(.56+.44*key)*bevel*(1.-snow*.83);
  if(wood){
   float resin=smoothstep(.47,.76,wash.r+.15*ink.r)*close;
   c+=vec3(.082,.047,.012)*resin*max(0.,bevel)*light;
  }
  if(!wood){
   float vein=marks.g*hd*(1.-snow*.82)*(lime?.66:1.);
   c*=1.+min(vein,0.)*.87;
   vec3 glint=mix(vec3(.584,.409,.218),vec3(.44,.66,.67),wet);
   c+=glint*max(vein,0.)*light;
   // A chalky rim of dried salts on the stone just above water level.
   float ebb=position.y-sea+.051*wash.g+.017*ink.g;
   float crust=(1.-smoothstep(.015,.086,abs(ebb-.151)))*smoothstep(.41,.67,wash.x+.13*ink.r);
   if(!top)c+=vec3(.111,.154,.121)*crust*hd*(.47+.73*key);
  }
 }
 if(carving>.0){
  // Derive most of the slope from the broader underpainting. The top
  // grain alone can resolve down to a single pixel at a low sun angle.
  float rake=rakeLight(position,sun,body*.019+stroke*.006+wash.w*.004);
  float relief=focus*close*carving*(1.-snow*.81)*(.42+.82*key);
  c*=1.+rake*relief*(wood?.22:.23);
  // Paired flakes of quartz follow the stone's bedding. Iron staining
  // comes through at the broken edge. Leave the pale blocks smooth.
  if(!wood&&!lime){
   float bed=q.y*11.83+.79*wash.x+.39*sin(q.x*8.4+salt.x)+.28*body;
   float joint=incised(bed,.022);
   float crystal=incised(bed-.053,.017);
   float outcrop=smoothstep(.48,.72,wash.x-.94*body-.56*stroke);
   float ledge=outcrop*relief;
   c*=1.-.31*joint*ledge;
   c+=mix(vec3(.212,.167,.107),vec3(.17,.24,.27),wet)*crystal*ledge;
  }
 }
 return max(vec3(0.),c);
}
vec3 giltCut(vec3 c,vec2 p,float lithic,float gloss,float key,float warmth,vec4 wash){
 vec2 uv=mat2(.9811,-.1935,.1935,.9811)*p*vec2(2.77,3.8);
 vec4 d=textureGrad(grain,uv,dFdx(uv),dFdy(uv))-vec4(.5);
 float polish=fibre(p.y*427.+p.x*63.1+d.x*4.);
 vec2 pitch=fwidth(p);
 float width=max(pitch.x,pitch.y);
 float fine=1.-smoothstep(.003,.019,width);
 float mark=.156*d.r+.12*d.g+.115*d.b+.28*d.w+.025*polish-.045*abs(lithic);
 vec3 colour=mix(vec3(.647,.833,.96),vec3(1.,.839,.423),warmth);
 float chisel=smoothstep(.195,.48,d.g+.31*d.y+.344*d.w);
 if(detailTier>.58){
  // Under the small die marks, the dished side of the hammer leaves a
  // broader polished lip. It follows the filtered sheet already sampled.
  float pressure=wash.r-.5+.246*(wash.g-.5)+.087*d.r;
  float feather=smoothstep(-.167,.088,pressure);
  float lip=4.*feather*(1.-feather);
  float sheen=smoothstep(.58,.969,detailTier)*(1.-smoothstep(.016,.064,width));
  c*=1.-.093*sheen*(1.-feather)*(.93-.53*key);
  c+=colour*sheen*lip*(.018+.073*gloss*gloss)*(.36+.64*key);
 }
 if(carving>.0)c=damascene(c,p*vec2(22.,16.),colour,key,.51*carving);
 return c*(1.+mark*fine)+colour*chisel*fine*(.073+.102*gloss+.039*key);
}
// Don't lay another tile grid over the face. The miniature already contains
// every tessera. Work from those exact edges and give each lip its own light.
vec3 iconLight(sampler2D image,vec2 st,vec3 col,float key,float sheen){
 vec2 size=vec2(textureSize(image,0));
 vec2 pixel=1./size;
 float ratio=max(fwidth(st).x*size.x,fwidth(st).y*size.y);
 float close=1.-smoothstep(1.48,3.58,ratio);
 if(close<=0.)return col;
 vec3 a=texture2D(image,st+pixel*vec2(.82,-.63)).rgb;
 vec3 b=texture2D(image,st-pixel*vec2(.82,-.63)).rgb;
 vec3 relief=clamp(col-(a+b)*.5,vec3(-.25),vec3(.25));
 float cut=dot(a-b,vec3(.28,.62,.1));
 float leaf=smoothstep(.097,.45,col.r-col.b)*smoothstep(.47,.91,col.r);
 vec3 gild=vec3(1.,.805,.378)*leaf*(.047+.067*key)*sheen;
 return clamp(col+close*(.399*relief+.102*cut+gild),0.,1.16);
}
`;var reflectedLight=`
vec3 waterGlaze(vec3 c,vec2 q,vec2 wash,float chop,float mirror,float sunlit,
                float strength,float warmth,float clock){
 float phase=dot(q,vec2(.493,3.446))+.19*wash.x+.142*wash.y-.176*clock;
 phase+=.139*sin(q.x*3.41+q.y*.937-.81*clock+wash.x*2.31);
 phase+=.109*sin(2.71*q.y-1.83*q.x+wash.y*3.63-.317*clock)+.064*chop;
 float coverage=max(fwidth(phase),.0001);
 float fade=1.-smoothstep(.096,.335,coverage);
 float lip=abs(fract(phase+.5)-.5);
 float crest=1.-smoothstep(.028,.084+.57*coverage,lip);
 float shadow=abs(fract(phase+.651)-.5);
 float trough=1.-smoothstep(.028,.146+.51*coverage,shadow);
 float glaze=strength*fade*min(1.,detailTier)*(.24+.76*sunlit);
 float broken=smoothstep(.311,.628,.42*wash.x+.46*wash.y+.119*chop);
 vec3 colour=mix(vec3(.199,.409,.398),vec3(.602,.404,.169),warmth);
 float amount=glaze*broken*(1.-.73*mirror);
 c*=1.-.169*trough*amount;
 c+=colour*crest*amount*(1.-.69*smoothstep(.23,.87,c.g))*.61;
 return c;
}
`;function markFacings(solids,paint){solids.traverse(mesh=>{if(!mesh.isMesh||mesh.material!==paint||mesh.geometry.index)return;const{position,surface,uv}=mesh.geometry.attributes;if(!position||!surface||!uv)return;const p2=position.array,t=surface.array;let dirty=false;for(let i=0;i+5<t.length;i+=3){const tag=t[i],a=i*3;if(tag!==STONE&&tag!==METAL&&tag!==GLAZE||tag!==t[i+3])continue;if(p2[a]!==p2[a+9]||p2[a+1]!==p2[a+10]||p2[a+2]!==p2[a+11]||p2[a+6]!==p2[a+12]||p2[a+7]!==p2[a+13]||p2[a+8]!==p2[a+14])continue;const start=i;i+=3;let blank=true;for(let j2=start*2;j2<start*2+12;j2++)if(uv.array[j2]!==0){blank=false;break}if(!blank)continue;const x=p2[a+3]-p2[a],y=p2[a+4]-p2[a+1],z=p2[a+5]-p2[a+2];const u=p2[a+6]-p2[a+15],v=p2[a+7]-p2[a+16],w=p2[a+8]-p2[a+17];const ab=x*x+y*y+z*z,dc=u*u+v*v+w*w,dot=x*u+y*v+z*w;if(Math.min(ab,dc)<.0025||dot<=0||dot*dot<.97*ab*dc)continue;const h=p2[a+15]-p2[a]+.5*(u-x),j=p2[a+16]-p2[a+1]+.5*(v-y),k=p2[a+17]-p2[a+2]+.5*(w-z);const run=h*h+j*j+k*k,cross=x*h+y*j+z*k;if(run<.0025||Math.max(ab,run)<.013||cross*cross>.11*ab*run)continue;const s=4.0625+Math.round(32*(Math.sqrt(ab)+Math.sqrt(dc))),r=4.0625+Math.round(64*Math.sqrt(run));uv.setXY(start,s,r);uv.setXY(start+1,s+.875,r);uv.setXY(start+2,s+.875,r+.875);uv.setXY(start+3,s,r);uv.setXY(start+4,s+.875,r+.875);uv.setXY(start+5,s,r+.875);dirty=true}if(dirty)uv.needsUpdate=true})}var iconWork=`
// The vertical stones over a door or under a tread carry a little of
// the same pierced gold as the map border. Work in world lengths so the
// leaf stays round on rectangular blocks. Both signs of the atlas refer
// to the same 64ths, with 1/16 of the interval reserved at each end.
vec3 lintel(vec3 c,vec2 st,vec4 wash,float key,float wet,float snow){
 vec2 size=(floor(abs(st))-(st.x>0.?4.:0.))/64.;
 vec2 face=(fract(abs(st))-.5)/.875;
 if(size.y>size.x){size=size.yx;face=face.yx;}
 if(size.y<.115||size.y>.314||size.x<max(.454,size.y*2.63)||size.x>1.47)return c;
 vec2 q=face*size/size.y;
 vec2 width=fwidth(q);
 float nib=max(width.x,width.y);
 // View from the board first. Fade away before an eye can mistake
 // a mark on a riser for a possible destination.
 float clarity=(1.-smoothstep(.046,.108,nib))*smoothstep(.58,.91,detailTier);
 if(clarity<=0.)return c;
 vec2 p=abs(q);
 float border=.5*size.x/size.y-p.x;
 float line=min(abs(p.y-.313),abs(border-.17));
 float hair=1.-smoothstep(.004,.022+.46*nib,line);
 hair*=smoothstep(.11,.18,border)*(1.-smoothstep(.30,.37,p.y));
 // A pointed lozenge with paired spurs, repeated as broken half-leaves
 // on the two sides. The descending cuts are dark under the turned lip.
 float pitch=ceil(size.x/size.y-1.)*size.y/size.x;
 float scale=p.x*pitch;
 vec2 blade=vec2(abs(fract(scale+.5)-.5),p.y);
 float heart=blade.x*.81+blade.y;
 float notch=abs(heart-.226);
 float spur=abs(.121-abs(blade.x-.39)*.54-blade.y);
 float shape=min(notch,spur+.49*max(0.,.246-blade.x));
 float flower=(1.-smoothstep(.014,.047+.48*nib,shape))*
  (1.-smoothstep(.2,.288,p.y))*smoothstep(.16,.3,border);
 float bud=(1.-smoothstep(.03,.088+.45*nib,heart))*smoothstep(.16,.27,border);
 float gouge=max(flower,.69*hair);
 float leaf=.48+.52*smoothstep(.19,.7,wash.r+.27*wash.g-.16*wash.b);
 float strength=clarity*(1.-.83*snow)*(.76+.24*key);
 vec3 gold=mix(vec3(.94,.661,.294),vec3(.47,.795,.74),wet*.68);
 float lip=(1.-smoothstep(.027,.083+.44*nib,abs(heart-.148)))*
  (1.-smoothstep(.181,.291,p.y))*smoothstep(.117,.24,border);
 c*=1.-strength*(.425*gouge+.422*max(bud,lip));
 c+=gold*strength*(.57*bud+.439*leaf*gouge)*(.715+.285*key);
 return c;
}
vec3 chasedPanel(vec3 c,vec2 st,vec4 wash,vec3 dye,float key,float gloss,
                 vec3 position,vec3 sun,bool metal){
 vec2 size=(floor(abs(st))-(st.x>0.?4.:0.))/64.;
 vec2 uv=(fract(abs(st))-.5)/.875;
 if(size.y>size.x){size=size.yx;uv=uv.yx;}
 vec2 paper=uv*size;
 vec2 span=fwidth(paper);
 float pitch=max(span.x,span.y);
 float grade=smoothstep(.58,.868,detailTier);
 float clear=grade*(1.-smoothstep(.017,.065,pitch))*smoothstep(.035,.086,size.y);
 vec2 border=.5*size-abs(paper);
 float margin=min(border.x,border.y);
 float cut=min(.034,.223*size.y);
 float broad=wash.r-.5+.24*(wash.g-.5);
 float profile=smoothstep(0.,cut,margin+.006*broad);
 float warmth=smoothstep(.023,.221,dye.r-dye.b);
 vec3 foil=mix(vec3(.655,.844,.926),vec3(1.,.804,.431),warmth);
 float bevel=rakeLight(position,sun,.43*cut*profile+.008*broad);
 float light=.36+.64*key;
 // Red earth under leaf. Leave a warm, burnished shoulder between the
 // facets even where a punched pattern is too small to resolve.
 float bole=(1.-profile)*clear*(st.x<0.?.32:1.);
 float shoulder=smoothstep(-.141,.166,broad);
 float hollow=(1.-shoulder)*clear*(.91-.52*key);
 c*=1.-.203*bole-hollow*(metal?.14:.19)+.38*min(0.,bevel)*clear;
 c+=foil*(.286*max(0.,bevel)*clear+.059*bole)*light;
 if(metal){
  // A row of pointed leaves struck into each strap. Take derivatives
  // before repeating the die. Do not tile the centre of a wide panel.
  float repeats=max(1.,floor(size.x/max(.111,1.27*size.y)+.5));
  float scale=uv.x*repeats;
  float aa=max(fwidth(scale),fwidth(uv.y));
  float resolved=clear*(1.-smoothstep(.074,.235,aa));
  vec2 die=abs(vec2(fract(scale+.5)-.5,uv.y));
  float petal=die.y+die.x*die.x*1.69;
  float notch=1.-smoothstep(.013,.04+.52*aa,abs(petal-.224));
  float lip=1.-smoothstep(.011,.028+.47*aa,abs(petal-.154));
  float boss=1.-smoothstep(.036,.087+.31*aa,length(die));
  c-=max(c-.791,0.)*.326*clear;
  c*=1.-.308*notch*resolved;
  c+=foil*(.186*lip+.277*boss)*resolved*light;
 }else{
  // Deep pooled enamel with a curved stroke on the convex side. The
  // lacquer borrows the sky on blue roofs, pale amber on red clay.
  float curve=uv.y+.27*uv.x*uv.x+.044*broad;
  float stroke=1.-smoothstep(.015,.082+.57*fwidth(curve),abs(curve-.18));
  float fired=4.*shoulder*(1.-shoulder);
  c+=foil*clear*light*(.041*fired+.088*stroke+.133*gloss*gloss*profile);
 }
 return c;
}
// Long ochre strokes follow a slab's bedding. Draw the thinner broken
// return in the same pigment as the stone, with a cool face at the tide.
vec3 mineralLeaf(vec3 c,vec2 p,vec4 wash,float rock,float key,float wet,float snow){
 vec2 ink=mat2(.946,.324,-.324,.946)*p;
 float phase=ink.y*2.43+.32*wash.r+.28*rock+.083*sin(5.74*ink.x+wash.g);
 float width=fwidth(phase);
 float span=smoothstep(.58,.919,detailTier)*(1.-smoothstep(.066,.242,width))*(1.-.91*snow);
 float body=smoothstep(.317,.647,wash.r+.22*rock+.13*(wash.g-.5));
 float stroke=span*body*(.389+.611*key);
 float bed=abs(fract(phase+.5)-.5);
 float gleam=1.-smoothstep(.013,.061+.52*width,bed);
 float shadow=1.-smoothstep(.041,.159+.58*width,abs(fract(phase+.609)-.5));
 vec3 colour=mix(vec3(.722,.504,.269),vec3(.31,.561,.579),wet);
 c*=1.-.194*shadow*stroke;
 c+=colour*gleam*stroke*.207*(1.-.71*sat(c.g));
 return c;
}
// Flow continuously over the separate colours of the overshot race.
// The quiet strips of foam on horizontal pools retain the original wash.
vec3 millStream(vec3 c,vec3 p,vec4 wash,float up,float key){
 float sheet=1.-smoothstep(.36,.914,up);
 float x=dot(p.xz,vec2(.887,-.462)),fall=p.y+clockTime*1.56;
 float rush=sin(fall*5.86+wash.r*4.18+8.45*x);
 float lane=x*8.81+.123*rush+.37*wash.r;
 float channel=.5+.5*sin(lane*6.28318)*(1.-smoothstep(.18,.56,fwidth(lane)));
 float crest=incised(lane-.12,.074);
 float fringe=incised(lane*2.38-.31*wash.g+.107*fall,.047);
 float glaze=.39+.16*rush+.311*channel+.41*(wash.r-.5);
 vec3 body=mix(vec3(.137,.344,.382),vec3(.681,.856,.806),sat(glaze));
 body+=vec3(.458,.527,.493)*(.68*crest+.376*fringe)*(.54+.46*key);
 // Adaptive can cross the desktop threshold during an orbit.
 return mix(c,body,sheet*.924*smoothstep(.58,.749,detailTier));
}
`;function pack(mesh,key,size){const a=mesh.getAttribute(key);if(!a||a.itemSize!==size||a.normalized||a.version||a.usage!==_i||a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||a.gpuType!==Rt||a.updateRanges?.length||Object.hasOwn(a,"onUploadCallback")||!(a.array instanceof Float32Array))return;const values=a.array;if(key==="surface"){for(let i=0;i<values.length;i++)if(!Object.is(values[i],values[i]&255))return}else{for(let i=0;i<values.length;i++)if(!Object.is(values[i],0))return}const packed=new mn(values,size,false);packed.name=a.name;mesh.setAttribute(key,packed)}function packPaintedMeshes(root,paint,finished){root.traverse(o=>{if(!o.isMesh||o.material!==paint||!o.geometry.hasAttribute("surface"))return;pack(o.geometry,"surface",1);if(finished)pack(o.geometry,"uv",2)})}var guardLimit=16;function lensShader(){return`
uniform vec4 lensPlane; // xz normal in the camera bearing, offset, clear half-width
uniform vec4 lensPrior;
uniform float lensHold;
uniform vec4 lensFrame; // width and height in world units, cosine and sine of pitch
uniform vec3 lensSpec;  // falloff in world units, aperture in pixels, eye minus near
uniform bool lensWide;
uniform int lensBudget;
uniform float lensRim;
uniform float lensRimRadius;
uniform int lensCount;
uniform vec3 lensGuards[${guardLimit}];

// Each pigment sample uses the identical depth texel. Linear colour taps
// paired with nearest Z would otherwise carry a bright weapon or a dark
// silhouette into the hazy water behind it.
vec4 lensTap(ivec2 p,ivec2 last,float z,float tolerance){
 p=clamp(p,ivec2(0),last);
 float jump=abs(texelFetch(sceneDepth,p,0).r-z)*depthRange;
 float w=1.-smoothstep(tolerance*.29,tolerance,jump);
 return vec4(texelFetch(picture,p,0).rgb,1.)*w;
}
// The wide view already protects each unit's silhouette. Sample the
// existing mip chain at a six-point aperture, keeping an idle board
// inexpensive even when almost half of a portrait screen is water.
vec3 wideLens(float radius){
 float lod=log2(max(1.,radius*.65));
 vec2 r=pixel*(radius*.575);
 vec2 a=r*vec2(.966,.259),b=r*vec2(.259,.966),c=r*vec2(-.707,.707);
 vec3 sum=textureLod(picture,tex,lod).rgb*2.;
 sum+=textureLod(picture,tex+a,lod).rgb+textureLod(picture,tex-a,lod).rgb;
 sum+=textureLod(picture,tex+b,lod).rgb+textureLod(picture,tex-b,lod).rgb;
 sum+=textureLod(picture,tex+c,lod).rgb+textureLod(picture,tex-c,lod).rgb;
 return sum*.125;
}
vec3 developLens(vec3 colour,vec3 pigment){
 if(lensSpec.y<=0.)return colour;
 ivec2 p=ivec2(gl_FragCoord.xy),last=textureSize(sceneDepth,0)-1;
 float z=texelFetch(sceneDepth,p,0).r;
 vec2 screen=(tex-.5)*lensFrame.xy;
 float forward=(lensSpec.z-z*depthRange)*lensFrame.z-screen.y*lensFrame.w;
 vec2 ground=vec2(screen.x,forward);
 float dist=abs(dot(ground,lensPlane.xy)-lensPlane.z);
 // Keep the full combat path sharp. Give the near and far edges the
 // gentle falloff from the Glassfen focus proof at the normal pitch.
 // On phones the board fills the width. Scale its focus area with
 // that width instead of pushing the soft rim behind the top/bottom HUD.
 float portrait=clamp(lensFrame.y/lensFrame.x,1.,2.42);
 float positionOnPlate=abs(((tex.y-.492)*portrait+.076*(tex.x-.5))*11.);
 float edge=smoothstep(1.34,5.32,positionOnPlate);
 // Evaluate each lens exactly as it looks on either side of the transition.
 // Switching kernels at one zoom, even with equal radii, flashes on gilding.
 vec3 rimColour=colour;
 if(lensWide||lensRim>0.){
  float wideDist=abs(dot(ground,normalize(vec2(.21,1.))));
  float rim=mix(positionOnPlate,clamp(wideDist,positionOnPlate-.68,positionOnPlate+.68),.16);
  float radius=(lensWide?lensSpec.y:lensRimRadius)*smoothstep(1.34,5.32,rim);
  if(radius>.07){
   float clear=1.;
   for(int i=0;i<${guardLimit};i++){
    if(i>=lensCount)break;
    vec3 hero=lensGuards[i];
    vec2 offset=(screen-hero.xy)*vec2(1.,.79);
    clear=min(clear,(length(offset)-hero.z)/1.10);
   }
   radius*=smoothstep(0.,1.,clear);
   if(radius>.07)rimColour=mix(colour,wideLens(radius),smoothstep(.07,.96,radius));
  }
  if(lensWide)return rimColour;
 }
 float depth=smoothstep(lensPlane.w,lensPlane.w+lensSpec.x,dist);
 // Blend the old and new circles of confusion before sampling. Rotating
 // a plane instead would sweep sharp detail across unrelated scenery.
 if(lensHold>0.){
  float oldDist=abs(dot(ground,lensPrior.xy)-lensPrior.z);
  depth=mix(depth,smoothstep(lensPrior.w,lensPrior.w+lensSpec.x,oldDist),lensHold);
 }
 float radius=lensSpec.y*depth*mix(.875,1.,edge);
 if(radius<=.07)return mix(colour,rimColour,lensRim);
 // The same disk at every frame avoids shimmer on gold trim. Bound
 // the number of opposing pairs on mobile and at small apertures.
 vec4 sum=vec4(pigment,1.);
 vec2 disk=vec2(1.,0.);
 const mat2 stepAngle=mat2(-.737368879,.675490294,-.675490294,-.737368879);
 int pairs=radius<=1.4?4:radius<=2.17?8:radius<=3.52?10:radius<=6.6?17:23;
 pairs=min(pairs,lensBudget);
 for(int i=0;i<23;i++){
  if(i>=pairs)break;
  disk=stepAngle*disk;
  float t=(float(i)+.5)/float(pairs);
  vec2 edgeTap=disk*sqrt(t)*radius;
  ivec2 offset=ivec2(round(edgeTap));
  float tolerance=clamp(4.5*length(edgeTap)*pixel.x*lensFrame.x,.16,.68);
  sum+=(1.-.55*t)*(lensTap(p+offset,last,z,tolerance)+lensTap(p-offset,last,z,tolerance));
 }
 // A narrow silhouette may have no trustworthy neighbours. Keep its
 // contact shade and fine engraving instead of lifting a bright rim.
 float coverage=smoothstep(1.,2.15,sum.a);
 vec3 closeColour=mix(colour,sum.rgb/sum.a,coverage*smoothstep(.07,.96,radius));
 return mix(closeColour,rimColour,lensRim);
}
`}function aperture(radius,{detailed,px,mode},coarse,wide=false){const limit=!detailed?2.7:mode==="balanced"?5.1:coarse&&mode!=="high"?7.2:8.8;return Math.min(limit,wide?6.6:8.8,radius*px)}var common=`
uniform float clockTime,sea,tide,veil,night,climate;
uniform float detailTier;
uniform vec3 horizon,deepTint,shoalTint;
uniform sampler2D grain,atlas;
uniform vec3 flame,spell,energy;
uniform vec2 wake;
float sat(float v){return clamp(v,0.,1.);}
// Six hand-painted 512px cells. Mirror the boundaries and take derivatives
// before wrapping so the seams do not choose a blurry mip level.
vec3 swatch(vec2 cell,vec2 uv){
 vec2 tile=fract(uv*.5)*2.-1.;
 vec2 tc=(cell+.976-abs(tile)*.952)/vec2(3.,2.);
 vec2 slope=sign(tile)*vec2(-.952/3.,.952/2.);
 return textureGrad(atlas,vec2(tc.x,1.-tc.y),dFdx(uv)*slope,dFdy(uv)*slope).rgb;
}
vec3 mist(vec3 c,vec3 p){
 float distanceXZ=length(p.xz*.94);
 float farBank=climate>5.5?smoothstep(8.44,17.92,distanceXZ):smoothstep(5.5,17.,distanceXZ);
 float h=exp(-max(0.,p.y-.1)*1.13);
 vec3 air=climate>.5?horizon:mix(vec3(.055,.108,.122),vec3(.11,.18,.28),night);
 float opacity=clamp(farBank*.87+veil*(.14+.24*h),0.,.94);
 // Finish the fade before the water plane ends in low-angle shots.
 return mix(c,air+vec3(.32,.33,.32)*veil,mix(opacity,1.,smoothstep(16.,28.,distanceXZ)));
}
`;var vert=`
attribute vec3 pigment;
attribute float surface;
#ifdef PAINTED_FIGURES
varying float figure;
#endif
varying vec3 world,norm,col,brush,restPoint;
varying vec2 st;
varying float mode;
varying vec4 sunCoord;
uniform mat4 sunMatrix;
uniform float clockTime;
void main(){
 mode=surface;st=uv;col=pigment;
 #ifdef PAINTED_FIGURES
 figure=step(128.,surface);
 mode-=128.*figure;
 #endif
 // Keep the established plane for the separate stone and quarry programs.
 // The shared painter receives the unposed position instead. WebGL drops
 // the unused varying from each linked program.
 restPoint=position;
 brush.xy=abs(normal.y)>.68?position.xz:(abs(normal.z)>.66?position.xy:position.zy);
 brush.z=position.y*475.+position.x*36.;
 #ifdef FACIAL_POSE
 vec4 q=modelMatrix*vec4(poseFace(position,mode),1.);
 #else
 vec4 q=modelMatrix*vec4(position,1.);
 #endif
 // Account for nonuniform scales on the rig and return to world space.
 norm=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
 if(abs(mode-2.)<.1){
  float w=clockTime*1.6+q.x*.94+q.z;
  q.x+=.028*sin(w)*(.45+.5*sin(q.y*3.+clockTime*.8));
  q.y+=.018*cos(w+q.y*2.);
 }
 world=q.xyz;
 sunCoord=sunMatrix*vec4(world+norm*.004,1.);
 gl_Position=projectionMatrix*viewMatrix*q;
}
`;var paintSource=(finishLayer="",portraitDetail="")=>common+finishes+stonework+coatShader+iconWork+`
uniform sampler2D faceMap,enemyMap,queenMap,shadowInk;
uniform float reflection,bias,beacon;
uniform bool handheldCourt;
uniform vec3 sun,eye;
varying vec3 world,norm,col,restPoint;
varying vec2 st;
varying float mode;
varying vec4 sunCoord;
${portraitDetail}
// Portrait projection
float shade(vec3 coord,float ndl){
 vec3 d=coord*.5+.5;
 if(any(greaterThan(abs(d.xy-.5),vec2(.5))))return 1.;
 float test=d.z-.00029-(1.-ndl)*.00077;
 vec2 k=vec2(1.05,.46)*bias;
 float s=step(test,texture2D(shadowInk,d.xy+k).r)+step(test,texture2D(shadowInk,d.xy-k).r)+
 step(test,texture2D(shadowInk,d.xy+vec2(-k.y,k.x)).r)+step(test,texture2D(shadowInk,d.xy+vec2(k.y,-k.x)).r);
 // Rotate a second, narrower pair across the first four taps for large
 // screens. Retain the four-tap kernel in reflections and on touch devices.
 if(detailTier>.74&&reflection<.5){
  vec2 offset=vec2(.349,-.591)*bias;
  float fine=step(test,texture2D(shadowInk,d.xy+offset).r)+step(test,texture2D(shadowInk,d.xy-offset).r);
  s=mix(s,2.*fine,.34*smoothstep(.74,1.24,detailTier));
 }
 return mix(s*.25,1.,smoothstep(.48,.50,max(abs(d.x-.5),abs(d.y-.5))));
}
vec3 localLight(vec3 N,vec3 p,vec3 source,vec3 power,float range){
 vec3 ray=source-p;
 float d=dot(ray,ray);
 return power*(.29+.76*sat(dot(N,ray*inversesqrt(d+.0001))))/(1.+range*d);
}
void main(){
 vec3 brush=facetBrush(restPoint);
 if(reflection>.5 && world.y<sea-.015)discard;
 vec3 n=normalize(norm);
 if(dot(n,eye)<0.)n=-n;
 float lit=dot(n,sun);
 float up=sat(n.y);
 float ndl=sat(lit);
 float sunValue=shade(sunCoord.xyz,ndl);
 float side=max(0.,dot(n,vec3(.58,.33,-.74)));
 float gloss=sat(dot(n,normalize(sun+eye)));
 float fres=1.-sat(dot(n,eye));
 vec3 base=col;
 vec4 wash=texture2D(grain,brush.xy*.364);
 float tooth=wash.y-.5;
 float fleck=wash.z-.5;
 float broad=wash.x-.5;
 float edge=wash.w-.5;
 float facing=smoothstep(-.04,.16,lit+tooth*.23);
 float key=(.16*facing+.84*ndl)*sunValue;
 vec3 light=mix(vec3(.397,.464,.523),vec3(.424,.546,.744),night)
   +vec3(.136,.134,.127)*up+side*vec3(.098,.134,.174);
 light+=mix(vec3(.984,.735,.401),vec3(.39,.367,.384),night)*key;
 // Winter sun washes the snow in blue shadow and leaves a warm line
 // along the gold. Keep exact colour on the painted faces in both acts.
 if(climate>5.5){
  float blue=1.-smoothstep(.0,.48,key);
  light+=vec3(-.052,-.007,.054)*blue;
  light+=vec3(.039,.052,.044)*key;
 }
 vec3 c;
 float relief=1.;
 if(mode<.5||abs(mode-7.)<.25){
  // Rough slate, old timber and pale limestone.
  bool top=abs(n.y)>.68;
  bool wood=mode>6.;
  bool lime=!wood&&col.r>.555&&col.r>col.b*1.08;
  vec2 sheet=wood?vec2(2.,0.):lime?vec2(2.,1.):vec2(1.,0.);
  vec2 uv=brush.xy*(wood?vec2(1.01,.219):top?vec2(.407,.353):vec2(.493,.259))+broad*.023;
  uv+=col.rg*vec2(1.914,3.713);
  vec3 pigment=swatch(sheet,uv);
  float d=dot(pigment,vec3(.32,.51,.17))-(wood?.274:lime?.362:.291);
  float toothMark=(wood?1.75:1.62)*d+.376*broad+.429*tooth+.224*fleck;
  float reliefMark=wood?.0:1.13*edge;
  // A soft broken wash over the snow, preserving the individual tool
  // marks on the underside of an ice shelf and in the surrounding rock.
  float powder=climate>5.5&&climate<15.5&&top&&!wood?smoothstep(.57,.84,col.b)*smoothstep(.47,.67,col.g):0.;
  if(!wood&&st.x>1.49&&st.y>1.49&&st.x<=2.51&&st.y<=2.51)
   powder=terrace(base,st-2.,world,wash,d,sun,engraving>.5&&reflection<.5);
  toothMark*=1.-.52*powder;
  reliefMark*=1.-.71*powder;
  float glaze=clamp(.951+toothMark+reliefMark,.25,1.60);
  float ochre=wood?.0:smoothstep(.069,.197,pigment.r-pigment.b);
  base=mix(base,vec3(.71,.373,.108),ochre*.194);
  base*=glaze;
  float wet=1.-smoothstep(.0,.44,world.y-sea+tooth*.268);
  c=base*light*(1.-wet*.34);
  c+=vec3(.126,.19,.19)*smoothstep(.757,.97,gloss+tooth*.23)*sunValue*(.10+wet);
  c+=vec3(.018,.089,.092)*wet*(.66+.3*cos(world.x*10.+world.z*5.+clockTime*2.));
  float scuff=smoothstep(.199,.322,tooth+fleck*.21+.48*reliefMark+.344*d);
  c+=vec3(.382,.249,.119)*scuff*(.36+.7*key);
  if(detailTier>0.&&reflection<.5)c=surfaceLight(c,world,n,sun,key,wash,d,wet,powder,wood,top);
  if(engraving>.5&&reflection<.5)c=tablet(c,brush.xy,sheet,col,wash,key,wet,powder,top,wood,lime,world,sun,d);
  if(detailTier>.58&&reflection<.5&&!wood&&abs(st.x)>1.49&&abs(st.y)>1.49)
   c=mineralLeaf(c,brush.xy,wash,d,key,wet,powder);
  if(detailTier>.58&&reflection<.5&&!wood&&abs(n.y)<.24&&
     ((st.x>4.&&st.y>4.)||(st.x<-2.&&st.y<-2.)))
   c=lintel(c,st,wash,key,wet,powder);
 }else if(mode<1.5){
  relief=.744;
  // Ochre bole shows through broken leaf. Bright bevels follow the sun.
  float strip=sin(n.x*6.+n.z*4.+n.y*3.+tooth*.95)*.5+.5;
  float glint=smoothstep(.865,.995,gloss+.118*tooth)*sunValue;
  float buff=smoothstep(.685,.96,strip)*.212 + up*.092;
  float wear=smoothstep(.119,.299,-tooth-.22*fleck-.31*broad-.38*edge);
  float warm=smoothstep(.031,.248,base.r-base.b);
  // Rare cool verdigris in worn, sheltered patches of brass.
  float patina=warm*smoothstep(.192,.331,-broad-tooth*.39)*(.45+.55*wear);
  base=mix(base,vec3(.362,.143,.044),wear*.719*warm);
  c=base*light*(.801+buff+.441*tooth+.231*fleck+.317*broad+.61*edge);
  c+=vec3(1.,.809,.481)*(.46*glint+.176*fres*fres+.083*pow(strip,10.))*(.48+.52*sunValue);
  c+=vec3(.324,.147,.019)*warm*(.191+.36*sunValue);
  c=mix(c,vec3(.143,.364,.326)*(.74+.39*sunValue),patina*.58);
  c+=vec3(1.,.792,.415)*smoothstep(.217,.304,tooth+.23*fleck+.26*edge)*(.17+.37*sunValue);
  if(engraving>.5&&reflection<.5)c=giltCut(c,brush.xy,edge,gloss,key,warm,wash);
 }else if(mode<2.5){
  relief=.43;
  c=base*(vec3(.742,.682,.643)+(.356*sunValue+.438*key)*vec3(1.,.91,.73))*(1.+.31*tooth+.22*broad);
  c+=vec3(.469,.245,.051)*key*fres*fres;
 }else if(mode<3.5){
  relief=0.;
  c=base*(1.15+.09*sin(clockTime*6.+world.x*4.));
 }else if(mode<4.5){
  relief=.7;
  float thread=fibre(brush.z);
  c=base*light*(.98+.319*tooth+.165*fleck+.201*broad+.027*thread+loom(brush.xy));
  c+=mix(base,vec3(.92,.73,.45),.34)*(.073*fres*fres+.025*key);
 }else if(mode<5.5||abs(mode-9.)<.2){
  relief=0.;
  vec3 paint=mode<5.5?texture2D(faceMap,st).rgb:texture2D(enemyMap,st).rgb;
  #ifdef CLOSE_PORTRAITS
  if(mode<5.5)paint=resolvePigment(faceMap,st,paint);
  #endif
  #ifdef FACIAL_POSE
  paint=expressionInk(paint,restPoint);
  #endif
  base=mix(base,paint,sat((.51-abs(st.x-.5))*9.));
  c=base*mix(light,vec3(1.045,1.025,1.02),.81)+vec3(.07,.04,.025)*key;
 }else if(mode<6.5){
  relief=.11;
  c=texture2D(queenMap,st).rgb;
  if(engraving>.5&&reflection<.5)c=iconLight(queenMap,st,c,key,pow(gloss,3.));
  c*=mix(light,vec3(1.,.94,.90),.66);c+=.07*max(.0,tooth);
 }else if(mode>11.5){
  vec4 mark=wash-vec4(.5);
  // Stretch the existing pigment sample down the coat or feather shaft.
  // Non-repeating lengths break up the straight grooves on curved muzzles.
  bool coat=mode>15.5&&mode<16.5;
  vec2 grainUV=brush.xy*vec2(3.04,3.86);
  if(coat)grainUV=vec2(2.7*(brush.x+.14*brush.y+.012*mark.x),.24*brush.y);
  vec4 detail=textureGrad(grain,grainUV,dFdx(grainUV),dFdy(grainUV));
  mark=mix(mark,detail-vec4(.5),coat?.82:.55);
  if(mode<12.5){
   relief=.78;c=hideFinish(base,light,brush.xy,mark,fres,key);
  }else if(mode<13.5){
   relief=.66;c=enamelFinish(base,light,mark,fres,gloss,sunValue);
   if(carving>.0&&reflection<.5)c=damascene(c,brush.xy*vec2(14.,10.),vec3(.986,.757,.36),key,.84*carving);
  }else if(mode<14.5){
   relief=.8;c=silk(base,light,brush.xy,mark,fres,key);
  }else if(mode<15.5){
   relief=.83;c=steelFinish(base,light,brush.xy,mark,n,fres,gloss,sunValue);
   if(carving>.0&&reflection<.5)c=damascene(c,brush.xy*vec2(17.,12.),vec3(.755,.875,.94),key,.60*carving);
  }else if(mode<16.5){
   relief=.73;c=furFinish(base,light,brush.xy,mark,fres,key);
   if(coatEnabled&&reflection<.5)c=combCoat(c,base,restPoint,key,fres);
  }else if(mode<17.5){
   relief=.81;c=hornFinish(base,light,brush.xy,mark,fres,key);
  }else{
   relief=.78;c=scaleFinish(base,light,brush.xy,mark,fres,gloss,sunValue);
  }
 }else if(mode>10.5){
  relief=.11;
  c=base*(.84+.21*sin(world.y*10.+clockTime*6.+world.x*45.)+.2*wash.y);
  if(detailTier>.58&&reflection<.5)c=millStream(c,world,wash,abs(n.y),key);
 }else{
  relief=mode>9.5?.11:.84;
  c=base*mix(light,vec3(1.07,1.04,1.),mode>9.5?.6:.18)*(.98+.11*tooth+(mode>9.5?0.:.25*broad+.27*tooth+.49*edge));
 }
 c+=vec3(.98,.671,.269)*(1.-night*.62)*pow(fres,3.)*sunValue*sat(.28+lit)*.58;
 #ifdef PORTRAIT_GLAZE
 if(reflection<.5 && mode>3.5)c=portraitGlaze(c,mode,base,brush.xy,wash,n,fres,key,gloss,lit,world,eye);
 #endif
 if(detailTier>.58&&reflection<.5&&(abs(mode-1.)<.1||abs(mode-8.)<.1)&&
    ((st.x>4.&&st.y>4.)||(st.x<-2.&&st.y<-2.)))
  c=chasedPanel(c,st,wash,col,key,gloss,world,sun,mode<1.5);
${finishLayer} // Roll off sunlit stone before adding spell and lantern light.
 c-=max(c-.73,0.)*.539*relief;
 c+=localLight(n,world,flame,vec3(.65,.27,.055)*beacon,2.4);
 c+=localLight(n,world,spell,energy,2.6);
 c=mix(c,c*vec3(.72,.86,1.04),night*.68);
 #ifdef SENTRY_GAUZE
 // This one transparent batch needs coverage instead of the relief mask.
 // Keep the threads on the moving cape. At distance they average to .715.
 float warp=fibre(restPoint.x*391.+restPoint.y*54.);
 float weft=fibre(restPoint.y*475.+restPoint.z*71.);
 relief=abs(mode-4.)<.1?.715+.09*warp+.085*weft:1.;
 #endif
 // Alpha masks relief in the finishing pass. The mirror needs opacity.
 gl_FragColor=vec4(mist(c,world),reflection>.5?1.:relief);
}
`;var frag=paintSource();var seaVertex=`
uniform mat4 sunMatrix;
varying vec3 p,shadowCoord;
void main(){
 p=(modelMatrix*vec4(position,1.)).xyz;
 shadowCoord=(sunMatrix*vec4(p,1.)).xyz*.5+.5;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`;var seaFragment=(pigment="")=>common+reflectedLight+`
uniform sampler2D mirror,shadowInk;
uniform vec2 viewport;
uniform vec3 eye;
uniform float beacon,unitPixels,engraving;
float curl(float cycle,float thickness){
 float width=max(.00001,fwidth(cycle));
 float d=abs(fract(cycle+.5)-.5);
 float cut=1.-smoothstep(max(.0,thickness-.47*width),thickness+.53*width,d);
 return cut*(1.-smoothstep(.19,.62,width));
}
varying vec3 p,shadowCoord;
float rip(vec2 v,vec2 o){
 float d=length(v-o);
 return max(0.,1.-d)*smoothstep(.79,1.,sin(d*39.-clockTime*4.));
}
void main(){
 vec2 uv=gl_FragCoord.xy/viewport;
 vec2 v=p.xz;
 float t=clockTime;
 vec2 axis=normalize(eye.xz);
 vec2 side=vec2(-axis.y,axis.x);
 vec3 n=texture2D(grain,v*vec2(.135,.102)+vec2(.015*t,-.021*t)).rgb;
 vec3 b=texture2D(grain,v*vec2(.57,.74)+vec2(-.024*t,.041*t)+n.x*.09).rgb;
 // Blue strokes drift with the tide as the camera turns. At low
 // resolution, reuse the small ripples in place of another atlas lookup.
 vec2 flow=v*vec2(.238,.492)+vec2(.016*t,-.072*t)+n.x*.118;
 float chop=unitPixels>0.?(swatch(vec2(0.,1.),flow).g-.279)*1.84:(b.y-.5);
 float swell=sin(v.y*27.4+v.x*3.1+n.x*29.+b.x*9.+t*1.46);
 float wave=swell*.414+sin(v.y*48.+b.x*9.-t*1.6)*.188+(b.g-.5)*.51+chop*.78;
 float ring=rip(v,wake)*.84+rip(v,vec2(-.35,-.32))+rip(v,vec2(1.49,-.29));
 vec2 uvR=clamp(vec2(uv.x,1.-uv.y)+vec2((b.x-.5)*.026+.004*wave,wave*.016+ring*.014+chop*.015)*(1.+tide*.64),.001,.999);
 vec4 reflected=texture2D(mirror,uvR);
 float edge=smoothstep(.02,.22,reflected.a);
 // Narrow horizontal strokes break up the reflection. The sun's shadow
 // map also darkens the water under bridges and along the lee shore.
 float daylight=step(shadowCoord.z-.0004,texture2D(shadowInk,shadowCoord.xy).r);
 float rim=max(abs(shadowCoord.x-.5),abs(shadowCoord.y-.5));
 daylight=mix(daylight,1.,smoothstep(.453,.5,rim));
 vec3 deep=mix(vec3(.012,.061,.084),vec3(.029,.247,.257),smoothstep(.075,.991,n.x+wave*.049));
 deep+=vec3(.023,.026,.021)*b.y+vec3(.093,.193,.173)*chop;
 // Water on the playable squares retains the same reflective highlights.
 // The unplayable reaches carry a different pigment in each catchment.
 float mineral=0.;
 if(climate>.5){
  float brush=smoothstep(.04,.93,n.x+.096*wave);
  if(climate>5.5){
   deep=mix(deepTint,shoalTint,brush)+chop*(shoalTint+.066)*.76;
  }else if(climate<1.5){
   deep=mix(vec3(.034,.091,.092),vec3(.154,.328,.221),brush)+chop*vec3(.26,.26,.158);
  }else if(climate<2.5){
   deep=mix(vec3(.021,.017,.087),vec3(.12,.168,.346),brush)+chop*vec3(.074,.116,.232);
  }else if(climate<3.5){
   deep=mix(vec3(.043,.142,.258),vec3(.196,.574,.719),brush)+vec3(.163,.221,.332)*chop;
  }else if(climate<4.5){
   // The wells beside the lower path remain cool water. The perimeter
   // breaks into heated enamel and plates of cooling volcanic glass.
   float outskirts=max(abs(v.x)*.89,abs(v.y+.21));
   mineral=smoothstep(3.71,4.52,outskirts+n.x*.342);
   deep=mix(deep,vec3(.112,.045,.066)+vec3(.108,.025,.012)*brush,mineral);
  }else{
   deep=mix(vec3(.014,.047,.061),vec3(.064,.285,.289),brush)+vec3(.039,.125,.166)*chop;
  }
 }
 vec3 c=mix(deep,reflected.rgb*vec3(.79,.842,.941)+deep*.29,edge*(.666+.274*chop));
 c*=.649+.351*daylight;
 float trail=exp(-abs(dot(v-flame.xz,side)+wave*.183+chop*.55)*3.25)*smoothstep(-.2,.7,dot(v-flame.xz,axis));
 float sparkle=smoothstep(.283,.657,wave+chop*.743);
 float scum=smoothstep(.107,.336,chop+.284*(b.y-.5));
 float left=exp(-abs(v.x+5.4+sin(v.y*.77))*.793);
 c+=vec3(.127,.305,.301)*(sparkle*.559*max(.1,n.y)+.293*scum)*(.4+.6*daylight);
 c+=vec3(.261,.538,.527)*ring;
 // The water in the atlas is drawn in broken gold contours. Lay paired
 // strokes along the crests in world space with a narrower glint beside
 // each line. Fade by screen footprint to avoid shimmer at low angles.
 if(engraving>.5){
  vec2 q=vec2(v.x*.92-v.y*.241,dot(v,vec2(.195,.97)));
  float eddy=.061*sin(q.x*4.4-1.42*t+2.7*n.x)+.029*sin(q.x*7.7+1.23*t+2.*n.y);
  float course=(q.y+eddy+.11*n.x)*6.13-.27*t+.074*(b.x-.5);
  float line=curl(course,.044);
  float chip=curl(course+.164+.053*n.y,.019);
  float ridge=smoothstep(.22,.62,.34*(n.g-.5)+.37*b.g+.06+.41*chop+.09*swell);
  float relief=(.19+.81*daylight)*(1.-mineral);
  vec3 gleam=mix(vec3(.185,.506,.422),vec3(.94,.517,.148),
                 smoothstep(.16,.64,reflected.r-reflected.b+.62*left+beacon*trail));
  c+=gleam*(line+.51*chip)*ridge*relief*(.65-.29*edge);
  // Curl a broken, finer edge off the leeward side of the main crest.
  // It follows the same flow field and disappears in the distant haze.
  if(detailTier>0.){
   float catchLight=smoothstep(.48,.77,b.b*.51+n.g*.38+chop*.43+.143*swell);
   float fringe=curl(course*2.+.23*b.r-.19*n.b-.076*t,.051);
   float glint=curl(course*3.+.36*b.r-.24*n.g+.077*t,.038);
   float fade=(1.-smoothstep(5.7,13.,length(v)))*smoothstep(90.,217.,unitPixels);
   vec3 silver=mix(vec3(.314,.662,.634),gleam,.59);
   c+=silver*relief*catchLight*fade*(.71-.3*edge)*
      (fringe*min(1.,detailTier)+.88*glint*max(0.,detailTier-1.));
  }
  // Light net below the surface. Keep it out of the dark reflections.
  float webA=sin(q.x*11.+4.7*n.x+.51*t)+sin(8.7*q.y+eddy*10.-.77*t);
  float webB=sin(q.y*13.4-4.1*n.y-.57*t)+sin(q.x*6.2+q.y*3.1+1.3*t);
  float web=1.-smoothstep(.022,.24+fwidth(webA)*.5,min(abs(webA),abs(webB)));
  c+=vec3(.041,.125,.095)*web*(1.-edge)*relief*smoothstep(.33,.86,n.x)*smoothstep(74.,186.,unitPixels);
 }
 float sunStreak=(.687*sparkle+.471*scum)*left*daylight;
 float fireStreak=trail*beacon*(.186+sparkle*1.58+.716*scum);
 // Diffuse the strongest lantern and sun flecks. Preserve the warm core
 // and the reflected building colours beneath it without clipping at white.
 vec3 spec=vec3(1.,.61,.163)*sunStreak+vec3(1.37,.694,.091)*fireStreak;
 float nearBank=1.-smoothstep(5.81,9.32,length(v));
 if(detailTier>0.){
  c=waterGlaze(c,v,vec2(n.r,b.g),chop,edge,daylight,nearBank*(1.-mineral),
   smoothstep(.31,.83,left+beacon*trail),t);
  spec/=1.+nearBank*min(detailTier,1.)*.288*spec.r;
 }
 c+=spec;
 if(climate>3.5&&climate<4.5){
  vec2 q=v*vec2(.762,.894)+.083*(n.xy-.5)+.011*vec2(t,-t);
  float fracture=abs(sin(q.x*4.62+sin(q.y*3.1)+.14*b.y)+cos(q.y*4.3+q.x*.47));
  float vein=(1.-smoothstep(.0,.116,fracture))*(.36+.64*smoothstep(.22,.91,n.x));
  float streak=.19*max(0.,wave)+.069*sin(v.y*2.+t*.88);
  vec3 heat=vec3(.85,.206,.03)*(.43*vein+streak+.029);
  c=mix(c,vec3(.066,.035,.057)+.711*c+heat,mineral*(1.-edge*.59));
 }
 if(climate>5.5){
  // Splintered gold wavelets on lapis. Project from the painted water
  // plane to keep each stroke anchored as the camera orbits the island.
  float bankDistance=length(v*vec2(.82,1.04));
  float whorl=bankDistance*25.3+sin(v.y*1.83+wave*.57+n.x*5.)+.72*t;
  float nib=abs(fract(whorl*.15915)-.5);
  float aa=clamp(fwidth(whorl)*.082,.014,.21);
  float foil=1.-smoothstep(.0,.031+aa,nib);
  float gilding=smoothstep(.535,.82,n.y+.16*b.x+.081*wave);
  if(detailTier>.58){
   // Break the compass rings into short raised strokes in the current.
   // Use the same broad wash as the reflections, never screen-space noise.
   float sweep=dot(v,vec2(.529,3.42))+.916*n.x+.192*swell-.163*t;
   float crest=curl(sweep,.041);
   float turn=smoothstep(.58,.857,detailTier);
   float taper=smoothstep(.289,.671,.613*n.x+.36*b.y+.153*wave);
   foil=mix(foil,crest*taper,.883*turn);
  }
  c+=vec3(.81,.469,.074)*foil*gilding*smoothstep(5.12,7.85,bankDistance)*(.86-.79*edge);
 }
${pigment}
 c+=energy*.47*exp(-length(v-spell.xz)*1.34)*(1.+wave+scum);
 c*=mix(vec3(1.),vec3(.71,.81,1.04),night);
 // Near the far edge a depth sample can cross from water into sky.
 // Fade the contact mask before that edge to avoid a dark horizon line.
 float bank=1.-smoothstep(9.,15.,length(v));
 gl_FragColor=vec4(mist(c,p),bank);
}
`;var finishVertex=`
varying vec2 tex;
void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}
`;var finishFragment=(optical,panel)=>`
varying vec2 tex;
uniform sampler2D picture,sceneDepth;
uniform float hit,focus,unitPixels,depthRange,detailTier;
uniform vec2 pixel;
${panel?.preamble??(optical?lensShader():"")}
${edgeLight}
// Orthographic depth is linear. Opposite samples cancel on inclined faces,
// while concave joints and feet get a short, cool contact shadow.
float hollow(vec2 axis,float radius,float center){
 vec2 offset=axis*radius*pixel;
 vec2 z=vec2(texture2D(sceneDepth,tex+offset).r,texture2D(sceneDepth,tex-offset).r);
 vec2 dz=(center-z)*depthRange;
 float scale=radius/unitPixels;
 vec2 horizon=dz*inversesqrt(dz*dz+scale*scale);
 vec2 near=1.-smoothstep(vec2(.28),vec2(.83),abs(dz));
 return max(0.,dot(horizon,near)-.088);
}
void main(){
 vec2 v=tex*2.-1.;
 float edge=smoothstep(.48,1.,abs(v.y));
 vec4 ink=texture2D(picture,tex);
 vec3 mid=textureLod(picture,tex,1.85).rgb;
 vec3 difference=ink.rgb-mid;
 float inkEdge=dot(abs(difference),vec3(.27,.59,.14));
 vec3 c=stepLight(ink.rgb,inkEdge);
 float grit=fract(52.982*.987*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(unitPixels>0.){
  float center=texture2D(sceneDepth,tex).r;
  float quality=min(1.,detailTier);
  float r=clamp(unitPixels*.114,4.,17.)*mix(.52+.58*grit,.729+.232*grit,quality);
  float radius=mix(2.,clamp(unitPixels*.026,1.86,3.88),quality);
  float a=hollow(vec2(1.,0.),radius,center)+hollow(vec2(0.,1.),radius,center);
  float b=hollow(vec2(.707,.707),r,center)+hollow(vec2(-.707,.707),r,center);
  // Sample the cross at the middle distance as well on high-resolution
  // desktops. Sharing the weight across three radii softens hard corners
  // instead of drawing a fixed outline around the miniature.
  float weight=.171*a+.145*b;
  if(detailTier>.7){
   float midRadius=sqrt(radius*r);
   float middle=hollow(vec2(.383,.924),midRadius,center)+hollow(vec2(-.924,.383),midRadius,center);
   weight=mix(weight,.131*a+.112*b+.093*middle,smoothstep(.7,1.2,detailTier));
  }
  float contact=clamp(weight,0.,.535-.038*quality)*ink.a;
  c*=1.-contact*vec3(1.,.934,.832);
 }
 ${panel?.paint??`
 vec3 halo=textureLod(picture,tex,3.).rgb;
 vec3 wide=textureLod(picture,tex,4.7).rgb;
 // Keep paint and engraving distinct, even on high-density displays.
 // Restore only low-contrast pigment at the edge of a brushstroke.
 // Preserve the existing defocus during cut-ins and the soft outline.
 float detail=min(1.,detailTier);
 float tilt=focus*edge*.66*(1.-detail*.38*(1.-smoothstep(.35,.85,focus)));
 c+=difference*(.12*detail+.074*max(0.,detailTier-1.))*(1.-smoothstep(.052,.173,inkEdge));
 ${optical?"if(lensSpec.y<0.)c=mix(c,mid,tilt);else c=developLens(c,ink.rgb);":"c=mix(c,mid,tilt);"}
 // Diffuse the warm halo into neighbouring shadow while keeping detail
 // inside bright chalk and exposed gilt. The sky and emissive heads carry
 // zero relief and retain their painted colour.
 float chalk=smoothstep(.48,.94,ink.a)*smoothstep(.49,.89,dot(ink.rgb,vec3(.26,.65,.09)));
 float shoulder=chalk*(.47+.53*detail);
 c+=(max(halo-.64,0.)*.29+max(wide-.57,0.)*.18)*(1.-.43*shoulder);
 c-=max(c-.758,0.)*.267*shoulder;
 c=(c-.34)*1.084+.34;
 float l=dot(c,vec3(.26,.65,.09));
 c=mix(vec3(l),c,1.07);
 c*=1.-.18*smoothstep(.21,1.32,dot(v,v));
 c+=vec3(.01,.012,.022);
 // A half-strength grain on dense panels leaves the actual weave and
 // gold leaf visible without stacking a second noisy edge on every fibre.
 c+=(grit-.5)*mix(.024,.012,smoothstep(.58,1.35,detailTier));
 `}
 c=mix(c,c*vec3(.78,.89,1.08)+.07,hit*.65);
 gl_FragColor=vec4(c,1.);
}
`;function paper(){const n=256,r=rng(321802),a=new Uint8Array(n*n*4);const layer=g=>{const f=Array.from({length:g*g},()=>r());return(i,j)=>{const u=i*g/n,v=j*g/n,x=Math.floor(u),y=Math.floor(v),fx=u-x,fy=v-y;const at=(s,t)=>f[t%g*g+s%g];return((1-fx)*at(x,y)+fx*at(x+1,y))*(1-fy)+fy*((1-fx)*at(x,y+1)+fx*at(x+1,y+1))}};const[base,a1,a2,a3,a4]=[5,12,24,64,126].map(layer);for(let i=0;i<n;i++)for(let j=0;j<n;j++){const k=(i*n+j)*4;a[k]=Math.floor((base(j,i)*.56+a1(j,i)*.25+a2(j,i)*.14+a3(j,i)*.05)*255);a[k+1]=Math.floor((a2(j,i)*.21+a3(j,i)*.39+a4(j,i)*.4)*255);a[k+2]=Math.floor(r()*255);a[k+3]=128}const mark=(x,y,v)=>{const k=((Math.round(y)&n-1)*n+(Math.round(x)&n-1))*4+3;a[k]=clamp(a[k]+v,0,255)};for(let i=0;i<32;i++){let x=r(0,n),y=r(0,n),angle=r(0,PI*2);const steps=r(4,17);for(let j=0;j<steps;j++){angle+=r(-.666,.666);const dx=cos(angle),dy=sin(angle),l=r(1,9);for(let p2=0;p2<l;p2++){x+=dx;y+=dy;const k=r(.33,1)*sin(PI*(j+.5)/(steps+.5));mark(x-dy,y+dx,116*k);mark(x,y,-179*k);if(r()<.24)mark(x+dy,y-dx,-116*k)}}}const map=new Da(a,n,n);map.wrapS=map.wrapT=pt;map.generateMipmaps=true;map.minFilter=_t;map.magFilter=wt;map.needsUpdate=true;return map}var tex=async url=>{const map=await new fc().loadAsync(new URL(url,new URL("../shrine/lacquer.mjs",document.baseURI).href).href);map.anisotropy=4;return map};function finePlates(coarse,nav=globalThis.navigator){return!coarse&&!nav?.connection?.saveData&&(nav?.deviceMemory??8)>=4}function paintedPlate(name,fine,load=tex){const compact=()=>load("../v4/art/"+(name==="mara"?"faces/":"")+name+".webp");return fine?load("../v4/art/detail/"+name+".webp").catch(compact):compact()}var orth=()=>new kc(-1,1,1,-1,.1,90);var eyeDistance=27;var pass=()=>new _s(1,1,{depthBuffer:true});function shadowPass(renderer,size,compact=false){const target=pass();target.setSize(size,size);target.depthTexture=new ih(size,size,kt);let verify=compact;if(compact){target.texture.format=qt;target.addEventListener("dispose",()=>{verify=target.texture.format===qt})}function bind(){renderer.setRenderTarget(target);if(!verify)return;const ctx=renderer.getContext();if(ctx.checkFramebufferStatus(ctx.FRAMEBUFFER)!==ctx.FRAMEBUFFER_COMPLETE){if(ctx.isContextLost())return;renderer.setRenderTarget(null);target.dispose();target.texture.format=jt;renderer.setRenderTarget(target)}verify=false}return{target,bind}}var U=value=>({value});function handheldCourtHigh(v3,coarse,{mode,detailed},side){return v3&&coarse&&detailed&&mode==="high"&&side===mobileSize}async function makePaint(canvas,finishLayer=""){const optical=globalThis.document?.documentElement?.dataset?.edition==="v3";const illuminated=globalThis.document?.documentElement?.dataset?.illumination==="v4";const coarse=mobileDisplay(),fine=illuminated&&finePlates(coarse);const gl2=new ua({canvas,alpha:false,antialias:false,powerPreference:"high-performance"});gl2.autoClear=false;gl2.info.autoReset=false;const stage=new la,camera=orth(),lower=orth(),light=orth();const[faceMap,enemyMap,queenMap,atlas,studio,thread,strokes2,pigments]=await Promise.all([illuminated?paintedPlate("mara",fine):tex("art/mara-face.webp"),tex("../art/fen-warden-albedo.webp"),illuminated?paintedPlate("vesna",fine):tex("art/queen.webp"),tex(illuminated?"../v4/art/ground.webp":"../art/glassfen-storybook-materials.webp"),illuminated?import("./part-5AQHVES2.js"):null,illuminated?paintedPlate("brocade",fine):null,illuminated?paintedPlate("brush",fine):null,illuminated?canvas.id==="court"?tex("../v4/art/washes.webp"):paintedPlate("pigments",fine):null]);const surface=pass(),mirror=pass();surface.depthTexture=new ih(1,1,kt);const sm=Math.min(gl2.capabilities.maxTextureSize,2048);const anisotropy=Math.min(16,gl2.capabilities.getMaxAnisotropy());for(const map of[atlas,queenMap,faceMap,enemyMap])map.anisotropy=anisotropy;if(fine&&canvas.id!=="court")faceMap.userData.closePortraits=true;const{target:shadow,bind:bindShadow}=shadowPass(gl2,sm,optical);const depth=new Ol({side:p});const sun=new Bs(-.84,1,.43).normalize();light.position.copy(sun).multiplyScalar(23);light.lookAt(0,0,0);light.left=-9;light.right=9;light.top=9;light.bottom=-9;light.far=45;light.updateProjectionMatrix();light.updateMatrixWorld();const sunMatrix=new ar().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse);const air=new Qr;const u={coatPlate:U(null),coatEnabled:U(false),cuts:U(null),carving:U(0),detailTier:U(0),handheldCourt:U(false),sun:U(sun),eye:U(new Bs),sunMatrix:U(sunMatrix),shadowInk:U(shadow.depthTexture),bias:U(1/sm),deepTint:U(new Bs),shoalTint:U(new Bs),engraving:U(1),climate:U(0),horizon:U(new Bs(.055,.108,.122)),clockTime:U(0),grain:U(paper()),sea:U(0),night:U(0),tide:U(0),veil:U(0),reflection:U(0),flame:U(new Bs(5.49,1.54,2)),beacon:U(1),spell:U(new Bs),energy:U(new Bs),faceMap:U(faceMap),enemyMap:U(enemyMap),queenMap:U(queenMap),atlas:U(atlas),mirror:U(mirror.texture),viewport:U(new Gi),wake:U(new Gi(-50,-50)),sceneDepth:U(surface.depthTexture),unitPixels:U(1),depthRange:U(camera.far-camera.near),picture:U(surface.texture),resolveCorners:U(false),hit:U(0),focus:U(.27),pixel:U(new Gi)};if(optical)Object.assign(u,{lensPlane:U(new Ms),lensFrame:U(new Ms),lensTilt:U(0),lensPrior:U(new Ms),lensHold:U(0),lensSpec:U(new Bs(1,-1,eyeDistance-camera.near)),lensBudget:U(23),lensWide:U(false),lensRim:U(0),lensRimRadius:U(0),lensGuards:U(new Float32Array(3*guardLimit)),lensCount:U(0)});const program=(vertexShader,fragmentShader,rest={})=>new Yn({uniforms:u,vertexShader,fragmentShader,side:p,...rest});if(thread){thread.anisotropy=anisotropy;thread.wrapS=thread.wrapT=yt;u.embroidery=U(thread);if(fine)pigments.anisotropy=Math.min(8,anisotropy);strokes2.anisotropy=Math.min(fine?8:4,anisotropy);strokes2.wrapS=strokes2.wrapT=pt;u.gouache=U(strokes2);u.pigments=U(pigments);finishLayer+=studio.tempera+studio.weave+studio.figurePaint}const brushMap=studio?.paintMap??"";const paint=program((studio?"#define PAINTED_FIGURES\n":"")+vert,brushMap+(thread?"uniform sampler2D embroidery;\nvarying float figure;\nuniform float unitPixels;\n":"")+(finishLayer?paintSource(finishLayer,fine?studio.portraitDetail:""):frag));const water=new Un(new gl(90,90),program(seaVertex,brushMap+seaFragment(studio?.sea)));water.rotation.x=-PI/2;water.renderOrder=3;stage.add(water);const finish=new la,fCam=orth();const quad=new Un(new gl(2,2),program(finishVertex,finishFragment(optical,studio?.panel),{depthTest:false,depthWrite:false}));quad.frustumCulled=false;finish.add(quad);surface.samples=2;surface.texture.generateMipmaps=true;surface.texture.minFilter=_t;const context=gl2.getContext();const limit=Math.min(gl2.capabilities.maxTextureSize,context.getParameter(context.MAX_RENDERBUFFER_SIZE),...context.getParameter(context.MAX_VIEWPORT_DIMS));let w=0,h=0,last=null;function resize(width,height,quality=1,mode="auto"){const setting=rasterSize(width,height,{ratio:window.devicePixelRatio,coarse,mode,scale:quality,limit});const{x,y,detailed,samples}=setting;u.resolveCorners.value=detailed&&samples===0;u.carving.value=carvingStrength(setting,coarse);u.detailTier.value=surfaceDetail(setting,coarse);const side=engravingPlate(setting,coarse,limit,u.detailTier.value);u.handheldCourt.value=handheldCourtHigh(optical,coarse,setting,side);u.coatEnabled.value=optical&&detailed&&limit>=coatSize&&(setting.mode==="high"||!coarse&&setting.mode==="auto"&&u.detailTier.value>.58);if(!u.coatEnabled.value&&u.coatPlate.value&&(coarse||setting.mode!=="auto")){u.coatPlate.value.dispose();u.coatPlate.value=null}if(u.coatEnabled.value&&!u.coatPlate.value){const fur=new Da(coatPlate(),coatSize,coatSize,qt);fur.wrapS=fur.wrapT=pt;fur.generateMipmaps=true;fur.minFilter=_t;fur.magFilter=wt;fur.anisotropy=Math.min(4,anisotropy);fur.needsUpdate=true;u.coatPlate.value=fur}u.engraving.value=detailed&&(!coarse||side)?1:0;if(!side&&u.cuts.value&&!detailed&&mode!=="auto"){u.cuts.value.dispose();u.cuts.value=null}if(side&&(!u.cuts.value||u.cuts.value.image.width<side||last?.mode!==setting.mode&&u.cuts.value.image.width>side)){u.cuts.value?.dispose();const cuts=new Da(engrave(side),side,side);cuts.wrapS=cuts.wrapT=pt;cuts.generateMipmaps=true;cuts.minFilter=_t;cuts.magFilter=wt;cuts.anisotropy=Math.min(8,anisotropy);cuts.needsUpdate=true;u.cuts.value=cuts}if(w===width&&h===height&&last?.x===x&&last?.y===y&&last.detailed===detailed&&last.samples===samples&&last.mode===setting.mode)return;w=width;h=height;const resolve=detailed||optical;if(last&&(surface.resolveDepthBuffer!==resolve||surface.samples!==samples))surface.dispose();surface.resolveDepthBuffer=resolve;surface.samples=samples;last=setting;gl2.setSize(x,y,false);const high=detailed&&!coarse&&setting.mode==="high";const size=high&&x*y>29e5?Math.min(limit,3072):detailed?sm:Math.min(sm,1024);shadow.setSize(size,size);u.bias.value=1/size;const scale=high?Math.min(.68,Math.sqrt(31e5/(x*y))):detailed?Math.min(.46,Math.sqrt(15e5/(x*y))):.32;surface.setSize(x,y);mirror.setSize(Math.ceil(x*scale),Math.ceil(y*scale));lastStamp="";lastShadow=-1;u.viewport.value.set(x,y);u.pixel.value.set(1/x,1/y)}function place(cam,look,span,yaw,pitch){const dir=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];cam.position.set(...add(look,mul(dir,eyeDistance)));cam.lookAt(...look);cam.left=-span/2;cam.right=span/2;cam.top=span*h/w/2;cam.bottom=-cam.top;cam.updateProjectionMatrix();cam.updateMatrixWorld();u.eye.value.set(...dir)}function project(p2){const v=new Bs(...p2).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);return[(v.x+1)*w*.5,(1-v.y)*h*.5,v.z]}const hidden=new ra;stage.add(hidden);const solids=new ra;stage.add(solids);const actors=new ra;stage.add(actors);const illumination=studio?.workshop({hidden,camera,actors,paint,u});let lastStamp="",lastReflection=-1,lastShadow=-1,marked=false,packed=false;const remember=portraitFrames(paint,frame=>{if(!context.isContextLost?.())draw({...frame,redraw:true})});function draw(frame){const{look,span,yaw,pitch,time,moving=false,redraw=false,focusBand}=frame;if(!marked&&u.detailTier.value>.58&&solids.children.length){markFacings(solids,paint);marked=true}if(optical&&!packed){packPaintedMeshes(solids,paint,marked||coarse);packPaintedMeshes(actors,paint,true);packed=true}gl2.info.reset();const level=u.sea.value;water.position.y=level;u.clockTime.value=time;u.unitPixels.value=last?.detailed?u.viewport.value.x/span:0;if(u.lensSpec){u.lensSpec.value.y=focusBand===void 0?-1:0;if(focusBand){const{plane,radius,feather,guards}=focusBand;u.lensWide.value=!!focusBand.wide;u.lensRim.value=focusBand.rim||0;u.lensBudget.value=!last.detailed?5:coarse&&last.mode!=="high"||last.mode==="balanced"?8:coarse?12:23;u.lensPlane.value.fromArray(plane);u.lensHold.value=focusBand.hold||0;if(focusBand.prior)u.lensPrior.value.fromArray(focusBand.prior);u.lensFrame.value.set(span,span*h/w,cos(pitch),sin(pitch));u.lensTilt.value=focusBand.tilt??0;const open=studio?.aperture??aperture;u.lensRimRadius.value=focusBand.rim?open(focusBand.rimRadius,last,coarse,true):0;u.lensSpec.value.set(feather,open(radius,last,coarse,focusBand.wide),eyeDistance-camera.near);u.lensCount.value=guards.length/3;if(guards.length)u.lensGuards.value.set(guards)}}const stamp=[...look,span,yaw,pitch,level].map(x=>x.toFixed(4)).join("_");hidden.visible=false;water.visible=false;gl2.setClearColor(0,0);if(lastShadow<0||moving||redraw||time-lastShadow>.24){stage.overrideMaterial=depth;bindShadow();gl2.clear();gl2.render(stage,light);stage.overrideMaterial=null;lastShadow=time}if(stamp!==lastStamp||redraw||moving||time-lastReflection>.28){place(lower,[look[0],2*level-look[1],look[2]],span,yaw,-pitch);u.reflection.value=1;gl2.setRenderTarget(mirror);gl2.clear();gl2.render(stage,lower);u.reflection.value=0;lastStamp=stamp;lastReflection=time}place(camera,look,span,yaw,pitch);illumination?.frame();hidden.visible=true;water.visible=true;const n=u.night.value,v=u.veil.value;if(u.climate.value)air.setRGB(...u.horizon.value.toArray()).addScalar(.32*v);else air.setRGB(.055+.055*n+.32*v,.108+.072*n+.33*v,.122+.158*n+.32*v);gl2.setRenderTarget(surface);gl2.setClearColor(air,1);gl2.clear();gl2.render(stage,camera);gl2.setRenderTarget(null);gl2.clear();gl2.render(finish,fCam);frame.afterDraw?.();remember(frame)}return{gl:gl2,stage,paint,actors,solids,hidden,camera,place,water,u,resize,draw,project,illumination}}export{makePaint};
