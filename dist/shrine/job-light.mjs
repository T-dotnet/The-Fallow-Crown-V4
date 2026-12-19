import {PI,TAU,sin,smooth,shift,arc,add,sub,unit,mul,cross,lerp} from './forge.mjs';

// Signature colours and ornaments use the existing dynamic stroke batch.
// The shaft, coin trail and star share the combat clock's .46 contact.
const brass=[1,.64,.16],bone=[1,.98,.78],glass=[.28,.86,1];
export const tincture={
 reedshot:[.38,.94,.49],pyre:[1,.31,.064],whiteout:[.65,.87,1],
 poultice:[.47,1,.66],sunpike:[1,.77,.25],ransom:[.19,.82,.93],
 masonward:[.93,.73,.42],nightreel:[.735,.43,1],polestar:[.59,.76,1]
};
export function illuminations(ink,e,t,hand,mark,source,tip,contact,fly){
 if(t<=.23||t>=.973)return;
 const {quad,flash,ray,glow,ring}=ink;
 const key=e.rite,dye=tincture[key];
 const age=smooth(.425,.973,t),fade=sin(age*PI);
 const power=smooth(.398,.489,t)*smooth(.892,.53,t);
 if(key==='reedshot'||key==='sunpike'||key==='ransom'){
  const bow=key==='reedshot',pike=key==='sunpike';
  const strength=smooth(.237,.313,t)*smooth(.513,.46,t);
  if(strength){
   const lead=fly-.065;
   const dir=unit(sub(tip,shift(lerp(hand,contact,lead),0,.531*sin(lead*PI))));
   const axis=unit(cross(dir,[0,1,0])),crossbar=cross(axis,dir);
   const end=length=>sub(tip,mul(dir,length));
   const tail=end(pike?1.88:.87),base=end(pike?.38:.206);
   ray(tail,tip,pike?.036:.017,brass,strength,.36);
   ray(tail,tip,pike?.086:.049,dye,.39*strength,.42);
   for(const normal of [axis,crossbar]){
    const w=mul(normal,pike?.126:.081);
    quad(tip,add(base,w),end(pike?.61:.25),sub(base,w),bone,strength);
    if(bow)for(const sign of [-1,1]){
     const vane=mul(w,sign);
     quad(end(.58),add(end(.71),vane),add(end(.94),vane),tail,dye,strength);
    }
   }
   glow(tip,.162,.162,bone,strength);
   if(pike)ray(hand,end(.12),.014,dye,strength);
  }
  // Coins flow back only when there was actually room for recovery.
  if(key==='ransom'&&e.heal)for(let i=0;i<5;i++){
   const v=smooth(.46+i*.03,.79+i*.03,t);
   if(!v||v===1)continue;
   const p=arc(lerp(mark,source,v),i*1.3-v*TAU,.22*sin(v*PI),.47+sin(PI*v)+.34*v);
   ring(p,.066,.019,brass,sin(PI*v),0,TAU,true);
   glow(p,.14,.14,brass,.69*sin(PI*v));
  }
 }else if(key==='nightreel'){
  for(let i=0;i<3;i++){
   const a=i*TAU/3+age*6.6,level=shift(mark,0,.37+.27*sin(a+i));
   ring(level,.57+age*1.54,.048,dye,.87*fade,a,PI*.85);
   ring(level,.62+age*1.54,.011,bone,fade,a+.31,PI*.78);
   flash(arc(level,a+PI*.85,.57+age*1.54),.149,dye,fade,a);
  }
 }else if(key==='masonward'){
  // Interlocking merlons rise to form a small protective wall.
  for(let i=0;i<12;i++){
   const p=i*TAU/12+age*.538;
   const stone=(a,h)=>arc(mark,p+a,.76,h*fade);
   quad(stone(-.234,.08),stone(.234,.08),stone(.234,.58),stone(-.234,.58),glass,.2*fade,.09*fade);
   const edge=[[-.258,.58],[-.12,.58],[-.12,.75],[.12,.75],[.12,.58],[.258,.58]];
   for(let j=1;j<edge.length;j++)ray(stone(...edge[j-1]),stone(...edge[j]),.014,brass,fade);
  }
 }else if(key==='poultice'){
  for(let i=0;i<8;i++){
   const a=i*PI/4+age*3.1,base=arc(mark,a,.48,.23+age);
   quad(base,arc(base,a-.578,.103,.13),arc(base,a,.19,.27),arc(base,a+.578,.103,.13),dye,.93*fade);
   ray(base,arc(base,a,.19,.27),.012,bone,fade,0);
  }
 }else if(key==='whiteout'){
  for(let i=0;i<6;i++){
   const a=i*PI/3+age*.69,p=arc(mark,a,.564,.084);
   ray(shift(mark,0,.084),arc(mark,a,.949,.084),.015,bone,power,.73);
   for(const s of [-1,1])ray(p,arc(p,a+.84*s,.264),.019,glass,power,.12);
  }
 }else if(key==='polestar'){
  const p=shift(mark,0,1.39-.53*age);
  for(let j=0;j<8;j++){
   const a=j*PI/4+t*.545;
   ray(p,arc(p,a,j%2?.62:1.31),.066,brass,power,0,.15);
  }
  flash(p,.76,bone,power,t*.67);
 }else if(key==='pyre'&&power){
  for(let i=0;i<3;i++){
   const a=i*TAU/3+age*2.4;
   const p=arc(mark,a,.484,.69+age*.34);
   ray(shift(mark,0,1.78),p,.012,brass,power);
   glow(p,.096,.14,dye,power);
  }
  ring(shift(mark,0,.69+age*.34),.484,.022,brass,power);
 }
}
