import {BufferGeometry,Float32BufferAttribute,Mesh,ShaderMaterial,DoubleSide,Vector4} from '../shrine/vendor/three.module.min.js';
import {rng,smooth} from '../shrine/forge.mjs';
import {weather} from './weather.mjs';
import {weatherLight} from './weather-light.mjs';

// A falling stroke ends in a flat, expanding ring on the terrace it
// belongs to, or on the moving water level if the tide overtakes it.
// The same four vertices carry the whole drop from cloud to ground.
const vertexShader=`
 attribute vec4 flight;
 uniform float clock,water,opacity;
 uniform vec4 season;
 varying vec2 pane;
 varying vec3 pigment;
 varying float alpha,brush;
 void main(){
  float phase=flight.x,height=flight.y,speed=flight.z,size=flight.w;
  float t=clock*speed+phase;
  float wind=sin(clock*.79+phase*6.28);
  vec3 q=position;
  q.y=max(q.y,water)+.033;
  pane=uv;
  vec2 sketch=vec2(0.);
  if(season.x>0.){
   float storm=season.w;
   float life=fract(t*(1.+.38*storm));
   float fall=1.-life/.812;
   float slant=.192+.387*storm+.073*wind;
   pigment=mix(vec3(.48,.79,1.),vec3(.97,.98,.98),.16+phase*.78);
   if(fall>0.){
    q+=vec3(slant,1.,.092)*fall*height;
    // Keep fine strokes legible end-on as the camera turns.
    float lengthY=(.162+.09*storm)*size;
    vec3 travel=mat3(viewMatrix)*vec3(slant,1.,.092);
    sketch=uv.y*lengthY*travel.xy+vec2(.016*size*uv.x,0.);
    alpha=(.33+size*.17)*smoothstep(0.,.04,fall)*(1.-smoothstep(.76,1.,fall));
    brush=0.;
   }else{
    float ring=-fall*4.319;
    float radius=(.041+.168*ring)*size;
    q.xz+=uv*radius;
    alpha=(1.-ring)*(.47+.25*storm);
    brush=1.;
   }
  }else if(season.y>0.){
   float life=fract(t*.151);
   float swing=phase*31.416+clock*1.67;
   q+=vec3((1.-life)*1.69+.294*wind,(1.-life)*height,.28*sin(swing*.72));
   float angle=swing*.641;
   sketch=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*uv*(.052*size);
   pigment=mix(vec3(.72,.91,1.),vec3(1.,.98,.86),phase);
   alpha=smoothstep(.0,.13,life)*(1.-smoothstep(.88,1.,life))*.89;
   brush=2.;
  }else{
   // A narrow curl of sunlit dust rising in warm air, then small leaves
   // of gold caught by a horizontal draught.
   float life=fract(t*.213);
   q+=vec3(life*1.94+.214*wind,height*life*.707,.249*sin(phase*37.+clock));
   float fan=step(.73,phase);
   sketch=(uv*mix(vec2(.027,.071),vec2(.099,.387),fan)
    +vec2(uv.y*(.013+.091*fan),0.))*size;
   pigment=mix(vec3(1.,.548,.119),vec3(1.,.916,.508),phase);
   alpha=smoothstep(.0,.19,life)*(1.-smoothstep(.612,1.,life))*(.869-.711*fan);
   brush=3.+fan;
  }
  vec4 point=modelViewMatrix*vec4(q,1.);
  point.xy+=sketch;
  // Ease the most distracting foreground marks off the focal plane.
  alpha*=opacity*(.76+.24*smoothstep(.3,2.4,length(point.xy)));
  gl_Position=projectionMatrix*point;
 }`;

const fragmentShader=`
 varying vec2 pane;
 varying vec3 pigment;
 varying float alpha,brush;
 void main(){
  vec2 p=abs(pane);
  float mask;
  if(brush<.5){
   mask=(1.-p.x*.77)*(1.-smoothstep(.43,1.,p.y+.218*p.x));
  }else if(brush<1.5){
   float d=length(p);
   float edge=min(.217,.068+.55*fwidth(d));
   mask=1.-smoothstep(.038,edge,abs(d-.74));
   mask*=.61+.39*p.y;
  }else if(brush<2.5){
   float star=min(p.x,p.y);
   mask=1.-smoothstep(.23,.89,length(p)+1.762*star);
  }else if(brush<3.5){
   mask=1.-smoothstep(.219,1.,p.x+p.y*.89);
  }else{
   float curl=pane.x+.45*sin(4.3*pane.y);
   mask=(1.-smoothstep(.0,.498,abs(curl)))*(1.-p.y);
  }
  gl_FragColor=vec4(pigment,alpha*mask);
 }`;

const density={rain:721,storm:1103,snow:433,heat:217};

function air(art,board,season){
 const tiles=board.cells;
 const minX=Math.min(...tiles.map(p=>p.x)),maxX=Math.max(...tiles.map(p=>p.x));
 const minZ=Math.min(...tiles.map(p=>p.z)),maxZ=Math.max(...tiles.map(p=>p.z));
 const r=rng(4951+tiles.length*131);
 const positions=[],uv=[],flight=[],indices=[];
 for(let i=0;i<density.storm;i++){
  const tile=r.pick(tiles);
  // A collapsed bridge should never catch a ring in midair.
  let x=tile.x+r(-.31,.31),z=tile.z+r(-.31,.31),y=board.bridges?.includes(tile.id)?-1:tile.y;
  if(i%4===0){
   x=r(minX-2,maxX+2);z=r(minZ-2,maxZ+2);y=-1;
   if(i%8===0)x=r()<.5?minX-r(.7,2.9):maxX+r(.7,2.9);
   else z=r()<.5?minZ-r(.7,2.9):maxZ+r(.7,2.9);
  }
  const motion=[r(),r(3.79,7.44),r(.896,1.31),r(.693,1.398)];
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   positions.push(x,y,z);uv.push(u,v);flight.push(...motion);
  }
  const a=i*4;
  indices.push(a,a+1,a+2,a,a+2,a+3);
 }
 const geometry=new BufferGeometry();
 geometry.setIndex(indices);
 for(const [name,data,size] of [['position',positions,3],['uv',uv,2],['flight',flight,4]])
  geometry.setAttribute(name,new Float32BufferAttribute(data,size));
 const uniforms={clock:{value:0},water:art.u.sea,opacity:{value:0},season};
 const material=new ShaderMaterial({vertexShader,fragmentShader,uniforms,side:DoubleSide,
  transparent:true,depthWrite:false,forceSinglePass:true});
 const mesh=new Mesh(geometry,material);
 mesh.name='Weather · changing skies';mesh.renderOrder=5;
 mesh.frustumCulled=false;mesh.visible=false;
 art.hidden.add(mesh);
 return mesh;
}

// Some districts already have a fixed shower. Keep their film and
// pre-weather behaviour, along with leaves, paper and rising sparks.
// Rimeway puts the steam from its springs at the end of the snow batch.
function legacyAir(art,board){
 const hidden=art.hidden;
 const fixed=['Weather · rain','Weather · snow','Weather · drips','Feast rain']
  .map(name=>hidden.getObjectByName(name)).filter(Boolean);
 const wind=hidden.getObjectByName('Wind · '+board.id);
 let range;
 if(wind?.material?.defines?.RAIN||wind?.material?.defines?.FLAKE){
  const g=wind.geometry,v=g.attributes.course;
  let start=0;
  while(start<v.count&&v.getW(start)>0)start++;
  if(start<v.count){
   const {start:original,count}=g.drawRange;
   range=replace=>replace?g.setDrawRange(start,v.count-start):g.setDrawRange(original,count);
  }else fixed.push(wind);
 }
 return (replace,still)=>{
  for(const cloud of fixed)cloud.visible=!replace&&(!still||cloud.name==='Feast rain');
  range?.(replace);
 };
}

export function makeAtmosphere(art,board){
 let layer,lighting,legacy;
 const season={value:new Vector4(0,0,0,0)};
 return (state,time,view,reduce,clip,film=false)=>{
  const mode=film?'':weather(state,board);
  if(!mode&&!layer)return;
  if(!layer){
   legacy=legacyAir(art,board);
   layer=air(art,board,season);
   lighting=weatherLight(art,season);
  }
  legacy(!!mode,reduce);
  const storm=mode==='storm',procession=clip?.event?.kind==='summon'||clip?.event?.kind==='oath';
  season.value.set(Number(storm||mode==='rain'),Number(mode==='snow'),Number(mode==='heat'),Number(storm));
  lighting(time,reduce||procession||view.span<3.6);
  const count=density[mode]||0;
  layer.visible=!!count&&!reduce;
  if(!layer.visible)return;
  // Keep the eye on the actor during a close strike and leave the
  // processions' own light visible. Never alter the combat camera.
  const scale=smooth(2.4,11.3,view.span);
  const {clock,opacity}=layer.material.uniforms;
  clock.value=time;
  opacity.value=(.175+.825*scale)*(procession?.23:clip?.76:1);
  const compact=(art.u.detailTier?.value??1)<.58;
  layer.geometry.setDrawRange(0,6*Math.round(count*(compact?.63:1)));
 };
}
