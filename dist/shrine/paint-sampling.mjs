// Reconstruct only when the camera magnifies the source artwork.
// Keep ordinary mip filtering for wide views and oblique surfaces.
export const paintSampling=`
vec3 magnifiedPaint(sampler2D plate,vec2 uv,vec3 original){
 vec2 size=vec2(textureSize(plate,0));
 float footprint=max(length(dFdx(uv)*size),length(dFdy(uv)*size));
 float strength=1.-smoothstep(.65,1.18,footprint);
 if(strength<=0.)return original;
 // Combine the positive central weights into a single linear tap on
 // each axis. The four outer corners retain the diagonal brush lines.
 vec2 pixel=uv*size,centre=floor(pixel-.5)+.5,d=pixel-centre;
 vec2 a=d*(-.5+d*(1.-.5*d));
 vec2 b=1.+d*d*(-2.5+1.5*d);
 vec2 c=d*(.5+d*(2.-1.5*d));
 vec2 e=.5*d*d*(d-1.);
 vec2 r=b+c,m=(centre+c/r)/size,l=(centre-1.)/size,h=(centre+2.)/size;
 vec3 ink=textureLod(plate,m,0.).rgb*r.x*r.y;
 ink+=textureLod(plate,vec2(m.x,l.y),0.).rgb*r.x*a.y;
 ink+=textureLod(plate,vec2(m.x,h.y),0.).rgb*r.x*e.y;
 ink+=textureLod(plate,vec2(l.x,m.y),0.).rgb*a.x*r.y;
 ink+=textureLod(plate,vec2(h.x,m.y),0.).rgb*e.x*r.y;
 ink+=textureLod(plate,l,0.).rgb*a.x*a.y;
 ink+=textureLod(plate,h,0.).rgb*e.x*e.y;
 ink+=textureLod(plate,vec2(h.x,l.y),0.).rgb*e.x*a.y;
 ink+=textureLod(plate,vec2(l.x,h.y),0.).rgb*a.x*e.y;
 // Guard the outline of a dark lid against a bright halo.
 return original+strength*clamp(ink-original,vec3(-.055),vec3(.055));
}
`;
