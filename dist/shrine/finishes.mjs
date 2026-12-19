// Measure the actual drawing buffer, which can differ from the CSS
// viewport on Retina screens. Back off as Auto reduces resolution.
export function carvingStrength({x,y,mode,detailed},coarse){
 if(!detailed||!(mode==='high'||mode==='auto'))return 0;
 if(coarse)return mode==='high'?.32:0;
 const minimum=mode==='high'?.37:0;
 return Math.max(minimum,Math.min(1,(x*y-1920000)/980000));
}

// Punched sheet brass, translucent glaze and fabric grain. Coordinates are
// taken before rig transforms, so tool marks stay put as a weapon turns.
// Each band fades before its period drops below two device pixels.
export const finishes=`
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
 // Strand bundles follow the length of the limb. Two frequencies keep the
 // undercoat soft even after the finer outer hairs filter away.
 float groom=p.x+.13*p.y+.0042*brushMark.x;
 float barb=fibre(groom*867.+brushMark.y*1.41);
 float tufts=fibre(groom*346.+brushMark.y*.4);
 float breaks=clamp(.53+1.24*brushMark.y+.6*brushMark.z,0.,1.);
 vec3 under=dye*lighting*(.97+.54*brushMark.x+.29*brushMark.y+.19*brushMark.z+.27*brushMark.w);
 under+=dye*(.13*barb+.19*tufts)*(.32+.68*breaks);
 vec3 tips=mix(dye,vec3(.923,.759,.518),.44);
 if(detailTier>.58){
  // Pale guard hairs bend over small clumps of darker undercoat.
  float curl=groom+.003*sin(40.*p.y+brushMark.x*2.);
  float locks=fibre(curl*194.+brushMark.w);
  under*=1.+fineCloth()*.094*locks;
  if(detailTier>1.){
   float hairs=fibre(curl*1111.+brushMark.z*1.8);
   under+=tips*(detailTier-1.)*.116*hairs*breaks*(.61+.39*locks);
  }
 }
 return under+tips*rim*rim*(.17+.28*bright)*(.58+.61*breaks+.28*barb);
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
`;
