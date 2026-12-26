// Orthographic models use the same world units as the actors. The apron in
// front of a doorway and the face of the building have separate projections.
import {axes} from '../shrine/director.mjs';
import {add,mul,clamp} from '../shrine/forge.mjs';

export const harbours={
 3:{title:'Candle Arcade',x:10,z0:-7.7,z1:9.2,cut:1.55,
  yaw:-.177,pitch:.405,centre:[0,2.01,1.08],height:14.3,width:23.6,
  river:{deep:[.024,.078,.116],pale:[.056,.196,.216],glint:[.83,.47,.23],haze:[.24,.32,.41]}},
 4:{title:'Chalk Hollow',x:11.52,z0:-10,z1:10.66,cut:1.56,
  yaw:.17,pitch:.368,centre:[0,2.16,.33],height:16.3,width:27.5,
  river:{deep:[.022,.075,.117],pale:[.055,.231,.25],glint:[.9,.61,.29],haze:[.49,.33,.2]}},
 5:{title:'Ferry Steps',x:11.55,z0:-10.46,z1:9.94,cut:1.8,
  yaw:-.18,pitch:.363,centre:[0,2.02,.41],height:15.52,width:27.5,
  river:{deep:[.014,.042,.101],pale:[.056,.123,.216],glint:[.67,.395,.243],haze:[.17,.151,.343]}}
};
// Fit the bevelled front and sides, even when a corner turns towards the
// viewer. The normal framing is a lower bound. Zoom still permits a close-up.
export function traySpan({x,z0,z1,cut},centre,yaw,pitch,aspect){
 const [cx,cy,cz]=centre,sy=Math.sin(yaw),ay=Math.cos(yaw);
 const sp=Math.sin(pitch),ap=Math.cos(pitch);
 let across=0,down=0;
 for(const side of [-1,1])for(const end of [-1,1]){
  const z=end<0?z0:z1;
  for(const [a,b] of [[side*(x-cut),z],[side*x,z-end*cut]]){
   const u=a-cx,v=b-cz;
   across=Math.max(across,Math.abs(u*ay-v*sy));
   down=Math.max(down,(cy+1.06)*ap+(u*sy+v*ay)*sp);
  }
 }
 return 2*Math.max(across+.34,(down+.25)*aspect);
}

// Project an entrance to the nearest edge of the case along the line of
// sight. The marker stays under its door even when a side faces the player.
export function rimPoint({x,z1,cut},[u,,v],yaw){
 const a=Math.sin(yaw),b=Math.cos(yaw);
 let t=(z1-v)/b;
 for(const side of [-1,1]){
  const m=side*a;
  if(m>0)t=Math.min(t,(x-side*u)/m);
  if(m+b>0)t=Math.min(t,(x+z1-cut-side*u-v)/(m+b));
 }
 return [u+t*a,-1.06,v+t*b];
}

export function homePose(){return {yaw:0,pitch:0,u:0,v:0,zoom:1}}
export function villageFrame(act,{w,h,top,bottom},pose){
 const map=harbours[act],height=Math.max(h*.34,bottom-top);
 const yaw=map.yaw+pose.yaw,pitch=clamp(map.pitch+pose.pitch,.21,.65);
 const {up,right,toward}=axes(yaw,pitch);
 // Portrait opens within reach of the two front doors. On a long quay,
 // swipe to see both ends, or zoom out once to fit the complete model.
 const fit=Math.max(map.width,map.height*w/height,traySpan(map,map.centre,yaw,pitch,w/height));
 const portrait=w<height*.9;
 const base=portrait?Math.max(act===3?15.7:13.1,map.height*w/height):fit;
 const minZoom=Math.min(.86,base/fit);
 const span=base/Math.max(minZoom,pose.zoom);
 const centre=map.centre;
 const u=clamp(pose.u,-Math.max(0,map.x-.18*span),Math.max(0,map.x-.18*span));
 const v=clamp(pose.v,-4.8,4.8);
 const dy=v+((top+bottom-h)*.5)*span/w;
 const centreLook=add(add(centre,mul(right,u)),mul(up,dy));
 // Allow the lower edge of a tall viewport to reach the water even at
 // full zoom-out. Moving along the optical axis leaves projection unchanged.
 const reach=(bottom-h*.5)*span/(w*Math.tan(pitch))-(centreLook[1]+1.06)/Math.sin(pitch);
 const look=add(centreLook,mul(toward,w<h?clamp(reach-24,19,33):0));
 return {look,centreLook,span,yaw,pitch,minZoom,u,v,portrait};
}

// x, y, z, half width and half height of the facade. Upper shops sit
// behind the guild bridge in Varda and use a separate row of signs.
const arcade={
 workshop:[-4.77,3.54,-2.62,2.05,1.36],jobs:[4.77,3.67,-2.76,2.04,1.44],
 tavern:[-4.38,2.08,3.45,2.31,1.55],market:[4.38,2.08,3.45,2.31,1.55]
};
const roof={inn:[5,5.46],shop:[3.92,4.35],requests:[6.65,5.77],gems:[4.15,4.5],relics:[5.93,6.35]};
const gates={inn:[2.02,1.56],shop:[1.49,1.25],requests:[1.63,1.62],gems:[1.44,1.28],relics:[1.6,1.62]};
export function shopPoints(act,anchors){
 return Object.entries(anchors).map(([id,[x,y,z]])=>{
  if(act===3){
   const upper=id==='workshop'||id==='jobs';
   const [cx,cy,cz,rx,ry]=arcade[id];
   return {id,upper,door:[cx,cy,cz],rx,ry,sign:upper?[x,5.63,z]:null};
  }
  const [rx,ry]=gates[id];
  return {id,upper:true,door:[x,y+ry-.25,z-.15],rx,ry,sign:[x,roof[id][act-4],z-1.6]};
 });
}
export function nearestDoor(doors,x,y){
 let chosen,best=1;
 for(const item of doors){
  const d=((x-item.cx)/item.rx)**2+((y-item.cy)/item.ry)**2;
  if(d<best){best=d;chosen=item}
 }
 return chosen;
}

// Slide adjacent signs apart in their own row. Beyond the quay the fixed
// service bar stays available, so no stack of off-screen labels is needed.
export function spreadSigns(items,w,margin=7,gap=6){
 const sorted=[...items].sort((a,b)=>a.x-b.x);
 let pos=margin;
 for(const s of sorted){
  s.left=Math.max(pos,s.x-s.width/2);
  pos=s.left+s.width+gap;
 }
 pos=w-margin;
 for(let i=sorted.length-1;i>=0;i--){
  const s=sorted[i];s.left=Math.min(s.left,pos-s.width);
  pos=s.left-gap;
 }
 return sorted;
}

// The renderer measures the sharp plane from the camera target. A tall
// screen moves that target towards the viewer to avoid near-plane clipping.
// Project the *physical* focal point even when the visible scale is the same.
export function harbourLens(act,view,zoom){
 const close=Math.min(1,Math.max(0,(zoom-1)/1.28));
 const {yaw,look,centreLook}=view;
 const focusX=centreLook[0]*close,focusZ=(act===3?2.36:3.13)*(1-close)+centreLook[2]*close;
 const forward=(focusX-look[0])*Math.sin(yaw)+(focusZ-look[2])*Math.cos(yaw);
 return {plane:[0,1,forward,(act===3?7.34:8.25)-close*4.62],
  feather:4.15,radius:(view.portrait?1.64:3.05)+.79*close,guards:[]};
}
