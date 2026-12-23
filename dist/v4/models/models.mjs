import {ShaderMaterial,Mesh} from '../../shrine/vendor/three.module.min.js';
import {makePaint} from '../../shrine/lacquer.mjs';
import {villageQuality} from '../../shrine/resolution.mjs';
import {soldier} from '../../shrine/figures.mjs';
import {clamp} from '../../shrine/forge.mjs';
import {theatre} from '../../v2/show/theatre.mjs';
import {sample,seconds} from '../../v2/show/rehearsal.mjs';
import {refineFigure,triangles} from '../scene/refine.mjs';
import {combHair,finishFigure} from '../scene/surfaces.mjs';
import {sculptLimbs} from '../scene/sculpt.mjs';

const versions=[
 {id:'current',label:'Current'},
 {id:'smooth',label:'Smooth',refine:{}},
 {id:'sculpted',label:'Sculpted',sculpt:true,refine:{head:2,cloth:3,limbs:2,legs:1}},
 {id:'textured',label:'Textured',from:'sculpted'}
];
const views={full:[1,0],bust:[2.5,.5],legs:[2.35,-.85]};
const q=new URLSearchParams(location.search);
const option=(key,list,fallback)=>list.includes(q.get(key))?q.get(key):fallback;
const number=(key,fallback)=>q.has(key)&&Number.isFinite(Number(q.get(key)))?Number(q.get(key)):fallback;
const state={version:option('version',[...versions.map(v=>v.id),'all'],'all'),action:option('action',['idle','move','strike','parry'],'idle'),
 view:option('view',Object.keys(views),'full'),turn:number('turn',0)*Math.PI/180,mesh:q.get('mesh')==='1',t:number('t',0)};
const paused=q.has('t')||matchMedia('(prefers-reduced-motion: reduce)').matches;
let [zoom,lift]=views[state.view];

const $=id=>document.getElementById(id),canvas=document.querySelector('canvas');
const wide=()=>state.version==='all';
// Zooming in draws the figures together so all of them stay in frame.
const spread=()=>Math.max(.7,1.72/zoom);
const stations=()=>wide()?versions.map((v,i)=>({v,p:[(i-(versions.length-1)/2)*spread(),1,0]})):[{v:versions.find(v=>v.id===state.version),p:[0,1,0]}];

function group(id,items,key,change){
 for(const [value,label] of items){
  const b=document.createElement('button');
  b.textContent=label;b.dataset.value=value;
  b.onclick=()=>{state[key]=value;change?.();sync()};
  $(id).append(b);
 }
}
group('versions',[...versions.map(v=>[v.id,v.label]),['all','Side by side']],'version');
group('actions',[['idle','Idle'],['move','Run'],['strike','Attack'],['parry','Parry']],'action',()=>{state.t=0});
group('views',[['full','Full'],['bust','Head'],['legs','Legs']],'view',()=>{[zoom,lift]=views[state.view]});
$('mesh').onclick=()=>{state.mesh=!state.mesh;sync()};
let dirty=true;
function sync(){
 for(const [id,key] of [['versions','version'],['actions','action'],['views','view']])
  for(const b of $(id).children)b.setAttribute('aria-pressed',String(b.dataset.value===state[key]));
 $('mesh').setAttribute('aria-pressed',String(state.mesh));
 dirty=true;
}
sync();

const meshes=root=>{const list=[];root.traverse(o=>{if(o.isMesh&&!o.userData.wire)list.push(o)});return list};
async function start(){
 const art=await makePaint(canvas,'if(abs(mode-6.)<.25)c=mix(c,vec3(.042,.074,.15),.52);');
 const backdrop=theatre(art),{u}=art,rigs={};
 u.sea.value=.032;u.night.value=.077;
 // Hidden lines stay hidden: the wire shares the painted figure's depth.
 const wire=new ShaderMaterial({wireframe:true,transparent:true,depthWrite:false,
  vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.00012*gl_Position.w;}',
  fragmentShader:'void main(){gl_FragColor=vec4(.45,1.,.93,.5);}'});
 const lines=[];
 for(const v of versions){
  await new Promise(r=>requestAnimationFrame(r));
  const rig=soldier('mara',art);
  if(v.sculpt||v.from)sculptLimbs(rig);
  art.illumination?.dress(rig);
  if(v.refine){combHair(rig.root);refineFigure(rig,v.refine)}
  if(v.from){
   // The same sculpture under a new finish, sharing its buffers.
   const model=meshes(rigs[v.from].root);
   meshes(rig.root).forEach((o,i)=>{o.geometry.dispose();o.geometry=model[i].geometry});
   finishFigure(rig);
  }
  v.count=triangles(rig.root);
  for(const o of meshes(rig.root)){const w=new Mesh(o.geometry,wire);w.userData.wire=true;w.visible=false;w.renderOrder=9;o.add(w);lines.push(w)}
  rigs[v.id]=rig;
 }
 let width,height;
 const resize=()=>{
  width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight);
  art.resize(width,height,1,villageQuality(width,height,'auto'));dirty=true;
 };
 new ResizeObserver(resize).observe(canvas);resize();
 let last=0;
 function draw(now){
  requestAnimationFrame(draw);
  const dt=last?Math.min(.1,(now-last)/1000):0;last=now;
  if(document.hidden||paused&&!dirty)return;
  const length=seconds('mara',state.action);
  if(!paused)state.t=(state.t+dt/length)%1;
  const list=stations();
  backdrop({shape:wide()?'study':'single',levels:1,stations:list});
  u.focus.value=.473;u.hit.value=0;u.energy.value.set(.31,.185,.046);u.spell.value.set(-1.11,2.98,.44);
  for(const rig of Object.values(rigs))rig.root.visible=false;
  for(const w of lines)w.visible=state.mesh;
  for(const {v,p} of list){
   const rig=rigs[v.id];rig.root.visible=true;
   sample(rig,'mara',state.action,state.t,u);
   rig.root.position.set(...p);rig.root.rotation.y=state.turn+.487;
  }
  const tall=2.085;
  const span=wide()?Math.max((versions.length+.11)*spread(),tall*width/height/zoom):Math.max(2.38,tall*width/height)/zoom;
  const reach=span*height/width,room=Math.max(0,1-reach/tall);
  const look=[0,1.761+lift*room,0];
  art.draw({look,span,yaw:0,pitch:.153,redraw:dirty,moving:!paused,onPortrait:()=>{dirty=true}});
  dirty=false;
  $('labels').innerHTML=list.map(({v,p})=>'<span style="left:'+art.project([p[0],1,0])[0].toFixed(1)+'px">'+v.label+'<small>'+Math.round(v.count/1000)+'k triangles</small></span>').join('');
  if(document.body.dataset.ready!=='true'){document.body.dataset.ready='true';$('status').hidden=true}
 }
 requestAnimationFrame(draw);
}
const pointers=new Map();let pinch=0;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);pinch=0};
canvas.onpointermove=e=>{
 const old=pointers.get(e.pointerId);if(!old)return;
 pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size===1){state.turn+=(e.clientX-old[0])*.009;lift=clamp(lift+(e.clientY-old[1])*.0024,-.7,.7)}
 else{const [a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom=clamp(zoom*d/pinch,1,4);pinch=d}
 dirty=true;
};
canvas.onpointerup=canvas.onpointercancel=e=>{pointers.delete(e.pointerId);pinch=0};
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0012),1,4);dirty=true},{passive:false});
canvas.onkeydown=e=>{
 const d={ArrowLeft:-.15,ArrowRight:.15}[e.key];
 if(d){state.turn+=d;dirty=true;e.preventDefault()}
};
start().catch(error=>{$('status').hidden=false;$('status').textContent='The model study needs WebGL 2.';console.error(error)});
