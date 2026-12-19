// The two guilds carry their finest chased cups in the procession.
// In the wide view the gilt figures and their spread wings read as part of
// the setting, rather than two additional fighters on the council steps.
import {PI,cos,sin,zero,lerp,shift,gilt,gold,brass,ivory,ink,
 METAL,ENAMEL,GLAZE,BROCADE,GLOW,CLOTH} from '../shrine/forge.mjs';
import {star,ray,strut,stamp,lantern} from '../shrine/road-craft.mjs';
import {both} from '../shrine/winter-trim.mjs';
import {crossKey} from '../shrine/foreshore-bridge-stone.mjs';
import {pour} from '../shrine/winter-stream.mjs';

const crimson='a71016',blue='174558',aqua='137c75';
export function offering(m,p,s){
 const P=(x,y,z=0)=>shift(p,x*s,y,z);
 const robe=s<0?'223f93':'ad2318';
 // An arched turquoise ground with a cloisonné border.
 m.box(P(0,.779,-.112),[1.178,1.557,.221],'103943',ENAMEL);
 const top=P(0,1.533);
 m.rod(shift(top,0,0,-.226),top,.589,.588,'103943',ENAMEL,16);
 m.ring(shift(top,0,0,.014),.524,.571,gold,METAL,18,'xy',0,PI);
 for(const d of both)strut(m,P(d*.55,.018,.016),P(d*.55,1.542,.016),.022,gilt);
 for(let i=0;i<9;i++){
  const a=i*PI/9,b=a+PI/9;
  m.tri(top,ray(top,.492,a,.011),ray(top,.492,b,.011),i%2?'125566':'096167',ENAMEL);
 }
 // Folded feathers fan out behind each bowed head.
 for(let j=0;j<4;j++){
  const a=P(.062,.808+j*.061,.046),tip=P(.523-j*.009,1.169+j*.184,.037);
  const bend=shift(lerp(a,tip,.56),s*.109,-.031,.026);
  m.tri(a,bend,tip,j%2?gold:gilt,METAL);
  const back=shift(bend,-s*.148,.022,.011);
  m.tri(a,back,tip,j%2?brass:gold,METAL);
  m.tri(a,shift(bend,-s*.032,.006,.019),lerp(bend,tip,.71),blue,ENAMEL);
 }
 const halo=P(-.103,1.527,.088);
 m.rod(shift(halo,0,0,-.044),halo,.268,.285,gold,METAL,18);
 m.ring(shift(halo,0,0,.009),.238,.25,crimson,ENAMEL,21,'xy');
 // Chased drapery tapers from a broad hem into the neck of the icon.
 for(let i=0;i<8;i++){
  const a=(j,t)=>P((j/8-.484)*(.996-.679*t)+.074-.096*t,
   .069+1.267*t+.069*sin(j*.68),.097+.047*sin(j*1.99)+.069*sin(t*PI));
  for(let j=0;j<4;j++){
   const lo=[0,.047,.49,.889,1][j],hi=[0,.047,.49,.889,1][j+1];
   m.quad(a(i,lo),a(i+1,lo),a(i+1,hi),a(i,hi),!j||i===5||j===3?gold:i===4?blue:robe,!j||i===5||j===3?METAL:ENAMEL);
  }
 }
 m.oval(P(-.086,1.516,.128),[.175,.202,.088],ink,GLAZE,9,4);
 m.oval(P(-.146,1.479,.185),[.117,.134,.06],ivory,GLAZE,9,4);
 m.tri(P(-.245,1.509,.214),P(-.306,1.451,.214),P(-.219,1.454,.209),gold,METAL);
 m.tri(P(-.247,1.504,.233),P(-.177,1.511,.248),P(-.208,1.485,.244),ink,GLAZE);
 m.tube([P(.061,1.164,.113),P(.189,.858,.193),P(-.311,.938,.21)],[.142,.125,.059],gilt,METAL,6);
 const chalice=P(-.35,.916,.22);
 m.lathe(chalice,[[0,.105],[.028,.106],[.074,.034],[.138,.033],[.168,.123],[.27,.182],[.294,.18]],
  j=>j===4?s>0?gold:crimson:gilt,METAL,9);
 m.oval(shift(chalice,0,.291),[.141,.019,.119],'ffc056',GLOW,8,3);
 star(m,P(-.371,1.301,.214),.084,ivory,6,'xy',GLOW);
}

function bell(m,p,size){
 stamp(m,p,0,size,t=>{
  const rows=t.lathe(zero,[[-.45,.239],[-.421,.251],[-.369,.185],[-.188,.136],[-.102,.089],[-.081,.033]],
   j=>j===1?brass:j===2?gold:gilt,METAL,10,0,0,null,false);
  t.fan(rows[0],ink,GLAZE);
  t.oval([0,-.46,0],[.059,.073,.059],gilt,METAL,6,3);
  strut(t,[0,-.107,0],[0,.029,0],.029,brass);
 });
}

// A processional baldachin drawn to a copper peak with taut gilded ribs.
// The embroidered edge rises above the portrait and drops over the aisles.
export function canopy(m,h){
 const seam=(u,t)=>{
  const w=Math.abs(u),fall=w*(1.294-.294*w),flute=sin(PI*10*u);
  return [u*(2.899-2.77*t),h+3.314+.736*t-1.021*fall*(1-t)-
   (.263+.048*flute*flute)*sin(PI*t),.713-1.426*t-.249*w*w*(1-t)];
 };
 const edge=(u,d=0,z=0)=>shift(seam(u,0),0,-d,z);
 for(let i=-10;i<10;i++){
  const a=i/10,b=a+.1,mid=a+.05;
  const hue=['741528','a71621','bd2321','971526'][Math.abs(i<0?i+1:i)%4];
  for(let j=0;j<6;j++){
   const t=j/6,v=(j+1)/6;
   const face=(l,r)=>m.quad(seam(l,t),seam(r,t),seam(r,v),seam(l,v),hue,BROCADE);
   face(a,mid);face(mid,b);
   if(!j||j===4)m.quad(shift(seam(a,t),0,.014),shift(seam(b,t),0,.014),
    shift(seam(b,t+.044),0,.014),shift(seam(a,t+.044),0,.014),gold,METAL);
  }
  // Each scallop is cut to the curve of its own panel.
  const drop=.161+.052*cos(mid*10*PI)+.022*(i%2);
  m.quad(edge(a),edge(b),edge(b,.089),edge(a,.089),blue,ENAMEL);
  const tip=edge(mid,drop,.014);
  m.tri(edge(a,.078),edge(b,.078),tip,hue,BROCADE);
  for(const u of [a,b])strut(m,edge(u,.081,.014),tip,.014,gilt,METAL,4);
  if(i%3===0&&Math.abs(mid)>.42)bell(m,tip,.55);
  if(i%2===0)star(m,shift(seam(mid,.277),0,.036),.089,gilt,6,'xz');
 }
 for(let i=-10;i<=10;i++){
  const rib=Array.from({length:7},(_,j)=>shift(seam(i/10,j/6),0,.016));
  m.tube(rib,i%2?.014:.026,i%2?gold:gilt,METAL,4);
 }
 for(const s of both){
  const end=seam(s,0);
  strut(m,shift(end,0,-2.301),shift(end,0,.244),.048,gold);
  m.rod(shift(end,0,.163),shift(end,0,.552),.133,0,gilt,METAL,7);
  const back=[2.659*s,h+2.157,-.939];
  m.tri(end,seam(s,1),back,'64142c',CLOTH);
  m.tri(seam(s,1),[0,h+3.516,-1.043],back,'782035',CLOTH);
 }
 // The sponsor's openwork crown rises out of a red enamel boss.
 const peak=seam(0,1);
 m.lathe(peak,[[-.111,.223],[.032,.217],[.067,.131],[.163,.074]],gold,METAL,9);
 const c=shift(peak,0,.247,.043);
 m.rod(shift(c,0,0,-.116),c,.195,.204,crimson,ENAMEL,12);
 m.ring(shift(c,0,0,.01),.156,.217,gilt,METAL,22,'xy');
 crossKey(m,shift(c,0,0,.018),.167);
 for(const s of both)for(let i=0;i<3;i++){
  const base=shift(peak,s*(.172+i*.11),-.074);
  const tip=shift(base,s*(.09+i*.031),.422-.052*i);
  m.rod(base,tip,.094,0,gold,METAL,6);
  m.oval(tip,[.048,.059,.048],i%2?crimson:ivory,GLAZE,6,3);
 }
}

// The miniature church bells are cast in the workshop behind the stall.
// Windows and cut tiles share the booth's existing culled mesh.
export function belfry(m,s){
 // The stone tower sits behind the back selvage of the striped awning.
 const x=s*.477,z=-.828;
 const at=(dx,y,dz=0)=>[x+dx,y,z+dz];
 const y=s<0?3.419:3.601;
 m.box(at(0,2.015),[1.068,1.997,.611],s<0?'17464a':'633b31',GLAZE);
 for(const a of both){
  m.box(at(a*.415,y-.336),[.12,.876,.517],'b78858',GLAZE);
  strut(m,at(a*.393,y-.737,.283),at(a*.393,y+.049,.283),.021,gilt);
 }
 for(const h of [2.892,y])m.box(at(0,h),[1.132,.097,.656],gold,METAL);
 bell(m,at(0,y-.027,.061),1.023);
 const roof=at(0,y+.034);
 const rows=m.lathe(roof,[[0,.516,.389],[.063,.571,.411],[.171,.412,.336],[.339,.284,.231],
  [.631,.086,.079],[.718,.059,.054]],(j,i)=>!j?gold:[blue,aqua,'15726a','155353'][i%4],GLAZE,12);
 for(let i=0;i<12;i+=2)m.tube(rows.map(q=>q[i]),.019,gilt,METAL,4);
 strut(m,shift(roof,0,.639),shift(roof,0,1.074),.025,gilt);
 m.oval(shift(roof,0,.761),[.085,.086,.085],gold,METAL,6,3);
 // A wind-bent streamer above each bell distinguishes the two guilds.
 const fly=(i,dy)=>shift(roof,-.16*i,.984-.026*i+dy,.143*sin(i*1.897));
 for(let i=0;i<4;i++){
  m.quad(fly(i,0),fly(i+1,0),fly(i+1,-.197),fly(i,-.197),s>0?crimson:aqua,BROCADE);
  m.quad(fly(i,-.13),fly(i+1,-.13),fly(i+1,-.157),fly(i,-.157),gilt,METAL);
 }
}

// Low votives belong to the base batch, leaving two draws for the
// fountain and its moving foam. The outer lips of F4 and H4 are fixed
// above water throughout the flood. The bottom follows the current tide.
export function rainPool(ctx){
 const {base:m,art,root,board,updates}=ctx;
 const lip=board.cell('F3').y+.412,bank=1.483;
 for(const s of both){
  const lamp=[s*2.427,0,4.43];
  m.lathe(lamp,[[-.17,.177],[.146,.117],[.319,.104],[.383,.198],[.429,.211]],
   j=>j===1?blue:gold,GLAZE,8);
  lantern(m,shift(lamp,0,.431),.627,true,'a72214');
  // Two fish spouts cast from the same wax model. Keep the mouths
  // beside the central standing area, facing out along the pool.
  const q=[bank*s,lip,-1.921];
  const a=(x,y,z)=>shift(q,x,y,z);
  m.lathe(q,[[-lip-.177,.135],[-.438,.136],[-.379,.181],[-.264,.086],[-.161,.151]],
   j=>j===1?blue:gold,METAL,9);
  m.tube([a(0,-.257,-.109),a(0,-.054,-.132),a(0,.084,-.016),a(0,.07,.067),a(0,0,.143)],
   [.064,.095,.128,.101,.078],gold,METAL,8);
  m.rod(a(0,0,.127),a(0,0,.193),.076,.109,gilt,METAL,9);
  for(const j of both){
   m.oval(a(j*.112,.095,-.002),[.031,.036,.031],crimson,ENAMEL,6,3);
   m.tri(a(j*.057,-.249,-.099),a(j*.143,.016,-.242),a(j*.016,-.108,-.142),gilt,METAL);
  }
 }
 const jets=pour({...ctx,animate:fn=>updates.push((t,s,v,still)=>fn(t,v,still,s))},root,
  both.map(s=>[[s*bank,0,-1.738],lip,.159,.654,'138b95',-.017*s]));
 jets.name='Gilded fish · rain pool';
 jets.position.y=lip;
 updates.push(()=>{jets.scale.y=1-art.u.sea.value/lip});

 // A band of enamel leads along the top landing. Each braid stops at the
 // edge of its own flagstone, clear of the open stair and movement overlay.
 for(const id of ['E1','F1','G1','H1','I1']){
  const p=board.point(id);
  const at=(x,z,h=0)=>shift(p,x,.011+h,-.32+z);
  for(const side of both){
   m.quad(at(-.481,.078*side),at(.481,.078*side),at(.481,.094*side),at(-.481,.094*side),gilt,METAL);
  }
  for(let j=-2;j<=2;j++){
   const x=j*.191;
   m.quad(at(x-.094,0),at(x,.076),at(x+.094,0),at(x,-.076),j%2?crimson:blue,ENAMEL);
   m.quad(at(x-.04,0,.004),at(x,.039,.004),at(x+.04,0,.004),at(x,-.039,.004),gold,METAL);
  }
 }
}
