// The first leaf is a little physical theatre. The nib and the drawing
// share one arc length, and the knife and the shaved vellum one edge.
// All poses are functions of the narration clock, including the shavings.
import * as T from '../shrine/vendor/three.module.min.js';
import {isPainted} from '../v3/routes.mjs';
import {mobileDisplay} from '../shrine/resolution.mjs';
import {rng,mix,smooth,clamp,lerp,shift,PI,TAU,sin,cos} from '../shrine/forge.mjs';
import {cues,leaves} from './cues.mjs';
import {mapCanvas,surface} from './lesson-map.mjs';
import {handwriting,first,last,shoot,bud,scrapeX} from './lesson-ink.mjs';
import {well,quill,scraper,carving,wood,furniture} from './lesson-tools.mjs';
import {isV5} from '../v5/film/edition.mjs';
import {overtureSet} from '../v5/film/overture-set.mjs';

const [memory,paint,teacher,night]=cues;
const end=leaves[0].end;
const start=paint.start+.11,finish=start+paint.voice*.633;
const restore=night.start+.39,flowers=night.start+1.81,bloom=night.start+night.voice+.159;
const contact=teacher.start+1.507,shaved=teacher.start+teacher.voice-.123;
const texture=canvas=>{
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;
 return map;
};

// Defocus the detailed planar surfaces in their own mip chains. A small
// circle of confusion in screen space needs no second scene render.
function painted(canvas,lens,detailWidth=0){
 const material=new T.MeshStandardMaterial({map:texture(canvas),roughness:.85});
 const detail=detailWidth?texture(mapCanvas(detailWidth)):null;
 if(detail)material.addEventListener('dispose',()=>detail.dispose());
 material.customProgramCacheKey=()=>detail?'survey-detail':'survey';
 material.onBeforeCompile=shader=>{
  shader.uniforms.lens=lens;
  if(detail){
   shader.uniforms.surveyDetail={value:detail};
   shader.fragmentShader='uniform sampler2D surveyDetail;\n'+shader.fragmentShader;
  }
  shader.fragmentShader='uniform vec2 lens;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   float spread=smoothstep(.068,1.053,abs(vViewPosition.z-lens.x))*lens.y;
   vec2 dx=dFdx(vMapUv)*spread;
   vec2 dy=dFdy(vMapUv)*spread;
   float bias=log2(1.+spread);
   vec4 cloth=texture2D(map,vMapUv,bias);
   if(spread>.11){
    cloth=.36*cloth+.16*(texture2D(map,vMapUv+dx,bias)+texture2D(map,vMapUv-dx,bias)
      +texture2D(map,vMapUv+dy,bias)+texture2D(map,vMapUv-dy,bias));
   }
   ${detail?`
   vec2 inset=(vMapUv-vec2(.54,.46))/.30+.5;
   vec2 margin=min(inset,1.-inset);
   float weight=smoothstep(.0,.085,min(margin.x,margin.y));
   vec4 lines=texture2D(surveyDetail,inset,log2(1.+.45*spread));
   cloth=mix(cloth,lines,weight);
   `:''}
   vec3 honey=cloth.rgb;
   float foil=smoothstep(.4,.87,honey.r)*smoothstep(.129,.368,honey.g-honey.b);
   float shine=pow(max(0.,cos(vMapUv.x*31.+vMapUv.y*9.+cameraPosition.x*.77)),8.);
   diffuseColor.rgb*=honey+vec3(.197,.142,.051)*foil*shine;
  `);
 };
 return material;
}
function flat(scene,w,h,material,position){
 const card=new T.Mesh(new T.PlaneGeometry(w,h),material);
 card.rotation.x=-PI/2;card.position.set(...position);scene.add(card);
 return card;
}
function table(scene,lens,detailWidth){
 const top=flat(scene,36,31,painted(wood(),lens),[0,-.089,0]);
 top.name='The carver’s desk';
 carving(scene);
 const page=new T.PlaneGeometry(10,7,100,70);
 page.rotateX(-PI/2);
 const a=page.attributes.position,r=rng(2327);
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),z=a.getZ(i);
  const edge=smooth(3.93,5,Math.abs(x)),lip=smooth(2.94,3.5,Math.abs(z));
  const h=edge*(.042+.053*cos(z*1.7+x)) + lip*(.038+.043*sin(x*2.4))+
   edge*lip*(.177+.071*cos(x+z))+(edge+lip)*r(-.005,.005);
  a.setXYZ(i,x+edge*r(-.012,.012),h,z+lip*r(-.012,.012));
 }
 page.computeVertexNormals();
 const sheet=new T.Mesh(page,painted(mapCanvas(),lens,detailWidth));
 sheet.name='Varda and the Fallow Crown';
 scene.add(sheet);
 // Bind just the outside of the sheet. Following its actual cut prevents
 // the lower leaves from piercing a curled corner in the oblique view.
 const rim=[],pos=[],colors=[],indices=[];
 for(let i=0;i<100;i++)rim.push(i);
 for(let i=0;i<70;i++)rim.push(100+i*101);
 for(let i=0;i<100;i++)rim.push(7170-i);
 for(let i=0;i<70;i++)rim.push(7070-i*101);
 for(const [layer,tint] of [0x814627,0xdea966,0x743c21].entries()){
  const tone=new T.Color(tint);
  for(let i=0;i<rim.length;i++){
   const base=pos.length/3;
   for(const id of [rim[i],rim[(i+1)%rim.length]])for(const j of [layer,layer+1]){
    pos.push(a.getX(id),a.getY(id)-.014*j,a.getZ(id));
    colors.push(tone.r,tone.g,tone.b);
   }
   indices.push(base,base+1,base+2,base+2,base+1,base+3);
  }
 }
 const edge=new T.BufferGeometry();
 edge.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 edge.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 edge.setIndex(indices);edge.computeVertexNormals();
 scene.add(new T.Mesh(edge,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.81})));
}

function softLight(){
 const c=surface(128,128),g=c.createRadialGradient(64,64,0,64,64,64);
 for(const [a,o] of [[0,1],[.23,.85],[.5,.41],[.75,.097],[1,0]])g.addColorStop(a,'rgba(255,255,255,'+o+')');
 c.fillStyle=g;c.fillRect(0,0,128,128);
 return texture(c.canvas);
}
function shadows(scene,glow){
 function shade(x,z,w,h,opacity,y=.003){
  const m=new T.MeshBasicMaterial({map:glow,color:0x271006,transparent:true,opacity,depthWrite:false});
  const s=flat(scene,w,h,m,[x,y,z]);s.renderOrder=4;
  return s;
 }
 shade(.06,.11,12.5,8.77,.98,-.078);
 for(const [x,z] of [well,[-3.87,0,1.64],[-4.18,0,-1.84]].map(([x,,z])=>[x,z])){
  shade(x+.108,z+.059,1.65,1.16,.57);
  shade(x,z,.98,.94,.92);
 }
 const nib=shade(0,0,.64,.19,.48,.01),blade=shade(0,0,1.461,.862,.58,.012);
 return {nib,blade};
}

function chaff(scene){
 const random=rng(30714);
 const g=new T.PlaneGeometry(1,1,6,1),a=g.attributes.position;
 for(let i=0;i<a.count;i++)a.setZ(i,.042-.093*cos(a.getX(i)*TAU));
 g.computeVertexNormals();
 const mesh=new T.InstancedMesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.72}),31);
 mesh.name='Scraped pigment';mesh.frustumCulled=false;
 scene.add(mesh);
 const grains=Array.from({length:mesh.count},(_,i)=>{
  mesh.setColorAt(i,new T.Color(random.pick([0xf1c984,0xbc3d18,0xdca867,0x9d2817,0xf5d6ac])));
  return [random(.05,.81),random(-.19,.21),random(.093,.266),random(.046,.179),random(0,TAU),random(.017,.062)];
 });
 const q=new T.Object3D();
 return (t,reduced)=>{
  mesh.visible=t>contact&&t<shaved+1.31&&!reduced;
  if(!mesh.visible)return;
  for(const [i,[delay,v,dx,h,a,size]] of grains.entries()){
   const begin=mix(contact,shaved,delay),u=clamp((t-begin)*1.71);
   const x=scrapeX(smooth(contact,shaved,begin));
   q.position.set(x+.014-.12*u-dx*u,.015+4*u*(1-u)*h,.473+v+.32*v*u);
   q.rotation.set(.5*PI+5*sin(a)*u*(1-u),a*u,a+2.2*u);
   q.scale.setScalar(t<begin?0:size*smooth(shaved+1.31,shaved+.287,t));
   q.scale.y*=.344;
   q.updateMatrix();mesh.setMatrixAt(i,q.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;
 };
}

function arcTo(a,b,u,h){
 return shift(lerp(a,b,u),0,h*sin(u*PI),0);
}
function point(t,nib){
 const raised=shift(well,.063,.793,-.041),wet=shift(well,0,.535);
 if(t<memory.start+.355)return arcTo([4.18,3.12,-1.43],raised,smooth(.614,memory.start+.355,t),.06);
 if(t<memory.start+1.052)return lerp(raised,wet,smooth(memory.start+.355,memory.start+.78,t));
 if(t<memory.start+1.427)return lerp(wet,raised,smooth(memory.start+1.052,memory.start+1.427,t));
 if(t<start)return arcTo(raised,first,smooth(memory.start+1.427,start,t),.327);
 if(t<finish)return nib;
 if(t<teacher.start)return arcTo(last,[2.493,2.154,-.44],smooth(finish,finish+1.49,t),.029);
 if(t<restore)return arcTo([1.943,1.83,-.38],first,smooth(night.start-.593,restore,t),.056);
 if(t<flowers-.072)return nib;
 if(t<flowers)return arcTo(last,shoot,smooth(flowers-.072,flowers,t),.035);
 if(t<bloom)return nib;
 return arcTo(bud,[.7,1.69,-1.07],smooth(bloom,bloom+.86,t),.294);
}

function frame(camera,lens,t,aspect,reduced){
 // Hold the empty band above the subtitles, even in portrait. Widen again
 // on the word “ring”, then keep the knife's edge and the last bud in focus.
 const tall=smooth(1.4,.5,aspect);
 const dip=smooth(.19,3.18,t),read=smooth(3.377,6.56,t);
 const wide=smooth(finish-.161,paint.start+paint.voice+.298,t);
 const close=smooth(teacher.start-.126,contact+.219,t);
 const tail=smooth(bloom-.41,end+.46,t);
 const span=reduced?mix(5.58,3.62,tall):
  mix(13,7.18,tall)-dip*mix(4.42,2.49,tall)-read*mix(5.91,2.84,tall)+
  wide*mix(3.57,1.88,tall)-close*mix(3.86,2.02,tall)+tail*mix(2.06,.98,tall);
 const yaw=reduced?-.08:-.212+.126*dip+.124*read-.092*wide-.063*close+.163*smooth(13.1,end,t);
 const pitch=reduced?1.23:.933-.055*dip+.247*read+.135*wide-.259*close+.157*smooth(13.2,17.73,t);
 const x=reduced?-.09:.1+mix(1.22,2.65,tall)*dip-mix(.89,2.32,tall)*read-.72*wide+.789*close-.425*tail;
 const z=reduced?.139:-.037-.19*dip+.73*read-.413*wide+.405*close-.183*tail;
 const slope=Math.min(.334,aspect*.346);
 const distance=span/(2*slope);
 const lift=span/aspect*mix(.072,.051,tall);
 const target=new T.Vector3(x,0,z+lift/Math.sin(pitch));
 camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(distance).add(target);
 camera.fov=2*Math.atan(slope/aspect)*180/PI;
 camera.aspect=aspect;camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 lens.value.set(distance+lift/Math.tan(pitch),reduced?1.14:mix(mix(1.47,.91,tall),mix(3.54,1.63,tall),read));
 return target;
}

export function lesson(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.033,110);
 const lens={value:new T.Vector2(8,2)};
 scene.background=new T.Color(0x190d0a);
 const detailWidth=isPainted()?(mobileDisplay()?2100:3000):0;
 table(scene,lens,detailWidth);
 const {pool,wick}=furniture(scene);
 const pen=quill(scene),knife=scraper(scene),dust=chaff(scene);
 const ink=handwriting(detailWidth?detailWidth/3:640),stroke=texture(ink.canvas);
 stroke.generateMipmaps=false;stroke.minFilter=T.LinearFilter;
 const layer=flat(scene,1,.8,new T.MeshStandardMaterial({map:stroke,roughness:.52,transparent:true,depthWrite:false}),[.5,.006,.49]);
 layer.renderOrder=3;layer.name='Mara’s house';
 const glow=softLight(),shade=shadows(scene,glow);
 const halo=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffb74a,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
 halo.position.set(0,.131,0);halo.scale.setScalar(1.24);wick.add(halo);
 const sky=new T.HemisphereLight(0xffedcc,0x995334,1.151),sun=new T.DirectionalLight(0xffe4c4,2.29);
 const rim=new T.DirectionalLight(0xffe5b2,1.08),flame=new T.PointLight(0xffa444,1.432,5.7);
 const lamp=new T.PointLight(0xffbd70,0,7);
 sun.position.set(-2.51,5.4,-2.83);rim.position.set(4.11,3.57,-2.35);
 flame.position.set(-4.07,1.187,-1.73);lamp.position.set(-.39,1.36,1.56);
 scene.add(sky,sun,rim,flame,lamp);
 const noon=new T.Color(0xffedcc),moon=new T.Color(0x8fafe8),sunlit=new T.Color(0xffe4c4),cool=new T.Color(0x7893ce);
 let lastTip;
 // Version 5 opens on the house itself, standing where Mara will paint it.
 const opening=isV5()?overtureSet(scene,{glow,camera,lens,sky,sun,rim,noon,moon}):null;
 function tick(time,aspect=1,reducedMotion=false){
  const t=clamp(time,0,end),still=!!reducedMotion;
  const target=frame(camera,lens,t,aspect,still);
  const back=t>=night.start;
  const house=still?+(back?t>=restore+.26:t>start+.47):back?smooth(restore,flowers-.072,t):smooth(start,finish,t);
  const garden=still?+(t>=flowers):smooth(flowers,bloom,t);
  const erased=still?+(t>=contact+.22):smooth(contact,shaved,t);
  const tip=ink.draw(house,erased,garden,back);
  if(lastTip!==tip){stroke.needsUpdate=true;lastTip=tip}
  const at=point(t,tip);
  pen.root.visible=!still&&t>.55&&(t<finish+1.5||t>=night.start-.593);
  pen.root.position.set(at[0],at[1]+.01,at[2]);
  pen.root.rotation.set(-.451+.036*sin(t*3.83),-.188+.116*cos(t*1.75),-.633+.049*sin(t*3.31),'YXZ');
  pen.dirty.visible=t>memory.start+.622;pen.feather.rotation.x=.03*sin(2.12*t);
  pool.position.y=still?0:.0031*sin(t*16)*smooth(5.66,3.52,t)*smooth(2.92,3.34,t);
  shade.nib.visible=pen.root.visible;shade.nib.position.set(at[0]+.233,.013,at[2]+.033);
  shade.nib.material.opacity=.386*smooth(.92,.012,at[1]);
  const approach=smooth(teacher.start-.398,contact,t),away=smooth(shaved,shaved+.986,t);
  const bladeX=scrapeX(erased)+1.91*(1-approach)+1.667*away;
  knife.visible=!still&&t>teacher.start-.4&&t<shaved+1;
  knife.position.set(bladeX,.012+1.17*(1-approach)+.83*away,.47-.521*(1-approach)-.297*away);
  knife.rotation.set(.328*(1-approach)-.17*away,0,.234*(1-approach)+.281*away);
  shade.blade.position.set(bladeX+.388,.014,.481);
  shade.blade.visible=knife.visible;shade.blade.material.opacity=.521*approach*(1-away);
  dust(t,still);
  const blue=still?+back:smooth(shaved+.274,night.start+.613,t);
  sky.color.lerpColors(noon,moon,blue);
  sun.color.lerpColors(sunlit,cool,blue);sun.intensity=2.29-blue*.773;
  rim.intensity=1.096-.454*blue;rim.color.lerpColors(sunlit,moon,blue);
  const fire=still?1:1+.06*sin(t*13)+.038*sin(t*29);
  wick.scale.y=fire;wick.rotation.z=still?0:.08*cos(t*9.1);
  flame.intensity=1.73*fire;halo.material.opacity=.51*fire;
  lamp.intensity=blue*4.86*(.65+.35*fire);
  opening?.(t,aspect,still,target);
 }
 function dispose(){
  const owned=new Set();
  scene.traverse(o=>{
   if(o.material){
    if(o.material.map)owned.add(o.material.map);
    owned.add(o.material);
   }
   if(o.geometry&&!o.isSprite)owned.add(o.geometry);
   if(o.isInstancedMesh)o.dispose();
  });
  for(const asset of owned)asset.dispose();
  scene.clear();
 }
 tick(0,16/9);
 return {scene,camera,tick,dispose};
}
