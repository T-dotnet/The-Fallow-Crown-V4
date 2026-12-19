// Small pieces of Varda's architecture. They are stamped into their parent
// batch so the brass nails, tiny tiles and windows cost no extra draws.
import {TAU,PI,sin,shift,arc,zero,STONE,METAL,GLAZE,GLOW,CLOTH,WOOD,gold,gilt,brass} from '../shrine/forge.mjs';
import {strut,star,local,stamp,arch,ray,lantern,oak} from '../shrine/road-craft.mjs';
import {aperture,cupola,marine,both} from '../shrine/winter-trim.mjs';
import {crossKey,icon} from '../shrine/foreshore-bridge-stone.mjs';

export function pier(m,r,k,p,w,d,h){
 const P=local(p);
 m.box(P(0,h*.5-.158),[w-.15,h+.037,d-.152],r.pick(k.wall));
 const n=Math.max(1,Math.ceil(w/.53));
 for(let i=0;i<n;i++){
  const x=w*((i+.5)/n-.5);
  m.box(P(x,h*.5-.155,d*.5-.111),[w/n-.017,h+.081,.091],r.pick(k.wall));
 }
 for(const [y,v,b,c,mat] of [[-.151,.078,-.085,k.lacquer,GLAZE],[-.1,.046,-.027,gold,METAL],[-.049,.101,0,r.pick(k.stone),STONE]]){
  m.box(P(0,h+y),[w+b,v,d+b],c,mat);
 }
}

export function archway(m,r,k,p,radius,height,depth=.53){
 const P=local(p);
 const frame=shift(p,0,height-radius,depth*.5);
 arch(m,r,frame,radius,radius+.211,0,PI,depth,k.stone,STONE,15);
 for(const [inner,w,d,c] of [[-.031,.038,.006,gold],[.188,.03,.009,brass],[.128,.019,.011,k.lacquer]]){
  m.ring(shift(frame,0,0,d),radius+inner,radius+inner+w,c,METAL,30,'xy',0,PI);
 }
 for(let j=0;j<15;j++){
  const q=ray(frame,radius+.078,(j+.5)*PI/15,.018);
  m.oval(q,[.028,.026,.019],j%3?k.lacquer:gilt,METAL,5,3);
 }
 const h=height-radius;
 for(const s of both){
  const x=s*(radius+.107);
  m.box(P(x,h*.5),[.219,h,depth],r.pick(k.stone));
  m.box(P(x,h*.5,depth*.5+.003),[.153,h,.023],k.lacquer,GLAZE);
  for(const j of both)strut(m,P(x+j*.078,0,depth*.51),P(x+j*.078,h,depth*.51),.021,gold);
  for(const y of [.087,h-.064]){
   m.box(P(x,y),[.311,.123,depth+.129],r.pick(k.stone));
   m.box(P(x,y+.037),[.318,.032,depth+.142],gold,METAL);
  }
 }
}

// The toothed wheel and its axle are separate from their retaining frame.
// This is also the seven-tooth pattern on the spillway Mara describes.
export function wheel(m,p,size,teeth=7){
 stamp(m,p,0,size,t=>{
  const ring=(d,a,b,c,mat=METAL)=>t.ring([0,0,d],a,b,c,mat,32,'xy');
  ring(0,.697,.94,brass);ring(.011,.799,.871,gilt);
  t.tube(Array.from({length:33},(_,j)=>ray(zero,.92,TAU*j/32)),.062,gold,METAL,6);
  for(let i=0;i<teeth;i++){
   const a=i*TAU/teeth;
   strut(t,zero,ray(zero,1.175,a),.066,brass,METAL,6);
   strut(t,ray(zero,.231,a,.048),ray(zero,.711,a,.048),.036,gilt,METAL,5);
   t.oval(ray(zero,1.137,a),[.104,.104,.091],gilt,METAL,7,3);
   t.oval(ray(zero,.791,a,.082),[.071,.071,.059],'be3622',GLAZE,6,3);
  }
  t.rod([0,0,-.23],[0,0,.186],.264,.155,gold,METAL,12);
  star(t,[0,0,.191],.176,'9e271c',8,'xy',GLAZE);
 });
}

export function gate(ctx,tile,p,{w=1.45,h=1.79,yaw=0,ice=false}={}){
 const {r,k,landmark,make,mechanism}=ctx;
 const plinth=ctx.board.cell(tile).y;
 const at=ctx.board.point(tile),dx=p[0]-at[0],dz=p[2]-at[2];
 const distance=Math.hypot(dx,dz),angle=Math.atan2(dx,dz);
 // A narrow sill joins the lock to the doors without extending the board.
 if(distance>1.33){
  stamp(ctx.base,at,angle,1,m=>{
   const len=distance-.636;
   m.box([0,-.131,.465+len/2],[.727,.186,len],r.pick(k.wall));
   m.box([0,-.036,.465+len/2],[.654,.052,len],k.lacquer,GLAZE);
   for(const s of both)strut(m,[s*.303,-.01,.48],[s*.303,-.01,distance-.22],.021,gold);
   for(let i=.611;i<distance-.22;i+=.298)star(m,[0,-.001,i],.106,gilt,8,'xz');
  });
 }
 const base=landmark('Arch · '+tile,p,w+.631,1.04,plinth+h+.46,m=>{
  pier(m,r,k,zero,w+.594,1.027,plinth);
  archway(m,r,k,[0,plinth,0],w*.5,h);
  for(const s of both){
   lantern(m,[s*(w*.5+.108),plinth+h-w*.5,.332],.614,true,k.lacquer);
  }
  const q=[0,plinth+h+.125,.307];
  m.rod(shift(q,0,0,-.12),q,.206,.178,k.lacquer,GLAZE,14);
  m.ring(shift(q,0,0,.009),.154,.194,gilt,METAL,20,'xy');
  crossKey(m,shift(q,0,0,.014),.142);
 });
 base.rotation.y=yaw;
 for(const s of both){
  const door=make('Latch · '+tile,[s*w*.492,plinth,.004],m=>{
   const cols=6;
   for(let j=0;j<cols;j++){
    const x=-s*(j+.5)*w/(2*cols);
    const y=h-w*.515+w*.5*Math.sqrt(1-(1-j/cols)**2);
    const colour=ice?r.pick(['89cce2','5eacc7','b0dde9']):r.pick(oak);
    m.box([x,y*.5,0],[w/(2*cols)-.007,y,.115],colour,ice?GLAZE:WOOD);
    for(const row of [.204,.73]){
     m.box([x,row,.076],[w/(2*cols),.067,.067],brass,METAL);
     m.oval([x,row,.116],[.022,.022,.016],gold,METAL,5,3);
    }
   }
   strut(m,[-s*w*.468,0,.068],[-s*w*.468,h*.951,.068],.034,gold);
   m.ring([-s*w*.387,.538,.13],.051,.071,gilt,METAL,13,'xy');
  },base);
  mechanism(tile,k=>door.rotation.y=-s*1.41*k);
 }
 return base;
}

// A riverside chapel with a gilded halo, layered cornice and eight carved
// lantern windows around the drum. The relief is the game's painted icon.
export function shrine(m,r,k,p,size,tiles=marine,image=true){
 stamp(m,p,0,size,t=>{
  t.box([0,.771,0],[1.402,1.542,1.29],r.pick(k.stone));
  for(const [y,w,d,h,c,mat] of [[.09,1.664,1.49,.18,k.lacquer,GLAZE],[.181,1.625,1.491,.047,gold,METAL],
    [1.407,1.493,1.368,.121,k.lacquer,GLAZE],[1.476,1.567,1.461,.033,gilt,METAL],
    [1.539,1.62,1.508,.104,r.pick(k.stone),STONE]]){
   t.box([0,y,0],[w,h,d],c,mat);
  }
  if(image)icon(t,[0,.214,.651],.82);
  else aperture(t,r,[0,.257,.653],.692,1.059);
  for(const s of both){
   strut(t,[s*.625,.164,.633],[s*.625,1.445,.633],.051,gold);
   stamp(t,[s*.704,0,0],s*PI/2,1,wall=>{
    for(const n of both)aperture(wall,r,[n*.267,.288,.003],.294,.928);
   });
  }
  t.lathe([0,1.565,0],[[0,.692],[.109,.726],[.159,.634],[.522,.634],[.568,.703]],(j,i)=>j===1?gold:i%2?k.lacquer:r.pick(k.wall),GLAZE,12);
  for(let j=0;j<12;j++){
   const theta=(j+.5)*TAU/12;
   const q=arc(zero,theta,.628,1.911);
   t.box(q,[.098,.251,.036],j%3?'ffc761':'ff8031',GLOW,theta);
  }
  cupola(t,r,[0,2.122,0],.738,tiles);
 });
}

// Brocade on an awning or stretched on the dyer's line. The scallops
// and threads share the same pleated, wind-curled surface.
export function silk(m,r,p,w,d,h,colour,shade){
 const cols=Math.ceil(w/.127),rows=7;
 const fray=Array.from({length:cols+1},()=>r(.016,.136));
 const pos=(i,j)=>{
  const t=j/rows;
  return shift(p,w*(i/cols-.5)+.082*t*t,d*-.19*sin(PI*t)-h*t-(j===rows?fray[i]:0),d*t+(.026*sin(i*1.83)+.051*t*t)*sin(t+1));
 };
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const hem=j===1||j===5,tone=i%4<2?colour:shade;
  m.quad(pos(i,j),pos(i+1,j),pos(i+1,j+1),pos(i,j+1),hem?j===1?gold:gilt:tone,CLOTH);
 }
 for(let i=0;i<=cols;i+=4){
  const end=pos(i,rows);
  m.rod(end,shift(end,.022,-.109),.007,.028,gold,METAL,4);
 }
}
export function lamp(ctx,p,h,scale=1){
 const {r,k}=ctx;
 ctx.landmark('Votive',p,.429,.429,h+.532*scale,m=>{
  m.lathe(zero,[[0,.171],[h-.301,.134],[h-.197,.181],[h-.091,.178],[h,.235]],j=>j===1?gold:r.pick(k.wall),STONE,7);
  lantern(m,[0,h,0],scale,true,k.lacquer);
 });
}
