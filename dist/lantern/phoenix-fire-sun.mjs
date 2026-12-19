import {TAU,PI,sin,cos,shift,lerp,arc,smooth,clamp} from '../shrine/forge.mjs';
import {paper,gilt,foil,flame,ice,sea} from '../v2/effects-paint.mjs';
import {grain,windowAt,flake,stroke,smoke,blaze,gale,sun,soot} from './phoenix-fire-brush.mjs';

export function kindle(f,p,nest,kind,t,reduce){
 const hue=nest==='crescent'?ice:nest==='star'?sea:gilt;
 const hatching=kind==='hatch',base=shift(p,0,.586);
 const v=smooth(.16,.914,t),a=windowAt(.065,.335,.609,.957,t);
 if(a<.004)return;
 f.glow(base,.846,hue,(reduce?.32:.619)*a);
 f.ring(shift(p,0,.18),.534+(reduce?.1:.364*v),.028,foil,a*.948,24);
 if(reduce)return;
 for(let i=0;i<5;i++){
  const theta=TAU*i/5+v*2.467;
  const path=u=>arc(base,theta+u*3.175,.37+.24*sin(PI*u)+.143*u,
   -.13+u*(hatching?.875+1.329*v:1.063-.86*v));
  stroke(f,path,.077,a*.92,hatching?i%2?blaze:sun:smoke,11);
 }
 for(let i=0;i<25;i++){
  const turn=TAU*grain(i+121);
  const u=clamp((t-.194-grain(i+4)*.137)*1.72);
  const y=(hatching?2.459*u:1.355*sin(PI*u)-.43*u)*(.55+.61*grain(i+28));
  const point=arc(base,turn+u*1.23,.291+u*(hatching?.674:1.164)*grain(i),y);
  flake(f,point,.046+.097*grain(i+16),turn+7*u,a*sin(PI*u),i%3?hue:foil,soot);
  if(i%5===0)f.gleam(point,.159,hue,.752*a*sin(PI*u),turn);
 }
}

// A single spiral crosses the steps when a living egg gives up its heart.
function kindleHeart(f,from,to,t){
 const a=windowAt(0,.111,.307,.52,t);
 if(a<.008)return;
 const head=smooth(.038,.428,t);
 for(const s of [-1,1]){
  const path=u=>{
   const k=head*(1-u*.766),z=PI*k;
   return shift(lerp(from,to,k),s*.328*sin(z)*cos(z*4),1.352*sin(z),s*.31*sin(z*4));
  };
  stroke(f,path,.119,a,s>0?sun:gale,17);
  f.glow(path(0),.49,flame,.511*a);
 }
}

// The last flash draws a second pair of wings in negative space as the
// physical wings fold. Each long copper plume disintegrates into gold leaf.
function lastFan(f,at,t){
 for(const s of [-1,1])for(let i=0;i<9;i++){
  const u=i/8;
  const life=windowAt(.158+.112*u,.481+.072*u,.56+.133*u,.921,t);
  if(life<.012)continue;
  const growth=smooth(.106+.148*u,.602,t),fall=smooth(.519,.956,t);
  const outer=2.083+3.634*sin(u*1.515);
  const plume=v=>{
   const g=v*growth;
   const x=(.292+outer*g)*(1+.072*sin(g*4));
   return shift(at,s*x,1.341*fall+(3.497-4.689*u)*g+1.218*g*g-.437*sin(g*PI*1.49),
    -.592-.692*g+.212*sin(7*g+u));
  };
  stroke(f,plume,.099+.089*(1-u),life,i%3===0?gale:i%2?blaze:sun,19);
  f.gleam(plume(.967),.188,foil,life*.924,i*.512);
 }
}

export function ascend(f,home,kind,t,reduce,from){
 const ending=kind==='win',launch=kind==='launch';
 const center=shift(home,0,ending?1.898:launch?.294:2.752);
 const pulse=launch?.358:ending?.487:.454;
 const a=windowAt(.023,pulse-.061,pulse+.114,1,t);
 if(a<.003)return;
 const v=smooth(.112,.894,t);
 const peak=windowAt(pulse-.144,pulse,pulse+.038,pulse+.237,t);
 f.glow(center,launch?1.824:2.882,flame,(reduce?.25:.445)*a);
 if(!launch)f.gleam(center,reduce?.57:1.261,paper,peak,.265);
 f.ring(shift(home,0,.164),reduce?1.17:.453+v*2.611,.028,foil,.73*a);
 if(reduce)return;
 if(ending)lastFan(f,center,t);
 if(!ending&&!launch&&from)kindleHeart(f,shift(from,0,.753),center,t);
 // Thin rolling vapour under the launch, hot twisted quills on rebirth.
 for(let i=0;i<7;i++){
  const phase=i*TAU/7+v*3.813;
  const span=(launch?1.32:2.811)*(.69+.41*grain(i+8));
  const path=u=>arc(center,phase+u*(launch?2.14:3.466),(.47+u*span)*(.757+.307*v),
   launch?.11+u*.381*sin(u*PI):-.922+u*(1.458+2.156*v));
  stroke(f,path,i%2?.112:.221,a*(i%2?.854:.566),i%2?sun:launch||ending?smoke:blaze,15);
 }
 const count=Math.ceil((launch?37:ending?111:69)*(f.compact?.527:1));
 for(let i=0;i<count;i++){
  const h=grain(i+11);
  const start=(launch?.065:.177)+.201*grain(i);
  const u=clamp((t-start)/(.937-start));
  const angle=TAU*grain(8*i)+u*(.717+.921*h);
  const r=(launch?3.029:ending?5.107:3.496)*(.116+h*.849)*Math.pow(u,.714);
  const y=launch?.849*sin(PI*u)-.172*u:
   (.715+.393*grain(i+27))*(Math.sin(PI*u)*(1.48+3.217*grain(17+i))+u*(ending?1.628:.16));
  const point=arc(center,angle,r,y);
  const light=a*sin(PI*u);
  const size=.038+.144*grain(i+82)*(launch?.611:1);
  flake(f,point,size,i+u*(6+9*h),light,i%4?foil:flame,soot);
  if(i%5===1)f.gleam(point,size*1.822,gilt,light*.932,angle);
 }
}

// Embers linger during the beat between the last blow and the egg verdict.
export function embers(f,home,clock,a,reduce){
 if(a<.01)return;
 for(let i=0;i<9;i++){
  const angle=i*TAU/9,phase=4.81*clock+i*2.47;
  const radius=1.26+.536*grain(i);
  const base=arc(home,angle,radius,.168);
  const rise=(.824+.873*grain(i+18))*(1+.223*sin(phase));
  const path=u=>arc(base,phase+5.35*u,.286*u,rise*u);
  stroke(f,path,.203,a,i%3?blaze:sun,8);
  f.glow(base,.744,flame,.478*a);
  if(!reduce){
   const spark=(clock*.715+grain(i))%1;
   flake(f,arc(base,phase,.29,spark*2.637),.088,phase,a*sin(spark*PI),foil);
  }
 }
}

export function featherDart(f,from,to,id,t,reduce){
 if(!from||!to)return;
 const a=windowAt(.097,.187,.528,.677,t);
 if(a<.002)return;
 const tone=id==='star'?sea:id==='crescent'?ice:flame;
 const source=shift(from,0,1.141),target=shift(to,0,.763);
 const path=u=>shift(lerp(source,target,u),0,.688*sin(PI*u));
 const v=smooth(.127,.521,t),p=path(v);
 if(!reduce){
  const wing={base:soot,wash:tone,fillet:foil};
  const tail=u=>path(v*(1-u*.414));
  stroke(f,tail,.091,a,wing,11);
  for(let j=1;j<=4;j++){
   const q=tail(j*.117);
   for(const s of [-1,1]){
    const d=.186*j**.39;
    const b=tail(.152+j*.117);
    const tip=shift(b,f.x[0]*s*d,.049,f.x[2]*s*d);
    f.ink.facet(q,b,tip,gilt,soot,tone,a);
    f.line(q,tip,.014,foil,.787*a,.21*a);
   }
  }
  f.glow(p,.369,tone,a*.708);
  f.gleam(p,.217,foil,a,t*7.82);
 }else f.line(source,target,.041,tone,a*.451,a,.8);
 const hit=windowAt(.414,.521,.57,.679,t);
 f.gleam(target,reduce?.258:.647,tone,hit,.244);
}
