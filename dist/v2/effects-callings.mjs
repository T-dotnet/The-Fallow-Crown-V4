// Nine school seals drawn into the existing enamel and light streams.
// Every stroke is reconstructed from the order clock, including a seek
// straight to impact. A giant's moving joint takes priority over the tile.
import {TAU,PI,arc,add,mul,sub,unit,cross,up,front,side,cos,sin,smooth} from '../shrine/forge.mjs';
import {gilt,foil,pearl,ice,lapis,jade,sea as aqua,flame,wine,scarlet,stone} from './effects-paint.mjs';
import {ground,lift,impact,pulse,place} from './effects-motion.mjs';
import {flight,lineOfFire,ribbon,sparks} from './effects-trails.mjs';
import {ignition} from './terrain-motion.mjs';
import {cast} from './effects-ember.mjs';
import {frost,afterglow,rally,renew,tempest} from './effects-spells.mjs';

// A reed fletching, a spear with a solar guard and a hooked chain all
// travel from the equipped weapon to the selected foe. The return bead
// follows the moving palm, linking the wound and Salt Ransom's healing.
function shaft(f,e,a,t,sea){
 const reed=e.order==='reedshot',pike=e.order==='sunpike';
 const tone=reed?jade:pike?gilt:aqua;
 const h=e.hits.find(h=>h.at===e.to),end=lineOfFire(e,h,sea);
 const grip=place(a?.sword,[0,a?.sword?.userData.tipY??.844,0],lift(ground(e.from,sea),1.4));
 const draw=pulse(t,.02,.219,.297,.45),shot=pulse(t,.216,.308,.461,.556);
 const flash=pulse(t,.413,.46,.523,.78),u=smooth(.226,impact,t);
 const path=v=>flight(grip,end,v,reed?.586:pike?.084:.307),tip=path(u);
 const dir=unit(sub(path(u+.002),path(u-.002)));
 const width=unit(cross(dir,Math.abs(dir[1])>.94?side:up)),depth=cross(width,dir);
 const local=(r,x=0,y=0)=>add(tip,add(mul(dir,-r),add(mul(width,x),mul(depth,y))));
 f.medallion(grip,.31*draw,tone,draw,t*2,f.x,f.y,reed?6:8);
 f.gleam(grip,.213,foil,draw,t*2);
 if(shot){
  const length=(pike?1.13:.64)*smooth(.217,.343,t);
  const tail=local(length);
  ribbon(f,path,tone,.83*shot,.037,13,Math.max(0,u-.61),u);
  f.line(tip,tail,pike?.023:.012,foil,shot,.78*shot);
  f.gem(local(pike?.435:.228),tip,pike?.099:.066,reed?jade:pike?wine:lapis,foil,shot,t*9);
  if(reed){
   for(const s of [-1,1])for(let j=0;j<4;j++){
    const r=length*.58+.057*j;
    f.ink.tri(local(r),local(r+.073),local(r+.137,s*(.107-j*.012)),j%2?jade:foil,shot);
   }
  }else if(pike){
   const base=local(.393);
   f.medallion(base,.258,gilt,shot,t*5,width,depth);
   for(let j=0;j<5;j++){
    const q=TAU*j/5+t*4;
    f.line(local(.421,.159*sin(q),.159*cos(q)),local(length),.009,gilt,shot,0);
   }
  }else{
   for(let i=0;i<8;i++){
    const q=u-.074*i;
    if(q>0)f.ring(path(q),.064,.009,i%2?foil:tone,shot,10,dir,i%2?width:depth);
   }
   f.ring(local(.18,.081),.122,.018,gilt,shot,14,width,dir,-.52,1.34*PI);
  }
 }
 if(!reed&&!pike&&t>impact&&e.hits.some(h=>h.heal)){
  const returnTo=place(a?.arms?.[1]?.hand,[0,.06,.04],lift(ground(e.from,sea),1.06));
  const v=smooth(.49,.851,t),loop=k=>flight(end,returnTo,k,.838);
  const back=pulse(t,.461,.601,.823,.993);
  ribbon(f,loop,aqua,back,.034,15,Math.max(0,v-.393),v);
  f.gleam(loop(v),.262,foil,back,t*5);
 }
 f.medallion(end,.451*flash,tone,flash,-t*3,f.x,f.y);
 sparks(f,end,t-impact,tone,16,.8,.39);
 f.illuminate(tip,tone,.69*draw+.83*shot+1.16*flash,.13*flash);
 return tone;
}

// Two counter-rotating trains of indigo and beaten gold trace the
// dancer's ward. Only the marked enemies receive a cutting stroke.
function reel(f,e,t,sea){
 const p=lift(ground(e.from,sea),.087);
 const sweep=pulse(t,.097,.324,.64,.953),w=smooth(.232,.493,t);
 const core=pulse(t,.39,.485,.712,.995);
 for(let i=0;i<4;i++){
  const angle=i*PI*.5+(i%2?-1:1)*t*6.21;
  const path=v=>arc(p,angle+(v-1)*1.81,(.48+1.46*w)*(.81+.19*v),.104+.85*v*v);
  ribbon(f,path,i%2?foil:lapis,sweep,.043,16);
  f.gleam(path(1),.173,pearl,sweep,-angle);
 }
 for(const hit of e.hits){
  if(!hit.damage&&!hit.guarded)continue;
  const to=lineOfFire(e,hit,sea);
  const q=smooth(.325,impact,t);
  ribbon(f,v=>flight(lift(p,.383),to,v,.56),foil,sweep,.024,11,Math.max(0,q-.57),q);
  sparks(f,to,t-impact,lapis,9,.74,.4);
 }
 f.medallion(p,.628,aqua,core,-2*t);
 f.ring(lift(p,1.43),.277,.019,gilt,core,23);
 f.illuminate(lift(p,1.16),lapis,.83*sweep+.97*core,.17*core);
 return foil;
}

// The masonry has a different profile to the curved ribs of Sanctuary.
// Twelve voussoirs seat themselves in the ward, then sink into the floor.
function masonry(f,p,t){
 const rise=pulse(t,.199,.464,.669,.968);
 if(!rise)return;
 for(let i=0;i<12;i++){
  const q=i*TAU/12,base=arc(p,q,.678),tip=lift(base,(i%3?1.01:1.38)*rise);
  f.gem(base,tip,.174*rise,stone,i%3?lapis:gilt,rise,q);
  f.line(lift(tip,-.216*rise),tip,.013,foil,rise,.72*rise);
 }
 f.ring(lift(p,.847*rise),.678,.013,gilt,rise,12);
}

export function calling(f,s,e,a,t,sea){
 const p=lift(ground(e.to,sea),.09);
 const bloom=pulse(t,.393,.495,.689,.951);
 switch(e.order){
  case 'reedshot':case 'sunpike':case 'ransom':return shaft(f,e,a,t,sea);
  case 'nightreel':return reel(f,e,t,sea);
  case 'pyre':{
   cast(f,e,a,t,sea,'cast',ignition(s,e));
   for(const id of e.tiles)if(id!==e.to){
    const q=lift(ground(id,sea),.146);
    ribbon(f,k=>flight(p,q,k,.441),scarlet,bloom,.035,10,0,smooth(.422,.61,t),foil);
    sparks(f,q,t-impact,flame,6,.58,.329);
   }
   return flame;
  }
  case 'whiteout':
   frost(f,e,a,t,sea);afterglow(f,e,t,sea);
   for(let i=0;i<13&&bloom;i++){
    const q=i*2.4-t*2.35,v=(t*1.718+i*.163)%1;
    const root=arc(p,q,.591+.612*v,(1-v)*1.31);
    f.gem(root,lift(root,.153),.046,ice,pearl,bloom*sin(v*PI),q);
   }
   return ice;
  case 'poultice':
   rally(f,e,a,t,sea);
   for(let i=0;i<8&&bloom;i++){
    const q=i*TAU/8+.21*t;
    f.gem(arc(p,q,.233),arc(p,q+.17,.782,.259),.107,jade,foil,bloom,t*5);
   }
   return jade;
  case 'masonward':
   renew(f,e,a,t,sea,'sanctuary');masonry(f,p,t);
   return aqua;
  case 'polestar':{
   tempest(f,e,a,t,sea);
   const mark=lineOfFire(e,e.hits.find(h=>h.at===e.to),sea);
   const spark=lift(mark,3.42*(1-smooth(.262,impact,t)));
   const glow=pulse(t,.093,.29,.459,.591);
   f.medallion(spark,.541,foil,glow,-t*3,f.x,f.y);
   f.gleam(spark,.551,pearl,glow,-t*3);
   f.gleam(spark,.369,gilt,glow,PI/4-t*3);
   f.ring(p,.52+.78*smooth(.39,.889,t),.022,foil,bloom,28,side,front);
   return foil;
  }
 }
}
