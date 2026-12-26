import {enemyPlate,etchedFinish} from '../../v5/foes/etching.mjs';
import {hasGraphicsChoice,v4bPaint} from '../../v5/graphics.mjs';
import {ShaderMaterial} from '../../shrine/vendor/three.module.min.js';
import {GLAZE,FUR} from '../../shrine/forge.mjs';

// Relief for close views of the finished miniatures. It works over the
// existing pigments, in unposed coordinates, so no mark swims as she moves.
// Each layer fades before it gets finer than the pixels that draw it.
const helpers=`
float reliefHash(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float reliefNoise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(reliefHash(i),reliefHash(i+vec3(1.,0.,0.)),f.x),mix(reliefHash(i+vec3(0.,1.,0.)),reliefHash(i+vec3(1.,1.,0.)),f.x),f.y),
  mix(mix(reliefHash(i+vec3(0.,0.,1.)),reliefHash(i+vec3(1.,0.,1.)),f.x),mix(reliefHash(i+vec3(0.,1.,1.)),reliefHash(i+vec3(1.,1.,1.)),f.x),f.y),f.z);
}
// Distance between the two closest pores: a pebbled hide.
float reliefPebble(vec3 p){
 vec3 i=floor(p),f=fract(p);float a=9.,b=9.;
 vec3 near=step(.5,f)*2.-1.;
 for(int x=0;x<2;x++)for(int y=0;y<2;y++)for(int z=0;z<2;z++){
  vec3 g=vec3(float(x),float(y),float(z))*near,h=i+g;
  vec3 o=vec3(reliefHash(h),reliefHash(h+7.3),reliefHash(h+13.7));
  float d=length(g+.5+.62*(o-.5)-f);
  if(d<a){b=a;a=d;}else if(d<b)b=d;
 }
 return smoothstep(.02,.34,b-a);
}
// Height of the finish in rig units. Sampling this a pixel to either side
// gives a clean slope; differencing the result would show 2 by 2 blocks.
float reliefHeight(vec3 p,vec2 b,vec2 s,bool chart,vec3 fade){
 float fine=fade.x,medium=fade.y,threads=fade.z;
 if(abs(mode-12.)<.25)return (fine>0.?.0006*reliefPebble(p*215.)*fine:0.)+.0022*reliefNoise(p*vec3(46.,155.,46.)+reliefNoise(p*21.)*3.)*medium;
 if(abs(mode-15.)<.25)return .0024*(reliefNoise(p*76.)+.4*reliefNoise(p*160.))*medium;
 if(abs(mode-1.)<.25)return .0013*reliefNoise(p*118.)*medium+.0005*reliefNoise(p*260.)*fine;
 if(abs(mode-13.)<.25)return .0007*reliefNoise(p*67.)*medium;
 if(abs(mode-4.)<.25){
  vec2 w=b*760.;
  return (.0005*(.5+.5*sin(w.x+w.y))+.00025*sin(w.x*.5-w.y*1.5))*threads+.0019*reliefNoise(p*67.)*medium;
 }
 if(abs(mode-14.)<.25){
  vec2 uv=chart?s-vec2(8.,0.):b*1.21,w=chart?uv*vec2(610.,980.):b*820.;
  float gilded=smoothstep(.21,.66,texture2D(embroidery,uv).g);
  return .0017*gilded*medium+mix(.0003*sin(w.y),.0003*sin(w.x*1.4+w.y*.6),gilded)*threads;
 }
 if((abs(mode-8.)<.25||abs(mode-16.)<.25)&&s.y<0.){
  float u=s.x,v=-s.y;
  return .0024*reliefNoise(vec3(u*2.1,v*.21,1.))*medium+.0021*reliefNoise(vec3(u*8.5+.6*sin(v*.8),v*.19,5.))*medium+.0009*reliefNoise(vec3(u*21.+.9*sin(v*.6),v*.14,9.))*fine;
 }
 /* beast */
 return 0.;
}
`;
const layer=`
 if(figure>.5&&reflection<.5){
  vec3 rp=restPoint;
  float foot=max(length(dFdx(rp)),length(dFdy(rp)));
  float fine=1.-smoothstep(.0011,.0034,foot),medium=1.-smoothstep(.0035,.011,foot);
  float weaveFine=1.-smoothstep(.0009,.0029,foot),shine=0.,depth=0.;
  vec3 glaze=vec3(1.),sheen=vec3(1.,.86,.62);
  float cloud=reliefNoise(rp*21.),mottle=reliefNoise(rp*67.);
  if(abs(mode-12.)<.25){
   float pebble=fine>0.?reliefPebble(rp*215.):.7;
   float scuff=smoothstep(.56,.8,.6*cloud+.52*mottle)*medium;
   glaze=mix(vec3(1.),vec3(.72,.64,.66),(1.-pebble)*.38*fine);
   glaze*=mix(vec3(.84,.79,.82),vec3(1.12,1.09,1.02),cloud);
   c=mix(c,c*vec3(1.42,1.34,1.2)+vec3(.075,.045,.02),scuff*.62);
   shine=.21;depth=1.;
  }else if(abs(mode-15.)<.25){
   vec3 q=rp+.012*cloud;
   float scratch=smoothstep(.83,.97,reliefNoise(vec3((q.x+q.y*.45)*890.,(q.y-q.x*.45)*34.,q.z*60.)));
   // A little temper colour, from straw to violet, breaks up the blue.
   glaze=mix(vec3(.80,.86,1.03),vec3(1.16,1.07,1.),smoothstep(.2,.8,.62*cloud+.38*mottle));
   c+=vec3(.31,.36,.41)*scratch*fine*(.25+.6*key);
   sheen=vec3(.74,.88,1.);shine=.5;depth=1.1;
  }else if(abs(mode-1.)<.25){
   float pit=reliefNoise(rp*260.);
   float worn=smoothstep(.6,.86,.55*mottle+.55*pit)*fine;
   glaze=mix(vec3(1.05,1.02,.97),vec3(.71,.49,.36),worn*.62);
   glaze*=.9+.2*cloud;
   sheen=vec3(1.,.87,.55);shine=.55;depth=.9;
  }else if(abs(mode-13.)<.25){
   sheen=vec3(.92,1.,.97);shine=.6;depth=.7;
   glaze=mix(vec3(.84,.88,.96),vec3(1.1),mottle);
  }else if(abs(mode-4.)<.25){
   vec2 w=brush.xy*760.;
   float twill=.5+.5*sin(w.x+w.y);
   float slub=reliefNoise(vec3(brush.x*900.,brush.y*70.,3.));
   glaze=mix(vec3(1.),vec3(.8,.77,.83)+.34*twill,.72*weaveFine)*(.9+.2*slub*fine+.1*(1.-fine));
   shine=.09;depth=.95;
  }else if(abs(mode-14.)<.25){
   vec2 uv=st.x>=8.?st-vec2(8.,0.):brush.xy*1.21;
   float gilded=smoothstep(.21,.66,texture2D(embroidery,uv).g);
   vec2 w=st.x>=8.?uv*vec2(610.,980.):brush.xy*820.;
   float satin_=.5+.5*sin(w.x*1.4+w.y*.6),warp_=.5+.5*sin(w.y);
   glaze=mix(vec3(1.),vec3(.79)+.38*mix(warp_,satin_,gilded),.7*weaveFine);
   // Shaded velvet between couched gold.
   glaze*=mix(mix(vec3(.82,.72,.80),vec3(1.05),cloud),vec3(1.1,1.06,.96),gilded);
   shine=.08+.4*gilded;depth=1.;
  }else if((abs(mode-8.)<.25||abs(mode-16.)<.25)&&st.y<0.){
   float u=st.x,v=-st.y;
   float lock=reliefNoise(vec3(u*2.1,v*.21,1.)),strand=reliefNoise(vec3(u*8.5+.6*sin(v*.8),v*.19,5.)),hairline=reliefNoise(vec3(u*21.+.9*sin(v*.6),v*.14,9.));
   float tone_=.45*lock+.34*strand*medium+.21*hairline*fine+.17*(1.-medium)+.1*(1.-fine);
   glaze=mix(vec3(.55,.44,.45),vec3(1.4,1.36,1.27),smoothstep(.2,.8,tone_));
   sheen=vec3(1.,.69,.38);shine=.3;depth=1.;
  }
  /* beast */
  if(depth>0.){
   // Tilt the light across the relief without changing the silhouette.
   vec3 px=dFdx(world),py=dFdy(world),r1=cross(py,n),r2=cross(n,px);
   float det=dot(px,r1);
   vec3 fades=vec3(fine,medium,weaveFine),dx=dFdx(rp),dy=dFdy(rp);
   bool chart=st.x>=8.;
   float h0=reliefHeight(rp,brush.xy,st,chart,fades);
   float hx=reliefHeight(rp+dx,brush.xy+dFdx(brush.xy),st+dFdx(st),chart,fades)-h0;
   float hy=reliefHeight(rp+dy,brush.xy+dFdy(brush.xy),st+dFdy(st),chart,fades)-h0;
   vec3 grad=sign(det)*(hx*r1+hy*r2);
   vec3 nb=normalize(abs(det)*n-grad*1.35+n*1.e-12);
   float turn=clamp(dot(nb,sun)-lit,-.7,.7);
   float ambient=clamp(dot(nb-n,vec3(-.35,.8,.45)),-.6,.6);
   c*=glaze*(1.+depth*(.72*turn*(.4+.6*sunValue)+.3*ambient));
   float spark=pow(sat(dot(nb,normalize(sun+eye))),26.);
   c+=sheen*spark*shine*(.16+.84*sunValue);
  }
 }
`;
// Hide, horn and scale, for the beasts and their riders.
const beastHeight=`
 if(abs(mode-17.)<.25)return .0011*reliefNoise(p*52.)*medium+.00042*reliefNoise(p*vec3(210.,44.,210.))*fine;
 if(abs(mode)<.25)return .0011*reliefNoise(p*52.)*medium+.0009*reliefPebble(p*128.)*fine+.0005*reliefNoise(p*vec3(210.,60.,210.))*fine;
 if(abs(mode-16.)<.25)return .0016*reliefNoise(vec3(p.x*150.,p.y*34.+reliefNoise(p*30.)*2.,p.z*60.))*medium+.0008*reliefNoise(vec3(p.x*330.,p.y*70.,p.z*130.))*fine;
 if(abs(mode-18.)<.25)return .0012*reliefPebble(p*96.)*medium;
`;
const beastLayer=`
  else if(abs(mode-17.)<.25){
   glaze=mix(vec3(.84,.78,.71),vec3(1.13,1.11,1.07),.65*cloud+.35*mottle);
   sheen=vec3(1.,.92,.8);shine=.2;depth=.85;
  }else if(abs(mode)<.25){
   float grain=reliefPebble(rp*128.),streak=reliefNoise(rp*vec3(210.,60.,210.));
   glaze=mix(vec3(.80,.77,.84),vec3(1.16,1.11,1.05),.6*cloud+.4*mottle)*mix(1.,.78+.34*grain,.6*fine)*(.93+.14*streak*fine);
   sheen=vec3(1.,.9,.74);shine=.17;depth=1.;
  }else if(abs(mode-16.)<.25){
   float tuft=reliefNoise(vec3(rp.x*150.,rp.y*34.+reliefNoise(rp*30.)*2.,rp.z*60.));
   glaze=mix(vec3(.70,.74,.84),vec3(1.22,1.21,1.17),.55*tuft+.45*cloud);
   sheen=vec3(.86,.93,1.);shine=.12;depth=1.;
  }else if(abs(mode-18.)<.25){
   glaze=vec3(.72)+.44*mix(.6,reliefPebble(rp*96.),medium);
   sheen=vec3(.8,1.,.95);shine=.42;depth=.9;
  }
`;
const marker='// Roll off sunlit stone';
const made=new WeakMap();
// `grain` is the size of the surface: a giant wears a coarser hide.
function finish(base,beast,grain=1){
 const kept=made.get(base)||{},key=beast+grain;
 if(kept[key])return kept[key];
 const source=base.fragmentShader;
 if(!source?.includes(marker)||!source.includes('void main(){')||!source.includes('varying float figure'))return base;
 let lay=layer,relief=helpers;
 if(hasGraphicsChoice()){
  base.uniforms.v4bPaint=v4bPaint;
  relief='uniform bool v4bPaint;\n'+relief;
  lay='if(!v4bPaint){'+lay+'}';
 }
 if(beast){
  const etched=hasGraphicsChoice();
  if(etched){
   base.uniforms.enemyEtching??={value:enemyPlate()};
   relief='uniform sampler2D enemyEtching;\n'+relief;
  }
  relief=relief.replace('/* beast */',beastHeight);
  lay=lay.replace('/* beast */',beastLayer+(etched?etchedFinish:'')+(base.userData?.beastFinish||''));
  // Silver pelts and plumage take a cold shade, where a head of hair is warm.
  if(beast==='cold')lay=lay.replace('vec3(.55,.44,.45),vec3(1.4,1.36,1.27)','vec3(.66,.72,.84),vec3(1.24,1.25,1.24)').replace('sheen=vec3(1.,.69,.38);shine=.3','sheen=vec3(.82,.93,1.);shine=.16');
 }
 // Gilding on that scale is burnished, not hammered.
 if(grain!==1)relief=relief.replace('.0013*reliefNoise(p*118.)*medium+.0005*reliefNoise(p*260.)*fine','.00042*reliefNoise(p*118.)*medium+.0004*reliefNoise(p*260.)*fine');
 if(grain!==1)lay=lay.replace('vec3 rp=restPoint;','vec3 rp=restPoint*'+(1/grain).toFixed(4)+';').replace('grad*1.35','grad*'+(1.35*grain).toFixed(3));
 const material=new ShaderMaterial({
  uniforms:base.uniforms,defines:{...base.defines},side:base.side,vertexShader:base.vertexShader,
  transparent:base.transparent,depthWrite:base.depthWrite,
  fragmentShader:source.replace('void main(){',()=>relief+'void main(){').replace(marker,()=>lay+marker)
 });
 // A portrait sheet trades itself for a larger one the first time it is
 // seen up close. Both materials read the same slot.
 if(Object.hasOwn(base,'onBeforeRender'))material.onBeforeRender=(...v)=>base.onBeforeRender(...v);
 kept[key]=material;made.set(base,kept);
 return material;
}
export function finishFigure(actor,beast='',grain=1){
 actor.root.traverse(o=>{if(o.isMesh&&o.geometry.attributes.pigment)o.material=finish(o.material,beast,grain)});
 return actor;
}

// The swept hair is emitted as rings of quads, without a chart. Recover one
// from their order: across the lock on u, down its length on v. The sign
// of v keeps these clear of the stone and gilding charts in the painter.
export function combHair(root){
 root.traverse(o=>{
  if(!o.isMesh||!o.geometry.attributes.pigment||o.geometry.index)return;
  const {position:p,surface,uv}=o.geometry.attributes;
  const same=(a,b)=>Math.abs(p.getX(a)-p.getX(b))+Math.abs(p.getY(a)-p.getY(b))+Math.abs(p.getZ(a)-p.getZ(b))<1e-6;
  const hair=i=>[GLAZE,FUR].includes(surface.getX(i)%128);
  let u=0,v=0,start=0,first=-1,last=-1;
  for(let i=0;i+5<p.count;i+=6){
   if(!hair(i)||!same(i,i+3)||!same(i+2,i+4)){
    if(!hair(i)||!same(i,i+3))i-=3;
    first=last=-1;continue;
   }
   if(last>=0&&same(last+1,i)&&same(last+2,i+5))u++;
   else{
    // Another ring of the same lock starts where the previous one ended.
    const joined=first>=0&&(same(first+5,i)||same(first,i+5));
    // Tubes are laid from the new ring back to the old, locks the other way.
    v=!joined?2000+i%977:same(first+5,i)?v+1:v-1;
    if(!joined)start=(i*7)%389;
    u=start;first=i;
   }
   for(const [k,a,b] of [[0,0,0],[1,1,0],[2,1,1],[3,0,0],[4,1,1],[5,0,1]])uv.setXY(i+k,u+a,-(v+b));
   last=i;
  }
 });
}
