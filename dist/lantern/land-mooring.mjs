// Ferry Steps at dusk. A shallow-draft river boat with two laced sails,
// a carved bird at each end of the gunwale and a lamp house on the deck.
import {PI,TAU,zero,sin,cos,arc,shift,smooth,mix,tint,METAL,GLAZE,LEAF,
 CLOTH,GLOW,WOOD,gold,gilt,brass,ink,ivory} from '../shrine/forge.mjs';
import {strut,star,stamp,rush,lily} from '../shrine/road-craft.mjs';
import {banks} from './land-tools.mjs';
import {neighbour} from './land-neighbours.mjs';

const teal='126163',rose='b12421',oak='6b3827',dark='13303c',light='ffbd5f';
const sides=[-1,1],mast=-.82,wake=-6.85,deck=.878;
function lamp(m,p,size){
 stamp(m,p,0,size,t=>{
  t.lathe(zero,[[-.311,.011],[-.178,.106],[-.126,.152],[.123,.151],[.203,.108],[.26,.033]],
   i=>i===2?ink:gold,METAL,8);
  t.lathe(zero,[[-.146,.138],[-.069,.18],[.096,.178],[.141,.14]],i=>i===1?'ffce73':'ff7625',GLOW,8);
  for(let i=0;i<4;i++)strut(t,arc(zero,i*PI/2,.176,-.126),arc(zero,i*PI/2,.172,.139),.016,brass);
 });
}

// Sample the billow for both the cloth and the sewn sun. A flat applied
// emblem would disappear behind the middle of the curved sail.
function canvas(m,side){
 const main=side>0,w=main?4.862:3.539,h=main?4.373:3.295;
 const fabric=main?rose:teal;
 const P=(u,v,d=0)=>[side*(.129+u*w*(1-.963*v)),v*h-.316*sin(PI*u)*(1-v)+u*.41,
  .526*sin(PI*u)*sin(.44+2.296*v)+.039*sin(u*PI*7+.43*v)+d];
 for(let i=0;i<16;i++){
  const a=i/16,b=(i+1)/16;
  for(let j=0;j<9;j++){
   const l=j/9,k=(j+1)/9;
   m.quad(P(a,l),P(b,l),P(b,k),P(a,k),tint(fabric,[1,.95,.842,.88][i%4]),CLOTH);
   if(i%4===0)strut(m,P(a,l,.013),P(a,k,.013),.014,main?'ee8051':'74b3a5',CLOTH,4);
  }
  m.quad(P(a,0,.017),P(b,0,.017),P(b,.049,.017),P(a,.049,.017),gold,METAL);
  m.tri(P(a,.046,.022),P(b,.046,.022),P((a+b)/2,.122,.022),i%2?ivory:gilt,CLOTH);
  for(const x of [0,1])strut(m,P(x,a),P(x,b),.027,gilt);
  if(i%3===0)strut(m,P(0,a),[0,h*a,.036],.02,brass);
 }
 // Lay out the sun on the elevation, then invert the taper and sag.
 // Short radial stitches hug each fold, including the windy outer tips.
 const mid=P(.421,.385),radius=main?.806:.615;
 function pt(a,r){
  const x=Math.abs(mid[0])-.129+radius*r*cos(a),y=mid[1]+radius*r*sin(a);
  let u=.421,v=.385;
  for(let i=0;i<5;i++){
   const sag=.316*sin(PI*u);
   v=(y+sag-u*.41)/(h+sag);u=x/(w*(1-.963*v));
  }
  return P(u,v,.043);
 }
 for(let i=0;i<24;i++){
  const a=TAU*i/24,b=a+PI/12;
  const c=i%2?'e19937':gilt;
  m.tri(pt(0,0),pt(a,.102),pt(b,.102),c,METAL);
  for(let j=1;j<=4;j++){
   const r=j*.102;
   m.quad(pt(a,r),pt(a,r+.102),pt(b,r+.102),pt(b,r),c,METAL);
  }
  m.quad(pt(a,.542),pt(b,.542),pt(b,.58),pt(a,.58),ivory,CLOTH);
  const tip=i%2?.746:i%4?1:1.289,n=i%2?1:4;
  const stitch=(side,j)=>pt(mix(side,(a+b)/2,j/n),mix(.629,tip,j/n));
  for(let j=1;j<n;j++)m.quad(stitch(a,j-1),stitch(b,j-1),stitch(b,j),stitch(a,j),gilt,METAL);
  m.tri(stitch(a,n-1),stitch(b,n-1),stitch(a,n),i%2?gold:gilt,METAL);
 }
}
function ferry({landmark,make,updates,board:b,art}){
 const boat=landmark('Ferry Steps · the last ferry',[0,.032,wake],m=>{
  const curve=(x,w)=>Math.pow(Math.max(.014,1-Math.pow(Math.abs(x),4)),.495)*w;
  const section=(u,w,h)=>[5.866*u,h+.72*Math.pow(Math.abs(u),6),curve(u,w)];
  for(const side of sides){
   const pt=(u,w,y)=>section(u,side*w,y);
   const lines=[[-.432,.715],[.131,.893],[.186,.987],[.582,1.027],[.698,1.008],[.794,1.036],[deck,.992]];
   for(let i=0;i<36;i++){
    const a=i/18-1,d=(i+1)/18-1;
    for(let j=0;j<lines.length-1;j++){
     const A=(x,t)=>pt(x,lines[t][1],lines[t][0]);
     m.quad(A(a,j),A(d,j),A(d,j+1),A(a,j+1),[dark,brass,teal,gold,rose,gilt][j],j%2?METAL:WOOD);
    }
    m.quad(pt(a,.991,deck),pt(d,.991,deck),pt(d,0,deck),pt(a,0,deck),i%2?'9d5c3e':'8b4c2e',WOOD);
    if(i%2===0){
     const u=(a+d)/2;
     m.quad(pt(a,1.024,.397),pt(u,1.044,.217),pt(d,1.024,.397),pt(u,1.049,.572),gilt,METAL);
    }
    if((side<0||Math.abs(a)>.766||Math.abs(a)<.34)&&i%2===0){
     strut(m,pt(a,.946,deck),pt(a,.946,1.216),.047,brass);
     strut(m,pt(a,.946,1.216),pt(a+1/9,.946,1.216),.04,gold);
    }
   }
   // The upswept keel terminates in a long-necked waterbird.
   const neck=[[5.314,1.121],[5.723,1.417],[5.943,2.112],[5.891,2.39],[5.708,2.545],[5.493,2.487]];
   m.tube(neck.map(([x,y])=>[side*x,y,0]),[.292,.276,.155,.142,.202,.126],gold,METAL,8,true);
   m.rod([side*5.521,2.501,0],[side*5.194,2.367,0],.12,0,rose,GLAZE,6);
   for(const s of sides){
    m.oval([side*5.689,2.55,.166*s],[.047,.059,.033],ink,GLAZE,6,3);
    for(let j=0;j<4;j++)m.rod([side*5.621,1.431,.188*s],
     [side*(4.972-.215*j),1.888-.132*j,s*(.19+.124*j)],.129,.016,j%2?gilt:teal,METAL,6);
   }
   strut(m,[mast,5.846,-.212],[side*5.471,1.381,-.196],.022,'c99157',WOOD);
   strut(m,[side*4.853,.96,.022],[side*4.853,1.282,.022],.042,brass);
   lamp(m,[side*4.853,1.417,.022],.814);
  }
  strut(m,[mast,.752,-.194],[mast,6.032,-.194],.098,oak,WOOD,8);
  m.lathe([mast,5.871,-.194],[[0,.151],[.096,.187],[.18,.095],[.306,.134],[.485,.01]],gilt,METAL,8);
  m.box([0,1.209,-.232],[2.587,.732,.879],dark,GLAZE);
  for(let j=-3;j<=3;j++){
   m.box([j*.34,1.271,.223],[.226,.417,.045],j%2?'f79039':light,GLOW);
   m.box([j*.34,1.303,.264],[.247,.036,.051],oak,WOOD);
  }
  m.lathe([0,1.583,-.232],[[0,2.14,.951],[.054,2.159,.966],[.188,1.463,.415]],
   i=>i?teal:gold,GLAZE,4,PI/4);
  for(const s of sides){
   strut(m,[s*1.466,deck,.371],[s*1.466,1.589,.371],.035,brass);
   lamp(m,[s*1.466,1.394,.371],.766);
  }
  star(m,[0,1.242,.319],.179,gilt);
 });
 for(const side of sides){
  const sail=make('Sun sail · '+side,[mast,1.659,-.23],m=>canvas(m,side),boat);
  updates.push(t=>{sail.scale.z=.912+.133*sin(1.602*t+side)+.051*sin(t*2.55)});
 }
 // The boat owns the passengers' frame of reference as soon as the
 // mooring is severed. Tidal rise is shared with foam, floats and ramps.
 updates.push((t,s,v,still,clip)=>{
  const e=clip?.event,leaving=e?.order==='use'&&e.to===b.goal;
  const away=leaving?smooth(.171,.996,clip.progress):+(s.bells?.includes(b.goal)??false);
  const sea=art.u.sea.value=b.seaLevels[s.tide??0];
  boat.position.set(-1.412*away,sea+.029*sin(t*1.25),wake-1.455*away);
 });
 return boat;
}

function wagon(m,side){
 for(const s of sides){
  for(const z of [-.209,.209]){
   const x=s*.279;
   m.rod([x,.127,z],[s*.339,.127,z],.127,.125,dark,GLAZE,9);
   m.rod([s*.334,.127,z],[s*.361,.127,z],.088,.063,gold,METAL,8);
  }
  m.box([s*.292,.395,0],[.053,.318,.785],side<0?rose:teal,WOOD);
  m.box([s*.292,.548,0],[.062,.038,.794],gold,METAL);
 }
 m.box([0,.247,0],[.593,.088,.786],oak,WOOD);
 for(const z of [-.368,.368]){
  m.box([0,.391,z],[.538,.284,.061],oak,WOOD);
  for(const x of [-.16,.16])m.box([x,.394,z],[.037,.292,.077],gold,METAL);
 }
 m.oval([0,.537,.126],[.288,.21,.222],ivory,CLOTH,9,5);
 m.rod([0,.648,.135],[.023,.793,.137],.09,.138,'d28e5a',CLOTH,7);
 if(side<0){
  m.box([0,.536,-.154],[.469,.46,.29],'c68f44',WOOD);
  for(const x of [-.146,.146])m.box([x,.55,-.154],[.043,.458,.312],brass,METAL);
  return;
 }
 // A cutting from the family's orchard, roots wrapped in a work shirt.
 m.tube([[0,.592,.132],[-.101,.918,.074],[.039,1.317,.055],[.047,1.536,.127]],
  [.048,.038,.027,.009],oak,WOOD,6);
 for(let i=0;i<8;i++){
  const p=arc(zero,i*2.31,.306,1.02+i*.064);
  strut(m,[0,p[1]-.16,.078],p,.017,oak,WOOD,4);
  for(let j=0;j<4;j++){
   const q=arc(p,j*2,.161,.064);
   m.quad(p,shift(q,-.048,-.083,.044),arc(p,j*2,.253,.142),shift(q,.066,.045,-.056),j%2?'629646':'cad05a',LEAF);
  }
  if(i%2===0)m.oval(shift(p,0,-.045),[.075,.079,.074],'ed481b',GLAZE,6,4);
 }
}

function decks({base:m,r,board:b}){
 for(const q of b.bridges){
  const c=b.cell(q),a=c.row===1||c.row===4&&Math.abs(c.x)===2?PI/2:0;
  for(let j=-2;j<=2;j++){
   const dx=a?j*.198:0,dz=a?0:j*.198;
   m.box(shift(c.p,dx,-.046,dz),[.966,.092,.19],r.pick(['9d6045','915032','9b6746']),WOOD,a);
  }
  for(const s of sides){
   m.box(shift(c.p,a?0:s*.388,-.157,a?s*.388:0),[.157,.157,1.002],oak,WOOD,a);
   if((c.row+c.col)%2===0)strut(m,shift(c.p,a?0:s*.384,-.15,a?s*.384:0),
    [c.x+(a?0:s*.384),-.134,c.z+(a?s*.384:0)],.084,oak,WOOD,7);
   m.box(shift(c.p,a?0:s*.399,.001,a?s*.399:0),[.026,.008,.953],gold,METAL,a);
  }
 }
}

function slip({base:m,board:b,make,updates},boat,[start,finish]){
 const p=b.point(start),side=Math.sign(p[0]),x=side*4.914,y=p[1],z=b.point(finish)[2];
 const pier=[side*5.19,y,-4.324],lip=[side*3.58,deck+.041,.868];
 for(let i=0;i<31;i++){
  const d=2.412-i*.217;
  m.box([x,y-.063,d],[1,.126,.208],i%3?'975437':'773621',WOOD);
  if(i%4===0)strut(m,[x,y-.104,d],[x,-.194,d],.091,oak,WOOD,6);
 }
 for(const s of sides){
  m.box([x+s*.292,y+.019,-.86],[.055,.041,6.799],gold,METAL);
  m.box([x+s*.391,y-.166,-.86],[.114,.146,6.799],dark,WOOD);
  for(let j=0;j<5;j++){
   const d=z+j+.563;
   m.quad([x,y+.008,d],[x+s*.147,y+.008,d+.12],[x+s*.147,y+.008,d+.2],[x,y+.008,d+.08],gilt,METAL);
  }
 }
 for(let i=0;i<9;i++)m.box([side*5.887,y-.074,-2.615-i*.206],[.984,.149,.198],oak,WOOD);
 for(const d of [-2.514,-4.121]){
  const p=[side*6.269,0,d];
  m.lathe(p,[[-.153,.081],[.885,.085],[.945,.113],[.998,.082]],i=>i?gold:oak,WOOD,7);
  lamp(m,shift(p,0,1.209),.971);
 }
 const plank=make('Gangway · '+finish,pier,t=>{
  for(let j=0;j<9;j++)t.box([0,-.051,(j+.5)/9],[1.404,.102,.107],j%2?'b06538':'8d4a2a',WOOD);
  for(const s of sides)t.box([s*.681,.018,.5],[.047,.069,1],brass,METAL);
 });
 const cart=make('Cart · '+start,[x,y,p[2]],t=>wagon(t,side));
 const family=make('Family · '+finish,[side*5.777,y,z-.583],t=>{
  neighbour(t,[-.172,0,-.087],-side*.558,1.084,side<0?teal:rose,ivory);
  neighbour(t,[.207,0,.129],-side*.611,.783,side<0?rose:teal,'c68a31');
 });
 updates.push((t,s,v,still,clip)=>{
  const e=clip?.event,bells=s.bells??[];
  const hand=(q,a,d)=>e?.order==='use'&&e.to===q?smooth(a,d,clip.progress):+bells.includes(q);
  const push=hand(start,.086,.903),load=hand(finish,.052,.738),board=hand(finish,.304,.958);
  const release=hand(b.goal,.047,.276);
  const dx=lip[0]-pier[0],dy=lip[1]+boat.position.y-y,dz=wake+lip[2]-pier[2];
  const length=Math.hypot(dx,dz);
  plank.rotation.set(-Math.atan2(dy,length)-1.395*release,Math.atan2(dx,dz),0,'YXZ');
  plank.scale.z=Math.hypot(length,dy);
  plank.visible=release<1&&boat.visible;
  // Both groups follow the pitched boarding ramp and end in different
  // berths. Seek a clip backwards and each returns to its own pier.
  function aboard(o,k,sx,sz,tx,tz){
   const step=smooth(0,.296,k),walk=smooth(.296,.786,k),rest=smooth(.786,1,k);
   const a=mix(sx,pier[0],step)+dx*walk,b=mix(sz,pier[2],step)+dz*walk;
   o.position.set(mix(a,tx+boat.position.x,rest),y+dy*walk,mix(b,tz+boat.position.z,rest));
   o.visible=k<1||boat.visible;
  }
  aboard(cart,load,x,mix(p[2],z,push),side*3.624,.029);
  cart.position.y+=.028*(1-load);
  cart.rotation.y=.55*side*sin(PI*load);
  aboard(family,board,side*5.777,z-.583,side*2.198,.386);
  family.position.y+=Math.abs(.057*sin(board*PI*7));
 });
}

function ropes({base:m,board:b,updates,make,art},boat){
 const p=shift(b.point(b.goal),0,0,-.358);
 m.lathe(p,[[0,.13],[.073,.114],[.301,.087],[.37,.136],[.397,.11]],i=>i===1?teal:gold,METAL,9);
 const rope=make('The last mooring',shift(p,0,.244),t=>{
  for(const s of sides)t.tube([[0,0,0],[s*.207,-.096,-.214],[s*.618,.083,-.455],[s*.862,.47,-.693]],.031,'d9a967',CLOTH,5);
 });
 updates.push((t,s,v,still,clip)=>{
  const e=clip?.event,open=e?.to===b.goal&&e.order==='use'?smooth(.092,.251,clip.progress):+(s.bells?.includes(b.goal)??false);
  rope.visible=open<.997&&boat.visible;rope.scale.y=1+.7*art.u.sea.value;
  rope.rotation.x=-open*1.794;
 });
}

export function landscape(ctx){
 const boat=ferry(ctx);
 decks(ctx);
 for(const q of ctx.board.cargo)slip(ctx,boat,q);
 ropes(ctx,boat);
 banks(ctx);
 const {base:m,r}=ctx;
 const pads=ctx.make('River lilies',zero,t=>{
  for(const side of sides)for(let j=0;j<17;j++){
   const p=arc([side*4.467,.022,3.667],j*2.217,r(.484,1.231));
   if(p[2]<3.574&&Math.abs(p[0])<4.54)continue;
   if(j%2)rush(m,r,p,r(.453,.927),10);
   else lily(t,r,p,r(.212,.447));
  }
 });
 ctx.updates.push(()=>{pads.position.y=ctx.art.u.sea.value});
}
