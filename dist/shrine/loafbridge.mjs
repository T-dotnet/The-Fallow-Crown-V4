// The town on the winter road. The crossings and buildings are full relief,
// with a gold-leaf panorama on the far bank beyond the mill smoke.
import * as T from './vendor/three.module.min.js';
import {Forge,group,rng,shift,TAU,sin,cos,arc,zero,WOOD,METAL,gold} from './forge.mjs';
import {stamp,local,slab} from './road-craft.mjs';
import {both,dusk,chalk,band} from './winter-trim.mjs';
import {banks,floes} from './loafbridge-banks.mjs';
import {winterEvening} from './loafbridge-weather.mjs';
import {inn,hall,west,east,tavern,exchange,oven,flames} from './loafbridge-stalls.mjs';
import {quay,crossing,minster,house,lantern,dark} from './loafbridge-stone.mjs';

export const townView={look:[0,2.718,.02],span:17.989,yaw:-.082,pitch:.286};
export const tavernView={look:[-4.569,2.397,.931],span:8.851,yaw:.322,pitch:.265};
export const marketView={look:[4.573,2.424,.965],span:8.91,yaw:-.326,pitch:.264};
export const townAnchors={tavern:[-4.491,.971,3.291],market:[4.469,.975,3.312]};

function peaks(art,parent){
 const image={value:null},viewport=art.u?.viewport??{value:new T.Vector2(1,1)};
 const mural=new T.Mesh(new T.PlaneGeometry(72,36),new T.ShaderMaterial({
  uniforms:{image,viewport},transparent:true,depthWrite:false,
  vertexShader:`
   varying vec3 wall;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    wall=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   uniform sampler2D image;
   uniform vec2 viewport;
   varying vec3 wall;
   void main(){
    vec2 uv=gl_FragCoord.xy/viewport;
    float ratio=viewport.x/viewport.y;
    float w=min(.995,ratio*.718);
    float h=min(.702,1./(1.05+ratio*.35));
    vec2 t=vec2(.5+w*(uv.x-.5),1.165-(1.-uv.y)/h);
    vec3 col=texture2D(image,vec2(t.x,clamp(1.-abs(1.-t.y),.002,.999))).rgb;
    col=mix(col,vec3(.039,.066,.132),smoothstep(.995,1.04,t.y));
    float alpha=smoothstep(.04,1.386,wall.y)*smoothstep(.007,.216,t.y);
    gl_FragColor=vec4(col,alpha);
   }`
 }));
 mural.visible=false;
 mural.name='Beyond the bridge · the last blue ridges';
 mural.position.set(0,12,-7.61);mural.renderOrder=-2;parent.add(mural);
 if(typeof document==='undefined')return Promise.resolve();
 return new T.TextureLoader().loadAsync(new URL('./art/winter-peaks.webp',import.meta.url).href).then(texture=>{
  texture.anisotropy=4;image.value=texture;mural.visible=true;
 });
}

function hillside(m,r,smoke){
 quay(m,r,0,-3.689,5.896,4.114,.74,false);
 minster(m,r);
 for(const side of both){
  for(const [x,z,h,w,d,y,a,flue] of [
   [2.786,-4.425,1.733,1.559,1.767,1.361,-.179,true],
   [4.15,-3.701,1.722,1.614,1.652,1.241,.126,false],
   [5.952,-3.852,1.432,1.978,1.674,1.428,-.267,true],
   [6.903,-2.262,1.733,1.401,1.563,.948,-.389,false],
   [2.036,-2.004,1.372,1.438,1.451,.779,-.237,false]
  ]){
   const p=[x*side,y+(side<0?.153:0),z];
   slab(m,r,p,w+.596,d+.687,p[1]+.144,r.pick(dusk),0,.208);
   stamp(m,p,a*side,1,q=>house(q,r,w,d,h,true,flue));
   if(flue)smoke.push(local(p,a*side)(w*.21,h+1.013,-.376));
  }
 }
}
function wharf(m,r,lights){
 for(const s of both){
  const x=s*4.75;
  quay(m,r,x,.319,5.713,6.176,.71);
  for(const j of [0,1,2,3]){
   const p=[x+.428*s,.549-j*.153,3.548+j*.256];
   slab(m,r,p,1.448+j*.055,.291,.212,r.pick(chalk),0,.044);
   m.box(shift(p,0,-.021,.142),[1.396+j*.054,.037,.03],gold,METAL);
  }
  for(const u of [-2.471,-.498,1.378,2.431]){
   const q=[x+s*u,.714,3.182];
   m.rod(shift(q,0,-.457),shift(q,0,.382),.088,.072,dark,WOOD,8);
   band(m,shift(q,0,.184),.092,.044);
   band(m,shift(q,0,.311),.104,.061);
   const p=shift(q,0,.373);
   lantern(m,p,.934);
   lights.push(shift(p,0,.184));
  }
 }
}
export function buildTown(art,model=false){
 const r=rng(731094),root=group(art.solids),effects=group(art.hidden);
 const lights=[],ready=peaks(art,effects);
 const P=local(inn,west),Q=local(hall,east);
 const smoke=[P(.928,3.679,-.551)];
 const batch=(name,draw,p=zero,yaw=0)=>{
  const m=new Forge();draw(m,r);
  const object=m.bake(root,art.paint,p);object.rotation.y=yaw;object.name=name;
  return object;
 };
 batch('Three domes above the mill lane',(m,r)=>hillside(m,r,smoke));
 batch('The two quays',(m,r)=>wharf(m,r,lights));
 batch('Loafbridge · the stone span',(m,r)=>crossing(m,r,lights));
 batch('The Crooked Loaf',tavern,inn,west);
 batch('Flour Exchange',exchange,hall,east);
 batch('The rowan and the log stacks',banks);
 const rafts=batch('Snow ice on the mill race',(m,r)=>floes(m,r,model));
 const fire=batch('The baker’s fire',flames,P(...oven),west);
 const tongues=fire.geometry.attributes.position,rest=tongues.array.slice();
 tongues.setUsage(T.DynamicDrawUsage);
 let lastTime;
 for(const x of [-1.851,-.461,1.77])lights.push(P(x,1.319,1.497));
 for(const s of both){
  lights.push(Q(s*1.621,1.709,1.337));
  lights.push([...Q(s*.947,1.267,.034),1.026]);
  lights.push([...P(s*2.103,1.049,.101),1.693]);
 }
 for(let j=-2;j<=2;j++){
  const a=j*TAU/14;
  lights.push([...arc([0,3.876,-3.637],a,.882),.662]);
 }
 const sky=winterEvening(art,effects,lights,smoke,P(.628,.794,1.518));
 function tick(seconds,view=townView,reduce=false){
  const u=art.u,t=reduce?2.36:seconds;
  sky(t);
  if(lastTime!==t){
   // Move the raised tips more than the coals. Keeping the rest geometry
   // avoids drift when the player opens a shop or changes motion settings.
   for(let i=0;i<rest.length;i+=3){
    const x=rest[i],y=rest[i+1];
    tongues.array[i]=x+.077*y*sin(t*5+x*8-y*4);
    tongues.array[i+1]=y*(.95+.106*sin(t*6+x*13)+.074*sin(t*11-y*5));
   }
   tongues.needsUpdate=true;
   lastTime=t;
  }
  rafts.position.set(.131*sin(t*.372),.017*sin(t*.753),.142*cos(t*.267));
  if(!u)return;
  u.climate.value=6;u.horizon.value.set(.103,.144,.226);
  u.deepTint.value.set(.012,.036,.092);u.shoalTint.value.set(.056,.179,.26);
  u.night.value=.386;u.veil.value=.054;u.sea.value=0;u.tide.value=0;
  u.flame.value.set(...P(.63,.814,1.695));u.energy.value.set(.673,.311,.065);
  u.spell.value.set(...Q(.019,1.283,2.131));u.beacon.value=1.147+.078*sin(t*4.4);
  u.hit.value=0;u.focus.value=.122;
 }
 return {root,effects,ready,tick,anchors:townAnchors,view:townView,close:{tavern:tavernView,market:marketView}};
}
