import {STONE,METAL,GLAZE} from './forge.mjs';

// The first three roads leave many architectural panels unmarked. Use
// their blank Forge UVs, including the tapered faces of the onion roofs.
// Varda's existing negative pairs encode the same lengths in 64ths.
// Positive values above four leave the portrait and paving ranges clear.
export function markFacings(solids,paint){
 solids.traverse(mesh=>{
  if(!mesh.isMesh||mesh.material!==paint||mesh.geometry.index)return;
  const {position,surface,uv}=mesh.geometry.attributes;
  if(!position||!surface||!uv)return;
  const p=position.array,t=surface.array;
  let dirty=false;
  for(let i=0;i+5<t.length;i+=3){
   const tag=t[i],a=i*3;
   if((tag!==STONE&&tag!==METAL&&tag!==GLAZE)||tag!==t[i+3])continue;
   // Two triangles ABC, ACD. Skip painted faces and fans.
   if(p[a]!==p[a+9]||p[a+1]!==p[a+10]||p[a+2]!==p[a+11]||
      p[a+6]!==p[a+12]||p[a+7]!==p[a+13]||p[a+8]!==p[a+14])continue;
   const start=i;i+=3;
   let blank=true;
   for(let j=start*2;j<start*2+12;j++)if(uv.array[j]!==0){blank=false;break}
   if(!blank)continue;
   const x=p[a+3]-p[a],y=p[a+4]-p[a+1],z=p[a+5]-p[a+2];
   const u=p[a+6]-p[a+15],v=p[a+7]-p[a+16],w=p[a+8]-p[a+17];
   const ab=x*x+y*y+z*z,dc=u*u+v*v+w*w,dot=x*u+y*v+z*w;
   if(Math.min(ab,dc)<.0025||dot<=0||dot*dot<.97*ab*dc)continue;
   // Measure at the midpoint of a tapered cap. Exclude skinny wire and
   // oblique shards where a rectangular stamp would fold back on itself.
   const h=p[a+15]-p[a]+.5*(u-x),j=p[a+16]-p[a+1]+.5*(v-y),k=p[a+17]-p[a+2]+.5*(w-z);
   const run=h*h+j*j+k*k,cross=x*h+y*j+z*k;
   if(run<.0025||Math.max(ab,run)<.013||cross*cross>.11*ab*run)continue;
   const s=4.0625+Math.round(32*(Math.sqrt(ab)+Math.sqrt(dc))),r=4.0625+Math.round(64*Math.sqrt(run));
   uv.setXY(start,s,r);uv.setXY(start+1,s+.875,r);uv.setXY(start+2,s+.875,r+.875);
   uv.setXY(start+3,s,r);uv.setXY(start+4,s+.875,r+.875);uv.setXY(start+5,s,r+.875);
   dirty=true;
  }
  if(dirty)uv.needsUpdate=true;
 });
}

// No new maps. The brush is the one already filtered for this facet.
// Use a metric cutter, so the detail fades below the size of a pixel
// even on the foreshortened side of a drum or stair.
export const iconWork=`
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
`;
