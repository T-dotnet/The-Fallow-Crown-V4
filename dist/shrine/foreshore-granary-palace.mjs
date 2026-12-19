// The three storehouses have the plan of a Byzantine church. Their gilt
// bronze doors rise in the same grooves as the oak sluices behind them.
import {Forge,PI,TAU,sin,cos,shift,arc,zero,rng,tint,group,STONE,METAL,GLOW,WOOD,GLAZE} from './forge.mjs';
import {local,star,chain,strut} from './road-craft.mjs';
import {both,bronze,saffron,leaf,wine,red,navy,lapis,ink,limestone,shale,ochre,row,wheel,
 jewel,ear,sheaf,halo,acorn} from './foreshore-granary-relief.mjs';

const apse=-5.74;
const voussoirs=['c8b095','dcb789','ba9b82','e6c6a9','c4b8aa'];
const tile=['9b4e24','bc702d','d08435','c1732e','de9843','fbbd64','b77436'];

// A drum ringed by open lights. The three large domes use individual
// hammered sheets and radial ribs, so their highlights move on orbit.
function dome(m,r,p,radius,height,small=false){
 const n=small?10:radius>1.8?28:22,dh=small?.28:.544,hi=shift(p,0,dh);
 const Q=(u,k,y)=>arc(p,u*TAU/n,k*radius,dh*y);
 m.lathe(p,[[0,.99*radius],[.083,1.02*radius],[.126,.942*radius],[dh-.061,.942*radius],[dh,radius]],
  (j,i)=>j===2?(small?ink:i%2?'80231e':'702021'):j===0?navy:r.pick(ochre),GLAZE,n,0,.12,null,false);
 for(let i=0;i<n;i++){
  const t=(i+.5)*TAU/n;
  // Tapered bands of red enamel face the arcade.
  const glass=i%11===1?'f9953d':i%5===3?'4d3952':'15213a';
  const loop=(w,z)=>[Q(i+.5-w,z,.27),...row(6,v=>Q(i+.5-w*cos(PI*v),z,.665+w*.59*sin(v*PI))),Q(i+.5+w,z,.27)];
  m.fan(loop(.293,.969),glass,i%11===1?GLOW:GLAZE);
  if(!small){
   m.join(loop(.296,.975),loop(.355,.994),i%4?red:clayRed,GLAZE,false);
   m.join(loop(.366,.998),loop(.397,.997),saffron,METAL,false);
  }
  strut(m,Q(i,.966,.194),Q(i,.969,.746),small?.016:.031,r.pick(limestone),STONE,4);
  if(!small)m.rod(Q(i,.964,.674),Q(i,.964,.779),.046,.072,saffron,METAL,5,false);
 }
 m.lathe(hi,[[-.072,.96*radius],[-.045,1.055*radius],[0,1.067*radius],[.051,radius]],
  j=>[bronze,saffron,leaf][j],METAL,n,0,.2,null,false);
 const ridge=(u,t,lip=0)=>{
  const a=t*1.52;
  return arc(hi,u*TAU/n,(radius+lip)*cos(a),.04+(height+lip)*sin(a));
 };
 const courses=small?4:8;
 for(let i=0;i<n;i++){
  for(let j=0;j<courses;j++){
   const a=j/courses,b=(j+1)/courses;
   const c=r.pick(tile),d=r(.939,1.028)*(.76+.137*sin(i*TAU/n-.47)+.207*sin(PI*b));
   const facing=(u,t)=>ridge(i+u,t);
   // An ochre grout line at the lower lip of each panel.
   m.quad(facing(0,a),facing(1,a),facing(1,b),facing(0,b),tint(c,d),METAL);
   if(!small){
    m.quad(ridge(i,a,.009),ridge(i+1,a,.009),ridge(i+1,a+.009,.009),ridge(i,a+.009,.009),bronze,METAL);
    if((i+j)%3===1)m.tri(ridge(i+.026,a+.024,.018),ridge(i+.273,a+.012,.018),ridge(i+.022,a+.104,.018),leaf,METAL);
   }
  }
  const span=row(courses,t=>ridge(i,t,.005));
  m.tube(span,small?.011:.022,i%2?bronze:saffron,METAL,4);
 }
 const top=shift(hi,0,height),s=small?.59:1;
 m.rod(top,shift(top,0,.106*s),radius*.095,radius*.068,saffron,METAL,8);
 acorn(m,shift(top,0,.093*s),.173*s,.081*s);
 strut(m,shift(top,0,.244*s),shift(top,0,.626*s),.023*s,saffron,METAL,6);
 strut(m,shift(top,-.12*s,.506*s),shift(top,.12*s,.506*s),.025*s,leaf,METAL,6);
 strut(m,shift(top,-.073*s,.36*s),shift(top,.073*s,.417*s),.016*s,bronze,METAL,5);
}
const clayRed='ad3021';
function tower(m,r,x,z,y,w){
 const P=(a,b,c=0)=>[x+a,y+b,z+c],edge=w*.5,light=r.pick(limestone);
 m.box(P(0,-2.36),[w*.96,4.76,w*.96],'72655e');
 const courses=14;
 for(let i=0;i<courses;i++){
  const h=-.18-i*.337;
  m.box(P(0,h),[w,.332,w],i%4===0?light:r.pick(limestone));
  if(i<11)for(const d of both){
   m.box(P(d*(edge-.056),h,edge),[i%2?.103:.151,.329,.127],r.pick(voussoirs));
  }
 }
 for(const v of [-.314,-1.84,-3.61,-4.43]){
  m.box(P(0,v),[w+.083,.18,w+.211],r.pick(voussoirs));
  m.box(P(0,v+.099),[w+.071,.032,w+.226],saffron,METAL);
 }
 for(const v of [-1.76,-.259]){
  const q=P(0,v,edge+.147);
  m.box(shift(q,0,-.041,-.019),[w*.68,.296,.033],bronze,METAL);
  jewel(m,q,w*.239,.157,leaf);
  jewel(m,shift(q,0,0,.069),w*.119,.082,lapis);
 }
 m.box(P(0,.01),[w+.128,.133,w+.133],r.pick(voussoirs));
 dome(m,r,P(0,.048),w*.479,w*.407,true);
}
function skylight(m,r,x,z,h,b,w,lit){
 const outline=(k,d)=>[[x-k,b,z+d],...row(11,t=>[x-k*cos(t*PI),h+k*1.4*sin(t*PI),z+d]),[x+k,b,z+d]];
 m.fan(outline(w,.012),lit?'e47426':'1c1625',lit?GLOW:GLAZE);
 m.join(outline(w,.016),outline(w+.057,.053),wine,GLAZE,false);
 m.join(outline(w+.057,.051),outline(w+.085,.081),r.pick(ochre),METAL,false);
 for(const d of both)strut(m,[x+d*(w+.049),b,z+.087],[x+d*(w+.049),h,z+.087],.037,r.pick(limestone),STONE);
 if(w>.2){
  // The royal grilles are raised above the old river gates. Behind
  // each smaller one a lantern burns over an iron lozenge.
  const Q=(u,v,k=.047)=>[x+w*u,b+v*(h-b),z+k];
  if(lit){
   for(const a of [-.61,0,.61])strut(m,Q(a,0),Q(a,1+w*(1-.5*Math.abs(a))),.019,bronze,METAL,5);
   for(const v of [.04,.48,.972])strut(m,Q(-1,v),Q(1,v),.018,bronze,METAL,5);
   m.tube([Q(-.97,.485),Q(0,.944),Q(.97,.485),Q(0,.048),Q(-.97,.485)],.023,'482a23',WOOD,4);
   jewel(m,Q(0,.49,.079),.071,.106,leaf);
  }else if(w>.5){
   for(let j=0;j<12;j++){
    const a=j/5.5-1;
    const top=1+1.231*w*Math.sqrt(1-a*a)/(h-b);
    strut(m,Q(a,.025),Q(a,top),.027,j%2?'311f29':'372427',WOOD,5);
    m.rod(Q(a,.064),Q(a,.238),.041,.033,bronze,METAL,5);
   }
   for(const v of [.204,.824,.996])strut(m,Q(-1,v,.079),Q(1,v,.079),.042,bronze,METAL);
   wheel(m,Q(0,1.197,.079),.226,.054,navy,GLAZE,17);
   m.ring(Q(0,1.197,.082),.192,.229,saffron,METAL,17,'xy');
   sheaf(m,Q(0,1.134,.087),.231,3);
  }else{
   const a=Q(0,.319);
   m.box(a,[.17,.478,.071],bronze,METAL);
   jewel(m,shift(a,0,.079,.062),.119,.09,leaf);
   jewel(m,shift(a,0,-.076,.062),.119,.081,saffron);
  }
  m.box(Q(0,0),[w*2+.239,.093,.162],r.pick(limestone));
 }
}
function vault(m,r,x,large){
 const w=large?2.206:1.961,rise=large?1.565:1.313;
 const h=large?3.939:3.789;
 const P=local([x,h,apse]),V=(t,k,z)=>P(-w*k*cos(t*PI),rise*k*sin(t*PI),z);
 m.box(P(0,-1.22,-1.062),[4.9,5.46,2.01],'6c5a5a');
 m.box(P(0,-.832,-1.605),[4.86,5.436,2.96],'968279');
 m.box(P(0,-1.626,.01),[w*1.954,3.83,.182],ink,GLAZE);
 m.fan(row(40,t=>V(t,1.01,.108)),lapis,GLAZE,P(0,0,.108));
 // A starry midnight field and the seven ears on the dam’s lunette.
 for(let i=0;i<53;i++){
  const t=r(),z=r(.269,.979);
  const q=V(t,z,.129);
  if(i%8===0)star(m,q,.048,leaf,4);
  else jewel(m,q,r(.005,.016),.021,i%4?saffron:leaf);
 }
 const n=large?35:27;
 for(let j=0;j<n;j++){
  const a=(j+.008)/n,b=(j+.994)/n;
  const path=(inside,outside,z)=>[V(a,inside,z),V(b,inside,z),V(b,outside,z),V(a,outside,z)];
  const stone=path(.944,1.108,.277),c=r.pick(voussoirs);
  m.quad(...stone,c);m.join(stone,path(.944,1.108,-.093),tint(c,.73));
  m.quad(...path(.971,1.068,.284),j%3===0?wine:j%3===1?navy:'942128',GLAZE);
  m.quad(...path(.94,.958,.301),saffron,METAL);
  m.quad(...path(1.079,1.096,.295),leaf,METAL);
  const brooch=V((j+.5)/n,1.026,.298);
  jewel(m,brooch,j===Math.floor(n/2)?.114:.046,j%2?.061:.043,j%5?leaf:red);
  // Fill the spandrel where the arch meets its horizontal cornice.
  const lo=V(a,1.115,.037),hi=V(b,1.115,.037),ceiling=h+rise*1.126;
  m.quad(lo,hi,[hi[0],ceiling,hi[2]],[lo[0],ceiling,lo[2]],j%4?navy:lapis,GLAZE);
 }
 for(let j=-3;j<=3;j++){
  const tip=V(.5+j*.129,.837,.201);
  ear(m,P(.08*j,.039,.185),tip,.806,j%2?4:3,j%2?leaf:saffron);
 }
 for(const d of both){
  const pos=P(d*w*.827,rise*.866,.061);
  wheel(m,pos,.201,.072,wine,GLAZE,14);
  m.ring(shift(pos,0,0,.02),.154,.187,saffron,METAL,16,'xy');
  star(m,shift(pos,0,0,.03),.124,leaf);
  m.box(P(d*(w+.018),-1.024,.102),[.207,2.102,.323],bronze,METAL);
  for(const z of [.12,.29]){
   m.box(P(d*(w+.099-z*.564),-1.024,.245),[.04,2.094,.109],saffron,METAL);
  }
 }
 const field=rise*1.126;
 for(let j=0;j<12;j++){
  const u=(j-5.5)*.417;
  m.box(P(u,field+.014,-.754),[.411,.147,1.939],r.pick(limestone));
  m.box(P(u,field+.11,-.731),[.411,.049,1.97],j%4?bronze:leaf,METAL);
 }
 m.box(P(0,-.011,.133),[2*w+.104,.164,.356],bronze,METAL);
 m.box(P(0,.079,.157),[2*w+.208,.046,.387],leaf,METAL);
 for(let i=-9;i<=9;i++)jewel(m,P(i*w/9,-.024,.319),.021,.04,saffron);
 const height=h+field;
 // The walkway between the drums has drain channels and a rear crenel.
 for(let j=0;j<8;j++){
  const u=x+(j-3.5)*.615;
  m.box([u,height+.186,-8.692],[.611,.221,.209],r.pick(limestone));
  if(j%2)m.box([u,height+.366,-8.692],[.436,.184,.259],r.pick(limestone));
 }
 for(const s of both){
  const u=x+s*(large?2.196:1.994);
  strut(m,[u,height+.089,-8.637],[u,height+.179,-6.192],.041,bronze,METAL);
  for(let i=0;i<4;i++)m.box([u,height+.129,-8.203+i*.485],[.476,.119,.473],r.pick(limestone));
 }
 dome(m,r,[x,field+h-.212,-7.007],large?2.059:1.648,large?1.521:1.118);
}
// Each door has its own moving mesh. The breached eastern one hangs
// askew beneath the torn chain, with an opening below its sill.
function door(m,r,w,h,broken){
 m.box([0,h*.5,-.075],[2*w,h,.147],'422523',WOOD);
 for(let j=0;j<16;j++){
  const x=(j-7.5)*w/8;
  m.box([x,h*.5,.007],[w/8-.012,h,.071],r.pick(['533321','442923','4c2b21','51301e']),WOOD);
 }
 for(const d of both){
  const P=local([w*.506*d,.051,.041]);
  const l=w*.447;
  for(const x of [-l,0,l]){
   m.box(P(x,h*.463,.043),[.087,h*.917,.093],x===0?bronze:saffron,METAL);
   if(x===0)continue;
   for(let j=0;j<7;j++)jewel(m,P(x,.113+j*h*.123,.103),.029,.041,leaf);
  }
  for(const b of [.023,.915]){
   m.box(P(0,b*h,.052),[w*.957,.109,.115],bronze,METAL);
   m.box(P(0,b*h+.006,.12),[w*.889,.018,.033],leaf,METAL);
  }
  sheaf(m,P(0,.206,.137),Math.min(w,h)*.758);
  const boss=P(-d*l,.435*h,.174);
  wheel(m,boss,.097,.097,bronze,METAL,10);
  m.ring(shift(boss,0,-.081,.033),.044,.069,saffron,METAL,12,'xy');
 }
 if(broken)for(let j=0;j<18;j++){
  const a=r(-w,w);
  m.tri([a,0,.047],[a+.09,0,.044],[a+.073,-r(.036,.223),.066],r.pick(ochre),WOOD);
 }
}
function wing(m,r,d){
 const pos=[8.624*d,0,apse-.532],P=local(pos);
 m.box(P(0,1.322,-.741),[2.531,3.911,1.67],'64575b');
 for(let i=0;i<9;i++){
  const h=(i+.5)*.401-.27;
  for(let j=0;j<6;j++){
   const a=(j-2.5)*.423;
   m.box(P(a,h,.104),[.418,.397,.195],i<4?r.pick(shale):r.pick(limestone));
  }
 }
 m.box(P(0,3.301,-.665),[2.726,.231,1.976],r.pick(limestone));
 for(const k of both){
  skylight(m,r,pos[0]+k*.55,pos[2]+.22,2.116,1.156,.264,k===1);
  m.box(P(k*.926,1.453,.271),[.158,2.791,.159],r.pick(limestone));
  m.box(P(k*.926,2.722,.273),[.262,.178,.244],r.pick(voussoirs));
 }
 const rosette=P(0,2.806,.234);
 wheel(m,rosette,.267,.092,wine,GLAZE,18);
 m.ring(shift(rosette,0,0,.012),.216,.251,saffron,METAL,18,'xy');
 star(m,shift(rosette,0,0,.021),.198,leaf);
 for(const a of [.653,.763,3.159])m.box(P(0,a,.219),[2.531,.069,.076],a===.763?bronze:r.pick(limestone),a===.763?METAL:STONE);
 for(let i=0;i<6;i++)m.box(P((i-2.5)*.447,3.537,.148),[.323,.245,.413],r.pick(limestone));
 dome(m,r,P(0,3.399,-.519),.812,.592);
 // Two more bays of the dam disappear into the far bank on either side.
 for(let i=0;i<3;i++){
  const a=d*(2.052+1.86*i),base=P(a,0,-.143);
  m.box(shift(base,0,1.277,-.669),[1.871,3.14,1.341],r.pick(shale));
  skylight(m,r,base[0],base[2]+.02,1.313,-.19,.731,false);
  for(let j=0;j<4;j++)m.box(shift(base,(j-1.5)*.466,2.858),[.461,.214,.574],r.pick(limestone));
 }
}
export function palace(art,parent,board){
 const r=rng(689),shell=group(parent),gold=new Forge(),gates=[];
 shell.name='Granary of the Fallow Crown';
 for(const x of [-5,0,5]){
  const block=new Forge();
  vault(block,r,x,x===0);
  block.bake(shell,art.paint).name='Stockhouse drum and lunette';
  const leafs=new Forge();
  door(leafs,r,x===0?2.119:1.863,x===0?1.654:1.932,x===5);
  const doorway=leafs.bake(shell,art.paint,[x,x?1.881:2.331,apse+.099]);
  doorway.name=x===5?'Buckled eastern shutter':'Bronze grain shutters';
  gates.push(doorway);
 }
 for(const d of both){
  tower(gold,r,2.527*d,apse+.118,5.585,.572);
  tower(gold,r,7.354*d,apse+.056,5.425,.597);
  skylight(gold,r,3*d,apse+.081,4.309,2.022,.146,false);
  wing(gold,r,d);
 }
 // The front relief stands proud of the dam on a waist-high pedestal.
 const sun=new Forge();
 halo(sun,zero);sun.bake(shell,art.paint,[0,4.073,-4.034]).name='Keeper’s golden wreath';
 for(const d of both){
  gold.rod([.45*d,2.224,-4.252],[.45*d,3.474,-4.22],.074,.042,bronze,METAL,6);
  chain(gold,[d*.82,4.057,-4.23],[d*2.345,5.147,-5.514],.052);
 }
 // A length of chain torn out of the granary mouth.
 const links=[[5.72,3.157,-4.951],[6.71,3.456,-4.647],[7.516,4.023,-4.55],[7.961,5.212,-4.802],[8.138,6.949,-5.124]];
 for(let i=1;i<links.length;i++)chain(gold,links[i-1],links[i],.127,'a65d28');
 for(let i=0;i<11;i++){
  const p=[6.852+r(-.217,.276),1.685+r(-.193,.254),r(-5.28,-4.129)];
  const rubble=new Forge();
  rubble.box(zero,[r(.223,.58),r(.246,.533),r(.241,.658)],r.pick(limestone));
  gold.stamp(rubble,p,r(-1,1),1,r(-.56,.68),r(-.36,.41));
 }
 gold.bake(shell,art.paint).name='Dam, chains and flanking bell towers';
 return (t,view,state,flow)=>{
  // When the player turns past the parapet the entire back half of the
  // model lifts away together. Every playable landing stays visible.
  shell.visible=cos(view.yaw)>.031||view.pitch>1.352;
  for(let i=0;i<3;i++){
   const g=gates[i],v=flow[i<2?1-i:i];
   g.position.y=(i===1?2.301:1.851)+(.864*v)+(i===2?.568:0);
   g.scale.y=1-v*(i===1?.519:.447);
   g.rotation.z=i===2?.177+.029*sin(t*1.88):0;
   g.rotation.x=i===2?.155+.021*sin(t*1.193):0;
  }
 };
}
