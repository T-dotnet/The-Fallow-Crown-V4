// The officer's parade fittings belong only to the Last Key. Bake the
// chased metal into its existing bones, including the key as it levels
// for a charge. The Foreshore portrait, reins and cloth stay unmodified.
import {veyra as captain} from '../shrine/foreshore-veyra.mjs';
import {PI,TAU,cos,sin,shift,lerp,tint,ENAMEL,METAL,STEEL,gold,gilt,brass} from '../shrine/forge.mjs';
import {engrave,bezel,sides,line} from '../v2/glassfen/foes-craft.mjs';
import {wire} from './cast-regalia.mjs';

const lapis='12347f',wine='821020',red='cf1721',cyan='4cdedb',black='121932';

// Engraved wing blades share the clock's paired silhouette. Gilt lips,
// steep central ridges and a dark reverse catch distinct moving highlights.
function blade(m,start,end,w,colour){
 const dx=end[0]-start[0],dy=end[1]-start[1],r=w/Math.hypot(dx,dy);
 const f=(t,u,d=0)=>shift(lerp(start,end,t),-dy*u*r,dx*u*r,w*d);
 const edge=[start,f(.285,-.83),f(.617,-.73),end,f(.51,1),f(.221,.873)];
 const lip=edge.map(p=>lerp(p,f(.413,0,.22),.193));
 m.join(edge,lip,gilt,METAL);
 const vein=f(.426,0,.595),back=f(.374,0,-.298);
 for(let i=0;i<6;i++){
  const j=(i+1)%6;
  m.tri(lip[i],lip[j],vein,tint(colour,i<3?.76:1.09),ENAMEL);
  m.tri(edge[j],edge[i],back,i%2?brass:gold,METAL);
 }
 wire(m,[f(.021,0,.074),vein,f(.938,0,.072)],[.0026,.004,.0012],gold,METAL,4);
 for(let i=0;i<3;i++){
  const u=.304+i*.113;
  m.tri(f(u,0,.621),f(u+.094,.569,.281),f(u+.062,0,.625),gilt,METAL);
 }
}
function clasp(m,p,w,c){
 const P=(u,v,d=0)=>shift(p,u*w,v*w,d*w);
 m.rod(P(0,0,-.3),p,w,w*.91,brass,METAL,12);
 m.ring(P(0,0,.015),w*.711,w*.933,gilt,METAL,16,'xy');
 const points=line(8,t=>P(sin(TAU*t)*.738,cos(TAU*t)*.738,.011)).slice(1);
 m.fan(points,c,ENAMEL,P(0,0,.461));
 m.tri(P(-.492,.48,.086),P(-.296,.254,.308),P(-.103,.599,.149),'e9ffff',ENAMEL);
}
function circlet(m){
 for(const s of sides){
  const root=[s*.112,.187,.046];
  for(let j=0;j<3;j++){
   const tip=[s*(.194+.033*j),.397-.065*j,-.095-.023*j];
   blade(m,shift(root,s*.002*j,-.009*j,-.013*j),tip,.029,j===1?lapis:red);
  }
  clasp(m,[s*.121,.19,.063],.034,cyan);
 }
}
function shoulder(m,s){
 const root=[s*.113,-.053,.091];
 // Work in the spaulder's own frame. Both wings follow the solved elbow,
 // so a thrust or a bow can never leave the ornaments hanging in space.
 for(let i=0;i<3;i++){
  blade(m,shift(root,0,-.013*i,-.031*i),[s*(.18+.025*i),.087-.031*i,-.003-.043*i],.027,i===0?red:lapis);
 }
 clasp(m,root,.042,wine);
}
function charger(m){
 for(const s of sides){
  // Fold two feathers against each cheek, clear of the eye and bridle.
  const root=[s*.105,.105,.089];
  for(let i=0;i<2;i++)blade(m,root,[s*(.185+.026*i),.195-.048*i,-.061-.029*i],.026,i?lapis:red);
  clasp(m,shift(root,0,0,.014),.026,cyan);
 }
 // A ruby cut across the bend of the chamfron and a miniature hour hand.
 const p=(x,y,d=0)=>[.068*x,.173+.015*y-.013*x*x+d,.109-.067*y];
 for(let j=0;j<8;j++){
  const a=j*PI/4,h=j===4?1.69:j%2?.697:.989;
  m.tri(p(.253*sin(a-.409),.253*cos(a-.409),.018),p(h*sin(a),h*cos(a),.016),
   p(.253*sin(a+.409),.253*cos(a+.409),.018),gilt,METAL);
 }
 const ring=(size,d)=>line(16,t=>p(size*sin(t*TAU),size*cos(t*TAU),d));
 m.join(ring(.274,.024),ring(.443,.014),gold,METAL,false);
 m.fan(ring(.282,.023).slice(1),red,ENAMEL,p(0,0,.039));
}
function wards(m){
 // Leave the three holes and every tooth exactly the size of the clock's
 // key. Dark enamel channels separate the gilded loops at tactical scale.
 for(const s of sides){
  for(const [cx,cy,r,z] of [[0,.901,.109,.031],[-.128,.801,.098,.033],[.128,.801,.098,.035]]){
   const at=(u,w=0)=>[cx+(r+w)*cos(TAU*u),cy+(r+w)*sin(TAU*u),s*z];
   for(let i=0;i<24;i++){
    const a=i/24,b=(i+1)/24;
    m.quad(at(a,-.006),at(a,.006),at(b,.006),at(b,-.006),i%4?lapis:cyan,ENAMEL);
   }
  }
  for(const h of [.49,.643]){
   m.box([.16,h,s*.028],[.142,.014,.003],wine,ENAMEL);
   for(let i=0;i<4;i++){
    const x=.108+i*.033;
    m.quad([x-.008,h,s*.031],[x,h-.007,s*.031],[x+.008,h,s*.031],[x,h+.007,s*.031],gilt,METAL);
   }
  }
  const P=(x,y,d=.031)=>[.078+x,.567+y,s*d];
  bezel(m,[P(0,.055),P(.031,0),P(0,-.055),P(-.031,0)],P(0,0,.046),cyan,gold);
 }
 for(const [h,r] of [[.221,.033],[.322,.036],[-.453,.028]]){
  m.lathe([0,h,0],[[-.032,r],[-.024,r+.004],[.023,r+.004],[.031,r]],(j,i)=>j===1?i%2?lapis:black:gold,STEEL,10,0,0,null,false);
 }
}

export function veyra(art){
 const a=captain(art);
 a.root.traverse(o=>{
  if(!o.isMesh)return;
  if(o.name==='Scar and amber eyes'&&o.material!==art.paint&&o.material.userData.ready)
   a.ready=o.material.userData.ready;
  else if(o.name==='Cavalry helmet')engrave(o,circlet);
  else if(o.name==='Lamellar spaulder')engrave(o,m=>shoulder(m,Math.sign(o.position.x)));
  else if(o.name==='Chamfron and bridle')engrave(o,charger);
  else if(o.name==='The Last Key')engrave(o,wards);
 });
 return a;
}
