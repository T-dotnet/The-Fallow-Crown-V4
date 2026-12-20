// Three movements scored to the battle clock. All lamp and fragment paths
// are deterministic, including when seeking backward in the gallery.
import {PI,TAU,sin,cos,add,sub,mul,lerp,shift,arc,smooth,unit,cross,up} from '../../shrine/forge.mjs';
import {foil,gilt,paper,flame,pearl,ice,sea,lapis} from '../../v2/effects-paint.mjs';
import {stroke,windowAt,grain,flake} from '../../lantern/phoenix-fire-brush.mjs';

const slate=[.119,.129,.19],basalt=[.201,.147,.088],rust=[.469,.188,.041];
const azurite=[.047,.149,.296],frost={base:azurite,wash:ice,fillet:pearl};
const cloud=[.113,.069,.294],violet=[.632,.423,1],coil={base:cloud,wash:violet,fillet:pearl};
const honey={base:rust,wash:flame,fillet:foil};

function place(model,p,t,reduce,lift,move=0){
 const {root}=model;
 const light=windowAt(.027,.197,.471,.707,t);
 root.visible=light>.003;
 const k=reduce?1:light;
 // The whole figure descends behind its seal after releasing the attack.
 root.scale.setScalar(.129+.871*k);
 const pivot=shift(p,0,lift*(1-k)+(reduce?0:move));
 root.position.set(...pivot);
 return {pivot,light};
}
function anchor(hero,id,fallback){
 hero.root.updateWorldMatrix(true,true);
 const p=hero.anchor?.(id);
 return p?.length===3&&p.every(Number.isFinite)?p:fallback;
}

// A chased sun disc, behind the silhouette. Raised alternating points
// are articulated independently of the circular beadwork.
function mandorla(f,p,r,col,a,q,n){
 if(a<.006)return;
 const at=(d,b)=>add(p,add(mul(f.x,r*d*cos(b)),mul(f.y,r*d*sin(b))));
 f.glow(p,r*1.41,col,a*.146);
 f.ring(p,r,.024,foil,a*.92,60,f.x,f.y);
 f.ring(p,r*.91,.011,col,a*.74,60,f.x,f.y);
 f.ring(p,r*.825,.012,gilt,a*.8,n,f.x,f.y,q);
 for(let i=0;i<n;i++){
  const b=TAU*i/n+q,d=1+(i%2?.103:.235);
  const tip=at(d,b),root=at(.8,b),left=at(.969,b-.73/n),right=at(.969,b+.73/n);
  f.ink.facet(root,left,tip,slate,col,foil,a*.73);
  f.ink.facet(root,right,tip,slate,rust,paper,a*.77);
  f.line(root,tip,.01,foil,a*.8);
  f.line(at(.94,b),at(.94,b+TAU/n),.009,gilt,a*.79);
  if(i%2===0)f.gleam(tip,r*.069,paper,a*.81,b);
 }
}

function blessing(f,data,t,reduce,col,style,kind){
 const a=windowAt(.513,.642,.837,.991,t);
 if(a<.004)return;
 const lift=smooth(.56,.966,t),turn=reduce?0:TAU*lift;
 for(const u of data.s.units){
  if(u.side!=='hero'||u.hp<=0)continue;
  const p=data.b.point(u.at);
  if(!p)continue;
  const q=shift(p,0,.079);
  const hub=add(shift(p,0,1.353+(reduce?0:.46*lift)),mul(f.eye,.338));
  f.ring(q,.62,.019,col,.87*a,30);
  f.ring(q,.537,.009,foil,.77*a,22);
  f.glow(hub,.54,col,.46*a);
  if(kind==='ward'){
   // An inset garnet holds the gold shield seam closed.
   const point=(x,y,z=0)=>add(hub,add(mul(f.x,x),add(mul(f.y,y),mul(f.eye,z))));
   const rim=[[0,.346],[.308,.178],[.246,-.15],[0,-.413],[-.246,-.15],[-.308,.178]];
   for(let j=0;j<rim.length;j++){
    const l=point(...rim[j]),r=point(...rim[(j+1)%rim.length]);
    f.ink.facet(l,r,point(0,-.062,.116),slate,j%2?rust:basalt,gilt,a*.97);
    f.line(l,r,.022,foil,a);
   }
   f.line(point(0,-.358,.133),point(0,.328,.133),.015,foil,a);
   f.gem(point(0,-.16,.145),point(0,.147,.145),.09,rust,flame,a);
   f.gleam(point(0,0,.192),.142,foil,a);
  }else{
   const count=kind==='heal'?4:2;
   for(let i=0;i<count;i++){
    const b=turn+i*TAU/count;
    const o=add(hub,add(mul(f.x,.136*sin(b)),mul(f.y,.136*cos(b))));
    f.gem(hub,add(o,sub(o,hub)),.065,style.base,col,a);
    f.gleam(o,.08,pearl,a,b);
   }
   f.ring(hub,.315,.013,foil,a*.87,26,f.x,f.y);
  }
  if(!reduce)for(const d of [0,PI]){
   const at=v=>arc(q,d+turn+v*PI*1.42,.51-.19*v,.047+v*1.541);
   stroke(f,at,.034,a*.83,style,14);
  }
 }
}

function mark(f,p,col,t,a){
 const base=shift(p,0,.085),hub=shift(p,0,.882);
 f.ring(base,.368+.411*t,.028,col,.911*a,25);
 f.ring(hub,.41+.282*t,.014,foil,.792*a,24,f.x,f.y);
 f.glow(hub,.93,col,.608*a,1.219);
 f.gleam(hub,.436,paper,.947*a,.07);
}

// A four-sided wedge with a broken cannelure of glowing ore down one face.
function plinth(f,o,b,r,h,a){
 const top=arc(o,b,h*.217,h);
 const edge=(x,y)=>arc(y?top:o,b+x*PI/2,r*(y?.64:1),y?(x===1?.06:-.063):0);
 for(let i=0;i<4;i++){
  const u=edge(i,0),v=edge(i+1,0),s=edge(i,1),t=edge(i+1,1);
  f.ink.quad(u,v,t,s,[slate,rust,basalt,slate][i],a*.987);
  f.ink.facet(s,t,shift(top,0,.187),rust,slate,gilt,.96*a);
  f.line(s,t,.017,gilt,.87*a);
  if(i%2)continue;
  const crack=lerp(lerp(s,t,.673),lerp(u,v,.16),.51);
  f.line(lerp(s,t,.83),crack,.014,foil,a);
  f.line(crack,lerp(u,v,.475),.011,flame,a,.382*a);
 }
}

export function quarry(f,model,data,t,reduce,view){
 const {stage,targets}=data,{hero}=model;
 const {pivot,light}=place(model,stage,t,reduce,-2.14);
 const q=reduce?0:t,blow=smooth(.302,.667,t);
 const contact=windowAt(.424,.482,.539,.756,t);
 if(light>.004){
  hero.pose(q*5.16,{view,reduce,enter:smooth(.054,.206,t),attack:reduce?0:blow,actor:'right',
   phase:1,target:[2.06,-2.52,2.21]});
  const sun=add(shift(pivot,0,1.89),mul(f.eye,-1.892));
  mandorla(f,sun,3.586,gilt,light,.314*q,28);
  for(let i=0;i<10;i++){
   const k=i*.1+.05,b=PI*(.519+k*.95),r=3.649;
   const o=arc(pivot,b,r,-2.546),h=(.839+1.49*grain(i))*light;
   plinth(f,o,b,.43,h,.88*light);
  }
  if(!reduce)for(let i=0;i<(f.compact?16:31);i++){
   const k=grain(i),phi=TAU*grain(i+17)+q*.63;
   const v=(q*1.107+k)%1;
   const o=arc(pivot,phi,3.129+grain(i+42),-2+6*v);
   flake(f,o,.045+.071*k,q*5.2+k*PI,.8*light*sin(PI*v));
  }
 }
 const fist=light>.004?anchor(hero,'hammer',shift(pivot,2,-1,1)):stage;
 f.glow(fist,.984,gilt,.98*contact);
 const u=reduce?.25:smooth(.49,.843,t),rise=windowAt(.489,.589,.743,.926,t);
 if(rise>.003||contact>.003)for(const [i,p] of targets.entries()){
  const b0=grain(i)*TAU;
  const q=shift(p,0,.172);
  if(!reduce&&contact>.003){
   const path=v=>{
    const d=v*smooth(.414,.561,t);
    return shift(lerp(fist,q,d),.161*sin(27*d+i)*sin(PI*d),.24*sin(PI*d));
   };
   stroke(f,path,.083,contact,honey,16);
  }
  mark(f,p,gilt,u,rise);
  for(let j=0;j<5;j++){
   const b=b0+j*TAU/5,h=(.683+.694*grain(i+4*j))*rise;
   if(h>.007)plinth(f,arc(q,b,.417),b,.179,h,rise);
   if(!reduce){
    const d=arc(q,b,.402+.713*u,.362+1.47*sin(PI*u));
    f.gem(d,arc(d,b,.136,.217),.08,basalt,rust,rise,b+u);
    f.gleam(d,.143,gilt,.92*rise);
   }
  }
 }
 blessing(f,data,t,reduce,gilt,honey,'ward');
}

function bough(f,root,b,h,a,bend){
 const knee=arc(root,b,.24*h,.57*h),tip=arc(root,b,.21*h+bend,h);
 f.gem(root,knee,.14,azurite,ice,a,b);
 f.gem(lerp(root,knee,.75),tip,.103,ice,pearl,a,b+.2);
 for(const d of [-1,1]){
  const fork=arc(knee,b+d*.842,.308*h,.404*h);
  f.gem(lerp(root,knee,.81),fork,.067,azurite,pearl,.93*a,b);
  f.line(knee,fork,.011,ice,a,.617*a);
 }
 f.gleam(tip,.161,pearl,a,b);
}

export function rimeway(f,model,data,t,reduce){
 const {stage,targets}=data,{hero}=model;
 const q=reduce?0:t,bow=windowAt(.293,.468,.535,.731,t);
 const {pivot,light}=place(model,stage,t,reduce,.596,.153*sin(14*q));
 const flare=windowAt(.243,.443,.511,.718,t);
 if(light>.004){
  hero.pose(q*5.16,{still:reduce,sweep:reduce?0:.357*smooth(.152,.46,t),bow:reduce?0:.757*bow,
   glow:.376+.624*flare,step:reduce?0:sin(PI*smooth(.044,.306,t)),cry:reduce?0:flare*.46});
  const halo=add(shift(pivot,0,4.526),mul(f.eye,-2.329));
  mandorla(f,halo,3.74,ice,light,.351-.25*q,24);
  f.ring(shift(pivot,0,.106),2.63,.023,ice,.87*light,48);
  f.medallion(shift(pivot,0,.12),2.198,foil,light*.65,.671-q);
  for(const d of [-1,1]){
   const ribbon=v=>arc(pivot,d*(v*PI*1.41+q*PI),2.4+.68*sin(PI*v),.187+1.84*v);
   stroke(f,ribbon,.084,.783*light,frost,24);
  }
  if(!reduce)for(let i=0;i<(f.compact?15:35);i++){
   const k=grain(i),v=(k+q*.761)%1;
   const p=arc(pivot,TAU*grain(i+27)+.56*q,2.466+grain(i+3),7.993*(1-v));
   flake(f,p,.031+.084*k,i+.87*q,light*sin(PI*v),pearl,lapis);
  }
 }
 const u=reduce?.39:smooth(.47,.834,t),rise=windowAt(.47,.589,.744,.937,t);
 const source=light>.004?anchor(hero,'muzzle',shift(pivot,0,3.78,1.295)):stage;
 if(flare>.004||rise>.004)for(const [i,p] of targets.entries()){
  const b0=grain(i)*TAU,o=shift(p,0,.157);
  if(!reduce&&flare>.004){
   const path=v=>{
    const d=v*smooth(.374,.557,t);
    return shift(lerp(source,o,d),.461*sin(TAU*d+i)*sin(PI*d),1.236*sin(PI*d));
   };
   stroke(f,path,.086,flare,frost,18);
   f.gleam(path(1),.341,pearl,.81*flare);
  }
  mark(f,p,ice,u,rise);
  if(rise>.004)for(let j=0;j<4;j++){
   const b=b0+j*TAU*.25;
   bough(f,arc(o,b,.351),b,rise*(1.16+.58*grain(i*4+j)),rise,.149*u);
   if(!reduce){
    const k=arc(o,b,.4+.39*u,.794+.941*u);
    flake(f,k,.145,b+5*u,rise,pearl,lapis);
   }
  }
 }
 blessing(f,data,t,reduce,sea,frost,'heal');
}

// Each fork shares the backbone at the branch point. The endpoints stay
// pinned to their real tiles, even on a stair or a high parapet.
function lightning(f,start,end,index,clock,a){
 const side=unit(cross(sub(end,start),up));
 const at=u=>{
  const jag=sin(PI*u)*(.107+.246*grain(index+37*u));
  return add(lerp(start,end,u),add(mul(side,jag*sin(64*u+clock)),mul(up,jag*cos(31*u+clock))));
 };
 const n=14;
 let from=start;
 for(let j=1;j<=n;j++){
  const to=at(j/n);
  f.line(from,to,.088,violet,.508*a,.663*a,.85);
  f.line(from,to,.024,pearl,.928*a,a);
  if(j===5||j===9){
   const b=add(shift(to,0,-.33),mul(side,j===5?.513:-.44));
   f.line(to,b,.019,ice,.863*a);
   f.line(b,shift(b,.24,-.51),.012,pearl,.79*a,.19*a);
  }
  from=to;
 }
}

export function stormlift(f,model,data,t,reduce){
 const {stage,targets}=data,{hero}=model;
 const q=reduce?0:t,cry=windowAt(.311,.442,.505,.673,t);
 const {pivot,light}=place(model,stage,t,reduce,.617,.265*sin(12*q));
 const charge=windowAt(.14,.362,.51,.692,t);
 if(light>.004){
  hero.pose({time:q*5.16,spread:reduce?1:smooth(.049,.228,t),beat:reduce?0:.741,
   charge,cry:reduce?0:cry,lunge:reduce?0:cry,phase:1,reduce});
  const halo=add(shift(pivot,0,2.068),mul(f.eye,-1.984));
  mandorla(f,halo,2.98,violet,light,-.359*q,22);
  for(const d of [-1,1]){
   const path=v=>arc(pivot,d*(PI*(.13+v*1.487)+q*3.247),3.782-1.42*v,.697+v*.78+.6*sin(PI*v*2));
   stroke(f,path,.079,.812*light,coil,29);
   if(!reduce)for(let i=0;i<11;i++){
    const k=grain(i+d),o=shift(path(k),d*.64,.722+sin(q*18+k*8)*.26);
    flake(f,o,.072+.058*k,k*4+q*3,light,pearl,cloud);
   }
  }
 }
 const mouth=light>.004?anchor(hero,'mouth',shift(stage,0,2.21,1.14)):stage;
 f.glow(mouth,.93,sea,charge*.807);
 f.gleam(mouth,.659,pearl,charge,.394+q);
 const u=reduce?.27:smooth(.46,.817,t),rise=windowAt(.467,.573,.741,.892,t);
 const bolt=windowAt(.393,.504,.584,.722,t);
 if(rise>.004||bolt>.004)for(const [i,p] of targets.entries()){
  const end=shift(p,0,.896);
  if(!reduce&&bolt>.004)lightning(f,mouth,lerp(mouth,end,smooth(.39,.516,t)),i,q*34,bolt);
  mark(f,p,sea,u,rise);
  for(let j=0;j<3;j++){
   const b=j*TAU/3+.21+i;
   const path=v=>arc(p,b+v*PI*1.35+q*TAU,.446+.19*sin(PI*v),.13+v*1.871);
   stroke(f,path,.044,.96*rise,coil,14);
   f.gleam(path(.6),.194,pearl,rise,b);
  }
  if(!reduce&&rise>.004)lightning(f,shift(p,.16,2.963),shift(p,0,.141),i+41,q*29,rise);
 }
 blessing(f,data,t,reduce,violet,coil,'focus');
}
