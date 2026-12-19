// The five river companies. Each piece lives in the same local frame as the
// original armour, so the existing combat, defeat and inspection rigs drive it.
import {Forge,PI,TAU,sin,cos,min,abs,clamp,arc,shift,lerp,add,mul,sub,unit,cross,up,front,zero,
 tint,blend,rgb,WOOD,METAL,GLOW,GLAZE,CLOTH,brass,gold,gilt,ivory} from './forge.mjs';
import {star,lantern,stamp} from './road-craft.mjs';

const both=[-1,1];
const companies={
 ford:{dark:'283223',armor:'566139',mail:'956030',cloth:'ad2913',edge:'ef5e1b',glint:'ffbf3d',lamp:'ff7527',fur:'633d2b',trim:'eda639'},
 ferry:{dark:'14213d',armor:'254c89',mail:'3d7298',cloth:'9e201c',edge:'f54920',glint:'fff0c4',lamp:'ffd369',fur:'434674',trim:'f6bf55'},
 archive:{dark:'202e55',armor:'48869e',mail:'addeea',cloth:'45629d',edge:'adf7fe',glint:'f3ffff',lamp:'68f5ff',fur:'b7ced6',trim:'e8f4ea'},
 kiln:{dark:'241928',armor:'46303c',mail:'843122',cloth:'841710',edge:'eb360d',glint:'ffbd47',lamp:'ff6b0d',fur:'3d2020',trim:'f19732'},
 gate:{dark:'102638',armor:'145465',mail:'458582',cloth:'153e57',edge:'48b2ac',glint:'b9eadc',lamp:'64e0c2',fur:'293846',trim:'ebad57'}
};
const direct=part=>part.children.find(o=>o.isMesh);
const wire=(m,path,r=.003,c=gold,n=5)=>m.tube(path,r,c,METAL,n);
const bead=(m,p,r,c=gold,mat=METAL)=>m.oval(p,[r,r,r],c,mat,6,3,.18);
const point=(m,a,b,r,c,mat=METAL)=>m.rod(a,b,r,0,c,mat,6,false);
const hoop=(m,p,r,w,c=gold,n=24)=>m.ring(p,r-w,r,c,METAL,n,'xy');
const facet=(m,points,peak,c,trim=gilt)=>{
 const inner=points.map(v=>lerp(v,peak,.117));
 m.join(points,inner,trim,METAL);
 m.fan(inner,c,METAL,peak);
};
const attach=(art,parent,name,fn)=>{
 const m=new Forge();fn(m);
 if(!m.pos.length)return;
 const obj=m.bake(parent,art.paint);
 obj.name=name;
 return obj;
};

// Dye only the original cloth, leather, enamel and iron. Painted faces, gold
// leaf and the icon carried on the shield retain their own materials.
function livery(actor,p){
 const dyes=new Map();
 function mix(c,swatches){
  for(const s of swatches.split(' '))dyes.set(parseInt(s,16),rgb(c));
 }
 mix(p.dark,'11151e 0e1e21 132826 15372f 111727 24191b');
 mix(p.armor,'242732 32323a 393035 255248 24493f 243e37 1a354c 3b3234 403238 34594d 204138 1b3c39 343138 302e35 303039 363036');
 mix(tint(p.armor,.716),'1b3531 173732 355849');
 mix(p.mail,'47332b 295365 346559 436851 4b705d 345947 44352a 43352c 5b4431 4f3027 4b3531');
 mix(tint(p.mail,1.27),'719383 477a68 608977');
 mix(blend(p.glint,p.mail,.39),'a1b99a');
 mix(p.cloth,'801822 831817 a72310 9f1213 98101a 971619 751812 582921');
 mix(tint(p.cloth,.64),'561620 391c21 58161e');
 mix(p.edge,'ae2017 e43c16 e13017 b71f1e c6291f cd2e14 ff5722');
 mix(p.fur,'453539 452622');mix(tint(p.fur,.65),'2e2530');
 actor.root.traverse(o=>{
  if(!o.geometry?.attributes.pigment)return;
  const {pigment,surface}=o.geometry.attributes,c=pigment.array;
  for(let i=0;i<surface.count;i++){
   const j=i*3,tag=surface.array[i];
   if(tag!==CLOTH&&tag!==METAL&&tag!==GLAZE&&tag!==GLOW&&tag!==WOOD)continue;
   const r=c[j],g=c[j+1],b=c[j+2];
   const hex=(Math.round(255*r)<<16)|(Math.round(255*g)<<8)|Math.round(255*b);
   let dye=dyes.get(hex);
   if(tag===GLOW&&b<.48&&r>.68)dye=rgb(p.lamp);
   else if(!dye&&tag===CLOTH&&r>g*2.35&&r>b*1.7)dye=tint(p.cloth,.57+r*.91);
   else if(!dye&&tag===CLOTH&&g>r*1.41&&g>b)dye=tint(p.armor,.59+g*1.16);
   if(dye){c[j]=dye[0];c[j+1]=dye[1];c[j+2]=dye[2]}
  }
  pigment.needsUpdate=true;
 });
}

// The captain's comb ends in a strip of cut horsehair. Leave the bronze
// socket in place for the company crest. The sentry plumes are tied to the
// pin above her right ear; keep the braided quills in the alder company.
function changeCrest(a,id){
 const g=direct(a.neck).geometry,{position:v,surface:s}=g.attributes;
 if(!a.ranger){
  let count=s.count;
  while(count&&s.array[count-1]===CLOTH)count--;
  if(count>0)g.setDrawRange(0,count);
 }else if(id!=='ford'){
  for(let i=0;i<v.count;i+=3)if(abs(v.getX(i)-.104)<.00001&&abs(v.getY(i)-.185)<.00001&&abs(v.getZ(i)-.068)<.00001){
   g.setDrawRange(0,i);break;
  }
 }
}

// Fold a leaf along its raised centre vein. Each blade has jagged sides and
// an individual inclination, so a crown catches the light as the wearer turns.
function leaf(m,a,b,w,c,twist=0){
 const d=unit(sub(b,a)),u=unit(cross(d,front)),n=unit(cross(u,d));
 const side=add(mul(u,cos(twist)),mul(n,sin(twist)));
 const at=(t,f=0,h=0)=>add(lerp(a,b,t),add(mul(side,w*f),mul(n,w*h)));
 const peak=at(.488,0,.394);
 for(const s of both){
  const path=[a,at(.244,.78*s),at(.41,.669*s),at(.539,s),at(.636,.493*s),at(.781,.543*s),b];
  for(let i=1;i<path.length;i++)m.tri(path[i-1],path[i],peak,tint(c,s>0?.831:1.04),CLOTH);
 }
 wire(m,[a,peak,b],[.003,.002,.0004],gilt,3);
}
function alder(m,p,scout){
 for(const s of both){
  if(scout&&s===1)continue;
  const q=(x,y,z)=>[x*s,y,z];
  const branch=[q(.082,.124,.068),q(.128,.182,.032),q(.156,.249,.003),q(.159,.321,-.021)];
  wire(m,branch,[.016,.013,.008,.001],p.trim);
  for(let i=0;i<6;i++){
   const t=i/5,base=q(.098+.064*t,.139+.153*t,.061-.074*t);
   const length=(scout?.812:1)*(.109+.043*sin(PI*t));
   const b=shift(base,s*length*(1.16-.91*t),.013+length*t*1.076,-.073-.037*t);
   leaf(m,base,b,.028+.016*sin(PI*t),[p.cloth,'dd3910',p.edge,'a92c12','ed8c17',p.glint][i],s*(.23+t*.56));
  }
  for(const [x,y,z] of [[.118,.17,.056],[.141,.196,.03],[.119,.21,.03]])bead(m,q(x,y,z),.014,'bd2611',GLAZE);
 }
 if(scout){
  wire(m,[[.088,.174,.071],[.127,.248,-.034],[.141,.272,-.128]],[.018,.012,.001],gold);
  for(let i=0;i<5;i++)bead(m,[.103+i*.006,.19+i*.015,.064-i*.025],.013,i%2?p.edge:gilt,GLAZE);
 }else{
  for(let i=-2;i<=2;i++){
   const a=[.012*i,.232,.009];
   leaf(m,a,[i*.058,.46-.031*abs(i),-.109-.032*abs(i)],.042,i%2?p.edge:'d93719',i*.282);
  }
  star(m,[0,.212,.096],.046,p.glint,8);
 }
}
function antlers(m,p){
 for(const s of both){
  const Q=(x,y,z)=>[s*x,y,z];
  const beam=[Q(.225,.247,-.021),Q(.288,.329,-.148),Q(.359,.416,-.211),Q(.401,.497,-.27),Q(.419,.615,-.292)];
  m.tube(beam,[.043,.034,.025,.019,.0005],ivory,GLAZE,7);
  for(let i=0;i<3;i++){
   const a=beam[i+1],b=shift(a,-s*(.037+i*.014),.113+i*.02,.112-i*.038);
   const peak=shift(b,s*.019,.071,-.042);
   m.tube([a,b,peak],[.024,.016,.001],i===1?p.glint:ivory,GLAZE,6);
   point(m,lerp(b,peak,.658),peak,.008,gold);
  }
  wire(m,[Q(.199,.219,-.01),Q(.23,.253,-.025)],[.051,.049],gold,8);
  for(let i=0;i<3;i++)leaf(m,Q(.186,.095-i*.026,.017),Q(.325+i*.028,.196-i*.057,-.105),.047,i%2?p.edge:p.cloth,s*.35);
 }
}
function autumnMantle(m,p){
 for(const s of both)for(let i=0;i<5;i++){
  const z=.245-i*.122;
  leaf(m,[s*.218,.311-.014*abs(i-2),z],[s*.392,.15+.046*sin(i),z-.176],.069,i%2?p.edge:'9a2714',s*1.151);
 }
}

// A striped boat-shaped crest with an upswept ivory prow. The cages use
// exactly the same six-sided fittings as the lights along the jetty.
function skiff(m,p,scout){
 if(scout){
  // The bow-side plume leans away from the quiver. The pair of white
  // wings matches the fleet, while the captain alone wears the whole ship.
  const c=[0,.181,.119];
  for(const s of both){
   wire(m,[c,[s*.072,.173,.096],[s*.124,.141,.032],[s*.11,.128,-.052]],.009,gold);
   for(let i=0;i<6;i++)leaf(m,[s*.091,.136+i*.011,.062],
    [s*(.203+.01*i),.151+i*.046,-.038-.035*i],.027,i===2?p.edge:p.glint,.39*s);
  }
  const neck=[[0,.192,.117],[.014,.261,.096],[-.016,.299,.058],[-.021,.336,.034],[.003,.357,.027],[.026,.344,.031]];
  m.tube(neck,[.032,.024,.016,.012,.017,.021],ivory,GLAZE,7);
  point(m,[.022,.348,.036],[.067,.328,.04],.012,gold);
  bead(m,[.022,.353,.048],.005,p.dark);star(m,[0,.184,.146],.034,gilt,8);
  return;
 }
 const width=.172;
 const q=(t,d,h)=>[t*width,.198+.054*t*t+h,d*.139*(1-.768*t*t)];
 const line=(d,h)=>Array.from({length:13},(_,i)=>q(i/6-1,d,h));
 const roof=line(0,.114);
 for(const s of both){
  const rim=line(s,.019),cap=line(.812*s,.071);
  m.join(rim,cap,i=>i%2?p.mail:p.armor,GLAZE,false);
  m.join(cap,roof,i=>i%3?p.cloth:p.edge,CLOTH,false);
  wire(m,rim,.008,gilt);wire(m,cap,.006,gold);
  const a=[width*s,.235,0],b=[(width+.047)*s,.297,-.016],c=[(width+.028)*s,.369,.001];
  m.tube([a,b,c,[(width+.057)*s,.392,.014]],[.031,.022,.015,.017],ivory,GLAZE,7);
  point(m,[(width+.055)*s,.393,.018],[(width+.089)*s,.378,.02],.011,gold);
  for(let i=0;i<3;i++)leaf(m,[.117*s,.136+i*.021,.048],[(.238-i*.01)*s,.204+.043*i,-.126],.026,i%2?p.glint:ivory,s*.336);
 }
 for(let i=1;i<12;i++){
  const t=i/6-1;
  wire(m,[q(t,1,.021),q(t,.812,.071),q(t,0,.116),q(t,-.812,.071),q(t,-1,.021)],.003,gilt,3);
 }
 star(m,[0,.225,.149],.057,gilt,8);
}
function hook(m,p,a,h,s,k){
 const q=(x,y,z=0)=>shift(a,s*x,y,z);
 const e=q(h*.61,h*.934,.008);
 wire(m,[a,q(.013,h*.723),q(.047,h),q(h*.412,h*1.086),e],[.018,.015,.013,.012,.007],gold);
 const root=shift(e,0,-.52*k);
 lantern(m,root,k,true,p.armor);
}
function riverHound(m,p){
 for(const s of both){
  hook(m,p,[s*.29,.204,-.083],.278,s,.456);
  for(let i=0;i<4;i++)leaf(m,[s*.297,.22,.111-i*.101],[s*.407,.318-i*.025,-.111-i*.101],.047,i%2?ivory:p.mail,.97*s);
 }
}
function fishCheeks(m,p){
 for(const s of both)for(let i=0;i<4;i++){
  const a=[s*.18,.042-i*.019,.097],b=[s*(.399-.026*i),.231-.082*i,-.128];
  leaf(m,a,b,.043,i%2?p.glint:p.mail,s*.56);
 }
}

// Salt crystal grows on a hexagonal habit. The long ridge alternates
// pale reflective facets and fine veins of captive blue light.
function crystal(m,a,b,w,p){
 const d=unit(sub(b,a)),u=unit(cross(d,abs(d[2])>.94?up:front)),v=cross(d,u);
 const row=(t,k)=>Array.from({length:6},(_,i)=>{
  const angle=i*TAU/6;
  return add(lerp(a,b,t),add(mul(u,w*k*sin(angle)),mul(v,w*k*cos(angle))));
 });
 const foot=row(0,.691),girdle=row(.187,1),crown=row(.714,.754);
 m.join(foot,girdle,i=>i%2?p.armor:p.mail,GLAZE);
 m.join(girdle,crown,i=>[p.mail,p.glint,p.armor,p.edge,p.mail,p.glint][i],GLAZE);
 for(let i=0;i<6;i++)m.tri(crown[i],crown[(i+1)%6],b,i%2?p.glint:p.mail,METAL);
 m.tri(girdle[2],lerp(girdle[2],girdle[1],.213),crown[2],p.lamp,GLOW);
}
function rime(m,p,scout){
 const center=[0,.15,scout?-.171:-.134],r=scout?.216:.21;
 hoop(m,center,r,.012,gold,32);
 hoop(m,shift(center,0,0,.002),r-.02,.004,p.glint,32);
 for(let i=-6;i<=6&&!scout;i++){
  const t=i*.238;
  const at=d=>shift(center,sin(t)*d,cos(t)*d);
  crystal(m,at(r-.014),shift(at(r+.053+.052*(i%2===0)),0,0,-.021),.016,p);
  bead(m,shift(at(r-.006),0,0,.008),.006,p.lamp,GLOW);
 }
 for(const s of both){
  for(let i=0;i<(scout?6:3);i++){
   const h=i*.029;
   const a=[s*.103,.124+h,.026-i*.011];
   const b=scout?[s*(.259+.012*i),.127+h*1.847,-.065-.029*i]:[s*(.264-.038*i),.216+h*2.82,-.091-.036*i];
   crystal(m,a,b,.032,p);
  }
  crystal(m,[s*.072,.173,.095],[s*.094,.274,.14],.016,p);
 }
 crystal(m,[0,.184,.11],[0,scout?.337:.306,.039],.036,p);
}
function glacier(m,p,face){
 for(const s of both){
  if(face){
   crystal(m,[s*.136,.13,.025],[s*.332,.426,-.096],.079,p);
   crystal(m,[s*.203,.089,.076],[s*.393,.167,-.074],.044,p);
   crystal(m,[s*.144,-.061,.158],[s*.196,.059,.334],.031,p);
  }else for(let i=0;i<5;i++){
   const z=.272-i*.112,t=1-abs(i-2)*.189;
   crystal(m,[s*.181,.245*t,z],[s*(.285+.086*t),.567*t,z-.21],.081*t,p);
   crystal(m,[s*.277,.145,z],[s*.407,.269,z-.153],.043,p);
  }
 }
 if(face)crystal(m,[0,.146,.11],[0,.49,.038],.053,p);
 else for(let i=0;i<4;i++)crystal(m,[0,.297,.221-.138*i],[0,.752-i*.058,-.125-.126*i],.102,p);
}

function flue(m,p,scout){
 if(scout){
  // Slender, flame-shaped ornaments spring out of a blue enamel band.
  m.lathe([0,0,-.013],[[.169,.119,.133],[.189,.137,.151],[.222,.124,.139],[.252,.079,.12],[.267,.034,.057]],
   j=>[gold,'153c59',p.cloth,gold][j],METAL,16);
  for(let i=-2;i<=2;i++){
   const x=i*.049,k=1-.149*abs(i);
   const a=[x,.197,.133-.018*abs(i)],b=[x+.037,.234+.118*k,.042-.047*abs(i)];
   const d=[x+.013,.239+.194*k,-.079-.061*abs(i)];
   m.tube([a,lerp(a,b,.494),b,shift(lerp(b,d,.436),-.024),d],[.013,.028,.023,.013,.001],i%2?p.edge:p.glint,GLAZE,6);
   wire(m,[a,shift(b,0,0,.021),d],[.004,.003,.001],gold);
   bead(m,a,.014,i%2?gold:p.lamp,i%2?METAL:GLOW);
  }
  return;
 }
 const base=.206,cap=.383,r=.122;
 const t=(h,k)=>[h,k*r,k*r*1.044];
 m.lathe(zero,[t(base,1.08),t(base+.026,1.11),t(base+.051,.829),t(cap-.039,.636),t(cap-.012,.764),t(cap,.753)],
  (j,i)=>[gold,p.armor,i%2?p.cloth:p.mail,gold,p.dark][j],METAL,12);
 for(let i=0;i<12;i++){
  const a=i*TAU/12;
  const P=(d,y)=>arc(zero,a,d*r,y);
  const x=P(1.13,base),y=P(1.448,base+.051),z=P(.887,cap+.052),b=P(.654,cap-.015);
  const edge=(q,w)=>shift(q,sin(a)*w,0,cos(a)*w);
  m.quad(x,y,z,b,i%2?p.armor:p.mail,METAL);
  wire(m,[x,y,z],[.008,.009,.003],gold,4);
  const u=P(.809,cap-.039),v=P(.976,base+.043);
  wire(m,[u,v],.009,brass);
  m.rod(edge(u,.006),edge(v,.006),.008,.009,p.lamp,GLOW,4,false);
 }
 for(let i=0;i<5;i++){
  const a=i*TAU/5;
  point(m,arc(zero,a,.041,cap-.017),arc(zero,a,.082,cap+.063+.029*sin(4*i)),.023,i%2?p.lamp:p.glint,GLOW);
 }
 for(const s of both){
  const A=(x,y,z)=>[x*s,y,z];
  const plate=[A(.094,.073,.085),A(.127,.131,.066),A(.131,.066,.028),A(.126,-.019,.043),A(.092,.017,.089)];
  facet(m,plate,A(.126,.071,.089),p.armor,gold);
  for(let i=0;i<3;i++)wire(m,[A(.1,.088-.017*i,.089),A(.131,.079-.017*i,.085)],.003,gilt,4);
 }
}
function bull(m,p){
 for(const s of both){
  const A=(x,y,z)=>[x*s,y,z];
  const beam=[A(.135,.119,.022),A(.256,.179,.038),A(.353,.224,.111),A(.407,.293,.177),A(.381,.379,.261),A(.323,.429,.327)];
  m.tube(beam,[.096,.076,.059,.044,.023,.001],p.dark,GLAZE,9);
  for(let i=0;i<4;i++){
   const r=[.089,.071,.056,.041][i];
   m.rod(lerp(beam[i],beam[i+1],.305),lerp(beam[i],beam[i+1],.559),r+.004,r+.003,i===2?p.lamp:gold,i===2?GLOW:METAL,8,false);
  }
  point(m,beam[4],beam[5],.024,p.glint);
  wire(m,[A(.085,.124,.159),A(.163,.122,.113),A(.21,.081,.017)],.008,p.lamp);
 }
 const nose=[0,-.13,.321];
 const loop=Array.from({length:19},(_,i)=>shift(nose,.057*sin(i*TAU/18),.057*cos(i*TAU/18)));
 wire(m,loop,.011,gold,6);
}
function kilnBack(m,p){
 const line=height=>Array.from({length:17},(_,i)=>{
  const t=PI*(i/16-.5);
  return [.32*sin(t),height-.185*cos(t),.223+.141*cos(t)];
 });
 m.join(line(.039),line(-.057),p.armor,METAL,false);
 for(const h of [.031,-.056])wire(m,line(h),.014,gold);
 const upper=line(.018),lower=line(-.038);
 for(let i=0;i<16;i++){
  const a=upper[i],b=lower[i],c=lower[i+1],d=upper[i+1];
  m.quad(...[a,b,c,d].map(v=>shift(v,0,0,.009)),i%2?p.glint:p.lamp,GLOW);
 }
 for(const s of both)for(let i=0;i<3;i++){
  const z=.147-.174*i,c=[s*.211,.309-.031*i,z];
  m.lathe(c,[[-.079,.074],[-.016,.098],[.011,.089],[.034,.095],[.057,.09],[.106,.054]],
   j=>[p.armor,gold,p.dark,p.lamp,p.mail][j],METAL,8);
  m.rod(shift(c,0,.096),shift(c,0,.119),.061,.05,p.lamp,GLOW,8);
  wire(m,[shift(c,.071*s,.026),shift(c,.113*s,.118,-.098)],[.034,.001],gold);
 }
}

// A stepped rain brim, shaped like the sluice roof. The lower edge slopes
// away from the face. The narrow visor leaves the painted eyes visible.
function canopy(m,p,scout){
 const h=scout?.183:.207,r=scout?.204:.254,n=20;
 const profile=[[h-.029,r*.94],[h-.016,r],[h,r],[h+.024,r*.873],[h+.111,.108],[h+.155,.049],[h+.167,.014]];
 const warp=(v,t)=>shift(v,0,(.029*cos(t)+.012*cos(4*t))*v[1]/h+(scout?.053*sin(t):0),-.009-.204*min(0,v[2]));
 m.lathe(zero,profile,(j,i)=>[brass,gold,p.dark,i%4?p.armor:p.mail,p.dark,gold][j],GLAZE,n,0,0,warp);
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  const ribs=profile.slice(2,6).map(([y,d])=>warp(arc(zero,a,d+.004,y),a));
  wire(m,ribs,.0035,i%2?brass:gilt,4);
  if(cos(a)<.419){
   const b=a+TAU/n,c=warp(arc(zero,b,r,h),b),d=ribs[0];
   const u=shift(d,0,-.09),v=shift(c,0,-.084);
   m.quad(d,c,v,u,i%2?p.armor:p.dark,CLOTH);
   wire(m,[u,v],.003,gold,3);
  }
 }
 const top=warp(arc(zero,0,.0,h+.17),0);
 bead(m,top,.033,p.trim);point(m,shift(top,0,.018),shift(top,0,.084),.021,gilt);
 if(scout){
  for(let j=0;j<4;j++)leaf(m,[.114,.219,.066-.034*j],[.294-.014*j,.326+.033*j,-.077-.019*j],.032,j%2?p.glint:p.edge,.56);
  for(const s of both){
   const veil=[[0,.054,.106],[s*.076,.092,.081],[s*.118,.042,.049],[s*.094,-.054,.024],[0,-.119,.092]];
   m.fan(veil,'246774',CLOTH,[s*.051,.019,.106]);
   wire(m,veil.slice(0,3),.004,gold,4);
  }
  return;
 }
 for(const s of both){
  const a=(x,y,z)=>[s*x,y,z];
  const shell=[a(0,.078,.147),a(.057,.082,.132),a(.097,.094,.084),a(.103,.027,.077),a(.065,-.028,.116),a(0,-.048,.14)];
  facet(m,shell,a(.042,.035,.156),p.armor,gold);
  for(let i=0;i<3;i++){
   const x=.017+.022*i;
   wire(m,[a(x,.067,.153-i*.004),a(x+.003,.029,.161-i*.002),a(x*.68,-.009,.152-i*.003)],.005,i===0?p.glint:brass,4);
  }
 }
}
function tideMask(m,p){
 for(const s of both){
  const q=(x,y,z)=>[s*x,y,z];
  const cheek=[q(.078,.06,.196),q(.193,.099,.098),q(.252,.021,.022),q(.214,-.089,.111),q(.101,-.105,.224),q(.088,-.051,.236)];
  facet(m,cheek,q(.191,-.047,.18),p.armor,gold);
  for(let i=0;i<3;i++){
   wire(m,[q(.129,-.04-.019*i,.21),q(.203,-.013-.02*i,.161),q(.229,.006-.018*i,.084)],.005,gilt);
  }
  m.tube([q(.101,-.094,.151),q(.171,-.069,.249),q(.206,-.02,.291),q(.208,.096,.337)],
   [.042,.033,.024,.002],p.glint,METAL,6);
 }
}
function sluiceBack(m,p){
 for(let i=0;i<4;i++){
  const z=.219-i*.144;
  const row=(delta,k)=>Array.from({length:11},(_,j)=>{
   const a=(j-5)*.167;
   return [.38*sin(a),.059+.356*k*cos(a),z+delta-.078*cos(a)];
  });
  const a=row(.028,.96),b=row(-.012,1.076),c=row(-.12,1.153);
  m.join(a,b,p.armor,METAL,false);m.join(b,c,i%2?p.dark:p.armor,METAL,false);
  wire(m,c,.008,gold);wire(m,b,.005,p.mail,4);
  bead(m,c[5],.019,p.glint);
 }
 for(const s of both){
  stamp(m,[s*.329,.106,-.041],s*PI/2,1,b=>{
   b.rod([0,0,-.073],zero,.229,.196,p.armor,METAL,16);
   hoop(b,[0,0,.003],.19,.018,gold);
   hoop(b,[0,0,.005],.16,.009,p.glint);
   for(let i=0;i<12;i++){
    const a=TAU*i/12;
    const edge=(w,r)=>[r*cos(a+w),r*sin(a+w),.012];
    b.quad(edge(-.11,.034),edge(.11,.034),edge(.024,.146),edge(-.21,.146),i%2?p.mail:gold,METAL);
   }
   bead(b,[0,0,.023],.038,gilt);
  });
 }
}
// Lower the tall central quills of the old thornback into the new dorsal
// plate or collar. The appendages keep their roots, pivots and UVs. Normals
// follow the inverse scale to preserve highlights on the tapered tips.
function settleQuills(a,id,p){
 const settings={ford:[.738,1],ferry:[.557,.68],archive:[.553,.908],kiln:[.417,.329],gate:[.225,.49]};
 for(const [joint,h,scale] of [[a.body,.343,settings[id][0]],[a.neck,.186,settings[id][1]]]){
  if(scale===1)continue;
  const geo=direct(joint).geometry;
  const {position,normal,pigment}=geo.attributes;
  const color=id==='kiln'?p.dark:id==='gate'?p.armor:id==='ford'?ivory:p.mail;
  for(let i=0;i<position.count;i++){
   const y=position.getY(i);
   if(y<=h)continue;
   position.setY(i,h+(y-h)*scale);
   const v=[normal.getX(i),normal.getY(i)/scale,normal.getZ(i)];
   normal.setXYZ(i,...unit(v));
   const t=clamp((y-h)*8);
   const old=[pigment.getX(i),pigment.getY(i),pigment.getZ(i)];
   pigment.setXYZ(i,...blend(old,color,t));
  }
  position.needsUpdate=normal.needsUpdate=pigment.needsUpdate=true;
  geo.computeBoundingSphere();
 }
}

function shoulder(m,id,p,s){
 const q=(x,y,z)=>[x*s,y,z];
 if(id==='ford'){
  for(let i=0;i<5;i++){
   const h=i*.041;
   leaf(m,q(.077,.037,.081-h),q(.179,-.109+.029*i,.132-h*1.52),.04,i%2?p.edge:p.cloth,s*1.079);
  }
 }else if(id==='ferry'){
  for(let i=0;i<4;i++)leaf(m,q(.063,.039,.068-i*.039),q(.167,-.036+i*.026,-.074-i*.044),.037,i%2?ivory:p.mail,.86*s);
 }else if(id==='archive'){
  for(let i=0;i<4;i++){
   const z=.078-i*.049;
   crystal(m,q(.057,.014,z),q(.156,.093+.023*i,z-.104),.037,p);
  }
 }else if(id==='kiln'){
  for(let i=0;i<3;i++){
   const a=q(.027,.047,.061-i*.058),b=q(.166,.094+i*.026,.083-i*.092);
   m.rod(a,lerp(a,b,.61),.051,.039,p.armor,METAL,7);
   m.rod(lerp(a,b,.47),lerp(a,b,.61),.044,.04,p.lamp,GLOW,7,false);
   point(m,lerp(a,b,.61),b,.039,gold);
  }
 }else{
  for(let i=0;i<3;i++){
   const a=.082+i*.021,h=.038-i*.041;
   const f=(t,y)=>q(a+.034*(1-t*t),y-.049*t*t,t*.108);
   const path=[f(-1,h),f(0,h),f(1,h),f(.789,h-.056),f(0,h-.097),f(-.789,h-.056)];
   facet(m,path,q(a+.066,h-.033,0),i===1?p.mail:p.armor,gold);
  }
 }
}
function spear(m,id,p){
 if(id==='ferry'){hook(m,p,[.011,.776,-.026],.218,1,.372);return}
 for(const s of both){
  const a=[s*.018,.91,0];
  if(id==='archive')crystal(m,a,[s*.102,1.177,-.018],.031,p);
  else if(id==='ford')leaf(m,a,[s*.126,1.042,-.067],.033,s===1?p.edge:p.cloth,.283*s);
  else if(id==='gate'){
   wire(m,[a,[.081*s,.943,0],[.112*s,1.015,0],[.105*s,1.146,0]],[.018,.021,.014,.001],gold);
   point(m,[.108*s,1.092,0],[.088*s,1.061,0],.011,gilt);
  }else{
   const pts=[a,[.08*s,.967,0],[.133*s,1.092,0],[.094*s,1.055,.006]];
   facet(m,pts,[.096*s,1.016,.016],p.cloth,gold);
   wire(m,[a,[.075*s,.965,.006],[.131*s,1.083,.004]],.008,gilt);
  }
 }
}
function company(art,a,id,p,helmet){
 changeCrest(a,id);livery(a,p);
 attach(art,a.neck,id+' headpiece',m=>helmet(m,p,a.ranger));
 for(const {shoulder:joint,sign:s} of a.arms){
  attach(art,joint,id+' shoulder',m=>shoulder(m,id,p,s));
 }
 if(!a.ranger)attach(art,a.sword,id+' spear',m=>spear(m,id,p));
 else if(id==='ferry')attach(art,a.torso,'Signal cage',m=>hook(m,p,[-.241,.355,-.133],.235,-1,.346));
}
function mount(art,a,id,p){
 livery(a,p);settleQuills(a,id,p);
 const [face,body]={
  ford:[antlers,autumnMantle],
  ferry:[fishCheeks,riverHound],
  archive:[(m,p)=>glacier(m,p,true),(m,p)=>glacier(m,p,false)],
  kiln:[bull,kilnBack],
  gate:[tideMask,sluiceBack]
 }[id];
 attach(art,a.neck,id+' skull',m=>face(m,p));
 attach(art,a.body,id+' harness',m=>body(m,p));
}
export function dressPatrol(art,units,road){
 const id=road?.id,p=companies[id];
 if(!p||units.mire.root.userData.company)return;
 const crest={ford:alder,ferry:skiff,archive:rime,kiln:flue,gate:canopy}[id];
 company(art,units.mire,id,p,crest);
 company(art,units.extra,id,p,crest);
 mount(art,units.thorn,id,p);
 units.mire.root.userData.company=id;
}
