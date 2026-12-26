// Small fittings shared by the five hand-built river models. The braided
// enamel band and its separate brass leaves follow the front of the tray.
import {Forge,PI,TAU,sin,cos,shift,WOOD,METAL,GLOW,GLAZE,gold,gilt,brass} from '../shrine/forge.mjs';
import {star,strut,lantern} from '../shrine/road-craft.mjs';

const enamels=['','0e675f','225790','8f1b1f','552979','8b3c18'];
export function brasswork(art,shape,act){
 const m=new Forge(),z=shape.z1+.164,span=shape.x-shape.cut;
 const enamel=enamels[act];
 // A shaped brass escutcheon behind the engraved tablet.
 const cheek=act<3?1.38:1.75;
 for(const side of [-1,1]){
  const P=(x,y,d=0)=>[x*side,y,z+d];
  const cx=cheek+.17;
  const ends=[P(cheek-.16,-.10,.025),P(cheek+.06,-.10,.025),P(cx+.19,-.36,.025),
   P(cheek+.06,-.666,.025),P(cheek-.16,-.666,.025)];
  m.panel(ends,'a46228',METAL,.068);
  for(let i=1;i<ends.length;i++)strut(m,ends[i-1],ends[i],.023,gilt,METAL);
  const seal=P(cx-.067,-.38,.043);
  m.ring(seal,.001,.153,enamel,GLAZE,20,'xy');
  m.ring(shift(seal,0,0,.005),.126,.157,gold,METAL,20,'xy');
  star(m,shift(seal,0,0,.017),.107,'ffda85',act===2?12:8);
  const start=cx+.25,end=span*.87,arches=act<3?7:10;
  // A pair of engraved gold waves crossing at tiny enamel lozenges.
  for(const sign of [-1,1]){
   const line=[];
   for(let i=0;i<=arches*6;i++){
    const u=i/(arches*6);
    line.push(P(start+(end-start)*u,-.144+sign*.076*sin(PI*u*arches),.004));
   }
   m.tube(line,.012,sign>0?'efb34d':'ae7030',METAL,4);
  }
  for(let i=0;i<arches;i++){
   const jewel=P(start+(end-start)*(i+.5)/arches,-.144,.007);
   const jewelTip=shift(jewel,0,0,.031);
   for(const a of [-1,1])for(const b of [-1,1]){
    m.tri(jewelTip,shift(jewel,a*.071),shift(jewel,0,b*.043),b===1?gilt:'b87931',METAL);
   }
  }
  // Faceted metal shoes keep the enamel clear of the water.
  const k=span*.924;
  for(const dy of [-.04,-.23,-.76]){
   const top=dy===-.76?brass:gold;
   m.box(P(k,dy,.004),[.347,.041,.067],top,METAL);
   for(const s of [-1,1])m.oval(P(k+s*.132,dy,.042),[.029,.026,.02],gilt,METAL,6,3);
  }
 }
 const trim=m.bake(art.hidden,art.paint);
 trim.name='Gilded leaves and braided brass · Act '+act;
 return trim;
}

export function pierLight(m,p,h=1.6,colour='225579'){
 const Q=y=>shift(p,0,y);
 m.rod(Q(-.17),Q(h),.094,.071,'603625',WOOD,9);
 for(const y of [.12,.22,h-.14,h-.06])m.rod(Q(y-.024),Q(y+.024),.108,.108,gold,METAL,9);
 m.lathe(Q(h),[[0,.106],[.06,.176],[.092,.18]],brass,METAL,10);
 lantern(m,Q(h+.092),.94,true,colour);
}

// Sacrificial brass cups, each with a small shell of translucent wax.
// They share a waterline but do not repeat one rigid screen-space motion.
export function lanternFloat(m,p,k,hue){
 const q=new Forge();
 q.lathe([0,0,0],[[-.046,.134],[.049,.229],[.083,.236],[.095,.174]],
  j=>[hue,gold,brass][j],METAL,12);
 for(let i=0;i<8;i++){
  const t=TAU*i/8;
  const P=(a,r,h)=>[r*sin(a),h,r*cos(a)];
  const tip=P(t,.247,.257);
  for(const s of [-1,1]){
   const middle=P(t+s*.376,.216,.147);
   q.quad(P(t,.16,.075),P(t+s*.365,.151,.078),middle,tip,i%2?hue:'e58a31',GLAZE);
   strut(q,middle,tip,.008,gilt,METAL,3);
  }
 }
 q.lathe([0,0,0],[[.092,.084],[.211,.081],[.24,.056]],'f8d591',GLAZE,9);
 q.lathe([0,0,0],[[.238,.012],[.275,.039],[.305,.025],[.386,.002,.003,.021]],
  'ffe486',GLOW,7);
 m.stamp(q,p,0,k);
}

export function ripples(m,r,p,radius,colour='93c5bc'){
 for(let j=0;j<3;j++){
  const y=.019+j*.005,d=radius+j*.146;
  for(let k=0;k<4;k++){
   const angle=k*PI/2+r(0,.19),points=[];
   for(let i=0;i<9;i++){
    const a=angle+i*.126;
    points.push(shift(p,d*cos(a),y,.63*d*sin(a)));
   }
   m.tube(points,[.001,.008,.012,.014,.017,.013,.012,.007,.001],j===2?'428396':colour,GLAZE,3);
  }
 }
}
