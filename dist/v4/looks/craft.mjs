// What a hand leaves behind: pits, tool strokes, thin washes that settle in
// the low places and a dry brush over the high ones. Shared by the looks.
export const craft=`
// Height of a cast or carved surface, 0 to 1. Fine pits fade out before
// they are smaller than a pixel.
float kHeight(vec3 p){
 float fine=smoothstep(70.,190.,unitPixels);
 float h=.36*mNoise(p*8.3)+.30*mNoise(p*vec3(6.,23.,6.)+4.)+.34*mNoise(p*24.);
 if(fine>0.)h+=fine*(.30*(mNoise(p*63.)-.5)-.30*smoothstep(.70,.86,mNoise(p*41.+9.)));
 return h;
}
vec3 kBump(vec3 n,vec3 p,float h,float depth){
 const float e=.010;
 vec3 g=vec3(kHeight(p+vec3(e,0.,0.)),kHeight(p+vec3(0.,e,0.)),kHeight(p+vec3(0.,0.,e)))-h;
 g-=n*dot(g,n);
 return normalize(n-g*(depth/e));
}
// Strokes of a flat brush, about as long as a tile.
float kStroke(vec3 p){return mNoise(p*vec3(4.,47.,31.)+3.*mNoise(p*1.7))*.6+mNoise(p*vec3(9.,91.,67.))*.4;}
`;
