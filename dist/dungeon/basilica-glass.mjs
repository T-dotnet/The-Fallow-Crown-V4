// The queen's glass. Vesna weeps blue glass above the altar, and the eighteen
// houses of Candle Row run along her hem. Every tessera is its own piece,
// tilted by hand, and takes its colour from the painted icon. Each stand of
// candles lights three of the houses and the strip of wall above them.
import * as T from '../shrine/vendor/three.module.min.js';
import {rng,rgb,TAU,PI,sin,cos,hypot,clamp} from '../shrine/forge.mjs';

// The halo fills the head of the window. `at` is its centre on the icon.
export const window_={half:2.8,centre:5.55,frieze:.95,border:.44,at:.58};
const {half,centre,frieze,border,at}=window_;
export const sill=centre-at*2*half-frieze;
// The apse curves away behind the middle of the wall.
export const hollow=(x,y)=>-.5*Math.max(0,1-(x/(half+border))**2)*(1-.55*clamp((y-centre)/half)**2);

const vertex=`
attribute vec2 tile;
attribute vec4 tone;
attribute vec3 lean;
varying vec2 vTile;varying vec4 vTone;varying vec3 vLean,vAt;varying vec2 vEdge;
attribute vec2 edge;
void main(){
 vTile=tile;vTone=tone;vLean=normalize(mat3(modelMatrix)*lean);vEdge=edge;
 vec4 p=modelMatrix*vec4(position,1.);vAt=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}`;
const fragment=`
varying vec2 vTile;varying vec4 vTone;varying vec3 vLean,vAt;varying vec2 vEdge;
uniform sampler2D queenMap;
uniform float levels[6];uniform vec3 eye;
uniform float all,clockTime,reflection,sea,unitPixels;
void main(){
 if(reflection>.5&&vAt.y<sea)discard;
 float seed=fract(vTone.a),kind=floor(vTone.a);
 // Kind 0 is the icon, 1 plain glass, 2 a lit window, 3 gold leaf.
 vec3 c=kind<.5?textureLod(queenMap,vTile,1.1).rgb:vTone.rgb;
 if(kind<.5)c=pow(c,vec3(.86))*vec3(1.05,1.04,1.1);
 c*=.8+.4*seed;
 float gilded=kind>2.5?1.:kind<.5?smoothstep(.13,.34,c.r-c.b)*smoothstep(.36,.62,c.r):0.;
 // Each stand lights a sixth of the wall, strongest near the candles.
 float glow=0.,home=0.,stand=floor(clamp((vAt.x+2.8)/5.6,0.,.999)*6.);
 for(int i=0;i<6;i++){
  float d=(vAt.x-(float(i)-2.5)*.9333)*1.35;
  glow+=levels[i]*exp(-d*d);
  if(abs(float(i)-stand)<.5)home=levels[i];
 }
 glow=clamp(glow,0.,1.)*mix(.95,.34,smoothstep(1.4,7.8,vAt.y))*(.93+.07*sin(clockTime*7.+vAt.x*2.));
 glow=mix(glow,1.,all);
 // Cloud passing over the daylight on the other side.
 float cloud=.88+.12*sin(vAt.x*.8+vAt.y*.45-clockTime*.34)*sin(vAt.y*.7+clockTime*.21);
 float glint=pow(max(0.,dot(reflect(-eye,vLean),normalize(vec3(-.35,.5,.79)))),26.);
 float spark=pow(max(0.,sin(seed*163.+clockTime*(.45+seed))),36.);
 vec3 dark=c*vec3(.09,.12,.21)+gilded*glint*vec3(.16,.13,.08);
 vec3 lit=c*(1.02+.34*gilded)*cloud+c*spark*.75+gilded*glint*vec3(.7,.52,.22);
 if(kind>1.5&&kind<2.5){glow=max(home,all);dark=vec3(.05,.05,.09);lit=vec3(1.5,1.02,.42)*(.9+.12*sin(clockTime*3.+seed*40.));}
 vec3 col=mix(dark,lit,glow);
 // Grout between pieces, softened when they are only a few pixels wide.
 vec2 q=smoothstep(0.,.16,vEdge)*smoothstep(0.,.16,1.-vEdge);
 col*=mix(1.,mix(.5,1.,q.x*q.y),smoothstep(34.,110.,unitPixels));
 gl_FragColor=vec4(col,.22);
}`;
const shaft=`
varying vec2 vTile;varying vec4 vTone;varying vec3 vLean,vAt;varying vec2 vEdge;
uniform sampler2D queenMap;uniform float all,clockTime;
void main(){
 vec3 c=textureLod(queenMap,vTile,4.3).rgb;
 vec3 fine=textureLod(queenMap,vTile+.004*sin(clockTime*.4+vAt.zx*3.),2.6).rgb;
 c=mix(c,fine,.55);c*=c*1.5;
 vec2 e=smoothstep(0.,.14,vTile)*smoothstep(0.,.14,1.-vTile);
 float cloud=.86+.14*sin(vAt.x*.7-clockTime*.31+vAt.z);
 gl_FragColor=vec4(c*e.x*e.y*cloud*(.85*all),1.);
}`;

function pieces(){
 const g={position:[],tile:[],tone:[],lean:[],edge:[],index:[]},r=rng(1551);
 let n=0;
 function lay(x,y,w,h,a,kind,colour='000000'){
  const c=cos(a),s=sin(a),z=hollow(x,y),e=.03;
  const lean=[-(hollow(x+e,y)-hollow(x-e,y))/(2*e)+r(-.13,.13),-(hollow(x,y+e)-hollow(x,y-e))/(2*e)+r(-.15,.15),1];
  const tone=[...rgb(colour),kind+r(.02,.98)],uv=[.5+x/(2*half),at+(y-centre)/(2*half)],lift=r(0,.018);
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const u=i*w/2,v=j*h/2;
   g.position.push(x+u*c-v*s,y+u*s+v*c,z+lift-(u*c-v*s)*lean[0]*.5-(u*s+v*c)*lean[1]*.5);
   g.tile.push(...uv);g.tone.push(...tone);g.lean.push(...lean);g.edge.push((i+1)/2,(j+1)/2);
  }
  g.index.push(n,n+1,n+2,n,n+2,n+3);n+=4;
 }
 // The icon. Rows follow the halo outside it and run straight across the face.
 const size=.0535,bottom=centre-at*2*half,rows=Math.floor((centre+half-bottom)/size);
 for(let j=0;j<rows;j++){
  const y=bottom+(j+.5)*size,cols=Math.floor(2*half/size);
  for(let i=0;i<=cols;i++){
   const x=-half+(i+(j%2?.5:0))*size;
   if(Math.abs(x)>half-size/2||y>centre&&hypot(x,y-centre)>half-size*.4)continue;
   lay(x+r(-.003,.003),y+r(-.003,.003),size*r(.86,.99),size*r(.86,.99),r(-.07,.07),0);
  }
 }
 // A lapis band around the arch, with a jewel at every hour.
 const band=['1c3f9a','16307d','2453b8','122768','1f6aa8'],foot=sill,ring=5,s=border/ring;
 for(let k=0;k<ring;k++){
  const edge=k===0||k===ring-1,q=half+(k+.5)*s;
  const pick=(t)=>edge?['f0b63e','d9952c','ffd778'][Math.floor(r()*3)]:band[Math.floor(r()*5)];
  const count=Math.round(PI*q/s);
  for(let i=0;i<count;i++){
   const a=PI*(i+.5)/count,jewel=Math.abs(((a*12/PI)%1)-.5);
   const hot=!edge&&jewel<.13-.05*Math.abs(k-2);
   lay(q*cos(a),centre+q*sin(a),s*.95,s*.95,a+PI/2,hot?1:edge?3:1,hot?(Math.floor(a*12/PI)%2?'d8342c':'2fae97'):pick());
  }
  for(const side of [-1,1])for(let y=foot+s/2,i=0;y<centre;y+=s,i++){
   const hot=!edge&&i%9===4+Math.abs(k-2)*0&&k===2||!edge&&[3,5].includes(i%9)&&k===2;
   lay(side*q,y,s*.95,s*.95,0,hot?1:edge?3:1,hot?(i%2?'d8342c':'2fae97'):pick());
  }
 }
 // Candle Row. Eighteen houses, one after another, above the river.
 const c=2*half/90,h=frieze/13,walls=['d9552f','e9c98e','b8402f','f0dcb0','c9803a','7fa58a'];
 for(let i=0;i<90;i++)for(let j=0;j<13;j++){
  const x=-half+(i+.5)*c,y=sill+(j+.5)*h,house=Math.floor(i/5),u=i%5;
  let kind=1,colour;
  const tall=house*7%3===0?1:0,eaves=8+tall;
  if(j<4)colour=(j+Math.floor(1.6*sin(i*.62)+9))%3===0?'8fd6ea':j%2?'1f6fb0':'2a93b8';
  else if(j===12){kind=3;colour='f0b63e'}
  else if(u<4&&j<eaves){
   colour=walls[(house*5)%6];
   if((j===5||j===6)&&(u===1||u===2))kind=2;
  }else if(u<4&&(j===eaves||j===eaves+1&&(u===1||u===2)))colour=house%2?'7c1f2b':'23304f';
  else colour=(i*7+j*13)%29===0?'ffe6a0':'14265c';
  lay(x,y,c*.95,h*.95,r(-.05,.05),kind,colour);
 }
 return g;
}
function geometry(g){
 const geo=new T.BufferGeometry();
 for(const [name,size] of [['position',3],['tile',2],['tone',4],['lean',3],['edge',2]])geo.setAttribute(name,new T.Float32BufferAttribute(g[name],size));
 geo.setIndex(g.index);return geo;
}
export function queensGlass({art,board},parent,p){
 const {levels,all}=art.nave;
 const {queenMap,clockTime,reflection,sea,eye,unitPixels}=art.u,uniforms={queenMap,clockTime,reflection,sea,eye,unitPixels,levels,all};
 const glass=new T.Mesh(geometry(pieces()),new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide}));
 glass.position.set(...p);glass.name='The queen’s glass';parent.add(glass);
 // Its colours fall across the floor of the nave.
 const f={position:[],tile:[],tone:[],lean:[],edge:[],index:[]};let n=0;
 for(const t of board.cells)if(t.kind!=='water'){
  for(const [i,j] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
   const x=t.x+i*.492,z=t.z+j*.492;
   f.position.push(x,t.y+.021,z);f.tile.push(.5+x/9.4,(z+5.6)/10.2);f.tone.push(0,0,0,0);f.lean.push(0,1,0);f.edge.push(0,0);
  }
  f.index.push(n,n+1,n+2,n,n+2,n+3);n+=4;
 }
 const pool=new T.Mesh(geometry(f),new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:shaft,
  transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false}));
 pool.name='Coloured light';pool.renderOrder=2;art.hidden.add(pool);
 return glass;
}
