import * as T from './vendor/three.module.min.js';
import {field,cell,point,goal} from './board.mjs';
import {floorAt,tide,people,unitPlace} from './director.mjs';
import {rgb,add,mul,cos,sin,clamp,TAU} from './forge.mjs';

const palette={move:'68f3de',jump:'8abaff',strike:'ff7757',bash:'ff895c',lightning:'a8ceff',frost:'7ceaff',ember:'ff803a',
 'art-archer':'ff9567','art-mage':'7ceaff','art-healer':'87ffbc','art-guard':'ffd979'};
const corner=[[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]];
const vertexShader=`
 attribute vec3 pigment;
 attribute float mark;
 varying vec2 coord;
 varying float level;
 varying vec3 tint;
 void main(){
  coord=uv;level=mark;tint=pigment;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }
`;
const fragmentShader=`
 varying vec2 coord;
 varying float level;
 varying vec3 tint;
 uniform float current;
 void main(){
  vec2 p=abs(coord),d=fwidth(coord)*.64;
  float edge=max(p.x,p.y);
  float aa=clamp(min(d.x,d.y),.004,.045);
  float cut=max(edge,(p.x+p.y+.115)*.5);
  float a=1.-smoothstep(.97-aa,.97+aa,cut);
  float stroke=smoothstep(.924-aa,.935+aa,cut);
  float corners=smoothstep(.61,.67,min(p.x,p.y));
  float rim=1.-smoothstep(.0,.032+aa,abs(cut-.871));
  float radius=length(coord);
  float circle=1.-smoothstep(.0,.026+aa,abs(radius-.745));
  float gem=1.-smoothstep(.10,.12+aa,abs(p.x-.745)+abs(p.y-.745));
  float pulse=.5+.5*sin(current*3.);
  vec3 c=tint;float alpha;
  // A diagonal cross remains readable inside legal movement squares and
  // distinguishes danger from an ordinary red target even without colour.
  float danger=step(9.5,level);
  float tag=level-10.*danger;
  if(tag<.5){alpha=.19*stroke+.26*corners*rim;}
  else if(tag<1.5){
   alpha=.124+.071*edge+.51*stroke+.31*corners*rim+.58*gem;
   c=mix(tint,vec3(1.,.99,.78),gem*.75+corners*stroke*.42);
  }else if(tag<2.5){
   alpha=.19+.12*pulse+.65*stroke+.37*rim+gem;
   c=mix(tint,vec3(1.),.4*stroke);
  }else if(tag<3.5){
   alpha=.21+.38*stroke+.88*circle+.08*pulse+.53*corners*rim;
  }else{
   alpha=stroke*.66+circle*.64+.06+.48*gem;
  }
  if(danger>.5){
   float markX=(1.-smoothstep(.049,.095+aa,abs(p.x-p.y)))*(1.-smoothstep(.41,.498,edge));
   float inner=1.-smoothstep(.015,.05+aa,abs(cut-.756));
   float hazard=markX*.96+inner*.68+.21+.09*pulse;
   c=mix(c,mix(vec3(.91,.047,.025),vec3(1.,.51,.162),markX),min(1.,hazard*1.72+(tag<.5?.6:.08)));
   alpha=max(alpha,min(.98,hazard));
  }
  gl_FragColor=vec4(c,min(1.,alpha)*a);
 }`;
function batch(art,material,limit,parts){
 const geometry=new T.BufferGeometry(),attrs={};
 for(const [name,n] of Object.entries(parts)){
  const a=attrs[name]=new T.BufferAttribute(new Float32Array(limit*n),n);
  geometry.setAttribute(name,a.setUsage(T.DynamicDrawUsage));
 }
 const m=new T.Mesh(geometry,material);m.frustumCulled=false;art.hidden.add(m);
 const commit=n=>{m.visible=n>0;geometry.setDrawRange(0,n);for(const a of Object.values(attrs))a.needsUpdate=true};
 return {m,attrs,commit};
}
export function createGrid(art){
 const clock={value:0};
 const tiles=batch(art,new T.ShaderMaterial({uniforms:{current:clock},vertexShader,fragmentShader,transparent:true,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),field.length*6,{position:3,pigment:3,uv:2,mark:1});
 const path=batch(art,new T.ShaderMaterial({vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.,.894,.51,.96);}',depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide}),1200,{position:3});
 tiles.m.renderOrder=5;path.m.renderOrder=7;
 let stamp='';
 const py=(s,id)=>Math.max(floorAt(s,id),tide(s))+.046;
 function update(vm,time){
  clock.value=time;
  const {s,mode='',choices={},selected,review,hover,inspect,busy}=vm;
  const warning=vm.warning?.tiles||[];
  const enabled=!(inspect||busy||s.result||vm.clean);
  const moving=mode.startsWith('move-');
  const ally=moving||mode.startsWith('art-')?s.allies?.find(a=>a.hp&&mode.endsWith('-'+a.id)):null;
  const origin=ally?.at||s.at,color=palette[moving?'move':mode];
  const identity=enabled?[origin,s.turn,s.rune,vm.objectiveTiles?.join(),warning.join(''),mode,selected,hover,Object.keys(choices).join(''),Object.keys(s.ice).join(''),review?.tiles.join('')].join('|'):'off';
  if(stamp===identity)return;
  stamp=identity;
  if(!enabled){tiles.commit(0);path.commit(0);return}
  const {position,pigment,mark,uv}=tiles.attrs;
  const steps=review?.path?.length?review.path:choices[hover]||[];
  let j=0;
  for(const a of field){
   const id=a.id;let tag=0,c='c9b791';
   if(a.kind==='~'&&!warning.includes(id)&&!s.ice[id]&&!choices[id]&&!review?.tiles.includes(id)&&id!==origin)continue;
   if(!s.boss&&(vm.objectiveTiles||[goal]).includes(id)){tag=4;c='ffbe47'}
   if(a.kind==='+'&&!s.rune){tag=4;c='78f5ed'}
   if(choices[id]){tag=1;c=color||'edd482'}
   if(steps.includes(id)||review?.tiles.includes(id)){tag=2;c=color||'ffda83'}
   if(id===origin){tag=4;c='ffe396'}
   if(id===hover&&choices[id]||id===selected){tag=3;c='ffe69c'}
   if(warning.includes(id))tag+=10;
   if(s.boss&&a.kind==='='&&tide(s)>0&&tag===0){tag=4;c='54cbdf'}
   const y=py(s,id);
   for(const [x,z] of corner){
    position.setXYZ(j,a.x+.5*x,y,a.z+.5*z);uv.setXY(j,x,z);mark.setX(j,tag);pigment.setXYZ(j++,...rgb(c));
   }
  }
  tiles.commit(j);j=0;
  const put=v=>path.attrs.position.setXYZ(j++,...v);
  if(steps.length>1){
   for(let i=1;i<steps.length;i++){
    const a=point(steps[i-1]),b=point(steps[i]);
    a[1]=py(s,steps[i-1])+.036;b[1]=py(s,steps[i])+.036;
    const dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz);
    const cross=[dz/d,0,-dx/d];
    const p=(u,w)=>add([a[0]+u*dx,a[1]+u*(b[1]-a[1])+(mode==='jump'?.69*sin(u*Math.PI):0),a[2]+u*dz],mul(cross,w));
    for(let n=0;n<10;n++){
     const x=n*.1+.01,y=x+.069;
     if(i===1&&n<3||i===steps.length-1&&n>6)continue;
     [p(x,-.025),p(y,-.025),p(y,.025),p(x,-.025),p(y,.025),p(x,.025)].forEach(put);
    }
    if(i===steps.length-1)[p(.59,-.116),p(.901,0),p(.59,.116)].forEach(put);
   }
  }
  path.commit(j);
 }
 // Intersect every projected cell at its real height. Two legal terraces
 // may overlap, so a press on a tile's centre must beat the nearer edge.
 function pick(vm,x,y,view,strict=false,giant=null){
  const {s,choices={}}=vm;
  const tiles=[];
  const pitch=sin(view.pitch),sy=sin(view.yaw),cy=cos(view.yaw);
  const size=art.gl.domElement.clientWidth/view.span;
  for(const a of field){
   const [px,py0,depth]=art.project([a.x,py(s,a.id),a.z]);
   const dx=(x-px)/size,dz=(y-py0)/(size*pitch);
   const d=Math.max(Math.abs(dx*cy+dz*sy),Math.abs(-dx*sy+dz*cy));
   if(d>.51&&(strict||!choices[a.id]))continue;
   const gap=Math.hypot(x-px,y-py0);
   if(d<=.51||gap<18)tiles.push({id:a.id,depth,d,gap,at:d<=.515});
  }
  tiles.sort((a,b)=>Number(b.at)-Number(a.at)||(a.at?a.depth-b.depth:a.d-b.d));
  const units=[];
  for(const u of people(s))if(u.hp){
   if(giant&&s.foes.some(part=>part.id===u.id)){
    const points=[giant.anchor(u.id)];
    if(u.id==='halo')points.push(giant.anchor('face'));
    for(const q of points){
     const [px,py0,depth]=art.project(q);
     const d=Math.hypot(x-px,y-py0);
     if(d<Math.max(strict?12:19,size*(u.id==='halo'?.824:.739)))units.push({...u,depth,gap:d,part:u.id});
    }
    continue;
   }
   const p=unitPlace(s,u.at,u.id);p[1]+=u.id==='thorn'?.55:.75;
   const [px,py0,z]=art.project(p);
   const dx=Math.abs(x-px),dy=Math.abs(y-py0),height=size*cos(view.pitch);
   // The broad hit area helps on bare terrain. A lit square under a
   // shoulder or weapon must still accept taps right up to its edge.
   const core=dx<=Math.max(2.5,size*.115)&&dy<=height*(y<py0?.51:.36);
   if(dx<Math.max(14,size*.33)&&dy<Math.max(16,height*.55))
    units.push({...u,depth:z,gap:Math.hypot(dx,dy),core});
  }
  // Keep the large body and boss-part hit areas, but give precise taps
  // near a character or lit tile centre priority over a neighbour's padding.
  const radius=size*.25;
  units.sort((a,b)=>Math.min(a.gap,radius)-Math.min(b.gap,radius)||a.depth-b.depth);
  const unit=units[0];
  let direct;
  for(const p of tiles)if(p.at&&choices[p.id]&&(!direct||p.gap<direct.gap))direct=p;
  // A fighter's torso often covers the edge of a lit tile on the row behind.
  // Keep the square's centre tappable but never turn a body tap into a move.
  if(unit&&direct&&direct.gap>1&&(unit.core||unit.part&&unit.gap<direct.gap))
   return {id:unit.at,actor:unit.id,part:unit.part};
  if(unit&&choices[unit.at]&&(!direct||direct.id===unit.at||direct.d>.25||unit.gap<=direct.gap))
   return {id:unit.at,part:unit.part};
  if(direct)return direct;
  if(unit)return {id:unit.at,actor:unit.id,part:unit.part};
  return tiles.find(t=>choices[t.id])||tiles[0]||null;
 }
 return {update,pick};
}
