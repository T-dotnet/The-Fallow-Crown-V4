// The storehouses remain standing when their guardian falls. Each side
// terrace can be cut away independently for a reverse view of the court.
import {Forge,PI,TAU,sin,cos,shift,arc,tint,mix,
 STONE,METAL,GLOW,GLAZE,WOOD,CLOTH,LEAF,gold,gilt,brass} from './forge.mjs';
import {sides,night,pale,bronze,vermilion,wheat,garland,jewel,radial,disc,hoop} from './thresher-craft.mjs';
import {local,slab,crag,strut} from './road-craft.mjs';

const masonry=['33354b','383748','27324b','313c52','443e55','485470','3e3a51'];
const limestone=['a39789','a59687','a39381','938676','847e75','b7a593'];
const snow=['d6e5f6','dbe3eb','ccd9ed','d4d7e3'];
const upper='d6e2ed',dark='101b30',roof='143453',burn='ffa739';
function ringstones(m,r,p,ri,ro,d,n,colors,a=-PI/2,b=PI/2){
 for(let i=0;i<n;i++){
  const l=mix(a,b,(i+.012)/n),h=mix(a,b,(i+.986)/n);
  const c=r.pick(colors),q=[radial(p,l,ri),radial(p,h,ri),radial(p,h,ro),radial(p,l,ro)];
  m.panel(q,c,STONE,d,tint(c,.73));
 }
}
function windowArch(m,r,p,w,h,lit=false){
 const v=local(p),centre=v(0,h),a=w*.451,c=lit?burn:'172033';
 const loop=[v(-a,0),...Array.from({length:9},(_,i)=>radial(centre,PI*(i/8-.5),a)),v(a,0)];
 m.fan(loop,c,lit?GLOW:GLAZE);
 m.tube(loop.map(q=>shift(q,0,0,.029)),.028+w*.033,lit?gold:brass,METAL,5);
 for(const s of sides)m.box(v(s*a,0,.018),[.13,.089,.129],r.pick(limestone));
 if(lit){
  strut(m,v(0,.01,.038),v(0,h+a,.038),.019,dark,WOOD,4);
  strut(m,v(-a,h*.789,.037),v(a,h*.789,.037),.013,bronze,METAL,4);
 }
}
function cross(m,p,h){
 m.rod(p,shift(p,0,h),.033,.017,gilt,METAL,6);
 strut(m,shift(p,-.208*h,h*.657),shift(p,.208*h,h*.657),.019,gold,METAL,5);
 jewel(m,shift(p,0,h*.659,.035),h*.079,h*.128,'ffe6a3',.024,GLOW);
}
function cupola(m,r,p,w,h,c=roof,rich=false){
 const path=[[0,.984],[.099,1.086],[.19,1],[.398,.925],[.56,.772],[.699,.518],[.894,.201],[1,.091]]
   .map(([y,x])=>[y*h,x*w]);
 m.lathe(p,path,(j,i)=>j<2?i%2?gold:brass:i%2?c:tint(c,.86),rich?METAL:GLAZE,16,PI/16,.47);
 for(let i=0;i<8;i++){
  const a=i*PI/4+PI/16;
  const line=path.map(([y,x])=>arc(p,a,x+.009,y));
  m.tube(line,.018,gold,METAL,4);
  if(i%3!==1){
   const b=a+r(.15,.43);
   for(let j=2;j<5;j++){
    const [y,x]=path[j],[Y,X]=path[j+1];
    m.quad(arc(p,a,x+.022,y),arc(p,b,x+.022,y),arc(p,b+.072,X+.022,Y),arc(p,a,X+.022,Y),r.pick(snow));
   }
  }
 }
 m.rod(shift(p,0,h-.05),shift(p,0,h+.155),w*.122,.069,gold,METAL,8);
 m.oval(shift(p,0,h+.117),[.099,.116,.099],gilt,METAL,8,4);
 cross(m,shift(p,0,h+.192),w*.521+.199);
}
function store(m,r,p,w,h){
 // Vertical copper bins, individually fluted with iron hoops. Short blind
 // arches in the base ventilate the grain against the thaw.
 const q=local(p);
 m.lathe(p,[[0,w*1.1],[.57,w*1.09],[.731,w],[1.618,w],[1.76,w*1.127],[1.85,w*1.126],[1.978,w*.97]],
   (j,i)=>j===4?brass:r.pick(masonry),STONE,16,PI/16);
 m.lathe(q(0,1.941),[[0,w*.946],[.092,w],[h-2.057,w],[h-1.812,w*.88]],
  (j,i)=>j===0?bronze:i%2?'996226':'ba8032',METAL,24,0,.227);
 for(let i=0;i<12;i++){
  const a=PI*i/6;
  strut(m,arc(p,a,w*1.008,2.079),arc(p,a,w*1.008,h-.084),.024,gold,METAL,5);
 }
 for(let i=0;i<4;i++){
  const y=mix(2.086,h-.135,i/3);
  m.lathe(q(0,y),[[0,w*1.012],[.035,w*1.031],[.082,w*1.027]],(j)=>j?bronze:gold,METAL,20,0,.1,null,false);
 }
 for(const i of [-1,0,1]){
  const a=i*PI/4,b=new Forge();
  windowArch(b,r,[0,0,0],.363,.549,i===0);m.stamp(b,arc(p,a,w+.01,.748),a);
 }
 cupola(m,r,q(0,h-.017),w,w*.776,'d09842',true);
}
function turret(m,r,p,w,h,dome=false){
 const q=local(p);
 m.box(q(0,h*.5),[w,h,w],r.pick(masonry));
 for(const y of [.53,1.719,h-.189]){
  m.box(q(0,y),[w+.087,.14,w+.087],r.pick(limestone));
  m.box(q(0,y+.082),[w+.087,.031,w+.091],gold,METAL);
 }
 for(const s of sides){
  const n=Math.ceil((h-1.35)/.485);
  for(let i=0;i<n;i++)m.box(q((w*.5-.076)*s,1.047+.477*i,w*.5),[i%2?.105:.171,.456,.144],r.pick(masonry));
 }
 const face=w*.5+.013;
 windowArch(m,r,q(0,.69,face),w*.32,.607,true);
 if(!dome)windowArch(m,r,q(0,h-1.91,face),w*.321,.856,false);
 slab(m,r,q(0,h+.017),w+.168,w+.168,.123,r.pick(snow));
 if(dome){
  const b=w*.347;
  m.lathe(q(0,h),[[0,b*1.11],[.134,b],[.61,b],[.716,b*1.034]],r.pick(limestone),STONE,8,PI/8);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   strut(m,arc(p,a,b,h+.093),arc(p,a,b,h+.678),.039,brass,METAL,6);
  }
  cupola(m,r,q(0,h+.69),b,.723);
 }else{
  for(const s of sides)for(const t of sides){
   const a=q(s*(w*.5-.141),h+.14,t*(w*.5-.142));
   m.box(a,[.331,.264,.321],r.pick(masonry));
   m.box(shift(a,0,.143),[.35,.067,.349],upper);
   m.rod(shift(a,0,.094),shift(a,0,.386),.042,.016,gold,METAL,5);
  }
 }
}
// When the machine folds into the channel its wheel gives way to a much
// older emblem. The two leaves of the door part along the cracked bell.
function warningBell(m){
 const o=[0,3.737,-6.186],P=local(o);
 for(const side of sides){
  for(let i=0;i<6;i++){
   const x=(i+.5)*.352,y=4.426+Math.sqrt(2.161**2-x*x);
   m.box([side*x,y*.5,-6.302],[.343,y,.076],i%2?'222839':'272c41',WOOD);
   for(const v of [.833,1.774,5.576])if(v<y-.119)
    jewel(m,[side*x,v,-6.251],.032,.053,brass,.036,METAL);
  }
  for(const h of [1.73,5.524])m.box([side*1.014,h,-6.252],[1.943,.071,.04],bronze,METAL);
 }
 disc(m,P(0,0,-.021),1.719,.071,night,GLAZE,48);
 hoop(m,o,1.618,1.668,.072,brass,48);
 hoop(m,o,1.419,1.441,.062,brass,48);
 for(let i=0;i<28;i++){
  const q=radial(o,TAU*i/28,1.531);
  jewel(m,q,.045,.056,i%4?brass:vermilion,.029,METAL);
 }
 const path=[[-.682,1.035,-.139],[-.554,1.018,-.088],[-.491,.891,-.032],
  [-.393,.847,-.057],[-.322,.774,-.098],[-.047,.687,-.201],
  [.157,.644,.089],[.358,.617,.032],[.437,.571,.093],[.569,.536,.211],
  [.758,.362,.141],[.824,.211,.046]];
 for(const s of sides){
  const pair=([y,w,f])=>[P(f+.038*s,y,.059),P(s*w,y,.029)];
  for(let i=1;i<path.length;i++){
   const [a,b]=pair(path[i-1]),[c,d]=pair(path[i]);
   m.panel([a,b,d,c],[1,4,8].includes(i)?gold:s===1?'a76b2c':'bf8033',METAL,.059,bronze);
  }
  jewel(m,P(s*.41,.011,.061),.073,.143,night,.029,GLAZE);
 }
 hoop(m,P(0,.944,.033),.136,.211,.067,gold,16);
 disc(m,P(0,-.767,.024),.186,.071,brass,METAL,14);
 for(const h of [-1.17,1.263])jewel(m,P(0,h),.063,.093,vermilion,.04,METAL);
}
function palace(m,r){
 m.box([0,2.295,-7.062],[7.661,4.59,1.353],dark);
 const p=[0,4.472,-6.335];
 m.fan(Array.from({length:30},(_,i)=>radial(p,TAU*i/30,2.62)),dark,GLAZE);
 warningBell(m);
 ringstones(m,r,shift(p,0,0,.059),2.136,2.727,.89,35,masonry);
 ringstones(m,r,shift(p,0,0,.126),2.638,2.786,.921,35,limestone);
 for(const [ri,ro] of [[2.159,2.244],[2.491,2.545],[2.585,2.628]])
  hoop(m,shift(p,0,0,.152),ri,ro,.193,gold,48,-PI/2,PI/2);
 for(let i=-9;i<=9;i++){
  const a=i*PI/20,q=radial(p,a,2.371,.153);
  garland(m,radial(p,a-.043,2.31,.153),radial(p,a+.059,2.374,.154),.047,i%2?gold:gilt);
  jewel(m,shift(q,.011,.036,.023),.036,.069,i%2?vermilion:gilt,.024);
 }
 for(let i=-10;i<=10;i++){
  const a=i*.141;
  const q=radial(p,a,2.802,-.331);
  slab(m,r,q,.42,.866,.119,r.pick(snow),0,.031);
 }
 for(const s of sides){
  const q=[3.366*s,0,-6.482];
  turret(m,r,q,1.259,5.417,true);
  m.box([s*2.519,2.22,-6.672],[.657,4.546,1.063],r.pick(masonry));
  for(let i=0;i<3;i++)m.box([s*(2.247+i*.268),2.622,-6.117],[.084,3.664,.121],i%2?gold:brass,METAL);
 }
}
function banner(art,p,w,h,s){
 // Embroidery and cloth use one deformation field, so the gilt stalk
 // remains stitched to the moving silk even in the closest shots.
 const m=new Forge(),P=local(p);
 const rows=13,n=10;
 const at=(i,j,z=0)=>P((i/n-.5)*w,-h*j/rows+.211*(j/rows)**7*(1-2*Math.abs(i/n-.5)),z);
 for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
  const tile=z=>[at(i,j,z),at(i+1,j,z),at(i+1,j+1,z),at(i,j+1,z)];
  m.quad(...tile(0),i===0||i===n-1?'751713':'ac2418',CLOTH);
  if(i===1||i===n-2)strut(m,at(i===1?i:i+1,j,.014),at(i===1?i:i+1,j+1,.014),.018,gilt,METAL,5);
  if(j===rows-1)strut(m,at(i,j+1,.022),at(i+1,j+1,.022),.023,gold,METAL,5);
 }
 wheat(m,P(0,-h*.818,.057),h*.609,0,gilt,7);
 for(const side of sides)garland(m,P(.17*w*side,-h*.249,.057),P(.284*w*side,-h*.135,.069),.039,gilt);
 jewel(m,P(0,-h*.151,.069),.068,.117,pale,.023,METAL);
 const mesh=m.bake(art.solids,art.paint),pos=mesh.geometry.attributes.position,rest=pos.array.slice();
 mesh.name='Flour Exchange · royal banner';
 return {mesh,p:P(0,-h*.5),flutter(time){
  for(let i=0;i<pos.count;i++){
   const j=i*3,x=rest[j],y=rest[j+1],z=rest[j+2],k=(p[1]-y)/h,u=x-p[0],phase=time*1.62+k*3+s*.71;
   const wave=.053*sin(14*u+.36*sin(phase))+.029*sin(21*u-.464);
   pos.setXYZ(i,x+.112*k*k*sin(phase),y+k*k*.051*cos(phase+2*u),
    z+wave+.119*k+.104*k*k*sin(phase+u*5));
  }
  pos.needsUpdate=true;
 }};
}
function battlements(m,r,s){
 const v=(x,y,z)=>[x*s,y,z];
 m.box(v(6.142,1.496,-6.59),[5.227,3,1.267],r.pick(masonry));
 store(m,r,v(4.946,0,-6.489),.87,4.608);
 store(m,r,v(6.909,0,-6.923),1.009,4.252);
 store(m,r,v(8.812,0,-7.443),.813,3.966);
 turret(m,r,v(8.716,0,-4.966),1.393,4.345);
 turret(m,r,v(7.893,0,-3.117),1.041,2.994,true);
 const length=4.293;
 m.box(v(6.023,1.211,-4.893),[length,2.422,1.097],r.pick(masonry));
 m.box(v(6.023,2.341,-4.871),[length,.124,1.226],r.pick(limestone));
 m.box(v(6.023,2.272,-4.871),[length,.051,1.216],gold,METAL);
 for(let j=0;j<8;j++){
  const q=v(4.172+.512*j,2.544,-4.503);
  m.box(q,[.295,.321,.362],r.pick(masonry));
  m.box(shift(q,0,.172),[.339,.057,.396],r.pick(snow));
  if(j%2)windowArch(m,r,v(4.181+.512*j,.509,-4.281),.363,.982,false);
 }
 for(let i=0;i<38;i++){
  const q=v(r(4.613,9.791),r(.861,1.817),r(-5.147,-3.76));
  crag(m,r,q,r(.42,1.423),r(.776,1.643),q[1]+.58,r.pick(masonry));
  crag(m,r,shift(q,.071,.104),.674,.593,.128,r.pick(snow));
 }
}
function spruce(m,r,p,h){
 m.rod(p,shift(p,0,h),.055,.019,'442521',WOOD,5);
 for(let i=0;i<8;i++){
  const k=i/8,a=shift(p,0,h*(.18+.719*k)),w=h*(1-k)*.247;
  for(let j=0;j<7;j++){
   const t=j*TAU/7+1.94*i,reach=w*r(.78,1.132);
   const v=arc(a,t,reach,-h*.038),top=shift(a,0,h*(.23-.1*k));
   const u=arc(a,t-.447,reach*.72),b=arc(a,t+.41,reach*.66);
   m.tri(u,top,v,'143038',LEAF);m.tri(v,top,b,'234345',LEAF);
   if(r()<.73)m.tri(shift(u,0,.022),shift(v,0,.038),shift(top,0,.014),r.pick(snow));
  }
 }
}
function sacks(m,r,p,n){
 for(let i=0;i<n;i++){
  const q=shift(p,(i%3-1)*.339,Math.floor(i/3)*.255,(i%2)*.214);
  const c=r.pick(['c09f80','bba68f','e2c99e']);
  m.lathe(q,[[0,.127],[.119,.174],[.326,.149],[.412,.041,.046,.017],[.462,.063,.071,.035]],c,CLOTH,8,0,.43);
  m.rod(shift(q,.013,.368),shift(q,.014,.392),.081,.072,vermilion,CLOTH,6);
  // The hospital flour carries a little red crown on the seam.
  const Q=local(shift(q,0,.219,.169));
  for(let j=-1;j<2;j++)m.tri(Q(.039*j-.023,-.039),Q(.039*j+.023,-.039),Q(.06*j,j?.035:.057),vermilion,CLOTH);
 }
}
function flank(m,r,s){
 const v=(x,y,z)=>[x*s,y,z];
 for(let i=0;i<27;i++){
  const u=i/26,x=7.65+1.45*sin(u*PI)+r(-.442,.755),z=-4.832+7.035*u,h=.28+1.535*(1-u)+r(-.145,.227);
  const p=v(x,h,z);
  crag(m,r,p,1.722,1.686,h+.692,r.pick(masonry));
  crag(m,r,shift(p,0,.071),1.237,1.043,.171,r.pick(snow));
  if(i%5===1)spruce(m,r,p,r(1.158,2.447)*(1.12-.43*u));
 }
 const store=v(6.748,.553,-1.364);
 slab(m,r,store,1.293,1.339,.92,r.pick(masonry));
 slab(m,r,shift(store,0,.057),1.195,1.251,.112,r.pick(snow));
 sacks(m,r,shift(store,0,.066),5);
 const front=v(6.252,.392,2.193);
 slab(m,r,front,1.339,1.25,.871,r.pick(masonry));
 slab(m,r,shift(front,.027,.093),1.238,1.191,.125,r.pick(snow));
 sacks(m,r,shift(front,0,.09),3);
 for(let i=0;i<3;i++){
  const q=v(5.928-i*.716,1.04-i*.217,3.326+i*.757);
  crag(m,r,q,1.195,1.07,q[1]+.527,r.pick(masonry));
  crag(m,r,shift(q,0,.067),.935,.756,.116,r.pick(snow));
 }
}
export function fortress(art,r){
 const wings=[];
 function wing(name,p,build,...params){
  const m=new Forge();build(m,r,...params);
  const mesh=m.bake(art.solids,art.paint);mesh.name=name;wings.push({mesh,p});
 }
 wing('Crown granary · the old gate',[0,3.48,-6.23],palace);
 for(const s of sides){
  wing('Crown granary · copper bins',[s*6.395,2.416,-5.529],battlements,s);
  wings.push(banner(art,[s*3.366,5.103,-5.729],.881,2.837,s));
  wings.push(banner(art,[s*8.717,4.097,-4.183],.943,2.253,s));
  wing('Crown granary · winter stores',[s*8.147,1.282,-.365],flank,s);
 }
 return wings;
}
