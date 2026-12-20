// Painted faces for the animals of the nine district watches. The eyes
// and underjaw remain separate parts on the Thornback's articulated rig.
import {TAU,cos,sin,unit,cross,sub,tint,blend,shift,lerp,gold,gilt,brass,FUR,
 LEATHER,ENAMEL,GLOW,METAL} from '../shrine/forge.mjs';
import {nosePad,nostril,mandible} from '../shrine/beast-carving.mjs';
import {bezel,sides} from '../v2/glassfen/foes-craft.mjs';

const black='140f1a',umber='35202a',cream='fff2c4';
const circle=(n,fn)=>Array.from({length:n},(_,i)=>fn(TAU*i/n,i));
const brow=.062;

// A long nasal bridge for the messenger, full jowls on the pageant lion
// and a Roman nose on the rams. Shade the fur over the bend of the cheek.
function pelt(m,id,[fur,chin,width,nose],ram){
 const long=id==='courier',lion=id==='feast';
 const stop=nose-(long?.121:.091),breadth=long?.81:lion?1.19:1;
 const shape=[
  [-.122,.098,.085,-.049],[-.051,.158,.157,-.106],[.025,.179,.187,-.128],
  [.098,.183,.174,-.129],[.152,.165,.135,-.113],[.194,.129,.104,-.102],
  [.221,.104,.069,-.094],[stop,.093*breadth,ram?.064:.047,-.088],
  [nose-.039,.085*breadth,ram?.043:.022,-.083],
  [nose-.009,.078*breadth,.014,-.079],[nose+.012,.056*breadth,-.007,-.066]
 ];
 const rows=shape.map(([z,r,y,b],j)=>circle(16,a=>{
  const x=sin(a),v=cos(a);
  const p=[r*width*x,(y+b)*.5+(y-b)*v*.5,z];
  const mask=j<4?.062:j<6?v<-.34?.63:.11:j===6?v<.29?.86:.25:v<.56?.968:.666;
  return {p,col:tint(blend(fur,chin,mask),.899+.145*v+.095*sin(a*4+.82))};
 }));
 for(const [j,row] of rows.entries())for(const [i,v] of row.entries()){
  const around=sub(row[(i+1)%16].p,row[(i+15)%16].p);
  const along=sub((rows[j+1]||row)[i].p,(rows[j-1]||row)[i].p);
  v.n=unit(cross(along,around));
 }
 for(let j=1;j<rows.length;j++)for(let i=0;i<16;i++){
  const k=(i+1)%16,r=rows[j-1],q=rows[j];
  for(const v of [r[i],q[i],q[k],r[i],q[k],r[k]])m.v(v.p,v.n,v.col,FUR);
 }
 m.fan(rows[0].map(v=>v.p),fur,FUR);
 m.fan(rows.at(-1).map(v=>v.p).reverse(),chin,FUR);
}

function noseLeather(m,[,,width,nose],ram){
 const w=width*(ram?.08:.07);
 const at=(x,y,d=0)=>[w*x,-.016+y*.042,nose+.038-.017*x*x+.007*y+d];
 const row=circle(14,a=>{
  const v=sin(a);
  return at(cos(a)*(.846+.416*v),v-.071*cos(4*a));
 });
 m.join(row.map(p=>shift(p,0,-.001,-.047)),row,i=>i<7?'493139':black,LEATHER);
 nosePad(m,row,umber,at(0,.17,.005));
 for(const s of sides){
  const cut=(u,v,d)=>at(s*(.431+u/w),.139+(v+.441*u)/.042,d);
  nostril(m,cut,.016,.008,'674754');
  m.tri(at(.034*s,.027,.009),at(.44*s,-.87,.003),at(0,-.972,.005),black,LEATHER);
  m.tri(at(.088*s,.835,.001),at(.625*s,.745,.001),at(.212*s,.719,.005),'bc8474',LEATHER);
 }
}

function jowl(m,s,[fur,chin,width,nose],ram,slim){
 // Scalloped lip over the outside of the lower jaw. The light rolls down
 // over the cheek, into a fine dark mouth line just above each canine.
 const cheek=[
  [.125,.154,-.028,-.075],[.171,.142,-.013,-.065],[.215,.107,.008,-.073],
  [.247,.095,.008,-.093],[nose-.044,.09,.002,-.104],
  [nose-.017,.082,-.016,-.097],[nose+.01,.057,-.029,-.081],
  [nose+.021,.005,-.031,-.076]
 ];
 const path=(t,w)=>cheek.map(([z,x,top,lip],i)=>{
  const k=slim&&i>2?.83:1;
  return [s*width*x*k*w,top+(lip-top)*t,z];
 });
 const top=path(0,.857),ridge=path(.394,1.064),low=path(.859,.966);
 const lip=path(1,.907),hem=path(1.091,.783);
 const tone=i=>blend(fur,chin,Math.min(1,i*.316));
 m.join(top,ridge,tone,FUR,false);
 m.join(ridge,low,i=>tint(tone(i),.916),FUR,false);
 m.join(low,lip,i=>tint(tone(i),.703),FUR,false);
 m.join(lip,hem,black,LEATHER,false);
 if(!ram){
  const base=shift(lip[3],0,.018,.006);
  m.tube([base,shift(base,.007*s,-.034,-.001),shift(base,.003*s,-.055,-.014)],
   [.014,.009,.001],cream,ENAMEL,6);
  for(let i=0;i<3;i++){
   const q=lerp(ridge[3],ridge[5],.18+i*.287);
   m.tri(shift(q,.003*s,-.004),shift(q,.005*s,-.012,.006),
    shift(q,.014*s,-.014,-.028),tint(fur,.716),FUR);
  }
 }
}

// The shared eye surface tilts up towards the temple. Both the stationary
// dark lid and the moving painted iris use this same tangent frame.
function orbit(s,w,level){
 return (x,y,h=0)=>{
  const d=h-1.411*x*x;
  return [s*(.108*w+.721*x+.693*d),level+y+.247*x,.22-.693*x+.721*d];
 };
}
function lens(at,w,h,depth,tilt=0){
 return circle(12,a=>{
  const u=cos(a),v=sin(a);
  return at(w*u,h*v*(1-tilt*Math.abs(u)),depth);
 });
}

export function faceEyes(m,id,colors,coat){
 const cold=id==='glass'||id==='dye';
 for(const s of sides){
  const at=orbit(s,coat[2],0);
  const edge=lens(at,.045,.022,.012,.478);
  const iris=lens(at,.022,.021,.014);
  const pupil=lens(at,.011,.016,.017);
  m.join(edge,iris,i=>i<6?'69302a':cold?'6994ae':'c25e13',ENAMEL);
  m.join(iris,pupil,i=>i<6?colors[2]:cold?'c5fcf7':'ffdb60',GLOW);
  m.fan(pupil,black,FUR,at(0,0,.019));
  const x=-.007*s;
  m.quad(at(x-.004,.01,.021),at(x,.015,.022),at(x+.005,.01,.022),at(x,.005,.022),cream,GLOW);
 }
}

export function faceJaw(m,[,chin,width,nose],ram){
 const reach=nose-.057;
 mandible(m,.091*width,reach,chin,ram?.86:.718);
 for(const s of sides){
  const p=(x,y,z)=>[s*x*width,y,z*reach];
  m.quad(p(.059,.07,.114),p(.087,.058,.275),p(.081,.004,.653),p(.085,-.022,.196),umber,LEATHER);
  if(ram){
   for(let i=0;i<4;i++){
    const k=i*.016,tip=p(.009+k,-.128+.012*i,.642-.052*i);
    const root=p(.008+k,-.03,.945-i*.064),ridge=p(k+.019,-.063,.847-.042*i);
    m.tri(root,tip,ridge,chin,FUR);
    m.tri(ridge,tip,p(.026+k,-.025,.875-i*.068),tint(chin,.639),FUR);
   }
  }else{
   const fang=p(.057,.012,.874);
   m.rod(fang,shift(fang,s*.01,.037,.009),.012,0,cream,ENAMEL,6);
  }
 }
}

function brows(m,s,[field,shade,trim],width,ram){
 const at=orbit(s,width,brow);
 m.fan(lens(at,.065,.038,.002,.381),black,FUR,at(0,0,.009));
 const rim=[at(-.053,-.002,.008),at(-.027,.022,.012),at(.018,.028,.01),
  at(.058,.017,.006),at(.099,.022,-.008)];
 const top=[at(-.045,.057,-.021),at(.017,.077,-.022),at(.097,.063,-.047)];
 const ridge=at(.012,.056,.011);
 bezel(m,[...rim,...top.reverse()],ridge,ram?shade:field,gold);
 m.tube(rim,[.003,.009,.008,.011,.002],gilt,METAL,5);
 const low=[at(-.052,-.003,.005),at(-.019,-.027,.009),at(.021,-.029,.009),at(.063,.001,.003)];
 m.tube(low,[.002,.006,.006,.002],brass,METAL,4);
 m.tri(at(-.021,.043,.012),at(.012,.048,.017),at(.071,.043,.001),trim,ENAMEL);
}

// Swept cheek plates protect the jaw without obscuring its hinge. Each
// ridge ends in a split point over the guard hairs, behind the eye.
function cheek(m,s,id,[field,shade,trim],[fur,chin,width],ram){
 const p=(x,y,z)=>[x*s*width,y,z];
 const from=p(.095,.021,.229);
 const high=p(.165,.051,.164),end=p(.201,.043,.061);
 const low=p(.149,-.084,.116),fold=p(.138,-.057,.173);
 const peak=p(.184,-.006,.146);
 bezel(m,[from,high,end,low,fold],peak,shade,gold);
 const flare=id==='courier'||id==='witness';
 const n=ram?2:flare?4:3;
 for(let i=0;i<n;i++){
  const t=i/n;
  const tip=p(.21+.023*t,.049-.128*t,(flare?-.035:.02)-.038*t);
  const a=lerp(high,fold,t),b=lerp(high,fold,t+.995/n);
  const k=p(.201,.011-.083*t,.092);
  m.tri(a,k,tip,flare&&i===0?cream:trim,ENAMEL);
  m.tri(k,b,tip,i%2?shade:field,ENAMEL);
  m.tri(a,b,k,field,ENAMEL);
 }
 const light=blend(fur,chin,.561);
 for(let i=0;i<(ram?3:8);i++){
  const t=i/8,z=.179-.046*t;
  const a=p(.119+.054*t,-.022-.042*t,z);
  const q=p(.171+.033*t,-.069-.007*t,z-.049);
  const b=p(.197+.022*sin(4*i),-.081-.083*t,z-.129-.052*t);
  m.tri(a,q,b,i%2?fur:light,FUR);
  m.tri(a,b,shift(q,0,-.024,-.008),tint(fur,.673),FUR);
 }
}

export function animalFace(m,id,colors,coat,ram){
 pelt(m,id,coat,ram);
 noseLeather(m,coat,ram);
 for(const s of sides){
  jowl(m,s,coat,ram,id==='courier');
  brows(m,s,colors,coat[2],ram);
  cheek(m,s,id,colors,coat,ram);
 }
}
export const eyeHeight=brow;
