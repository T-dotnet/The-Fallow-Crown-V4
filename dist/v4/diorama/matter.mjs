// The Glassfen model keeps the paint of V4. Stone, timber, gilding, willow,
// falls and water are the game's own; this paints the banks built around them
// and lays the lens over the picture.
import {centre,size,chamfer} from '../scene/profile.mjs';
import {hasGraphicsChoice,v4bPaint} from '../../v5/graphics.mjs';
import {brushwork} from './brushwork.mjs';
const list=v=>v.map(n=>n.toFixed(3)).join();
export const noise=`
float mHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float mNoise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(mHash(i),mHash(i+vec3(1.,0.,0.)),f.x),mix(mHash(i+vec3(0.,1.,0.)),mHash(i+vec3(1.,1.,0.)),f.x),f.y),
  mix(mix(mHash(i+vec3(0.,0.,1.)),mHash(i+vec3(1.,0.,1.)),f.x),mix(mHash(i+vec3(0.,1.,1.)),mHash(i+vec3(1.)),f.x),f.y),f.z);
}
float mFbm(vec3 p){return .53*mNoise(p)+.28*mNoise(p*2.07+3.1)+.19*mNoise(p*4.31+7.7);}
vec3 mDevelop(vec3 x){
 x=max(x,vec3(0.));
 x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
 return pow(clamp(x,0.,1.),vec3(.4545));
}
`;
// The banks are the only new ground: mud at the waterline, sedge above it.
const ground=`
 vec2 beyond=abs(world.xz-vec2(${list(centre)}))-vec2(${list(size)});
 bool model=max(max(beyond.x,beyond.y),.7071*(beyond.x+beyond.y+${chamfer.toFixed(3)}))<.75;
 if(model&&figure<.5&&mode<.5&&col.g>col.r*1.12&&col.g>col.b*1.35){
  vec3 P=world;
  float large=mFbm(P*1.37),middle=mFbm(P*5.1+2.),above=P.y-sea;
  float grass=smoothstep(.02,.17,above+.17*(large-.5))*smoothstep(.45,.8,n.y);
  vec3 sedge=mix(vec3(.29,.34,.16),vec3(.55,.45,.17),smoothstep(.42,.66,middle));
  vec3 hue=mix(vec3(.31,.22,.19),sedge,grass);
  c=mWash(hue,P,n,key);
  c*=1.-.3*(1.-smoothstep(.01,.12+.1*middle,above));
  relief=.5;
 }
`;
const replaceOnce=(source,key,value)=>{
 const at=source.indexOf(key);
 if(at<0)throw Error('Diorama: missing shader anchor '+key);
 return source.slice(0,at)+value+source.slice(at+key.length);
};
export function sway(material){
 // Gusts cross the board from the west. Planted growth bends from its own
 // root, and the willow answers as the same front reaches it.
 let v=material.vertexShader;
 const a=v.indexOf('if(abs(mode-2.)<.1){'),b=v.indexOf('\n }',a);
 if(a<0||b<0)throw Error('Diorama: missing leaf motion');
 v=v.slice(0,a)+`vec2 windward=vec2(.8645,.5026);
 float front=.5+.5*sin(dot(q.xz,windward)*.9-clockTime*1.25+.8*sin(q.z*.7+clockTime*.21));
 float gust=front*front*(3.-2.*front);
 if(abs(mode-2.)<.1&&uv.x>59.){
  float h=uv.y,bend=pow(max(h,0.),1.35)*(.07+.50*gust);
  float shiver=.10*pow(max(h,0.),1.3)*sin(clockTime*5.1+q.x*9.+q.z*7.)*(.35+gust);
  q.xz+=windward*bend+vec2(-windward.y,windward.x)*shiver;q.y-=1.1*bend*bend;
 }else `+v.slice(a,b)+`
  q.xz+=windward*.075*gust*smoothstep(1.2,3.6,q.y);`+v.slice(b);
 material.vertexShader=v;
}
export function groundMaterial(material){
 let s=material.fragmentShader;
 s=replaceOnce(s,'void main(){',noise+brushwork+'void main(){');
 // The local lamps and spells are added after this point as before.
 s=replaceOnce(s,'// Roll off sunlit stone',ground+'// Roll off sunlit stone');
 // Some block faces are wound inward. Lift the shadow lookup clear of its
 // own texel along the corrected normal instead of the stored one.
 s=replaceOnce(s,'shade(sunCoord.xyz,ndl)','shade((sunMatrix*vec4(world+n*.017,1.)).xyz,ndl)');
 if(!/uniform mat4 sunMatrix/.test(s))s=replaceOnce(s,'void main(){','uniform mat4 sunMatrix;\nvoid main(){');
 material.fragmentShader=s;
 sway(material);
 material.needsUpdate=true;
}

// The lens over the finished painting: wide ambient occlusion, a soft
// highlight and the existing depth of field.
export function photograph(material){
 let s=material.fragmentShader;
 s=replaceOnce(s,'float blur=t*mix(.46,1.,t);','float blur=bokeh*t*mix(.46,1.,t);');
 s=replaceOnce(s,'uniform float lensTilt;','uniform float lensTilt;\nuniform float bokeh;');
 const from=s.lastIndexOf('void main(){');
 if(from<0||!s.includes('developLens'))throw Error('Diorama: missing lens');
 // Keep the original V4b gouache, ink edges and paper grain available
 // alongside V5's photographic finish. Both use the same lens and hit flash.
 const choice=hasGraphicsChoice();
 const painted=choice?s.slice(from).replace('void main(){','void painted(){'):'';
 s=s.slice(0,from)+`
float occlude(vec2 dir,float radius,float centre,vec2 slope){
 // Depth is stored per pixel. Land on centres or tilted planes stipple.
 vec2 whole=floor(dir*radius+.5),o=whole*pixel;
 float a=textureLod(sceneDepth,tex+o,0.).r,b=textureLod(sceneDepth,tex-o,0.).r;
 // Relief thinner than an inlay is colour, not a hollow.
 float s=max(max(1.,length(whole))/unitPixels,.026),away=dot(slope,whole);
 vec2 rise=(vec2(centre-a+away,centre-b-away))*depthRange;
 vec2 open=rise*inversesqrt(rise*rise+s*s);
 vec2 fall=1.-smoothstep(vec2(2.2*s),vec2(5.5*s),abs(rise));
 return dot(max(open-.19,0.),fall);
}
${choice?'uniform bool v4bPaint;'+painted:''}
void main(){
 ${choice?'if(v4bPaint){painted();return;}':''}
 vec2 v=tex*2.-1.;
 vec4 ink=texture2D(picture,tex);
 vec3 c=ink.rgb;
 float grit=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(unitPixels>0.){
  float z=texture2D(sceneDepth,tex).r;
  float l=texture2D(sceneDepth,tex-vec2(pixel.x,0.)).r,r=texture2D(sceneDepth,tex+vec2(pixel.x,0.)).r;
  float d=texture2D(sceneDepth,tex-vec2(0.,pixel.y)).r,u=texture2D(sceneDepth,tex+vec2(0.,pixel.y)).r;
  // At a crest the nearer side says nothing about the plane beneath it.
  vec2 slope=vec2((z-l)*(r-z)<0.?.5*(r-l):abs(l-z)<abs(r-z)?z-l:r-z,(z-d)*(u-z)<0.?.5*(u-d):abs(d-z)<abs(u-z)?z-d:u-z);
  float shade=0.,total=0.;
  float angle=grit*.14;
  for(int i=0;i<16;i++){
   float f=(float(i)+.5+.22*(grit-.5))/16.;
   vec2 dir=vec2(cos(angle),sin(angle));angle+=2.39996;
   float radius=max(1.5,unitPixels*mix(.025,.42,f*f));
   float w=mix(1.25,.72,f);
   shade+=w*occlude(dir,radius,z,slope);total+=w;
  }
  float ao=clamp(shade/total*1.22,0.,.82)*smoothstep(.0,.25,ink.a);
  c*=mix(vec3(1.),vec3(.16,.17,.20),ao);
  // Light catches worn outer edges. Skip silhouettes against the distance.
  vec2 bow=vec2(2.*z-l-r,2.*z-d-u)*depthRange*unitPixels;
  float arris=smoothstep(.5,2.2,max(-bow.x,-bow.y))*(1.-smoothstep(9.,22.,max(-bow.x,-bow.y)));
  c+=c*.20*arris*smoothstep(.3,.45,ink.a)*(1.-smoothstep(.55,.70,ink.a));
 }
 c=developLens(c,ink.rgb);
 vec3 glow=textureLod(picture,tex,3.6).rgb,wide=textureLod(picture,tex,5.2).rgb;
 c+=max(glow-.80,0.)*.24+max(wide-.74,0.)*.20;
 float light=dot(c,vec3(.27,.6,.13));
 c=mix(vec3(light),c,1.04);
 c=mix(c,c*c*(3.-2.*c),.24);
 c*=mix(vec3(.965,.99,1.045),vec3(1.025,1.,.955),smoothstep(.08,.62,light));
 c*=1.-.27*smoothstep(.35,1.75,dot(v,v));
 c+=(grit-.5)*.012;
 c=mix(c,c*vec3(.78,.89,1.08)+.07,hit*.65);
 gl_FragColor=vec4(c,1.);
}`;
 if(choice)material.uniforms.v4bPaint=v4bPaint;
 material.uniforms.bokeh={value:1};
 material.fragmentShader=s;material.needsUpdate=true;
}
