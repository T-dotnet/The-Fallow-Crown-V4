// Local X follows the brow from the cere towards the temple. All layers
// share a curve, including the two shutters moving over the cornea.
import {DynamicDrawUsage} from '../shrine/vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,mix,blend,tint,FUR,GLOW,HORN,METAL} from '../shrine/forge.mjs';
import {basis,sides,light,gold,ink} from './phoenix-gold.mjs';

export const eyeLevel=.069;
const lash='170e21',claret='48132a';
const line=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
function socket(s,moving=false){
 const pt=basis([.658*s,.058,.752]);
 const origin=[s*.324,moving?0:eyeLevel,.382];
 return (x,y,h)=>pt(origin,s*x,y+.191*x,h-.893*x*x-.61*y*y);
}

export function temple(m,s){
 const at=socket(s);
 // The dark tear narrows into a single sweep behind the temple rather
 // than circling the eye. The lower strokes meet the cheek coverts.
 const profile=[
  [-.197,.018,-.015,.014],[-.148,.095,-.086,.022],[-.074,.123,-.136,.041],
  [.025,.119,-.152,.044],[.129,.091,-.126,.051],[.246,.09,-.077,.065],
  [.351,.081,.006,.083],[.463,.106,.097,.099]
 ];
 const top=profile.map(([x,y,b,h])=>at(x,y,h-.011));
 const split=profile.map(([x,y,b,h])=>at(x,mix(y,b,.613),h));
 const hem=profile.map(([x,y,b,h])=>at(x,b,h-.009));
 m.join(top,split,i=>i>4?'42112b':lash,FUR,false);
 m.join(split,hem,i=>i>2?'26112d':claret,FUR,false);
 const bridge=profile.map(([x,y,b,h])=>at(x,b+.016,h+.004));
 m.join(hem,bridge,i=>i>2?'bc4215':'f69d23',HORN,false);

 // Cut gold above a garnet forehead ridge. The two bevels converge in
 // one fine line over the long, swept temple feathers.
 const brow=[[-.198,.003,.064,.012],[-.144,.055,.074,.028],[-.068,.081,.082,.033],
  [.034,.086,.084,.034],[.15,.074,.091,.032],[.268,.089,.114,.024],
  [.37,.128,.135,.017],[.516,.171,.132,.003]];
 const edge=(k,d)=>brow.map(([x,y,h,w])=>at(x,y+w*k,h+d*w));
 const root=edge(2.11,-1.72),rise=edge(1.012,.334),ridge=edge(.177,.93);
 const point=edge(-.416,.665),shadow=edge(-.81,.107);
 m.join(root,rise,i=>i<4?'ab2611':'d13819',FUR,false);
 m.join(rise,ridge,i=>i%3?gold:'f9b746',METAL,false);
 m.join(ridge,point,light,METAL,false);
 m.join(point,shadow,'963311',HORN,false);
 const flick=[[.087,.031,.066,.013],[.171,.009,.078,.018],[.24,.023,.087,.016],
  [.314,.051,.106,.013],[.428,.083,.109,.002]];
 m.join(flick.map(([x,y,h,d])=>at(x,y+d,h)),flick.map(([x,y,h,d])=>at(x,y-d,h)),ink,FUR,false);
}

export function eyes(m){
 for(const s of sides){
  const at=socket(s,true);
  const lens=(w,h,z,shape=0)=>Array.from({length:24},(_,i)=>{
   const a=TAU*i/24,x=w*cos(a),y=h*sin(a)*(1-shape+shape*Math.abs(sin(a)));
   return at(x-.016,y-.007,z);
  });
  // Amber striae catch the sun along the lower iris, shaded under the
  // eyelid. The pupil sits partly under the upper lash even when open.
  const edge=lens(.162,.085,.044,.429),rim=lens(.095,.084,.049,.139);
  const amber=lens(.081,.079,.055),pupil=lens(.048,.05,.062);
  m.join(edge,rim,i=>i<12?'6a2914':'ad4a10',HORN);
  m.join(rim,amber,i=>i<12?'492115':'853117',FUR);
  m.join(amber,pupil,i=>{
   const v=sin((i+.5)*TAU/24);
   return tint(blend('c9530c','ffbe28',.547-.41*v),i%3===0?1.196:i%2?.938:.836);
  },GLOW);
  m.fan(pupil,'100a18',FUR,at(-.016,-.007,.068));
  // One high, fixed catchlight on the sunward side of each pupil.
  const glint=at(-.016-.014*s,.009,.069);
  m.oval(glint,[.011,.01,.009],'fffbe0',GLOW,6,3);
 }
}

function lids(m,closure){
 for(const s of sides){
  const at=socket(s);
  const ribbon=(angle,low,offset,height,depth)=>line(12,u=>{
   const x=-.177+.349*u;
   const v=sin(PI*u)**.846;
   return at(x,mix(angle*v,low*v,closure)+offset+height*v,depth-.008*(1-v));
  });
  const fold=ribbon(0,0,.022,.092,.052);
  const rim=ribbon(.041,-.031,.006,.013,.081);
  const lip=ribbon(.041,-.031,-.003,0,.076);
  const base=ribbon(-.059,-.03,-.004,0,.075);
  const edge=ribbon(-.059,-.03,-.01,-.009,.074);
  const bridge=ribbon(-.059,-.03,-.017,-.018,.069);
  const hem=ribbon(0,0,-.023,-.106,.048);
  m.join(fold,rim,'922719',FUR,false);
  m.join(rim,lip,lash,FUR,false);
  m.join(base,edge,'25101e',FUR,false);
  m.join(edge,bridge,i=>i<7?'ee9022':'bf4513',METAL,false);
  m.join(bridge,hem,claret,FUR,false);
 }
}

// Only the small, contiguous patch of eyelids moves. No per-frame rebuild
// of the face, and no extra draw call for a blink.
export function seatedLids(mask,offset){
 const g=mask.geometry,{position,normal}=g.attributes;
 const rest=position.array.slice(offset),base=normal.array.slice(offset);
 const shut=new Forge();lids(shut,1);
 position.setUsage(DynamicDrawUsage);normal.setUsage(DynamicDrawUsage);
 let previous=0;
 return closure=>{
  if(closure===previous)return;
  previous=closure;
  for(let i=0;i<rest.length;i+=3){
   const x=mix(base[i],shut.norm[i],closure),y=mix(base[i+1],shut.norm[i+1],closure),z=mix(base[i+2],shut.norm[i+2],closure);
   const n=1/(Math.hypot(x,y,z)||1);
   const j=offset+i;
   normal.array[j]=x*n;normal.array[j+1]=y*n;normal.array[j+2]=z*n;
   for(let k=0;k<3;k++)position.array[j+k]=mix(rest[i+k],shut.pos[i+k],closure);
  }
  for(const attr of [position,normal]){
   attr.clearUpdateRanges();attr.addUpdateRange(offset,rest.length);attr.needsUpdate=true;
  }
 };
}
export function openLids(m){
 const start=m.pos.length;
 lids(m,0);
 return start;
}
