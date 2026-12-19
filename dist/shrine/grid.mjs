import * as T from './vendor/three.module.min.js';
import {field,point,goal} from './board.mjs';
import {floorAt,tide,people,unitPlace} from './director.mjs';
import {rgb,add,mul,cos,sin} from './forge.mjs';

const palette={move:'23f9da',jump:'8abaff',strike:'ff7757',bash:'ff895c',lightning:'a8ceff',frost:'7ceaff',ember:'ff803a',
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
 const vec3 ink=vec3(.012,.054,.079);
 const vec3 gold=vec3(1.,.706,.163);
 const vec3 ivory=vec3(1.,.969,.757);
 const vec3 scarlet=vec3(1.,.126,.045);
 vec4 coat=vec4(0.);
 // The dark keyline keeps enamel visible on both pale slate and gold trim.
 // Composite the layers in premultiplied space, including the clear centre.
 void lay(vec3 c,float a){coat=mix(coat,vec4(c,1.),clamp(a,0.,1.));}
 float aa;
 float below(float d){return 1.-smoothstep(-aa,aa,d);}
 float stroke(float d,float w){return below(abs(d)-w);}
 void main(){
  vec2 q=abs(coord);
  float edge=max(q.x,q.y),side=min(q.x,q.y);
  float cut=max(edge,(q.x+q.y+.181)*.5);
  float r=length(coord);
  vec2 pixel=fwidth(coord);
  aa=clamp(max(pixel.x,pixel.y)*.44,.003,.079);
  float small=smoothstep(.028,.071,aa);
  float pulse=.5+.5*sin(current*3.);
  float danger=step(9.5,level);
  float tag=level-10.*danger;
  float corner=abs(q.x-.747)+abs(q.y-.747);
  float mask=below(cut-.987);
  float band=.034+aa*.53;
  float border=.913-aa*.56;
  if(tag<.5){
   lay(tint,.17*stroke(cut-.949,.019));
  }else if(tag>4.5&&tag<6.5){
   // Hostile targets use a broken ring and four inward-pointing spears.
   // Keep a red silhouette even when the target is selected in gold.
   float chosen=step(5.5,tag);
   float radius=.80+.04*pulse;
   float spear=max(.487+.072*chosen+1.94*side-edge,edge-.937);
   float ring=stroke(r-radius,.053+.52*aa);
   float rim=stroke(cut-border,band);
   lay(vec3(.745,.025,.007),.43+.17*edge);
   lay(ink,.94*stroke(cut-border,.084+aa));
   lay(mix(scarlet,gold,chosen),rim);
   lay(ink,.97*stroke(r-radius,.112+.54*aa));
   lay(mix(scarlet,gold,chosen),ring);
   lay(ivory,.93*ring*smoothstep(.36,.55,side));
   lay(vec3(.34,.017,.01),below(spear-.106));
   lay(ivory,below(spear));
   lay(scarlet,below(spear+.098));
  }else if(tag>3.5&&tag<4.5){
   // A distinct compass disk marks the current actor and objectives.
   float point=max(.486+2.13*side-edge,edge-.89);
   lay(ink,.88*stroke(r-.749,.098+.64*aa));
   lay(tint,stroke(r-.749,.043+.61*aa));
   lay(ink,below(point-.091));
   lay(tint,below(point));
  }else{
   float route=step(1.5,tag)*(1.-step(3.5,tag));
   float here=step(2.5,tag)*(1.-step(3.5,tag));
   vec3 enamel=mix(tint,gold,route);
   float rail=stroke(cut-border,band);
   // Restrict the darker wash to playable tiles. Keep the centre translucent
   // for planks, reeds, ice and water, with an ivory landing mark for taps.
   lay(enamel*vec3(.48,.739,.85),.45+.177*edge+.054*pulse*route);
   lay(enamel,.25*smoothstep(.58,.84,cut));
   lay(ink,.9*stroke(cut-border,band+.046+.55*aa));
   lay(mix(enamel,ivory,.11+.21*here),rail);
   lay(ink,.95*below(corner-.163));
   lay(mix(enamel,ivory,.84),below(corner-.109));
   if(tag>6.5){
    float axis=min(abs(q.x-q.y),2.*side);
    // Eight-point star for an elemental cast.
    float sigil=r-.175-.159*below(axis-.076);
    lay(ink,.98*below(sigil-.056));
    lay(ivory,below(sigil));
   }else if(tag<1.5){
    float diamond=q.x+q.y-.125-.05*small;
    lay(ink,.85*below(diamond-.061));
    lay(mix(enamel,ivory,.69),below(diamond));
   }
   if(here>.5){
    float ring=r-.554-.041*pulse;
    lay(ink,.88*stroke(ring,.113));
    lay(ivory,stroke(ring,.053+.34*aa));
   }
  }
  if(danger>.5){
   // The cross marks incoming damage, never a direct attack order.
   // Keep a traversable tile's outer edge and route colour visible.
   float x=max(abs(q.x-q.y)-.082,edge-.451);
   float line=cut-.70;
   lay(vec3(.857,.034,.018),.28*below(line));
   lay(ink,.87*max(stroke(line,.079),below(x-.058)));
   lay(scarlet,stroke(line,.034+.39*aa));
   lay(vec3(1.,.385,.087),below(x));
  }
  gl_FragColor=coat*mask;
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
 const tiles=batch(art,new T.ShaderMaterial({uniforms:{current:clock},vertexShader,fragmentShader,premultipliedAlpha:true,transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),field.length*6,{position:3,pigment:3,uv:2,mark:1});
 const path=batch(art,new T.ShaderMaterial({
  vertexShader:'attribute vec3 pigment;varying vec3 dye;void main(){dye=pigment;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 dye;void main(){gl_FragColor=vec4(dye,1.);}',
  depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true
 }),1200,{position:3,pigment:3});
 tiles.m.renderOrder=5;path.m.renderOrder=7;
 let stamp='',last;
 const py=(s,id)=>Math.max(floorAt(s,id),tide(s))+.046;
 function update(vm,time){
  clock.value=vm.reduce?0:time;
  const {s,mode='',choices={},attackTiles=[],selected,review,hover,inspect,busy}=vm;
  const warning=vm.warning?.tiles||[];
  const enabled=!(inspect||busy||s.result||vm.clean);
  const moving=mode.startsWith('move-');
  const ally=moving||mode.startsWith('art-')?s.allies?.find(a=>a.hp&&mode.endsWith('-'+a.id)):null;
  const origin=ally?.at||s.at,color=palette[moving?'move':mode];
  const identity=enabled?[origin,s.turn,s.rune,vm.objectiveTiles?.join(),warning.join(''),attackTiles.join(),mode,selected,hover,Object.keys(choices).join(''),Object.keys(s.ice).join(''),review?.tiles.join('')].join('|'):'off';
  if(stamp===identity&&last===s)return;
  last=s;
  stamp=identity;
  if(!enabled){tiles.commit(0);path.commit(0);return}
  const {position,pigment,mark,uv}=tiles.attrs;
  const walking=mode==='move'||mode==='jump'||moving;
  const hostile=new Set(s.foes.filter(f=>f.hp>0&&(choices[f.at]||attackTiles.includes(f.at))).map(f=>f.at));
  const steps=review?.path?.length?review.path:choices[hover]||[];
  let j=0;
  for(const a of field){
   const id=a.id;let tag=0,c='c9b791';
   if(a.kind==='~'&&!hostile.has(id)&&!warning.includes(id)&&!s.ice[id]&&!choices[id]&&!review?.tiles.includes(id)&&id!==origin)continue;
   if(!s.boss&&(vm.objectiveTiles||[goal]).includes(id)){tag=4;c='ffbe47'}
   if(a.kind==='+'&&!s.rune){tag=4;c='78f5ed'}
   if(choices[id]){tag=walking||mode==='art-healer'||mode==='art-guard'?1:7;c=color||'edd482'}
   if(steps.includes(id)||review?.tiles.includes(id)){tag=2;c=color||'ffda83'}
   if(id===origin){tag=4;c='ffe396'}
   if(id===hover&&(choices[id]||hostile.has(id))||id===selected){tag=3;c='ffe69c'}
   if(hostile.has(id))tag=tag===3?6:5;
   if(warning.includes(id))tag+=10;
   if(s.boss&&a.kind==='='&&tide(s)>0&&tag===0){tag=4;c='54cbdf'}
   const y=py(s,id);
   for(const [x,z] of corner){
    position.setXYZ(j,a.x+.5*x,y,a.z+.5*z);uv.setXY(j,x,z);mark.setX(j,tag);pigment.setXYZ(j++,...rgb(c));
   }
  }
  tiles.commit(j);j=0;
  // Draw an ink backing beneath the entire route before the gold inlay.
  // Joins then read as one line, even on stairs or through a companion.
  if(steps.length>1)for(const under of [true,false]){
   const dye=rgb(under?'172029':'ffef96');
   const put=v=>{
    path.attrs.position.setXYZ(j,...v);
    path.attrs.pigment.setXYZ(j++,...dye);
   };
   for(let i=1;i<steps.length;i++){
    const a=point(steps[i-1]),b=point(steps[i]);
    a[1]=py(s,steps[i-1])+.036;b[1]=py(s,steps[i])+.036;
    const dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz);
    if(!d)continue;
    const cross=[dz/d,0,-dx/d];
    const p=(u,w)=>add([a[0]+u*dx,a[1]+u*(b[1]-a[1])+(mode==='jump'?.69*sin(u*Math.PI):0),a[2]+u*dz],mul(cross,w));
    const w=under?.078:.04,final=i===steps.length-1;
    const start=i===1?.225:-w,finish=final?.696:1+w;
    const count=mode==='jump'?12:1;
    for(let n=0;n<count;n++){
     const x=start+n*(finish-start)/count,y=x+(finish-start)/count;
     [p(x,-w),p(y,-w),p(y,w),p(x,-w),p(y,w),p(x,w)].forEach(put);
    }
    if(final){
     const base=under?.612:.646,wing=under?.192:.127;
     [p(base,-wing),p(under?.997:.919,0),p(base,wing)].forEach(put);
    }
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
