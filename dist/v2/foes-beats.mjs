// Shared order cues. All curves start and end at rest, including when
// seeking backwards through an impact or skipping to the end of a clip.
import {clamp,sin,smooth} from '../shrine/forge.mjs';

export const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
export function rebound(t,start,frequency,decay){
 const u=Math.max(0,t-start);
 return sin(frequency*u)*Math.exp(-u*decay)*smooth(0,.03,u)*(1-smooth(.78,1,t));
}
// The advertised shot describes a parabola. Tilt the held shaft into
// that arc before release, allowing room for the arrow beyond the bow.
export function loft(kind,distance=4,height=0){
 const volley=kind==='volley',level=height+(volley?.84:.065)-1.02;
 const d=Math.max(.6,distance-.47);
 const rise=4*Math.min(1.05,.08+Math.hypot(d,level)*(volley?.113:.067));
 return clamp(Math.atan2(level+rise,d),-.49,.58);
}
export const force=pose=>clamp(.49+(pose.damage||7)*.071,.58,1.28);
