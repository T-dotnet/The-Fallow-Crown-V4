// Bones, wax, rope and ragged cloth. Every creature in the dungeon is
// built from these pieces and moves by its own pose function.
import {TAU,PI,sin,cos,zero,arc,shift,add,mul,lerp,blend,tint,gold,gilt,brass,ivory,
 METAL,GLOW,CLOTH,ENAMEL,STEEL,HORN} from '../../shrine/forge.mjs';
import {line,wire,sides,night,enamel,stud,crystal,vane,seal} from '../../lantern/foes-work.mjs';
import {figure} from './chisel.mjs';
export {figure,line,wire,sides,night,enamel,stud,crystal,vane,seal};
export {TAU,PI,sin,cos,zero,arc,shift,add,mul,lerp,blend,tint,gold,gilt,brass,ivory,METAL,GLOW,CLOTH,ENAMEL,STEEL,HORN};

export const bone='e9dcb6',marrow='a88a5c',iron='39414f',rust='8a452b',ember='ff8a24',fire='ffd35e',teal='4be0c8',frost='bdf3ff',violet='b48cff';

// A long bone: two rounded knuckles at each end and a waisted shaft.
export function bonePiece(m,a,b,r=.035,c=bone){
 const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;
 m.tube([a,lerp(a,b,.3),lerp(a,b,.7),b],[r*1.12,r*.74,r*.74,r*1.12],c,HORN,9,true);
 for(const [p,k] of [[a,1],[b,-1]])for(const s of sides)m.oval(shift(p,s*r*.55,k*r*.1*d[1]/l,0),[r*1.05,r*1.12,r*1.15],c,HORN,9,6);
}
// A carved skull. The eyes are lamps set deep in the sockets, and thin
// gold has been run into the old cracks.
export function skull(m,p,s,{c=bone,eye=teal,jaw=true,long=1}={}){
 const q=(x,y,z)=>shift(p,x*s,y*s,z*s),shade=tint(c,.8);
 m.oval(q(0,.16,-.06),[.5*s,.49*s,.54*s],c,HORN,20,13);
 m.lathe(q(0,-.34,.2),[[0,.17*s,.13*s*long],[.1*s,.24*s,.2*s*long],[.2*s,.31*s,.25*s*long],[.38*s,.39*s,.28*s]],c,HORN,16,0,.8);
 for(const k of sides){
  m.oval(q(k*.21,.06,.385),[.155*s,.145*s,.12*s],night,ENAMEL,14,8);
  m.oval(q(k*.21,.055,.47),[.066*s,.066*s,.045*s],eye,GLOW,9,6);m.oval(q(k*.21,.06,.505),[.026*s,.03*s,.02*s],'ffffff',GLOW,6,4);
  // Brow, cheekbone and temple.
  m.tube([q(k*.05,.17,.47),q(k*.2,.26,.44),q(k*.36,.2,.31),q(k*.42,.06,.2)],[.05*s,.062*s,.055*s,.035*s],c,HORN,9,true);
  m.tube([q(k*.13,-.12,.42),q(k*.29,-.1,.36),q(k*.4,-.02,.2),q(k*.45,.04,.02)],[.045*s,.075*s,.055*s,.03*s],c,HORN,9,true);
  m.oval(q(k*.45,.12,.0),[.045*s,.16*s,.17*s],shade,HORN,10,7);
  m.tri(q(k*.012,.0,.5),q(k*.07,-.13,.455),q(k*.012,-.14,.48),night,ENAMEL);m.tri(q(k*.012,.0,.5),q(k*.012,-.14,.48),q(k*.07,-.13,.455),night,ENAMEL);
 }
 for(let i=-3;i<=3;i++){const x=i*.068,z=.33*long+.08-.014*i*i;m.rod(q(x,-.285,z-.01),q(x,-.4,z),.034*s,.02*s,ivory,HORN,7)}
 wire(m,[q(-.1,.6,.2),q(-.04,.5,.34),q(-.12,.4,.41),q(-.05,.3,.455)],[.004*s,.014*s,.013*s,.003*s],gilt);
 wire(m,[q(-.12,.4,.41),q(-.24,.37,.36)],[.011*s,.003*s],gilt);
 stud(m,q(0,.36,.455),.05*s,.085*s,eye,true);
 if(jaw)jawBone(m,q(0,-.44,.16),s,c);
}
export function jawBone(m,p,s,c=bone){
 m.tube([shift(p,-.32*s,.14*s,-.14*s),shift(p,-.24*s,-.05*s,.12*s),shift(p,0,-.09*s,.27*s),shift(p,.24*s,-.05*s,.12*s),shift(p,.32*s,.14*s,-.14*s)],
  [.045*s,.07*s,.085*s,.07*s,.045*s],c,HORN,6,true);
 for(let i=-2;i<=2;i++)m.box(shift(p,i*.085*s,.03*s,(.25-.02*i*i)*s),[.06*s,.1*s,.045*s],ivory,HORN);
}
export function ribs(m,p,s,n=5,c=bone){
 bonePiece(m,shift(p,0,-.34*s,-.12*s),shift(p,0,.42*s,-.12*s),.05*s,c);
 for(let i=0;i<n;i++){
  const y=(.34-.62*i/n)*s,w=(.36-.035*Math.abs(i-1))*s;
  for(const k of sides)m.tube([shift(p,0,y,-.13*s),shift(p,k*w*.8,y+.05*s,-.13*s),shift(p,k*w,y-.02*s,.06*s),shift(p,k*w*.45,y-.09*s,.23*s),shift(p,k*.04*s,y-.09*s,.25*s)],
   [.03*s,.035*s,.035*s,.028*s,.02*s],c,HORN,5,true);
 }
}
// A gown with deep folds, a torn hem and an embroidered border.
export function robe(m,p,profile,c,{trim=gilt,n=18,tear=.1,seed=1,cloth=CLOTH}={}){
 const top=profile.at(-1)[0],N=Math.max(36,n*2),folds=9;
 const at=y=>{let i=0;while(i<profile.length-2&&profile[i+1][0]<y)i++;const a=profile[i],b=profile[i+1],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]||1))),e=t*t*(3-2*t);return [a[1]+(b[1]-a[1])*e,(a[2]??a[1])+((b[2]??b[1])-(a[2]??a[1]))*e]};
 const rows=16,P=(i,a,off=0)=>{const u=i/rows,y=profile[0][0]+(top-profile[0][0])*u,[rx,rz]=at(y),deep=.085*(1-u)**1.4+.012,f=1+deep*cos(a*folds+seed+.8*sin(a*2))+off,low=i===0?tear*(.5+.5*sin(a*7+seed))*(.6+.4*sin(a*13)):0;return shift(p,rx*f*sin(a),y+low,rz*f*cos(a))};
 const lightC=tint(c,1.22),darkC=tint(c,.66);
 for(let i=0;i<rows;i++)for(let j=0;j<N;j++){
  const a=j*TAU/N,b=(j+1)*TAU/N,mid=(a+b)/2,v=.5+.5*cos(mid*folds+seed+.8*sin(mid*2));
  const q=[P(i,a),P(i,b),P(i+1,b),P(i+1,a)],ns=[a,b,b,a].map((t,k)=>unitOf([sin(t)-.42*folds*.085*-sin(t*folds+seed)*cos(t)*(1-i/rows),.12,cos(t)+.42*folds*.085*-sin(t*folds+seed)*sin(t)*(1-i/rows)]));
  m.quad(...q,i===1?trim:i===2?blend(darkC,trim,.18):blend(darkC,lightC,v),i===1?METAL:cloth,ns);
 }
 // Small stitched lozenges follow the border.
 for(let j=0;j<folds*2;j++){const a=(j+.5)*TAU/(folds*2),q=P(3.1,a,.02),w=.021;m.tri(shift(q,0,w*1.5),shift(q,-w*cos(a),0,w*sin(a)),shift(q,w*cos(a),0,-w*sin(a)),j%2?trim:'fff3cf',METAL);m.tri(shift(q,0,-w*1.5),shift(q,w*cos(a),0,-w*sin(a)),shift(q,-w*cos(a),0,w*sin(a)),j%2?trim:'fff3cf',METAL)}
 const cap=Array.from({length:N},(_,j)=>P(rows,j*TAU/N));m.fan(cap,darkC,cloth);
}
const unitOf=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
export function rags(m,p,r,y,len,n,c,seed=0){
 for(let i=0;i<n;i++){
  const a=i*TAU/n+seed,w=.42*TAU*r/n,l=len*(.62+.38*sin(i*2.4+seed)),h=[cos(a)*w,0,-sin(a)*w];
  const top=arc(p,a,r,y),end=arc(p,a+.1,r*1.16,y-l);
  for(const s of sides){
   const L=add(top,mul(h,s)),R=add(top,mul(h,-s)),mid=arc(p,a,r*1.1,y-l*.6);
   m.quad(L,R,add(mid,mul(h,-s*.8)),add(mid,mul(h,s*.8)),tint(c,i%2?.86:1.08),CLOTH);
   m.tri(add(mid,mul(h,s*.8)),add(mid,mul(h,-s*.8)),end,tint(c,.8),CLOTH);
  }
 }
}
export function taper(m,p,h,r=.035,c=ivory){
 m.lathe(p,[[0,r*1.55],[h*.08,r*1.2],[h*.5,r*1.02],[h*.9,r],[h,r*.72]],c,HORN,14,0,.7);
 for(let i=0;i<5;i++){const a=i*1.31,l=h*(.2+.32*((i*.618)%1));m.tube([arc(p,a,r*.95,h*.97),arc(p,a,r*1.12,h-l*.6),arc(p,a,r*1.1,h-l)],[r*.24,r*.26,r*.36],c,HORN,7,true)}
 m.rod(shift(p,0,h*.98),shift(p,0,h*1.1),r*.14,r*.1,night,HORN,5);
}
export function flame(m,p,h,r=h*.33,c=ember){
 m.lathe(p,[[0,r*.3],[h*.12,r*.82],[h*.26,r],[h*.45,r*.74],[h*.68,r*.36],[h*.86,r*.13],[h,.002]],c,GLOW,10);
 m.lathe(shift(p,0,h*.05,r*.3),[[0,r*.16],[h*.12,r*.52],[h*.24,r*.56],[h*.42,r*.3],[h*.6,.002]],fire,GLOW,8);
 m.lathe(shift(p,0,h*.05,r*.62),[[0,r*.1],[h*.1,r*.28],[h*.28,.002]],'fff6d2',GLOW,7);
}
export function chain(m,a,b,n,r=.03,c=iron,sag=0){
 for(let i=0;i<n;i++){
  const u=(i+.5)/n,p=shift(lerp(a,b,u),0,-sag*4*u*(1-u)),flat=i%2;
  const loop=line(6,t=>{const x=r*1.35*sin(t*TAU),y=r*1.9*cos(t*TAU);return flat?shift(p,x,y,0):shift(p,0,y,x)});
  m.tube(loop,r*.34,i%3?c:brass,STEEL,4);
 }
}
export function rope(m,path,r=.03,c='b99762'){
 m.tube(path,r,c,CLOTH,6,true);
 const twist=[];for(let i=0;i<path.length;i++)twist.push(shift(path[i],r*.7*sin(i*1.7),r*.5*cos(i*1.7),r*.7*cos(i*1.7)));
 m.tube(twist,r*.42,'6d4f2c',CLOTH,4);
}
export function band(m,p,r,c=gilt,w=.012,z=r,n=24){wire(m,line(n,t=>shift(p,r*sin(t*TAU),0,z*cos(t*TAU))),w,c)}
export function claws(m,p,s,c=bone,n=3,dir=1){
 for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.11*s;m.tube([shift(p,x,0,0),shift(p,x*1.4,.05*s*dir,.14*s),shift(p,x*1.5,-.09*s*dir,.25*s)],[.038*s,.03*s,.004*s],c,HORN,5,true)}
}
// Shared timing. Everything is a function of the clip, so seeking a
// replay to any point shows the same pose.
export function sinkInto(node,fall,{pitch=1.35,roll=.25,drop=0}={}){
 node.rotation.x+=pitch*fall;node.rotation.z+=roll*fall;node.position.y-=drop*fall;
}
export function flicker(nodes,t,alive=1){
 nodes.forEach((o,i)=>{
  const k=Math.max(.001,alive);
  o.scale.set(k*(1+.07*sin(t*11+i*2)),k*(1+.2*sin(t*9.3+i*1.9)+.08*sin(t*17+i)),k);
  o.rotation.z=.09*sin(t*7.1+i*2.6);
 });
}
export function finish(r,contact,mount){
 r.contact=r.socket(...contact);r.mount=mount;
 return r;
}

// ---- Ornament
// A curl of gold wire closing on a jewel.
export function scroll(m,p,s,r,c=gilt,gem='ffffff',turn=0){
 const at=u=>{const a=turn+u*TAU*1.25,k=r*(1-.72*u);return shift(p,s*k*sin(a),k*cos(a),.004)};
 m.tube(line(11,at),line(11,u=>r*.13*(1-.55*u)),c,METAL,4);stud(m,at(1),r*.2,r*.26,gem,true);
}
export function rivets(m,p,r,n,size=.016,c=gilt,z=r,turn=0){for(let i=0;i<n;i++){const a=turn+i*TAU/n;m.oval(shift(p,r*sin(a),0,z*cos(a)),[size,size,size],c,METAL,7,5)}}
// Overlapping leaves, feathers or scales laid in rows around a body.
export function shingles(m,p,rows,n,cols,{len=.12,w=.05,tag=ENAMEL,rib=false,from=0,to=TAU}={}){
 rows.forEach(([y,rx,rz=rx,out=.03],j)=>{const k=Math.round(n*(to-from)/TAU);for(let i=0;i<k;i++){const a=from+(i+(j%2)*.5+.25)*(to-from)/k,d=[sin(a),0,cos(a)],top=shift(p,rx*d[0],y,rz*d[2]),end=shift(p,(rx+out)*d[0],y-len*(.88+.12*sin(i*2.4)),(rz+out)*d[2]);vane(m,top,end,w,d,cols,[d[0]*.02,0,d[2]*.02],rib,tag)}});
}
export function tassel(m,p,l,c,trim=gilt){m.oval(p,[.024,.024,.024],trim,METAL,8,5);for(let i=0;i<6;i++){const a=i*TAU/6;m.rod(arc(p,a,.008,-.012),arc(p,a,.026,-l),.007,.012,i%2?c:tint(c,1.25),CLOTH,4,false)}}
export function rosette(m,p,r,c,gem,n=8){seal(m,p,r,gem,n,true);for(let i=0;i<n;i++){const a=(i+.5)*TAU/n;stud(m,shift(p,r*1.13*sin(a),r*1.13*cos(a),-.004),r*.12,r*.19,i%2?c:gilt)}}
