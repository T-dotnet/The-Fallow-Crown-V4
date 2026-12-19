// Royal workshop. All three pieces fit the existing wrist, shield and
// likeness sockets, including the contact point on Mara's longest ray.
import {Forge,TAU,PI,sin,cos,shift,arc,rgb,zero,METAL,STEEL,ENAMEL,GLAZE,GLOW,
 CLOTH,BROCADE,LEATHER,gold,brass,gilt} from '../shrine/forge.mjs';
import {wearJob} from '../shrine/vesture.mjs';
import {wearGear} from '../shrine/gear.mjs';
import {workshop} from './cast-workshop.mjs';
import {imperialKey} from '../shrine/foreshore-veyra-regalia.mjs';
import {remake,engrave,direct,drop,bezel,line,sides} from '../v2/glassfen/foes-craft.mjs';

const wine='7d1022',wax='d12624',pale='fff3ce',tarnish='2b4761',silver='bedddd';
const fitted=new WeakMap();
export const disc=(m,p,r,c=gold,finish=METAL)=>m.oval(p,[r,r,r*.49],c,finish,10,5,.42);
export const wire=(m,path,width=.004,c=gilt,tag=METAL,n=5)=>m.tube(path,width,c,tag,n);

// Preserve the facets and shaded recesses of the underlying carving.
// A fresh batch is unique to the actor, including cloth and face UVs.
export function livery(root,colour,edge,trim){
 const base=rgb(colour),dark=rgb(edge),cold=trim&&rgb(trim);
 root.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const {surface,pigment}=mesh.geometry.attributes;
  const a=pigment.array;
  for(let i=0;i<surface.count;i++){
   const t=surface.getX(i),k=3*i,r=a[k],g=a[k+1],b=a[k+2];
   const light=Math.max(r,g,b);
   let tone;
   if(t===CLOTH||t===BROCADE)tone=light<.39?dark:base;
   else if(cold&&(t===ENAMEL||t===GLAZE||t===STEEL))tone=cold;
   else continue;
   for(let j=0;j<3;j++)a[k+j]=tone[j]*(.58+light*.62)+.076*a[k+j];
  }
  pigment.needsUpdate=true;
 });
}
function hourglass(m,at,w,h){
 const P=(x,y,z=0)=>shift(at,x*w,y*h,z*w);
 for(const s of sides){
  wire(m,[P(-1,s),P(1,s)],.0048,gilt);
  wire(m,[P(s,-1),P(s,1)],.0035,gold);
  const row=[P(-.77,.83*s),P(.77,.83*s),P(.04,.063*s),P(-.04,.063*s)];
  m.fan(row,s>0?'f5b538':gilt,ENAMEL,P(0,.56*s,.32));
  wire(m,[row[0],row[3],row[2],row[1]],.0028,pale);
 }
 disc(m,at,.006,pale,GLOW);
}
function coronet(m){
 // Three taller teeth mark the three refusals. Every other finial
 // carries a suspended pearl on a short gold staff.
 const point=(a,h,r=0)=>[sin(a)*(.113+r),h,cos(a)*(.121+r)-.012];
 const rim=(h,r)=>line(24,t=>point(t*TAU,h,r));
 m.join(rim(.148,.002),rim(.194,.009),wine,BROCADE,false);
 for(const h of [.148,.19])wire(m,rim(h,.011),.006,gilt);
 for(let i=0;i<12;i++){
  const a=TAU*i/12,tall=i%4===0;
  const tip=tall?.323:i%2?.235:.268;
  const p=point(a,tip,.028);
  const path=[point(a-.253,.192,.011),p,point(a+.253,.192,.011),point(a,.153,.012)];
  bezel(m,path,point(a,.211,.037),tall?wax:gold,gilt);
  wire(m,path.slice(0,3),.004,gilt);
  m.oval(p,[.009,.012,.009],pale,ENAMEL,7,4);
 }
 for(const s of sides){
  const a=s*1.354;
  const path=line(13,u=>point(a-s*.712*u,.178-.031*sin(PI*u),.022));
  wire(m,path,.0028,gold);
  const q=point(a,.178,.018);
  wire(m,[q,shift(q,.027*s,-.016,-.004),shift(q,.029*s,-.111,-.009)],.003,gold);
  drop(m,shift(q,.029*s,-.125,-.009),.014,.024,wax);
 }
 drop(m,[0,.181,.144],.024,.038,'fff4c8');
}
function queen(a,art){
 wearJob(a,art,'saint');
 const head=a.neck.children.filter(m=>m.isMesh).at(-1);
 remake(head,coronet);
 head.name='The seven strokes · crown of the hour';
 for(const mesh of [a.cape,...a.tails,direct(a.torso),direct(a.rig)])livery(mesh,'c32324','5e0918','d1771d');
 for(const {shoulder} of a.arms)livery(direct(shoulder),'efb442','7f1922','c82520');
 engrave(direct(a.torso),m=>{
  for(const s of sides){
   const points=line(17,t=>[s*.146*t,.237+.153*t*t,.138-.073*t*t]);
   wire(m,points,.009,gold);
   for(const p of points.filter((_,i)=>i%2))disc(m,shift(p,0,0,.008),.007,gilt);
  }
  const p=[0,.234,.154];
  disc(m,p,.058,brass);
  disc(m,shift(p,0,0,.008),.051,wine,ENAMEL);
  m.ring(shift(p,0,0,.032),.046,.054,gilt,METAL,28,'xy');
  hourglass(m,shift(p,0,0,.036),.025,.033);
 });
}
function edict(m){
 // A writ folded into an edge, countersigned in red sealing wax.
 m.lathe(zero,[[-.142,.018],[-.116,.028],[-.082,.018],[.071,.017],[.1,.038]],'561d1b',LEATHER,9);
 for(let i=0;i<11;i++)wire(m,line(10,u=>arc(zero,u*TAU,.018,-.087+.014*i+.013*u)),.0028,i%3?brass:gilt);
 m.oval([0,-.127,0],[.031,.034,.023],gilt,METAL,8,5,.12);
 for(const s of sides){
  const P=(x,y,z=0)=>[s*x,.106+y,z];
  m.tube([P(0,0),P(.051,.004),P(.095,.035),P(.122,.092)],[.032,.022,.016,.002],gold,METAL,7);
  wire(m,[P(.013,-.012,.012),P(.058,-.008,.011),P(.102,.028,.007),P(.122,.09,.002)],.004,gilt);
  m.rod(P(.052,.003),P(.098,-.011),.014,0,gilt,METAL,6);
 }
 const rows=[[.1,.034,.023],[.206,.06,.019],[.243,.04,.017],[.612,.042,.013],[.689,.066,.01],[.723,.033,.008],[.844,0,0]];
 for(const s of sides)for(const d of sides){
  const at=([y,w,h],x)=>[w*x*s,y,h*(1-x)*d];
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i];
   for(const [u,v,c] of [[0,.16,gilt],[.16,.68,s*d<0?'c17622':'e69a2b'],[.68,.83,'934821'],[.83,1,'fff3c6']]){
    if(i===rows.length-1)m.tri(at(a,u),at(a,v),[0,.844,0],c,STEEL);
    else m.quad(at(a,u),at(a,v),at(b,v),at(b,u),c,STEEL);
   }
  }
  for(let i=0;i<9;i++){
   const y=.285+.036*i,z=.0167-.006*(y-.285);
   const glyph=[ [.021*s,y+.008,d*(z*.54)], [.009*s,y+.003,d*(z*.86)], [.019*s,y-.006,d*(z*.58)] ];
   wire(m,glyph,.0019,i%3===0?wax:gilt,i%3===0?ENAMEL:METAL,4);
  }
 }
 for(const s of sides){
  const p=[0,.135,.033*s];
  for(const d of sides)m.tube([p,[.014*d,.101,.039*s],[.022*d,.075,.028*s]],[.011,.009,.002],wine,CLOTH,4);
  m.oval(p,[.037,.039,.012],wax,ENAMEL,14,6,.15);
  m.ring(shift(p,0,0,.011*s),.024,.029,'fe7843',ENAMEL,15,'xy');
  const q=shift(p,0,0,.012*s);
  wire(m,[shift(q,-.014,.006),shift(q,-.008,-.008),shift(q,.008,-.008),shift(q,.014,.006)],.0029,gilt);
  wire(m,[shift(q,0,-.006),shift(q,0,.014)],.0029,gilt);
 }
}
export function windowPane(m,shape=1){
 // The panes are blue enamel over a dark metal back. Lead rods follow
 // the convex face in three dimensions so the shield reads at grazing angles.
 const k=shape,at=(t,r,h=0)=>[sin(t)*.272*r*k,cos(t)*.33*r*k,
   (.088-.079*r*r+h)*k];
 const rim=(r,h)=>line(32,u=>at(u*TAU,r,h));
 m.fan(rim(.998,-.041),tarnish,STEEL,[0,0,-.056*k]);
 for(const [r,h,w,d,c] of [[1,-.043,1,.009,tarnish],[1,.009,.956,.017,silver],[.956,.017,.883,.014,'e4fbff'],[.883,.014,.857,.004,tarnish]]){
  m.join(rim(r,h),rim(w,d),c,STEEL,false);
 }
 for(let i=0;i<16;i++){
  const a=TAU*i/16,b=a+TAU/16;
  const P=(u,r,h=0)=>at(a+(b-a)*u,r,h);
  const path=[P(0,.851),P(.5,.859),P(1,.851),P(1,.373),P(.5,.263),P(0,.373)];
  m.fan(path,i%2?'1859a5':'1487ae',ENAMEL,P(.45,.583,.016));
  m.fan([P(0,.377),P(.5,.265),P(1,.377),P(0,0)],i%2?'133277':'0a4257',ENAMEL,P(.5,.18,.009));
  wire(m,line(7,u=>P(0,.16+.708*u,.007)),.0045*k,silver,STEEL);
  wire(m,line(8,u=>P(u,.74-.18*sin(PI*u),.012)),.004*k,'daf3eb',STEEL);
  disc(m,P(.5,.914,.024),.009*k,i%4?silver:'89f5fa',i%4?STEEL:GLOW);
 }
 const q=[0,-.017*k,.108*k];
 const P=(x,y,h=0)=>shift(q,x*k,y*k,h*k);
 bezel(m,[P(0,.159),P(.068,.012),P(.052,-.043),P(0,-.073),P(-.052,-.043),P(-.068,.012)],P(0,.004,.033),'66eaf2',silver);
 m.tri(P(0,.108,.014),P(.009,.016,.031),P(.041,.013,.024),pale,GLOW);
}
function lance(m){
 // Veyra's three pierced bows survive the shortening of the saddle
 // staff. The part below the grip clears the ground on a draw.
 const key=new Forge();
 imperialKey(key);
 for(let i=1;i<key.pos.length;i+=3)if(key.pos[i]<-.089)key.pos[i]=-.089+.246*(key.pos[i]+.089);
 m.stamp(key,zero,0,.806);
 m.rod([0,.811,0],[0,.844,0],.014,0,gilt,METAL,8);
 for(const s of sides)wire(m,[[0,.284,0],[.044*s,.193,.01],[.012*s,.106,0]],[.003,.011,.005],wine,BROCADE);
}
export function dress(actor,art,loadout={}){
 if(actor.id!=='mara')return actor;
 const {job,weapon,shield}=loadout;
 const key=[job,weapon,shield].join('/');
 if(fitted.get(actor)===key)return actor;
 if(job==='regent')queen(actor,art);
 else wearJob(actor,art,job);
 wearGear(actor,art,loadout);
 if(weapon==='edict'||weapon==='keylance'){
  remake(actor.sword,weapon==='edict'?edict:lance);
  actor.sword.name=weapon==='edict'?'Writ of Bronze':'Veyra’s Lance';
  actor.sword.geometry.rotateY(-.94);
  actor.sword.userData.gearRoll=-.94;
 }
 if(shield==='rainshield'){
  remake(actor.guard,windowPane);
  actor.guard.name='Rain Glass';
 }
 workshop(actor,weapon,shield);
 fitted.set(actor,key);
 return actor;
}
