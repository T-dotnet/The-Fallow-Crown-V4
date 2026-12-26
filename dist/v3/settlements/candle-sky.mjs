// The last procession crosses the mint bridge at sunset. Seen from the
// market the far bank is mostly out of frame. In portrait or after a pan,
// it should still feel like a city built along a river.
import * as T from '../../shrine/vendor/three.module.min.js';
import {shift,arc,PI,TAU,GLAZE,METAL,GLOW,brass,gold,gilt} from '../../shrine/forge.mjs';
import {cord,star} from '../../shrine/road-craft.mjs';
import {enamel} from './goldsmith.mjs';

const vertexShader=`
varying vec2 site;
void main(){
 site=position.xy;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;

// Broken ridges, brass filaments and a river of light. The gold ground is
// cut from the same material grain as the island and needs no extra image.
const fragmentShader=`
uniform sampler2D grain;
varying vec2 site;
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
}
void main(){
 vec2 p=site;
 vec4 brush=texture2D(grain,p*vec2(.17,.61));
 vec4 dust=texture2D(grain,p*.52);
 vec2 tile=p*2.7+.047*brush.rb;
 float edge=max(abs(fract(tile.x)-.5),abs(fract(tile.y)-.5));
 float leaf=.06*hash(floor(tile))-.061*smoothstep(.45,.5,edge);
 float stain=(brush.r-.45)*.38+(dust.g-.5)*.51+(dust.a-.51)*.25;
 float y=p.y+.223*brush.r+.126*stain;
 vec3 tint=mix(vec3(.99,.823,.423),vec3(.828,.292,.144),smoothstep(2.83,6.14,y));
 tint=mix(tint,vec3(.144,.159,.266),smoothstep(4.32,8.35,y));
 tint=mix(tint,vec3(.023,.101,.153),smoothstep(7.,11.,y));
 float cloud=sin(p.x*.86+1.6*brush.g)+cos(p.x*.38+1.);
 float filament=fract(1.37*p.y+.24*cloud+brush.b*.21);
 tint+=vec3(.302,.143,.044)*(.92*max(0.,cloud+.23)+.111)*smoothstep(.891,.98,filament);
 vec2 ray=p-vec2(-4.324,4.578);
 float d=length(ray),a=atan(ray.y,ray.x);
 float disk=1.-smoothstep(.598,.661,d);
 float pen=1.-smoothstep(.006,.036,abs(d-.786));
 float crown=pow(.5+.5*cos(a*32.),6.);
 float rays=(.046+.493*crown)*exp(-max(0.,d-.797)*1.322);
 tint+=vec3(1.,.736,.269)*(rays+.495*pen+.293*exp(-d*.526));
 tint=mix(tint,vec3(1.132,1.049,.766),disk);
 // Two cut-paper banks with dark blue facets under the gilt edge.
 for(int i=0;i<2;i++){
  float j=float(i),x=p.x*(.797+j*.547)+j*2.67;
  float ridge=3.458-.929*j+.469*sin(x)+.197*sin(x*2.371)+.286*abs(sin(x*3.204));
  float h=ridge-p.y+.069*brush.r;
  vec3 bank=mix(vec3(.387,.246,.256),vec3(.102,.216,.264),j);
  bank+=vec3(.116,.081,.027)*step(.5,fract(x*.5+.26*y))*smoothstep(-.05,.51,h);
  tint=mix(tint,bank,smoothstep(-.02,.051,h));
  tint+=vec3(.397,.23,.043)*(1.-smoothstep(.01,.054,abs(h)));
 }
 tint*=(.961+leaf+.327*stain);
 tint=mix(vec3(.067,.183,.233),tint,smoothstep(.05,1.78,p.y));
 gl_FragColor=vec4(tint,1.);
}`;

export function gildedBank(art,model=false){
 const plane=new T.PlaneGeometry(model?180:46,model?76:23);
 plane.translate(0,model?36.8:11.5,-18.427);
 const vault=new T.Mesh(plane,new T.ShaderMaterial({vertexShader,fragmentShader,
  uniforms:{grain:art.u?.grain||{value:null}},side:T.DoubleSide}));
 vault.name='Candle Arcade · the gilt river at vespers';
 art.hidden.add(vault);
}

function chapel(m,p,r,c,lights){
 const prof=points=>points.map(([y,w])=>[y*r,w*r]);
 m.lathe(p,prof([[-4.8,.872],[-.18,.872],[-.08,.998],[0,.983]]),
  j=>j===2?gold:'e5c694',0,10,PI/10);
 m.lathe(p,prof([[0,.824],[.32,1.02],[.732,.937],[1.132,.485],[1.293,.287],[1.676,.064]]),
  (j,i)=>j===4?gold:i%2?c:brass,METAL,12);
 for(let i=-2;i<=2;i++){
  const a=i*TAU/10;
  m.box(arc(p,a,.837*r,-.779*r),[.245*r,.896*r,.117*r],'233145',GLAZE,a);
  m.box(arc(p,a,.901*r,-.71*r),[.096*r,.571*r,.039*r],'ffbe61',GLOW,a);
  if(i>=-1&&i<=1)lights.push(arc(p,a,.947*r,-.78*r));
 }
 const top=shift(p,0,r*1.83);
 m.box(top,[.062*r,.52*r,.062*r],gilt,METAL);
 m.box(shift(top,0,r*.051),[.314*r,.062*r,.062*r],gilt,METAL);
}

export function votiveBridge(m,lights,model=false){
 for(const [x,y,r,c] of [[-8.644,5.115,.557,'199c94'],[-7.715,5.621,.702,gilt],
  [-2.156,4.523,.416,gold],[1.409,4.711,.461,'217984'],[2.565,5.323,.694,gilt],
  [3.692,4.611,.475,'217984'],[7.961,5.712,.671,gilt],[9.012,5.064,.395,'169799']]){
  chapel(m,[x,y,-17.302],r,c,lights);
 }
 if(model)return;
 for(let i=-3;i<=3;i++){
  const x=i*3.08,p=[x,2.117,16.344];
  const enamelColor=i%2?'b22423':'138b88';
  cord(m,shift(p,-1.54,.301),shift(p,1.54,.301),.024,.316,gilt,METAL);
  for(const off of [-1.108,1.108]){
   const q=shift(p,off,-.286,.02);
   enamel(m,q,.144,enamelColor);
   star(m,shift(q,0,0,.068),.089,'fff5bd',8,'xy',GLOW);
  }
  if(i===3)continue;
  const post=shift(p,1.54,.419,-.13);
  m.lathe(post,[[0,.184],[.077,.193],[.165,.111],[.224,.178],[.467,.118],[.601,.017]],
   j=>j===3?'ffc94c':brass,GLOW,7);
  const lens=shift(post,0,.383,.166);
  lights.push(lens);
  m.box(shift(p,1.54,-.625,.119),[.261,1.634,.075],enamelColor,GLAZE);
  for(const d of [-.125,.125])m.box(shift(p,1.54+d,-.625,.16),[.027,1.634,.028],gilt,METAL);
  const seal=shift(p,1.54,-.076,.206);
  m.ring(seal,.149,.213,gold,METAL,14,'xy');
  star(m,shift(seal,0,0,.016),.164,'ffe49a',8,'xy',GLOW);
 }
}
