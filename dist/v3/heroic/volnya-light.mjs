// Three-dimensional threads, shedding sparks and cast shadows stay on the
// surveyed board. Motion is sampled from the current clip only. Pausing,
// undoing or scrubbing a film never advances an emitter or a random stream.
import {PI,TAU,sin,cos,smooth,clamp,arc,shift,add,mul,sub,lerp,unit,cross,front,up,side,
 group} from '../../shrine/forge.mjs';
import {paintBox,ice,pearl,gilt,foil,lapis,wine} from '../../v2/effects-paint.mjs';

const violet=[.535,.218,1],night=[.048,.081,.36],jade=[.083,.867,.614];
const frac=n=>n-Math.floor(n);
const grain=i=>frac(772.8373*sin(24.384+37.1313*i));
export const pulse=(a,b,c,d,t)=>smooth(a,b,t)*(1-smooth(c,d,t));

// An arcing leader follows the true line from the mouth or coil to its
// victim. Daughter strokes share the same bends instead of jittering free.
function bolt(f,p,q,w,alpha,clock,seed,{n=16,tint=lapis,lift=.36,forks=true,reach=1}={}){
 if(alpha<.005||reach<.003)return;
 const direction=unit(sub(q,p));
 const x=unit(cross(direction,Math.abs(direction[1])>.86?side:up)),y=cross(direction,x);
 const v=Math.min(.57,Math.hypot(...sub(q,p))*.121);
 const at=(u,i)=>{
  const k=sin(u*PI),h=seed+3*i;
  const a=v*k*(.53*sin(h+clock*4.573)+.26*cos(h*1.52+clock*3.47)+.86*(grain(h)-.5));
  const b=v*k*(.44*cos(h*.919-clock*3.4)+.43*(grain(h+1)-.5));
  return shift(add(lerp(p,q,u),add(mul(x,a),mul(y,b))),0,k*lift);
 };
 let a=p;
 for(let j=1;j<=n;j++){
  const u=Math.min(j/n,reach),b=at(u,j);
  const power=alpha*(.74+.26*grain(j+seed)),r=w*(.967+.37*grain(j*3+seed));
  f.line(a,b,r*7,tint,.24*power,.21*power,.941);
  f.line(a,b,r*2.7,ice,.713*power,.68*power,.608);
  f.line(a,b,r,pearl,power,power,.244);
  if(j%4===2&&forks&&!f.compact){
   const c=add(b,mul(x,(grain(seed+j)>.5?1:-1)*v*.78));
   const d=shift(add(c,mul(direction,v*.54)),0,-v*.161);
   const end=add(add(d,mul(x,.668*v)),mul(y,.82*v));
   f.line(b,c,r*.74,ice,power,power*.71);
   f.line(c,d,r*.68,ice,.83*power,.55*power);
   f.line(d,end,r*.49,pearl,power*.57,0);
   f.glow(b,r*6,tint,power*.35);
  }
  a=b;
  if(u>=reach)break;
 }
}

function shower(f,p,u,count,seed,power,force=1){
 if(power<.009)return;
 for(let i=0;i<(f.compact?count*.47:count);i++){
  const j=seed+i,angle=2.4*j+grain(j),spread=force*(.31+grain(j+2)*.911);
  const t=clamp(u*1.16-.155*grain(j+3)),a=power*sin(PI*t);
  const at=v=>arc(p,angle,spread*v,force*(v*(1.206+grain(j+4)*3.375)-3.768*v*v));
  const radius=(.012+.033*grain(j+9))*(1.18-.583*t);
  const q=at(t),r=at(Math.max(0,t-.121)),tone=i%4?ice:foil;
  f.line(r,q,radius,tone,.04*a,.89*a,.415);
  if(i%3===0)f.gem(r,q,radius*1.931,i%2?night:wine,tone,a,j+4.739*t);
  else if(i%4===1)f.gleam(q,.074*force,pearl,a,angle+t);
 }
}
function ring(f,p,r,time,a,tone=ice){
 if(a<.003)return;
 for(let i=0;i<6;i++){
  const angle=TAU*i/6+time;
  f.ring(p,r,.014,tone,.87*a,8,side,front,angle,.894);
  f.line(arc(p,angle,r*1.14),arc(p,angle,r*.78),.018,foil,a,.173*a);
 }
 f.ring(p,r*.817,.011,pearl,.624*a,30);
}

function circuit(f,anchor,clock,phase,beat,still,parts){
 const tint=phase>1.5?violet:ice;
 const p=anchor('crown');
 f.glow(p,.346,tint,.238+.094*beat);
 if(!still)f.gleam(p,.118+.039*sin(clock*1.631),pearl,.79,clock*.328);
 for(const [i,name] of ['left','right'].entries()){
  const {broken,ground,charge}=parts[i],power=(1-broken)*(1-.741*ground);
  if(power<.009)continue;
  const q=anchor(name),sign=i===0?-1:1;
  f.glow(q,.769,ground>.492?jade:tint,power*(.423+.09*sin(clock*2.73+i)+.184*charge));
  if(still)continue;
  const angle=clock*.576*sign+1.23*i;
  for(let j=0;j<2;j++){
   const a=angle+j*PI;
   const tip=shift(q,.569*sin(a),.561*cos(a),.081*sin(2*a));
   bolt(f,q,tip,.009,power*.869,clock,i*19+j,{n:7,tint,lift:.061,forks:false});
   f.gleam(tip,.071,pearl,power*.699,a);
  }
  // The trace draws itself along each wingtip on a slow, repeating beat.
  const feather=anchor(i?'east':'west'),pulse=phase>=1.5?1:.516;
  for(let j=0;j<(f.compact?4:9);j++){
   const z=j+17*i,u=frac(grain(z)+clock*(.211+.129*grain(z+6)));
   const a=z*4.338+u*3.851;
   const b=shift(feather,-sign*u*2.57+sin(a)*.151,.251*cos(a)+.21*u,.27*sin(a)-u*.367);
   f.gleam(b,.042+.051*grain(z+8),j%3?tint:foil,pulse*sin(PI*u),angle+u*2);
  }
 }
}

// Let the charge build at the emitting bone. Two interlocking orbits
// tighten into the leading fork. A second ring marks the true impact.
function chargeWell(f,p,clock,a,r,tint,sign){
 if(a<.005)return;
 const scale=(1.61-.61*a)*r;
 f.glow(p,r*1.56,tint,.482*a);
 f.glow(p,r*.456,pearl,.732*a);
 f.gleam(p,.402*r,pearl,.913*a,clock*1.03);
 for(const d of [-1,1]){
  const tilt=.618*d+.069*sin(clock);
  const x=add(mul(f.x,cos(tilt)),mul(f.y,sin(tilt)));
  const y=add(mul(f.eye,sin(tilt)),mul(cross(f.eye,x),cos(tilt)));
  const spin=d*sign*clock*3.16,amp=scale*(d===1?.613:.809);
  f.ring(p,amp,.016,tint,a*.712,23,x,y,spin,4.639);
  const q=add(p,add(mul(x,amp*cos(spin)),mul(y,amp*sin(spin))));
  f.gleam(q,r*.124,foil,.77*a,spin);
 }
}
function attack(f,b,anchor,e,t,clock,phase,still){
 const tempest=e.kind==='decree',grounded=!tempest&&e.tiles?.length===1;
 const id=tempest?'mouth':e.actor;
 const src=anchor(id),tile=b.point(e.to);
 if(!src||!tile)return;
 const goal=shift(tile,0,e.hits?.length ? .691 : .107);
 const power=grounded?.519:1,sign=e.actor==='left'?-1:1;
 const tint=tempest&&phase>1.5?violet:grounded?jade:ice;
 const build=pulse(.089,.335,.411,.526,t),zap=pulse(.306,.41,.539,.694,t);
 const crash=pulse(.406,.498,.562,.813,t),rise=smooth(.321,.478,t);
 if(!still){
  chargeWell(f,src,clock,build*power,tempest?.912:.71,tint,sign);
  const r=tempest?.038:.027;
  bolt(f,src,goal,r*power,zap,clock,13,{n:f.compact?17:31,tint,lift:tempest?1.622:.837,reach:rise});
  if(tempest&&!f.compact){
   for(const k of ['west','east']){
    const wing=anchor(k);
    bolt(f,wing,src,.019,build*.734,clock,23+sign,{n:19,tint,lift:.693});
   }
  }
  shower(f,goal,smooth(.421,.902,t),23,18,crash,1.426);
  f.glow(goal,tempest?1.326:.938,tint,crash*.71);
  f.gleam(goal,.391,pearl,.936*crash,clock*.52);
 }
 // Trace every marked tile, not a cosmetic circle centred on e.to.
 for(const [i,id] of (e.tiles||[]).entries()){
  const p=b.point(id);
  if(!p)continue;
  const q=shift(p,0,.112),hit=e.hits?.some(h=>h.at===id);
  const open=pulse(.132,.367,.437,.769,t);
  f.ring(q,.378,.02,tint,.694*open,12);
  if(still)continue;
  if(tempest){
   const high=arc(q,i,grain(i)*.391,.799+1.418*grain(i+5));
   bolt(f,high,q,hit?.03:.017,crash*.859,clock,7*i,{n:8,tint,lift:.08,forks:hit});
  }else if(id!==e.to){
   const start=lerp(src,goal,.16+.71*grain(i));
   bolt(f,start,q,.021,.78*crash,clock,3*i,{n:10,tint,lift:.51,forks:false});
  }
  f.glow(q,.508,tint,crash*.573,.212);
  if(hit||i%3===2)shower(f,q,smooth(.433,.913,t),hit?7:4,3*i,crash,.817);
 }
 if(tempest&&!still){
  const u=smooth(.395,.866,t),v=smooth(.431,.935,t),gale=pulse(.383,.49,.59,.892,t);
  ring(f,shift(tile,0,.164),.41+1.642*u,t*.479,gale,tint);
  if(phase<1.46||gale<.008)return;
  // The second phase rolls the corona up from the landing like a tornado.
  for(let j=0;j<3;j++){
   const path=k=>arc(goal,j*TAU/3+.682*clock+5.25*k,(1.632-.831*k)*(.239+v),.179+2.63*k*v);
   for(let i=0;i<24;i++){
    const u=i/24,a=gale*sin(PI*u);
    f.line(path(u),path((i+1)/24),.036,i%2?ice:tint,a*.634,a*.685,.561);
   }
  }
 }
}

function burst(f,p,t,seed,a){
 const u=smooth(.011,.916,t),radius=1.381*u;
 f.glow(p,.819,ice,a*.564);
 f.gleam(p,.445,pearl,a*.86,1.361*u);
 f.ring(p,radius,.022,ice,.592*a,34,f.x,f.y);
 shower(f,p,u,21,seed,a,1.34);
 for(let i=0;i<7;i++){
  const k=seed+4*i,angle=i*TAU/7+u*.851;
  const point=shift(p,(.403+grain(k))*u*sin(angle),u*(1.27+grain(k+1)*1.828-3.929*u),u*cos(angle));
  const tip=shift(point,.12*sin(k+6*u),.213*cos(k+2*u),.105*cos(angle));
  f.gem(point,tip,.095,night,i%2?ice:foil,a,angle);
 }
}

export function lights(art,board,anchor){
 const root=group(art.hidden),f=paintBox({hidden:root,u:art.u});
 root.name='Volnya · Crawling lightning';
 f.ink.mesh.name='Volnya · Shattered reliquaries';
 f.light.mesh.name='Volnya · Forks and corona';
 const home=board.point(board.spawn.boss);
 function update({e,t,time:clock,view,phase,reduce,fall,parts,charge=0}){
  f.begin(view||{yaw:0,pitch:.42});
  f.compact=(art.paint?.uniforms?.detailTier?.value??1)<.25;
  if(fall<.49)circuit(f,anchor,clock,phase,charge,reduce,parts);
  if(e?.kind==='decree'||e?.kind==='sweep')attack(f,board,anchor,e,t,clock,phase,reduce);
  if(!reduce){
   for(const [i,part] of parts.entries()){
    if(part.breaking){
     const u=smooth(.417,1,t);
     burst(f,shift(board.point(part.tile),0,1.021),u,47*i,sin(PI*u));
    }else if(part.hit){
     const p=anchor(i?'right':'left');
     f.gleam(p,.346,foil,part.hit,t*2.353);
     shower(f,p,smooth(.408,.904,t),11,9+i*8,part.hit);
    }
   }
   if(e?.kind==='charge'&&board.point(e.to)){
    const p=shift(board.point(e.to),0,.317),side=board.relays.indexOf(e.to);
    const a=pulse(.192,.406,.562,.882,t);
    ring(f,p,.243+.846*smooth(.163,.823,t),-t,.792*a,jade);
    const destinations=side===0?board.relays.slice(1).map(q=>shift(board.point(q),0,.593)):
     side<0?[anchor('crown')]:[anchor(side===1?'left':'right')];
    for(const q of destinations)bolt(f,p,q,.029,a,clock,7,{tint:jade,reach:smooth(.223,.448,t),lift:.797});
   }
   if(e?.kind==='entrance'||e?.kind==='breach'){
    const intro=e.kind==='entrance',expose=e.heroic==='expose';
    const u=smooth(.022,.661,t),a=pulse(.039,.232,.331,.683,t);
    const p=anchor('crown'),tint=expose?jade:phase>1?violet:ice;
    chargeWell(f,p,clock,.78*a,.681,tint,1);
    for(const [i,key] of ['west','east'].entries()){
     const q=anchor(key);
     const tower=[i?6.947:-6.947,7.452,-4.884];
     bolt(f,tower,q,.027,.75*a,clock,211*i+5,{lift:.574,tint,reach:smooth(.059,.241,t)});
     shower(f,q,u,13,i*27,a,1.192);
    }
    if(!intro){
     const p=shift(home,0,.181);
     ring(f,p,.51+u*3.71,.587*t,a,tint);
     const strength=pulse(.144,.37,.617,.87,t);
     bolt(f,shift(p,.16,7.061),p,.067,.731*strength,clock,11,{n:22,tint,lift:.1});
    }
   }
   if(e?.kind==='win'){
    const a=pulse(.015,.312,.613,.974,t),u=smooth(.061,.843,t);
    const p=shift(home,0,1.7,-.819);
    burst(f,p,u,38,a);
    for(let i=0;i<4;i++){
     const v=clamp((t-.074*i)*1.54);
     ring(f,shift(p,0,-1.34+2.791*v),.47+3.841*v,v*.66,a*sin(PI*v),i%2?ice:gilt);
    }
    for(let i=0;i<(f.compact?19:46);i++){
     const u=clamp(1.48*t-grain(i)*.46),a=sin(PI*u),x=grain(i+9)*2-1;
     const q=shift(home,4.5*x+u*.733*sin(i),1.459+2.36*grain(i+1)-u*u*5.31,-.82+grain(i+7)*1.33);
     const r=shift(q,.041*cos(i+u*3),.172,.066*sin(i+u*3));
     f.gem(q,r,.062,night,i%4?foil:ice,a,i+u*6);
     f.line(r,shift(r,0,.339),.017,ice,a*.451,0);
    }
   }
  }
  f.finish();
 }
 function dispose(){
  for(const {mesh:m} of [f.light,f.ink]){m.geometry.dispose();m.material.dispose()}
  root.removeFromParent();
 }
 return {root,update,dispose};
}
