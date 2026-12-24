// Living fire on the bird: tongues along the flight quills, the crest and the
// rump. Each one is rooted to a joint, so it follows every beat of the wings.
import {Matrix4,ShaderMaterial,CustomBlending,OneFactor,OneMinusSrcAlphaFactor,AddEquation} from '../../../shrine/vendor/three.module.min.js';
import {rng,smooth} from '../../../shrine/forge.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {unit} from '../../../lantern/roster.mjs';
import {noise} from '../matter.mjs';
import {primaryTip} from './wings.mjs';
import {batch} from './embers.mjs';
const joints=['Left Primaries','Right Primaries','Left Ulna','Right Ulna','Flame diadem','Tail'];
export function blaze(art,bird){
 const nodes=joints.map(n=>bird.getObjectByName(n)),r=rng(5113),few=mobileDisplay()?.5:1,seeds=[],where=[];
 const put=(joint,p,size)=>{seeds.push(size,r(),r(),r());where.push(...p,joint)};
 for(const side of [0,1]){
  for(let i=0;i<12;i++)for(let k=0;k<(few<1?1:3);k++){const q=primaryTip(i),f=.62+.36*r();put(side,q.map((v,j)=>v*f+(j===1?.03:0)),.34+.34*r())}
  for(let i=0;i<9*few;i++){const t=(i+r())/9;put(2+side,[1.104*t+.12,.05,-.72-.75*r()],.30+.24*r())}
 }
 for(let i=0;i<20*few;i++){const a=(r()-.5)*1.3,t=.35+.65*r();put(4,[.55*Math.sin(a)*t,.06+.92*t-.2*Math.abs(a),-1.55*t],.34+.30*r())}
 for(let i=0;i<14*few;i++)put(5,[(r()-.5)*.9,.12+.12*r(),-.5-1.3*r()],.34+.30*r());
 const u={clock:{value:0},joint:{value:joints.map(()=>new Matrix4())},life:{value:joints.map(()=>1)}};
 const mesh=batch(art,'Living fire',seeds,where,new ShaderMaterial({transparent:true,depthWrite:false,blending:CustomBlending,blendEquation:AddEquation,blendSrc:OneFactor,blendDst:OneMinusSrcAlphaFactor,uniforms:u,
  vertexShader:`attribute vec4 seed,origin;uniform float clock,life[${joints.length}];uniform mat4 joint[${joints.length}];varying vec2 v;varying float power,salt;
   void main(){
    int j=int(origin.w+.5);power=life[j]*(.72+.28*sin(clock*(3.+3.*seed.y)+seed.z*30.));salt=seed.y*37.;v=position.xy;
    vec4 e=viewMatrix*(joint[j]*vec4(origin.xyz,1.));
    float tall=seed.x*(.65+.75*power),up=position.y*.5+.5;
    e.x+=position.x*seed.x*.80+up*up*.10*sin(clock*2.6+salt);e.y+=(position.y*.5+.30)*tall*2.;e.z+=.05;
    gl_Position=power>.02?projectionMatrix*e:vec4(2.,2.,2.,1.);
   }`,
  fragmentShader:`uniform float clock;varying vec2 v;varying float power,salt;`+noise+`
   void main(){
    float y=v.y*.5+.5,sway=(mNoise(vec3(v.x*1.1+salt,y*2.1-clock*2.3,salt))-.5)*1.5*y,x=v.x+sway;
    float wide=.56*sqrt(max(0.,y*3.2))*(1.-smoothstep(.12,1.,y));
    float tongues=mFbm(vec3(x*2.2+salt,y*1.7-clock*1.9,salt*.5));
    float body=1.-smoothstep(wide*.30,wide+.02,abs(x)+.34*(1.-tongues)*y);
    body*=smoothstep(0.,.14,y)*(1.-smoothstep(.72,1.,y+.35*(.5-tongues)));
    float heat=body*(1.15-.75*y);
    vec3 c=mix(vec3(.80,.07,.012),vec3(1.05,.40,.045),smoothstep(.15,.55,heat));c=mix(c,vec3(1.15,.88,.36),smoothstep(.55,.95,heat));
    gl_FragColor=vec4(c*body*min(1.25,power*1.45),body*min(.62,power*.55));
   }`}),7);
 // Read the joints as the frame is drawn, after the bird has taken its pose.
 mesh.onBeforeRender=()=>nodes.forEach((n,i)=>u.joint.value[i].copy(n.matrixWorld));
 function tick(time,state,clip,reduce){
  u.clock.value=reduce?2.4:time;
  const e=clip?.event,t=clip?.progress??0,rage=['gust','dive','rebirth','launch'].includes(e?.kind)?smooth(0,.25,t)*(1-smooth(.75,1,t)):0;
  const alive=unit(state,'boss').hp>0&&bird.visible;mesh.visible=alive;if(!alive)return;
  const out=['left','right'].map(id=>(unit(state,id)?.hp??1)>0?1:.12);
  nodes.forEach((n,i)=>{u.life.value[i]=(i<4?out[i%2]:1)*(.62+.55*rage)});
 }
 return {tick,dispose(){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose()}};
}
