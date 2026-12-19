import {PI,TAU,arc,sin,shift,smooth,
 METAL,GLAZE,STONE,GLOW,ENAMEL,gold,gilt,ivory,ink} from '../../shrine/forge.mjs';
import {stamp,strut,star,chain} from '../../shrine/road-craft.mjs';
import {raised} from './atelier.mjs';
import {cupola,rosette,bell,censer,ogee,jewel,sides,lapis,seaGreen,ruby} from './goldsmith.mjs';

// The high western choir is built behind, and lit through, the low
// Chapel of the First Rain at B3. Its two bronze voices answer the
// evacuees individually. Leave the winged clock's whole arc clear.
function tower(m,x,coarse){
 const base=[x,0,0],deck=4.989;
 m.lathe(base,[[-.419,.781],[2.43,.723],[2.601,.835],[2.731,.721],[4.723,.634],[4.889,.731],[4.987,.732]],
  (j,i)=>j===0||j===3?i%2?'223957':'315173':j%2?ivory:gold,GLAZE,8,PI/8);
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  stamp(m,arc(base,a,.631,3.391),a,1,t=>{
   t.box([0,.287,0],[.318,1.311,.092],ink,GLAZE);
   for(const s of sides){
    t.box([s*.066,.271,.056],[.081,.908,.027],'ef9b36',GLOW);
    t.box([s*.201,.228,.027],[.045,1.939,.066],gold,METAL);
   }
   jewel(t,[0,.949,.072],.177,.194,ruby);
   if(!coarse)ogee(t,[0,.697,.061],.339,.229,lapis,true);
  });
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
