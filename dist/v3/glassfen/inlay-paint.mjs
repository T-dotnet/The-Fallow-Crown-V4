// Linear pigments for the shared paint pass. Compose in premultiplied
// alpha so fine gold stays crisp over both dark water and bright marble.
const paint=`
 varying vec2 v;
 uniform float clock,resolution;
 const vec3 ink=vec3(.013,.048,.064);
 const vec3 gold=vec3(1.,.639,.142);
 const vec3 leaf=vec3(1.,.93,.634);
 const vec3 wine=vec3(.212,.016,.031);
 const vec3 red=vec3(1.,.105,.056);
 const vec3 coral=vec3(1.,.396,.156);
 vec4 layer=vec4(0.);
 void lay(vec3 c,float opacity){
  layer=mix(layer,vec4(c,1.),clamp(opacity,0.,1.));
 }
 float line(float d,float r,float pixel){
  float aa=max(.003,.58*pixel);
  return (1.-smoothstep(max(0.,r-aa),r+aa,abs(d)))*min(1.,r/aa);
 }
 float fill(float d,float pixel){
  float aa=max(.003,.54*pixel);
  return 1.-smoothstep(-aa,aa,d);
 }`;

export const tileVertex=`
 attribute vec4 marks,frontier;
 attribute vec3 tone;
 varying vec4 tag,sides;
 varying vec3 pigment;
 varying vec2 v;
 void main(){
  v=uv;tag=marks;sides=frontier;pigment=tone;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;

export const tileFragment=paint+`
 varying vec4 tag,sides;
 varying vec3 pigment;
 bool bit(float n,float unit){return mod(floor(n/unit+.001),2.)>.5;}
 void main(){
  vec2 q=abs(v);
  float hi=max(q.x,q.y),lo=min(q.x,q.y);
  float edge=max(hi,(q.x+q.y+.16)*.5);
  float pixel=clamp(fwidth(edge),.003,.205);
  float foot=clamp(max(fwidth(v.x),fwidth(v.y)),.004,.238);
  float tiny=smoothstep(.065,.16,foot*resolution);
  float radius=length(v);
  float ringPx=clamp(fwidth(radius),.005,.215);
  float pulse=.5+.5*sin(clock*2.24);
  bool self=bit(tag.x,1.),focus=bit(tag.x,2.),shrine=bit(tag.x,4.);
  bool threat=bit(tag.y,1.),legal=bit(tag.y,2.),enemy=bit(tag.y,4.);
  bool impact=bit(tag.y,8.),harm=bit(tag.y,16.),repair=bit(tag.y,32.);
  bool path=tag.w>.5,splash=bit(tag.y,64.);
  float rail=edge-.939;
  float field=fill(rail,pixel);
  vec3 tone=harm?red:pigment;
  if(legal||impact){
   // The bright edge ends at a cliff or an unavailable tile. Interior
   // seams are still continuous, even at a phone's overview scale.
   float left=v.x<0.?sides.x:sides.y;
   float front=v.y<0.?sides.z:sides.w;
   float border=mix(front,left,smoothstep(-.084,.084,q.x-q.y));
   float ends=smoothstep(.515,.774,lo);
   float width=.012+.014*border+(.193+.151*border+.045*tiny)*pixel*resolution;
   float dim=impact?1.:.744+.222*border+.034*tiny;
   float wash=impact?.36+.093*pulse:.176+.114*tiny;
   lay(mix(ink,tone,.538),field*(wash+.083*edge*edge));
   if(splash){
    float bevel=smoothstep(.504,.889,edge);
    lay(mix(tone,leaf,.155*bevel),field*(.207+.227*bevel+.06*pulse));
   }
   float r=rail+.015*border;
   float gap=repair?smoothstep(.127,.248,abs(fract(lo*3.+.25)-.5)):1.;
   lay(ink,gap*dim*line(r,width+.018+.221*pixel,pixel));
   lay(mix(tone,leaf,.347*ends+.118*border),gap*dim*line(r,width,pixel));
   if(impact){
    lay(leaf,(.66+.18*pulse)*border*line(r+.092,.014+.207*pixel,pixel));
   }
  }else if(!enemy){
   lay(ink,.275*line(rail,.011+.092*pixel,pixel));
  }
  // Narrow inward-facing vermilion pennants are distinct from the
  // attack halo. A second attack deepens the hatching, never the icon.
  if(threat||harm){
   float danger=(tag.z>1.5||harm)?1.:.56;
   float band=legal||impact?.74:.846;
   float hook=edge-band;
   float ends=smoothstep(.299,.506,lo);
   float w=.035+.244*pixel;
   float stripe=abs(fract((v.x-v.y)*1.78)-.5);
   float hatch=1.-smoothstep(.021,.132+.45*foot,stripe);
   float veil=legal||impact?1.-smoothstep(.761,.901,edge):field;
   lay(wine,veil*(.128+.092*danger+.163*hatch*danger)*(splash?.44:1.));
   lay(wine,ends*line(hook,w+.048,pixel));
   lay(mix(red,coral,.23),ends*line(hook,w,pixel));
   float pen=max(q.y-band-.014,band-.267-.048*tiny+1.8*abs(q.x-.396)-q.y);
   lay(wine,fill(pen-.044,foot));
   lay(mix(red,coral,smoothstep(.57,.873,q.y)),fill(pen,foot));
  }
  // Gold fittings at the rune and beacon survive a movement wash.
  if(shrine&&!self){
   float fret=max(edge-.869,.646-lo);
   lay(ink,fill(fret-.018,foot));
   lay(gold,fill(fret+.018,foot));
   lay(leaf,line(edge-.79,.018+.126*pixel,pixel)*smoothstep(.614,.713,lo));
  }
  // The fighter stands in an unbroken band. Hostile locks are cut
  // into four tapered arcs, so colour is never the only distinction.
  if(self||enemy){
   float band=radius-(enemy?.734+.014*pulse:.613);
   float w=.044+.212*ringPx*resolution;
   float split=enemy?smoothstep(.027,.167,lo):1.;
   lay(ink,split*line(band,w+.03+.237*ringPx,ringPx));
   lay(enemy?red:gold,split*line(band,w,ringPx));
   lay(enemy?coral:leaf,split*line(band+.023,.015+.123*ringPx,ringPx));
   if(enemy){
    float barb=max(.491+1.97*lo-hi,hi-.855);
    lay(wine,fill(barb-.068,foot));
    lay(leaf,fill(barb-.022,foot));
    lay(red,fill(barb+.024,foot));
   }
  }
  if(focus){
   float width=.037+.214*pixel;
   vec3 bright=legal||enemy?leaf:vec3(.54,.631,.662);
   lay(ink,line(rail+.036,width+.034,pixel));
   lay(bright,line(rail+.036,width,pixel));
   if(legal||enemy){
    float band=radius-(path?.665:.591);
    float cut=smoothstep(.038,.185,abs(q.x-q.y));
    lay(ink,cut*line(band,.059+.214*ringPx,ringPx));
    lay(mix(gold,leaf,.48+.313*pulse),cut*line(band,.03+.162*ringPx,ringPx));
    float jewel=abs(hi-.719)+1.37*lo;
    lay(ink,fill(jewel-.176,foot));
    lay(leaf,fill(jewel-.128,foot));
    lay(gold,fill(jewel-.073,foot));
   }
  }
  gl_FragColor=layer;
 }`;

export const routeVertex=`
 attribute vec4 course;
 attribute float lip;
 varying vec4 dirs;
 varying vec2 v;
 void main(){
  v=uv;dirs=course;
  // At a drop the far side of the curb can hide the short vertical
  // stroke. Move its depth up to the lip, keeping the projection fixed.
  vec4 p=modelViewMatrix*vec4(position,1.);
  p.z+=min(1.2,lip/max(.28,abs(viewMatrix[1][2])));
  gl_Position=projectionMatrix*p;
 }`;

export const routeFragment=paint+`
 varying vec4 dirs;
 void main(){
  vec2 a=dirs.xy,b=dirs.zw;
  bool start=dot(a,a)<.5,stop=dot(b,b)<.5;
  vec2 along=stop?a:b;
  float x=dot(v,along),y=abs(dot(v,vec2(-along.y,along.x)));
  float d=y;
  if(start)d=max(d,.371-x);
  else if(stop)d=max(d,x-.131);
  else if(dot(a,b)<.5){
   // A small radius makes one continuous brass fillet at a turn.
   vec2 t=vec2(dot(v,a),dot(v,b));
   vec2 r=t+vec2(.349,-.349);
   d=r.x<0.?abs(t.y):r.y>0.?abs(t.x):abs(length(r)-.349);
  }
  float aa=clamp(fwidth(d),.006,.235);
  float w=clamp(.039+.298*aa*resolution,.043,.144);
  lay(ink,line(d,w+.051+.258*aa,aa));
  lay(gold,line(d,w+.012,aa));
  lay(leaf,line(d,w*.672,aa));
  if(stop){
   float head=max(x+1.65*y-.421,.083-.665*y-x);
   float px=clamp(fwidth(head),.006,.242);
   lay(ink,fill(head-.098,px));
   lay(gold,fill(head-.03,px));
   lay(leaf,fill(head+.039,px));
  }
  gl_FragColor=layer;
 }`;
