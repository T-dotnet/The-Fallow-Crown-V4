// The white hart of the spring. All the carvings are in the local frame of
// the gate so the back of the altar is finished when the player turns it.
import {CatmullRomCurve3,Vector3} from '../../../shrine/vendor/three.module.min.js';
import {TAU,PI,sin,cos,zero,arc,shift,lerp,mix,tint,rng,METAL,GLOW,WOOD,GLAZE,ENAMEL,CLOTH,brass,gold,gilt} from '../../../shrine/forge.mjs';
import {ray,star,stamp,strut,arch} from '../../../shrine/road-craft.mjs';
import {dome,cross} from '../../../siege/fields/holy.mjs';
import {sides,path,disk,ivy} from './goldwork.mjs';

const malachite='195047',pine='0a2b30',jasper='a22820',bone='f1d29a',umber='58321e',ink='1a1621';
function curve(points,n){
 const c=new CatmullRomCurve3(points.map(q=>new Vector3(...q)));
 return c.getPoints(n).map(p=>p.toArray());
}
function leaf(m,a,b,w,c){
 const rib=shift(lerp(a,b,.483),0,0,w*.71);
 for(const s of sides){
  const q=shift(lerp(a,b,.468),s*w,0,w*.08);
  m.tri(a,q,rib,c,ENAMEL);
  m.tri(rib,q,b,tint(c,s>0?.778:1.168),ENAMEL);
  m.tube([a,q,b],.009,brass,METAL,4);
 }
 strut(m,a,rib,.01,gilt);
}
function antler(m,s){
 const p=(x,y,z=0)=>[s*x,y,z];
 const beam=curve([p(.269,.46,.057),p(.451,.749,.018),p(.819,.924,-.012),p(1.233,1.128,.041),
  p(1.518,1.394,.114),p(1.634,1.707,.167),p(1.581,2.067,.181)],36);
 m.tube(beam,path(36,t=>.122*(1-t)**.739+.009),'d9923f',METAL,10);
 // A pale ridge catches the sun on the front plane of each beam.
 m.tube(beam.map((q,i)=>shift(q,.015*s,0,.112*(1-i/36)**.739)),path(36,t=>.038*(1-t)+.003),bone,GLAZE,6);
 for(const [i,x,y,z,w] of [[5,.34,1.394,.279,.069],[11,.77,1.68,.093,.083],[16,1.094,1.956,.023,.082],
  [21,1.454,2.136,.032,.078],[25,2.022,1.66,.182,.062],[29,1.971,2.021,.215,.056],[31,1.453,2.271,.172,.051]]){
  const a=beam[i],tip=p(x,y,z),q=shift(lerp(a,tip,.45),.09*s,-.062,.094);
  const horn=curve([a,q,tip],11);
  m.tube(horn,path(11,t=>w*(1-t)**.634+.004),gilt,METAL,9);
  if(i===11||i===16){
   const spur=horn[6];
   m.tube([spur,shift(spur,-s*.124,.114,.078),shift(spur,-s*.145,.314,.087)],[.044,.027,.002],bone,GLAZE,6);
  }
 }
 for(let i=1;i<=5;i++){
  const a=beam[i],b=lerp(a,beam[i+1],.394);
  m.rod(a,b,.147-i*.005,.142-i*.005,i%2?brass:gilt,METAL,11);
 }
}
function hart(m){
 // Carve the breast and neck behind the jaw. Each fluted lock of the ruff
 // stands proud of its neighbour, falling over the gilded collar.
 m.lathe([0,-1.194,-.187],[[0,.481,.21],[.21,.651,.296],[.391,.616,.343],[.788,.389,.262],[1.421,.36,.25]],
   (j,i)=>i%2?'814626':'aa6c37',GLAZE,24,0,.76);
 for(const s of sides){
  for(let i=0;i<6;i++){
   const a=[s*(.171+i*.024),-.085,-.136],tip=[s*(.351+.095*i),-.975+.106*i,.051-.026*i];
   leaf(m,a,tip,.154,i%2?jasper:'b77530');
  }
  for(let i=0;i<4;i++)leaf(m,[s*(.167+i*.063),-.304,.113],[s*(.074+.15*i),-1.153+.058*i,.169],.108,i%2?bone:'b87f48');
 }
 const neckline=path(24,t=>[.637*(2*t-1),-.831-.193*sin(t*PI),.063+.236*sin(t*PI)]);
 m.tube(neckline,.073,malachite,ENAMEL,9);
 for(const d of sides)m.tube(neckline.map(q=>shift(q,0,d*.057,.039)),.016,gilt,METAL,5);
 for(let i=2;i<24;i+=3)disk(m,shift(neckline[i],0,0,.089),.032,gold,METAL,6);
 // Cross sections follow the brow, projecting bridge and short lower jaw.
 const levels=[[-.813,.112,.129,0,.674],[-.747,.192,.192,0,.693],[-.608,.222,.242,0,.684],
  [-.49,.212,.279,0,.601],[-.273,.226,.312,0,.439],[-.074,.322,.357,0,.283],
  [.123,.393,.392,0,.12],[.352,.428,.431,0,.049],[.53,.359,.364,0,.012],[.626,.186,.206,0,.016],[.641,.008,.009,0,.022]];
 m.lathe(zero,levels,(j,i)=>j<2?'dfbb80':i<2||i>29?'fff2ce':i<5||i>26?'ecc590':'bb8045',GLAZE,32,0,.873);
 m.oval([0,-.619,.875],[.206,.114,.094],ink,ENAMEL,18,10,.88);
 for(const s of sides){
  const P=(x,y,z)=>[x*s,y,z];
  m.oval(P(.109,-.591,.947),[.062,.031,.024],'080817',ENAMEL,8,5);
  m.tube([P(.016,-.728,.878),P(.129,-.721,.871),P(.208,-.666,.758)],[.015,.019,.008],umber,GLAZE,5);
  const eye=P(.303,.143,.397);
  m.oval(eye,[.111,.088,.089],umber,GLAZE,15,8);
  m.oval(shift(eye,0,.004,.046),[.092,.069,.061],ink,ENAMEL,14,7);
  m.oval(shift(eye,-s*.016,.006,.094),[.057,.05,.028],'ffa51e',GLOW,10,6);
  m.oval(shift(eye,-s*.011,.004,.12),[.052,.014,.011],ink,ENAMEL,9,5);
  m.oval(shift(eye,-.031,.033,.125),[.018,.017,.007],'fff9dc',GLOW,7,4);
  m.tube([P(.14,.11,.509),P(.248,.26,.432),P(.38,.281,.312),P(.448,.24,.192)],[.013,.051,.041,.002],gilt,METAL,8);
  m.tube([P(.221,.059,.465),P(.337,.023,.382),P(.391,.096,.264)],[.007,.032,.01],bone,GLAZE,6);
  // Cupped ears tilt away from the crown. Each has a darker inner lining.
  const edge=[P(.321,.336,.063),P(.594,.576,.088),P(.879,.631,.087),P(1.074,.617,.031),
   P(.944,.379,.078),P(.689,.245,.102),P(.46,.22,.123)],c=P(.658,.402,-.026);
  m.fan(edge,umber,GLAZE,c);
  m.tube([...edge,edge[0]],.057,bone,GLAZE,8);
  m.fan(edge.map(v=>shift(lerp(v,c,.21),0,0,.023)),jasper,ENAMEL,shift(c,0,0,.043));
  m.tube([P(.333,.282,.112),P(.548,.292,.081),P(.878,.492,.056)],[.034,.041,.002],gilt,METAL,7);
  antler(m,s);
 }
 leaf(m,[0,.553,.349],[0,.128,.556],.119,malachite);
 star(m,[0,.389,.508],.096,'fff0b6',8,'xy',GLOW);
}

const candles=[-.848,-.43,0,.43,.848];
export function altar(m){
 const r=rng(3919);
 const sun=[0,1.975,-.186];
 disk(m,sun,1.654,pine,ENAMEL,56);
 disk(m,shift(sun,0,0,.025),1.281,'a75218',METAL,48);
 for(let i=0;i<48;i++){
  const a=i*TAU/48,p=shift(sun,0,0,.047);
  const c=i%2?'eb9740':'c48023';
  m.quad(ray(p,.17,a),ray(p,.796,a-.083),ray(p,i%2?1.121:1.259,a),ray(p,.796,a+.083),c,METAL);
  disk(m,ray(p,1.462,a,.033),.029,i%3?gilt:jasper,METAL,5);
  if(i%3===0)star(m,ray(p,1.459,a,.045),.092,gold,6);
 }
 for(const [d,w,c] of [[1.292,.042,brass],[1.339,.023,gilt],[1.565,.021,gold],[1.618,.068,brass]])
  m.ring(shift(sun,0,0,.073),d-w,d,c,METAL,64,'xy');
 // Blue and gold cupolas sit behind the white rack of antlers.
 for(const s of sides){
  const q=[s*1.711,.014,-.295];
  m.lathe(q,[[0,.312],[.266,.343],[.321,.264],[1.771,.241],[1.876,.31],[1.948,.333]],
   j=>j===2?malachite:j%2?gold:brass,GLAZE,12);
  for(let i=0;i<7;i++)m.lathe(q,[[.441+.186*i,.242],[.474+.186*i,.252]],i%2?gold:brass,METAL,12);
  dome(m,shift(q,0,1.923),.284,{kind:'blue',drum:.321});
  ivy(m,r,shift(q,-s*.145,1.824,.242),1.413,['1d442c','397536','9ba234'],['ffd33e','ec6942']);
 }
 dome(m,[0,3.519,-.25],.288,{kind:'gold',drum:.203});
 const red=[0,2.833,-.067];
 disk(m,red,.343,jasper,ENAMEL,24);
 m.ring(shift(red,0,0,.011),.311,.36,gilt,METAL,28,'xy');
 cross(m,shift(red,0,-.254,.041),.558);
 m.box([0,.676,-.227],[3.484,1.56,.331],pine,ENAMEL);
 arch(m,r,[0,1.72,-.315],1.717,1.864,0,PI,.236,['835025','bc8638','735331'],WOOD,27);
 for(let i=0;i<5;i++){
  m.box([0,.017+.124*i,.033],[4.319-i*.134,.137,1.043-.082*i],i%2?brass:i===2?malachite:'b69166',i%2?METAL:GLAZE);
 }
 for(let i=-9;i<=9;i++)star(m,[.205*i,.267,.49],i%2?.084:.057,gold,i%2?6:4);
 for(const x of candles){
  m.lathe([x,.336,.435],[[0,.111],[.065,.149],[.129,.071],[.171,.082],[.202,.113]],gold,METAL,8);
  m.rod([x,.533,.435],[x,.728,.435],.049,.039,'efd495',GLAZE,8);
 }
 stamp(m,[0,1.694,.23],-.106,1.029,hart);
}
// A votive at the foot of the altar answers each defeated sentry. Rewinding
// or resuming a fight restores the same lights from the pose being drawn.
export function vigil({board,make,updates},shrine){
 const flames=candles.map((x,i)=>make('Hart · Votive '+i,[x,.704,.435],m=>{
  m.tube([zero,[.007,.08,0],[-.022,.146,.019],[.028,.246,0]],[.036,.068,.036,.003],'ffad1c',GLOW,7);
  m.oval([0,.078,.049],[.032,.062,.025],'fffbd1',GLOW,7,5);
 },shrine));
 updates.push((time,state,view,still,clip)=>{
  const units=(clip?.progress>=.56&&clip.event?.frame?.units)||state.units;
  flames.forEach((f,i)=>{
   f.visible=units.some(u=>u.id===board.dungeon.foes[i].key&&u.hp<=0);
   f.scale.y=still?1:1+.144*sin(time*9.315+i*4.54);
  });
 });
}
