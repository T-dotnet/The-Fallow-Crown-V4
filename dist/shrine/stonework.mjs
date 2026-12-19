// Surface detail belongs to the mesh and survives a pan, camera orbit or a
// mirrored reflection. Use a second rotated and a third fine paint frequency.
// Fade sharp cuts at grazing angles using their projected footprint.
export const stonework=`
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
`;

// The two rivers have different currents and shores. This shared brush
// adds a cobalt trough with a narrow lip of light, taking its direction,
// reflected colour and drift from the river being drawn. No new maps.
export const reflectedLight=`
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
`;
