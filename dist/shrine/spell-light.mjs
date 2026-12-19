// One moving light, shared by the airborne stroke, the actors and the
// water. A soft shoulder preserves colour at the instant two pulses meet.
// Below a normal casting intensity the response remains exactly linear.
export function spellLight(u,point,tint,power){
 const excess=Math.max(0,power-.89);
 const amount=power-excess+excess/(1+.978*excess);
 u.spell.value.set(...point);
 u.energy.value.set(tint[0]*amount,tint[1]*amount,tint[2]*amount);
}

// Soft edges keep the original pigment. The heart of a lit stroke picks
// up a short white glint. Opaque paint and the ink underlay use neither.
export const radiance=`
vec4 radiance(vec4 color,vec2 p){
 float d=max(0.,1.-dot(p,p));
 float intensity=d*d;
 float peak=max(color.r,max(color.g,color.b));
 float hue=peak-min(color.r,min(color.g,color.b));
 vec3 bright=mix(color.rgb,vec3(peak),.139*hue*intensity*intensity);
 return vec4(bright,color.a*intensity*(.767+.233*d));
}
`;
