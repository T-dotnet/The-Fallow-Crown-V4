// The Rain Crown is a porcelain fountain in the shape of a sovereign.
// Its hands pour into the occupied wards. The water and the nimbus are
// sampled on the same clock as the elbows, robe and miniature cupolas.
import {Forge,group,arc,shift,zero,PI,TAU,sin,cos,smooth,
 METAL,ENAMEL,GLAZE,GLOW,BROCADE,gold,brass,gilt} from '../shrine/forge.mjs';
import {line,sides,drop,bezel} from '../v2/glassfen/foes-craft.mjs';
import {wire,disc} from './cast-regalia.mjs';
import {pearl,foil,ice,sea as aqua,jade,gilt as ray} from '../v2/effects-paint.mjs';
import {pulse,place,lift,impact} from '../v2/effects-motion.mjs';
import {ribbon,flight,grain} from '../v2/effects-trails.mjs';
import {frame,cut} from './scene-lens.mjs';

const white='e4f6ef',ivory='f8efd8',shade='87bbbd',water='48cbd2',glass='166a8e',
 deep='132f59',night='0c233d',jadeite='1a988e',tears='9aefed',scarlet='97382d';
const cast=(parent,art,name,p,fn)=>{
 const m=new Forge();fn(m);
 const piece=m.bake(parent,art.paint,p);piece.name=name;return piece;
};
function crown(m){
 const edge=(a,h,r=.427)=>arc([0,0,-.025],a,r,h);
 m.lathe(zero,[[.663,.43,.462],[.723,.446,.465],[.749,.453,.47],[.813,.483,.477]],
  j=>[brass,jadeite,gilt][j],METAL,32);
 for(let i=0;i<16;i++){
  const a=TAU*i/16,high=i%2?.953:i%4?1.097:1.183;
  const Q=(x,y,r=.508)=>edge(a+x*.207,y,r);
  const pane=[Q(-1,.769),Q(-.53,.885),Q(0,high,.59),Q(.53,.885),Q(1,.769),Q(0,.687)];
  bezel(m,pane,Q(0,.843,.583),i%2?water:glass,gilt);
  wire(m,pane,.011,gold);
  m.oval(Q(0,high,.59),[.024,.038,.024],ivory,ENAMEL,8,4);
  if(i%2===0){
   const low=i===0?.531:.461;
   wire(m,[Q(0,.74),Q(0,low,.521)],.0065,gold);
   drop(m,Q(0,low,.521),.033,.071,tears);
  }
 }
}
function visage(m){
 // The lower lip, nose and closed eyelids are relief, visible even
 // from the reverse angle. Fine seams in the glaze follow the cheeks.
 const face=[[.006,.092,.134,0,.158],[.071,.186,.204,0,.123],[.191,.278,.275,0,.076],
  [.319,.331,.314,0,.043],[.434,.353,.308,0,.029],[.556,.35,.341,0,.029],
  [.704,.328,.355,0,.017],[.763,.207,.256,0,.009],[.83,.079,.104]];
 m.lathe(zero,face,(j,i)=>i>=9&&i<19||j===0?shade:white,ENAMEL,28,0,.883);
 m.lathe(zero,[[.238,.023,.016,0,.336],[.273,.055,.044,0,.373],[.31,.037,.036,0,.369],
  [.394,.022,.028,0,.329],[.521,.024,.017,0,.319]],j=>j===0?shade:ivory,GLAZE,10,0,.611);
 for(const s of sides){
  const P=(x,y,z=0)=>[x*s,y,.362-.968*x*x+z];
  const eye=[P(.046,.374),P(.097,.358),P(.162,.356),P(.214,.382),P(.259,.414)];
  wire(m,eye,[.004,.011,.011,.009,.002],night,GLAZE,6);
  wire(m,eye.map(p=>shift(p,0,.016,.002)),[.003,.014,.013,.01,.003],gilt);
  wire(m,[P(.047,.467),P(.121,.492),P(.195,.51),P(.284,.473)],
   [.007,.016,.013,.002],deep,ENAMEL);
  wire(m,[P(.142,.351),P(.146,.269),P(.131,.252),P(.169,.197),P(.144,.101)],
   [.004,.003,.004,.002,.001],gold);
  drop(m,P(.142,.295,.006),.013,.031,water);
  const hand=[.379*s,.333,.006];
  m.oval(hand,[.041,.14,.078],shade,GLAZE,9,5);
  m.ring(shift(hand,.039*s,-.126,.058),.059,.072,gilt,METAL,13,'xy');
  drop(m,shift(hand,.039*s,-.218,.062),.031,.081,water);
 }
 wire(m,[[-.093,.161,.337],[-.03,.182,.356],[0,.172,.357],[.031,.182,.358],[.093,.161,.337]],
  [.002,.014,.011,.014,.002],scarlet,ENAMEL,6);
 wire(m,[[-.069,.153,.34],[0,.144,.355],[.069,.153,.34]],[.003,.015,.003],'b66752',ENAMEL);
 m.oval([0,.491,-.194],[.409,.433,.338],night,ENAMEL,18,11);
 for(const s of sides)for(let i=0;i<8;i++){
  const k=i/7;
  const lock=line(12,t=>[s*(.171+.19*k+.389*t+.071*sin(PI*t)),
   .764-t*(1.233+.384*k),.327-.644*k-.298*t+.107*sin(t*7+k)]);
  wire(m,lock,line(12,t=>.011+.092*sin(2.73*t+.386)),i%2?deep:glass,ENAMEL,8);
  wire(m,lock.map(p=>shift(p,.026*s,0,.078)),.0067,i%3?water:gilt);
 }
 crown(m);
}
function basin(m){
 // Scalloped basin, layered collar and folded mantle.
 m.lathe(zero,[[.028,.223],[.109,.357],[.16,.335],[.227,.552],[.314,.83],
  [.403,.913],[.459,.881],[.481,.949],[.493,.961]],j=>[brass,gilt,glass,white,shade,
   deep,gilt,white][j],METAL,36,0,.34,(p,a)=>shift(p,0,.041*cos(12*a)));
 m.lathe(zero,[[.372,.458,.366],[.81,.329,.237],[1.143,.426,.336],[1.382,.562,.362],
  [1.597,.579,.268],[1.762,.274,.176],[1.864,.163,.153],[2.097,.156,.142]],
  j=>[deep,jadeite,glass,deep,glass,shade,white][j],ENAMEL,24,0,.51);
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  const F=(x,y,r)=>arc(zero,a+x*.259,r,y);
  const edge=[F(-1,.442,.934),F(0,.716,.702),F(1,.442,.934),F(0,.31,.807)];
  bezel(m,edge,F(0,.503,.967),i%2?glass:water,gilt);
  wire(m,edge,.009,gilt);
  const flow=line(12,t=>F(.14*sin(3.89*t),.527-.69*t,.887+.238*sin(t*2.07)));
  wire(m,flow,line(12,t=>.053-.04*t),i%2?jadeite:shade,ENAMEL);
 }
 for(const s of sides)for(let j=0;j<4;j++){
  const flow=line(14,t=>[s*(.146+.462*t+.115*j*t+.112*sin(PI*t)),1.778-.47*t-.859*t*t,
   -.021+.226*sin(PI*t)-.113*j]);
  wire(m,flow,line(14,t=>.034+.197*sin(t*PI)),j%2?shade:white,BROCADE,9);
  wire(m,flow.map((p,i)=>shift(p,.043*s,0,.036+.165*sin(PI*i/14))),.014,gilt);
 }
 for(let i=0;i<3;i++){
  const path=line(22,t=>[(t-.5)*.941,1.604-.283*sin(t*PI)-.071*i,.167+.243*sin(t*PI)]);
  wire(m,path,.018,i===1?gold:gilt);
  for(let j=1;j<path.length;j+=2)disc(m,path[j],.022,ivory,ENAMEL);
 }
 drop(m,[0,1.143,.422],.079,.147,water);
}
function halo(m){
 for(const [r,c] of [[.771,gilt],[.826,water],[1.18,gold],[1.277,gilt],[1.321,shade]]){
  m.ring(zero,r-.012,r+.012,c,METAL,72,'xy');
 }
 for(let i=0;i<24;i++){
  const a=TAU*i/24;
  const P=(x,r,z=0)=>[r*sin(a+.126*x),r*cos(a+.126*x),z];
  const leaf=[P(0,.748),P(-.877,.992),P(0,i%3?1.208:1.452),P(.877,.992)];
  bezel(m,leaf,P(0,1.069,.094),i%2?glass:jadeite,gold);
  wire(m,[leaf[0],P(0,1.069,.106),leaf[2]],.011,gilt);
  disc(m,P(0,1.299,.02),i%3?.019:.037,tears,GLOW);
 }
}
function porcelain(art,root){
 cast(root,art,'The fountain',zero,basin);
 const head=cast(root,art,'Sovereign in porcelain',[0,1.82,0],visage);
 const nimbus=cast(root,art,'Twenty-four hours',[0,2.245,-.611],halo);
 const arms=sides.map(s=>{
  const upper=group(root,[s*.491,1.539,0]);
  cast(upper,art,'Pleated robe',zero,m=>{
   const tube=[[0,0,0],[.221*s,-.161,.054],[.431*s,-.318,.159],[.542*s,-.347,.203]];
   wire(m,tube,[.133,.196,.218,.142],shade,BROCADE,12);
   for(let i=0;i<9;i++){
    const a=i*TAU/9;
    const path=tube.map((p,j)=>shift(p,s*.084*sin(a),.161*sin(a),.173*cos(a)));
    wire(m,path,.018,i%3?white:gilt);
   }
  });
  const wrist=group(upper,[.542*s,-.347,.203]);
  cast(wrist,art,'Porcelain hand',zero,m=>{
   wire(m,[[0,0,0],[s*.313,.176,.134],[s*.418,.192,.161]],[.113,.057,.081],white,ENAMEL,10);
   for(let i=0;i<4;i++){
    const p=[s*.396,.206,.091+i*.041];
    wire(m,[p,shift(p,.089*s,.036,.005),shift(p,(.153-.025*Math.abs(i-2))*s,.078,.023)],[.023,.019,.009],ivory,ENAMEL);
   }
   wire(m,[[.377*s,.21,.198],[.403*s,.244,.266],[.471*s,.253,.274]],[.031,.026,.011],shade,ENAMEL);
   m.rod([.227*s,.127,.095],[.277*s,.156,.113],.089,.088,gold,METAL,12);
  });
  return {s,upper,wrist};
 });
 return t=>{
  const up=pulse(t,.087,.363,.53,.931);
  nimbus.rotation.z=t*1.27;
  head.rotation.set(.166-.239*up,.114*sin(t*TAU),.031*sin(5*t),'YXZ');
  return arms.map(({s,upper,wrist})=>{
   upper.rotation.z=s*(-.521+.729*up);
   wrist.rotation.set(-.126,s*(.17-.338*up),s*(.518-.947*up),'YXZ');
   return place(wrist,[.439*s,.258,.186]);
  });
 };
}
function stage(board,e){
 const hero=board.point(e.from);
 const targets=e.hits.map(h=>lift(board.point(h.at),.09));
 // Set the fountain one pace beyond the caster and turn it into the court.
 const yaw=-.184;
 const base=shift(hero,.226,.047,-1.126);
 return {base,hero,targets,yaw};
}
export function deluge(art,board){
 const root=group(art.actors);
 root.name='Summon · Rain Crown';root.visible=false;
 let animate;
 function camera(s,e,t,ratio,wide){
  const {base,targets,yaw}=stage(board,e);
  const portrait=frame([lift(base,.813),lift(base,3.646)],ratio,yaw-.214+.942*t,.101,4.29,.394);
  const action=frame([...targets,lift(base,3.639),base],ratio,yaw+.243-.702*t,.297,5.88,.772);
  return cut(wide,portrait,action,t,.253,.452);
 }
 function update(f,s,e,t,time,view){
  animate??=porcelain(art,root);
  const {base,targets,yaw}=stage(board,e);
  const rise=pulse(t,.021,.218,.768,.989),shine=pulse(t,.184,.358,.521,.891);
  root.position.set(...lift(base,.211+.065*sin(TAU*t)+.119*rise));
  root.scale.setScalar(Math.max(.001,rise));root.rotation.y=yaw;
  const palms=animate(t);
  const halo=place(root,[0,2.245,-.598]);
  art.u.night.value=Math.min(.84,art.u.night.value+.265*rise);
  f.medallion(base,.774+.519*rise,aqua,.729*rise,-t*.761);
  f.glow(halo,1.79,ice,.311*rise);
  const v=smooth(.216,impact,t),tail=smooth(.546,.779,t);
  for(const [i,p] of targets.entries()){
   const hand=palms[p[0]<base[0]?0:1];
   const path=x=>flight(hand,p,x,.844+.19*grain(41+i));
   const point=path(v);
   ribbon(f,path,aqua,.89*shine,.046,22,tail,v,pearl);
   ribbon(f,x=>arc(path(x),TAU*x+t*5,.081*sin(x*PI)),ray,.686*shine,.018,19,tail,v);
   f.gleam(point,.27,pearl,shine,t*3);
   const wave=pulse(t,.395,impact,.686,.936),h=smooth(.416,.843,t);
   f.ring(p,.182+.429*h,.018,aqua,wave,21);
   for(let j=0;j<6;j++){
    const a=TAU*j/6+1.16*h,q=arc(p,a,.371,h*1.731);
    f.gem(q,lift(q,.131),.033,jade,pearl,wave,a);
    f.line(q,lift(q,-.371),.011,foil,wave*.811,0);
   }
   // Each ally gets a curtain of drops even on bridges, where the
   // fountain and the rescued patients can stand at different heights.
   for(let n=0;n<16;n++){
    const k=n+i*23,b=(t*2.71+grain(k))%1;
    const top=arc(p,k*2.399,.12+.493*grain(k+3),(1-b*b)*2.511);
    f.line(top,lift(top,.136*b),.012,n%2?pearl:aqua,wave*sin(PI*b),.01);
   }
  }
  for(const p of palms)f.gleam(p,.438,foil,shine,.67*t);
  f.illuminate(lift(base,1.491),aqua,.621*rise+.71*shine,.097*shine);
 }
 return {root,camera,update};
}
