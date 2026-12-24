import{paintSampling}from"./part-XQUXAJ6V.js";import{place}from"./part-CPM4SS66.js";import"./part-OCLIUJZH.js";import{Forge,GLOW,METAL,PI,TAU,WOOD,brass,clamp,cos,gilt,gold,ivory,mix,rng,shift,sin,smooth}from"./part-NJEMUQSR.js";import{In,Kn,Un,Xo,Yn,Ze,fc,g,gl,la,p,wn}from"./part-F33OJNUO.js";import{isV4}from"./part-X3OG5UUW.js";import"./part-LLZBV6DD.js";var ochre="a15a2a";var indigo="152538";var red="8d2221";var wine="521813";var cobalt="254667";var oak="3c231e";function medallion(m,p2,r,n=16){const point=(t,s,z=0)=>shift(p2,s*r*cos(t),s*r*sin(t),z*r);for(let i=0;i<n;i++){const a=i*TAU/n,h=PI/n;const end=point(a,i%2?.718:.94),tip=point(a,.33,.105),inner=point(a-h,.285);m.tri(inner,tip,end,i%2?gold:gilt,METAL);m.tri(tip,point(a+h,.285),end,i%2?ochre:brass,METAL);m.tri(inner,p2,point(a+h,.285),wine,WOOD)}for(const rad of[.28,.82,.866]){m.tube(Array.from({length:32},(_,i)=>point(TAU*i/32,rad,.016)),r*(rad<.5?.041:.016),gold,METAL,5,true)}m.oval(shift(p2,0,0,.03*r),[r*.219,r*.219,r*.123],red,METAL,12,6);m.oval(shift(p2,0,0,r*.132),[.052*r,.052*r,.024*r],gilt,METAL,6,4)}function leaf(m,a,b,w,c){const x=b[0]-a[0],y=b[1]-a[1],d=w/Math.hypot(x,y);const l=shift(a,.41*x-y*d,.41*y+x*d),r=shift(a,.41*x+y*d,.41*y-x*d),ridge=shift(a,x*.48,y*.48,w*.65);m.quad(a,r,ridge,l,c,METAL);m.tri(r,b,ridge,brass,METAL);m.tri(l,ridge,b,gilt,METAL)}function border(m){for(const side of[-1,1])for(const axis of[0,1]){const length=axis?4.5:8;const point=(s,u,z)=>axis?[(length+3.5+u)*side,s,z]:[s,(4.5+u)*side,z];const mould=(o,r,z,h,c,tag=METAL)=>m.box(point(0,o,z),axis?[r,length*2+1.04,h]:[length*2+1.1,r,h],c,tag);mould(.308,.66,-.13,.45,oak,WOOD);mould(.04,.11,.05,.19,gold);mould(.09,.035,.129,.099,gilt);mould(.275,.31,.11,.08,wine,WOOD);mould(.471,.069,.118,.123,gold);mould(.553,.1,.04,.11,brass);const n=axis?16:28;for(let i=0;i<n;i++){const x=(2*(i+.5)/n-1)*length;const a=point(x-.245,.268,.154),b=point(x+.245,.268,.154);m.rod(a,b,.018,.018,gold,METAL,4,false);for(const q of[-1,1])leaf(m,point(x-.131,.268,.156),point(x+.123,.268+q*.114,.16),.044,i%2?gold:ochre);m.oval(point(x-.237,.268,.172),[.052,.052,.044],i%3?gilt:red,METAL,5,3)}}for(const x of[-8.27,8.27])for(const y of[-4.76,4.76]){m.box([x,y,.21],[.592,.592,.12],indigo,WOOD);medallion(m,[x,y,.285],.3,12)}}function screen(m){const r=rng(57191);m.box([0,0,-1.35],[54,40,.8],"080f1b",WOOD);for(let i=-19;i<=19;i++){m.box([i*1.12,0,-.82],[1.112,28,.11],r.pick(["122535","162839","142438"]),WOOD);m.box([i*1.12+.551,0,-.72],[.015,26,.02],brass,METAL)}for(const y of[1,-1]){const path=(radius,z)=>Array.from({length:49},(_,i)=>{const a=PI*i/48;return[radius*cos(a),y*(4.73+radius*sin(a)),z]});for(const[rr,width,z,c]of[[3.78,.39,-.59,wine],[3.5,.11,-.33,brass],[3.61,.028,-.18,gilt],[4.06,.09,-.29,gold]])m.tube(path(rr,z),width,c,METAL,6);for(let i=0;i<21;i++){const a=(i+.5)*PI/21;const p2=[3.814*cos(a),y*(4.73+3.814*sin(a)),-.19];const width=i%2?.097:.169;m.oval(p2,[width,width,.087],i%2?gold:brass,METAL,7,3);if(i%2===0)m.oval(shift(p2,0,0,.044),[.105,.105,.081],red,METAL,7,4)}medallion(m,[0,y*6.36,-.51],1.245,24);for(const side of[1,-1]){for(let j=0;j<5;j++){const k=.29*j+1.24;leaf(m,[side*k,y*(5.12+.068*j),-.46],[side*(k+.22),y*(6.64-j*.15),-.48],.109,j%2?gold:brass)}}}for(const side of[-1,1]){for(const x of[8.97,11.77,14.57]){m.lathe([side*x,0,-.22],[[-10,.26],[-4.6,.29],[-4.38,.41],[-4.2,.35],[-4.1,.24],[-4.04,.21],[4.04,.21],[4.1,.24],[4.2,.35],[4.38,.41],[4.6,.29],[10,.26]],i=>i===5?cobalt:i===0||i===10?oak:i%2?brass:gold,METAL,12);for(let i=-3;i<=3;i++){m.box([side*x,i*1.08,.004],[.075,.075,.052],gold,METAL)}medallion(m,[side*(x+1.4),1.7,-.52],1.02);medallion(m,[side*(x+1.4),-1.7,-.52],.61)}}}function candles(m,lights){const random=rng(10872);m.box([0,-5.2,.28],[19,.24,1.7],oak,WOOD);m.box([0,-5.12,1.13],[19,.065,.076],brass,METAL);for(const side of[-1,1]){for(let j=0;j<9;j++){const x=side*(1.14+j*.986+random(-.18,.18));const h=(j>5?1.17:.18)+random(.1,.86)+(j%3===0?.58:0);const p2=[x,-5.096,random(.46,.98)],r=random(.053,.085);m.lathe(p2,[[0,.18],[.089,.19],[.165,.093],[.29,.066],[.426,.156],[.469,.141],[.486,r]],i=>[brass,gold,ochre,brass,gold,brass][i],METAL,10);m.lathe(p2,[[.48,r],[.9*h+.45,r],[h+.447,.9*r],[h+.48,.72*r],[h+.47,.05*r]],j2=>["d59857",ivory,"fcdaa6","ffc258"][j2],WOOD,9);const flame=shift(p2,0,h+.49);m.rod(flame,shift(flame,0,.09),.012,.008,"4d1910",WOOD,5);m.lathe(flame,[[.014,.003],[.069,.042],[.146,.029,.025,.012],[.242,.001,.001,.026]],i=>["ff6c17","ffec9c","ffd459"][i],GLOW,7);lights.push(shift(flame,0,.097,.032))}}}function tabernacle(scene,uniforms){const m=new Forge,lights=[];screen(m);border(m);candles(m,lights);const goldwork=new Yn({uniforms,side:p,vertexShader:`
  attribute vec3 pigment;
  attribute float surface;
  varying vec3 color,place,n;
  varying float tag;
  uniform float clock;
  void main(){
   color=pigment; tag=surface; n=normal;
   place=position;
   if(surface==3.){
    place.x+=.017*sin(clock*13.+position.x*19.);
    place.y+=.016*cos(clock*11.+position.x*31.);
   }
   gl_Position=projectionMatrix*modelViewMatrix*vec4(place,1.);
  }`,fragmentShader:`
  varying vec3 color,place,n;
  varying float tag;
  uniform float clock;
  void main(){
   vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
   vec3 light=normalize(vec3(.33+.14*sin(clock*.32),.65,.87));
   float flicker=.78+.13*sin(clock*7.+place.x*2.76)+.071*cos(clock*11.);
   float gilding=1.-step(.2,abs(tag-1.));
   float glow=1.-step(.2,abs(tag-3.));
   float shine=pow(max(0.,dot(reflect(-normalize(cameraPosition-place),N),light)),15.);
   float warm=1./(1.+.39*pow(abs(place.y+3.57),2.));
   vec3 lit=color*(.52+.27*max(0.,dot(N,light))+.08*sin(place.x*4.));
   lit+=color*vec3(.36,.21,.05)*flicker*warm;
   lit+=gilding*(.23*shine+.108*max(0.,N.y))*vec3(1.,.92,.66);
   lit*=1.-.48*smoothstep(4.45,7.92,abs(place.y));
   gl_FragColor=vec4(mix(lit,color,glow),1.);
  }`});m.bake(scene,goldwork).name="The icon screen \xB7 oak, lapis and water gilding";const geo=new In,pts=[],uv=[];for(const p2 of lights)for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){pts.push(...p2);uv.push(x,y)}geo.setAttribute("position",new wn(pts,3));geo.setAttribute("uv",new wn(uv,2));const glow=new Yn({uniforms,depthWrite:false,transparent:true,blending:g,vertexShader:`
  varying vec2 v;
  varying float energy;
  uniform float clock;
  void main(){
   v=uv;
   energy=.84+.09*sin(clock*13.+position.x*9.)+.055*cos(clock*19.+position.x*13.);
   vec4 p=modelViewMatrix*vec4(position,1.);
   p.xy+=uv*energy*.85;
   gl_Position=projectionMatrix*p;
  }`,fragmentShader:`
  varying vec2 v;
  varying float energy;
  void main(){
   float d=length(v);
   float intensity=(1.-smoothstep(.1,1.,d))*(.092/(.066+d)+.31*exp(-8.*d))*energy;
   gl_FragColor=vec4(1.,.491,.134,intensity);
  }`});const halos=new Un(geo,glow);halos.name="Votive lights";scene.add(halos)}var marks={valley:[[18.58,.47,.33,.75,9.3],[27.1,.46,.43,.89,10.6],[41.34,.5,.52,1,11.4]],vesna:[[41.34,.46,.48,.98,10.1],[50.2,.43,.45,.783,8.27],[61,.45,.395,.697,7.82],[66.28,.455,.4,.718,8]],engineer:[[66.28,.574,.378,.695,7.63],[73.7,.537,.44,.801,8.65],[83.16,.5,.519,1.03,11.3]],flood:[[93.34,.645,.387,.74,7.79],[97.7,.595,.45,.866,8.89],[104.39,.435,.535,1,11.8]],ana:[[116.81,.48,.433,.65,7.29],[122.1,.492,.457,.77,8.38],[128.92,.5,.503,.999,10.3]],exile:[[128.92,.489,.501,.997,10.35],[133.3,.453,.469,.869,9.34],[142.28,.47,.566,.756,8.55]],home:[[142.28,.495,.5,.988,10.67],[148.47,.432,.416,.861,9.33],[154.35,.471,.402,.782,8.96]]};function framing(shot,time,aspect,reduced=false){const keys=marks[shot.id];const at=reduced?shot.start+(shot.end-shot.start)*.47:time;let n=1;while(n<keys.length-1&&at>keys[n][0])n++;const a=keys[n-1],b=keys[n],p2=smooth(a[0],b[0],at);const[_,fx,fy,zoom,span]=a.map((v,i)=>mix(v,b[i],p2));const narrow=1-smooth(.65,1.3,aspect);const height=Math.max(Math.min(19.75/aspect,9.65*zoom),span/aspect);const width=height*aspect;const xCap=Math.max(0,8.2-.455*width);const yCap=Math.max(0,4.68-.427*height);const x=clamp((fx-.5)*16,-xCap,xCap);const y=clamp((.5-fy)*9,-yCap,yCap)-narrow*.035*height;const t=clamp((at-shot.start)/(shot.end-shot.start));const reverse=shot.index%2?1:-1;return{height,x,y,side:reverse*(t-.5)*.154,tilt:.031*(1-2*t)}}function gilding(uniforms){const detail=isV4();return new Yn({uniforms,vertexShader:`
 varying vec2 st;
 varying vec3 world;
 void main(){
  st=uv;
  world=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,fragmentShader:`
 uniform sampler2D painting;
 uniform float clock,storm;
 varying vec2 st;
 varying vec3 world;
 ${detail?paintSampling:""}
 void main(){
  vec3 c=texture2D(painting,st).rgb;
  ${detail?`
  c=magnifiedPaint(painting,st,c);
  // Recover fine ink contrast on close-ups without lifting flat washes.
  float zoom=1.-smoothstep(.55,1.,fwidth(st.x)*float(textureSize(painting,0).x));
  vec3 ridge=c-textureLod(painting,st,1.).rgb;
  c+=zoom*clamp(.28*ridge,vec3(-.042),vec3(.042));
  `:""}
  float foil=smoothstep(.66,.94,c.r)*smoothstep(.435,.8,c.g)*smoothstep(.14,.47,c.r-c.b);
  vec3 view=normalize(cameraPosition-world);
  vec3 light=normalize(vec3(.45*sin(.17*clock),.21*cos(.315*clock),1.));
  float line=pow(max(0.,dot(view,light)),23.);
  float candle=(.85+.08*sin(clock*13.+world.x*2.)+.07*sin(clock*7.5-world.x*3.))*exp(-st.y*4.);
  float edge=dot(st-.5,st-.5);
  vec3 surface=c*(1.018-.201*edge)+vec3(.037,.017,.005)*candle;
  surface+=vec3(1.,.783,.39)*foil*(.114*line+.070*candle);
  surface+=storm*vec3(.36,.43,.49)*(.28+.65*st.y);
  gl_FragColor=vec4(surface,1.);
 }`})}function dust(scene,uniforms){const random=rng(18439),a=[];for(let i=0;i<337;i++)a.push(random(-9,9),random(-6.5,6.5),random(.18,4.2));const geometry=new In;geometry.setAttribute("position",new wn(a,3));const material=new Yn({uniforms,depthWrite:false,transparent:true,blending:g,vertexShader:`
  uniform float clock;
  varying float brightness;
  void main(){
   vec3 p=position;
   float t=clock*(.43+.043*p.z)+p.y;
   p.x+=.12*sin(t+p.x);
   p.y+=.115*cos(.75*t+p.z);
   vec4 pos=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*pos;
   gl_PointSize=clamp(28./max(1.,-pos.z),1.6,6.3);
   brightness=.14+.133*sin(t*2.+p.y)+.06*cos(t*1.3+p.z);
  }`,fragmentShader:`
  varying float brightness;
  void main(){
   gl_FragColor=vec4(1.,.796,.39,(1.-smoothstep(.09,.5,length(gl_PointCoord-.5)))*max(0.,brightness));
  }`});const motes=new Xo(geometry,material);motes.name="Wax and incense";scene.add(motes)}function panels(){const scene=new la,camera=new Kn(34,1,.08,88);const uniforms={clock:{value:0},storm:{value:0},painting:{value:null}};tabernacle(scene,{clock:uniforms.clock});const panel=new Un(new gl(16,9),gilding(uniforms));panel.name="The painted panels";scene.add(panel);dust(scene,{clock:uniforms.clock});const textures=new Map,loader=new fc;let active,queued,disposed=false;function prune(){for(const[id,entry]of textures)if(id!==active&&id!==queued){textures.delete(id);entry.texture?.dispose()}}function prepare(shot){if(disposed)return Promise.resolve();queued=shot.id;prune();if(textures.has(shot.id))return textures.get(shot.id).ready;const entry={};textures.set(shot.id,entry);entry.ready=loader.loadAsync(new URL(shot.file,new URL("../prologue/panels.mjs",document.baseURI).href).href).then(texture=>{if(disposed||textures.get(shot.id)!==entry){texture.dispose();return}texture.colorSpace=Ze;texture.anisotropy=4;entry.texture=texture},e=>{if(textures.get(shot.id)===entry)textures.delete(shot.id);throw e});return entry.ready}function tick(at,aspect,reduced=false){const{shot}=place(at);const texture=textures.get(shot.id)?.texture;if(!texture)return false;active=shot.id;prune();uniforms.painting.value=texture;uniforms.clock.value=reduced?0:at;uniforms.storm.value=reduced||shot.id!=="flood"?0:.23*Math.exp(-Math.pow((at-97.6)/.176,2));const{height,x,y,side,tilt}=framing(shot,at,aspect,reduced);const distance=height/(2*Math.tan(camera.fov*Math.PI/360));camera.aspect=aspect;camera.position.set(x+side*distance,y+tilt*distance,distance);camera.lookAt(x,y,0);camera.updateProjectionMatrix();return true}function dispose(){disposed=true;active=null;queued=null;uniforms.painting.value=null;prune();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}return{scene,camera,tick,prepare,dispose}}export{framing,panels};
