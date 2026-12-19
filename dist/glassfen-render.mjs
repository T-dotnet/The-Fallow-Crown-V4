import {radiance,particles,drawGrid} from './glassfen-effects.mjs';
import {paintMireling} from './glassfen-mireling.mjs';
import {floatOrders} from './glassfen-hud.mjs';
import {paintMara} from './glassfen-mara.mjs';
import {lensPlan} from './glassfen-lens.mjs';
import {brushedWool,finishStorybookTiles,groundPaint,groundTexturePeriod,paintTiles} from './glassfen-paint.mjs';
import {software} from './glassfen-software.mjs';
import {Mesh,createWorld,location,movePoint,color,shade,add,sub,cross,dot,unit,scale,lerp,clamp} from './glassfen-world.mjs';

const vertex=`
attribute vec3 p,n,c;
attribute float mat,a;
uniform vec3 eye,right,up,forward;
uniform vec2 screen;
varying vec3 V,N,C;
varying float M,A,D;
void main(){
 vec3 v=p-eye;float d=dot(v,forward);
 gl_Position=vec4(dot(v,right)/screen.x,dot(v,up)/screen.y,d/40.0-1.0,1.0);
 V=p; N=n; C=c; M=mat;A=a;D=d;
}`;
const fragment=`
precision mediump float;
varying vec3 V,N,C;
varying float M,A,D;
uniform vec3 sun,ambient,beaconLight,spellPoint,spellRGB; uniform highp vec3 forward;
uniform float time,night,storm,fog;
uniform sampler2D earthPaint,stonePaint,woodPaint,clothPaint,waterPaint,steelPaint,foliagePaint,facePaint;
uniform float painted,finished,craft,castAtlas;
float rnd(vec3 a){return fract(sin(dot(mod(a,137.0),vec3(12.9898,48.233,27.263)))*4375.344);}
float grain(vec3 a){vec3 i=floor(a),t=fract(a);t=t*t*(3.-2.*t);return mix(mix(mix(rnd(i),rnd(i+vec3(1.,0.,0.)),t.x),mix(rnd(i+vec3(0.,1.,0.)),rnd(i+vec3(1.,1.,0.)),t.x),t.y),mix(mix(rnd(i+vec3(0.,0.,1.)),rnd(i+vec3(1.,0.,1.)),t.x),mix(rnd(i+vec3(0.,1.,1.)),rnd(i+vec3(1.,1.,1.)),t.x),t.y),t.z);}
void main(){
 vec3 normal=normalize(N); float top=clamp(normal.y,0.,1.);
 float fleck=grain(V*31.)-.5;
 float rough=grain(V*vec3(7.,11.,7.))-.5;
 float sunlit=max(dot(normal,sun),0.);
 vec3 warmth=mix(vec3(1.0,.91,.73),vec3(.76,.88,1.),night);
 vec3 light=M>9.5?vec3(.71,.70,.70)+warmth*(.29*sunlit+.08*top):vec3(.53,.56,.58)+warmth*(.50*sunlit+.13*top);
 if(craft>.5){
   float fill=max(0.,dot(normal,vec3(.69,.31,.52)));
   light=mix(light,vec3(.62,.67,.73)+vec3(.63,.53,.40)*sunlit+vec3(.09,.12,.17)*fill,.79);
 }
 vec3 outc;
 if(M>10.5){
  vec2 uv=clamp(C.xy,vec2(.01),vec2(.99));
  if(castAtlas>.5)uv.x=uv.x*.5+(M>11.5?.5:0.);
  if(M>11.5){
   vec3 etched=mix(M>12.5?vec3(.50,.32,.23):vec3(.32,.28,.21),texture2D(facePaint,uv).rgb,C.z);
   gl_FragColor=vec4(etched*((M>12.5?.88:.79)+.24*sunlit)*mix(vec3(1.,.99,.96),vec3(.69,.78,.91),night*.72),A);return;
  }
  vec3 skin=mix(vec3(.64,.42,.29),texture2D(facePaint,uv).rgb,C.z);
  gl_FragColor=vec4(skin*(.91+.14*sunlit)*mix(vec3(1.,.98,.97),vec3(.78,.85,1.),night*.65),A);return;
 }
 if(M>.5&&M<1.5){
  float waves=sin(V.z*15.0+sin(V.x*7.+time*.69)*1.5+time*2.7)*.5+
    sin(V.z*38.+V.x*2.6-time*2.)*.23;
  float shines=smoothstep(.57,.74,waves) * (.2+.8*grain(vec3(V.x*2.3,V.z*1.1,time*.07)));
  float lane=exp(-abs(V.x+2.6+.26*sin(time*.8+V.z*4.))*1.2);
  vec3 waterInk=texture2D(waterPaint,vec2(V.x*.24,V.z*.72)+vec2(time*.013,-time*.008)).rgb;
  outc=mix(C,waterInk*vec3(.78,.93,1.),.43*finished)*mix(.97,.62,night)+waves*.031+grain(V*vec3(8.,2.,11.))*.055+
   shines*mix(vec3(.42,.29,.16)*(.5+lane),vec3(.27,.42,.49),night);
 }else if(M>3.5&&M<4.5){
  gl_FragColor=vec4(C,A);return;
 }else if(M>4.5&&M<5.5){
  outc=C*(1.17+.18*sin(time*8.+V.y*26.));
 }else{
  float strata=sin(V.y*50.+grain(V*5.)*3.)*.06;
  vec3 n=abs(normal);
  vec2 stoneUV=n.y>.55?V.xz:vec2(n.z>n.x?V.x:V.z,V.y);
  vec3 earth=texture2D(earthPaint,V.xz/${groundTexturePeriod.toFixed(1)}+.5).rgb;
  vec3 rock=texture2D(stonePaint,stoneUV*vec2(.74,1.14)).rgb;
  vec2 woodUV=n.y>.53?vec2(V.x*1.35,V.z*.77):vec2((n.z>n.x?V.x:V.z)*1.5,V.y*.74);
  vec3 wood=texture2D(woodPaint,woodUV).rgb;
  vec3 cloth=texture2D(clothPaint,stoneUV*vec2(1.63,2.16)).rgb;
  vec3 steel=texture2D(steelPaint,stoneUV*vec2(2.12,2.77)).rgb;
  vec3 leaf=texture2D(foliagePaint,stoneUV*.96).rgb;
  vec3 hide=vec3(.44);
  vec3 tex=M<.5?earth:(M>8.5?hide:(M>7.5?steel:(M>6.5?cloth:(M>5.5?wood:(M>2.5?leaf:rock)))));
  float luminance=dot(tex,vec3(.30,.57,.13));
  float brush=(luminance-mix(.5,.42,painted))*(M>6.5?.71:.95)*mix(1.,.72,craft);
  if(M>1.5&&M<2.5)brush+=strata;
  float finishMix=M>9.5?0.:(M>2.5&&M<3.5||M>7.5)?finished:painted;
  if(M>2.5&&M<3.5)brush*=finished*.62;
  if(M>7.5)brush*=finished*(M<8.5?.71:.48);
  if(M>9.5)brush=0.;
  vec3 pigment=mix(C,C+(tex-luminance)*.74+vec3((luminance-.42)*.26),finishMix*.67);
  outc=pigment*light*(1.+rough*(M>9.5?.06:.17)+fleck*(M>9.5?.05:.09)+brush);
  if(craft>.5&&M>7.5&&M<8.5){
   float pewter=pow(max(0.,dot(normal,normalize(sun-forward*.48))),5.);
   outc+=vec3(.21,.22,.24)*pewter*(.55+luminance*.40)*(1.-night*.6);
  }
  if(M<.5||M>1.5&&M<3.5)outc+=vec3(.055,.016,-.025)*sunlit*(1.-night);

  outc=mix(outc,outc*vec3(.62,.79,1.13),night*.79);
  outc+=vec3(.11,.065,.028)*sunlit*(1.-night);
 }
 // Cool reflected skylight on silhouettes, amber light around the beacon.
 if(craft>.5){
   float edge=1.-clamp(abs(dot(normal,forward)),0.,1.);
   outc+=vec3(.11,.15,.18)*edge*edge*edge*(.5+.5*night);
   vec3 lamp=beaconLight-V;
   float glow=max(0.,dot(normal,normalize(lamp)))/(1.+3.*dot(lamp,lamp));
   outc+=vec3(.68,.32,.08)*glow*(.62+night);
   float cloud=sin(V.x*.92+time*.12+sin(V.z*1.6))*.5+.5;
   outc*=1.-.12*cloud*(1.-night)*top;
 }
 vec3 delta=spellPoint-V;
 float strength=(.36+.84*max(0.,dot(normal,normalize(delta))))/(1.+1.8*dot(delta,delta));
 outc=outc*(1.-.18*length(spellRGB))+spellRGB*strength;
 outc=mix(outc,ambient,clamp((D-13.)*.018*fog,0.,.31));
 gl_FragColor=vec4(max(outc,0.),A);
}`;

const pal={
 player:['42504b','4a6154','b4c0aa','c39069','7a3d39','e0bc79'],
 mire:['445642','6b7751','a9b866','867968','6a513d','c4e771'],
 thorn:['4c493f','766956','9e9180','685748','73453c','edb677'],
};
Object.keys(pal).forEach(k=>pal[k]=pal[k].map(color));
const tint=(c,k)=>shade(c,k);
function figurine(m,u,p,time,style){
 const [x,y,z]=p,mara=u.id==='mara',thorn=u.sprite==='thornback',dead=u.hp<=0;
 const kind=mara?'player':thorn?'thorn':'mire',pals=pal[kind];
 const jig=style?.path?Math.sin(time*29):0, recoil=style?.hit?Math.sin(Math.PI*style.phase):0, fall=dead?(style?.defeated?Math.min(1,Math.max(0,(style.phase-.34)*2.1))*.99:.99):0;
 const yaw=style?.angle??(mara?.48:-1.6),cs=Math.cos(yaw),sn=Math.sin(yaw);
 const transform=(a,b,c)=> {
  a*=thorn?.87:.70;b*=thorn?1.12:1.32;
  const fallX=a*Math.cos(fall)+b*Math.sin(fall),fallY=b*Math.cos(fall)-a*Math.sin(fall);
  return [x+fallX*cs+c*sn+recoil*.11,y+Math.max(.018,fallY),z-fallX*sn+c*cs];
 };
 const P=transform;
 if(thorn){
   const spine=P(0,.48,-.10);
   m.smoothBlob(spine,[.207,.285,.44],pals[1],2,5,7);
   m.rock(P(0,.42,.26),[.16,.22,.21],pals[0],2,3);
   for(const ax of [-.23,.23])for(const dz of [-.20,.20]){
    m.beam(P(ax*.76,.45,dz),P(ax,.18,dz+jig*.09),.065,.048,pals[1],2);
    m.beam(P(ax,.18,dz+jig*.09),P(ax*1.11,.027,dz+jig*.095),.047,.036,pals[0],2);
   }
   for(let j=0;j<6;j++){
    const at=P((j%2?.15:-.15),.53,.28-j*.097);
    m.beam(at,P((j%2?.26:-.26),.74-j*.018,.16-j*.093),.084,.005,pals[2],2,5);
   }
   for(const ax of [-.12,.12])m.rock(P(ax,.42,.36),[.029,.026,.021],pals[5],5,7);
 }else{
   const h=mara?1:.72,breath=dead?0:Math.sin(time*2.4)*.009;
   for(const side of [-1,1]){
    let stride=style?.path?jig*side*.17:side*.03;
    m.beam(P(.115*side,.36*h,0),P(.12*side,.19*h,-stride*.45),.073*h,.058*h,pals[0],2);
    m.beam(P(.12*side,.19*h,-stride*.45),P(.115*side,.035*h,stride),.058*h,.052*h,pals[0],2);
    m.rock(P(.115*side,.055*h,stride+.033),[.079*h,.09*h,.12*h],pals[0],2,side);
   }
   m.beam(P(0,.34*h,0),P(0,.48*h,-.031*h),.083*h,.076*h,pals[0],2,8);
   m.beam(P(0,.46*h,-.03*h),P(0,(.69+breath)*h,.012*h),.080*h,.109*h,pals[1],2,8);
   for(let i=0;i<5;i++){
    const yy=(.63-i*.041)*h;
    m.beam(P(-.086*h,yy,-.05*h),P(.091*h,yy-.016,-.025*h),.014,.004,pals[i%2?0:4],2,5);
   }
   m.beam(P(0,.38*h,0),P(0,.425*h,0),.157*h,.152*h,pals[4],2,8);
   m.rock(P(0,.78*h,0),[.084*h,.20*h,.117*h],mara?pals[3]:pals[2],2,3);
   if(!mara)for(const side of [-1,1]) {
    m.beam(P(.04*side*h,.852*h,-.049*h),P(.16*side*h,.94*h,-.105*h),.037,.003,pals[2],2,6);
    m.beam(P(.08*side*h,.86*h,-.06*h),P(.14*side*h,.89*h,-.14*h),.023,.003,pals[1],2,5);
   }
   m.rock(P(0,.85*h,-.036*h),[.096*h,.151*h,.122*h],mara?pals[0]:pals[1],2,3);
   for(const side of [-1,1]){
    const swing=style?.swing&&side===1?Math.sin(Math.PI*style.phase)*.32:0;
    const hand=P(side*(.20+swing*.4)*h,(.37+swing)*h,(.135+swing)*h);
    m.rock(P(side*.174*h,.63*h,0),[.072*h,.104*h,.089*h],pals[2],2,side);
    m.beam(P(side*.175*h,.62*h,0),P(side*.235*h,(.48+swing*.35)*h,.05*h),.057*h,.047*h,pals[1],2);
    m.beam(P(side*.235*h,(.48+swing*.35)*h,.05*h),hand,.049*h,.038*h,pals[0],2);
    if(mara&&side===1){
     let blade=P((.255+swing*.8)*h,(.29+swing*1.8)*h,(.53+swing*.3)*h);
     m.beam(hand,blade,.026,.003,pals[2],2,4);
    }
    if(!mara)m.rock(P(side*.063*h,.80*h,.1*h),[.026,.018,.01],pals[5],5,side);
   }
   if(mara){
    const billow=(.06+(style?.path?.length?jig*.12:breath));
    m.quad(P(-.15,.66,-.08),P(.16,.66,-.08),P(.17,.14,-.17-billow),P(-.15,.21,-.19-billow),pals[4],2);
    m.rock(P(-.23,.48,.115),[.12,.20,.045],pals[2],2,9);
   }
 }
}
const fav=[color('d8f6ab'),color('ffd579'),color('a5dcf2'),color('ff8d4a')];
export function createRenderer(canvas,labels,atlas,finishes,faceAlbedo,styleAtlas,landscapeAtlas,storybook=false,mirePaint=null,mireStudy=false,fenWarden=false){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:false});
 let cpu,uni,attrs,land,water,dynamic,put,draw;
 const tiles=paintTiles(document,atlas,finishes,styleAtlas,landscapeAtlas,storybook);
 if(storybook){finishStorybookTiles(document,tiles);tiles.cloth=brushedWool(document);}
 tiles.earth=groundPaint(document,tiles.earth);
 let staticV=[];
 if(!gl){cpu=software(canvas,tiles,faceAlbedo,storybook,mirePaint);if(!cpu)return null;}
 if(gl){
 const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 gl.uniform1f(gl.getUniformLocation(program,'craft'),storybook?1:0);
 let faceSheet=faceAlbedo;
 if((mireStudy||fenWarden)&&mirePaint?.naturalWidth){
   const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=512;
   const a=atlas.getContext('2d');
   if(faceAlbedo?.naturalWidth)a.drawImage(faceAlbedo,0,0,512,512);
   a.drawImage(mirePaint,512,0,512,512);faceSheet=atlas;
 }
 gl.uniform1f(gl.getUniformLocation(program,'castAtlas'),faceSheet!==faceAlbedo?1:0);
 gl.uniform1f(gl.getUniformLocation(program,'painted'),atlas?.naturalWidth||styleAtlas?.naturalWidth?1:0);
 gl.uniform1f(gl.getUniformLocation(program,'finished'),finishes?.naturalWidth||styleAtlas?.naturalWidth?1:0);
 for(const [i,[name,tile]] of [...Object.entries(tiles).filter(([name])=>name!=='hide'),...(faceSheet?.width?[['face',faceSheet]]:[])].entries()){
  const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tile);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(gl.getUniformLocation(program,name+'Paint'),i);
 }
 uni=Object.fromEntries(['spellPoint','spellRGB','beaconLight','eye','right','up','forward','screen','sun','ambient','time','night','storm','fog'].map(k=>[k,gl.getUniformLocation(program,k)]));
 attrs=Object.fromEntries(['p','n','c','mat','a'].map(k=>[k,gl.getAttribLocation(program,k)]));
 land=gl.createBuffer();water=gl.createBuffer();dynamic=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,land);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(staticV),gl.STATIC_DRAW);
 put=(buffer,data)=>{gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);};
 draw=(buffer,count)=>{
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(const [k,n,off] of [['p',3,0],['n',3,3],['c',3,6],['mat',1,9],['a',1,10]]){
   gl.enableVertexAttribArray(attrs[k]);gl.vertexAttribPointer(attrs[k],n,gl.FLOAT,false,44,off*4);
  }
  gl.drawArrays(gl.TRIANGLES,0,count/11);
 };
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 }
 let shownHUD=null;
 let w=1,h=1,yaw=-.14,goalYaw=yaw,distance=1,goalDistance=1,focus=[0,.58,.04],basis,projected=new Map(),waterCount=0,waterV=[],lastSky='',night=0,fog=0,pitch=11.2,broken=false;
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();broken=true;canvas.dispatchEvent(new Event('scene-fallback'));});
 function render({s,weather,phase,targets,mode,fx,now,zoom,preview,order,inspect,portrait,compare=false,cinema,reduce}){
  if(broken)return;
  const cw=canvas.clientWidth,ch=canvas.clientHeight;if(cw<2||ch<2)return;
  const dpr=Math.min(devicePixelRatio,1.75);
  if(w!==cw||h!==ch||canvas.width!==Math.round(cw*dpr)){w=cw;h=ch;canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr);gl?.viewport(0,0,canvas.width,canvas.height);}
  const nowSec=now/1000,elapsed=fx?(now-fx.t0)/fx.duration:1,progress=fx?.frame??clamp(elapsed);
  const aspect=w/h;
  const shot=lensPlan({s,fx,inspect,portrait,progress,zoom,cinema,reduce,aspect,compare,fenWarden});
  const smooth=reduce?1:shot.view==='action'?.51:.16;
  focus=lerp(focus,shot.target,smooth);goalDistance=shot.zoom;
  distance+=(goalDistance-distance)*smooth;yaw+=((goalYaw+shot.yaw)-yaw)*smooth;
  pitch+=(shot.pitch-pitch)*smooth;
  const isTaking=shot.view==='action';
  const shake=shot.impact*.07;
  const attn=add(focus,[Math.sin(progress*93)*shake,Math.cos(progress*70)*shake*.55,0]);
  const eye=add(attn,[Math.sin(yaw)*14,pitch,Math.cos(yaw)*14]);
  const forward=unit(sub(attn,eye)),right=unit(cross(forward,[0,1,0])),up=cross(right,forward);
  const sx=Math.max(7.55,5.25*aspect)*distance,sy=sx/aspect;
  const frame=canvas.closest('.field');
  frame.dataset.shot=shot.view;
  frame.dataset.settled=String(Math.abs(distance-shot.zoom)<.011&&Math.hypot(...sub(focus,shot.target))<.055);
  frame.dataset.phase=progress<1 ? (progress>.33&&progress<.67?'impact':'winding'):'still';
  frame.style.setProperty('--shot-impact',String(reduce?0:shot.impact));
  basis={eye,right,up,forward,sx,sy};
  const nightGoal=phase.includes('ight')?.94:phase==='Dusk'?.18:0;
  night+=(nightGoal-night)*.055;fog+=((weather==='Fog'?1:weather==='Storm'?.54:.17)-fog)*.045;
  if(weather!==lastSky){staticV=createWorld(weather,storybook);waterV=[];if(gl)put(land,staticV);waterCount=0;lastSky=weather;}
  if(gl){
   const light=radiance(fx,progress,reduce);
   for(const [k,v] of Object.entries({spellPoint:light.origin,spellRGB:light.rgb,beaconLight:add(location("beacon"),[0,.62,0]),eye,right,up,forward,sun:unit(storybook?[-3,5,4]:[-3,4,2]),ambient:color(weather==='Storm'?'576a79':storybook?'91b3c9':'626071')}))gl.uniform3fv(uni[k],v);
   gl.uniform2f(uni.screen,sx,sy);gl.uniform1f(uni.time,reduce?0:nowSec);
   gl.uniform1f(uni.night,night);gl.uniform1f(uni.storm,weather==='Storm'?1:0);gl.uniform1f(uni.fog,fog);
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   draw(land,staticV.length);draw(water,waterCount);
  }
  let mesh=new Mesh();projected=new Map();
  const grid=s.grid&&!inspect&&!fx&&(mode==='move'||mode==='jump');
  if(grid){
   drawGrid(mesh,s,targets,preview,(id,center,corners)=>{
    const xy=screenPoint(center);xy.poly=corners.map(screenPoint);projected.set(id,xy);
   });
   if(gl){
    gl.disable(gl.DEPTH_TEST);put(dynamic,mesh.data);draw(dynamic,mesh.data.length);
    gl.enable(gl.DEPTH_TEST);mesh=new Mesh();
   }
  }
  particles(mesh,fx,progress,s,reduce);
  if(!inspect&&preview&&targets[preview]){
   const path=targets[preview];
   const drawPath=(mode==='move'||mode==='jump')&&path.length>1;
   if(drawPath){
    for(let i=1;i<path.length;i++){
     const a=location(path[i-1]),b=location(path[i]);
     for(let j=1;j<=6;j++){
      const p=lerp(a,b,j/7),at=add(p,[0,.15+(mode==='jump'?Math.sin(j/7*Math.PI)*.38:0),0]);
      mesh.disk(at,.035,fav[0],4,.74);
     }
    }
   }
  }
  if(order&&!inspect&&!fx&&mode!=='move'&&mode!=='jump'){
   const affected=mode==='frost'?fav[2]:fav[1];
   for(const id of order.tiles){
    const [x,y,z]=location(id),height=weather==='Storm'&&id.startsWith('plank')?Math.max(.56,y):y;
    mesh.disk([x,height+.09,z],.325,affected,4,.28);
    mesh.disk([x,height+.095,z],.320,affected,4,.86,.349);
   }
  }
  for(const [id,p] of Object.entries(inspect||grid?{}:targets)){
   const v=location(id);const settled=(s.ice[id]||weather==='Storm'&&id.startsWith('plank'))?Math.max(.56,v[1]):v[1];
   const ground=[v[0],settled+.073,v[2]];
   const accent=mode==='move'||mode==='jump'?fav[0]:fav[1];
   mesh.disk(ground,.263,accent,4,id===preview?.48:.29);
   mesh.disk(add(ground,[0,.005,0]),.265,accent,4,id===preview?1:.86,id===preview?.347:.306);
   projected.set(id,screenPoint(ground));
  }
  for(const id of Object.keys(s.ice)){
   let [x,y,z]=location(id);mesh.rock([x,Math.max(y,.535),z],[.58,.075,.34],color('a5cddb'),2,8);
  }
  for(const id of Object.keys(s.fire)){
   let q=location(id);
   for(let i=0;i<5;i++){
    const shift=(i-2)*.10,fl=reduce?0:Math.sin(nowSec*7+i)*.078;
    mesh.beam(add(q,[shift,.008,0]),add(q,[shift+.06,.23+fl+Math.abs(shift),.002]),.089,.001,fav[3],5,5);
   }
  }
  const posGoal=location('beacon'),glow=s.result==='win'?1.0:.67;
  for(let i=0;i<5;i++)mesh.disk(add(posGoal,[0,.025+i*.001,0]),.49-i*.06,color('ebb26f'),4,.035+i*.011);
  if(!reduce)for(let i=0;i<6;i++){
   const tt=(nowSec*.55+i/6)%1,dx=Math.sin(i*31.7+tt*6)*.14;
   mesh.rock(add(posGoal,[dx,.64+tt*.45,Math.sin(i*41.7)*.10]),[.017*(1-tt),.024*(1-tt),.018*(1-tt)],color('f4b65d'),5,i+129);
  }
  mesh.rock(add(posGoal,[0,.58,0]),[.123*glow,.26*glow,.115*glow],color('ffc66d'),5,6);
  mesh.disk(add(posGoal,[0,.017,0]),.47,color('dcb275'),4,.20);
  const comparePortrait=compare&&['mara','mire'].includes(inspect);
 const units=comparePortrait?[inspect==='mara'?{id:'mara',hp:35,max:35,at:'hollow'}:
  {id:'mire',sprite:'mireling',hp:11,max:11,at:'hollow'}]:
  [...s.foes,{id:'mara',hp:s.hp,max:35,at:s.at}];
  for(const u of units){
   const caster=fx?.actor===u.id,move=fx?.path&&caster&&progress<1,
    hit=(fx?.hits?.includes(u.id)||fx?.to===u.at&&u.id==='mara'&&!fx.defended&&fx.actor!=='mara')&&progress<1;
   const dodge=move&&fx.kind==='dodge',step=dodge?clamp((progress-.17)/.46):progress;
   let p=move?movePoint(fx.path,dodge?step*step*(3-2*step):step):location(u.at);
   if(dodge&&!reduce)p=add(p,[0,.14*Math.sin(Math.PI*step),0]);
   const rush=(caster&&fx.kind==='charge')||(fx?.attacker===u.id&&u.sprite==='thornback');
   const victim=rush?location(fx.defended?fx.origin:fx.to):null;
   if(rush&&!reduce)p=lerp(p,victim,.65*Math.exp(-((progress-.37)**2)/.027));
   if(caster&&['strike','counter'].includes(fx.kind)&&!reduce)
    p=lerp(p,location(fx.at),.42*Math.exp(-((progress-.42)**2)/.033));
   const phase=u.hp>0?progress:!reduce&&(fx?.defeated?.includes(u.id)||fx?.fallen===u.id)?progress:1;
   if(u.id==='mara'){
    mesh.disk(add(p,[0,.018,0]),.145,fav[0],4,.92,.19);
    if(!fx&&!isTaking&&!portrait){
     const [x,y]=screenPoint(add(p,[0,.30,0]));
     // Rounding suppresses sub-pixel writes during a settled camera frame.
     const next=floatOrders({x,y,w,h,panelWidth:274,panelHeight:285});
     const left=Math.round(next.left),top=Math.round(next.top);
     const anchor=left+'/'+top+'/'+next.side;
     if(anchor!==shownHUD){
      const layout=frame.parentElement;layout.style.setProperty('--mara-hud-x',left+'px');layout.style.setProperty('--mara-hud-y',top+'px');
      layout.dataset.hudSide=next.side;shownHUD=anchor;
     }
    }
   }
   // The cast shadow tracks the feet, including the ground path of a leap.
   if(storybook&&u.hp>0)for(let k=1;k<=6;k++){
    const offset=k*(u.sprite==='thornback'?.049:.067);
    mesh.disk(add(p,[offset,.011+k*.001,-offset*1.23]),.17-k*.009,color('172336'),4,.096*(1-night*.62));
   }
   for(let k=0;k<3;k++)mesh.disk(add(p,[.035*k,.014+.003*k,.027*k]),(u.sprite==='thornback'?.37:.25)-k*.037,color('171a19'),4,.16+k*.036);
   if(move&&fx.kind==='jump'&&!reduce)p=add(p,[0,Math.sin(progress*Math.PI)*.82,0]);
   const path=fx?.path;if(move&&path.length>1){
    const a=location(path[0]),b=location(path.at(-1));var angle=Math.atan2(b[0]-a[0],b[2]-a[2]);
   }else angle=undefined;
   const actionKind=fx?.kind??'';
   const impact=actionKind==='strike'||actionKind==='counter';
   if(u.id==='mara'){
    const a=fx?.from?location(fx.from):location(u.at),b=(fx?.to??fx?.at)?location(fx.to??fx.at):location(u.at);
    const f=actionKind==='parry'?Math.atan2(a[0]-b[0],a[2]-b[2]):angle??((caster&&fx?.from&&fx.from!==(fx.to??fx.at))?Math.atan2(b[0]-a[0],b[2]-a[2]):inspect==='mara'?.58:.42);
    paintMara(mesh,p,f,{storybook,time:reduce||u.hp<=0?0:nowSec,phase,path:move&&!reduce,strike:caster&&impact&&progress<1&&!reduce,hit:hit&&!reduce,dead:u.hp<=0,inspect:inspect==='mara',paintedFace:!!faceAlbedo?.naturalWidth&&distance<.42,spell:caster&&['lightning','frost','ember','lantern','beacon'].includes(actionKind)&&progress<1&&!reduce,defense:!reduce&&caster&&['parry','dodge','counter'].includes(actionKind)&&progress<1?actionKind:null});
   }else{
    if(fenWarden&&u.sprite==='mireling'){
     const attack=actionKind==='spit'&&caster&&progress<1&&!reduce;
     const target=attack&&(fx.to??fx.at)?location(fx.to??fx.at):null;
     const direction=angle??(target?Math.atan2(target[0]-p[0],target[2]-p[2]):inspect===u.id?.58:-1.6);
     paintMara(mesh,p,direction,{variant:'fen',storybook:true,time:reduce||u.hp<=0?0:nowSec,phase,path:move&&!reduce,
      hit:hit&&!reduce,spell:attack,dead:u.hp<=0,inspect:inspect===u.id,paintedFace:!!mirePaint?.naturalWidth&&distance<.42});
    }else if(mireStudy&&u.sprite==='mireling'){
     const attack=actionKind==='spit'&&caster&&progress<1&&!reduce;
     const target=attack&&fx.to?location(fx.to):null;
     const direction=angle??(target?Math.atan2(target[0]-p[0],target[2]-p[2]):inspect===u.id?.57:-1.6);
     paintMireling(mesh,p,direction,{time:reduce||u.hp<=0?0:nowSec,phase,path:move&&!reduce,hit:hit&&!reduce,
      spit:attack,dead:u.hp<=0,inspect:inspect===u.id,painted:Boolean(mirePaint?.naturalWidth)});
    }else figurine(mesh,u,p,reduce?0:nowSec,{phase,path:move?fx.path:null,angle:rush?Math.atan2(victim[0]-p[0],victim[2]-p[2]):angle,hit:hit&&!reduce,defeated:phase<1&&u.hp<=0,swing:caster&&impact&&progress<1&&!reduce});
   }
   pin(u.id,u.hp<=0||inspect?null:screenPoint(add(p,[0,u.sprite==='thornback'?.84:u.id==='mara'?1.04:.75,0])),u.hp,u.max);
  }
  if(fx&&progress<1&&(reduce||progress>.20)){
   const loc=location(fx.at??fx.to??fx.path?.at(-1)??s.at);
   if(fx.kind==='lightning'){
    const arr=fx.tiles??[fx.at],strikeFade=reduce?1:clamp((.88-progress)*3.2);
    const sparkCol=lerp(color('7299ce'),color('e2faff'),Math.min(1,strikeFade));
    for(let i=0;i<arr.length;i++){
     const a=location(arr[i]),b=location(arr[Math.max(0,i-1)]),t0=add(a,[0,.16,0]),t1=add(b,[0,.15,0]);
     const mid=add(lerp(t0,t1,.52),[.06,.15,0]);
     if(i){mesh.beam(t0,mid,.037,.021,fav[2],5,5);mesh.beam(mid,t1,.021,.039,fav[2],5,5);}
     mesh.disk(add(a,[0,.095,0]),.21+progress*.27,fav[2],4,.55*(1-progress),.34+progress*.27);
    }
    const a=add(loc,[-.08,1.95,0]),b=add(loc,[.21,1.37,.03]),c=add(loc,[-.17,.82,0]);
    mesh.beam(a,b,.027,.059,sparkCol,5,5);mesh.beam(b,c,.059,.042,sparkCol,5,5);mesh.beam(c,add(loc,[0,.08,0]),.042,.02,sparkCol,5,5);
    for(let i=0;i<7;i++){
      const side=i%2?1:-1,k=(i+1)/7;
      const start=lerp(b,c,k),end=add(start,[side*.49*k,-.20-k*.18,.12*Math.sin(i*3+progress*19)]);
      mesh.beam(start,end,.019*(1-k*.7),.001,sparkCol,5,4);
    }
   }
   if(['ember','frost','strike','charge','spit','jump','lantern','beacon','dodge','parry','counter'].includes(fx.kind)){
    const c=fx.kind==='ember'?fav[3]:['frost','dodge','parry'].includes(fx.kind)?fav[2]:fav[1];
    let q=location(fx.to??fx.at??fx.path?.at(-1)??s.at);
    mesh.disk(add(q,[0,.12,0]),.22+progress*.63,c,4,.86*(1-progress),.28+progress*.63);
    if(['strike','counter','parry'].includes(fx.kind)){
     for(let i=0;i<13;i++){
      const p1=(i/13)*2.5-progress*3,p2=((i+1)/13)*2.5-progress*3,rad=.57;
      const p=(a,r)=>add(q,[Math.cos(a)*r,.39+.20*Math.sin(a),Math.sin(a)*r]);
      mesh.quad(p(p1,rad),p(p2,rad),p(p2,rad+.072),p(p1,rad+.072),c,4,.78*(1-progress));
     }
    }
    for(let i=0;i<12;i++){let a=i*Math.PI/6, r=.14+progress*.42;
     const b=add(q,[Math.cos(a)*r,.20+Math.sin(progress*Math.PI)*.60,Math.sin(a)*r]);
     mesh.beam(b,add(b,[0,.09*(1-progress),0]),.019,.001,c,5,4);
    }
   }
  }
  if(weather==='Storm'&&!reduce){
   const te=Math.floor(nowSec*33);
   for(let i=0;i<70;i++){
    const x=Math.sin(i*934.7)*6.8,z=Math.cos(i*753.7)*4.6;
    const y=4.8-(((te+i*31)%59)/59)*4.9;
    mesh.beam([x,y,z],[x+.10,y+.29,z-.03],.002,.004,color('7994ac'),0,3);
   }
  }
  if(gl){put(dynamic,mesh.data);draw(dynamic,mesh.data.length);}else cpu.paint(staticV,waterV,mesh.data,basis,w,h,night,nowSec);
  pin('beacon',inspect?null:screenPoint(add(posGoal,[0,1.19,0])));
  for(const id of ['hollow','alcove','cairn','crown']){
    pin(id,shot.view!=='board'||w<525?null:screenPoint(add(location(id),[0,.21,0])));
  }
 }
 function screenPoint(p){
  const v=sub(p,basis.eye);
  return [(dot(v,basis.right)/basis.sx*.5+.5)*w,(.5-dot(v,basis.up)/basis.sy*.5)*h];
 }
 function pin(id,p,hp,max){
  const node=labels[id];if(!node)return;
  if(!p||p[0]<10||p[1]<62||p[0]>w-10||p[1]>h-35){node.hidden=true;return;}
  node.hidden=false;node.style.left=p[0]+'px';node.style.top=p[1]+'px';
  const fill=node.firstElementChild;if(fill&&max)fill.style.width=clamp(hp/max)*100+'%';
 }
 return {kind:gl?'webgl':'canvas-3d',render,turn:delta=>{goalYaw+=delta;},pick(x,y){
  let best=null,near=w<650?23:34;for(const [id,p] of projected){if(p.poly){
    const edges=p.poly.map(([a,b],i)=>{const [c,d]=p.poly[(i+1)%4];return (x-a)*(d-b)-(y-b)*(c-a)});
    if(edges.every(v=>v>=0)||edges.every(v=>v<=0))return id;
   }
   const d=Math.hypot((p[0]-x)*.86,p[1]-y);if(d<near){best=id;near=d;}}return best;
 }};
}
