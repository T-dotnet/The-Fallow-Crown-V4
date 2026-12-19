import {cell,bells,glassfen} from './edition.mjs';
import {fenRite} from './effects-fen.mjs';
import {TAU,PI,add,sub,mul,cos,sin,arc,clamp,smooth,unit,cross,dot,shift,lerp,up,front,side} from '../shrine/forge.mjs';
import {pearl,foil,gilt,ice,lapis,jade,sea as aqua} from './effects-paint.mjs';
import {pulse,lift,impact,ground,place,shieldDepth} from './effects-motion.mjs';
import {ribbon,sparks,flight,lineOfFire,grain} from './effects-trails.mjs';

function staff(f,e,sela,t,sea){
 const reach=sela?.sword?.userData.tipY??(e.actor==='mara'?.844:.694);
 const gem=place(sela?.sword,[0,reach,0],lift(ground(e.from,sea),1.25));
 const wind=pulse(t,.018,.287,.39,.632);
 const tone=e.kind==='storm'?lapis:ice;
 f.gleam(gem,.248+.055*wind,pearl,wind,.37+t*1.63);
 f.glow(gem,.38,tone,wind*.52);
 if(wind>.05){
  f.medallion(gem,.292+.138*wind,ice,wind*.89,.21+t*2.7,f.x,f.y);
  for(let i=0;i<5;i++){
   const k=i*TAU/5-t*4.45;
   const at=u=>arc(gem,k+u*1.75,.41-.357*u,(u-1)*(.22+.39*grain(i)));
   ribbon(f,at,tone,wind*.66,.011,7);
  }
 }
 return {gem,wind};
}

// A branch is stable within a shot, including while seeking. Its joints carry
// a slow transverse oscillation instead of jumping to random new pixels.
function bolt(f,start,end,t,seed,a,width,segments,branches=0){
 if(a<=.003)return;
 const scale=Math.min(.57,Math.hypot(...sub(start,end))*.113);
 const at=i=>{
  if(i===0)return start;
  if(i===segments)return end;
  const u=i/segments;
  const amp=scale*(.48+.38*sin(PI*u));
  const k=seed+3*i;
  const w=v=>.89*(grain(v)-.5)+.172*sin(31*t+v*1.26);
  return shift(lerp(start,end,u),w(k)*amp,w(k+1)*amp*.53,w(k+2)*amp);
 };
 let p=start;
 for(let i=1;i<=segments;i++){
  const q=at(i);
  const x=width*(.85+.28*grain(seed+i));
  f.line(p,q,x*6.93,lapis,.247*a,.272*a,1);
  f.line(p,q,x*2.96,ice,.577*a,.66*a,.96);
  f.line(p,q,x,pearl,.99*a,.98*a,.6);
  if(branches&&i%4===2&&i<segments-1){
   const q2=shift(q,scale*2.86*(grain(seed+i)-.5),-.7,scale*(grain(i+4)-.5));
   bolt(f,q,q2,t,seed+21*i,a*.91,width*.39,6);
  }
  p=q;
 }
}

// The rules enumerate a connected current. A spanning tree avoids drawing
// double arcs where two fronts meet, and never shortcuts across dry stones.
export function currentEdges(e){
 const seen=new Set(),edges=[];
 for(const id of e.tiles){
  // Glassfen's pools follow the stair graph. A misty ledge may touch a
  // lower square in plan without sharing a conducting surface with it.
  const q=cell(id),next=(glassfen?q.links:q.edges).find(neighbor=>seen.has(neighbor));
  if(next)edges.push([next,id]);
  seen.add(id);
 }
 return edges;
}

export function storm(f,e,sela,t,sea){
 const {gem,wind}=staff(f,e,sela,t,sea);
 const center=lift(ground(e.to,sea),.074);
 const target=lineOfFire(e,e.hits.find(h=>h.at===e.to),sea);
 const rise=pulse(t,.19,.32,.42,.611);
 const flash=pulse(t,.392,.463,.509,.662);
 const branch=pulse(t,.45,.51,.671,.863);
 const release=smooth(.294,.455,t);
 const start=shift(center,-.57,5.25,.25);
 const node=flight(gem,target,release,.6);
 if(rise>0){
  // The travelling charge draws a thread from the real tideglass tip.
  const path=u=>flight(gem,target,u,.6);
  ribbon(f,path,lapis,.94*rise,.052,16,Math.max(0,release-.69),release,pearl);
  f.gleam(node,.31,ice,rise);
  f.ring(center,.37+.12*release,.015,ice,rise*.89,24);
 }
 if(flash>0){
  const boltEnd=lerp(start,center,smooth(.38,.458,t));
  bolt(f,start,boltEnd,t,211,flash,.035,18,1);
  // A fork reaches around the shield rim and rejoins the same impact tile.
  // Leave the central face and the Queen's enamel legible during the strike.
  const branch=shift(target,-.727,.595,.457);
  const split=lerp(start,center,.369);
  const at=smooth(.411,.488,t);
  bolt(f,split,lerp(split,branch,at),t,343,flash*.94,.021,8);
  if(at>.73)bolt(f,branch,lerp(branch,center,smooth(.73,1,at)),t,812,flash*.96,.018,8);
  f.glow(boltEnd,1.12,lapis,flash*.439,.998);
  f.gleam(add(target,mul(f.eye,.212)),.57,pearl,.76*flash,-.29);
  sparks(f,center,t-impact,ice,22,1.18,.327);
 }
 const echo=pulse(t,.39,.49,.59,.924);
 f.medallion(center,.497+.453*smooth(.37,.855,t),ice,echo,-.7*t);
 if(branch>0){
  for(const [i,[a,b]] of currentEdges(e).entries()){
   const p=lift(ground(a,sea),.123),q=lift(ground(b,sea),.128);
   const v=clamp((t-.427-Math.min(i,36)*.00181)*6.13);
   if(v>0)bolt(f,p,lerp(p,q,v),t,73+i*19,branch*.91,.014,5);
   f.glow(q,.336,lapis,branch*.31,.133);
  }
  for(const [i,h] of e.hits.entries()){
   if(h.heal)continue; // Mercy can also restore the caster on this order.
   const mark=lineOfFire(e,h,sea),pad=lift(ground(h.at,sea),.113);
   for(const s of [-1,1]){
    const q=shift(mark,s*.205,0,.137);
    bolt(f,shift(pad,s*.367),q,t,71+i*7+s,branch,.019,7);
   }
   f.ring(pad,.37,.017,ice,.92*branch,18);
  }
 }
 const tone=lerp(lapis,ice,.44+flash*.35);
 f.illuminate(lerp(node,lift(center,.65),smooth(.444,.529,t)),tone,.592*wind+1.714*flash+.67*branch,.361*flash);
}

// Unlike a current through water, Tempest answers each exposed foe
// independently. On a giant the branches end at the animated organs.
export function tempest(f,e,actor,t,sea){
 const {gem,wind}=staff(f,e,actor,t,sea);
 const plume=pulse(t,.18,.336,.425,.57),crack=pulse(t,.366,impact,.526,.721);
 const wave=pulse(t,.45,.557,.61,.959),sky=shift(gem,.236,3.74,-.36);
 const rise=lerp(gem,sky,smooth(.213,.38,t));
 bolt(f,gem,rise,t,52,plume,.022,11,1);
 f.gleam(gem,.44,pearl,plume,t*4);
 const floor=lift(ground(e.from,sea),.091);
 let first;
 f.medallion(floor,.498+.428*wind,ice,wind,.72*t);
 for(const [i,h] of e.hits.entries()){
  if(!h.damage&&!h.sealed&&!h.guarded)continue;
  const mark=lineOfFire(e,h,sea),p=lift(ground(h.at,sea),.08);
  first??=mark;
  const cloud=shift(mark,.473*sin(i*3.41+.5),4.81,.36*cos(i*2.34));
  const end=lerp(cloud,mark,smooth(.37,impact,t));
  bolt(f,cloud,end,t,225+i*19,crack,.034,17,1);
  bolt(f,mark,p,t,719+i*27,wave,.014,7);
  f.glow(end,.81,lapis,.52*crack);
  f.gleam(mark,.523,pearl,crack,.57+i);
  f.ring(p,.159+.55*smooth(.44,.84,t),.017,ice,wave,20);
  sparks(f,p,t-impact,ice,14,1.14,.412);
 }
 // Send the key light along the first bolt when the sky breaks.
 const focus=first?lerp(gem,first,smooth(.338,impact,t)):gem;
 f.illuminate(focus,lerp(lapis,ice,.21+.57*crack),.64*wind+1.38*crack,.227*crack);
}

// A cut crystal with a blue foot, a clear shaft and six uneven faces.
// Cull the far facets before blending to keep the near edges knife sharp.
function shard(f,base,tip,r,a,angle){
 if(a<.03)return;
 const axis=unit(sub(tip,base)),x=unit(cross(axis,side)),y=cross(x,axis);
 const across=t=>add(mul(x,r*cos(t)),mul(y,r*sin(t)));
 const dark=[.026,.156,.41],deep=[.071,.39,.61],blue=[.123,.61,.855],frost=[.61,.91,.93];
 const edge=(t,q,w)=>add(lerp(base,tip,q),mul(across(t),w));
 const shoulder=t=>edge(t,.49+.146*sin(t*2+.39),1);
 for(let i=0;i<6;i++){
  const t=angle+TAU*i/6,k=t+TAU/6;
  if(dot(across((t+k)/2),f.eye)<-r*.27)continue;
  const p=shoulder(t),q=shoulder(k),u=edge(t,.0,.61),v=edge(k,.0,.61);
  const c=[frost,deep,blue,frost,blue,deep][i];
  const d=i%2?dark:deep;
  f.ink.facet(u,v,p,d,dark,c,.91*a);
  f.ink.facet(v,q,p,dark,blue,c,.91*a);
  f.ink.facet(p,q,tip,c,i%2?deep:frost,pearl,.92*a);
  f.line(p,tip,.0056,pearl,.565*a,.275*a);
  f.line(p,q,.004,ice,.543*a,.395*a);
  if(i%2===0){
   const h=lerp(p,q,.24);
   f.light.tri(h,lerp(q,h,.73),lerp(tip,h,.151),pearl,.39*a);
   f.light.tri(p,h,lerp(u,p,.214),ice,.43*a);
   f.line(lerp(p,u,.37),lerp(q,v,.19),.0042,foil,.61*a,.067*a);
  }
 }
}

export function frost(f,e,sela,t,sea,minor=false){
 const {gem,wind}=staff(f,e,sela,t,sea);
 const end=lineOfFire(e,e.hits.find(h=>h.at===e.to),sea);
 const u=clamp((t-.253)/(.46-.253));
 const strength=pulse(t,.233,.31,.464,.576);
 const core=flight(gem,end,u,.318);
 if(strength>0){
  for(let i=0;i<3;i++){
   const path=v=>arc(flight(gem,end,v,.318),i*TAU/3+v*4.6,sin(v*PI)*.17);
   ribbon(f,path,i===0?pearl:ice,strength*.87,i===0?.049:.028,15,Math.max(0,u-.77),u,pearl);
  }
  f.gleam(core,minor?.239:.437,ice,strength,t*2);
  const axis=unit(sub(end,gem));
  f.gem(add(core,mul(axis,-.26)),add(core,mul(axis,.074)),.069,lapis,ice,strength,t*5.7);
 }
 const wave=pulse(t,.427,.515,.678,.969);
 const home=lift(ground(e.to,sea),.087);
 if(wave>0){
  const radius=(minor?.54:.786)*(.71+.33*smooth(.412,.72,t));
  f.medallion(home,radius,ice,wave,-.42*t,side,front,6);
  for(const [i,id] of e.tiles.entries()){
   const p=lift(ground(id,sea),.02);
   const a=pulse(t,.426+i*.014,.557+i*.012,.63,.94);
   if(a<=0)continue;
   if(i>0){
    ribbon(f,s=>flight(home,lift(p,.07),s,.207),ice,.77*a,.032,11,0,smooth(.428,.58,t),pearl);
    f.ring(lift(p,.067),.38*a,.021,ice,a*.84,6);
   }
   const n=minor?5:i===0?10:4;
   for(let j=0;j<n;j++){
    const seed=grain(i*47+j),angle=TAU*(j/n+seed*.032)+.13;
    const root=arc(p,angle,.181+seed*.112,0);
    const h=(.34+seed*.76)*(i>0?.68:minor?.71:1.04);
    const tip=arc(root,angle,a*(.094+seed*.126),h*a);
    shard(f,root,tip,(.067+seed*.077)*a,a,angle);
    if(j%2===0)f.gleam(tip,.116,pearl,a*.956,angle);
   }
  }
  f.glow(lift(home,.26),.839,ice,.34*wave,.641);
  sparks(f,home,t-impact,pearl,minor?8:21,1,.43);
 }
 f.illuminate(lerp(core,lift(home,.46),smooth(impact,.574,t)),ice,(minor?.72:1)*(.376*wind+.714*strength+1.184*wave));
}

export function rally(f,e,caster,t,sea){
 const origin=lift(ground(e.from,sea),1.003);
 const source=e.actor==='healer'?place(caster?.sword,[0,.282,0],origin):
  place(caster?.guard,[0,0,shieldDepth],origin);
 const p=lift(ground(e.to,sea),.097);
 const wind=pulse(t,.019,.287,.473,.679);
 const bloom=pulse(t,.278,.476,.697,.991);
 const u=smooth(.229,.458,t);
 f.gleam(source,.39,foil,wind,.72*t);
 f.glow(source,.446,aqua,.264*wind);
 const flow=v=>flight(source,lift(p,1.123),v,.39);
 ribbon(f,flow,jade,.94*wind,.041,12,Math.max(0,u-.77),u,foil);
 f.illuminate(flow(u),lerp(gilt,jade,.566),.756*wind+1.17*bloom);
 if(!bloom)return;
 const r=(.57+.422*smooth(.29,.718,t));
 f.medallion(p,r,jade,bloom,.655*t);
 for(const [i,h] of e.hits.entries()){
  const pos=lift(ground(h.at,sea),.093),q=clamp((t-.302-i*.023)/.644);
  const a=sin(PI*q);
  if(a<=0)continue;
  const head=lift(pos,1.21+.344*q);
  const glow=h.heal?jade:foil;
  const cx=[cos(.33),sin(.33),0],cy=[0,0,1];
  f.ring(head,.301,.014,foil,a*.946,28,cx,cy);
  f.ring(head,.246,.007,glow,a,28,cx,cy);
  f.glow(lift(pos,.29),.72,glow,a*.251,.707);
  if(h.at!==e.to)ribbon(f,v=>flight(p,pos,v,.298),glow,.93*a,.041,13,0,smooth(0,.3,q));
  for(let n=0;n<3;n++){
   const path=v=>arc(pos,n*TAU/3+v*3.41+t*1.15,.42+.094*sin(v*PI),v*1.341);
   const stop=Math.min(1,1.42*q);
   ribbon(f,path,glow,a*.913,.021,12,Math.max(0,1.42*q-.51),stop,foil);
   f.gleam(path(stop),.079,foil,a);
  }
  for(let n=0;n<12;n++){
   const theta=n*2.39+q*1.44;
   const base=arc(pos,theta,.293+grain(n+4)*.277,(.334+grain(n)*1.417)*q);
   f.gem(base,arc(base,theta,.051,.113),.028,jade,foil,a,theta);
  }
 }
}

// Distinguish the Saint's closing ward, lantern light and the three
// supplies even when all of them are used on Mara's current tile.
export function renew(f,e,caster,t,sea,kind){
 const p=lift(ground(e.to,sea),.076);
 const shield=kind==='sanctuary',lamp=kind==='lantern',salt=kind==='salt';
 const tone=salt?ice:shield?aqua:kind==='balm'?jade:gilt;
 const n=shield?12:salt?6:8;
 const origin=lamp?place(caster?.sword,[0,.844,0],lift(p,1.54)):
  place(caster?.arms?.[1]?.hand,[0,.06,.04],lift(p,1));
 const light=pulse(t,.056,.31,.48,.735),wave=pulse(t,.302,impact,.716,.99);
 const v=smooth(.233,.813,t);
 const crown=lift(p,lamp?1.711:1.437);
 f.glow(origin,.429,tone,.41*light);
 f.gleam(origin,.266,foil,light,t*3);
 f.medallion(p,(shield?.72:.42)*(.74+v*.26),tone,wave,.94*t,side,front,n);
 if(lamp){
  const path=u=>flight(origin,crown,u,.341);
  ribbon(f,path,gilt,light,.024,15,0,smooth(.22,impact,t));
  f.gleam(crown,.287,foil,wave,t);
  f.medallion(crown,.242,foil,wave,t,f.x,f.y);
 }
 for(let i=0;i<n&&wave>.001;i++){
  const theta=TAU*i/n+.43*t;
  const at=u=>shield?arc(p,theta+.45*u,.665*cos(u*PI*.5),1.801*sin(u*PI*.5)):
   arc(p,theta+2.3*u,.331+.12*sin(PI*u),u*(.88+.81*grain(i)));
  const lead=clamp(v*1.39);
  ribbon(f,at,i%2?tone:foil,wave*.64,.015,12,shield?0:Math.max(0,lead-.38),lead);
  const tip=at(lead);
  if(shield)f.gleam(tip,.079,pearl,wave*(1-v),theta);
  else f.gem(tip,lift(tip,.091),.031,tone,pearl,wave,theta);
 }
 f.illuminate(lerp(origin,crown,v),tone,.58*light+.781*wave);
}

export function ringBell(f,e,actor,t,sea){
 if(glassfen)return fenRite(f,e,actor,t,sea);
 const knight=actor;
 const home=ground(e.to,sea);
 const wheel=shift(home,0,.541,.204);
 const disk=knight?.seals?.[bells.indexOf(e.to)];
 const broken=place(disk,[0,0,.04],lift(ground(e.hits[0].at,sea),.912));
 const wind=pulse(t,.026,.29,.45,.673),bloom=pulse(t,.354,.489,.677,.959);
 const c=smooth(.227,impact,t);
 const path=u=>flight(wheel,broken,u,.86);
 f.gleam(wheel,.326,foil,wind,-t*2.55);
 f.medallion(wheel,.489+.192*wind,gilt,wind,t*1.879,side,up);
 for(let i=0;i<3;i++){
  const s=clamp((t-.159-i*.132)/.487),a=sin(s*PI);
  f.ring(wheel,.431+s*.78,.018,foil,.72*a,36,side,up);
  f.ring(lift(home,.071),.344+s*1.196,.024,aqua,.64*a,36);
 }
 const wash=1-smooth(.462,.727,t);
 ribbon(f,path,gilt,wind*.741,.049,22,1-wash,c);
 for(const sign of [-1,1]){
  const at=v=>arc(path(v),sign*1.57+v*9,.162*sin(v*PI));
  ribbon(f,at,aqua,.79*wind,.021,20,1-wash,c);
 }
 f.gleam(path(c),.42,foil,wind,.76);
 if(bloom>0){
  f.gleam(broken,.54,foil,bloom,-.43);
  sparks(f,broken,t-impact,foil,26,1.04,.459);
  for(let i=0;i<10;i++){
   const u=clamp((t-impact)/.49),k=i*2.39;
   const base=arc(broken,k,u*.61,(1.298+grain(i)-2.38*u)*u);
   f.gem(base,shift(base,.043,.115),.052,gilt,i%2?foil:aqua,sin(u*PI),k+u*5);
  }
 }
 f.illuminate(path(c),foil,.671*wind+1.39*bloom);
}

// Cold filigree grows outward after the main strike. The staff's eight
// rays return in Storm. Frost branches six ways like an ice crystal.
export function afterglow(f,e,t,sea){
 const frozen=e.kind==='frost',n=frozen?6:8;
 const a=pulse(t,.445,.535,.64,.965);
 if(a<.003)return;
 const v=smooth(.442,.825,t);
 const p=lift(ground(e.to,sea),.09);
 for(let i=0;i<n;i++){
  const k=TAU*i/n+.257;
  if(frozen){
   const start=arc(p,k,.14),end=arc(p,k,.18+.58*v);
   f.line(start,end,.009,pearl,a,.48*a);
   for(const side of [-1,1]){
    const elbow=lerp(start,end,.56);
    f.line(elbow,arc(elbow,k+side*.81,.20*v),.009,ice,a,.52*a);
   }
   // Slivers shed by each facet fall back into the frozen ground.
   const u=clamp((t-.448-.035*grain(i))/.46);
   const fleck=arc(p,k,.26+.61*u,.07+(2.35+grain(i))*u*(1-u));
   f.gem(fleck,arc(fleck,k+u*5,.05,.074),.027,ice,pearl,sin(PI*u)*a,k+u*PI);
  }else{
   // The short returning leaders chase the impact pulse over the water.
   const start=arc(p,k,.19+.10*v,.01);
   const end=arc(p,k+.15,.36+.43*v,.03);
   const knee=arc(p,k-.12,.29+.25*v,.066+sin(v*PI)*.12);
   const glow=a*(.61+.32*cos(t*48+i));
   f.line(start,knee,.017,ice,glow,glow*.77);
   f.line(knee,end,.012,pearl,glow*.77,.08);
   f.gleam(end,.092,foil,glow,k);
  }
 }
}
