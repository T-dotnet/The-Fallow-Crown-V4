// The river church, in small. These are the pieces the first valley is built
// from: onion domes, three-barred crosses, painted icons on gold, bell
// arcades, arched doors in white stone and red silk.
import {PI,TAU,sin,cos,zero,arc,shift,mix,tint,STONE,METAL,GLOW,GLAZE,MOSAIC,CLOTH,gold,gilt,brass,ivory} from '../../shrine/forge.mjs';
import {star,arch,strut,stamp,slab,local,chain,pennon} from '../../shrine/road-craft.mjs';
import {ENAMEL} from '../../shrine/materials.mjs';
import {pier} from '../../shrine/lapidary.mjs';

export const lime=['bcc5cd','aeb8c1','c8d0d6','a3aeb8'],ox='8e1f1c',navy='173f78',leafgreen='1f6a58';
export function cross(m,p,h){
 const P=(x,y)=>shift(p,x*h,y*h),w=h*.042;
 m.oval(p,[h*.11,h*.12,h*.11],gilt,METAL,10,6);m.rod(p,P(0,1),w*1.2,w,gilt,METAL,6);
 for(const [y,l,t] of [[.87,.13,0],[.68,.29,0],[.33,.17,.075]]){m.rod(P(-l,y+t),P(l,y-t),w,w,gilt,METAL,6);for(const s of [-1,1])m.oval(P(s*l,y-s*t),[w*1.5,w*1.5,w*1.3],gold,METAL,6,4)}
}
const onion=[[0,.74],[.12,.92],[.32,1.08],[.58,1.12],[.84,1.0],[1.08,.76],[1.32,.46],[1.56,.23],[1.78,.1],[1.98,.045]];
// `kind` is gold, blue, green, red or shingle. `bare` leaves only the ribs on one side.
export function dome(m,p,w,{kind='gold',drum=.4,tall=1,bare=false,lit='ffc45e'}={}){
 if(drum>0){
  m.lathe(p,[[0,w*.94],[.05,w*.94],[.07,w*.78],[drum-.1,w*.78],[drum-.06,w*.96],[drum,w*.96]],i=>i===1||i===4?gilt:lime[i%4],STONE,16,0,.2);
  for(let i=0;i<8;i++){const a=(i+.5)*TAU/8,h=drum*.5;
   m.box(arc(p,a,w*.79,drum*.48),[w*.2,h,.03],lit,GLOW,a);m.oval(arc(p,a,w*.79,drum*.48+h*.5),[w*.1,w*.1,.02],lit,GLOW,8,4);
   m.rod(arc(p,a+TAU/16,w*.82,.07),arc(p,a+TAU/16,w*.82,drum-.08),w*.05,w*.05,gold,METAL,6);
  }
 }
 const o=shift(p,0,Math.max(0,drum),0),n=24,point=(i,j,k=1)=>arc(o,i*TAU/n,onion[j][1]*w*k,onion[j][0]*w*tall);
 const tones={gold:['e9a733','d98f26','f4bf4e'],blue:['1b4a92','163c7a','2359a6'],green:['1f6f58','195c4a','2a8168'],red:['9a241d','7f1b18','b0322a'],shingle:['8f979a','a3aaa9','7d868c']}[kind];
 for(let j=0;j<onion.length-1;j++)for(let i=0;i<n;i++){
  if(bare&&j<6&&((i+j)%n>14&&(i+j)%n<22))continue;
  const c=kind==='shingle'?tint(tones[(i*5+j*3)%3],(i+j)%2?1:.8):tint(tones[(i>>1)%3===0?0:(i>>1)%2+1],i%2?1.06:.88),mat=kind==='gold'?METAL:GLAZE;
  m.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c,mat);
  if(kind==='shingle'&&j<7){const a=point(i,j,1.03),b=point(i+1,j,1.03),q=arc(o,(i+.5)*TAU/n,onion[j][1]*w*1.05,(onion[j][0]-.09)*w*tall);m.tri(a,q,b,tint(tones[(i+j)%3],1.15),GLAZE)}
 }
 if(kind!=='shingle')for(let i=0;i<8;i++)m.tube(onion.map((_,j)=>point(i*3,j,1.01)),w*.026,kind==='gold'?gilt:gold,METAL,5);
 if(kind==='blue'||kind==='green')for(let j=1;j<6;j++)for(let i=0;i<8;i++){const a=(i+.5)*TAU/8,k=mix(onion[j][1],onion[j+1][1],.4),s=w*.075*Math.min(1,k),g=arc(o,a,k*w*1.02,mix(onion[j][0],onion[j+1][0],.4)*w*tall);if(j%2||k>.7)m.oval(g,[s,s,s],gilt,METAL,6,4)}
 m.lathe(o,[[-.02,w*.84],[w*.05,w*.92],[w*.1,w*.84]],gilt,METAL,20);
 const top=shift(o,0,onion.at(-1)[0]*w*tall,0);
 m.lathe(top,[[-.03,w*.06],[.02,w*.13],[.06,w*.05]],gilt,METAL,10);cross(m,top,w*1.15);
 return drum+onion.at(-1)[0]*w*tall+w*1.15;
}
// A flame-shaped gable. `fill` is the enamel behind it.
export function ogee(m,p,w,h,fill=navy,{icon=false,deep=.16}={}){
 const n=11,side=t=>{const a=t*PI*.5;return [w*.5*cos(a)**.82*(1+.08*sin(a*2)),h*(.56*sin(a)+.44*t**3.2)]};
 const line=k=>[...Array.from({length:n},(_,i)=>{const [x,y]=side(i/(n-1));return [x*k,y*k]}),...Array.from({length:n-1},(_,i)=>{const [x,y]=side((n-2-i)/(n-1));return [-x*k,y*k]})];
 const outer=line(1),at=(q,z)=>q.map(([x,y])=>shift(p,x,y,z));
 m.fan([...at(outer,0)],lime[0],STONE,shift(p,0,h*.2,0));m.join(at(outer,-deep),at(outer,0),(i)=>lime[i%4],STONE);
 m.fan(at(line(.78),.02),fill,ENAMEL,shift(p,0,h*.18,.02));
 m.tube(at(outer,.02),w*.035,gilt,METAL,6);m.tube(at(line(.8),.03),w*.022,gold,METAL,5);
 if(icon)medal(m,shift(p,0,h*.33,.05),w*.2);else star(m,shift(p,0,h*.33,.05),w*.17,gilt,8);
 m.oval(shift(p,0,h+w*.04,-.02),[w*.05,w*.07,w*.05],gilt,METAL,8,5);
}
// The lady of the shrine at Glassfen, in a round frame.
export function medal(m,p,R,{rays=false}={}){
 const n=28,uv=(a,k=1)=>[.5+.36*k*cos(a),.5+.36*k*sin(a)],at=(a,q,z=0)=>shift(p,q*cos(a),q*sin(a),z);
 for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n;m.tri(p,at(a,R),at(b,R),ivory,MOSAIC,null,[[.5,.5],uv(a),uv(b)])}
 m.ring(shift(p,0,0,.006),R*.95,R*1.12,gilt,METAL,n,'xy');m.ring(shift(p,0,0,.004),R*1.1,R*1.26,ox,ENAMEL,n,'xy');m.ring(shift(p,0,0,.008),R*1.24,R*1.34,gold,METAL,n,'xy');
 if(rays)for(let i=0;i<24;i++){const a=i*TAU/24,q=R*(i%2?1.55:1.75);m.tri(at(a-.09,R*1.32),at(a+.09,R*1.32),at(a,q),i%2?gold:gilt,METAL)}
}
// A tall icon under an arch, with its red lamp.
export function icon(m,p,w,h,{lamp=true}={}){
 const s=h-w*.5,P=(x,y,z=0)=>shift(p,x,y,z),u=(x,y)=>[.5+x/w*.8,.1+.86*y/h],n=14;
 m.quad(P(-w/2,0),P(w/2,0),P(w/2,s),P(-w/2,s),ivory,MOSAIC,null,[u(-w/2,0),u(w/2,0),u(w/2,s),u(-w/2,s)]);
 for(let i=0;i<n;i++){const A=a=>[w/2*cos(a),s+w/2*sin(a)],a=A(PI*i/n),b=A(PI*(i+1)/n);m.tri(P(0,s),P(...a),P(...b),ivory,MOSAIC,null,[u(0,s),u(...a),u(...b)])}
 const frame=k=>[P(-w/2-k,-k,.02),P(-w/2-k,s,.02),...Array.from({length:n-1},(_,i)=>{const a=PI-PI*(i+1)/n;return P((w/2+k)*cos(a),s+(w/2+k)*sin(a),.02)}),P(w/2+k,s,.02),P(w/2+k,-k,.02),P(-w/2-k,-k,.02)];
 m.tube(frame(.015),.022,gilt,METAL,5);m.tube(frame(.06),.034,ox,ENAMEL,6);m.tube(frame(.105),.02,gold,METAL,5);
 if(lamp)lampada(m,P(0,-.02,.14),.6);
}
// An oil lamp on three chains, hung from p.
export function lampada(m,p,k=1,glass='c22a20'){
 const b=shift(p,0,-.3*k,0);
 for(let i=0;i<3;i++)strut(m,p,arc(b,i*TAU/3,.085*k),.007,gilt,METAL,4);
 m.lathe(b,[[-.13*k,.012*k],[-.09*k,.035*k],[-.05*k,.075*k],[0,.092*k],[.015*k,.1*k]],i=>i%2?glass:gilt,METAL,10);
 m.oval(shift(b,0,.05*k,0),[.045*k,.075*k,.045*k],'ffc85a',GLOW,8,6);
}
export function bell(m,p,k=1,c=gold){
 m.lathe(p,[[-.42*k,.27*k],[-.38*k,.285*k],[-.33*k,.235*k],[-.2*k,.175*k],[-.06*k,.15*k],[0,.09*k],[.02*k,.03*k]],i=>[brass,gilt,c,c,c,brass][i],METAL,18,0,.4);
 m.lathe(p,[[-.3*k,.222*k],[-.27*k,.216*k]],ox,ENAMEL,18,0,.2,null,false);
 m.ring(shift(p,0,.05*k,0),.03*k,.055*k,gilt,METAL,10,'xy');m.oval(shift(p,0,-.43*k,0),[.05*k,.06*k,.05*k],brass,METAL,8,5);
}
// One bay of a bell arcade with a dome over it.
export function belfry(m,r,p,{w=.95,h=1.35,size=.26,kind='blue',bells=1}={}){
 const P=local(p),R=w*.5-.12;
 for(const s of [-1,1]){pier(m,P(s*(w*.5),0,0),h,.105,'c6ced4');m.box(P(s*w*.5,h+.03,0),[.3,.07,.34],gold,METAL)}
 arch(m,r,P(0,h+.06,.15),R,R+.2,0,PI,.3,lime,STONE,11);arch(m,r,P(0,h+.06,.17),R-.03,R+.02,0,PI,.33,gilt,METAL,16);arch(m,r,P(0,h+.06,.17),R+.17,R+.22,0,PI,.33,gold,METAL,16);
 for(let i=0;i<9;i++){const a=PI*(i+.5)/9,c=P((R+.1)*cos(a),h+.06+(R+.1)*sin(a),.165);m.oval(c,[.035,.035,.02],i%2?ox:'2a7f8c',ENAMEL,7,4)}
 const top=h+.06+R+.2;
 m.box(P(0,top-.02,0),[w*.62,.1,.36],lime[2],STONE);m.box(P(0,top+.045,0),[w*.68,.035,.4],gilt,METAL);
 bell(m,P(0,h+R+.02,0),bells?.78:.01);
 return top+dome(m,P(0,top+.05,0),size,{kind,drum:.18});
}
// A white church in three bays. The middle one holds the door, or an icon.
export function church(m,r,{w=2.5,d=1,h=1.75,domes=['blue','gold','blue'],size=.46,door=true,bare=-1}={}){
 const F=d/2,bay=w/3;
 m.box([0,h/2,0],[w,h,d],lime[1],STONE);
 for(let j=0;j<6;j++)for(let i=0;i<7;i++)if(Math.abs((i-3)/7*w)>.42||j>4)slab(m,r,[(i-3)*w/7+(j%2-.5)*.05,(j+1)*h/6,F],w/7-.012,.07,h/6-.012,r.pick(lime),0,.02);
 for(const y of [.05,h-.03])m.box([0,y,0],[w+.14,.1,d+.18],lime[2],STONE),m.box([0,y+.06,0],[w+.17,.03,d+.21],gilt,METAL);
 for(let i=0;i<4;i++)pier(m,[(i/3-.5)*(w-.06),.1,F+.07],h-.16,.075,'c6ced4');
 for(const s of [-1,0,1]){
  ogee(m,[s*bay,h+.03,F+.04],bay*.98,bay*.86,s?navy:ox,{icon:!s});
  for(const z of [-1])ogee(m,[s*bay,h+.03,-F+.1],bay*.98,bay*.86,navy);
 }
 for(const s of [-1,1])icon(m,[s*bay,h*.36,F+.06],bay*.4,h*.46);
 if(door)gateway(m,r,[0,.08,F+.06],bay*.66,h*.72,ox);else icon(m,[0,h*.18,F+.06],bay*.62,h*.68);
 const y=h+.16;m.box([0,y,-.04],[w*.93,.34,d*.8],'35657a',GLAZE);
 domes.forEach((kind,i)=>{const s=i-1;dome(m,[s*w*.345,y+.14,s?.04:-.08],s?size*.68:size,{kind,drum:s?.32:.62,bare:bare===i})});
}
// Double doors in an arched surround.
export function gateway(m,r,p,w,h,c=navy){
 const P=(x,y,z=0)=>shift(p,x,y,z),R=w*.5,s=h-R,n=16;
 m.quad(P(-R,0),P(R,0),P(R,s),P(-R,s),c,ENAMEL);for(let i=0;i<n;i++){const a=PI*i/n,b=PI*(i+1)/n;m.tri(P(0,s),P(R*cos(a),s+R*sin(a)),P(R*cos(b),s+R*sin(b)),c,ENAMEL)}
 arch(m,r,P(0,s,.05),R,R+.04,0,PI,.07,gilt,METAL,16);arch(m,r,P(0,s,.045),R+.04,R+.15,0,PI,.09,lime,STONE,9);arch(m,r,P(0,s,.05),R+.15,R+.18,0,PI,.09,gold,METAL,16);
 for(const e of [-1,1]){m.box(P(e*(R+.02),s/2,.03),[.04,s,.06],gilt,METAL);m.box(P(e*(R+.095),s/2,.02),[.11,s,.09],lime[0],STONE)}
 m.box(P(0,s/2+R*.45,.012),[.022,s+R*.9,.02],gilt,METAL);
 star(m,P(0,s,.02),R*.62,gilt,8);
 for(const e of [-1,1])for(let y=.12;y<s-.08;y+=Math.max(.17,w*.32))m.fan([P(e*R*.5-R*.26,y,.016),P(e*R*.5,y-R*.26,.016),P(e*R*.5+R*.26,y,.016),P(e*R*.5,y+R*.26,.016)],gold,METAL,P(e*R*.5,y,.04));
}
// A shallow arch let into the face of a cut-stone cliff.
export function niche(m,r,p,yaw,drop,rock,kind){
 const h=Math.min(drop-.13,1.02),w=Math.min(.52,h*.72);
 stamp(m,p,yaw,1,f=>{
  f.box([0,-drop/2-.06,.44],[1,drop+.04,.1],tint(rock[0],.86),STONE);
  const rows=Math.max(1,Math.round(drop/.24)),floor=-.12-h;
  for(let i=0;i<rows;i++){const y=-.05-i*drop/rows,k=drop/rows;for(const s of [-1,1])slab(f,r,[s*(.41+(i%2)*.012),y,.5],.2-(i%2)*.024,.12+r(0,.03),k-.012,r.pick(rock),0,.02);if(y-k*.5<floor-.02)slab(f,r,[0,y,.49],.6,.11,k-.012,r.pick(rock),0,.02)}
  gateway(f,r,[0,floor,.505],w,h-.05,kind%3===0?ox:kind%3===1?navy:leafgreen);
  if(floor>-drop+.1)f.box([0,floor-.02,.53],[w+.34,.05,.12],lime[2],STONE);
 });
}
// Red silk on a gilded pole, the crown sewn on it in gold.
export const standard=(ctx,at,h=1.35,yaw=-.3,c='a8231c')=>ctx.landmark('Silk standard',at,m=>pennon(m,ctx.r,zero,h,yaw,c));
// Candles in a tray of sand, the way they are left at a shrine.
export function candles(m,r,p,n=7,k=1){
 m.lathe(p,[[0,.1*k],[.03*k,.06*k],[.24*k,.045*k],[.28*k,.19*k],[.34*k,.2*k]],i=>i%2?gold:gilt,METAL,14);
 for(let i=0;i<n;i++){const q=arc(p,i*2.4,.045*k*Math.sqrt(i),.33*k),h=r(.1,.2)*k;m.rod(q,shift(q,0,h),.014*k,.012*k,'efe0b8',GLAZE,5);m.oval(shift(q,0,h+.035*k),[.015*k,.036*k,.015*k],'ffc552',GLOW,6,5)}
}
// A roadside cross under a little pitched roof.
export function wayside(m,r,p,k=1){
 stamp(m,p,-.25,k,f=>{
  f.lathe(zero,[[0,.2],[.08,.18],[.1,.13],[.16,.12]],i=>lime[i%4],STONE,8);f.rod([0,.1,0],[0,1.32,0],.05,.045,'6d4535',GLAZE,8);
  for(const [y,l,t] of [[1.08,.12,0],[.9,.25,0],[.5,.15,.05]])f.rod([-l,y+t,.02],[l,y-t,.02],.035,.035,'7f5440',GLAZE,6);
  for(const s of [-1,1]){f.quad([0,1.52,.2],[s*.42,1.2,.2],[s*.42,1.2,-.2],[0,1.52,-.2],'2a6d5c',GLAZE);f.rod([0,1.53,.21],[s*.44,1.19,.21],.026,.026,gilt,METAL,5)}
  icon(f,[0,.68,.07],.2,.3,{lamp:false});lampada(f,[.25,.9,.06],.55);cross(f,[0,1.52,.02],.26);
 });
}
