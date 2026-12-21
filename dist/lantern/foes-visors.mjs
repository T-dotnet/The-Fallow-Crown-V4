// One hinged visor per fighter. The socket, brow and cheek plate
// follow the same curve from the bridge of the nose to the temple pin.
import {DynamicDrawUsage} from '../shrine/vendor/three.module.min.js';
import {Forge,TAU,PI,sin,cos,mix,smooth,clamp,blend,tint,
 gold,gilt,brass,ENAMEL,METAL,SKIN,GLOW} from '../shrine/forge.mjs';
import {night,cream,bronze,sides,line,stud,enamel} from './foes-work.mjs';
import {maskSheet} from './foes-gilding.mjs';

function temple(s,slope){
 return (x,y,r=0)=>[s*x*.001,(y+slope*(x-52))*.001,(155-.0043*x*x+r)*.001];
}

function gaze(m,P,s,L,type,sheet){
 const mason=type==='mason',kite=type==='kite';
 const row=(y,d)=>line(14,t=>P(4+123*t,y,d));
 sheet.join(m,row(117,-4),row(145,0),'713831',SKIN);
 sheet.join(m,row(145,0),row(188,-7),'492333',SKIN);
 const centre=mason?52:kite?49:50;
 const orbit=(x,y,h)=>P(centre+x,147+y,h-.004*x*x-.006*y*y);
 const ring=(w,h,d,pinch=0)=>line(20,t=>{
  const a=t*TAU,u=cos(a),v=sin(a);
  return orbit(w*u,h*v*(1-pinch*Math.abs(u)),d);
 }).slice(1);
 const well=ring(41,20,1.7,.54),lash=ring(36,16.4,4.1,.45);
 const white=ring(32,13.8,5.3,.42),border=ring(14,13.2,7.6);
 const iris=ring(11.5,11.4,8.6),core=ring(7.3,7.6,9.7);
 const pupil=ring(6.1,kite?7.79:6.69,10.4),colour=mason?'b15f21':kite?'cb511e':'147888';
 m.join(well,lash,i=>i<10?'231321':'692e2b',SKIN);
 m.join(lash,white,'1d0e20',SKIN);
 m.join(white,border,i=>i<10?'ac7970':i<14?'e6ae90':'ffe7ba',SKIN);
 m.join(border,iris,'241424',ENAMEL);
 m.join(iris,core,i=>blend(colour,mason?'f8bf67':kite?'ffba4a':L.gem,
  (i%3?.38:.57)*(1-.87*sin((i+1)*TAU/20))),GLOW);
 m.join(core,pupil,tint(colour,.65),ENAMEL);
 m.fan(pupil,'0e0817',ENAMEL,orbit(0,0,11));
 const light=(x,y,r,c)=>m.quad(orbit(x-r,y,11.3),orbit(x,y+r,11.5),orbit(x+r,y,11.4),orbit(x,y-r,11.3),c,GLOW);
 light(-3*s,3.1,3.1,cream);light(5*s,-4.2,1.34,L.gem);
 // The lower lid sits above the eye at the corners, but disappears
 // into the skin under the cheek. Leave the tear duct free of the rim.
 const cut=(h,z)=>line(14,t=>orbit(38*(2*t-1),h*sin(PI*t)**.816-1,z));
 m.join(cut(-14,6.3),cut(-17.2,4.4),'e69b66',SKIN,false);
 m.join(cut(-17.2,4.4),cut(-20.6,2.7),'742e28',SKIN,false);
 m.join(cut(-20.6,2.7),cut(-25,-.7),'bc6248',SKIN,false);
}

// The upper lash sweeps over the protruding pupil, leaving only a small
// strip of warm skin visible when closed. A blink fits in the original draw.
function lids(m,slope,type,shut){
 for(const s of sides){
  const P=temple(s,slope),x=type==='mason'?52:type==='kite'?49:50;
  const strip=(height,offset,z)=>line(18,t=>{
   const u=39*(2*t-1),k=sin(PI*t)**.76;
   return P(x+u,147+height*k+offset,z-.004*u*u);
  });
  const h=shut?-15.9:type==='mason'?9.4:type==='kite'?11.2:10.4;
  const vein=strip(h,-1.8,12.8),lip=strip(h,2.2,13.4),rim=strip(h,3.7,13.3);
  const fold=strip(18,4,12.6),curve=strip(.62*h+6,4,13.9);
  m.join(strip(29,6,-1),fold,'472024',SKIN,false);
  m.join(fold,curve,type==='duelist'?'9a4e37':'823f2a',SKIN,false);
  m.join(curve,rim,type==='duelist'?'cb7852':'a45837',SKIN,false);
  m.join(rim,lip,'ffc683',SKIN,false);
  m.join(lip,vein,'240f18',SKIN,false);
 }
}
function expression(head,offset,slope,type){
 const {position}=head.geometry.attributes;
 const open=position.array.slice(offset),down=new Forge();
 lids(down,slope,type,true);
 position.setUsage(DynamicDrawUsage);
 let last=0;
 return ({t,wind,hit,fall,guard,reduce})=>{
  const at=(t+(type==='kite'?.846:type==='duelist'?1.321:0))%4.73;
  const blink=reduce?0:smooth(3.121,3.184,at)*(1-smooth(3.206,3.31,at));
  const amount=clamp(Math.max(blink,smooth(.57,.95,fall),hit*.86,.121*guard,.112*wind));
  if(amount===last)return;
  last=amount;
  for(let j=1;j<open.length;j+=3)position.array[offset+j]=mix(open[j],down.pos[j],amount);
  position.clearUpdateRanges();position.addUpdateRange(offset,open.length);position.needsUpdate=true;
 };
}

function guard(m,P,L,type,sheet){
 const mason=type==='mason',cold=type==='duelist';
 // The ice guard sweeps up to the temple. The mason's plate is
 // square-cut, with the lightning guard split into a bird's three barbs.
 const top=x=>122-6*sin((x-13)*PI/86)+12*smooth(75,136,x);
 const foot=x=>mason?59+.116*x:cold?43+.379*x:36+.344*x+11*cos(.197*x);
 const band=(k,z,offset=0)=>line(14,t=>{
  const x=7+128*t;
  return P(x,mix(foot(x),top(x),k)+offset,z+6*sin(t*PI)-.0014*(x-48)**2);
 });
 const rim=cold?'dcf5f2':gilt,shadow=cold?'3a6388':'8a351c';
 const roof=band(1,8),sole=band(0,-5);
 m.join(band(1,-18,3),roof,night,ENAMEL,false);
 m.join(roof,band(1,12,-4),rim,METAL,false);
 m.join(band(1,12,-4),band(1,9,-7),shadow,METAL,false);
 const mid=band(.483,10);
 sheet.join(m,band(1,9,-7),mid,L.body,ENAMEL);
 sheet.join(m,mid,band(0,1,8),L.coat,ENAMEL);
 m.join(band(0,1,8),band(0,4,4),rim,METAL,false);
 m.join(band(0,4,4),sole,shadow,METAL,false);
 m.join(sole,band(0,-28,4),night,ENAMEL,false);
 const angle=(x,y)=>P(x,top(x)+y,18-.001*(x-59)**2);
 stud(m,angle(51,-16),.006,.01,L.gem,true);
 // Every lower scale overlaps the next. A leather-backed gorget bridges
 // the gap down to the muffler as the fighter raises his head.
 m.join(band(0,-8,9),band(0,-27,-43),L.coat,ENAMEL,false);
 for(let j=0;j<(mason?4:cold?2:3);j++){
  const x=10+j*(mason?21:20),y=foot(x)+5;
  const q=(u,v,r)=>P(x+u,y+v,r);
  const point=cold?-16-j*2:mason?-36+j*4:-19+j*2;
  const a=q(-10,4,-5),b=q(12,6,-4),c=q(9,point+6,-14),d=q(-9,point+7,-14);
  const inset=q(0,point*.29,5);
  enamel(m,[a,b,c,q(0,point,-13),d],inset,mason?bronze:L.coat,mason?gold:L.trim);
  m.tri(a,inset,q(-6,point+6,-10),mason?gilt:L.metal,METAL);
 }
 // A broad ridge catches light above the eyes. Leave a dark return on
 // the underside and a projecting point above the split temple guards.
 const rise=x=>173+8*sin(PI*(x-14)/114)+(mason?1:6)*smooth(61,129,x);
 const upper=(k,z)=>line(14,t=>{
  const x=4+133*t;
  return P(x,rise(x)+k*(.713+.29*sin(PI*t)),z+7*sin(PI*t)-.001*(x-66)**2);
 });
 m.join(upper(-6,-7),upper(-7,13),night,ENAMEL,false);
 m.join(upper(-7,13),upper(-3,20),shadow,METAL,false);
 m.join(upper(-3,20),upper(3,19),rim,METAL,false);
 m.join(upper(3,19),upper(17,9),i=>i%3?L.metal:rim,METAL,false);
 m.join(upper(17,9),upper(26,-10),L.coat,ENAMEL,false);
 for(let i=0;i<6;i++){
  const x=22+i*17;
  m.tri(P(x,rise(x)+5,23),P(x+6,rise(x)+13,22),P(x+13,rise(x)+6,25),L.coat,ENAMEL);
 }
}
function nose(m,L,type){
 const cold=type==='duelist',kite=type==='kite';
 const cut=cold?[
  [212,2,151,165],[190,18,147,182],[159,10,153,180],[126,12,155,189],
  [105,23,155,195],[87,13,155,184],[76,2,153,168]
 ]:kite?[
  [217,2,151,166],[191,22,147,179],[152,11,150,184],[121,23,155,208],
  [100,32,156,228],[71,20,164,229],[38,6,186,218],[27,1,202,207]
 ]:[
  [210,13,147,165],[189,24,147,181],[157,13,153,183],[124,16,157,193],
  [101,27,156,196],[91,25,157,188],[85,15,164,184]
 ];
 for(const s of sides){
  const web=(k,h)=>cut.map(([y,w,z,d])=>[s*w*k*.001,y*.001,(mix(d,z,k)+h)*.001]);
  m.join(web(0,2),web(.119,3),cold?cream:gilt,METAL,false);
  m.join(web(.119,3),web(.79,5),i=>i%3?L.trim:L.metal,METAL,false);
  m.join(web(.79,5),web(1,0),cold?'577a96':'9d461b',METAL,false);
  m.join(web(1,0),web(1,-25),L.coat,ENAMEL,false);
  if(kite){
   const p=(x,y,z)=>[s*x,y,z];
   m.tri(p(.016,.104,.204),p(.027,.094,.177),p(.015,.084,.205),night,ENAMEL);
  }
 }
 const [y,w,z,d]=cut.at(-1);
 m.tri([-w*.001,y*.001,z*.001],[0,y*.001,(d+2)*.001],[w*.001,y*.001,z*.001],brass,METAL);
}
// The helmet rivets are fixed to a pin. From an oblique camera the
// side medallions cover the seam between cheek plates and neck leathers.
function hinge(m,L,s,type){
 const q=(u,v,z)=>[s*(.141+z+.28*u),.144+v,.038-u];
 const disc=(r,z)=>line(16,t=>q(r*cos(TAU*t),r*sin(TAU*t),z));
 m.join(disc(.059,-.029),disc(.059,0),L.coat,ENAMEL,false);
 m.join(disc(.059,0),disc(.052,.006),L.trim,METAL,false);
 m.join(disc(.052,.006),disc(.04,.008),L.metal,METAL,false);
 m.fan(disc(.04,.008).slice(1),L.coat,ENAMEL,q(0,0,.011));
 const ray=(k,r,z=.013)=>q(r*sin(k*PI/4),r*cos(k*PI/4),z);
 for(let i=0;i<8;i++)m.tri(ray(i-.61,.012),ray(i,i%2?.031:.044),ray(i+.61,.012),L.trim,METAL);
 enamel(m,[ray(0,.021),ray(2,.017),ray(4,.021),ray(6,.017)],q(0,0,.024),L.gem,gold);
 for(let j=0;j<3;j++){
  const y=-.018-j*.036,z=-.01-.006*j;
  const tip=type==='mason'?-.066:-.084;
  enamel(m,[q(-.051,y,z),q(.053,y,z),q(.066,y-.054,z),q(.035,y+tip,z),q(-.034,y-.061,z)],
   q(.013,y-.037,z+.014),j===1?L.metal:L.body,L.trim);
 }
}
export function visor(r,body,paint,type,L,helmet){
 const slope=type==='mason'?.064:type==='kite'?.209:.133;
 const sheet=maskSheet(paint,type,L,slope);
 let offset;
 const head=r.part(body,'Visor',[0,.451,0],m=>{
  helmet(m,type,L);
  for(const s of sides){
   const P=temple(s,slope);
   gaze(m,P,s,L,type,sheet);
   guard(m,P,L,type,sheet);
   hinge(m,L,s,type);
  }
  m.lathe([0,0,.101],[[.016,.041,.024],[.051,.072,.043],[.096,.072,.046]],L.coat,ENAMEL,12);
  const rim=(y,w,z)=>[[0,y+.009,z+.005],[-w,y,z],[0,y-.016,z+.003],[w,y,z]];
  enamel(m,rim(.075,.023,.161),[0,.074,.175],L.coat,L.trim);
  nose(m,L,type);
  offset=m.pos.length;lids(m,slope,type,false);
 },sheet.material);
 return {head,blink:expression(head,offset,slope,type)};
}
