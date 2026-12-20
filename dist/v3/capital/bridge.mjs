import {PI,TAU,sin,cos,shift,smooth,mix,
 METAL,GLAZE,STONE,GLOW,ENAMEL,gold,gilt,brass,ivory,ink} from '../../shrine/forge.mjs';
import {stamp,strut,star,chain} from '../../shrine/road-craft.mjs';
import {raised} from './atelier.mjs';
import {cupola,rosette,bell,censer,ogee,jewel,sides,lapis,seaGreen,ruby} from './goldsmith.mjs';

// The octagon narrows toward the bells. Set the lancets on that inclined
// plane, with folded pilasters soldered to the stone along both edges.
const sill=[2.731,.721],collar=[4.723,.634],datum=3.391;
function lancets(m,coarse){
 const point=(x,y,d=0)=>{
  const f=(y+datum-sill[0])/(collar[0]-sill[0]);
  return [x,y,mix(sill[1],collar[1],f)*cos(PI/8)+d];
 };
 const pane=(x,y,w,h,d,c,mat)=>m.quad(point(x-w,y,d),point(x+w,y,d),point(x+w,y+h,d),point(x-w,y+h,d),c,mat);
 pane(0,-.368,.159,1.047,.01,ink,GLAZE);
 m.tri(point(-.159,.679,.01),point(.159,.679,.01),point(0,.881,.01),lapis,GLAZE);
 for(const s of sides){
  const x=s*.066,w=.043;
  pane(x,-.182,w,.744,.021,'ee8e2c',GLOW);
  m.tri(point(x-w,.562,.021),point(x+w,.562,.021),point(x,.69,.031),'ffcd69',GLOW);
  if(!coarse)pane(x,.119,w,.024,.029,brass,METAL);
  const p=s*.201;
  const shaft=y=>[point(p-.026,y),point(p,y,.059),point(p+.026,y)];
  m.join(shaft(sill[0]-datum),shaft(collar[0]-datum),i=>i?gold:gilt,METAL,false);
  const hood=(w,h,d)=>[[.157,.511],[.129,.657],[.064,.742],[0,.809]]
   .map(([x,y])=>point(s*x*w,.511+(y-.511)*h,d));
  m.join(hood(1,1,.016),hood(1.18,1.17,.046),i=>i===1?gilt:gold,METAL,false);
 }
 m.quad(point(-.164,-.368,.064),point(.164,-.368,.064),point(.164,-.299,.01),point(-.164,-.299,.01),gold,METAL);
 jewel(m,point(0,.949,.022),.152,.194,ruby);
}

// The high western choir is built behind, and lit through, the low
// Chapel of the First Rain at B3. Its two bronze voices answer the
// evacuees individually. Leave the winged clock's whole arc clear.
function tower(m,x,coarse){
 const base=[x,0,0],deck=4.989;
 m.lathe(base,[[-.419,.781],[2.43,.723],[2.601,.835],sill,collar,[4.889,.731],[4.987,.732]],
  (j,i)=>j===0||j===3?i%2?'223957':'315173':j%2?ivory:gold,GLAZE,8,PI/8);
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  stamp(m,[x,datum,0],a,1,t=>lancets(t,coarse));
 }
 for(const s of sides)for(const d of sides){
  const q=[x+s*.37,deck,d*.375];
  m.lathe(q,[[0,.121],[.134,.109],[.201,.067],[.941,.07],[1.021,.133]],(j,i)=>j===2?ivory:gilt,METAL,6);
 }
 ogee(m,[x,5.496,.461],.871,.478,lapis,coarse);
 m.lathe([x,6.003,0],[[0,.713],[.127,.787],[.229,.646]],(j,i)=>j?lapis:gilt,GLAZE,8,PI/8);
 cupola(m,[x,6.224,0],.627,x<0?'154476':seaGreen,coarse,{lit:true});
 rosette(m,[x,5.924,.553],.16,ruby);
}

function safe(s,index,clip){
 const id='patient'+(index+1),e=clip?.event;
 if(e?.safe&&e.actor===id)return smooth(.74,.97,clip.progress);
 return +!!s.units?.find(u=>u.id===id)?.safe;
}
function choir(ctx){
 const {site,make,move,coarse}=ctx;
 const g=site('Choir of the First Rain',[-5.923,0,-7.374],.083);
 g.rotation.y=.148;
 make(g,'Choir stalls',[0,0,0],m=>{
  for(const s of sides){
   const x=s*1.719;
   tower(m,x,coarse);
   for(let j=0;j<2;j++){
    const u=x-s*(.884+.558*j);
    m.box([u,2.351,0],[.622,5.191,.534],lapis,GLAZE);
    m.box([u,4.168,.282],[.382,1.199,.078],ruby,ENAMEL);
    star(m,[u,4.394,.334],.198,gilt,8);
   }
  }
  m.box([0,5.019,0],[3.544,.264,.836],gold,METAL);
  m.box([0,5.172,0],[3.652,.093,.891],ivory,STONE);
  ogee(m,[0,5.267,.077],2.362,1.461,lapis,coarse);
  rosette(m,[0,6.559,.311],.337,ruby);
  for(const s of sides){
   strut(m,[s*.889,5.339,.21],[s*.036,6.171,.21],.046,gilt,METAL,5);
   strut(m,[s*.871,5.224,.184],[s*.871,5.719,.184],.083,ivory,STONE,7);
   chain(m,[s*.651,5.905,.163],[s*.259,5.448,.163],.049,gold);
  }
  censer(m,[0,5.394,.202],.579,coarse);
 });
 for(const [i,s] of sides.entries()){
  const x=s*1.719;
  const voice=make(g,'Sanctuary bell · '+(i+1),[x,5.966,.119],m=>bell(m,[0,0,0],.667,'ae6b2b',coarse));
  const light=make(g,'Patient light · '+(i+1),[x,5.283,.393],m=>{
   star(m,[0,0,0],.246,'ffd067',8,'xy',GLOW);
   jewel(m,[0,0,.062],.054,.151,'fff2af',GLOW);
  });
  move((time,state,clip)=>{
   const k=safe(state,i,clip);
   voice.rotation.z=.074*sin(time*1.837+i)+k*.498*sin(time*3.93+i);
   light.visible=k>.01;
   light.scale.setScalar(Math.max(.01,k*(1+.094*sin(time*4.517))));
  });
 }
}

// Chain and guide pins sit against the joint, leaving all eight centres
// open for movement, hits and the warning paint. Only a turned winch can
// lift the corresponding trip chain out of its recess.
function tripChain(ctx,index){
 const {root,make,board,move}=ctx,id=board.controls[index],lane=board.charge[2+index*3];
 const p=shift(board.point(lane),0,.017,.389);
 const chainRun=make(root,'Charge chain · '+id,p,m=>{
  for(const a of sides){
   const q=[a*.419,0,0];
   m.lathe(q,[[0,.062],[.116,.046],[.177,.079],[.252,.003]],(j,i)=>j===1?ruby:gilt,METAL,6);
   chain(m,[a*.419,.167,0],[0,.051,0],.042,gilt);
  }
 });
 move((time,state,clip)=>{
  const k=raised(state,id,clip);
  chainRun.visible=k>.014;
  chainRun.position.y=p[1]-.248*(1-k);
 });
}

export function lastkey(ctx){
 choir(ctx);
 tripChain(ctx,0);
 tripChain(ctx,1);
}
