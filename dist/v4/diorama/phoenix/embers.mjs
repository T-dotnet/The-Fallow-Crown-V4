// Sparks off the roost and the nests, grey ash settling over the board, and
// a soft bloom of heat behind each living fire. All motion is in the shaders.
import {InstancedBufferGeometry,InstancedBufferAttribute,Float32BufferAttribute,Mesh,ShaderMaterial,AdditiveBlending,NormalBlending} from '../../../shrine/vendor/three.module.min.js';
import {rng} from '../../../shrine/forge.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {unit,nests} from '../../../lantern/roster.mjs';
export function batch(art,name,seeds,where,material,order=6){
 const g=new InstancedBufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
 g.setAttribute('seed',new InstancedBufferAttribute(new Float32Array(seeds),4));
 g.setAttribute('origin',new InstancedBufferAttribute(new Float32Array(where),4));
 g.instanceCount=seeds.length/4;
 const mesh=new Mesh(g,material);mesh.name='Diorama · '+name;mesh.frustumCulled=false;mesh.renderOrder=order;
 art.hidden.add(mesh);return mesh;
}
export function embers(art,board){
 const r=rng(9127),few=mobileDisplay()?.45:1;
 const heat={value:new Float32Array(5)},clock={value:0},uniforms={clock,heat};
 const home=board.point(board.spawns.boss),sources=[[home[0],1.6,home[2]+.2],...nests.map(id=>{const p=board.point(board.spawns[id]);return [p[0],p[1]+.55,p[2]]})];
 const seeds=[],where=[];
 for(const [k,p] of sources.entries())for(let i=0;i<Math.round((k?26:80)*few);i++){
  const spread=k?.24:1.5,a=r(0,6.283),d=Math.sqrt(r())*spread;
  seeds.push(r(),r(),r(),r());where.push(p[0]+d*Math.cos(a),p[1]+(k?0:r(-1.2,2.4)),p[2]+.6*d*Math.sin(a),k);
 }
 const sparks=batch(art,'Sparks',seeds,where,new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms,
  vertexShader:`attribute vec4 seed,origin;uniform float clock,heat[5];varying vec2 v;varying vec3 tone;
   void main(){
    float speed=.10+.13*seed.x,life=fract(clock*speed+seed.y),t=life/speed;
    float on=heat[int(origin.w+.5)];
    vec3 p=origin.xyz;p.y+=.20*t+.55*life*life*(.5+seed.z);
    p.x+=.17*sin(t*1.7+seed.z*20.)+.10*t*life;p.z+=.13*cos(t*1.4+seed.w*20.);
    float size=(.009+.016*seed.w)*(1.-.6*life);
    v=position.xy;tone=mix(vec3(1.,.72,.26),vec3(.95,.17,.03),life)*smoothstep(0.,.06,life)*(1.-smoothstep(.55,1.,life))*(.65+.35*sin(clock*17.+seed.x*40.))*on;
    vec4 e=viewMatrix*vec4(p,1.);e.xy+=position.xy*size*vec2(1.,1.7);gl_Position=projectionMatrix*e;
   }`,
  fragmentShader:`varying vec2 v;varying vec3 tone;void main(){float d=length(v);gl_FragColor=vec4(tone*(smoothstep(1.,.0,d)+.8*smoothstep(.45,.1,d)),0.);}`}));
 const flakes=[],drop=[];
 for(let i=0;i<Math.round(150*few);i++){flakes.push(r(),r(),r(),r());drop.push(r(-8.2,8.2),r(5,8),r(-7,5.5),0)}
 const ash=batch(art,'Falling ash',flakes,drop,new ShaderMaterial({transparent:true,depthWrite:false,blending:NormalBlending,uniforms,
  vertexShader:`attribute vec4 seed,origin;uniform float clock;varying vec2 v;varying float fade,hue;
   void main(){
    float speed=.022+.02*seed.x,life=fract(clock*speed+seed.y);
    vec3 p=origin.xyz;p.y=mix(origin.y,.1,life);
    p.x+=1.6*life+.35*sin(clock*.6+seed.z*20.);p.z+=.3*cos(clock*.5+seed.w*20.);
    float a=clock*(.6+seed.x)+seed.w*6.283;
    vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy*vec2(1.,.45+.4*sin(a*1.7)));
    v=position.xy;hue=seed.z;fade=smoothstep(0.,.1,life)*(1.-smoothstep(.82,1.,life))*.62;
    vec4 e=viewMatrix*vec4(p,1.);e.xy+=q*(.011+.015*seed.w);gl_Position=projectionMatrix*e;
   }`,
  fragmentShader:`varying vec2 v;varying float fade,hue;void main(){float d=max(abs(v.x)*.9+.3*abs(v.y),abs(v.y));gl_FragColor=vec4(mix(vec3(.24,.21,.24),vec3(.62,.56,.56),hue),fade*smoothstep(1.,.7,d));}`}));
 const halo=batch(art,'Heat',sources.flatMap((p,i)=>[i?.95:3.3,i*.37,0,0]),sources.flatMap((p,i)=>[p[0],p[1]+(i?.15:1.7),p[2],i]),new ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:AdditiveBlending,uniforms,
  vertexShader:`attribute vec4 seed,origin;uniform float clock,heat[5];varying vec2 v;varying float on;
   void main(){v=position.xy;on=heat[int(origin.w+.5)]*(.9+.1*sin(clock*2.3+seed.y*9.));vec4 e=viewMatrix*vec4(origin.xyz,1.);e.xy+=position.xy*seed.x;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying vec2 v;varying float on;void main(){float d=1.-smoothstep(0.,1.,length(v));gl_FragColor=vec4(vec3(.42,.115,.022)*d*d*on*.55,0.);}`}),5);
 function tick(time,s,clip,reduce){
  clock.value=reduce?2.45:time;
  const e=clip?.event,t=clip?.progress??0,surge=Math.sin(Math.PI*Math.min(1,t));
  heat.value[0]=unit(s,'boss').hp>0&&!s.airborne?1+(['gust','rebirth','dive'].includes(e?.kind)?surge:0):.12;
  nests.forEach((id,i)=>{const u=unit(s,id),at=board.spawns[id];
   heat.value[i+1]=u.hp<=0||u.cracked?.15:.55+.3*(3-Math.min(3,u.hatch??3))+(e?.to===at||e?.actor===id?1.2*surge:0)});
  sparks.visible=ash.visible=!reduce;
 }
 return {tick,dispose(){for(const m of [sparks,ash,halo]){m.removeFromParent();m.geometry.dispose();m.material.dispose()}}};
}
