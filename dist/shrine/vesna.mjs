// Vesna's Reprieve. Mara calls the queen, the bell sounds on contact and
// the last of the answering wave curls back around the living company.
import * as T from './vendor/three.module.min.js';
import {PI,TAU,sin,cos,min,max,smooth,mix,clamp,group,add,sub,mul,dot,lerp,shift,arc,spin,rng,zero} from './forge.mjs';
import {field} from './board.mjs';
import {axes,frame,blendView} from './director.mjs';
import {strokes} from './miracles.mjs';
import {sculptQueen} from './vesna-queen.mjs';

const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const age=(t,a,b)=>clamp((t-a)/(b-a));
const at=(node,x=0,y=0,z=0)=>node.localToWorld(new T.Vector3(x,y,z)).toArray();
const gold=[1,.521,.063],honey=[1,.763,.196],cream=[1,.95,.74],jade=[.123,.932,.832],ice=[.543,.973,1];
const active=e=>e?.kind==='vesna'&&e.actor==='mara';
const random=rng(6132),dust=Array.from({length:156},()=>[random(),random(),random(),random(),random()]);

// Fixed relative to the tactical heading, including after several turns of
// the camera. A near shoulder must not cover the face kneeling behind it.
function callAngle(poses,wide){
 const {pos:p,yaw}=poses.mara;
 let best=0,cost=Infinity;
 for(let i=-9;i<=9;i++){
  const a=wide.yaw+i*.128,{right,toward}=axes(a,0);
  let score=.0041*i*i+.86*(1-cos(a-yaw+.384));
  const block=(q,height,width)=>{
   const d=sub(q,p),front=dot(d,toward);
   if(front<=.2||front>6) return 0;
   return max(0,d[1]+height-.833-.27*front)*smooth(width+.28,width*.47,Math.abs(dot(d,right)));
  };
  for(const [id,pose] of Object.entries(poses))if(id!=='mara'&&!pose.dead){
   score+=block(pose.pos,1.623,.616)*2;
  }
  for(const v of field)score+=block([v.x,v.y,v.z],.067,.681);
  if(score<cost){best=a;cost=score}
 }
 return best;
}
function appearance(mara,yaw,t){
 const floor=arc(mara,yaw,-2.14,.135+.248*sin(t*7.26));
 const h=3.123+.049*cos(19*t);
 return {floor,face:shift(floor,.0,h,.0),center:shift(floor,0,2.719)};
}
function victims(e,poses,giant){
 return e.damage.filter(d=>d.amount>0&&poses[d.id]).map(({id})=>{
  const base=poses[id].pos;
  const hit=giant?giant.anchor(id):shift(base,0,id==='thorn'?.633:.862);
  return {base,hit};
 });
}
function company(s,poses){
 return ['mara',...(s.allies||[]).filter(a=>a.hp).map(a=>a.id)].map(id=>poses[id].pos);
}
// Fit the sprayed seals, including the moving tools of the Thresher, in
// projected space. The front and rear rows can swap on a reverse angle.
function fit(points,ratio,yaw,pitch){
 const {right,up,toward}=axes(yaw,pitch);
 const mid=mul(points.reduce(add,zero),1/points.length);
 const limits=axis=>{const values=points.map(p=>dot(p,axis));return [min(...values),max(...values)]};
 const [x0,x1]=limits(right),[y0,y1]=limits(up);
 const look=add(add(mul(right,(x0+x1)*.5),mul(up,(y0+y1)*.5)),mul(toward,dot(mid,toward)));
 return frame(look,max(3.21,x1-x0+2.35,(y1-y0+2.74)*ratio),yaw,pitch);
}
function lens(s,e,t,ratio,poses,wide,giant){
 if(t<=0||t>=1)return wide;
 const yaw=wide.yaw,p=poses.mara.pos,hero=callAngle(poses,wide);
 const {face,center}=appearance(p,yaw,t);
 const shot=(q,w,h,a,b)=>frame(q,max(w,h*ratio),a,b);
 const knee=shot(shift(p,0,.986-.139*smooth(.0,.075,t)),2.002,2.306,hero-.126,.31);
 const turning=smooth(.139,.285,t);
 const start=clamp(.758*(hero-yaw)-.374,-.42,.436);
 const faceView=shot(add(face,spin([.161-.311*turning,-.011,.233],yaw)),1.887,1.986,yaw+mix(start,.23,turning),.028+.054*turning);
 const full=shot(center,6.069,6.366,yaw+.241-.372*smooth(.247,.413,t),.075);
 const shot1=blendView(wide,knee,smooth(0,.089,t));
 const shot2=blendView(shot1,faceView,smooth(.098,.186,t));
 const shot3=blendView(shot2,full,smooth(.245,.351,t));
 if(t<.366)return shot3;
 const inView=company(s,poses);
 const targets=victims(e,poses,giant).flatMap(({base,hit})=>[base,shift(hit,0,1.164)]);
 const attack=fit([...inView,...targets],ratio,yaw-.138+.211*smooth(.438,.716,t),giant?.486:.617);
 const recoil=max(0,t-.46);
 attack.look[1]+=.083*sin(156*recoil)*Math.exp(-recoil*27);
 const shot4=blendView(shot3,attack,smooth(.366,.461,t));
 const returnWave=fit(inView.flatMap(v=>[v,shift(v,0,1.604)]),ratio,yaw+.126+.329*(hero-yaw),.46);
 const shot5=blendView(shot4,returnWave,smooth(.542,.727,t));
 const hold=shot(shift(p,0,1.033),2.264,2.279,hero-.036+.239*smooth(.736,.959,t),.241);
 const shot6=blendView(shot5,hold,smooth(.705,.824,t));
 return blendView(shot6,wide,smooth(.866,1,t));
}

// A vault of gold and ultramarine behind the raised figure. This plane only
// fills the interlude. At the toll the map itself receives the shafts.
function heaven(root,art){
 const uniforms={t:{value:0},veil:{value:0},toll:{value:0},grain:art.u.grain||{value:null}};
 const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
  vertexShader:`
   varying vec2 q;
   void main(){
    q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 q;
   uniform sampler2D grain;
   uniform float t,toll,veil;
   void main(){
    float angle=atan(q.x,q.y+.00001),l=length(q);
    vec3 wear=texture2D(grain,q*.247).rgb-.5;
    float stipple=.41*wear.r+.31*wear.g+.15*wear.b;
    vec2 h=q+stipple*.09;
    float beam=pow(abs(cos(angle*39.+t*1.35)),14.);
    float ray=pow(max(0.,cos(angle*12.+t*.346)),6.);
    float halo=exp(-abs(l-1.42)*.94);
    float wave=.09*sin(q.x*4.+t*12.)+.082*sin(q.x*3.+t*22.)+.041*cos(q.y*13.+q.x*5.-14.*t);
    float foam=exp(-abs(h.y+2.822+wave)*1.3);
    vec3 c=mix(vec3(.015,.043,.124),vec3(.041,.191,.227),.46+.33*sin(h.y*1.2+wave*3.));
    c+=vec3(.977,.529,.153)*halo*(.48+.85*beam+.62*ray);
    c+=vec3(.062,.463,.556)*foam*(.72+.24*sin((q.y+wave*.5)*37.+22.*t));
    c+=vec3(.823,.568,.239)*smoothstep(.24,.422,stipple)*.82;
    c+=vec3(.679,.516,.203)*toll*exp(-abs(h.y+1.94)*.39);
    float r=cos(angle*24.-t*1.438);
    float arch=abs(l-2.831+.232*abs(r));
    float thread=1.-smoothstep(.0,.021,min(arch,min(abs(l-2.537),abs(l-2.943))));
    c+=vec3(.471,.249,.078)*thread*(1.+stipple);
    c*=1.+stipple*.87;
    gl_FragColor=vec4(c,veil*(1.-smoothstep(3.66,6.52,l)));
   }`});
 const sky=new T.Mesh(new T.PlaneGeometry(19,15),mat);
 sky.renderOrder=5;sky.frustumCulled=false;root.add(sky);
 return (t,yaw,view,toll,visible)=>{
  sky.visible=visible;
  if(!visible)return;
  uniforms.t.value=t;uniforms.toll.value=toll;uniforms.veil.value=pulse(t,.11,.176,.369,.448);
  sky.rotation.y=view.yaw-yaw;
  sky.position.set(...spin([0,3.124-2.757*Math.tan(view.pitch),-2.757],view.yaw-yaw));
 };
}

function prayer(art,root,units,giant){
 const spirit=group(root),queen=sculptQueen(spirit,art),sky=heaven(spirit,art);
 // The release reads as a warm light against snow, even in full sun.
 const shade=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  transparent:true,depthTest:false,depthWrite:false,uniforms:{dusk:{value:0}},
  vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform float dusk;void main(){gl_FragColor=vec4(.019,.043,.091,dusk);}`
 }));
 shade.frustumCulled=false;shade.renderOrder=-5;root.add(shade);
 const ink=strokes({...art,hidden:root}),{ring,glow,flash,ray,quad}=ink;
 function chips(p,t,c,r,n,k){
  if(t<=0||t>=1||k<.001)return;
  for(let i=0;i<n;i++){
   const [u,v,w,d,h]=dust[i],f=clamp(t*(1.04+.48*v)-.219*w),a=u*TAU;
   if(f<=0||f>=1)continue;
   const node=x=>arc(p,a,(.26+d*1.15)*x*r,(x*(2.171+h*2.7)-3.36*x*x)*r);
   const v1=node(f),power=sin(PI*f)*k;
   ray(v1,node(max(0,f-.073)),(.012+.016*d)*r,i%3?c:cream,power,.1,.296);
   if(!(i%6))glow(v1,.091,.073,c,.726*power);
  }
 }
 function call(t,mara){
  const k=pulse(t,.009,.071,.113,.2);
  if(k<=0)return;
  const hand=units?.mara?.sword;
  const tip=hand?at(hand,0,hand.userData.tipY??.841,0):shift(mara,0,1.796);
  const p=shift(mara,0,.033),g=smooth(.028,.114,t);
  const f=pulse(t,.061,.099,.111,.166);
  flash(tip,.161+.386*f,honey,.88*k,.092+t*3);
  glow(tip,.434,.468,jade,k*.382);
  ring(p,.412+.484*g,.015,honey,k);
  ring(p,.281+.491*g,.008,cream,k);
  for(let i=0;i<24;i++){
   const a=i/24*TAU+2*g;
   const radius=.392+.49*g;
   ray(arc(p,a,radius),arc(p,a,radius+.082,.216+.119*sin(i*3.4)),.033,i%3?gold:cream,k,.031,.173);
   if(i%2===0)ray(arc(p,a,radius),shift(tip,0,.26*f),.021,jade,.39*f,.101,.1);
  }
  chips(tip,age(t,.079,.208),gold,.51,33,k);
 }
 function swallows(t,light,view){
  // Paired strips taper to a forked tail. The birds climb through the
  // aureole, changing their bank as they pass the raised hands.
  const {right:X,up:Y}=axes(view.yaw,view.pitch);
  for(let i=0;i<14;i++){
   const [a,b,v,u,d]=dust[i],s=i%2?-1:1;
   const f=clamp((t-.186-.093*b)*4.211);
   if(!f||f===1)continue;
   const p=at(spirit,s*(.949+f*(.94+2.581*a)),.257+4.613*f+v,.336+.611*d-.953*sin(PI*f));
   const stroke=sin(t*104+u*14),curl=cos(t*51+i),h=.061+.075*d;
   const bend=(x,y)=>add(p,add(mul(X,x*s*h),mul(Y,y*h)));
   const head=bend(.573,.132),tail=bend(-.67,-.23),k=light*sin(PI*f);
   for(const side of [-1,1]){
    const elbow=bend(-.258+side*.703,.541+.476*stroke+side*.184*curl);
    const tip=bend(-.88+side*1.18,.268+.921*stroke+side*.348*curl);
    quad(head,elbow,tip,bend(-.26,-.041),side>0?cream:honey,k);
    ray(tail,bend(-1.43,-.52+side*.346),.026,gold,k,.01,.59);
   }
   ray(head,tail,.026,cream,k,.571,.947);
   glow(p,.24,.14,gold,.205*k);
  }
 }
 function hymn(t,power,toll,view){
  const {head,aureole,chime,sleeves,beads}=queen;
  const sound=at(chime,0,-.415,.064);
  if(power<.001)return sound;
  for(const {mesh,i} of beads){
   const h=mesh.scale.x;
   glow(at(mesh),.068*h,.077*h,ice,.429*power*h);
   if(i===2)flash(at(mesh),.059*h,ice,power*h,t*5);
  }
  for(const {charm,palm} of sleeves){
   const p=at(charm,0,-.401,.06),q=at(palm,0,.21,.17);
   flash(p,.137+.073*toll,honey,power,1.114+3*t);
   flash(q,.082+.194*toll,ice,power*smooth(.245,.351,t));
   glow(q,.275,.27,jade,power*.27);
  }
  for(let i=0;i<36;i++){
   const a=i*TAU/36;
   const radial=r=>at(aureole,r*sin(a),r*cos(a),.067);
   const k=power*smooth(.126,.27,t)*(.631+.255*cos(a*5+23*t));
   ray(radial(1.295),radial((i%3?2.16:2.73)+.416*toll+.29*sin(i*32+t*27)),.048,honey,k,.021,.023);
   if(i%3===0)flash(radial(2.093),.104+.054*cos(i*24+t*23),cream,k,t*3);
  }
  const cheek=at(head,0,-.463,.532);
  glow(cheek,.671,.473,gold,min(.133,.163*power));
  for(let i=0;i<118;i++){
   const [a,b,v,u,d]=dust[i];
   const f=(t*1.97+v)%1,k=sin(PI*f)*power;
   const p=at(spirit,(a-.5)*8.89+.362*sin(7*f+u),f*(3.681+2.15*u),.421-1.42*d);
   const w=.013+.035*b;
   ray(p,shift(p,w*cos(f*45+a),w),.413*w,i%3?ice:honey,.701*k,.462,.651);
   if(!(i%7))glow(p,.088,.09,honey,k*.451);
  }
  const tide=shift(at(spirit),0,.017);
  for(let i=0;i<7;i++){
   const r=(.85+t*8.46+i*.451)%3.15;
   ring(tide,r,.009+.019*sin(i*4.+t*21)**2,i%3?jade:honey,power*.51*sin(PI*r/3.15));
  }
  swallows(t,power,view);
  flash(sound,.274+.777*toll,cream,power*(.581+.304*toll),t*4+.135);
  glow(sound,.946,.899,gold,power*(.212+.361*toll));
  const trace=smooth(.385,.465,t);
  ring(sound,.117+2.46*trace,.026,honey,toll,0,TAU,true);
  ring(sound,.122+2.162*trace,.013,cream,toll,0,TAU,true);
  return sound;
 }
 function strike(t,source,target,ordinal){
  if(t<.376||t>=.748)return;
  const {base,hit}=target;
  const path=f=>shift(lerp(source,hit,f),0,(.994+.258*ordinal)*sin(PI*f));
  const front=smooth(.38,.46,t),shine=pulse(t,.376,.423,.46,.503);
  const arrival=pulse(t,.423,.46,.489,.603),after=pulse(t,.45,.484,.559,.722);
  const spread=smooth(.451,.709,t);
  const q=shift(base,0,.038);
  if(shine>.001){
   flash(path(front),.256,honey,shine);
   for(let j=0;j<4;j++){
    const curve=f=>arc(path(f),j*PI*.5+8*f,.21*sin(PI*f));
    for(let i=0;i<18;i++){
     const v=i/18,u=max(0,front-.747*v);
     ray(curve(u),curve(max(0,u-.047)),.056*(1-v),j%3?honey:ice,shine*(1-v),.841,.886);
    }
   }
  }
  if(arrival>.001){
   const h=shift(hit,0,4.016);
   for(let i=0;i<8;i++){
    const a=TAU*i/8,r=.271+.283*spread;
    ray(arc(hit,a,r),arc(h,a,.084),.041,i%2?gold:cream,arrival*.651,.119,.052);
   }
   ray(hit,h,.168,cream,arrival*.826,.391,.181);
   ray(q,hit,.184,jade,.634*arrival);
   glow(hit,.993,1.683,gold,.383*arrival);
   flash(hit,.651,cream,.792*arrival,.139+ordinal*.7);
  }
  if(after>.001){
   ring(q,.551+.982*spread,.035,gold,after);
   ring(q,.371+.878*spread,.014,honey,after);
   ring(hit,.284+.926*spread,.017,ice,after,0,TAU,true);
   chips(hit,age(t,.453,.745),gold,1.041,37,after);
  }
 }
 function reprise(t,hero,id,source,view){
  if(t<.478||t>=1)return;
  const f=smooth(.492,.697,t),glide=pulse(t,.478,.549,.713,.794);
  const p=shift(hero,0,.047),heart=shift(p,0,.897);
  const raise=smooth(.617,.836,t),power=pulse(t,.632,.72,.819,.976);
  const {right,up}=axes(view.yaw,view.pitch);
  const clear=q=>{
   const d=sub(q,shift(hero,0,1.268));
   return .091+.909*smooth(.157,.344,Math.hypot(dot(d,right),dot(d,up)));
  };
  if(glide>.001){
   const route=(v,a)=>arc(shift(lerp(source,heart,v),0,1.269*sin(PI*v)),a+TAU*v,.317*sin(PI*v));
   for(let j=0;j<4;j++){
    const a=j*PI*.5+id*.372;
    for(let i=0;i<19;i++){
     const h=i/19,u=max(0,f-h*.635),v=max(0,f-(i+1)/19*.635);
     ray(route(u,a),route(v,a),.031*(1-h),j%3?ice:honey,.76*glide*(1-h),.792,.87);
    }
   }
   flash(route(f,0),.269,jade,glide,-t*3);
  }
  if(power<.001)return;
  ring(p,.662+.199*raise,.014,jade,power);
  ring(p,.569+.194*raise,.009,honey,power);
  // Scalloped feather ribbons lift from the ground to meet the ward.
  for(let j=0;j<7;j++){
   const a=TAU*j/7;
   const ribbon=(x,side=0)=>arc(p,a+3.45*x+.372*side*sin(PI*x),
    (.738+.171*sin(PI*x))*cos(x*x*PI*.5),x*1.811);
   const tip=ribbon(raise);
   for(let i=0;i<16;i++){
    const u=i/16*raise,v=(i+1)/16*raise;
    const k=clear(ribbon(v))*power*(id===0?.81:.61);
    quad(ribbon(u,-1),ribbon(u,1),ribbon(v,1),ribbon(v,-1),jade,k*.077);
    ray(ribbon(u),ribbon(v),.014,j%2?honey:ice,.721*k);
    if(i%2===1){
     const n=min(1,v+.102);
     ray(ribbon(u),ribbon(n,1),.01,ice,.571*k,.077,.131);
     ray(ribbon(u),ribbon(n,-1),.009,honey,.557*k,.077,.124);
    }
   }
   if(raise<.98)flash(tip,.111,ice,clear(tip)*power*(1-.83*smooth(.84,.985,raise)),.439+t*6);
  }
  const crown=shift(p,0,1.817),seal=pulse(t,.763,.827,.867,.971);
  ring(crown,.176+.221*seal,.009,gold,seal);
  flash(crown,.216,cream,seal*.869,.156);
  chips(crown,age(t,.792,.986),gold,.669,31,seal);
 }
 return (s,e,t,poses,view,yaw,cinematic)=>{
  const mara=poses.mara.pos;
  const {floor}=appearance(mara,yaw,t);
  const light=pulse(t,.093,.173,.395,.466),toll=pulse(t,.333,.397,.411,.483);
  const raised=smooth(.094,.157,t);
  const dim=.181*pulse(t,.011,.078,.117,.18)+.404*pulse(t,.357,.45,.572,.688)+.296*pulse(t,.572,.68,.863,.997);
  shade.material.uniforms.dusk.value=dim*(cinematic?1:.79);
  shade.visible=dim>.001;
  // Orthographic projection leaves the apparent position unchanged. Move
  // only along the eye ray during the portrait to clear all level scenery.
  const bias=cinematic?mul(axes(view.yaw,view.pitch).toward,11.291*pulse(t,.088,.161,.364,.459)):zero;
  spirit.position.set(...add(floor,bias));spirit.rotation.y=yaw;
  spirit.scale.setScalar(cinematic?1:.604);spirit.visible=light>.0001;
  ink.setup(view);
  if(spirit.visible){
   sky(t,yaw,view,toll,cinematic);
   queen.pose(t,raised,toll);
  }
  call(t,mara);
  const sound=hymn(t,light,toll,view);
  const targets=victims(e,poses,giant);
  targets.forEach((v,i)=>strike(t,sound,v,i));
  const friends=company(s,poses);
  const center=targets.length?mul(targets.map(v=>v.hit).reduce(add,zero),1/targets.length):shift(mara,0,2);
  friends.forEach((v,i)=>reprise(t,v,i,targets[i%max(1,targets.length)]?.hit||center,view));
  const impact=pulse(t,.437,.461,.472,.558),warm=pulse(t,.617,.718,.827,.964),gather=pulse(t,.009,.086,.099,.169);
  const u=art.u;
  u.spell.value.set(...(t<.397||t>.609?shift(mara,0,1.474):center));
  u.energy.value.set(...add(mul(honey,.891*impact+.471*gather),mul(jade,.45*warm)));
  u.hit.value=max(u.hit.value,.149*impact+.096*toll);
  if(u.night)u.night.value=max(u.night.value,.682*pulse(t,.039,.159,.539,.93));
  ink.flush();
 };
}

export function makeVesna(art,units,giant=null){
 const root=group(art.hidden);root.visible=false;root.name='Vesna’s Reprieve';
 let perform;
 function camera(s,e,t,ratio,poses,wide){
  if(!active(e)||!poses?.mara)return wide;
  const shot=lens(s,e,t,ratio,poses,wide,giant);
  // Keep the queen facing the original court even as the lens orbits.
  return shot===wide?wide:{...shot,procession:'vesna',heading:wide.yaw};
 }
 function update(s,e,t,time,reduce,poses,view){
  root.visible=!!(active(e)&&!reduce&&poses?.mara&&t>0&&t<1);
  if(root.visible){
   perform??=prayer(art,root,units,giant);
   const cinematic=view.procession==='vesna';
   perform(s,e,t,poses,view,cinematic?view.heading:view.yaw,cinematic);
  }
 }
 return {camera,update};
}
