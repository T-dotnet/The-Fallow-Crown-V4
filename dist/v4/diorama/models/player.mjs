import * as T from '/shrine/vendor/three.module.min.js';
import {makePaint} from '/shrine/lacquer.mjs';
import {enemy} from '/v2/glassfen/foes.mjs';
import {dressPatrol} from '/shrine/road-foes.mjs';
import {vigil} from '/v3/glassfen/vigil.mjs';
import {detail} from '../figures.mjs';
import {makeFoes,poseFoe} from '../lantern/foes.mjs';
import {v4bPaint} from '/v5/graphics.mjs';
import {photograph} from '../matter.mjs';
import {disc} from '/v4/models/stage.mjs';
import {outfit,textiles} from '../dungeon/regalia.mjs';
import {sheet} from '../dungeon/tiles.mjs';
import {pigments} from '../dungeon/pigments.mjs';
import {patrols} from './cast.mjs';

function remove(actor){
 actor.root.removeFromParent();
 const seen=new Set();
 actor.root.traverse(o=>{
  if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose()}
 });
}
const dungeonModel=spec=>Object.hasOwn(pigments,spec.set);
async function mount(art,spec){
 const {road,id,set,name}=spec;
 const state={active:'none',units:[]};
 let cast={};
 function register(id,name){state.units.push({id,side:'enemy',name,hp:10})}
 if(set==='early'){
  for(const [i,key] of ['mire','extra','thorn'].entries()){
   register(key,patrols[road][i]);cast[key]=enemy(art,key);
  }
  if(road==='glassfen')vigil(art,cast);
  else dressPatrol(art,cast,{id:road});
  art.illumination.field(cast,state);
  detail(cast,{units:state.units.filter(o=>o.id===id)});
  await Promise.all(Object.values(cast).map(o=>o.ready));
  for(const [k,a] of Object.entries(cast))if(k!==id)remove(a);
 }else{
  register(id,name);
  const board={id:road};
  let studio=art;
  if(dungeonModel(spec)){
   const siege=set==='keep',k=pigments[set];
   const hall=board.dungeon={theme:set,siege,place:siege?'keep':undefined,seed:419,
    floor:{crypt:4,foundry:7,court:13,keep:12}[set],foes:[{body:id,key:id,keeper:false}]};
   if(!art.dungeonPaint){
    const paint=art.dungeonPaint=new T.ShaderMaterial({
     defines:art.paint.defines,vertexShader:art.paint.vertexShader,
     fragmentShader:art.paint.fragmentShader,side:art.paint.side,uniforms:art.u
    });
    art.u.hallPaint={value:null};
    paint.fragmentShader='uniform sampler2D hallPaint;\n'+paint.fragmentShader;
    paint.userData.beastFinish=textiles;
   }
   if(art.hallTheme!==set){
    art.u.hallPaint.value?.dispose();
    art.u.hallPaint.value=sheet(set,k,siege);
    art.hallTheme=set;
   }
   studio={...art,paint:art.dungeonPaint,hall:{dress:a=>outfit(a,hall,k)}};
  }
  cast=await makeFoes(studio,board,state);
  art.illumination.field(cast,state);
 }
 const a=cast[id];a.root.updateMatrixWorld(true);
 return a;
}
export async function gallery(canvas){
 if(window.plates)T.DefaultLoadingManager.setURLModifier(url=>{
  if(url.startsWith('data:'))return url;
  const key=new URL(url,'https://atelier.invalid/').pathname;
  const fallback=key.replace('/detail/','/').replace('art/mara','art/faces/mara')
    .replace('art/brocade','art/detail/brocade').replace('art/brush','art/detail/brush');
  const data=window.plates[key]||window.plates[fallback];
  if(!data)throw Error('Missing embedded plate '+key);
  return data;
 });
 const art=await makePaint(canvas);
 const {gl,u}=art;
 art.water.removeFromParent();
 u.climate.value=1;u.horizon.value.set(.08,.124,.193);
 u.veil.value=0;u.focus.value=0;u.sea.value=-1.5;u.beacon.value=0;
 const render=gl.render.bind(gl);
 let applied=false;
 gl.render=(scene,camera)=>{
  if(!applied&&scene!==art.stage){
   const quad=scene.children.find(o=>o.material?.fragmentShader?.includes('developLens'));
   if(quad){photograph(quad.material);applied=true}
  }
  render(scene,camera);
 };
 const base=disc(art);art.stage.add(base);base.position.y=-.009;
 const contacts=Array.from({length:4},()=>new T.Vector3());
 const shade=new T.Mesh(new T.PlaneGeometry(1.82,1.7),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{contacts:{value:contacts}},
  vertexShader:'varying vec2 v;void main(){v=position.xy*vec2(1.,-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;
   uniform vec3 contacts[4];
   void main(){
    float a=.67*exp(-dot(v,v)*7.1);
    for(int i=0;i<4;i++){
     vec2 p=v-contacts[i].xz;
     float foot=exp(-dot(p,p)*157.)*contacts[i].y;
     a+=foot*(1.-a);
    }
    gl_FragColor=vec4(.021,.028,.055,a);
   }`}));

 art.stage.add(shade);shade.rotation.x=-Math.PI/2;shade.position.y=-.004;
 const wire=new T.ShaderMaterial({
  wireframe:true,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.00012*gl_Position.w;}',
  fragmentShader:'void main(){gl_FragColor=vec4(.51,.99,.91,.49);}'});
 const target=new T.Vector3(),focus=new T.Vector3();
 let actor,spec,head,lines=[],feet=[],aspect,size=0;
 function resize(w,h,high=false){
  if(w<1||h<1)return;
  aspect=w/h;size=w*h;
  const quality=high?1:Math.min(window.devicePixelRatio||1,1.7,Math.sqrt(1850000/size));
  art.resize(w,h,quality,'high');
 }
 async function select(next){
  if(actor){remove(actor);actor=null}
  spec=next;
  actor=await mount(art,spec);
  lines=[];
  let count=0;
  const solids=[];
  actor.root.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry;
   if(o.visible)count+=Math.min(g.drawRange.count,(g.index||g.getAttribute('position')).count)/3;
   solids.push(o);
  });
  // Bind the close-up to the posed skull. A charge can carry a muzzle
  // more than a head length beyond the idle position.
  head=actor.neck||actor.root.getObjectByName('Brow')||actor.root.getObjectByName('Visor')
   ||actor.root.getObjectByName('Crimson poll')||actor.root.getObjectByName('Head')
   ||actor.root.getObjectByName('Clapper eye')||actor.root.getObjectByName('Anvil head')
   ||actor.root.getObjectByName('Portcullis');
  if(actor.tick)actor.tick(2.1,false,{action:'idle'});
  else poseFoe(actor,2.1);
  head?.worldToLocal(target.set(0,spec.eye,spec.reach));
  feet=solids.filter(o=>/^(Frost paw|Paw|Hoof|Wax paw|Cloven shoe|Sole|Web|Wax cannon|Bronze talon|Forged claw|Pier)$/.test(o.name)).slice(0,4);
  for(const foot of feet)foot.geometry.computeBoundingBox();
  for(const o of solids){
   const w=new T.Mesh(o.geometry,wire);
   w.visible=false;w.renderOrder=12;w.frustumCulled=false;o.add(w);lines.push(w);
  }
  base.scale.setScalar(spec.id==='thorn'||dungeonModel(spec)?1:.855);
  return Math.round(count);
 }
 function draw(s){
  if(!actor||!size)return;
  const {turn,pitch,zoom,lift,view,mode,action,clock,wireframe}=s;
  const moving=action==='move',striking=action==='attack';
  const time=clock+2.1;
  const progress=striking?Math.min(1,(clock/2.56%1)*1.38):moving?.38:1;
  if(actor.tick)actor.tick(time,false,{action,progress,travel:clock*1.01,distance:spec.id==='extra'?4:1.27,height:0});
  else poseFoe(actor,time,{move:+moving,attack:striking?progress:0});
  actor.root.rotation.y=turn;
  actor.root.updateMatrixWorld(true);
  for(const [i,contact] of contacts.entries()){
   const foot=feet[i];
   if(!foot){contact.set(0,0,0);continue}
   contact.set(0,foot.geometry.boundingBox.min.y,.041).applyMatrix4(foot.matrixWorld);
   contact.y=.86*Math.max(0,Math.min(1,1-6*contact.y));
  }
  for(const w of lines)w.visible=wireframe;
  v4bPaint.value=mode==='v4b';
  const {h,eye,reach,diameter}=spec;
  const animal=spec.id==='thorn'||dungeonModel(spec);
  const high=view==='head',low=view==='legs';
  const y=high?eye:low?Math.min(.26,h*.18):h*.46;
  const attack=striking?Math.sin(Math.PI*progress)**2:0;
  const travel=dungeonModel(spec)?.53:animal?.19:.55;
  const z=high?reach:travel*attack/2;
  const frame=high?(animal?.868:.714):low?(animal?1.37:1.075):diameter+travel*attack;
  const vh=high?(animal?.797:.68):low?.832:Math.max(h+.424,frame*Math.sin(pitch)*1.16);
  const vw=aspect<.84?Math.max(frame*(.7+.3*Math.abs(Math.sin(turn))),high?.775:low?1.01:1.58):frame;
  const span=Math.max(vw,vh*aspect)/zoom;
  if(high&&head)focus.copy(target).applyMatrix4(head.matrixWorld);
  else focus.set(Math.sin(turn)*z,y,Math.cos(turn)*z);
  focus.y+=lift;
  const look=focus.toArray();
  art.draw({look,span,yaw:0,pitch,time,redraw:true,focusBand:null});
 }
 return {resize,select,draw};
}
