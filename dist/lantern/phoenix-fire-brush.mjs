// Borrow the battle renderer's two transparent streams. Each stroke has a
// continuous silhouette, a wash of light and a single off-centre line of leaf.
import {PI,sin,cos,sub,add,mul,unit,cross,dot,smooth} from '../shrine/forge.mjs';
import {paper,gilt,scarlet,foil,flame} from '../v2/effects-paint.mjs';

export const soot=[.092,.047,.077],bronze=[.62,.184,.053];
export const blaze={base:[.86,.078,.016],wash:scarlet,fillet:flame};
export const gale={base:[.526,.276,.245],wash:gilt,fillet:paper};
export const sun={base:bronze,wash:flame,fillet:foil};
export const smoke={base:soot,wash:null};
export const fract=x=>x-Math.floor(x);
// Stable at any replay speed. No per-frame particle state or Math.random().
export const grain=i=>fract(sin(i*37.117+7.826)*45232.719);
export const windowAt=(a,b,c,d,t)=>smooth(a,b,t)*(1-smooth(c,d,t));

export function stroke(f,at,w,alpha,style=blaze,n=12){
 if(alpha<.008||w<.0005)return;
 if(f.compact)n=Math.max(5,Math.round(n*.69));
 let prev=null,p=at(0),v=null,edge,bright,wick;
 for(let i=0;i<=n;i++){
  const u=i/n,next=i<n?at((i+1)/n):p;
  const axis=cross(sub(next,prev||p),f.eye);
  let normal=dot(axis,axis)<1e-10?v||f.x:unit(axis);
  if(v&&dot(v,normal)<0)normal=mul(normal,-1);
  const radius=w*(1.22-.51*u)*Math.pow(Math.max(0,sin(PI*u)),.68);
  const offset=mul(normal,radius);
  const a=sub(p,offset),b=add(p,offset);
  const intensity=alpha*(1-.47*u);
  if(i)f.ink.quad(edge.a,edge.b,b,a,style.base,edge.alpha*.78,intensity*.78,style.wash?.46:.79);
  edge={a,b,alpha:intensity};
  if(style.wash){
   const glow=mul(offset,2.85);
   const l=sub(p,glow),r=add(p,glow);
   const inner=sub(p,mul(offset,.42)),outer=add(p,mul(offset,.13));
   if(i){
    f.light.quad(bright.l,bright.r,r,l,style.wash,bright.alpha*.59,intensity*.59,1);
    f.light.quad(wick.inner,wick.outer,outer,inner,style.fillet,bright.alpha,intensity,.48);
   }
   bright={l,r,alpha:intensity};wick={inner,outer};
  }
  v=normal;prev=p;p=next;
 }
}

// A little turning flake of leaf. The fold catches the light once on its
// way down, leaving dark copper or charcoal visible against the fire.
export function flake(f,p,r,angle,alpha,hot=gilt,shade=bronze){
 if(alpha<.008||r<.001)return;
 const d=add(mul(f.x,sin(angle)),mul(f.y,cos(angle)));
 const across=mul(cross(d,f.eye),r*(.26+.23*cos(angle*1.37)));
 const a=sub(p,mul(d,r)),b=add(p,mul(d,r*.83));
 f.ink.facet(a,sub(p,across),b,shade,hot,shade,alpha);
 f.ink.facet(b,add(p,across),a,hot,paper,shade,alpha*.92);
 f.line(a,b,r*.086,hot,.12*alpha,.9*alpha);
 f.glow(p,r*2.14,hot,alpha*(.25+.17*sin(angle*2)));
}
