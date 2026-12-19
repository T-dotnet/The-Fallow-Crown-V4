// The crossing occupies five traversable cells. The plank tops and
// handrails keep the original contact heights and the same sag.
import {PI,TAU,sin,cos,rng,shift,add,arc,spin,tint,METAL,WOOD,CLOTH,brass,gold} from './forge.mjs';
import {STEEL} from './materials.mjs';

export function plank(m,p,width,length,c,yaw,index){
 const r=rng(41317+index*7121);
 // Leave a narrow joint even at the ends of two oppositely canted boards.
 const a=Math.min(width,.139-length*Math.abs(yaw))*.5,b=length*.5;
 const face=(x,z,y=.0445)=>add(p,spin([x,y,z],yaw));
 const notch=r(.011,.026),edge=[
  [-a,-b+notch],[-a,b-.012],[-a+.014,b],[a-.02,b],[a,b-notch],[a,-b],[0,-b+.004]
 ];
 const level=(h,d)=>edge.map(([x,z])=>face(x*(1-d/a),z*(1-d/b),h));
 const top=level(.0445,.008),wide=level(.035,0),base=level(-.0445,.002);
 m.fan(top,c,WOOD);
 m.join(top,wide,i=>tint(c,i%3===0?1.137:1.26),WOOD);
 m.join(wide,base,i=>tint(c,i===0||i===4?.73:.84),WOOD);
 m.fan(base.reverse(),tint(c,.6),WOOD);
 // A wedge split along a growth ring. Set the shadow and the pale new
 // wood on opposite sides of the break, following the board's yaw.
 for(const s of [-1,1]){
  const x=s*r(.014,.034),z=(b-.016)*s;
  const F=(u,v)=>face(x+u,z-v*s,.046);
  const end=F(-.003,r(.069,.233)),corner=F(.004,.045);
  m.tri(F(-.008,0),corner,end,tint(c,.58),WOOD);
  m.tri(F(.01,.008),corner,end,tint(c,1.31),WOOD);
  // A hand-forged, square-headed nail in its dark socket.
  const rivet=(w,y)=>[[-w,w],[w,w],[w,-w],[-w,-w]].map(([x,t])=>face(x,s*.36+t,y));
  m.join(rivet(.019,.0447),rivet(.013,.05),'453932',STEEL);
  m.quad(...rivet(.013,.05),'b08857',METAL);
 }
 if(index%3!==0){
  const x=r(-.035,.035),z=r(-.189,.016);
  m.tri(face(x,z,.0459),face(x+.006,z+.044,.0459),face(x+.009,z+.269,.0459),tint(c,.81),WOOD);
 }
}

export function pierPost(m,p,sign){
 const P=(x,y,z)=>shift(p,x,y,z*sign);
 const body=[[ -.16,.072],[.47,.062],[.532,.061],[.542,.051]];
 m.lathe(p,body,(j,i)=>j===2?'976544':i%3?'603a27':'75452a',WOOD,7);
 // The posts sit in the fen. A dark iron shoe and a bronze ferrule take
 // the load while two and a half turns of flax bind the rail to the pole.
 m.lathe(p,[[.084,.07],[.093,.079],[.147,.077],[.16,.071]],i=>['795330','473e3b','85673d'][i],STEEL,7,0,0,null,false);
 m.lathe(p,[[.482,.059],[.485,.069],[.514,.067],[.52,.059]],i=>[brass,'b7753c',gold][i],METAL,7,0,0,null,false);
 const lash=Array.from({length:21},(_,i)=>arc(p,PI*.25*i,.07,.374+.00325*i));
 m.tube(lash,.016,'c09863',CLOTH,4,true);
 m.tube([P(.038,.454,.058),P(-.027,.399,.087),P(-.022,.373,.076),P(-.036,.327,.055)],
  [.012,.014,.013,.008],'97673d',CLOTH,4,true);
 m.rod(P(0,.098,.058),P(0,.098,.083),.017,.014,'99734e',METAL,5);
}

export function stringer(m,p,sign){
 const P=(x,y,z=0)=>shift(p,x,y,z*sign);
 m.box(P(.5,.136),[1.004,.118,.074],'543420',WOOD);
 for(const dir of [-1,1]){
  const x=dir>0?0:1;
  m.rod(P(x+.016*dir,.019),P(x+.231*dir,.098),.034,.022,'6a442c',WOOD,5,false);
 }
 // Twist the polygonal section along the droop. Its facets alternate
 // shade instead of adding a second parallel, unconnected cable.
 const ring=i=>Array.from({length:4},(_,j)=>{
  const t=i/12,a=j*TAU/4+i*.324;
  return P(t,.401-sin(PI*t)*.105+sin(a)*.015,cos(a)*.015);
 });
 let prev=ring(0);
 for(let i=1;i<=12;i++){
  const next=ring(i);
  m.join(prev,next,j=>j%2?'a47447':'d7ae70',CLOTH);
  prev=next;
 }
}
