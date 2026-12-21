// Painted faces for the animals of the nine district watches. The eyes
// and underjaw remain separate parts on the Thornback's articulated rig.
import {TAU,cos,sin,smooth,unit,cross,sub,normal,tint,blend,shift,lerp,gold,gilt,brass,FUR,
 LEATHER,ENAMEL,GLOW,METAL} from '../shrine/forge.mjs';
import {nosePad,nostril,mandible} from '../shrine/beast-carving.mjs';
import {bezel,sides} from '../v2/glassfen/foes-craft.mjs';

const black='140f1a',umber='35202a',cream='fff2c4';
const circle=(n,fn)=>Array.from({length:n},(_,i)=>fn(TAU*i/n,i));
const brow=.062;

// The width of a jowl and the rise of the nasal bridge are independent
// of the breadth of the whole skull. The woolly rams have convex bridges.
const profiles={
 feast:  {jaw:1.17,pad:.078,rise:-.004,iris:'e07022',blaze:'d77a23'},
 witness:{jaw:.984,pad:.072,rise:.004,iris:'cb873d',blaze:'302231'},
 dye:    {jaw:.918,pad:.064,rise:.002,iris:'329eab',blaze:'5751ae'},
 cistern:{jaw:.986,pad:.075,rise:.034,iris:'d08a36',blaze:'eac18b'},
 glass:  {jaw:.937,pad:.069,rise:-.006,iris:'71b4df',blaze:'7a98b0'},
 hospice:{jaw:1.04,pad:.079,rise:.004,iris:'9c4723',blaze:'edcfad'},
 courier:{jaw:.811,pad:.065,rise:-.003,iris:'b76d27',blaze:'ffdf96'},
 salvage:{jaw:1.07,pad:.082,rise:.031,iris:'e3b555',blaze:'c49357'},
 toll:   {jaw:1.14,pad:.086,rise:-.01,iris:'c55022',blaze:'391c21'}
};

// A long nasal bridge for the messenger, full jowls on the pageant lion
// and a Roman nose on the rams. Shade the fur over the bend of the cheek.
function pelt(m,id,[fur,chin,width,nose],ram){
 const {jaw,rise,blaze}=profiles[id];
 const stop=nose-(id==='courier'?.121:.091),n=20;
 const shape=[
  [-.122,.098,.085,-.049],[-.051,.158,.157,-.106],[.025,.179,.187,-.128],
  [.098,.183,.174,-.129],[.152,.165,.135,-.113],[.194,.129,.104+rise*.43,-.102],
  [.221,.104*(.66+.34*jaw),.069+rise*.81,-.094],[stop,.093*jaw,.047+rise,-.088],
  [nose-.039,.085*jaw,.022+rise*.87,-.083],
  [nose-.009,.078*jaw,.014+rise*.35,-.079],[nose+.012,.056*jaw,-.007,-.066]
 ];
 const rows=shape.map(([z,r,y,b],j)=>circle(n,a=>{
  const x=sin(a),v=cos(a);
  const p=[r*width*x,(y+b)*.5+(y-b)*v*.5,z];
  const mask=smooth(3,8,j)*(.39+.61*smooth(.72,.19,v));
  const bridge=smooth(3,6,j)*smooth(.58,.988,v)*(ram?.94:.83);
  const base=blend(blend(fur,chin,mask),blaze,bridge);
  return {p,col:tint(base,.885+.13*v+.073*cos(a*7+.81*j)+.037*sin(a*5-.36*j))};
 }));
 for(const [j,row] of rows.entries())for(const [i,v] of row.entries()){
  const around=sub(row[(i+1)%n].p,row[(i+n-1)%n].p);
  const along=sub((rows[j+1]||row)[i].p,(rows[j-1]||row)[i].p);
  v.n=unit(cross(along,around));
 }
 for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
  const k=(i+1)%n,r=rows[j-1],q=rows[j];
  for(const v of [r[i],q[i],q[k],r[i],q[k],r[k]])m.v(v.p,v.n,v.col,FUR);
  // Break the edge of the blaze into short strokes along the bridge.
  // Follow individual facets so the hairs lie flat on a convex ram nose.
  if(j>=6&&j<10&&(i<4||i>=n-4)){
   const s=i<4?1:-1;
   const stroke=(t,u)=>{
    const a=r[i],b=t>u?q[i]:r[k],c=q[k];
    const point=a.p.map((x,h)=>x*(1-Math.max(t,u))+b.p[h]*Math.abs(t-u)+c.p[h]*Math.min(t,u));
    return point.map((x,h)=>x+.0011*b.n[h]);
   };
   const u=.5+.14*cos(i+j*8),light=.94+.247*cos(i*2.7-.814*j);
   m.tri(stroke(.92,u-.102),stroke(.72,u+.126),stroke(.057,u+s*.291),tint(q[i].col,light),FUR);
  }
 }
 m.fan(rows[0].map(v=>v.p),fur,FUR);
 m.fan(rows.at(-1).map(v=>v.p).reverse(),chin,FUR);
}

function noseLeather(m,id,[fur,chin,width,nose],ram){
 const w=width*profiles[id].pad,h=ram?.032:.042;
 const at=(x,y,d=0)=>[w*x,(ram?-.026:-.014)+y*h,nose+.037-.019*x*x+.006*y+d];
 const row=circle(20,a=>{
  const v=sin(a);
  return ram?at(cos(a)*(.944+.218*v),v-.124*cos(4*a)):at(cos(a)*(.846+.389*v),v-.06*cos(4*a));
 });
 const base=ram?blend('aa6454',chin,.24):id==='glass'?'252536':umber;
 const roll=row.map(([x,y,z])=>[x*1.053,y+.004,z-.007]);
 m.join(roll.map(p=>shift(p,0,-.002,-.034)),roll,i=>i<10?ram?fur:tint(base,1.4):black,ram?FUR:LEATHER);
 m.join(roll,row,i=>i<10?blend(base,'f9c79b',.32):tint(base,.8),LEATHER);
 nosePad(m,row,base,at(0,.17,.005));
 for(const s of sides){
  const cut=(u,v,d)=>at(s*((ram?.526:.444)+u/w),.073+(v+(ram?.861:.447)*u)/h,d);
  nostril(m,cut,w*(ram?.221:.244),ram?.008:.0105,ram?'bd7262':'654451');
  // The upper plane is wet. The short fur on the lip meets a dry cleft,
  // lengthening into a distinct split on the rams.
  m.tri(at(.085*s,.838,.002),at(.635*s,.755,.001),at(.212*s,.726,.006),ram?'ffd5aa':'b2877d',LEATHER);
  m.tri(at(.021*s,.179,.008),at(.123*s,-.751,.007),at(0,-1.08,.006),black,LEATHER);
  const a=at(.112*s,-.79,.005),b=at(.71*s,-.667,.001),tip=at(.039*s,ram?-1.897:-1.58,-.004);
  m.tri(a,b,tip,ram?blend(fur,chin,.7):tint(chin,.76),FUR);
  m.tri(a,tip,at(0,-.912,.005),umber,LEATHER);
 }
}

function jowl(m,s,id,[fur,chin,width,nose],ram){
 // Scalloped lip over the outside of the lower jaw. The light rolls down
 // over the cheek, into a fine dark mouth line just above each canine.
 const cheek=[
  [.125,.154,-.028,-.075],[.171,.142,-.013,-.065],[.215,.107,.008,-.073],
  [.247,.095,.008,-.093],[nose-.044,.09,.002,-.104],
  [nose-.017,.082,-.016,-.097],[nose+.01,.057,-.029,-.081],
  [nose+.021,.005,-.031,-.076]
 ];
 const {jaw}=profiles[id];
 const path=(t,w)=>cheek.map(([z,x,top,lip],i)=>{
  const k=1+(jaw-1)*smooth(1,4,i);
  const line=lip+.009*(ram?1:0)*smooth(2,5,i)-.056*(jaw-1)*smooth(2,4,i);
  return [s*width*x*k*w,top+(line-top)*t,z];
 });
 const top=path(0,.857),ridge=path(.394,1.064),low=path(.859,.966);
 const lip=path(1,.907),hem=path(1.091,.783);
 const tone=i=>blend(fur,chin,smooth(.4,3.8,i));
 m.join(top,ridge,tone,FUR,false);
 m.join(ridge,low,i=>tint(tone(i),.916),FUR,false);
 m.join(low,lip,i=>tint(tone(i),.703),FUR,false);
 m.join(lip,hem,black,LEATHER,false);
 if(!ram){
  const base=shift(lip[3],0,.018,.006);
  m.tube([base,shift(base,.007*s,-.034,-.001),shift(base,.003*s,-.055,-.014)],
   [.014,.009,.001],cream,ENAMEL,6);
  // Trace the rows of whisker follicles over the actual folds of the lip.
  // White guard hairs turn away from the dark stubble along the cheek.
  const pad=(j,u,v)=>shift(lerp(lerp(ridge[j],ridge[j+1],u),lerp(low[j],low[j+1],u),v),s*.0017,0,.0016);
  for(let i=0;i<9;i++){
   const j=3+i%3,v=.105+.314*Math.floor(i/3),u=.53+.226*sin(i*2.71);
   const q=pad(j,u,v);
   m.tri(pad(j,u-.17,v),pad(j,u+.09,v+.144),pad(j,u+.164,v-.086),blend(umber,fur,.181),FUR);
   if(i%2===0){
    const bend=shift(q,s*(.04+.005*j),-.001+.003*sin(i),-.018);
    const tip=shift(bend,s*(.045+.016*cos(i)),.009-.0032*i,-.04-.01*sin(i));
    const next=shift(bend,0,-.0017);
    m.quad(q,bend,next,shift(q,0,-.0023),tint(chin,1.09),FUR);
    m.tri(bend,tip,next,cream,FUR);
   }
  }
 }
}

// The shared eye surface tilts up towards the temple. Both the stationary
// dark lid and the moving painted iris use this same tangent frame.
function orbit(s,w,level,ram){
 return (x,y,h=0)=>{
  const d=h-1.411*x*x;
  return [s*(.108*w+.721*x+.693*d),level+y+(ram?.123:.222)*x,.22-.693*x+.721*d];
 };
}
function lens(at,w,h,depth,tilt=0){
 return circle(16,a=>{
  const u=cos(a),v=sin(a);
  return at(w*u,h*v*(1-tilt*Math.abs(u)),depth);
 });
}

export function faceEyes(m,id,coat,ram){
 const {iris}=profiles[id];
 const cold=id==='glass'||id==='dye';
 const lower=blend(iris,cold?'bcfffd':'ffdf85',.647);
 for(const s of sides){
  const at=orbit(s,coat[2],0,ram),w=ram?.03:.023;
  const edge=lens(at,.046,.0227,.012,.394);
  const limbus=lens(at,w+.002,.0208,.014),light=lens(at,w,.0188,.0158);
  // Broad, horizontal pupils for the rams. Round hound pupils turn
  // towards the light, with the upper iris shaded by the stationary lid.
  const square=x=>Math.sign(x)*Math.pow(Math.abs(x),.69);
  const pupil=ram?circle(16,a=>at(.0176*square(cos(a)),.0057*square(sin(a)),.019)):
   lens(at,.0128,.014,.019);
  m.join(edge,limbus,i=>i<8?'43242b':cold?'79929c':'94604e',ENAMEL);
  m.join(limbus,light,black,ENAMEL);
  for(let i=0;i<16;i++){
   const j=(i+1)%16,n=normal(light[i],light[j],pupil[j]);
   const rim=tint(iris,i<8?.54:.73),centre=i<8?tint(iris,.81):lower;
   for(const p of [light[i],light[j],pupil[j],light[i],pupil[j],pupil[i]])
    m.v(p,n,p===light[i]||p===light[j]?rim:centre,ENAMEL);
   if(i>8&&i<15){
    const cut=(k,t)=>shift(lerp(lerp(pupil[i],pupil[j],k),lerp(light[i],light[j],k),t),.0005*s,0,.0005);
    m.tri(cut(.126,.27),cut(.601,.08),cut(.68,.917),lower,i===13?GLOW:ENAMEL);
   }
  }
  m.fan(pupil,black,FUR,at(0,0,.02));
  const x=-.007*s;
  m.quad(at(x-.005,.008,.021),at(x,.014,.022),at(x+.006,.01,.022),at(x,.004,.022),cream,GLOW);
  m.tri(at(-x,.002,.022),at(-x+.003,.004,.022),at(-x+.002,.001,.022),cream,GLOW);
 }
}

export function faceJaw(m,id,[,chin,width,nose],ram){
 const reach=nose-.057;
 width*=1+(profiles[id].jaw-1)*.671;
 mandible(m,.091*width,reach,chin,ram?.86:.718);
 for(const s of sides){
  const p=(x,y,z)=>[s*x*width,y,z*reach];
  // Split along the short diagonal at the hinge. The broad pageant jaw
  // turns too far here for one shared surface normal.
  const a=p(.059,.07,.114),b=p(.087,.058,.275),c=p(.081,.004,.653),d=p(.085,-.022,.196);
  m.tri(a,b,d,umber,LEATHER);
  m.tri(b,c,d,umber,LEATHER);
  if(ram){
   for(let i=0;i<4;i++){
    const k=i*.016,tip=p(.009+k,-.128+.012*i,.642-.052*i);
    const root=p(.008+k,-.03,.945-i*.064),ridge=p(k+.019,-.063,.847-.042*i);
    m.tri(root,tip,ridge,chin,FUR);
    m.tri(ridge,tip,p(.026+k,-.025,.875-i*.068),tint(chin,.639),FUR);
    const tuft=p(.003+k,-.096+.011*i,.81-.042*i);
    const fold=p(.022+k,-.057,.884-.047*i);
    m.tri(root,tuft,fold,tint(chin,1.155+.12*sin(i)),FUR);
    m.tri(tuft,fold,ridge,tint(chin,.73),FUR);
   }
  }else{
   const fang=p(.057,.012,.874);
   m.rod(fang,shift(fang,s*.01,.037,.009),.012,0,cream,ENAMEL,6);
  }
 }
}

function brows(m,s,[field,shade,trim],[fur,chin,width],ram){
 const at=orbit(s,width,brow,ram);
 const lid=lens(at,.062,.037,.002,.381);
 m.fan(lid,black,FUR,at(0,0,.009));
 const fade=lens(at,.076,.045,-.009,.2);
 m.join(lid,fade,i=>i<8?tint(fur,.596):blend(fur,chin,.518),FUR);
 for(let i=0;i<4;i++){
  const p=i*.013;
  m.tri(at(-.027+p,-.036,.006),at(-.018+p,-.031,.007),
   at(-.011+2*p,-.048-.004*cos(i),-.002),i%2?chin:fur,FUR);
 }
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
 noseLeather(m,id,coat,ram);
 for(const s of sides){
  jowl(m,s,id,coat,ram);
  brows(m,s,colors,coat,ram);
  cheek(m,s,id,colors,coat,ram);
 }
}
export const eyeHeight=brow;
