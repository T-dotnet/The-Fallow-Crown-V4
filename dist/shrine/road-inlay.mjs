import {TAU,cos,sin,shift,lerp,add,mul,normal,blend,tint,METAL,GLAZE,gold,gilt,brass} from './forge.mjs';

// Water-worn beds of slate. The outcrop breaks along a sloping fault, then
// tucks back under the next ledge. Sample the same seven corners and washes
// as a plain crag so the seeded landscape beyond the bank stays put.
export function ledge(m,r,p,w,d,h,c,moss){
 const a=r(0,.84),slope=sin(8*a),cap=[],brow=[],fault=[],foot=[];
 for(let i=0;i<7;i++){
  const u=a+i*TAU/7+r(-.118,.118);
  const x=r(.412,.59)*cos(u),v=r(-.04,.04),z=r(.419,.588)*sin(u);
  const at=(s,y)=>shift(p,x*w*s,(v+y)*h,z*d*s);
  cap.push(at(.72,0));
  brow.push(at(1.04,-.16+.084*x));
  fault.push(at(.92+.186*cos(u*3),-.5+.153*slope+.24*x*slope-.084*z));
  foot.push(at(.83-.17*sin(u*2),-1));
 }
 m.fan([...cap].reverse(),moss?blend(c,'9b953b',.58):tint(c,1.16));
 m.join(cap,brow,i=>i%3?blend(c,moss?'a69a46':'cbb38c',.36):c);
 m.join(brow,fault,()=>tint(c,r(.61,.93)));
 m.join(fault,foot,i=>blend(c,'222f32',.3+.2*sin(i+a*9)));
 // Broken ochre mineral seams follow the actual facets, including the tilt.
 for(const i of [1,4]){
  const relief=mul(normal(brow[i],fault[i+1],fault[i]),.003);
  const face=(k,t)=>add(lerp(brow[i],fault[k],t),relief);
  m.tri(face(i,.82),face(i+1,.9),face(i,.974),moss?'ac914b':'96846b');
 }
}

// A cloisonné ribbon of paired enamel leaves and a cut sunstone. The
// sloping rails meet at mitred corners and stop short of the tile marks.
export function ribbon(m,P,k){
 const band=(a,b,y,h,c,mat=METAL)=>m.quad(P(-a,y,a),P(-b,h,b),P(b,h,b),P(a,y,a),c,mat);
 band(.365,.384,.002,.014,brass);
 band(.384,.467,.014,.014,k.shade,GLAZE);
 band(.467,.479,.014,.018,gilt);
 band(.479,.496,.018,-.006,gold);
 band(.496,.496,-.006,-.042,brass);
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   const x=.114+i*.107,y=.019;
   const a=P((x-.051)*s,y,.421),b=P((x+.05)*s,y,.429);
   m.tri(a,P((x+.016)*s,y,.457),b,i===1?k.accent:gold,i===1?GLAZE:METAL);
   m.tri(a,b,P((x-.016)*s,y,.397),i===1?blend(k.accent,k.shade,.44):brass,i===1?GLAZE:METAL);
  }
 }
 const gem=(w,h,y,c,mat)=>m.quad(P(-w,y,.427),P(0,y,.427+h),P(w,y,.427),P(0,y,.427-h),c,mat);
 gem(.086,.052,.02,gilt,METAL);
 gem(.047,.029,.024,blend(k.sun,'b03014',.71),GLAZE);
}
