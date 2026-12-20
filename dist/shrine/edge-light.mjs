// On a native 4K or 5K surface a second multisampled depth and colour
// buffer competes with the scene itself. Resolve the elbows of steep
// silhouettes in the existing final pass. Axis-aligned detail, single
// pixels and ridges that rise then fall remain untouched.
export const edgeLight=`
uniform bool resolveCorners;
vec3 stepLight(vec3 pigment,float contrast){
 if(!resolveCorners||contrast<=.046)return pigment;
 // At the viewport rim clamping would turn a straight hatch into a corner.
 if(any(lessThan(min(tex,1.-tex),pixel)))return pigment;
 vec2 x=vec2(pixel.x,0.),y=vec2(0.,pixel.y);
 vec3 a=textureLod(picture,tex-x,0.).rgb;
 vec3 b=textureLod(picture,tex+x,0.).rgb;
 vec3 c=textureLod(picture,tex-y,0.).rgb;
 vec3 d=textureLod(picture,tex+y,0.).rgb;
 const vec3 tone=vec3(.27,.59,.14);
 vec2 slope=abs(vec2(dot(b-a,tone),dot(d-c,tone)));
 float minor=min(slope.x,slope.y);
 float major=max(slope.x,slope.y);
 vec3 across=a+b-2.*pigment,along=c+d-2.*pigment;
 // At a corner both axes bend toward the same side of the edge. The
 // second difference rejects a continuous ramp and adjacent gold wires.
 float bend=dot(across,tone)*dot(along,tone);
 float coverage=smoothstep(.006,.032,bend)*smoothstep(.065,.16,minor);
 coverage*=smoothstep(.21,.85,minor/max(.001,major))*smoothstep(.046,.11,contrast);
 return pigment+.091*coverage*(across+along);
}
`;
