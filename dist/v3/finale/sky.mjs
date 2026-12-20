// Incise the foil into the existing wash, before the mist dissolves
// into the river. Use the same angular coordinates and grain as the
// clouds. All patterns meet up after one revolution of the camera.
const tooling=`
 {
  // The repeated border has three roundels. The double line has a row
  // of pinpricks between it and the outer edge, as on a punched nimbus.
  vec2 radius=vec2((fract(3.*(u+.0584)+.5)-.5)*22.62,h+.821);
  float d=length(radius);
  float width=clamp(fwidth(d),.017,.17);
  float gap=min(min(abs(d-6.846),abs(d-7.019)),abs(d-8.813));
  float groove=1.-smoothstep(.005,.023+.649*width,gap);
  float path=abs(fract(atan(radius.y,radius.x)*15.278875+.5)-.5)*.49;
  float punch=1.-smoothstep(.012,.036+width*.561,length(vec2(d-7.211,path)));
  // A leaf of gold is a small square with a nearly invisible join.
  // Fade it before its size approaches a pixel on a distant view.
  vec2 sheet=vec2(u*148.,h*2.17);
  sheet+=vec2(.082*sin(h*2.1),.115*cos(u*25.13274))+.064*skiff.rg;
  vec2 edge=abs(fract(sheet)-.5);
  float thin=1.-smoothstep(.202,.615,max(fwidth(sheet.x),fwidth(sheet.y)));
  float seam=smoothstep(.412,.5,max(edge.x,edge.y));
  vec2 row=mod(floor(sheet),vec2(148.,64.));
  float flicker=texture2D(grain,(row+.5)/256.,-4.).b-.5;
  float leaf=thin*(.053*flicker-.016*seam);
  vec3 foil=mix(vec3(1.,.729,.358),shine,.33);
  float tool=(.143*groove+.159*punch)*(.68+.541*skiff.b);
  c+=tooling*smoothstep(.42,2.52,h)*foil*(leaf+tool);
 }
`;

// The tactics camera shares an art object with the weather, but movies
// have their own unaltered dome. This hooks only a V3 battle's material.
// It adds no geometry, transparent pass, sampler or render target.
export function chaseSky(hidden){
 const active={value:0};
 const mat=hidden?.getObjectByName('Beyond the spillway')?.material;
 if(!mat?.fragmentShader?.includes('gl_FragColor='))return active;
 // At a low spell angle, the camera sees the far edge of the water
 // behind the translucent sky. Store the bank's depth so lens blur and
 // contact shading cannot trace that edge through the painted clouds.
 mat.depthWrite=true;
 mat.uniforms.tooling=active;
 mat.fragmentShader='uniform float tooling;\n'+mat.fragmentShader.replace('gl_FragColor=',tooling+'gl_FragColor=');
 mat.needsUpdate=true;
 return active;
}
