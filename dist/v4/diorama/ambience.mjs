// Willow leaves on the wind and spray at the foot of the falls. Two small
// batches, moved entirely in their shaders.
import {InstancedBufferGeometry,InstancedBufferAttribute,Float32BufferAttribute,Mesh,ShaderMaterial,DoubleSide} from '../../shrine/vendor/three.module.min.js';
import {rng} from '../../shrine/forge.mjs';
import {noise} from './matter.mjs';

function batch(count,corners,index,seeds,where,material,name,art){
 const g=new InstancedBufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(corners,3));g.setIndex(index);
 g.setAttribute('seed',new InstancedBufferAttribute(new Float32Array(seeds),4));
 g.setAttribute('origin',new InstancedBufferAttribute(new Float32Array(where),3));
 g.instanceCount=count;
 const mesh=new Mesh(g,material);mesh.name='Diorama · '+name;mesh.frustumCulled=false;mesh.renderOrder=4;
 art.hidden.add(mesh);return mesh;
}
export function ambience(art){
 const r=rng(6604),clock={value:0},shared={clock,sun:art.u.sun,sea:art.u.sea};
 const leaves=new ShaderMaterial({side:DoubleSide,transparent:true,depthWrite:false,uniforms:shared,
  vertexShader:`attribute vec4 seed;attribute vec3 origin;uniform float clock,sea;varying vec2 v;varying float fade,face,hue;
   void main(){
    float life=fract(clock*(.052+.035*seed.x)+seed.y),t=life*(9.+5.*seed.x);
    vec3 p=origin+vec3(.86,0.,.5)*(.36*t+.35*sin(t*.7+seed.z*6.));
    p.x+=.23*sin(t*1.9+seed.w*6.);p.z+=.19*cos(t*1.6+seed.z*9.);
    p.y=max(sea+.02,origin.y-t*.31+.12*sin(t*2.1+seed.x*8.));
    float a=t*2.3+seed.w*6.283,b=.9*sin(t*2.1+seed.z*6.);
    vec3 q=position*(.055+.035*seed.z);
    q=vec3(q.x,-q.y*sin(b),q.y*cos(b)+q.z);
    q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz;
    v=position.xy;hue=seed.x;face=abs(cos(b));
    fade=smoothstep(0.,.08,life)*(1.-smoothstep(.84,1.,life));
    gl_Position=projectionMatrix*viewMatrix*vec4(p+q,1.);
   }`,
  fragmentShader:`varying vec2 v;varying float fade,face,hue;
   void main(){
    vec3 c=mix(vec3(.55,.13,.05),vec3(.86,.42,.10),hue)*(.62+.45*face);
    c*=1.-.35*(1.-smoothstep(.0,.09,abs(v.x)));
    gl_FragColor=vec4(c,fade);
   }`});
 const seeds=[],where=[],n=54;
 for(let i=0;i<n;i++){seeds.push(r(),r(),r(),r());where.push(r(-6.1,-3.2),r(2.5,4.1),r(-2.1,.8))}
 const leafMesh=batch(n,[0,-1,0,.34,-.2,0,.22,.45,0,0,1,0,-.22,.45,0,-.34,-.2,0],[0,1,2,0,2,3,0,3,4,0,4,5],seeds,where,leaves,'Falling leaves',art);

 const spray=new ShaderMaterial({transparent:true,depthWrite:false,uniforms:shared,
  vertexShader:`attribute vec4 seed;attribute vec3 origin;uniform float clock,sea;varying vec2 v;varying float fade;varying vec3 w;
   void main(){
    float life=fract(clock*(.17+.09*seed.x)+seed.y);
    vec3 p=origin+vec3((seed.z-.5)*.5+.22*life,sea+.05+.42*life*(.5+seed.x),(seed.w-.3)*.3+.16*life);
    v=position.xy;w=p*3.+seed.xyz*9.;
    fade=smoothstep(0.,.22,life)*(1.-smoothstep(.35,1.,life))*.30;
    vec4 e=viewMatrix*vec4(p,1.);e.xy+=position.xy*(.15+.30*life);
    gl_Position=projectionMatrix*e;
   }`,
  fragmentShader:noise+`varying vec2 v;varying float fade;varying vec3 w;
   void main(){
    float d=1.-smoothstep(.1,1.,length(v));
    gl_FragColor=vec4(.86,.90,.89,d*d*fade*(.45+.9*mNoise(vec3(v*1.7,0.)+w)));
   }`});
 const puffs=[],feet=[];
 for(const [x,z] of [[-.22,-.06],[1.47,.0],[2.13,-.03]])for(let i=0;i<9;i++){puffs.push(r(),(i+r())/9,r(),r());feet.push(x,0,z)}
 const mist=batch(27,[-1,-1,0,1,-1,0,1,1,0,-1,1,0],[0,1,2,0,2,3],puffs,feet,spray,'Fall spray',art);
 return {tick(time,reduce){clock.value=reduce?2.45:time;leafMesh.visible=!reduce},
  dispose(){for(const m of [leafMesh,mist]){m.removeFromParent();m.geometry.dispose();m.material.dispose()}}};
}
