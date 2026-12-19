// A clenched glove in the existing hand socket. +Y follows the grip,
// +Z points through the knuckles, with the thumb on the inside of the arm.
import {PI,sin,cos,add,sub,mul,unit,cross,tint,lerp,brass,gold,gilt,METAL,STEEL,LEATHER} from './forge.mjs';
import {facet} from './crown-work.mjs';

const leather='67311f',lining='422019',oxblood='893721';

function palm(m,s){
 // A concave palm cups the far side of the handle. Narrowing at the
 // little finger leaves the heel of the glove free to meet the cuff.
 const form=[[.041,-.008],[.042,-.024],[.031,-.043],[.004,-.054],[-.024,-.046],
  [-.039,-.029],[-.037,-.005],[-.025,-.003],[-.015,-.018],[.002,-.022],[.019,-.013]];
 let previous;
 for(const [h,w,depth] of [[-.051,.61,-.004],[-.04,.92,-.003],[-.018,1.07,-.001],[.026,1.04,0],[.043,.86,-.001],[.05,.52,-.006]]){
  const row=form.map(([x,z])=>[s*x*w,h+.07*x,z*w+depth]);
  if(previous)m.join(previous,row,i=>i>=6?lining:i<2?'753721':leather,LEATHER);
  else m.fan(row,lining,LEATHER);
  previous=row;
 }
 m.fan(previous,leather,LEATHER);
}

function digit(m,s,i){
 // Wrapped sword leather is a little thicker than the shield handle.
 const grip=s>0?.023:.021,y=.039-i*.025,scale=[1,1,.944,.863][i];
 const width=scale*.0148;
 const P=(a,h,r)=>[s*r*sin(a),h,r*cos(a)];
 const radial=(t,k)=>[s*sin(t)*cos(k),sin(k),cos(t)*cos(k)];
 const curve=[
  [2.53,-.003,1],[2.01,0,1.04],[1.55,.001,1],[1.03,.001,.91],
  [.53,0,.86],[.028,-.003,.81],[-.52,-.005,.75],[-.94,-.005,.62],[-1.13,-.005,.23]
 ];
 const tinting=['803e24','6d301d','833b22','663120'];
 let prev;
 for(const [a,dy,w] of curve){
  const r=grip+width*w*.83;
  const q=P(a,y+dy+(i-1.5)*.001*a,r);
  const row=Array.from({length:7},(_,j)=>{
   const n=radial(a,-s*2*PI*j/7);
   const c=tint(tinting[i],1-.24*Math.abs(n[1])+.11*n[2]);
   return {p:add(q,mul(n,width*w)),n,c};
  });
  if(prev)for(let j=0;j<row.length;j++){
   const k=(j+1)%row.length;
   for(const v of [prev[j],row[j],row[k],prev[j],row[k],prev[k]])m.v(v.p,v.n,v.c,LEATHER);
  }
  prev=row;
 }
 m.fan(prev.map(v=>v.p),leather,LEATHER);

 // Articulated knuckle scales. The outer lip and the hollow between
 // fingers remain legible when the hand rolls away from the key light.
 const face=(t,k,lift=0)=>{
  const a=2.33-t*1.77+.15*k*k*sin(PI*(2*t-1));
  const r=grip+scale*(.028+.0036*sin(PI*t)-.005*k*k-.004*t)+lift;
  return P(a,y+.0013+.0122*scale*k-.002*t,r);
 };
 const rail=[-1,-.75,.26,.8,1];
 for(let j=0;j<5;j++)for(let k=0;k<4;k++){
  const a=j/5,b=(j+1)/5,x=rail[k],z=rail[k+1];
  const edge=j===0||j===4||k===0;
  const colour=edge?j===4?gold:brass:k===3?'9aa7a7':k===2?'4b6380':'284061';
  m.quad(face(a,x),face(a,z),face(b,z),face(b,x),colour,edge?METAL:STEEL);
 }
 const P0=(u,v,d=.0017)=>face(.49+u*.189,v*.72,d);
 facet(m,P0(-1,0),P0(0,1),P0(1,0),P0(0,-1),P0(0,0,.0045),gilt,gold,brass);
}

export function gauntlet(m,s){
 palm(m,s);
 for(let i=0;i<4;i++)digit(m,s,i);
 // The thumb crosses the curled index and rests on the middle finger.
 const thumb=[[-.023,.017,-.034],[-.033,.029,-.023],[-.039,.037,-.003],
  [-.037,.042,.019],[-.028,.037,.037],[-.017,.023,.047],
  [-.01,.013,.048],[-.008,.008,.045],[-.009,.006,.043]].map(([x,y,z])=>[s*x,y,z]);
 m.tube(thumb,[.019,.02,.018,.016,.015,.014,.012,.008,.003],oxblood,LEATHER,7,true);
 // Fit a half-shell to the back of the thumb, leaving pliable hide
 // between the steel and the wrapped grip even at the knuckle.
 const row=(i,r)=>{
  const axis=unit(sub(thumb[i+1],thumb[i-1]));
  const side=unit(cross(axis,[-s,0,0])),out=unit(cross(side,axis));
  return Array.from({length:8},(_,j)=>{
   const t=(j-3.5)*.41;
   return add(thumb[i],add(mul(side,r*sin(t)),mul(out,r*cos(t))));
  });
 };
 const a=row(1,.0214),b=row(2,.0199),c=row(3,.0178),d=row(4,.0162);
 m.join(a,b,'233651',STEEL,false);
 m.join(b,c,'304866',STEEL,false);
 const welt=c.map((v,i)=>lerp(v,d[i],.17));
 m.join(c,welt,gold,METAL,false);
 m.join(welt,d,'38597a',STEEL,false);
}
