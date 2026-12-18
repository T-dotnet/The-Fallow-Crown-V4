const clamp=(v,min,max)=>Math.max(min,Math.min(v,Math.max(min,max)));
export function floatOrders({x,y,w,h,panelWidth=296,panelHeight=300}){
 const gap=49,pad=14;
 const right=w-x>=panelWidth+gap+pad||x<panelWidth+gap+pad;
 // Prefer side-by-side to keep the figure visible. On tablet there is
 // insufficient room: CSS uses the compact mobile placement instead.
 const left=clamp(right?x+gap:x-gap-panelWidth,pad,w-panelWidth-pad);
 const top=clamp(y-panelHeight*.48,14,h-panelHeight-14);
 return {left,top,side:right?'right':'left'};
}
