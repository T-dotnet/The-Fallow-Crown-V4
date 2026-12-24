// The dioramas keep V4's paint. The board's own surfaces come from the game's
// painter untouched; only the ground built around them needs a hand. It takes
// the same pigment plate and bristle strokes, in whatever colour it is given.
// Needs the painter's own program, and `mNoise` from matter.mjs.
export const brushwork=`
vec3 mWash(vec3 hue,vec3 P,vec3 n,float key){
 float pressure=detailTier>.58&&reflection<.5?smoothstep(168.,347.,unitPixels):0.;
 vec2 lay=abs(n.y)>.55?P.xz:vec2(P.x+P.z,P.y*1.7);
 vec2 uv=lay*vec2(.34,.55)+.05*sin(lay.yx*vec2(2.3,1.86));
 vec3 load=layDetail(vec2(1.,0.),uv,pressure);
 float value=dot(load,vec3(.26,.63,.11));
 // Whole dabs change the tone and lean a little towards their own pigment.
 vec3 c=hue*(.22+1.25*value)+.16*(load-value);
 // A blue-violet wash in the shade, warm ochre where the sun arrives.
 c=mix(c*vec3(.60,.64,.90)+vec3(.016,.026,.082),c*vec3(1.16,1.08,.92),smoothstep(.04,.70,key));
 float mark=texture2D(gouache,mat2(.963,.269,-.269,.963)*lay*vec2(.293,.394)).g;
 float bristle=clamp((mark-.54)*4.,-1.,1.);
 c+=.55*(vec3(.076,.061,.047)+.26*c)*bristle;
 c+=vec3(.085,.056,.021)*smoothstep(.626,.798,mark);
 return c;
}
`;
