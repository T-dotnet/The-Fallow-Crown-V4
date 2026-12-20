// The Ferryman's Oath. One seekable 5.1 second take, from the end of
// Tovin's oar to the twelve ribs of the ward. No timers or replay state.
import * as T from './vendor/three.module.min.js';
import {group,PI,TAU,sin,cos,min,max,clamp,smooth,mix,add,sub,mul,lerp,shift,spin,arc,dot,unit,rng,zero} from './forge.mjs';
import {field,bell} from './board.mjs';
import {axes,frame,angle,blendView} from './director.mjs';
import {strokes} from './miracles.mjs';
import {vessel} from './oath-sculpture.mjs';
const gate=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const age=(t,a,b)=>clamp((t-a)/(b-a));
const at=(node,x=0,y=0,z=0)=>node.localToWorld(new T.Vector3(x,y,z)).toArray();
const amber=[1,.573,.119],straw=[1,.848,.354],cream=[1,.965,.764],sea=[.061,.912,.823],ice=[.57,.984,.989];
const U=value=>({value});
const random=rng(62181),dust=Array.from({length:132},()=>[random(),random(),random(),random(),random()]);
const active=e=>e?.kind==='sanctuary'&&e.actor==='guard';
// Raised votives outside the walking grid can hide the entire caller.
// Match the top and radius of the nave's braziers and the island lamp.
const fixtures=bell?[-1,1].flatMap(s=>[
 [[4.83*s,2.77,-2.14],.72],[[4.68*s,2.14,1.414],.591],[[2.61*s,1.413,3.918],.464],
]):[[[5.49,1.75,2],.54]];
// Prefer a view from the river or a lateral aisle. Penalize higher terrain
// and close bodies crossing either lead's line of sight.
function clearAngle(here,other,poses,primary,caller=false){
 let best=0,cost=Infinity;
 const company=Object.entries(poses).filter(([,p])=>!p.dead&&p.pos!==here);
 const line=unit(sub(other,here));
 for(let j=-11;j<=11;j++){
  const a=j*.208,forward=[sin(a),0,cos(a)],right=[cos(a),0,-sin(a)];
  let q=(caller?.09:.27)*a*a+(caller?1.86:.711)*(1-cos(a-primary));
  const penalty=(px,py,pz,r,sweep=0)=>{
   const dx=px-here[0],dz=pz-here[2],z=dx*forward[0]+dz*forward[2];
   const x=Math.abs(dx*right[0]+dz*right[2]-sweep*z);
   if(z<=.033||x>r+.46)return 0;
   return max(0,py-here[1]-(caller?.148:.23)*z-.069)*smooth(r+.46,.074,x)*1.61;
  };
  const sweep=caller?.136:0;
  for(const p of field)q+=penalty(p.x,p.y+.066,p.z,.65,sweep);
  for(const [[x,y,z],r] of fixtures)q+=2*penalty(x,y,z,r+.274,sweep);
  for(const [id,{pos:[x,y,z]}] of company){
   const giant=bell&&['hammer','censer','heart','halo'].includes(id);
   // The theatre hides distant actors between the lens and a close-up.
   // Preserve the nearer shoulders and weapons in the framing calculation.
   if(!giant&&(x-here[0])*forward[0]+(z-here[2])*forward[2]>3)continue;
   q+=penalty(x,y+(giant?2.54:1.49),z,giant?1.41:.59,sweep);
  }
  q+=.14*Math.abs(dot(line,forward));
  if(q<cost){best=a;cost=q}
 }
 return best;
}
function passage(poses,t){
 const guard=poses.guard.pos,mara=poses.mara.pos;
 const middle=lerp(guard,mara,.54);
 const dir=guard[0]<mara[0]?-1:1;
 const yaw=-.142+.14*dir;
 const floor=max(guard[1],mara[1])+.139;
 const origin=add([middle[0],floor,middle[2]],spin([0,0,-1.571],yaw));
 const cross=mix(-4.33,4.76,smooth(.167,.823,t));
 const ship=add(origin,spin([cross,.032*sin(31*t)-.113,-.229*cos(8*t)],yaw));
 return {guard,mara,ship,yaw,floor};
}
// A clear face is not enough for this shot: the tip needs to meet the
// ground in view. Raise the lens over the near lip of each higher step.
function floorPitch([x,y,z],yaw){
 const s=sin(yaw),c=cos(yaw);
 let pitch=0;
 for(const p of field){
  if(p.y<=y)continue;
  const dx=p.x-x,dz=p.z-z,depth=s*dx+c*dz;
  if(depth<=.3)continue;
  const side=Math.abs(c*dx-s*dz);
  if(side>=1.12)continue;
  pitch=max(pitch,smooth(1.12,.62,side)*Math.atan2(p.y-y+.156,depth-.734));
 }
 return min(.657,pitch);
}
function storyboard(t,poses,ratio,wide){
 const {guard,mara,ship,yaw}=passage(poses,t);
 const cast=Math.atan2(mara[0]-guard[0],mara[2]-guard[2]);
 const side=bell&&guard[0]<mara[0]?-.79:.693;
 const start=t<.284?clearAngle(guard,mara,poses,cast+side,true):0;
 const end=t>.581?clearAngle(mara,guard,poses,(poses.mara.yaw??0)+.087):0;
 const shot=(p,w,h,a,e)=>frame(p,max(w,h*ratio),a,e);
 const hand=shift(guard,0,.933-.251*smooth(.107,.166,t));
 const firstYaw=start+.155*sin(11*t);
 const first=shot(hand,1.85,1.991,firstYaw,max(.235-.081*smooth(.04,.16,t),t<.284?floorPitch(guard,firstYaw):0));
 // Leave enough room to read the gilded bow on a narrow phone. On a
 // landscape screen the lamps, not the bow, determine the height.
 const low=shot(shift(ship,1.32,1.14,.185),3.28,2.369,yaw+.261,.079);
 const full=shot(shift(ship,.118,1.943),max(3.88,5.83*min(1,ratio)),4.585,yaw+.392-.796*smooth(.284,.591,t),.088+.087*smooth(.347,.517,t));
 const close=shot(shift(ship,.09,2.591,.373),2.97,3.151,yaw-.201,.067);
 const row=shot(shift(ship,1.11,1.51,.274),3.623,3.763,yaw-.46,.255);
 const w=smooth(.596,.758,t);
 const reach=lerp(shift(ship,1.74,.679,.836),shift(mara,0,.911),w);
 const wake=shot(shift(reach,0,.362*sin(PI*w)),3.185,2.74,mix(yaw-.46,end-.442,w),.227+.349*sin(PI*w));
 const home=shot(shift(mara,0,.938),2.549,2.62,end-.261+.398*smooth(.722,.91,t),.217+.247*smooth(.77,.947,t));
 // Choose one direction around the board for the entire dolly. Re-picking
 // the shortest path every frame can reverse a half turn mid-shot as the
 // close camera orbits past a player's opposite tactical heading.
 const dolly=(to,anchor,k)=>{
  const view=blendView(wide,to,k);
  view.yaw=mix(wide.yaw,angle(wide.yaw,anchor,1)+to.yaw-anchor,k);
  view.look=lerp(wide.look,to.look,1-(1-k)**2);
  return view;
 };
 if(t<=0||t>=1)return wide;
 if(t>=.866)return dolly(home,end+.108,1-smooth(.866,1,t));
 let cam=dolly(first,start+.082,smooth(0,.098,t));
 for(const [to,a,b] of [[low,.171,.284],[full,.255,.373],[close,.423,.498],[row,.518,.595],[wake,.581,.651],[home,.691,.792]]){
  cam=blendView(cam,to,smooth(a,b,t));
 }
 return cam;
}
// Light hammered into the brass and a cool underside reflected from the
// moving river. The waterline peels the figure out from the keel upwards.
function bronze(u){
 return new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
 vertexShader:`
  attribute vec3 pigment;attribute float surface;
  varying vec3 v,n,tone,etch;varying float kind;
  void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   n=normalize(normalMatrix*normal);tone=pigment;kind=surface;v=p.xyz;etch=position;
   gl_Position=projectionMatrix*viewMatrix*p;
  }`,
 fragmentShader:`
  varying vec3 v,n,tone,etch; varying float kind;
  uniform float t,edge,lit,level;uniform vec3 anchor;uniform sampler2D grainMap;
  float hash(vec2 p){return fract(sin(dot(p,vec2(71.11,18.75)))*14592.934);}
  void main(){
   vec3 N=normalize(n);if(N.z<0.)N=-N;
   vec3 p=v-anchor;
   // The leaf is fixed to each facet, including moving limbs.
   vec2 surfaceUv=vec2(etch.x+etch.z*.617,etch.y+etch.z*.427);
   vec3 tooth=texture2D(grainMap,surfaceUv*1.41).rgb-.5;
   float grain=hash(floor(surfaceUv*224.))-.5;
   float h=v.y-level,front=h-edge+.051*sin(14.*p.x+38.*t)+.017*sin(35.*p.z+79.*t)+grain*.042;
   if(front>0.||h<-.14)discard;
   float sun=max(0.,dot(N,normalize(vec3(-.69,.75,.49))));
   float lustre=dot(N,normalize(vec3(-.39,.398,.83)));
   float rim=pow(max(0.,1.-N.z),2.4);
   float strip=sin(N.x*8.+N.y*5.7+grain*.29);
   float metal=abs(kind-1.)<.1?1.:.16;
   vec3 c=tone*(vec3(.397,.483,.577)+vec3(1.09,.883,.56)*(.72*sun+.28*smoothstep(.04,.16,sun)));
   c*=.985+.33*tooth.r+.39*tooth.g+grain*.173+.056*strip*metal;
   float worn=1.-smoothstep(-.31,-.129,tooth.g+.18*tooth.r-.28*grain);
   c=mix(c,c*vec3(.474,.704,.793)+vec3(.023,.011,.0),.81*metal*worn);
   c+=metal*vec3(.119,.086,.051)*smoothstep(.17,.37,tooth.r*.4+tooth.g+.16*grain);
   c+=metal*vec3(1.,.823,.431)*(.31*pow(max(0.,lustre),13.)+.256*smoothstep(.96,.996,strip)*sun);
   c+=vec3(.121,.509,.586)*(.51*rim+.253*max(0.,N.x-.24)+.169*max(-N.y,0.));
   c+=rim*vec3(.67,.411,.149)*max(0.,-N.x);
   c+=vec3(.017,.264,.26)*exp(-max(0.,h)*1.7)*(.68+.32*cos(p.x*11.+p.y*4.+t*31.));
   if(kind>2.9&&kind<3.1)c=tone*(.72+lit*.58);
   c+=vec3(.236,1.,.863)*exp(front*13.);
   c=mix(c,vec3(.107,.68,.71),.61*(1.-smoothstep(.0,.32,h)));
   gl_FragColor=vec4(c,1.);
  }`});
}
// Behind the procession, the river opens into a moving vault of light.
// The sky is a curved wall. The river surface has a travelling bow wave.
function river(parent,u){
 const mesh=(geo,v,f,order)=>{
  const mat=new T.ShaderMaterial({uniforms:u,vertexShader:v,fragmentShader:f,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
  const o=new T.Mesh(geo,mat);o.renderOrder=order;o.frustumCulled=false;parent.add(o);return o;
 };
 const sky=mesh(new T.PlaneGeometry(20,12,24,2),`
  varying vec2 q;
  void main(){
   q=position.xy;vec3 p=vec3(q.x,q.y+2.5,-4.+.033*q.x*q.x);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,`
  varying vec2 q;uniform float t,wash;uniform sampler2D grainMap;
  void main(){
   float d=length(q*vec2(.162,.183));
   float r=atan(q.x,q.y+.00001);
   float rays=pow(abs(sin(r*23.+t*.64)),19.);
   float l=length(q);
   vec3 paper=texture2D(grainMap,q*.487).rgb-.5;
   float wear=clamp(.721+paper.x*.69+paper.y*.299+paper.z*.317,.082,1.);
   float k=r*12.+t*1.27;
   float petals=abs(l-1.727-.135*abs(cos(k)));
   float ornament=1.-smoothstep(.0,.017,petals);
   float thread=1.-smoothstep(.0,.023,min(abs(l-1.648),abs(l-1.971)));
   float inlay=1.-smoothstep(.0,.081,abs(l-1.807)+.131*abs(sin(k)));
   float lattice=.58*ornament+.39*thread+.45*inlay;
   float cloud=.5+.5*sin(q.y*4.+sin(q.x*1.41+t*6.)+.61*sin(q.y*9.+q.x*3.1+t*10.));
   vec3 c=mix(vec3(.015,.074,.127),vec3(.043,.203,.239),.156+.844*exp(-abs(q.y+1.93)*1.1));
   c+=vec3(.567,.262,.064)*max(.0,1.-d)*(.239+.31*rays+.08*cloud);
   c+=vec3(.787,.458,.113)*wear*lattice*smoothstep(.291,.455,t);
   c*=1.+.293*paper.x+.29*paper.y+.17*paper.z;
   c+=vec3(.138,.478,.4)*exp(-abs(q.y+2.31)*1.68)*cloud*.57;
   gl_FragColor=vec4(c,wash*(1.-smoothstep(.52,1.08,d))*.985);
  }`,6);
 const surface=mesh(new T.PlaneGeometry(16,12,89,51),`
  uniform float t;varying vec3 q;
  void main(){
   vec2 v=position.xy;
   float wake=abs(v.y)-.536+.22*v.x;
   float h=.018*sin(v.y*14.+32.*t+sin(7.*v.x+44.*t))+.024*cos(v.x*6.-t*52.);
   h+=.17*exp(-wake*wake*9.)*(1.-smoothstep(.9,2.7,v.x));
   q=vec3(v.x,h,v.y);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
  }`,`
  varying vec3 q; uniform float t,wash;
  void main(){
   vec2 d=q.xz;float rip=sin(28.*d.y+sin(7.*d.x+t*41.)*1.44+46.*t)+cos(d.x*14.+d.y*41.+t*20.);
   float k=.5+.5*sin(d.x*11.+t*23.+rip);
   float shore=abs(d.y)-.536+.22*d.x;
   float crest=exp(-abs(shore)*4.)*smoothstep(.75,1.92,rip);
   float path=exp(-abs(d.x+.1+rip*.544)*1.3);
   vec3 c=vec3(.012,.139,.191)+vec3(.034,.32,.298)*(.18+.21*rip+q.y*2.);
   c+=vec3(.186,.83,.816)*(crest+.24*smoothstep(1.42,1.95,rip)+q.y*.77);
   c+=vec3(.99,.48,.12)*path*(.06+.7*smoothstep(.664,.986,k));
   float edge=1.-smoothstep(2.07,5.44,length(d*vec2(.87,1.16)));
   gl_FragColor=vec4(c,.964*edge*wash);
  }`,7);
 return {sky,surface};
}
function procession(art,root){
 const u={grainMap:art.u.grain||U(null),anchor:U(new T.Vector3()),level:U(0),edge:U(0),t:U(0),lit:U(0),wash:U(0)};
 const spirit=group(root),boat=vessel(spirit,bronze(u)),water=river(spirit,u);
 const ink=strokes({...art,hidden:root}),{ray,quad,ring,flash,glow}=ink;
 function scatter(p,t,r,n,c,k=1){
  if(t<=0||t>=1||!k)return;
  for(let i=0;i<n;i++){
   const [a,b,h,s,j]=dust[i],dt=clamp((t-.155*b)*(1+.58*s)),f=1-smooth(.39,.944,dt);
   if(dt<=0||f<=0)continue;
   const node=v=>arc(p,a*TAU,r*(.07+v*(.249+h)),r*(v*(1.591+j*2.445)-3.64*v*v));
   const q=node(dt);
   ray(q,node(max(0,dt-.046)),r*(.009+.016*j),i%4?c:cream,f*k,.08,.096);
   if(i%7===0)glow(q,.051,.056,c,.869*k*f);
  }
 }
 function call(a,t){
  if(t<.054||t>.395)return;
  // The bearer may have been re-equipped between two calls.
  const oar=art.actors?.getObjectByName('Tovin’s oar');
  const end=oar?at(oar,0,-.394,0):shift(a,.216,.03,.146);
  const feet=[end[0],a[1]+.037,end[2]];
  const wind=gate(t,.054,.121,.155,.244),hit=gate(t,.146,.164,.174,.259);
  flash(end,.199+.127*hit,amber,wind,.5+t*9);
  if(oar){
   const crest=at(oar,0,.481,.062);
   flash(crest,.167,straw,.933*wind,t*8);
   ray(end,crest,.017,amber,.67*wind,.4);
  }
  ring(feet,.168+.121*wind,.009,straw,.84*wind);
  for(let i=0;i<4;i++){
   const v=age(t,.152+i*.013,.331+i*.015),a=sin(PI*v);
   if(a<.003)continue;
   ring(feet,.085+v*(1.46+i*.34),.018*a,i%2?sea:amber,.79*a);
   ring(feet,.141+v*(1.46+i*.34),.004,cream,.631*a);
  }
  scatter(feet,age(t,.154,.314),.681,43,amber);
  if(hit>0)illuminate(feet,straw,hit,.236);
 }
 function illuminate(p,c,k,shock){
  art.u.spell.value.set(...p);art.u.energy.value.set(...mul(c,k));
  art.u.hit.value=max(art.u.hit.value,shock*k);
 }
 function crossing(t,k){
  const {ship,head,lanterns,oar,blessing,halo}=boat;
  const blade=at(oar,0,-2.253,.119),impact=[blade[0],u.level.value+.046,blade[2]];
  // The last lines of the wake still trail from the oar as it vanishes.
  if(k<.001)return impact;
  const awaken=smooth(.364,.458,t);
  const gaze=gate(t,.372,.444,.553,.634);
  // Pricks of fire, one at a time, along the curved row of oil lamps.
  lanterns.forEach((lamp,i)=>{
   const a=gate(t,.273+.026*i,.321+.026*i,.63,.717),strike=gate(t,.27+.026*i,.318+.026*i,.327+.026*i,.361+.026*i);
   if(a<=.001)return;
   const p=at(lamp,0,.009,.093);
   glow(p,.28,.33,amber,.526*a*k);
   flash(p,.09+strike*.142,straw,a*k,.119+t+i*.3);
  });

  for(const s of [-1,1]){
   const p=at(head,s*.131,.037,.339);
   glow(p,.141,.064,amber,.534*gaze*k);
   ray(p,at(head,s*.16,-.042,.336),.01,straw,.847*gaze*k,0,.07);
  }
  const bless=at(blessing,0,.021,.127);
  flash(bless,.198,straw,.866*awaken*k,t*5);
  for(let j=0;j<21;j++){
   const a=(j-10)*.181,range=1.77+.283*sin(j*9+.5)+.163*sin(63*t+j);
   const p=r=>at(halo,r*sin(a),r*cos(a),-.063);
   ray(p(1.09),p(range),.031,j%2?amber:straw,.731*awaken*k,.002,.023);
  }
  // Fragmented leaves of gold rising against gravity, chased by spray.
  for(let j=0;j<104;j++){
   const [a,b,h,s,i]=dust[j],v=(s+1.547*t)%1;
   const f=sin(PI*v)*k;
   const x=(a-.5)*6.92-.56*v,y=(1.61+2.96*h)*v,z=(i-.5)*2.12;
   const p=at(ship,x,y,z),d=.012+.028*b;
   ray(p,shift(p,.021*cos(43*t+i*61),d),d*.341,j%4?straw:ice,.684*f);
   if(j%8===0)glow(p,.104,.104,amber,.304*f);
  }
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const offset=.107*i;
   const crest=f=>{
    const v=f*6.4;
    return at(ship,2.38-v,.152+(.071+.023*i)*sin(v*3.1-49*t+.74*i)+.144*offset,
      s*(.164+(.135+offset*.371)*v+.217*sin(f*PI)+.083*sin(v*1.94-t*39)));
   };
   let prior=crest(0);
   for(let j=1;j<=31;j++){
    const f=j/31,p=crest(f),pulse=sin(PI*f);
    ray(prior,p,.011+.024*pulse,i===2?straw:i%2?ice:sea,pulse*k*(.26+.41*cos(f*21-t*49)**2));
    prior=p;
   }
  }
  const splash=gate(t,.559,.585,.594,.711);
  flash(impact,.478,ice,splash*k,.616);
  scatter(impact,age(t,.571,.76),1.221,67,sea,k);
  if(splash>.001){
   ring(impact,.094+1.419*age(t,.566,.714),.025,ice,.873*splash);
   illuminate(impact,sea,splash*.632,.31);
  }
  return impact;
 }
 function current(p,q,t){
  if(t<.574||t>.84)return;
  const progress=age(t,.574,.744);
  for(let j=0;j<9;j++){
   const off=.005*j,v=age(t,.57+off,.714+off),k=gate(t,.571+off,.62+off,.711+off,.784+off);
   if(k<.005)continue;
   const path=v=>{
    const a=lerp(p,q,v),f=sin(PI*v),angle=TAU*(j/9+.671*v);
    return shift(a,.527*cos(angle)*f,.859*f+.346*sin(angle)*f+v*.179,.512*sin(angle)*f);
   };
   let prev=path(v);
   flash(prev,.092,ice,k*.764,10*t+j*.3);
   for(let i=1;i<=18;i++){
    const h=max(0,v-i*.02),a=path(h),power=1-i/18;
    ray(prev,a,.032*(power+.17),j%3===0?amber:sea,.68*power*k,.29,.73);
    ray(prev,a,.007,cream,.809*power*k);
    prev=a;
   }
  }
  glow(lerp(p,q,progress),.344,.171,ice,.38*sin(PI*progress));
 }
 function ward(mara,t,view){
  if(t<.678||t>.999)return;
  const p=shift(mara,0,.033),arrive=gate(t,.688,.74,.764,.87);
  const high=gate(t,.706,.764,.878,.987),raise=smooth(.704,.821,t);
  const touch=gate(t,.771,.814,.838,.913),peak=shift(p,0,1.897);
  const rim=.62+.362*smooth(.691,.741,t)-.087*smooth(.835,.947,t);
  scatter(p,age(t,.689,.827),.979,68,sea);
  ring(p,rim,.021,sea,high);ring(p,.762*rim,.009,straw,.91*high);
  ring(p,rim+.36*arrive,.014,ice,arrive);
  // The ribs meet at the lantern. A row of paired lancets grows from
  // the sill and a second one points down from the crown. Let the gold
  // thin around the face as the camera travels through the last arc.
  const {right,up}=axes(view.yaw,view.pitch),face=shift(mara,0,1.252);
  const clear=q=>{
   const d=sub(q,face),x=dot(d,right),y=dot(d,up);
   return .105+.895*smooth(.157,.382,Math.hypot(x,1.05*y));
  };
  const angle0=1.57*raise,step=TAU/12;
  for(let j=0;j<12;j++){
   const angle=j*step+angle0;
   const cell=(x,u)=>arc(p,angle+step*x+.287*u,rim*cos(PI*u*.5),1.899*sin(PI*u*.5));
   const bottom=cell(0,0);
   flash(bottom,.127,straw,high*.879,.043+t*7);
   let prev=bottom;
   for(let i=1;i<=21;i++){
    const h=raise*i/21,next=cell(0,h),h0=raise*(i-1)/21;
    const flap=cell(1,h),prior=cell(1,h0);
    const crest=1-smooth(.019,.203,raise-h),v=high*clear(next);
    quad(prev,next,flap,prior,sea,(.031+.083*crest)*v);
    ray(prev,next,.008+.005*crest,j%2?ice:straw,.644*v);
    ray(prev,next,.034,sea,.079*v);
    prev=next;
   }
   for(const side of [-1,1]){
    for(const [h,depth,tint] of [[.038,.293,straw],[.827,-.239,sea]]){
     const point=v=>cell(.5+side*.5*cos(PI*v*.5),h+depth*(.72*v+.28*v*v));
     let a=point(0);
     for(let i=1;i<=8;i++){
      const v=i/8,b=point(v),k=high*smooth(-.04,.037,raise-h-depth*v)*clear(b);
      if(k>.001)ray(a,b,.006,tint,.694*k);
      a=b;
     }
    }
    const a=cell(.5,.039),b=cell(.5+side*.156,.124),c=cell(.5,.231);
    const k=high*smooth(.104,.273,raise);
    if(k>0){
     ray(a,b,.006,sea,.689*k);ray(b,c,.006,straw,.801*k);
     quad(a,b,c,cell(.5,.124),sea,.132*k);
    }
   }
   if(raise<1)flash(prev,.092,ice,.644*high*clear(prev),t*7);
   flash(cell(.5,.331),.062,straw,.91*high*smooth(.29,.374,raise),.344);
  }
  ring(p,rim-.016,.008,amber,.93*high);
  ring(peak,.094+.24*raise,.014,amber,.98*high*raise);
  flash(peak,.36,straw,.941*touch,.123+2*t);
  scatter(peak,age(t,.797,.977),.693,45,amber);
  if(arrive+touch>0)illuminate(lerp(p,peak,raise),arrive>touch?sea:straw,.62*arrive+.382*touch,.102);
 }
 function update(t,poses,view,cinematic){
  const {ship,guard,mara,yaw,floor}=passage(poses,t);
  ink.setup(view);
  const k=gate(t,.198,.294,.609,.733);
  const wash=gate(t,.19,.298,.61,.743),raise=smooth(.197,.361,t),sink=smooth(.611,.74,t);
  // Orthographic projection keeps a spectral figure at the same apparent
  // position when it passes through a screen-space occluder. Move the
  // crossing along the eye ray only for the full-screen interlude.
  const bias=cinematic?mul(axes(view.yaw,view.pitch).toward,7.63*gate(t,.197,.306,.598,.723)):zero;
  const place=add(ship,bias);
  spirit.position.set(...place);spirit.rotation.y=yaw;
  spirit.visible=k>.0001;
  water.sky.visible=cinematic;
  water.sky.rotation.y=view.yaw-yaw;
  water.sky.position.set(0,.176-4*Math.tan(view.pitch),-.209);
  water.surface.position.y=.09;
  u.wash.value=wash*(cinematic?1:.73);u.level.value=floor+bias[1];
  u.t.value=t;u.lit.value=smooth(.32,.44,t);u.anchor.value.copy(spirit.position);
  u.edge.value=mix(-.127,5.25,raise*(1-sink));
  boat.pose(t);
  // Tovin parts the water. His ancestor holds the blade clear of his
  // face before driving the same shaft towards the near gunwale.
  boat.oar.parent.rotation.z-=.389*gate(t,.188,.289,.491,.579);
  call(guard,t);
  const impact=crossing(t,k);
  current(impact,shift(mara,0,.023),t);
  ward(mara,t,view);
  ink.flush();
 }
 return update;
}
export function makeOath(art){
 const root=group(art.hidden);root.visible=false;root.name='The Ferryman’s Oath';
 let perform;
 function camera(s,e,t,ratio,poses,wide){
  if(!active(e)||!poses?.guard||!poses.mara)return wide;
  const shot=storyboard(t,poses,ratio,wide);
  // The lens may copy a shot to add depth of field before we draw it.
  return shot===wide?wide:{...shot,procession:'oath'};
 }
 function update(s,e,t,time,reduce,poses,view){
  root.visible=!!(active(e)&&!reduce&&poses?.guard&&poses.mara&&t>0&&t<1);
  if(root.visible){
   perform??=procession(art,root);
   perform(t,poses,view,view.procession==='oath');
  }
 }
 return {camera,update};
}
