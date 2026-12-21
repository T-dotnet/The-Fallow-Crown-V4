import {lensShader} from './optics.mjs';

// Full-resolution marks inside the focus band. The underpainting moves
// with each mesh. A final set of dry, broken marks picks out the edges.
export const panel={
 preamble:lensShader()+`
 uniform sampler2D gouache,grain;
 const vec3 toneWeights=vec3(.266,.624,.11);
 float toneOf(vec3 a){return dot(a,toneWeights);}
 // Put ink on the farther side of a silhouette. Subtract the slope of
 // each plane so a flat, tilted tile doesn't get a dark wash by mistake.
 float contour(vec2 stepUV,float z){
  float a=textureLod(sceneDepth,tex+stepUV,0.).r;
  float b=textureLod(sceneDepth,tex-stepUV,0.).r;
  return smoothstep(.07,.38,(2.*z-a-b)*depthRange);
 }
 `,
 paint:`
 // Scale from the visible panel so that Retina changes the resolution of
 // a brush impression but never the size of the mark.
 vec2 canvas=tex*vec2(pixel.y/pixel.x,1.);
 vec2 slant=mat2(.93,.367,-.367,.93)*canvas;
 float mark=texture2D(gouache,slant*vec2(3.6,5.3)).g;
 float bristle=clamp((mark-.54)*4.6,-1.,1.);
 float tooth=texture2D(gouache,canvas*vec2(12.,16.)).g-.54;
 float light=toneOf(c);
 float broken=.82*bristle+tooth;
 // Break up the value transitions, flecking the light side of a stroke
 // with warm shell and the exposed dark side with ultramarine.
 float lit=light+.074*broken;
 float levels=lit*8.;
 float value=(floor(levels)+smoothstep(.31,.69,fract(levels)))/8.;
 float load=smoothstep(.044,.29,light)*(1.-.69*smoothstep(.71,.97,light))*(.19+.81*smoothstep(.01,.16,ink.a));
 c+=load*(value-light)*vec3(.87,.818,.634);
 c+=load*vec3(.031,.011,-.023)*bristle;
 vec3 ridge=ink.rgb-mid;
 float line=smoothstep(.027,.168,abs(toneOf(ridge))+.034*broken);
 c+=line*clamp(ridge,vec3(-.15),vec3(.18))*.082;
 if(lensSpec.y>=0.){
  // Vary the nib with the paper tooth, never with the animation clock.
  float z=textureLod(sceneDepth,tex,0.).r;
  vec2 nib=pixel*clamp(.0013/pixel.y,.84,2.35);
  float edgeInk=max(contour(vec2(nib.x,0.),z),contour(vec2(0.,nib.y),z));
  float hatch=smoothstep(.038,.17,-toneOf(ridge)-.021*broken);
  float stroke=max(.57*edgeInk,.39*hatch)*(.86+.22*broken);
  vec3 umber=mix(vec3(.069,.065,.12),vec3(.206,.095,.066),smoothstep(.02,.34,c.r-c.b));
  c=mix(c,min(c,umber),stroke*smoothstep(.018,.19,ink.a));
 }
 c=developLens(c,ink.rgb);
 // Chiaroscuro with a restrained, creamy highlight. The table stays dark.
 float shadow=1.-smoothstep(.085,.43,toneOf(c));
 c=mix(c,vec3(.054,.065,.15),.179*shadow);
 if(lensSpec.y>=0.){
  vec2 paper=texture2D(grain,canvas*4.).gb-.5;
  float body=smoothstep(.035,.38,toneOf(c));
  c=mix(vec3(toneOf(c)),c,.94);
  c+=vec3(.045,.028,.009)*body;
  c+=(paper.x*.105+paper.y*.058+(grit-.5)*.037)*(.26+.74*body);
 }else c=mix(vec3(toneOf(c)),c,1.082);
 c-=.27*max(vec3(0.),c-vec3(.87,.804,.68));
 c*=1.-.115*smoothstep(.36,1.54,dot(v,v));
 `
};
