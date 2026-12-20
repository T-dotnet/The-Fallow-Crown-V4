// The strike footprint and the falling stone both come from the committed
// order. Re-seeking a clip rebuilds the two streams without a particle clock.
import {paintBox,gilt,foil,paper,flame,scarlet,wine,sea,ice} from '../../v2/effects-paint.mjs';
import {PI,TAU,sin,cos,up,side,front,clamp,smooth,unit,mul,add,sub,lerp,shift,arc} from '../../shrine/forge.mjs';

const shale=[.113,.128,.202],basalt=[.18,.219,.308],ash=[.537,.53,.523],plume=[.518,.389,.297];
const fract=x=>x-Math.floor(x);
const envelope=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));

function ember(f,p,t,n,h,r,tone,d){
 for(let i=0;i<n;i++){
  const u=fract(t*(.426+.124*cos(i*27.73))+i*.38197);
  const a=i*2.381+t*.171,b=.284+.728*fract(i*.618);
  const q=arc(shift(p,h*.173*u,h*u),a,b*r*(.509+u));
  const strength=sin(u*PI)*d;
  f.line(q,shift(q,.033*sin(i),.046+.088*b,.017*cos(i)),.008+.009*b,tone,strength,.173*strength);
  if(i%3===0)f.glow(q,.069+.073*u,flame,.618*strength);
 }
}

function rupture(f,p,u,count,reach,h,wet=false){
 if(u<=0||u>=1)return;
 // Inclined shards of different densities rise and then fall on independent
 // parabolas. Bright upper faces and dark undersides keep them legible at
 // gameplay scale without an unlit cloud obscuring the landing square.
 for(let i=0;i<count;i++){
  const k=fract(i*.618033+.326),j=fract(i*.414213+.303);
  const t=clamp((u-.146*j)*1.12);
  const alpha=envelope(t,0,.053,.678,.991);
  if(alpha<.01)continue;
  const a=i*2.389;
  const q=arc(p,a,reach*(.161+t*(.289+k*.731)),h*(t*(1-t)*4*(.337+j*.753)-.247*t*t));
  const size=(.039+.091*k)*(wet?.786:1.021);
  const spin=i*.389+t*(4.762+j*4.47);
  const v=unit([sin(spin),cos(spin),sin(i*1.117+t)]);
  const end=add(q,mul(v,size*(1.343+1.673*j)));
  f.gem(q,end,size,wet?ice:i%4?shale:wine,wet?paper:i%3===0?gilt:ash,alpha,a);
  if(i%3===0)f.gleam(end,size*1.361,wet?sea:foil,alpha*.789,spin);
  if(i%2!==0){
   const b=arc(q,a,.217*t,h*.18*t);
   f.line(q,b,.017,wet?sea:flame,alpha,.013,.78);
  }
 }
 for(let i=0;i<Math.ceil(count/3);i++){
  const a=i*2.367,at=arc(p,a,reach*(.19+.891*u),u*h*(.177+.094*cos(3.622*i)));
  const w=(.149+u*.591)*(.953+.627*cos(i*2.137));
  f.ink.spot(at,mul(f.x,w),mul(f.y,w*.84),wet?ice:plume,sin(PI*u)*.419);
 }
}

function shock(f,p,u,extended=false){
 if(u<=0||u>=1)return;
 const flash=envelope(u,0,.071,.173,.526);
 const radius=extended?2.871:1.369;
 f.glow(p,radius*1.312,flame,.563*flash,radius*.739);
 for(let i=0;i<2;i++){
  const t=clamp(1.18*u-.163*i),r=.193+radius*(1-(1-t)**3);
  const a=envelope(t,0,.071,.279,.963);
  f.ring(p,r,.061*(1-t)+.014,i?gilt:foil,.779*a,32);
  f.ring(shift(p,0,.038),r*.906,.027*(1-t)+.017,i?flame:scarlet,.636*a,32);
 }
 for(let i=0;i<12;i++){
  const a=i*TAU/12;
  const q=arc(p,a,.337+.51*u);
  const tip=arc(q,a,.247+.211*sin(3.271*i),.397+.42*(1+cos(3.483*i)));
  f.light.tri(arc(q,a-PI/2,.067),tip,arc(q,a+PI/2,.067),i%3?gilt:paper,flash*.91);
 }
}

function openRock(f,p,k,tone,burning,seed){
 // All pressure cracks stop just inside a committed cell's edges.
 const lead=smooth(.024,.319,k),a=envelope(k,0,.143,.397,.992);
 if(a<=.007)return;
 const pt=(i,x=.0)=>shift(p,(-.427+.214*i)*lead,.021+x,.173*sin(i*8.371+seed)+.142*cos(seed*2.617));
 for(let i=0;i<4;i++){
  const A=pt(i),B=pt(i+1);
  f.line(A,B,.068,shale,.928*a,.841*a,.16,f.ink);
  f.line(pt(i,.017),pt(i+1,.017),.029,tone,a,a*.793,.524);
  if(i===2){
   const tip=shift(A,.169,.052,.161*cos(seed*4.367));
   f.line(A,tip,.027,flame,.94*a,.384*a);
   f.gem(A,shift(A,.097*cos(seed),(.147+.219*burning)*a,.038),.057,shale,tone,.926*a);
  }
 }
 f.glow(shift(p,0,.081),.498,tone,.411*a,.164);
}

function surge(f,b,e,t,compact){
 if(e?.heroic!=='surge'||!e.tiles?.length)return;
 const u=smooth(.047,.479,t)**2;
 for(const [i,id] of e.tiles.entries()){
  const p=shift(b.point(id),0,.072),rock=shift(p,-.548*(1-u),4.61*(1-u),.211*(1-u));
  const a=envelope(t,.023,.163,.496,.653);
  f.gem(rock,shift(rock,.122,.347,-.048),.157,shale,i%2?ash:gilt,a,i+t*4.133);
  f.line(rock,shift(rock,-.237,1.127,.074),.056,flame,.719*a,.021,.87);
  rupture(f,p,smooth(.439,.953,t),compact?3:6,.608,.449);
 }
}

function attack(f,b,e,t,clock,anchor,compact){
 const boss=e.actor==='boss',hammer=e.actor==='right';
 const target=shift(b.point(e.to),0,.078);
 const source=anchor(boss?'heart':hammer?'hammerHead':'left');
 const charge=envelope(t,.019,.229,.372,.507),hit=envelope(t,.407,.472,.556,.718);
 const u=clamp((t-.447)/.532);
 const bright=boss?scarlet:flame;
 f.glow(source,1.656,bright,.419*charge);
 f.gleam(shift(source,0,0,.419),.437+.326*charge,foil,charge,clock*.714);
 if(charge>.01){
  if(!boss){
   f.ring(target,.799-.416*charge,.032,foil,charge,28);
   for(let i=0;i<4;i++){
    const a=PI*i/2+clock*.238;
    const q=arc(target,a,.91-.331*charge);
    f.line(q,shift(q,0,.748*charge),.028,flame,charge,.027);
   }
  }
  for(let i=0;i<10;i++){
   const a=i*TAU/10-clock*.83;
   const q=arc(source,a,1.146,.681*sin(i*2.897));
   f.line(lerp(q,source,.216*charge),lerp(q,source,.829),.024,gilt,.116*charge,.813*charge);
  }
 }
 if(boss){
  // The quake is channelled from the exposed reliquary. Its pressure
  // front travels across an elevation, including after both arms are gone.
  const reveal=clamp((t-.25)/.211);
  const at=v=>shift(lerp(source,target,v),.209*sin(12.32*v)*sin(PI*v),1.48*sin(PI*v));
  for(let i=0;i<14;i++){
   const p=at(reveal*i/14),q=at(reveal*(i+1)/14);
   const a=envelope(t,.247,.413,.493,.598);
   f.line(p,q,.145,scarlet,.792*a,.731*a,.77);
   f.line(p,q,.044,foil,a,.966*a);
  }
 }else{
  const face=anchor(hammer?'hammer':'fist');
  f.glow(face,.971,gilt,.367*charge);
  f.gleam(face,.403,foil,.623*charge);
 }
 f.glow(target,1.779,bright,hit*.723,.793);
 if(u>.003){
  shock(f,target,u,boss);
  rupture(f,target,u,compact?13:24,1.817,boss?1.614:2.331);
  for(const [i,id] of e.tiles.entries()){
   const q=shift(b.point(id),0,.039);
   const d=Math.min(.312,Math.hypot(...sub(q,target))*.036);
   openRock(f,q,clamp((u-d)/(1-d)),boss?flame:gilt,boss?1:.516,i+.68);
  }
 }
}

function fracture(f,b,e,t,compact){
 const q=shift(b.point(e.to),0,.081);
 const u=smooth(.173,.927,t);
 rupture(f,q,u,compact?6:11,.711,.871);
 // One wedge can split both gauntlets. Trace the seam to the sockets
 // that the combat ledger actually struck, never to an absent limb.
 const grow=smooth(.149,.471,t),fade=envelope(t,.102,.286,.492,.746);
 if(fade<.01)return;
 for(const hit of e.hits||[]){
  if(hit.id!=='left'&&hit.id!=='right')continue;
  const destination=shift(b.point(b.spawn[hit.id]),0,.514);
  const position=k=>{
   const v=k*grow/12,zig=sin(v*PI);
   return shift(lerp(q,destination,v),.151*zig*cos(k*7.547),zig*(.681+.134*sin(k*9.367)));
  };
  for(let k=0;k<12;k++){
   const a=position(k),d=position(k+1);
   f.line(a,d,.049,sea,.819*fade,.703*fade,.841);
   f.line(a,d,.017,foil,fade,.911*fade);
  }
  f.gleam(position(12),.173+.259*grow,foil,.894*fade);
 }
}

function presentation(f,b,anchor,pose,time,compact){
 const exposed=pose.open,heat=pose.phase===2;
 const visible=1-smooth(.16,.714,pose.section);
 const strength=smooth(.374,.691,pose.enter)*(1-smooth(.198,.667,pose.fall))*visible;
 if(strength>.003){
  const breath=.888+.081*sin(time*4.678)+.052*cos(time*7.568);
  const heart=anchor('heart'),lamp=anchor('lamp');
  f.glow(lamp,.541,gilt,.291*breath*strength);
  f.gleam(lamp,.232,foil,.648*breath*strength,time*.117);
  for(const key of ['eyeL','eyeR']){
   const p=anchor(key);
   f.glow(p,.334,heat?scarlet:flame,(heat?.891:.564)*strength,.183);
   f.glow(p,.116,foil,.419*strength,.054);
   if(heat)f.line(p,shift(p,key==='eyeL'?-.549:.549,.076),.014,flame,.814*strength,.014);
  }
  for(const key of ['kilnL','kilnR']){
   const p=anchor(key);
   f.glow(p,.758,flame,.34*breath*strength);
   if(!pose.reduce)ember(f,p,time+(key==='kilnL'?.639:.094),compact?4:9,.996,.372,gilt,strength*.881);
  }
  f.glow(heart,exposed?1.126:.592,heat?scarlet:flame,(.144+.337*exposed)*strength*breath);
  if(exposed>.024){
   f.gleam(heart,.417*breath,foil,.626*strength*exposed,time*.224);
   if(!pose.reduce)ember(f,heart,time,compact?5:12,1.121,.537,heat?scarlet:gilt,.796*strength*exposed);
  }
  for(const id of ['left','right']){
   const broken=id==='left'?pose.leftBreak:pose.rightBreak;
   const p=anchor(broken>.621?id+'Stump':id);
   if(broken>.621){
    f.glow(p,.948,flame,.37*strength*breath);
    if(!pose.reduce)ember(f,p,time+(id==='left'?.61:.52),compact?4:8,1.139,.374,flame,.744*strength);
   }else if(pose[id]<.63){
    const q=shift(p,0,.231,.564);
    f.glow(q,.676,scarlet,.371*strength);
    if(!pose.reduce)ember(f,q,time,compact?3:6,.687,.332,flame,.784*strength);
   }
  }
 }
 if(pose.section>.11){
  const p=shift(b.point(b.spawn.boss),0,.269);
  const a=smooth(.11,.768,pose.section);
  f.ring(p,.377,.027,foil,a,24);
  f.gem(p,shift(p,0,.721),.197,exposed?wine:basalt,exposed?flame:sea,a);
  f.gleam(shift(p,0,.784),.217,exposed?foil:sea,.914*a);
 }
}

function judgement(f,b,anchor,p,time,compact){
 const enter=p.enter,fall=p.fall;
 const origin=shift(b.point(b.spawn.boss),0,.059);
 if(enter<1){
  const a=envelope(enter,.031,.297,.563,.942);
  for(const id of ['boss','left','right']){
   const q=shift(b.point(b.spawn[id]),0,.089);
   const u=smooth(id==='boss'?.052:id==='left'?.213:.328,.93,enter);
   f.glow(q,1.761,flame,.357*a,.867);
   f.ring(q,.514+u*1.156,.027,foil,a,36);
   rupture(f,q,u,compact?11:21,1.79,id==='boss'?3.438:2.343);
  }
  f.gleam(anchor('lamp'),.781,foil,.971*envelope(enter,.591,.702,.759,.95),time*.914);
  const at=shift(origin,0,1.686,-.647);
  if(a>.04)ember(f,at,time,compact?11:27,3.012,2.127,flame,a);
 }
 if(fall>.012&&fall<1){
  const heart=anchor('heart');
  const intensity=envelope(fall,.017,.219,.272,.593);
  f.glow(heart,2.964,flame,.718*intensity);
  for(let i=0;i<17;i++){
   const angle=i*TAU/17;
   const ray=add(mul(f.x,cos(angle)),mul(f.y,sin(angle)));
   const len=2.851+1.157*sin(i*5.485);
   const tip=add(heart,mul(ray,len*smooth(.063,.44,fall)));
   f.line(heart,tip,.068,i%2?gilt:foil,intensity,.011,.813);
  }
  const upper=shift(origin,0,2.513,-.413);
  rupture(f,upper,smooth(.071,.789,fall),compact?18:39,3.814,2.013);
  const after=smooth(.351,.996,fall);
  shock(f,origin,after,true);
  for(const s of [-1,1]){
   const splash=[s*2.774,.137,-2.841];
   rupture(f,splash,after,compact?13:24,2.278,3.738,true);
  }
  const echo=shift(origin,0,.327,-.231);
  const fade=envelope(fall,.288,.573,.717,.986);
  f.medallion(echo,2.175*after+.44,foil,fade*.694,.839*after,side,up,12);
  f.gleam(echo,.619+.667*after,foil,fade*.967,time*.314);
 }
}

export function sparks(art,b,model){
 const f=paintBox(art),anchor=model.anchor;
 f.light.mesh.name='Kamen · fire in the stone';
 f.ink.mesh.name='Kamen · basalt and spray';
 function update(e,t,clock,p,view){
  const compact=(art.u?.detailTier?.value??1)<.25;
  f.begin(view);
  if(p.fall<.999){
   presentation(f,b,anchor,p,p.reduce?0:clock,compact);
   if(!p.reduce){
    judgement(f,b,anchor,p,clock,compact);
    if(p.attack>0&&p.attack<1&&e?.to&&e.tiles?.length)attack(f,b,e,t,clock,anchor,compact);
    surge(f,b,e,t,compact);
    for(const id of ['left','right','boss']){
     const hurt=id==='boss'?p.hit:id==='left'?p.hurtLeft:p.hurtRight;
     const broken=id==='boss'?0:id==='left'?p.leftBreak:p.rightBreak;
     const q=anchor(id);
     if(hurt){
      f.glow(shift(q,0,.231,.418),1.037,flame,hurt*.518);
      f.gleam(shift(q,0,.371,.689),.513,paper,hurt*.864,t*1.493);
     }
     if(broken>0&&broken<1){
      const center=shift(b.point(b.spawn[id]),0,.736);
      rupture(f,center,broken,compact?14:33,1.872,2.016);
      shock(f,center,broken);
     }
    }
    if(e?.kind==='breach'){
     const center=anchor('heart');
     const a=envelope(t,.122,.438,.487,.97);
     f.medallion(center,.351+2.118*t,e.heroic==='enrage'?scarlet:gilt,a*.824,.617*t,side,up,12);
     f.glow(center,1.689,flame,.711*a);
     rupture(f,center,smooth(.271,.984,t),compact?10:21,2.434,1.247);
    }
    if((e?.kind==='fracture'||e?.order==='use')&&b.anchors.includes(e.to))fracture(f,b,e,t,compact);
   }
  }
  f.finish();
 }
 function dispose(){
  for(const {mesh} of [f.light,f.ink]){
   mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();
  }
 }
 return {update,dispose};
}
