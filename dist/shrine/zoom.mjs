import {axes} from './director.mjs';
import {add,sub,dot,mul,clamp,shift} from './forge.mjs';

// Derive magnification from the original pair. A transient stretch between
// consecutive finger events must not ratchet the zoom at its limits.
export function pinchZoom(start,pair){
 return start.zoom*Math.max(1,pair.d)/Math.max(1,start.d);
}

// Pointer events arrive one finger at a time. A stationary pinch can briefly
// move its midpoint quite far. Require both fingers to travel together before
// switching from following the fighter to exploring the battlefield.
export function draggingTogether(a,b){
 if(!a||!b)return false;
 const ax=a.x-a.a,ay=a.y-a.b,bx=b.x-b.a,by=b.y-b.b;
 return Math.hypot(ax,ay)>a.limit&&Math.hypot(bx,by)>b.limit&&ax*bx+ay*by>0;
}

// Keep the anchor as long as the fighter fits between the HUD panels. When
// a wheel or stationary pinch would crop them, correct only the excess pan.
// The body centre matches boardFrame. Use CSS pixels even on Retina displays.
export function frameActor(pan,view,w,h,insets,feet){
 const {right,up}=axes(view.yaw,view.pitch),scale=w/view.span;
 const delta=sub(shift(feet,0,.68),view.look);
 const x=w*.5+dot(right,delta)*scale,y=h*.5-dot(up,delta)*scale;
 const {left=0,right:edge=0,top=0,bottom=0}=insets;
 // On a compact boss board the entire figure may be only 30 pixels high.
 // Scale the clearance with the figure so a nearby target stays anchored.
 const gap=Math.min(6,.1*scale);
 const side=Math.min((w-left-edge)*.5,.55*scale+gap);
 const vertical=height=>Math.min((h-top-bottom)*.5,(height*up[1]+.13)*scale+gap);
 const dx=x-clamp(x,left+side,w-edge-side);
 const dy=clamp(y,top+vertical(.86),h-bottom-vertical(.68))-y;
 if(!dx&&!dy)return pan;
 return add(pan,add(mul(right,dx/scale),mul(up,dy/scale)));
}
