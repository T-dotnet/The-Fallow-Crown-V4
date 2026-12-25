// Candlelight for the basilica. The nave, the figures and the table around
// them are painted dark, and only a lit stand or a hero's taper brings the
// paint back. Once every candle burns, the glass lights the whole nave.
import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,group,sin,clamp,smooth,zero,shift,GLAZE,GLOW,METAL,gilt} from '../shrine/forge.mjs';
import {bright} from './rules.mjs';

const wicks=9; // six stands and three tapers
const light=`
uniform vec4 wickLight[${wicks}];uniform float glassLight,wickTime;
vec3 candlelight(vec3 P,vec3 n,float dim){
 // Moonlight through the open roof, enough to read a shape by.
 vec3 sum=mix(vec3(.15,.185,.31)*dim,vec3(.60,.53,.52),glassLight*exp(-.012*dot(P.xz,P.xz)));
 for(int i=0;i<${wicks};i++){
  float w=wickLight[i].w;if(w<=.002)continue;
  vec3 ray=wickLight[i].xyz-P;float d2=dot(ray,ray);if(d2>30.)continue;
  float flick=1.+.07*sin(wickTime*8.3+float(i)*2.4)+.04*sin(wickTime*21.+float(i)*5.);
  float lam=clamp(dot(n,ray*inversesqrt(d2+.01))*.6+.5,0.,1.);
  sum+=vec3(2.25,1.26,.50)*w*flick*lam/(.85+.40*d2)*(1.-smoothstep(10.,30.,d2))*(1.-.62*glassLight);
 }
 return min(sum,vec3(1.9,1.3,.86));
}
`;
const flames=(m,p,k=1)=>m.lathe(p,[[0,.026*k],[.06*k,.055*k],[.15*k,.034*k],[.27*k,.002]],j=>j?'ffe08a':'ff8a2a',GLOW,8);
export {flames};

export function nightfall(art,board){
 const lamps={value:Array.from({length:wicks},()=>new T.Vector4())},all={value:0};
 const levels={value:new Float32Array(board.controls.length)},tick={value:0};
 const shared={wickLight:lamps,glassLight:all,wickTime:tick},done=new WeakSet();
 // The land and the glass read these.
 art.nave={levels,all};
 const edits=[
  // Painted stone, metal, cloth and every figure. Flames keep their own light,
  // and so do spells, which are added below this line.
  ['c-=max(c-.73,0.)*.539*relief;',s=>s+'\n if(abs(mode-'+GLOW.toFixed(1)+')>.25)c*=candlelight(world,n,'+'NAVE_DIM);'],
  ['gl_FragColor=vec4(mist(c,p),bank);',()=>'c*=candlelight(p,vec3(0.,1.,0.),.8);\n gl_FragColor=vec4(mist(c,p),bank);'],
  // The table keeps only a trace of its gold.
  ['gl_FragColor=vec4(colour,0.);',()=>'colour*=candlelight(vec3(pos.x,0.,pos.y),vec3(0.,1.,0.),.62)*vec3(.62,.72,1.);\n    gl_FragColor=vec4(colour,0.);'],
  ['gl_FragColor=vec4(tone*light,.28);',()=>'gl_FragColor=vec4(tone*light*mix(vec3(.24,.23,.32),vec3(.72,.68,.66),glassLight),.28);']
 ];
 function darken(material){
  if(!material?.fragmentShader||done.has(material))return;
  done.add(material);
  let s=material.fragmentShader;
  if(!s.includes('candlelight(')){
   const edit=edits.find(([mark])=>s.includes(mark));
   if(!edit)return;
   s=s.replace(edit[0],()=>edit[1](edit[0])).replace('NAVE_DIM',s.includes('varying float figure')?'mix(1.,2.1,step(.5,figure))':'1.');
   s=s.replace('void main(){',()=>light+'void main(){');
   material.fragmentShader=s;
  }
  Object.assign(material.uniforms,shared);material.needsUpdate=true;
 }
 const cover=()=>art.stage.traverse(o=>[o.material].flat().forEach(darken));
 darken(art.paint);cover();

 // Warm ground marks exactly the squares that count as bright.
 const floor=board.cells.filter(c=>c.kind!=='water'),geo=new T.BufferGeometry(),at=[],uv=[],index=[];
 floor.forEach((c,i)=>{
  for(const [x,z] of [[-1,1],[1,1],[1,-1],[-1,-1]]){at.push(c.x+x*.47,c.y+.024,c.z+z*.47);uv.push(x,z)}
  const n=i*4;index.push(n,n+1,n+2,n,n+2,n+3);
 });
 const glow=new T.Float32BufferAttribute(new Float32Array(floor.length*4),1);
 geo.setAttribute('position',new T.Float32BufferAttribute(at,3));geo.setAttribute('corner',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('glow',glow);geo.setIndex(index);
 const pool=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{...shared,reflection:art.u.reflection},
  vertexShader:`attribute vec2 corner;attribute float glow;varying vec2 q;varying float g;
   void main(){q=corner;g=glow;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q;varying float g;uniform float reflection;
   void main(){
    if(g<.01||reflection>.5)discard;
    vec2 e=abs(q);float edge=smoothstep(.80,.97,max(e.x,e.y));
    gl_FragColor=vec4(vec3(1.,.60,.20)*g*(.06+.26*edge),0.);
   }`,
  transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}));
 pool.name='Bright squares';pool.renderOrder=2;pool.frustumCulled=false;art.hidden.add(pool);

 // Each hero has a taper from the altar floating at the shoulder.
 const root=group(art.solids),tapers={};root.name='Tapers';
 const taper=id=>tapers[id]??=(()=>{
  const m=new Forge();
  m.lathe(zero,[[0,.03],[.02,.075],[.04,.03]],gilt,METAL,9);
  m.lathe([0,.03,0],[[0,.034],[.2,.03],[.21,.012]],'c4221f',GLAZE,7);
  flames(m,[0,.25,0],.8);
  return m.bake(root,art.paint,zero);
 })();
 const lit=(s,i)=>+(!!s.solved||s.bells.includes(board.controls[i]));
 let marks='',from,to;
 return {cover,update(s,e,t,time,still,units){
  const next=e?.frame||s,k=e?smooth(.2,.72,clamp(t)):1;
  tick.value=time;
  board.controls.forEach((q,i)=>{
   const v=levels.value[i]=lit(s,i)+(lit(next,i)-lit(s,i))*k,p=shift(board.point(q),0,1.12,-.05);
   lamps.value[i].set(...p,1.35*v);
  });
  all.value=+!!s.solved+(+!!next.solved-+!!s.solved)*k;
  art.u.beacon.value=1.2*all.value;
  const heroes=s.units.filter(u=>u.side==='hero');
  for(let i=0;i<3;i++){
   const u=heroes[i],after=u&&next.units.find(v=>v.id===u.id),body=u&&units[u.id]?.root,lamp=lamps.value[6+i];
   if(!body){lamp.w=0;continue}
   const on=+(u.hp>0)+(+(after?.hp>0)-+(u.hp>0))*k,m=taper(u.id),p=body.position;
   m.visible=on>.05;
   m.position.set(p.x+.36,p.y+1.02+(still?0:.03*sin(time*1.7+i*2)),p.z+.08);m.scale.setScalar(Math.max(.05,on));
   lamp.set(m.position.x,m.position.y+.32,m.position.z+.12,.72*on);
  }
  const key=s=>s.solved+s.bells.join()+s.units.map(u=>u.side==='hero'?u.at+(u.hp>0):'').join();
  const stamp=key(s)+'|'+key(next)+'|'+k.toFixed(2);
  if(stamp===marks)return;
  marks=stamp;
  from=floor.map(c=>s.solved?0:+bright(board,s,c.id));to=next===s?from:floor.map(c=>next.solved?0:+bright(board,next,c.id));
  floor.forEach((c,i)=>{for(let j=0;j<4;j++)glow.array[i*4+j]=from[i]+(to[i]-from[i])*k});
  glow.needsUpdate=true;
 }};
}
