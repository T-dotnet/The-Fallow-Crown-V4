// Light, lens and hands for the Church of the Sign.
import * as THREE from '/shrine/vendor/three.module.min.js';
import {buildMosaic} from './mosaic.mjs';
import {buildChurch} from './church.mjs';
import {rng,TAU} from './painter.mjs';
const canvas=document.querySelector('#church'),query=new URLSearchParams(location.search),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,still=query.has('capture');
const small=matchMedia('(pointer:coarse)').matches;
const {sin,cos,exp,min,max,PI}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=t=>t*t*(3-2*t);
await new Promise(f=>setTimeout(f,30));
const gl=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;gl.info.autoReset=false;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,1,240);
const U={uTime:{value:0},uGlass:{value:1},uShaft:{value:1},uFire:{value:1},uSun:{value:new THREE.Color()}};
const hours={
 morning:{glass:1.25,shaft:1,sun:'#fff2dc',fire:.8,candle:9,key:2.3,keyC:'#ffe9cc',sky:.62,skyC:'#a9c4f5',env:.55,back:['#2c3a5c','#0c1020']},
 vespers:{glass:.85,shaft:.75,sun:'#ffb070',fire:1,candle:17,key:1.0,keyC:'#ffb27a',sky:.34,skyC:'#8f86c4',env:.42,back:['#4a2a38','#0d0a16']},
 night:{glass:.40,shaft:.35,sun:'#8fb4ff',fire:1.1,candle:22,key:.34,keyC:'#8fb0ff',sky:.20,skyC:'#5f7fd0',env:.28,back:['#141f42','#05070f']}};
// A dim painted room gives the gilding something to reflect.
{const room=new THREE.Scene();room.background=new THREE.Color('#0d0b10');const pane=(c,k,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)};
 pane('#ffd9a0',7,0,9,6,7,3);pane('#ffb562',5,-9,1,4,2,6);pane('#8fb8ff',5,9,3,3,2,7);pane('#ffcf8a',3,4,-2,9,5,2);pane('#ff9a4a',3,-3,-3,9,6,1.5);pane('#6b2b22',1.5,0,-9,0,16,16);
 const pm=new THREE.PMREMGenerator(gl);scene.environment=pm.fromScene(room,.03).texture}
const glass=buildMosaic(U);glass.group.position.z=-4.62;scene.add(glass.group);
const church=buildChurch(scene,U);
const sky=new THREE.HemisphereLight('#fff','#5a3520',1),key=new THREE.SpotLight('#fff',1,0,.52,.6,0);scene.add(sky,key,key.target);
key.position.set(9,17,17);key.target.position.set(-.6,2.6,-2);key.castShadow=true;key.shadow.mapSize.setScalar(small?1024:2048);key.shadow.camera.near=8;key.shadow.camera.far=45;key.shadow.bias=-.0006;key.shadow.normalBias=.03;
const points=[...church.lamps,[0,2.3,-1.7],[0,4.6,-3.7]].map(([x,y,z],i,a)=>{const p=new THREE.PointLight('#ff9d48',1,i<2?9:i<6?6:9,1.7);p.position.set(x,y,z);p.userData.k=i===a.length-1?1.5:i===a.length-2?.8:i<2?1:.6;scene.add(p);return p});
const wash=new THREE.PointLight('#fff',1,16,1.3);wash.position.set(0,7.5,-1.6);scene.add(wash);
// Snow falls outside the walls, dust hangs inside them.
const r=rng(7);
function drift(n,put,size,vertex,colour){const g=new THREE.BufferGeometry(),a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(put(),i*3);g.setAttribute('position',new THREE.BufferAttribute(a,3));const p=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{...U,uPx:pixel},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`uniform float uTime,uPx;varying float a;void main(){vec3 p=position;float s=fract(sin(dot(position,vec3(12.9,78.2,37.7)))*4375.5);a=1.;${vertex}vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=${size}*(.5+s)*uPx/-v.z;}`,fragmentShader:`uniform float uShaft;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(${colour}*smoothstep(.5,.05,d)*a,1.);}`}));p.frustumCulled=false;p.userData.air=true;scene.add(p)}
const pixel={value:1000};
drift(700,()=>{const side=r();return side<.7?[(r()<.5?-1:1)*(7+r()*7),r()*20-1.5,-9+r()*13]:[(r()-.5)*26,r()*20-1.5,-8-r()*5]},'.085','p.y=mod(position.y+1.5-uTime*(.35+s*.4),20.)-1.5;p.x+=.3*sin(uTime*.5+s*30.);a=smoothstep(-1.5,0.,p.y)*smoothstep(18.5,16.,p.y);','vec3(.55,.62,.78)');
drift(240,()=>[(r()-.5)*11,.6+r()*8,-4+r()*7],'.032','p+=vec3(sin(uTime*.12+s*40.),sin(uTime*.09+s*70.),cos(uTime*.1+s*20.))*.5;a=.4+.6*sin(uTime*.6+s*60.);','vec3(.8,.55,.28)*(.3+uShaft*.5)');
// Backdrop.
const air={a:{value:new THREE.Color()},b:{value:new THREE.Color()}};
const dome=new THREE.Mesh(new THREE.SphereGeometry(60,32,20),new THREE.ShaderMaterial({uniforms:air,side:THREE.BackSide,depthWrite:false,depthTest:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 a,b;void main(){float d=length(vec2(p.x*.9,p.y-.08));gl_FragColor=vec4(mix(a,b,smoothstep(0.,.62,d)),1.);}'}));dome.renderOrder=-10;dome.frustumCulled=false;scene.add(dome);

// Polished marble: the scene again, seen from under the floor.
const mirror=new THREE.PerspectiveCamera(),mirrorRT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}),mat=new THREE.Matrix4(),above=[new THREE.Plane(new THREE.Vector3(0,1,0),-.03)];
church.floor.material.onBeforeCompile=s=>{s.uniforms.uMirror={value:mirrorRT.texture};s.uniforms.uMat={value:mat};
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uMat;varying vec4 vM;').replace('#include <project_vertex>','#include <project_vertex>\nvM=uMat*modelMatrix*vec4(position,1.);');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uMirror;varying vec4 vM;').replace('#include <opaque_fragment>','vec2 q=vM.xy/vM.w;vec3 m=vec3(0.);for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.);m+=min(texture2D(uMirror,q+o*vec2(.0016,.0034)).rgb,vec3(3.));}float f=.20+.55*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);outgoingLight+=m/9.*f*(.55+.45*diffuseColor.r);\n#include <opaque_fragment>')};

// Bloom, tone and a soft edge.
const pass=(uniforms,body)=>new THREE.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+body});
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),flat=new THREE.Scene(),eye=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;flat.add(quad);
const RT=o=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false,...o}),main=RT({depthBuffer:true,samples:4}),down=[0,1,2,3,4].map(()=>RT()),up=[0,1,2,3].map(()=>RT());
const shrink=pass({t:{value:null},px:{value:new THREE.Vector2()},first:{value:0}},'uniform sampler2D t;uniform vec2 px;uniform float first;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=texture2D(t,u+px*(vec2(i%2,i/2)*2.-1.)).rgb;if(first>.5){float l=max(s.r,max(s.g,s.b));s=min(s,vec3(12.))*smoothstep(.75,1.9,l);}c+=s;}gl_FragColor=vec4(c*.25,1.);}');
const grow=pass({t:{value:null},v:{value:null},px:{value:new THREE.Vector2()}},'uniform sampler2D t,v;uniform vec2 px;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float k=(2.-abs(float(i)))*(2.-abs(float(j)));c+=k*texture2D(t,u+vec2(i,j)*px).rgb;w+=k;}gl_FragColor=vec4(c/w*.85+texture2D(v,u).rgb,1.);}');
const finish=pass({t:{value:null},b:{value:null}},`uniform sampler2D t,b;void main(){vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*.11;vec2 q=u-.5;c*=1.-dot(q,q)*.75;c*=1.06;
 mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);c=clamp(B*c*1.25,0.,1.);
 c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`);
const blit=(m,to)=>{quad.material=m;gl.setRenderTarget(to);gl.render(flat,eye)};

// Camera. Each view is fitted to the window by the box it has to hold.
const views={nave:{look:[0,5.5,-2],w:14.6,h:14.2,yaw:0,pitch:.055},glass:{look:[0,7.2,-4.6],w:8.9,h:8.7,yaw:0,pitch:.02},screen:{look:[0,2.35,-2.6],w:8.6,h:5.2,yaw:-.16,pitch:.10},whole:{look:[0,9.1,-1.4],w:17.5,h:23.6,yaw:-.34,pitch:.13}};
let view=query.get('view') in views?query.get('view'):'nave',hour=query.get('hour') in hours?query.get('hour'):'morning',zoom=1,turn={yaw:0,pitch:0},w=1,h=1;
const goal=()=>{const v=views[view],t=Math.tan(camera.fov*PI/360),dock=min(.16,86/h),H=v.h/(1-dock),d=max(H/2/t,v.w/2/t/camera.aspect);return {x:v.look[0],y:v.look[1]-(view==='screen'?0:H*dock*.42),z:v.look[2],d:d/zoom,yaw:clamp(v.yaw+turn.yaw,-.85,.85),pitch:clamp(v.pitch+turn.pitch,-.04,.75)}};
let detail=1,slow=0,seen=0;
let now=null,light={...hours[hour]};
function resize(){w=innerWidth;h=innerHeight;let dpr=min(devicePixelRatio||1,small?1.6:2,Math.sqrt((small?1.7e6:3.7e6)/(w*h)));dpr*=detail;gl.setPixelRatio(dpr);gl.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();const W=max(1,w*dpr|0),H=max(1,h*dpr|0);pixel.value=H/(2*Math.tan(camera.fov*PI/360));main.setSize(W,H);mirrorRT.setSize(W>>1||1,H>>1||1);down.forEach((q,i)=>q.setSize(max(1,W>>i+1),max(1,H>>i+1)));up.forEach((q,i)=>q.setSize(max(1,W>>i+1),max(1,H>>i+1)))}
const colours={sun:new THREE.Color(),keyC:new THREE.Color(),skyC:new THREE.Color(),a:new THREE.Color(),b:new THREE.Color()};
function shine(k){const g=hours[hour];for(const n of ['glass','shaft','fire','candle','key','sky','env'])light[n]+=(g[n]-light[n])*k;
 const mix=(n,c)=>colours[n].lerp(new THREE.Color(c),k);mix('sun',g.sun);mix('keyC',g.keyC);mix('skyC',g.skyC);mix('a',g.back[0]);mix('b',g.back[1]);
 U.uGlass.value=light.glass;U.uShaft.value=light.shaft;U.uFire.value=light.fire;U.uSun.value.copy(colours.sun);key.color.copy(colours.keyC);key.intensity=light.key;sky.color.copy(colours.skyC);sky.intensity=light.sky;scene.environmentIntensity=light.env;air.a.value.copy(colours.a).multiplyScalar(.8);air.b.value.copy(colours.b);
 for(const p of church.panes){p.emissive.copy(colours.sun);p.emissiveIntensity=light.glass*1.25}wash.color.copy(colours.sun);wash.intensity=light.glass*2.6;church.glow.emissiveIntensity=1+light.fire*1.5}
function frame(t,dt){
 const g=goal(),k=still||calm?1:1-exp(-dt*3.2);if(!now)now=still||calm?g:{...g,d:g.d*.62,y:g.y+2.2};for(const n in g)now[n]+=(g[n]-now[n])*k;
 shine(still?1:1-exp(-dt*2));U.uTime.value=t;
 points.forEach((p,i)=>p.intensity=light.candle*p.userData.k*(.93+.07*sin(t*7+i*2.1)*sin(t*4.3+i)));
 const sway=still||calm?0:.035*sin(t*.23),yaw=now.yaw+sway,p=now.pitch;
 camera.position.set(now.x+now.d*sin(yaw)*cos(p),max(.4,now.y+now.d*sin(p)),now.z+now.d*cos(yaw)*cos(p));camera.lookAt(now.x,now.y,now.z);camera.updateMatrixWorld();dome.position.copy(camera.position);
 // Mirror pass.
 mirror.position.copy(camera.position);mirror.position.y*=-1;mirror.up.set(0,-1,0);mirror.lookAt(now.x,-now.y,now.z);mirror.projectionMatrix.copy(camera.projectionMatrix);mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse);mirror.updateMatrixWorld();
 mat.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
 church.floor.visible=false;gl.clippingPlanes=above;gl.setRenderTarget(mirrorRT);gl.clear();gl.render(scene,mirror);gl.clippingPlanes=[];church.floor.visible=true;
 gl.setRenderTarget(main);gl.clear();gl.render(scene,camera);
 let src=main;down.forEach((q,i)=>{shrink.uniforms.t.value=src.texture;shrink.uniforms.px.value.set(.5/src.width,.5/src.height);shrink.uniforms.first.value=i?0:1;blit(shrink,q);src=q});
 for(let i=3;i>=0;i--){grow.uniforms.t.value=src.texture;grow.uniforms.v.value=down[i].texture;grow.uniforms.px.value.set(1/src.width,1/src.height);blit(grow,up[i]);src=up[i]}
 finish.uniforms.t.value=main.texture;finish.uniforms.b.value=src.texture;blit(finish,null);
}
let last=0,running=false;
function loop(ms){if(document.hidden){running=false;return}const t=ms/1000,dt=t-last;frame(calm?3:t,min(.1,dt));last=t;
 // A device that cannot keep up draws fewer pixels.
 slow+=dt;if(++seen===40){if(slow/40>.03&&detail>.55){detail*=.82;resize()}slow=seen=0}
 requestAnimationFrame(loop)}
const wake=()=>{if(!running&&!document.hidden&&!still){running=true;last=performance.now()/1000;requestAnimationFrame(loop)}};
const press=()=>{for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===view);for(const b of document.querySelectorAll('[data-hour]'))b.setAttribute('aria-pressed',b.dataset.hour===hour)};
const again=()=>{if(still)frame(3,1)};
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.view){view=b.dataset.view;zoom=1;turn={yaw:0,pitch:0}}else hour=b.dataset.hour;press();again()});
const fingers=new Map();let gap=0;const spread=()=>{const [a,b]=fingers.values();return b?Math.hypot(a.x-b.x,a.y-b.y):0};
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});gap=spread()});
canvas.addEventListener('pointermove',e=>{const o=fingers.get(e.pointerId);if(!o)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fingers.size>1){const n=spread();if(gap)zoom=clamp(zoom*n/gap,.7,5);gap=n}else{const v=views[view];turn.yaw=clamp(turn.yaw-dx*.004,-.85-v.yaw,.85-v.yaw);turn.pitch=clamp(turn.pitch+dy*.003,-.04-v.pitch,.75-v.pitch)}again()});
for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,e=>{fingers.delete(e.pointerId);gap=spread()});
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*exp(-clamp(e.deltaY,-200,200)*.0018),.7,5);again()},{passive:false});
canvas.addEventListener('keydown',e=>{const k={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,.06],ArrowDown:[0,-.06]}[e.key];if(k){turn.yaw+=k[0];turn.pitch+=k[1]}else if(e.key==='+'||e.key==='=')zoom=min(5,zoom*1.15);else if(e.key==='-')zoom=max(.7,zoom/1.15);else return;e.preventDefault();again()});
addEventListener('resize',()=>{resize();again()});document.addEventListener('visibilitychange',wake);
resize();press();light={...hours[hour]};shine(1);gl.shadowMap.needsUpdate=true;frame(3,1);
document.body.dataset.ready='true';window.cathedral={tesserae:glass.count,candles:church.candles,info:gl.info};wake();
