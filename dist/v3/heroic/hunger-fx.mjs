import {paintBox,gilt,foil,paper,flame,scarlet,wine,sea,ice} from '../../v2/effects-paint.mjs';
import {PI,sin,cos,up,side,clamp,smooth,unit,mul,add,sub,lerp,shift,arc} from '../../shrine/forge.mjs';

const husk=[.74,.317,.033],steel=[.073,.108,.248];
const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const fract=x=>x-Math.floor(x);

// The kernels have a dark hull and a foil edge. They turn in the air as
// they separate from the sickle. Every fragment can be sought by time.
function thresh(f,p,u,count,spread,height,metal=false){
 if(u<=0||u>=1)return;
 for(let i=0;i<count;i++){
  const j=fract(i*.618+.163),k=fract(i*.414+.319),a=i*2.398;
  const t=clamp((u-.124*k)*1.153),alpha=pulse(t,0,.052,.717,.997);
  const q=arc(p,a,spread*(.116+(.336+.771*k)*t),height*(4*t*(1-t)*(.493+.541*j)-.266*t*t));
  const spin=i*7.315+t*(4.681+5.51*k);
  const size=(metal?.104:.061)*(.462+.736*j);
  const tip=add(q,mul(unit([cos(spin),sin(spin),cos(a+t)]),size*(2.942+.874*k)));
  f.gem(q,tip,size,metal&&i%3?steel:husk,metal&&i%3?ice:foil,alpha,a);
  if(i%3===0)f.gleam(tip,size*2.138,paper,alpha*.881,spin);
  if(i%2)f.line(q,shift(q,.071*sin(a),-.273*(1-t)),size*.419,metal?sea:gilt,alpha*.729,0,.766);
 }
}

function shearing(f,at,s,t){
 const tip=at(s<0?'scytheL':'scytheR');
 const charge=pulse(t,.047,.224,.466,.587),swing=pulse(t,.273,.365,.458,.563);
 f.glow(tip,.826,gilt,charge*.632);
 f.gleam(tip,.504,paper,charge,3.874*t);
 if(swing<.005)return;
 // A gilded arc unwinds from the moving point, wide where the edge
 // first turned and tapering away again at the end of its sweep.
 const q=u=>shift(tip,s*(1.72*sin(1.882*u)+.568*u),3.7*u*u+1.228*u,-2.16*u);
 for(let i=0;i<15;i++){
  const u=i/15,v=(i+1)/15;
  const a=q(u),b=q(v);
  const upstroke=(p,k)=>shift(p,-s*.286*sin(PI*k),.883*sin(PI*k),.419*k);
  const c=upstroke(a,u),d=upstroke(b,v);
  const strength=swing*(1-u*u);
  f.light.quad(a,c,d,b,flame,.48*strength,.416*strength);
  f.line(a,b,.054,gilt,strength,.946*strength,.588);
  f.line(a,b,.019,paper,strength,.947*strength);
  f.line(c,d,.021,sea,.769*strength,.564*strength);
 }
}

function devour(f,at,b,e,t){
 const glow=pulse(t,.099,.321,.434,.572);
 for(const [s,id] of [[-1,'fangL'],[1,'fangR']]){
  const tooth=at(id);
  f.gleam(tooth,.367,paper,glow,s*2.317*t);
  f.line(tooth,shift(tooth,s*.173,1.219,-.415),.115,flame,.871*glow,0,.993);
 }
 // A dodged mark cannot feed the king. Only real victims who lost life
 // shed light, drawn into his retreating jaw as he springs back to G3.
 if(!(e.drain>0&&t>.475&&t<.954))return;
 const jaw=at('jaw'),u=(t-.475)/.479;
 for(const hit of e.hits||[]){
  if(!(hit.damage>0&&hit.at))continue;
  const start=shift(b.point(hit.at),0,.794);
  for(let i=0;i<3;i++){
   const k=smooth(.061*i,.861+.069*i,u),a=pulse(k,0,.113,.87,1);
   const path=v=>arc(lerp(start,jaw,v),i*2.094+v*5.313,.672*sin(v*PI),sin(v*PI)*1.196);
   let q=path(k);
   f.gleam(q,.19,foil,a,k*PI);
   for(let j=1;j<=7;j++){
    const p=path(Math.max(0,k-j*.054));
    f.line(q,p,.051,scarlet,a*(1-(j-1)/7),a*(1-j/7),.738);
    q=p;
   }
  }
 }
}

function strike(f,b,at,e,t,compact){
 if(!e.to||!e.tiles?.length)return;
 const s=e.actor==='left'?-1:e.actor==='right'?1:0;
 if(s)shearing(f,at,s,t);else devour(f,at,b,e,t);
 const target=shift(b.point(e.to),0,.083);
 const flash=pulse(t,.417,.462,.487,.676),u=clamp((t-.427)/.517);
 f.glow(target,1.914,s?gilt:flame,flash*.776,.823);
 f.ring(target,.281+u*1.912,.054*(1-u),s?foil:scarlet,flash*.921,31);
 // Paint each struck terrace at its own height. A pinned wheel actually
 // shortens this arc because the game supplies the final list of tiles.
 for(const [i,id] of e.tiles.entries()){
  const p=shift(b.point(id),0,.049);
  const w=pulse(t,.332,.451,.503,.696);
  if(s){
   const q=shift(p,-.446*s,.023,.163),r=shift(p,.446*s,.012,-.163);
   f.line(q,r,.126,flame,w,.864*w,.813);
   f.line(q,r,.036,foil,.916*w,.824*w);
  }else{
   const inward=unit(sub(target,p));
   const q=add(p,mul(inward,.399)),r=add(p,mul(inward,-.396));
   f.line(q,r,.116,scarlet,w,.293*w,.773);
   f.ring(p,.296+.133*w,.022,gilt,w,10);
  }
  if(i%2===0||!compact)thresh(f,p,u,compact?2:4,.631,.977);
 }
 thresh(f,target,u,compact?8:16,1.794,1.74);
}

function seal(f,p,part,open,a){
 const king=part==='boss',tone=king&&open?flame:sea;
 // The scythe terraces lie two risers below the lip of the dam.
 if(!king)p=shift(p,0,.581);
 const top=shift(p,0,king?.969:.589);
 f.ring(shift(p,0,.093),.381,.022,gilt,a,28);
 f.gem(shift(p,0,.115),top,king?.226:.149,king&&open?wine:steel,tone,a);
 f.gleam(top,king?.233:.179,foil,a);
 if(king)for(const d of [-1,1]){
  const base=shift(p,.164*d,.344);
  f.gem(base,shift(base,.172*d,.387),.079,husk,foil,a);
 }
}

function wounds(f,at,b,e,t,p,compact){
 for(const [id,s] of [['left',-1],['right',1]]){
  const u=p[id+'Break'];
  if(u>0&&u<1)thresh(f,shift(b.point(b.spawn[id]),s*.667,.961,.148),u,compact?12:26,1.881,2.284,true);
  const hurt=s<0?p.hurtLeft:p.hurtRight;
  if(hurt)f.glow(at(id),.941,scarlet,hurt*.811);
 }
 const heart=at('heart');
 if(p.hit)f.glow(heart,1.316,scarlet,p.hit*.971);
 if(e?.kind==='breach'||e?.order==='starve'){
  const tone=e.heroic==='expose'?sea:scarlet,flair=pulse(t,.067,.346,.434,.899);
  f.medallion(heart,.772+1.564*t,tone,flair,t*.53,side,up,12);
  f.glow(heart,1.642,tone,flair*.498);
  thresh(f,heart,smooth(.23,.951,t),compact?14:28,2.831,2.519);
 }
 if(p.feed){
  const jaw=at('jaw');
  f.glow(heart,1.211,gilt,p.feed*.676);
  for(let i=0;i<9;i++){
   const u=fract(t*1.142+i*.618);
   const q=arc(lerp(jaw,heart,u),3.438*u+i*2.398,.556*sin(PI*u),.223*sin(PI*u));
   f.gleam(q,.207,foil,p.feed*sin(PI*u),u*2.316);
  }
 }
}

export function harvest(art,b,model){
 const f=paintBox(art),at=model.anchor;
 f.light.mesh.name='The Gilded Hunger · harvest light';
 f.ink.mesh.name='The Gilded Hunger · flying chaff';
 function update(e,t,time,p,view){
  f.begin(view);
  if(p.enter<=.038||p.release>=.972){f.finish();return}
  const compact=art.u?.detailTier?.value<.5;
  const a=smooth(.179,.581,p.enter)*(1-smooth(.097,.733,p.release))*(1-p.section);
  const bright=a*(1-.921*p.fall),heat=p.phase===2;
  const glow=p.reduce?1:.891+.148*sin(time*3.47);
  for(const id of ['eyeL','eyeR']){
   const q=at(id);
   f.glow(q,.217,heat?scarlet:flame,bright*glow*(heat?.923:.578),.106);
   if(heat)f.line(q,shift(q,id==='eyeL'?-.401:.401,.11),.017,flame,bright*.813,0,.731);
  }
  f.glow(at('grain'),.341,gilt,bright*glow*.394);
  f.glow(at('heart'),.578,flame,a*p.open*.497);
  if(p.section>.172)for(const id of ['left','right','boss']){
   const alpha=smooth(.172,.826,p.section)*(id==='boss'?1:1-p[id+'Break']);
   seal(f,b.point(b.spawn[id]),id,p.open,alpha);
  }
  if(!p.reduce){
   if(p.attack)strike(f,b,at,e,t,compact);
   wounds(f,at,b,e,t,p,compact);
   if(p.fall>0&&p.fall<1)thresh(f,shift(at('muzzle'),0,-.674),smooth(.417,1,p.fall),compact?12:23,2.139,1.078);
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
