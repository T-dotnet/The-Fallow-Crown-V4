export const wide=[0,0,1000,563];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const easing=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export function frame(points,{motion=false}={}){
 if(!points.length)return [...wide];
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys)-95,y1=Math.max(...ys)+32;
 const w=clamp(Math.max(motion?680:602,x1-x0+230,(y1-y0+105)*1000/563),600,1000),h=w*563/1000;
 return [clamp((x0+x1-w)/2,0,1000-w),clamp((y0+y1-h)/2,0,563-h),w,h];
}
export function position(spec,elapsed){
 const {duration,from,target,path}=spec,release=duration+80;
 const push=Math.min(210,duration*.43);
 let f=target;
 if(path?.length>1){
  const k=clamp(elapsed/Math.max(1,duration),0,1)*(path.length-1),i=Math.min(path.length-2,Math.floor(k)),q=k-i;
  const [a,b]=path.slice(i,i+2);
  f=frame([{x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q}],{motion:true});
 }
 if(elapsed<push)return mix(from,f,easing(elapsed/push));
 const pull=clamp(release-elapsed,0,215);
 if(pull<215)return mix(f,wide,easing(1-pull/215));
 return f;
}
export function createCamera(svg){
 let rAF=0,current=[...wide];
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 function apply(rect){current=rect;svg.setAttribute('viewBox',rect.map(n=>n.toFixed(2)).join(' '));}
 const reset=()=>{cancelAnimationFrame(rAF);svg.classList.remove('action-shot');apply([...wide]);};
 function play({points=[],path=[],duration=350}={}){
  cancelAnimationFrame(rAF);
  if(reduced.matches||!points.length){reset();return;}
  const spec={from:current,target:frame(points,{motion:path.length>1}),duration,path};
  const start=performance.now();
  svg.classList.add('action-shot');
  function update(now){
   const elapsed=now-start;
   if(elapsed>=duration+80){reset();return;}
   apply(position(spec,elapsed));rAF=requestAnimationFrame(update);
  }
  rAF=requestAnimationFrame(update);
 }
 return {play,reset};
}
