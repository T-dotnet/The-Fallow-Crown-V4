// First water, then wheat. Both follow the broken lip of the central
// sluice, part around Dask's dais and meet on the drowned lower apron.
import {ShaderMaterial,DoubleSide,DynamicDrawUsage} from '../shrine/vendor/three.module.min.js';
import {Forge,sin,cos,shift,clamp,smooth,tint,normal,FOAM,METAL,
 gold,gilt} from '../shrine/forge.mjs';

export function stage(s,clip){
 const e=clip?.event,p=clamp(clip?.progress??1);
 if(e?.kind==='breach'||e?.order==='breach')return {breach:p,grain:0};
 if(e?.kind==='win'||e?.order==='win')return {breach:1,grain:p};
 const won=s.result==='win';
 return {breach:+(won||!!s.breached),grain:+won};
}

// The centre of the chute is one landing back from the north wall.
// Keep these shoulders in world coordinates so the gold never cuts
// through the vertical face between the two tiers.
const mouth=-6.216,fullReach=19.703;
function stream(sign,t,u,reach){
 const z=mouth+t*reach;
 const split=smooth(-5.63,-2.281,z),fan=smooth(1.832,7.046,z),drop=smooth(-2.019,-.813,z);
 // Let the inner banks meet without two sheets passing through each
 // other. The outer edge breaks up into tongues of foam on the apron.
 const path=.5*(1+u),phase=sign*.739;
 const inner=.593*split*(1-smooth(.923,5.153,z))*(1+.139*sin(z*3.127+phase));
 const tooth=.573*sin(1.639*z+phase)+.197*cos(z*5.27+phase)+.087*sin(z*9.304);
 const outer=.611+1.716*split+.061*sin(z*3.414+phase)*split+(2.113+tooth)*fan;
 const x=sign*(inner+(outer-inner)*path);
 const y=3.876-.956*smooth(-6.14,-5.164,z)-.342*smooth(-3.04,-2.732,z)-
  1.886*drop-.291*smooth(5.877,6.604,z)+.116*(1-u*u)-
  smooth(6.8,13.09,z)*(1.186+.303*sin(5.102*u+sign))-
  (reach<fullReach?1.07*smooth(mouth+reach-.39,mouth+reach,z):0);
 return [x,y,z];
}

// Two heights of the same flow, with a common coordinate running from the
// inner to the outer bank. Bare water is visible between the rafts of wheat.
const crest=`
varying vec2 coord;
varying vec2 bank;
varying float lift;
void main(){
 coord=position.xz;
 bank=uv;
 lift=position.y;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const drift=`
varying vec2 coord;
varying vec2 bank;
varying float lift;
uniform sampler2D grain;
uniform float clock;
void main(){
 vec2 p=coord-vec2(.03,1.991)*clock;
 vec3 wash=texture2D(grain,p*vec2(.243,.103)).rgb;
 vec3 tooth=texture2D(grain,p*vec2(.613,.337)).rgb;
 float fan=smoothstep(1.12,6.421,coord.y);
 float fork=smoothstep(-5.92,-2.931,coord.y);
 float edge=max(bank.x,-bank.x*fork*(1.-fan));
 float crest=edge+.263*(wash.r-.5)+.119*(tooth.r-.5);
 float lane=bank.x*(.66+.29*fork+1.21*fan);
 lane+=.134*sin(coord.y*1.79+bank.y+.71*clock)+.104*sin(p.y*.904+bank.y*2.);
 float plume=sin(lane*8.77+3.82*wash.r)+.51*cos(lane*14.87+tooth.r*3.61);
 float pool=.49+.309*plume+1.06*(wash.r-.5)+.381*(tooth.r-.5);
 #ifdef WHEAT
 vec2 bed=p*vec2(8.604,5.31)+vec2(1.474*wash.r+.468*tooth.g,1.687*wash.g+.622*tooth.r);
 vec2 seed=fract(bed+vec2(.491*floor(bed.y),0.))-.5;
 float shell=1.-smoothstep(.111,.243,dot(seed,seed));
 float split=1.-smoothstep(.0,.117,abs(seed.x+.043*sin(seed.y*8.)));
 float detail=1.-smoothstep(.167,.666,length(fwidth(p)));
 // A few kernels trail beyond the edges of the broken rafts.
 float mass=pool+.264*(shell-.51)-.617*smoothstep(.632,1.,crest);
 if(mass<.337+.248*fan||crest>.932)discard;
 float fleck=detail*(shell*(.52-.43*seed.x)-.197*split-.219);
 float light=.346+.291*pool+.427*(tooth.g-.5)+.047*sin(lift*31.);
 vec3 amber=mix(vec3(.373,.181,.057),vec3(1.034,.844,.409),clamp(light+fleck,.0,1.));
 amber+=vec3(.223,.214,.136)*shell*smoothstep(.547,.832,tooth.r);
 gl_FragColor=vec4(amber,.22);
 #else
 if(crest>.989)discard;
 float ripple=sin(coord.x*43.7+4.08*wash.r+5.17*tooth.r+p.y*2.02);
 float froth=smoothstep(.692,.979,crest)+.59*(1.-smoothstep(.051,.279,abs(pool-.442)));
 float thread=smoothstep(.542,.855,tooth.g+.19*ripple+.32*(wash.r-.5));
 float impact=1.-smoothstep(.054,.627,abs(coord.y+.807));
 float foam=.133+.514*froth+.561*thread+.14*ripple+.376*impact;
 vec3 blue=mix(vec3(.065,.313,.397),vec3(.131,.423,.486),wash.r);
 gl_FragColor=vec4(mix(blue,vec3(.872,.966,.955),clamp(foam,.0,1.)),.12);
 #endif
}`;
const sections=104,stripes=10,stride=(stripes+1)*2;
function current(ctx,seed,reach){
 const {art}=ctx,m=new Forge(),indices=[];
 // Index the two continuous sheets. Compute their motion once per join,
 // keeping the lips welded and the upload small even in the final shot.
 for(let i=0;i<=sections;i++)for(const side of [-1,1])for(let j=0;j<=stripes;j++){
  const t=i/sections,u=j*2/stripes-1,p=stream(side,t,u,reach),edge=u*u;
  const q=shift(p,0,seed?.048-.024*edge:0,.061*edge*sin(3.48*u));
  const n=normal(p,stream(side,t+.004,u,reach),stream(side,t,u+.02*side,reach));
  const v=m.tags.length,next=v+stride;
  m.v(q,n,seed?gold:'26788b',seed?METAL:FOAM,[u,side]);
  if(i<sections&&j<stripes){
   if(side<0)indices.push(v,v+1,next+1,next+1,next,v);
   else indices.push(v,next,next+1,next+1,v+1,v);
  }
 }
 const clock={value:0};
 const material=new ShaderMaterial({vertexShader:crest,fragmentShader:drift,defines:seed?{WHEAT:1}:{},
  uniforms:{clock,grain:art.u.grain},side:DoubleSide});
 const o=m.bake(art.hidden,material),g=o.geometry,a=g.attributes.position;
 g.setIndex(indices);
 a.setUsage(DynamicDrawUsage);
 const base=a.array.slice(),rate=12*stripes;
 o.name=seed?'Corn over the apron':'Spillway rising';
 o.frustumCulled=false;
 const swell=new Float32Array(a.count),pitch=new Float32Array(a.count);
 for(let j=0;j<a.count;j++){
  const x=a.getX(j),z=a.getZ(j);
  swell[j]=.046+.18*smooth(-2.617,-1.342,z)*smooth(.042,-1,z);
  pitch[j]=6.61*z+1.246*x+1.022*sin(x*8.01);
 }
 let last=null,lastFlow=0;
 return (time,flow)=>{
  o.visible=flow>.001;
  if(!o.visible||last===time&&lastFlow===flow)return;
  last=time;lastFlow=flow;clock.value=time;
  const head=flow*sections;
  g.setDrawRange(0,Math.ceil(head)*rate);
  const limit=Math.min(a.count,(Math.ceil(head)+1)*stride);
  for(let j=0;j<limit;j++){
   const p=pitch[j],off=j*3,front=clamp(head-(base[off+2]-mouth)*sections/reach);
   const wave=swell[j]*(.813*sin(p-time*9.71)+.613*cos(p*.69-time*6.19));
   // The end strip rolls over rather than popping in a full step at a time.
   a.array[off+1]=base[off+1]+wave-.144*(1-front);
   a.array[off+2]=Math.min(base[off+2],mouth+flow*reach);
  }
  a.needsUpdate=true;
 };
}

// One batch of cut bronze kernels, independent of the board's animation
// history. Each follows an arcing flight over the ledge before rejoining
// the stream. The dormant batch incurs no per-frame vertex work.
function kernels(ctx,reach){
 const {art,r}=ctx,m=new Forge(),seeds=[],indices=[];
 // Two pale ridges catch the light on either side of a deep brown crease.
 // Index the facets so each kernel needs only eleven moving vertices.
 for(let i=0;i<476;i++){
  const w=r(.023,.059),l=w*r(1.88,2.59),a=r(-1.37,1.61);
  const q=(x,z,y=0)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)];
  const hue=r.pick(['f4c16a','c48829',gold,'e0af43','e4a440']);
  const start=m.tags.length;
  m.v(q(0,-l),[0,1,0],hue,METAL);
  m.v(q(0,l),[0,1,0],gilt,METAL);
  for(const [x,h,c] of [[-1,0,hue],[-.279,.981,'ffe5a2'],[.037,.71,'825028'],[.512,.839,gilt]]){
   const n=q(.618*x,0,.801);
   m.v(q(x*w,-l*.376,h*w),n,c,METAL);
   m.v(q(x*w*.905,l*.421,h*w),n,c,METAL);
  }
  m.v(q(w,0),q(.616,0,.781),tint(hue,.621),METAL);
  for(let j=2;j<8;j+=2){
   const k=start+j;
   indices.push(start,k,k+2,k,k+1,k+3,k,k+3,k+2,k+1,start+1,k+3);
  }
  indices.push(start,start+8,start+10,start+8,start+9,start+10,start+9,start+1,start+10);
  seeds.push({sign:i%2?1:-1,phase:r(),rate:r(.169,.294),u:r(-.989,.986),rise:r(.07,.392)});
 }
 const o=m.bake(art.hidden,art.paint),a=o.geometry.attributes.position,base=a.array.slice();
 o.geometry.setIndex(indices);
 a.setUsage(DynamicDrawUsage);
 o.name='Winter wheat';o.frustumCulled=false;
 const count=a.count/seeds.length;
 let last=null,lastFlow=0;
 return (time,flow)=>{
  o.visible=flow>.006;
  if(!o.visible||last===time&&lastFlow===flow)return;
  last=time;lastFlow=flow;
  let k=0;
  for(const {sign,phase,rate,u,rise} of seeds){
   const f=(phase+time*rate)%1,t=f*flow;
   const [x,y,z]=stream(sign,t,u,reach);
   const leap=smooth(-3.144,-2.01,z)*smooth(-.621,-1.247,z);
   const h=y+.127+rise*leap+rise*.137*sin(time*5+u*17+phase*8);
   const w=smooth(.001,.092,f)*smooth(1,.941,f)*(.834+.814*smooth(2.37,6.226,z));
   for(let j=0;j<count;j++){
    a.array[k]=x+w*base[k];k++;
    a.array[k]=h+w*base[k];k++;
    a.array[k]=z+w*base[k];k++;
   }
  }
  a.needsUpdate=true;
 };
}

export function release(ctx){
 // The current and each loose kernel take the same path, sinking beneath
 // the water before they reach the front edge of a finite basin.
 const tray=ctx.art.diorama;
 const reach=tray?.size?tray.centre[1]+tray.size[1]-.32-mouth:fullReach;
 const river=current(ctx,false,reach),corn=current(ctx,true,reach),seeds=kernels(ctx,reach);
 ctx.updates.push((time,s,v,still,clip)=>{
  const {breach,grain}=stage(s,clip);
  const water=smooth(.126,.936,breach),wheat=smooth(.004,.801,grain);
  river(time,water);
  corn(time,wheat);
  seeds(time,wheat);
 });
}
