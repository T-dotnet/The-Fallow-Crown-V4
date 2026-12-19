import * as T from './vendor/three.module.min.js';
import {PI,TAU,sin,cos,clamp,smooth,add,sub,mul,lerp,shift,arc,unit,cross,rng} from './forge.mjs';
import {axes,place,tide} from './director.mjs';
import {field} from './board.mjs';
import {ember,steam,frostBloom} from './cinders.mjs';
import {sky} from './weather.mjs';
import {spellLight,radiance} from './spell-light.mjs';
import {tincture,illuminations} from './job-light.mjs';

const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const fract=x=>x-Math.floor(x);
const white=[1,.98,.89],straw=[1,.71,.18],cold=[.21,.55,1],warm=[1,.22,.038],sea=[.31,.91,1],holy=[.52,1,.62];
const spellTint={lightning:cold,ember:warm,frost:sea,beacon:straw,lantern:straw,rally:holy,sunburst:[1,.57,.07],tempest:[.61,.46,1],sanctuary:[.73,1,.69]};
const {min,max,sqrt}=Math;
const well=field.find(tile=>tile.kind==='+');
const flooded=field.filter(tile=>tile.kind==='~'||tile.kind==='=');
const r=rng(3653);
const coin=Array.from({length:350},()=>[r(),r(),r(),r(),r()]);
const target=(s,id)=>{const a=place(s,id);a[1]=max(a[1],tide(s))+.063;return a};

// One additive pass for all brush strokes, cathedral rays, embers and rain.
// World-space strips do not change shape when the camera orbits the scene.
export function strokes(art,pigment=false){
 const stride=9,raw=new Float32Array(stride*(pigment?6144:32640));
 const geometry=new T.BufferGeometry(),stream=new T.InterleavedBuffer(raw,stride).setUsage(T.DynamicDrawUsage);
 for(const [key,n,off] of [['position',3,0],['tone',4,3],['uv',2,7]])geometry.setAttribute(key,new T.InterleavedBufferAttribute(stream,n,off));
 const material=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
  blending:pigment?T.NormalBlending:T.AdditiveBlending,
  vertexShader:`
  varying vec2 f;varying vec4 c;attribute vec4 tone;
  void main(){c=tone;f=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
  varying vec2 f; varying vec4 c;
  ${pigment?'':radiance}
  void main(){
   ${pigment?'float d=max(0.,1.-dot(f,f));gl_FragColor=vec4(c.rgb,c.a*d*d);':'gl_FragColor=radiance(c,f);'}
  }`});
 const mesh=new T.Mesh(geometry,material);
 mesh.frustumCulled=false;mesh.renderOrder=pigment?12:14;art.hidden.add(mesh);
 let i=0,X,Y,Z;
 function v(p,c,opacity,u=0,y=0){
  raw[i++]=p[0];raw[i++]=p[1];raw[i++]=p[2];raw[i++]=c[0];raw[i++]=c[1];raw[i++]=c[2];raw[i++]=opacity;raw[i++]=u;raw[i++]=y;
 }
 function quad(a,b,c,d,col,low,high=low,soft=false){
  if(soft){
   v(a,col,low,-1,-1);v(b,col,low,1,-1);v(c,col,high,1,1);
   v(a,col,low,-1,-1);v(c,col,high,1,1);v(d,col,high,-1,1);
  }else{
   v(a,col,low);v(b,col,low);v(c,col,high);v(a,col,low);v(c,col,high);v(d,col,high);
  }
 }
 function glow(p,w,h,c,op){
  if(op<=.001||w<.001)return;
  const x=mul(X,w),y=mul(Y,h);
  quad(sub(sub(p,x),y),sub(add(p,x),y),add(add(p,x),y),add(sub(p,x),y),c,op,op,true);
 }
 function ray(a,b,w,c,op,k=1,fade=1){
  const axis=unit(cross(sub(b,a),Z)),x=mul(axis,w),y=mul(x,k);
  quad(sub(a,x),add(a,x),add(b,y),sub(b,y),c,op,op*fade);
 }
 function flash(p,h,c,a,twist=0){
  glow(p,h*1.76,h*1.76,c,a*.41);
  glow(p,h*.38,h*.38,white,a);
  for(let k=0;k<8;k++){
   const j=twist+k*PI/4,bright=k%2===0;
   const dest=add(p,mul(add(mul(X,cos(j)),mul(Y,sin(j))),h*(bright?1.27:.59)));
   ray(p,dest,h*(bright?.061:.027),bright?white:c,a,0,.03);
  }
 }
 function ring(p,rad,w,c,op,a=0,len=TAU,facing=false){
  if(rad<.01||op<.01)return;
  let pieces=Math.max(2,Math.ceil(len*8.6));
  const polar=(t,r)=>facing?add(p,add(mul(X,r*cos(t)),mul(Y,r*sin(t)))):arc(p,t,r);
  for(let k=0;k<pieces;k++){
   const u=a+len*k/pieces,b=a+len*(k+1)/pieces;
   quad(polar(u,rad-w),polar(u,rad+w),polar(b,rad+w),polar(b,rad-w),c,op);
  }
 }
 function bolt(start,end,w,c,a,seed,branches=true){
  const random=rng(seed|0),d=Math.hypot(...sub(start,end)),n=min(20,Math.ceil(d*5)+3);
  let p=start;
  for(let k=1;k<=n;k++){
   const f=k/n,s=sin(f*PI)*min(.195,d*.11);
   const v=shift(lerp(start,end,f),random(-s,s),random(-s,s)*.6,random(-s,s));
   const width=w*(1-.37*f)*random(.63,1.56);
   ray(p,v,width*3.1,c,a*.25);ray(p,v,width,c,a*.97);ray(p,v,width*.46,white,a);
   if(branches&&k%4===2&&k<n-2){
    const q=shift(v,random(-.43,.43),-.33,random(-.63,.66));
    bolt(v,q,width*.34,c,a*.74,seed+k,false);
   }
   p=v;
  }
 }
 function setup(camera){
  i=0;const {right,up,toward}=axes(camera.yaw,camera.pitch);X=right;Y=up;Z=toward;
 }
 function flush(){
  const n=Math.min(i,raw.length);
  mesh.visible=n>0;
  geometry.setDrawRange(0,n/stride);
  if(!n)return;
  stream.clearUpdateRanges();stream.addUpdateRange(0,n);stream.needsUpdate=true;
 }
 return {glow,flash,ray,quad,ring,bolt,setup,flush};
}

export function miracles(art,units,giant=null,island=null){
 const aimAt=(s,id,e)=>{
  const seat=giant&&s.foes.find(v=>v.at===id&&e.hits.includes(v.id));
  return seat?giant.anchor(seat.id):target(s,id);
 };
 const paint=strokes(art,true),ink=strokes(art),{glow,flash,ray,quad,ring,bolt}=ink;
 const {u}=art;
 function sigil(p,r,c,t,n,op,vertical=false){
  if(op<.005)return;
  ring(p,r,.01,c,op,t,TAU,vertical);ring(p,.825*r,.005,white,.76*op,0,TAU,vertical);
  ring(p,.677*r,.008,c,.61*op,t,TAU*.69,vertical);
  if(vertical)return;
  for(let j=0;j<n;j++){
   const a=t+j*TAU/n,b=arc(p,a,r);
   const angle=1.97/n;
   const outer=arc(p,a,r*(j%2?1.1:1.26));
   quad(outer,arc(p,a-angle,r),arc(p,a,.79*r),arc(p,a+angle,r),j%2?c:white,op*.86);
   ray(arc(p,a+angle*1.26,.932*r),arc(p,a+angle*1.45,.852*r),.006,c,op);
   if(!(j%4))glow(b,.107,.099,c,.86*op);
  }
 }
 function scatter(p,age,c,amplitude=1,n=42,ice=false){
  if(age<0||age>=1)return;
  for(let i=0;i<n;i++){
   const [u,v,w,r,k]=coin[i],a=u*TAU,t=clamp(age*(1+v*.78));
   const h=amplitude*(.29+1.6*w),length=(.26+v*1.34)*amplitude;
   const pos=s=>arc(p,a,length*s,h*3.12*s-(.78+h*2.35)*s*s);
   const x=pos(t),alpha=1-smooth(.36,1,t);
   if(!alpha)continue;
   ray(x,pos(max(0,t-(ice?.1:.042))),(.003+.013*r)*(ice?2.16:1),i%4?c:white,alpha,0);
   if(k>.26)glow(x,.025+.018*v,.045,c,alpha);
  }
 }
 function aura(p,c,t,op,r=1){
  if(op<.01)return;
  sigil(p,r*.698,c,t*.87,16,.91*op);
  for(let i=0;i<20;i++){
   const [a,b,d,f]=coin[i],v=fract(a+.6*t),q=TAU*b+t*.91;
   const k=sin(v*PI),h=(.8+1.15*d)*v;
   const x=arc(p,q,(.42+.12*d)*r,h),y=arc(p,q+.14,(.42+.14*d)*r,h+.224*f);
   ray(x,y,.007+.01*f,c,op*k,0,.05);
   if(i%3===0)glow(x,.094,.11,c,k*op*.55);
  }
 }
 function beacon(s,time){
  const p=[5.49,1.27,2],win=s.result==='win',h=(win?1.68:1);
  const a=.31+.05*sin(time*4);
  glow(p,.91*h,.8*h,[1,.32,.035],a);
  glow(p,.49,.5,[1,.66,.15],.58);
  for(let i=0;i<31;i++){
   const [d,b,c,r]=coin[i],t=fract(d+time*(.34+c*.83)),v=sin(t*PI);
   const origin=arc(p,b*TAU+t*.59,.1+r*.27,.078);
   const k=shift(origin,.16*t*t+.06*sin(b*13+t*3),t*h*(.51+.7*r));
   ray(k,shift(k,-.04*t,-(.056+c*.069)),.004+r*.015*(i%3?1:2),straw,v,.16,.036);
   if(i%4===0)glow(k,.047,.07,warm,v*.47);
  }
  if(win){ray(p,shift(p,0,7),.22,straw,.69,.08,0);sigil([5.49,.97,2],1.13,straw,time,16,.74)}
 }
 function shrine(s,time,poses,ward){
  if(!s.boss&&!s.road&&island?.decor?.visible!==false)beacon(s,time);
  if(well&&!s.rune&&!island?.cutTiles?.has(well.id)){
   const f=target(s,well.id);
   sigil(f,.314,sea,time*.52,8,.7);
   glow(shift(f,0,.083),.49,.29,sea,.19+.072*cos(time*3.1));
  }
  if(units.mara.root.visible===false)return;
  if(s.light){
   const top=shift(poses.mara.pos,.17,1.28,.074);
   flash(top,.135,straw,.83,.3*time);ring(top,.126,.007,straw,.82,0,TAU,true);
  }
  if(s.ward&&ward)aura(poses.mara.pos,holy,time,.57,.78);
 }
 // Lamp smoke, ice crystals, drifting chaff and wind-swept blossom share
 // the existing additive batch. Hidden landmarks take their light with them.
 function lamps(time,reduce){
  for(const light of island.glints){
   const {mesh,p,size,colour,fire}=light;
   if(mesh&&!mesh.visible||mesh?.parent?.visible===false)continue;
   const hue=colour||(fire?[1,.317,.057]:[1,.569,.183]);
   const phase=2*p[0]-p[2],pulse=.47+.073*sin(time*5.49+phase);
   glow(p,size,size*1.12,hue,pulse);
   glow(p,size*.397,size*.625,hue,pulse+.217);
   if(!fire||reduce)continue;
   for(let j=0;j<13;j++){
    const [a,b,c,d]=coin[j],rise=fract(time*(.54+a*.43)+b+phase);
    const q=arc(p,c*TAU+rise,.216*size,rise*1.424*size);
    q[0]+=rise*rise*.412*size;
    ray(q,shift(q,.022,.107*d),.008*size,straw,.86*sin(PI*rise),.19);
    glow(q,.023*size,.039*size,hue,.63*sin(PI*rise));
   }
  }
 }
 function drift(s,time,storm){
  const id=s.road,blossom=id==='honey',leaves=id==='orchard'||id==='letter';
  const chaff=s.thresher||id==='furrow'||id==='mill';
  const crystal=!leaves&&!chaff&&!blossom;
  const gust=id==='weir'?1.7:crystal?.98:1.26;
  const count=chaff?99:crystal?177:86;
  for(let i=0;i<count;i++){
   const [a,b,c,d,e]=coin[i],k=fract(time*(.048+e*.058)*gust+a);
   const lift=sin(PI*k),flutter=sin(time*1.267+19*c),twirl=sin(time*.879+17*d+2.6*k);
   const p=[-10.83+b*18.34+gust*(.319*flutter+k*2.67),.076+5.88*(1-k)+.211*twirl,
    -7.791+c*15.51+.316*twirl];
   const w=(.013+.029*d)*(crystal?.829:1);
   const hue=chaff?i%5||!s.thresher?straw:sea:leaves?i%3?warm:straw:blossom?[1,.638,.557]:[.765,.902,1];
   const alpha=(.51+.44*e)*lift*(1-.41*storm);
   glow(p,w*1.11,w*1.448,hue,alpha);
   if(!crystal)ray(p,shift(p,w*flutter*1.738,w*(chaff?2.151:1.44),w*twirl),.47*w,hue,.61*alpha,.211);
   else if(i%18===1)flash(p,w*.962,hue,.625*alpha,k*1.91);
  }
 }
 function atmosphere(s,time,view,transition){
  // Both maps run the same forecast. During a weather cut the renderer
  // eases the waterline from the outgoing state to the incoming state.
  const storm=transition||sky(s).storm?clamp(u.tide.value):0;
  if(storm>.01){
   const span=clamp(view.span*1.05,3,21);
   const wide=smooth(4,17,span);
   for(let i=0;i<218+126*wide;i++){
    const [a,b,c,d,r]=coin[i],t=fract(d+time*(1.07+.33*c));
    const top=shift(view.look,(a-.5)*span-t*.74,4.2-t*8,(b-.5)*span+.14*t);
    if(top[1]<u.sea.value)continue;
    // Keep fine strokes just below a pixel on the smallest wide screens.
    const length=.142+.126*r+wide*(.13+.137*r);
    ray(top,shift(top,-.156*length,-length,.039*length),.0037+c*.004+.0009*span,
     sea,storm*(.21+.19*wide),.26,.084);
   }
   // Flecks of rain strike open water. The rings stay fixed on their
   // tiles as the camera moves, and stop wherever a spell has frozen it.
   for(const [i,tile] of flooded.entries()){
    if(s.ice[tile.id]||tile.y>u.sea.value)continue;
    const [a,b,c,d]=coin[(i+265)%coin.length],life=fract(a+time*(1.1+d*.92));
    const pos=[tile.x+.55*(b-.5),u.sea.value+.014,tile.z+.55*(c-.5)];
    const k=storm*(1-life)**2;
    if(k<.03)continue;
    ring(pos,.021+.234*sqrt(life),.009,sea,.55*k,TAU*d,4.9);
    if(life<.21)glow(shift(pos,0,.045*sin(PI*life/.21)),.033,.079,white,.7*k);
   }
  }
  if(island?.glints||s.thresher){drift(s,time,storm);return}
  if(s.boss)return;
  if(s.road==='archive'||s.road==='kiln'||s.road==='ford'){
   const winter=s.road==='archive',autumn=s.road==='ford';
   for(let i=0;i<(winter?144:82);i++){
    const [a,b,c,d,r]=coin[i],k=fract(time*(.06+r*.094)+a);
    const alpha=sin(PI*k);
    const flutter=sin(time*1.12+b*16);
    const p=[-6.4+12*b+flutter*.34+k*1.21,.12+(winter||autumn?1-k:k)*4.84,-4.32+c*8.46+.33*sin(time*.78+d*TAU)];
    const w=.009+.018*d;
    const hue=winter?[.67,.976,1]:autumn?(i%2?straw:warm):[1,.293,.051];
    glow(p,w*1.26,w*1.48,hue,alpha*(winter?.77:.893));
    if(!winter)ray(p,shift(p,w*flutter*1.86,(autumn?1:-1)*.067),w*.66,hue,.69*alpha,.41);
   }
   return;
  }
  for(let i=0;i<62;i++){
   const [a,b,c,d,r]=coin[i],k=fract(time*(.021+r*.18)+a),alpha=Math.min(1,sin(k*PI)*2);
   const pos=[-6.3+12*b+1.83*k,.11+k*4,-3.56+c*7.66+.421*sin(time*.78+d*TAU)];
   const w=.007+.017*d;
   glow(pos,w,w*1.71,i%2?straw:sea,.68*alpha);
  }
 }
 // A travelling thread of light connects Ana's lantern to the patient.
 // The end of the thread follows the patient even on different elevations.
 function mend(top,patient,t){
  const light=pulse(t,.209,.289,.453,.628);
  if(light<.001)return;
  const fly=smooth(.214,.461,t);
  const knot=(f,i)=>{
   const lift=sin(PI*f),theta=f*9+i*PI;
   return shift(lerp(top,patient,f),lift*.069*cos(theta),lift*(.43+.086*sin(theta)),lift*.081*sin(theta));
  };
  for(let i=0;i<2;i++){
   let prev=knot(fly,i);
   for(let j=1;j<=16;j++){
    const u=j/16,q=knot(clamp(fly-u*.67),i);
    ray(prev,q,.017*(1-u),i?holy:straw,light*(1-u),.95);
    prev=q;
   }
  }
  flash(knot(fly,0),.148,holy,light,.12);
 }
 // Supplies are quick actions. A rotating ring of crystals identifies salt,
 // curling leaves show the balm, and red drops rise from a restoring tonic.
 function renew(e,base,t){
  const salt=e.item==='salt',balm=e.item==='balm',tonic=e.item==='tonic';
  const tint=salt?sea:tonic?[1,.31,.16]:holy;
  const fade=pulse(t,.015,.263,.479,.98),rise=smooth(.02,.93,t);
  if(fade<.001)return;
  const center=shift(base,0,.29+.93*rise);
  spellLight(u,center,tint,.54*fade);
  ring(shift(base,0,.031),.26+.4*rise,.012,tint,.93*fade);
  for(let i=0;i<(salt?8:12);i++){
   const [r,a,b]=coin[i],q=i*TAU/(salt?8:12)+3.07*rise;
   const p=arc(center,q,.29+r*.17,.26*a-.15);
   const h=salt?.081:.046+.043*b;
   const tip=shift(p,0,h),tail=shift(p,0,-h);
   const edge=mul([cos(q),0,-sin(q)],h*(salt?.5:.31));
   if(balm){tip[0]+=h*.72;tail[0]-=h*.72}
   quad(tip,add(p,edge),tail,sub(p,edge),i%3?tint:straw,fade*.9);
   glow(p,.052,.09,tint,.64*fade);
   if(salt&&i%2===0)flash(tip,.073,white,fade,t);
  }
  flash(shift(base,0,1.51),.204,tint,pulse(t,.36,.51,.56,.817));
 }
 return (s,e,t,time,reduce,poses,view)=>{
  ink.setup(view);paint.setup(view);
  const k=e?.kind,oath=k==='sanctuary'&&e.actor==='guard';
  shrine(s,reduce?0:time,poses,!oath||reduce||t>=.974);
  if(island?.glints)lamps(reduce?2.16:time,reduce);
  if(!reduce)atmosphere(s,time,view,k==='weather');
  if(!e||reduce||oath||!spellTint[k]){
   if(k==='weather'&&e.weather==='Storm'&&!reduce)u.hit.value=.53*pulse(t,.26,.33,.37,.59);
   if(k==='renew'&&!reduce)renew(e,poses[e.actor].pos,t);
   paint.flush();ink.flush();return;
  }
  const c=tincture[e.rite]||spellTint[k],here=poses[e.actor].pos,weapon=units[e.actor].sword;
  const top=weapon.localToWorld(new T.Vector3(0,weapon.userData.tipY??.841,0)).toArray();
  const b=k==='beacon'&&!s.road?[5.49,1.244,2]:aimAt(s,e.to,e),seed=Math.floor(t*40)+6702;
  const wind=pulse(t,.031,.238,.348,.474),fly=smooth(.269,.46,t);
  const flashTime=k==='lightning'&&!e.rite||k==='tempest';
  const power=pulse(t,.346,.456,.521,.957);
  const flare=pulse(t,.412,.455,.484,.644);
  const impact=e.rite&&k==='lightning'?shift(b,0,.39):b;
  const launch=shift(lerp(top,impact,fly),0,(k==='ember'?.829:.531)*sin(fly*PI));
  const support=['rally','sanctuary','lantern','beacon'].includes(k);
  // Keep the contact continuous as the orb rises into the blast.
  const pool=lerp(launch,shift(b,0,support?.86:.57),smooth(.447,.547,t));
  spellLight(u,pool,c,.55*wind+.86*power+.75*flare);
  u.hit.value=flare*(flashTime?.8:.32);
  aura(shift(here,0,.036),c,time*1.5,wind,.92);
  if(e.rite)illuminations(ink,e,t,top,b,here,launch,impact,fly);
  if(k!=='ember'){
   flash(top,.22*wind,c,wind,t*PI);
   glow(top,.44,.49,c,.35*wind);
  }
  const quench=(k==='ember'||k==='frost')&&!!e.frame?.steam?.[e.to];
  if(k==='ember'){
   const spread=e.tiles.filter(id=>id!==e.to&&(e.rite==='pyre'?e.damage.some(d=>d.at===id):e.frame?.fire?.[id])).map(id=>aimAt(s,id,e));
   ember(paint,ink,view,top,b,spread,t,quench);
  }
  if(quench&&t>=.45){
   steam(paint,ink,b,t);
   spellLight(u,pool,sea,.38*power);
  }
  paint.flush();
  if(k==='ember'||(quench&&t>=.45)){ink.flush();return}
  if(support){
   if(e.actor==='healer')mend(top,shift(poses[e.healedId]?.pos??b,0,.89),t);
   aura(b,c,time*1.4,power,1+.32*fly);
   const beacon=k==='beacon',height=beacon?6:2.08;
   const peak=shift(b,0,1.22*fly);
   sigil(peak,.469,c,t*.63,16,power,true);
   flash(peak,.54,c,power,.054);
   const wide=k==='sanctuary'?.84:.512;
   for(let i=0;i<17;i++){
    const [d,v,q]=coin[i];
    const p=arc(b,t*.86+v*TAU,d*wide);
    ray(p,shift(p,0,height*(.64+.47*q)*fly),.014+.042*v,c,.43*power,.38,0);
   }
   scatter(shift(b,0,.38),2*(t-.416),c,.87,39);
  }else{
   if(t>.256&&t<.494){
    const strength=pulse(t,.256,.32,.458,.494);
    flash(launch,.17,c,strength,t*10);
    glow(launch,.306,.32,c,.93*strength);
    if(k!=='lightning')for(let j=0;j<3;j++){
     let prev=launch;
     for(let i=1;i<13;i++){
      const v=i/13,f=clamp(fly-.34*v);
      const q=arc(shift(lerp(top,b,f),0,.531*sin(f*PI)),f*16+j*TAU/3,.062*sin(PI*f));
      ray(prev,q,.029*(1-v),j===1?white:c,(1-v)*strength,.86);
      prev=q;
     }
    }
   }
   const strikes=k==='tempest'?e.tiles.map(id=>aimAt(s,id,e)):[b];
   for(const [j,loc] of strikes.entries()){
    if(flashTime){
     const peak=shift(loc,.51+.42*cos(j+1),5.87,-.47);
     if(t>.384&&t<.685){
      const zap=pulse(t,.384,.434,.501,.685)*(.8+.2*sin(t*211));
      bolt(peak,loc,.039,c,zap,seed+15*j);
      bolt(shift(peak,-1.34,.51,.31),shift(loc,-.087,.16),.011,c,zap*.86,seed+14+j);
      for(let i=0;i<6;i++)bolt(shift(loc,0,1.03),arc(loc,i*TAU/6,.53+power*.36),.009,c,.72*zap,seed+i,false);
     }
     if(t>.28&&t<.467)bolt(top,shift(top,.519,4.74,.043),.025,c,wind,seed+67);
    }
    const p=shift(loc,0,k==='frost'?.087:.49);
    if(k==='sunburst'){
     const n=shift(p,0,.7);
     sigil(n,.61+.24*power,straw,t,16,power,true);
     for(let i=0;i<18;i++)ray(arc(n,i*TAU/18,.78,3.55),arc(loc,i*TAU/18,.51),.038,straw,.04,.57,16*power);
     flash(n,.98,c,flare);
    }
    glow(p,.83,1.22,c,power*.43);
    flash(p,.55+.23*flare,c,flare,.13);
    sigil(loc,.42+.45*fly,c,t*2,16,power*.91);
    if(t>.43){
     const age=(t-.43)/.56;
     if(k==='frost')frostBloom(ink,loc,age);
     ring(loc,.52+1.42*sqrt(age),.022*(1-age),c,.91*(1-age));
     scatter(p,age,c,.98,54,k==='frost');
    }
   }
   if(k!=='tempest')for(const [i,id] of e.tiles.entries()){
    const p=aimAt(s,id,e);
    if(id===e.to)continue;
    const age=clamp((t-.423-i*.011)/.448);
    if(age<=0||age>=1)continue;
    if(k==='frost')frostBloom(ink,p,age);
    if(flashTime){
     bolt(b,p,.027,c,1-age,seed+i*3,false);glow(p,.49,.41,c,1-age);
     flash(shift(p,0,.073),.23,sea,pulse(age,0,.08,.19,.52),i);
    }
    ring(p,.53*sqrt(age),.015,c,1-age);
    scatter(p,age,c,.41,12,k==='frost');
   }
  }
  ink.flush();
 };
}
