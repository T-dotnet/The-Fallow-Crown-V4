// The Ridge Sentry. The curved beak on her temple is repeated in the
// recurves and the two steel points that flank the ibises on her sleeves.
import {PI,TAU,zero,sin,cos,shift,lerp,rgb,group,
 METAL,CLOTH,WOOD,GLOW} from '../../shrine/forge.mjs';
import {LEATHER,ENAMEL,STEEL,BROCADE} from '../../shrine/materials.mjs';
import {sides,gilt,brass,gold,copper,teal,jade,lapis,red,wine,coal,cream,
 line,wire,reflect,drop,bezel,reed,engrave,remake,direct} from './foes-craft.mjs';

function ibis(m){
 // Carved ivory bird over a bed of green glass. The neck turns around
 // the hood, leaving the painted eyes open on both sides.
 const p=[.111,.169,.083];
 wire(m,[p,[.145,.21,.066],[.167,.241,.077],[.149,.264,.098],[.118,.254,.123]],
  [.027,.019,.013,.024,.021],cream,ENAMEL,7);
 const beak=[[.115,.252,.132],[.092,.241,.154],[.073,.228,.168],[.069,.212,.17]];
 wire(m,beak,[.014,.009,.006,.0004],coal,STEEL,6);
 wire(m,beak.map(v=>shift(v,0,.005,.003)),[.006,.003,.001,.0003],brass);
 drop(m,[.138,.261,.126],.007,.008,red);
 bezel(m,[[.089,.177,.084],[.143,.136,.04],[.177,.179,.015],[.132,.224,.068]],shift(p,.025,0,.016),lapis,gilt);
 for(let i=0;i<5;i++){
  const t=i/4;
  const from=[.114+.018*t,.184-.013*t,.084-.021*t];
  const tip=[.196+.046*t,.271-.132*t,-.113-.042*t];
  reed(m,(x,u,d=0)=>shift(lerp(from,tip,u),.035*sin(PI*u)+.014*d,.018*x,.011*x),i%2?jade:gilt,i%2?ENAMEL:METAL);
 }
 const chain=[[.139,.152,.064],[.148,.109,.068],[.141,.088,.071],[.142,.052,.082]];
 wire(m,chain,.0023,gold);
 for(const q of chain.slice(1))drop(m,q,.005,.009,red);
 drop(m,[.142,.031,.082],.008,.021,teal);
 const hem=(t,w,d=0)=>[.122*sin(t),.163+.021*cos(t*1.1)+.013*w,.113*cos(t)+.019+d];
 for(let i=-5;i<5;i++){
  const t=i*.18;
  m.quad(hem(t,-1),hem(t+.18,-1),hem(t+.18,1),hem(t,1),i%2?teal:lapis,ENAMEL);
  drop(m,hem(t+.09,0,.001),.004,.008,i%2?jade:gold);
 }
 for(const s of sides)wire(m,line(14,t=>hem((2*t-1)*.92,s)),.0023,gilt);
}

// The outer shoulder is a cocked wing. Five vanes share the same shoulder
// pivot, each folded along its shaft with the final barb split in two.
function flight(m,s){
 const F=reflect(s);
 const draw=s>0;
 m.lathe(zero,[[-.223,.048,.048],[-.186,.062,.059],[-.132,.058,.068],[-.062,.07,.07],[.01,.066,.073],[.047,.042,.044]],
  i=>[lapis,'457d6a','5a8777','345e4a',teal][i],BROCADE,12,0,.57);
 for(const y of [-.189,-.163])m.rod([0,y,0],[0,y+.008,0],.064,.065,gold,METAL,10,false);
 m.lathe(F(.02,0,0),[[-.094,.078,.094],[-.082,.083,.101],[-.021,.096,.105],[.029,.089,.092],[.067,.037,.04]],
  i=>[brass,lapis,teal,coal][i],STEEL,12,0,.46,(p,a)=>shift(p,0,-s*.021*sin(a)));
 for(let j=0;j<5;j++){
  const t=j/4;
  const a=F(.037+.025*t,.023-.014*t,.072-.139*t);
  const b=F(.145-.046*t,-.128+(draw?.16:.119)*t,-.025-.193*t);
  const P=(u,v,d=0)=>shift(lerp(a,b,v),s*((.039+.014*t)*sin(PI*v)+.012*d),u*.022,u*.029);
  const rim=[P(0,0),P(-1,.22),P(-.95,.58),P(-.77,.76),P(-.33,.717),
   P(0,1),P(.81,.758),P(.64,.623),P(.97,.51),P(.83,.22)];
  const tip=P(0,.438,.68);
  m.fan(rim,j%2?'ebd9b2':j<3?jade:teal,ENAMEL,tip);
  wire(m,[rim[0],tip,rim[5]],[.004,.003,.0004],j%2?brass:gilt);
  for(const d of sides)for(let k=0;k<3;k++){
   const h=.173+k*.144;
   m.tri(P(0,h,.64),P(.731*d,h+.13,.34),P(0,h+.053,.62),d<0?gold:cream,METAL);
  }
 }
 drop(m,F(.061,.012,.09),.015,.026,red);
}

function bow(m){
 // These exact tips are also the anchors of the articulated draw string.
 const ends=[[-.027,-.53,.014],[.014,.54,.014]];
 for(const s of sides){
  const end=ends[s<0?0:1];
  const centre=[[0,0,.019],[.005,.074*s,.042],[.021,.111*s,.081],[.033,.178*s,.129],
   [.031,.227*s,.142],[.024,.293*s,.132],[.009,.357*s,.091],[-.008,.414*s,.028],
   [-.011,.448*s,-.013],[end[0],.48*s,-.034],[end[0],.506*s,-.027],end];
  const w=[.018,.021,.023,.025,.024,.021,.017,.013,.012,.011,.008,.006];
  // Oblong horn limbs with a different material along each side. The
  // profile follows the tangent past the point where the tip curls back.
  const at=(i,u,d=0)=>{
   const p=centre[i],a=centre[Math.max(0,i-1)],b=centre[Math.min(i+1,11)];
   const angle=Math.atan2(b[2]-a[2],s*(b[1]-a[1]));
   return shift(p,w[i]*u,-s*w[i]*d*sin(angle),w[i]*d*cos(angle));
  };
  let last;
  for(let i=0;i<12;i++){
   const ring=[at(i,-1,.18),at(i,-.79,.64),at(i,0,.81),at(i,.79,.64),
    at(i,1,.18),at(i,.89,-.53),at(i,0,-.66),at(i,-.89,-.53)];
   if(last)for(let j=0;j<8;j++){
    const k=(j+1)%8;
    m.quad(last[j],last[k],ring[k],ring[j],[gold,teal,lapis,gilt,brass,wine,red,copper][j],
     j===1||j===2?ENAMEL:j===5||j===6?WOOD:METAL);
   }
   if(!i||i===11)m.fan(ring,gold,METAL);
   last=ring;
  }
  for(const i of [1,3,7,9,10])m.rod(centre[i],lerp(centre[i],centre[i+1],.19),w[i]*1.09,w[i]*1.06,i===9?cream:gold,METAL,8,false);
  wire(m,centre.map((p,i)=>at(i,0,.86)),.0028,gilt);
  for(let j=0;j<4;j++){
   const a=at(2+j,.79,.67),b=shift(at(4+j,.36,.83),.046-.006*j,.045*s,.051);
   reed(m,(x,t,d=0)=>shift(lerp(a,b,t),.021*x+.024*sin(PI*t),.002*s*d,-.014*x+.019*d),
    j%2?cream:gold,j%2?ENAMEL:METAL);
  }
  drop(m,at(2,0,.86),.014,.027,red);
  const head=at(9,0,.76);
  wire(m,[head,shift(head,.003,.024*s,.012),shift(head,.002,.006*s,.031),shift(head,0,-.009*s,.047)],
   [.011,.014,.006,.001],gilt,METAL,6);
 }
 m.rod([0,-.077,.021],[0,.077,.021],.019,.019,wine,LEATHER,10);
 for(let i=0;i<8;i++){
  const y=-.076+i*.019;
  m.rod([0,y,.021],[0,y+.014,.021],.021,.021,i===0||i===7?gold:'86372b',i===0||i===7?METAL:LEATHER,8,false);
 }
 // motion.mjs trims exactly this rod when it installs the working string.
 m.rod(ends[0],ends[1],.002,.002,cream,WOOD,5,false);
}
function broadhead(m){
 m.rod(zero,[0,0,.593],.006,.0044,'b68a44',WOOD,6);
 for(let j=0;j<3;j++){
  const a=j*TAU/3,q=(r,z)=>[r*cos(a),r*sin(a),z];
  m.quad(q(.005,.021),q(.025,.037),q(.014,.107),q(.005,.117),j?red:cream,CLOTH);
 }
 for(const s of sides){
  const q=(x,y,z)=>[x,s*y,z];
  m.fan([q(0,0,.636),q(-.024,0,.553),q(0,0,.576),q(.024,0,.553)],'cedbd2',STEEL,q(0,.009,.595));
  m.tri(q(0,.007,.62),q(s*.014,.007,.565),q(0,.013,.584),'ff9139',GLOW);
 }
}
export function armSentry(a){
 engrave(direct(a.neck),ibis);
 for(const {shoulder,sign} of a.arms)remake(direct(shoulder),m=>flight(m,sign));
 remake(a.sword,bow);
 a.stave=a.sword;
 a.stave.name='Bow of the ibis';
}
export function fitArrow(a){
 remake(a.nocked,broadhead);
 // The effect renderer samples a .788-unit shaft. Its proxy shares the
 // nock so both conventions resolve to the same point on the moving model.
 const shaft=a.shaft=group(a.nocked);
 shaft.scale.z=.636/.788;
 shaft.name='Arrow flight origin';
 const {pigment,surface}=a.nocked.geometry.attributes;
 let previous;
 return kind=>{
  shaft.visible=a.nocked.visible;
  if(!a.nocked.visible||kind===previous)return;
  previous=kind;
  const c=rgb(kind==='volley'?'9ff642':'ff7821');
  for(let i=0;i<surface.count;i++)if(surface.getX(i)===GLOW)pigment.setXYZ(i,...c);
  pigment.needsUpdate=true;
 };
}
