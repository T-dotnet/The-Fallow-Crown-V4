// Lit gold edges and opaque vermilion brushwork are drawn in separate batches.
// Both use the event clock so seeking back through a cast repeats every stroke.
import {PI,TAU,sin,cos,clamp,smooth,add,sub,mul,lerp,shift,arc,unit,cross} from './forge.mjs';
import {axes} from './director.mjs';

const red=[.88,.067,.019],orange=[1,.34,.013],gold=[1,.75,.135],ivory=[1,.95,.66];
const azure=[.41,.93,1],ice=[.89,1,1];
const envelope=(x,a,b,c,d)=>smooth(a,b,x)*(1-smooth(c,d,x));

// Share the bevel at each joint. Separate billboard rays leave wedges of sky
// between segments when the camera looks along the length of the comet.
function ribbon(brush,eye,points,width,tint,alpha){
 let left,right;
 for(let i=0;i<points.length;i++){
  const p=points[i],d=sub(points[i+1]||p,points[i-1]||p);
  const across=mul(unit(cross(d,eye)),width(i/(points.length-1)));
  const a=sub(p,across),b=add(p,across);
  if(i)brush.quad(left,right,b,a,tint,alpha);
  left=a;right=b;
 }
}

function plume(paint,ink,eye,base,h,w,angle,phase,alpha){
 if(alpha<.01||h<.01)return;
 const path=[];
 for(let i=0;i<=9;i++){
  const f=i/9;
  path.push(arc(shift(base,h*.092*f*f),angle+f*5.6-phase,
    w*(.72+1.33*f)*sin(PI*f*.81),f*h));
 }
 const shape=f=>(1-f)*(.68+.43*sin(f*PI*2));
 ribbon(paint,eye,path,f=>w*shape(f),red,.88*alpha);
 ribbon(paint,eye,path.slice(0,8),f=>w*.76*shape(f),orange,.97*alpha);
 ribbon(paint,eye,path.slice(0,6),f=>w*.42*shape(f),gold,alpha);
 ribbon(ink,eye,path.slice(0,5),f=>w*.21*(1-f),ivory,alpha*.73);
 ink.glow(path[2],w*2.6,h*.56,orange,.28*alpha);
}

export function ember(paint,ink,view,top,base,spread,t,quench){
 const {right,up,toward}=axes(view.yaw,view.pitch);
 const fly=smooth(.269,.46,t),charge=envelope(t,.022,.24,.448,.494);
 if(charge>.005){
  const at=f=>shift(lerp(top,base,f),0,.829*sin(f*PI));
  const head=at(fly),r=(.099+.045*smooth(.27,.34,t))*charge;
  const around=(a,d)=>add(head,add(mul(right,d*cos(a)),mul(up,d*sin(a))));
  // Thin gold rays fold into the flame as it leaves the blade.
  const gather=charge*(1-smooth(.26,.337,t));
  if(gather>.01){
   ink.ring(head,r*1.46,.005,gold,gather*.85,0,TAU,true);
   for(let i=0;i<12;i++){
    const a=TAU*i/12+t*2;
    paint.quad(around(a,r*(i%2?2:2.49)),around(a+.105,r*1.46),
     around(a,r),around(a-.105,r*1.46),gold,gather);
   }
  }
  for(let i=0;i<5;i++){
   const path=[];
   for(let j=0;j<=14;j++){
    const f=j/14,k=Math.max(0,fly-.49*f);
    const sweep=arc(at(k),i*TAU/5+f*4-t*16,r*(.57+1.08*f),f*f*(.125+.125*fly));
    path.push(sweep);
   }
   ribbon(paint,toward,path,f=>r*.52*(1-f),red,.89*charge);
   ribbon(paint,toward,path,f=>r*.26*(1-f),i%2?orange:gold,charge);
   const p=path[11];
   ink.ray(p,shift(p,.022,.064),.009,gold,charge,0);
  }
  if(fly>.025){
   for(let i=0;i<17;i++){
    const f=(i/17+fly*1.45)%1,k=fly-.43*f;
    if(k<=0)continue;
    const p=arc(at(k),i*2.4+t*7,r*(.8+f),.22*sin(i*4.1)*f);
    const alpha=charge*sin(f*PI);
    ink.ray(p,shift(p,.012,.052),.008,gold,alpha,0);
    ink.glow(p,.038,.042,orange,alpha);
   }
  }
  // A faceted disc keeps a saturated core on bright floors and water.
  for(let i=0;i<16;i++){
   const a=TAU*i/16;
   paint.quad(head,around(a,r),around(a+TAU/16,r),head,i%3?orange:gold,charge);
  }
  ink.glow(head,.42,.42,red,.63*charge);
  ink.flash(head,.143,ivory,charge,t*5);
 }
 if(t<.455||quench)return;
 const age=(t-.455)/.545;
 const light=envelope(age,0,.046,.085,.34),power=envelope(age,0,.12,.42,.94);
 const center=shift(base,0,.064);
 ink.flash(center,.42,orange,.86*light);
 ink.ring(center,.14+.68*Math.sqrt(age),.021,gold,power);
 // A central burst then jets run along the actual ignited tiles, never onto
 // a neighbouring safe square. Each tip breaks into smaller rising sparks.
 for(let i=0;i<7;i++){
  const a=TAU*i/7;
  const h=(1.08+.29*cos(a*3+age*9))*power;
  plume(paint,ink,toward,arc(base,a+age,.26*power),h,.122,a,age*9,power);
 }
 for(const p of spread){
  const rise=smooth(.042,.34,age),flare=envelope(age,.035,.14,.28,.48);
  if(flare>.01){
   const path=Array.from({length:10},(_,i)=>{
    const s=rise*i/9;
    return shift(lerp(base,p,s),0,.059+sin(s*PI)*.22);
   });
   ribbon(paint,toward,path,f=>.092*f,red,flare);
   ribbon(ink,toward,path,f=>.04*f,gold,flare);
   ink.glow(path[9],.34,.38,orange,.56*flare);
  }
  const surge=envelope(age,.19,.37,.56,.91);
  for(let j=0;j<4;j++){
   const q=j*PI/2+age;
   plume(paint,ink,toward,arc(p,q,.24),surge*(.83+.18*sin(j*5+age*11)),.096,q,age*8,surge);
  }
 }
 for(let i=0;i<49;i++){
  const a=i*2.4,r=.48+.56*cos(i*3.8)**2,h=.49+1.27*sin(i*4)**2;
  const delay=.086*sin(i)**2,f=clamp((age-delay)*(1+.42*cos(i)**2)/(1-delay));
  const pos=u=>arc(base,a+.44*u,r*u,h*u*(3.74-3.02*u));
  const alpha=envelope(f,0,.087,.49,1);
  if(alpha<.01)continue;
  const p=pos(f),q=pos(Math.max(0,f-.046));
  paint.ray(p,q,.015,orange,alpha,0);
  ink.ray(p,q,.008,ivory,alpha,0);
  ink.glow(p,.051,.057,orange,alpha*.75);
 }
}

export function steam(paint,ink,base,t){
 const age=clamp((t-.45)/.55);
 if(age<=0||age>=1)return;
 for(let i=0;i<17;i++){
  const a=2.4*i,f=clamp(age*1.39-.28*sin(i)**2);
  const p=arc(base,a+.6*f,.119+.51*f,.048+f*(1.44+.35*cos(a)));
  const alpha=envelope(f,0,.23,.44,1),w=.16+.37*f;
  paint.glow(p,w,w*1.12,i%2?[.72,.84,.89]:[.38,.62,.71],alpha*.46);
  paint.glow(shift(p,0,w*.38),w*.66,w*.72,ice,alpha*.33);
  if(i%3===0)ink.ring(p,w*.55,.004,azure,alpha*.5,a+f*4,2.1,true);
  const q=arc(base,a,.69*f,f*3.3*(1-f));
  ink.ray(q,shift(q,0,.072),.011,azure,alpha,0);
 }
}

export function frostBloom(ink,p,age){
 const alpha=envelope(age,0,.13,.46,1);
 if(alpha<.01)return;
 const center=shift(p,0,.016),size=.43*smooth(0,.56,age);
 for(let j=0;j<6;j++){
  const a=TAU*j/6,tip=arc(center,a,size,.013);
  ink.ray(center,tip,.018,azure,alpha,.29);
  for(const sign of [1,-1]){
   const v=arc(center,a,size*.54);
   ink.ray(v,arc(v,a+sign*PI/3,size*.32),.012,ice,alpha,.18);
  }
  ink.glow(tip,.083,.16,azure,.71*alpha);
 }
}
