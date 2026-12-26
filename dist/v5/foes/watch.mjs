// Joint-local additions to the river watch, before the stance and paint
// passes. Reuse the existing static batches, including their shadow pass.
import {PI,TAU,cos,sin,lerp,shift,tint,blend,STEEL,FUR,METAL,ENAMEL,
 LEATHER,GLAZE,gold,gilt,brass} from '../../shrine/forge.mjs';
import {direct,engrave,wire,line,sides} from '../../v2/glassfen/foes-craft.mjs';

const midnight='202131',blue='353743',silver='7492a3',warm='673921',hide='412331';

// The two leaf-shaped halves of a visor meet on a sharp medial ridge.
// Keep the whole sight line open, including in a three-quarter view.
function bevor(m,small){
 const n=small?8:14;
 for(const s of sides){
  const point=(x,y,z)=>[s*x,y,z];
  const edge=(u,t)=>{
   const q=u**1.58,roll=sin(PI*t);
   return point(u*(.098-.018*t+.005*roll),
    .085-.113*t+q*(.023+.031*t)+.009*sin(PI*u)*t,
    .158-.028*t+.012*roll-.084*q-.015*u);
  };
  const row=t=>line(n,u=>edge(u,t));
  const bands=[0,.033,.25,.58,.87,.952,1].map(row);
  for(let i=1;i<bands.length;i++){
   const base=i===1||i===6?gold:i===5?brass:blue;
   m.join(bands[i-1],bands[i],j=>tint(base,.76+.51*cos(j*PI/n)**2+.08*i),i===1||i>=5?METAL:STEEL,false);
  }
  for(const [strip,offset] of [[bands[0],-.033],[bands.at(-1),-.04]]){
   m.join(strip,strip.map(q=>shift(q,0,0,offset)),midnight,STEEL,false);
  }
  const side=bands.map(a=>a.at(-1));
  m.join(side,side.map(q=>shift(q,s*.004,.018,-.041)),midnight,STEEL,false);
  const ridge=line(6,t=>shift(edge(.78+.22*t,1-t),s*.006,0,.005));
  wire(m,ridge,[.001,.003,.006,.005,.006,.004,.002],gold);
  // Deep, tapered breaths cut into the steel. Each has one silver lip.
  for(let i=0;i<3;i++){
   const u=.245+.183*i;
   const slit=(k,a)=>shift(edge(u+.115*k+.036*a,.126+k*(.639-.056*i)),s*.001,0,.004);
   const slot=[slit(0,0),slit(.13,-1),slit(.72,-.8),slit(1,0),slit(.82,.74),slit(.1,1)];
   m.fan(slot,'0d0c18',LEATHER,slit(.48,0));
   wire(m,slot.slice(3).concat([slot[0]]),[.0005,.0016,.0016,.0004],silver,STEEL);
  }
  wire(m,line(n,t=>shift(edge(t,0),0,.001,.003)),.002,brass);
 }
 const spine=line(8,t=>[0,.111-.14*t,.149+.017*sin(t*PI)-.017*t*t]);
 wire(m,spine,[.006,.008,.005,.004,.003,.003,.003,.004,.001],gilt);
}
// Split the outer vane into barbs, sweeping up from a curved shaft. Keep
// a solid inner quill so the edge stays readable at board distance.
export function flightFeather(m,small,P){
 const n=small?11:23;
 for(const s of sides){
  const colour=s<0?'dbbf9d':'fff3db';
  const edge=(t,bend=0)=>{
   const at=t+.108*sin(t*PI);
   return P(at,s*(.018+.91*sin(t*PI)**.73)*(1+bend),-.21);
  };
  for(let i=0;i<n;i++){
   const t=i/n,u=(i+1)/n,v=(i+.46)/n;
   const a=P(t,0,.96),b=P(u,0,.96);
   const gap=(i*3+s*2)%7===1;
   const c=edge(t,gap?-.36:-.09),d=edge(u,-.038-.061*sin(87*u));
   const e=edge(v,.031+.06*sin(56*t));
   m.tri(a,c,e,tint(colour,.91+.066*sin(i)),FUR);
   m.tri(a,e,b,colour,FUR);
   m.tri(b,e,d,tint(colour,.87),FUR);
   if(!small&&i>1&&i<n-3)m.tri(lerp(a,d,.19),e,shift(lerp(a,d,.85),0,.003,.002),'fff9e6',FUR);
  }
 }
 wire(m,line(10,t=>P(t,0,1)),.0034,brass);
 wire(m,line(10,t=>P(t,0,1.15)),.0018,gilt);
}
function locks(m,small){
 for(const s of sides){
  const curl=(x,y,z)=>[x*s,y,z];
  for(let i=0;i<3;i++){
   const k=i*.009;
   const points=[curl(.044+k,.159,.09-k),curl(.068+k,.139,.078-k),
    curl(.072+k,.099,.063-k),curl(.063+k,.077,.061-k),
    curl(.062+k,.056,.073-k),curl(.075+k,.026,.064-k),
    curl(.069+k,.001,.072-k),curl(.053+k,-.012-i*.005,.082-k)];
   m.tube(points,[.013,.014,.011,.012,.009,.007,.005,.0006],i===0?'37202b':'231727',GLAZE,7);
   if(!small)wire(m,points.map(q=>shift(q,0,0,.009)),[.001,.002,.002,.003,.002,.001,.001,.0002],'87432a',FUR);
  }
  // Tucked plait and the small amber settings on its clasp.
  const braid=line(14,t=>curl(.083+.023*t+.006*cos(TAU*t*3),.099-.2*t,.033-.052*t));
  for(const k of sides){
   m.tube(braid.map((q,i)=>shift(q,s*k*.008*sin(i*1.52),0,.008*k*cos(i*1.52))),.01,k===1?'291826':'542934',GLAZE,6);
  }
  for(let i=4;i<14;i+=4){
   m.oval(braid[i],[.018,.008,.018],gold,METAL,8,3);
   m.oval(shift(braid[i],0,0,.017),[.006,.007,.004],'d03e16',ENAMEL,6,3);
  }
 }
 // Fold the brim in two stitched rows where it meets the face.
 for(const side of sides){
  const stitch=(t,h)=>{
   const a=t*1.56;
   return [side*(.121+h+.009*sin(6*a*side))*sin(a),
    .113+(.137+h+.009*sin(6*a*side))*cos(a),
    .055+.072*cos(a)+.009*sin(a*3*side)+.008];
  };
  wire(m,line(18,t=>stitch(t,.003)),.0034,brass);
  if(!small)for(let i=0;i<15;i++)m.rod(stitch((i+.16)/15,.009),stitch((i+.75)/15,.009),.0016,.0015,gilt,METAL,4,false);
 }
 const fringe=[[.041,.181,.103],[.017,.163,.12],[-.011,.156,.115],[-.04,.148,.094],[-.058,.13,.076],[-.057,.105,.07]];
 m.tube(fringe,[.004,.012,.013,.008,.005,.0005],'291924',GLAZE,7);
 m.tube(fringe.map(q=>shift(q,0,.004,.01)),[.001,.003,.003,.001,.001,.0002],'83492c',FUR,5);
}

// The three lames overlap towards the ankle. Raised outer wings at the
// knee and the outside strap distinguish the two sides even in silhouette.
function greave(m,s,bow,small,dye){
 const n=small?8:14;
 const place=(u,y,roll=0)=>{
  const a=u*1.56,t=Math.min(1,Math.max(0,(y+.217)/.164)),rise=sin(PI*t);
  const rx=(bow?.048:.056)+t*.011+rise*.006+roll;
  return [sin(a)*rx,y+.022*u*u+.006*s*u,cos(a)*(rx+.021+.002*t)];
 };
 const field=bow?blend(dye[1],blue,.45):blue;
 for(let i=0;i<3;i++){
  const y=-.226+i*.051;
  const arc=(dy,r)=>line(n,t=>place(2*t-1,y+dy,r));
  const rows=[arc(0,.001),arc(.004,.003),arc(.01,.003),arc(.058,-.001)];
  for(let j=0;j<3;j++)m.join(rows[j],rows[j+1],j===0?brass:j===1&&i===0?gold:tint(field,1+i*.09),j===1&&i===0?METAL:STEEL,false);
  for(const edge of sides){
   const pin=place(.83*edge,y+.014,.003);
   m.oval(pin,[.005,.005,.005],gold,METAL,6,3);
  }
 }
 for(const side of sides){
  wire(m,line(7,t=>place(.978*side,-.215+t*.165,.003)),.003,brass);
  wire(m,line(6,t=>place(.056*side*(1+.6*t),-.224+t*.165,.005)),.002,gold);
 }
 const wing=[[.026,-.027,.091],[.055,-.062,.076],[.079,-.024,.047],
  [.078,.064,.013],[.066,.049,.055],[.039,.036,.078]].map(([x,y,z])=>[s*x,y,z*(bow?.91:1)]);
 const peak=[s*.066,.002,bow?.081:.094],inner=wing.map(q=>lerp(q,peak,.19));
 m.join(wing,inner,gold,METAL);m.fan(inner,dye[1],ENAMEL,peak);
 m.fan(wing.slice().reverse(),midnight,STEEL,[s*.047,.001,.034]);
 wire(m,[wing[1],peak,wing[3]],[.002,.004,.001],gilt);
 // Padded ankle, welt and studded wrap. Stop above the existing sole.
 const shoe=bow?-.017:0;
 m.lathe([0,shoe,0],[[-.251,.047,.054],[-.237,.052,.063],[-.232,.055,.064],[-.223,.054,.064],
  [-.209,.051,.061]],j=>[hide,brass,warm,hide][j],LEATHER,12,0,.65,null,false);
}
function vambrace(m,s,bow,dye){
 const at=(t,u,r=0)=>{
  const a=1.47*u+.41*s;
  const w=(bow?.044:.05)+.018*t+.005*sin(t*PI)+r;
  return [w*sin(a),-.186+t*(.141+.031*(1-u*u))+.014*u*u,(w+.009)*cos(a)];
 };
 const rims=[0,.048,.139,.45,.83,.96,1].map((v,i)=>line(10,t=>at(v,t*2-1,i===1||i===5?.004:.001)));
 for(let i=1;i<rims.length;i++)m.join(rims[i-1],rims[i],i===1||i===6?gold:i===2||i===5?brass:
  i===3?dye[1]:blend(dye[1],blue,.36),i===1||i===6?METAL:STEEL,false);
 for(const k of sides){
  wire(m,line(5,t=>at(t,k,.004)),.003,brass);
  wire(m,[at(.14,0,.004),at(.52,.46*k,.004),at(.89,0,.004)],[.001,.004,.001],gold);
 }
 m.oval(at(.51,0,.006),[.011,.019,.01],dye[2],ENAMEL,8,4);
}
export function armour(actor,opening,small,dye){
 const bow=actor.ranger,head=direct(actor.neck);
 if(opening){
  const crown=head.getObjectByName(bow?'Kingfisher diadem':'Mitre of the submerged bell');
  engrave(crown,m=>(bow?locks:bevor)(m,small));
 }
 for(const {elbow,sign} of actor.arms){
  const cuff=direct(elbow);
  cuff.scale.x*=1.07;cuff.scale.z*=1.06;
  engrave(cuff,m=>vambrace(m,sign,bow,dye));
 }
 for(const {sign,thigh,shin,foot} of actor.legs){
  const boot=direct(foot),leg=direct(shin);
  direct(thigh).scale.x*=1.107;
  leg.scale.x*=1.087;leg.scale.z*=1.046;
  boot.scale.x*=1.165;
  engrave(leg,m=>greave(m,sign,bow,small,dye));
 }
}
