// One finish for the three studies and the campaign stage. The board keeps
// the paint of V4: stone, timber, gilding, leaves, icon and water are drawn
// by the game's own painter. This adds what the dioramas built on top of it,
// namely painted open ground, live lamps, running fire and the firebird's barbs.
import {noise} from '../matter.mjs';
import {brushwork} from '../brushwork.mjs';
export const lampLimit=10;
const replaceOnce=(source,key,value)=>{
 const at=source.indexOf(key);
 if(at<0)throw Error('Diorama: missing shader anchor '+key);
 return source.slice(0,at)+value+source.slice(at+key.length);
};
// The fired gate: cooled flows and cinders, with coals in the cracks.
const fire=`
  if(step(30.,st.x)*(1.-step(8.,mode))>.5&&mode<.5){
   float lie=smoothstep(.62,.92,n.y)*smoothstep(.40,.60,.55*large+.45*middle)*(1.-smoothstep(.5,.9,st.y));
   vec3 flow=mix(vec3(.19,.14,.21),vec3(.37,.18,.14),smoothstep(.56,.76,large+.18*(middle-.5)));
   c=mWash(mix(flow,vec3(.40,.34,.42),lie*.7)*(.7+.8*tone),P,n,key);
   if(st.y>.02&&reflection<.5){
    float net=abs(mNoise(P*5.3+1.7*mNoise(P*2.1))-.5),vein=1.-smoothstep(.012,.055,net);
    float heat=vein*smoothstep(.25,1.,st.y+.35*(middle-.5))*(.65+.35*sin(clockTime*1.6+P.x*3.+large*9.));
    c=mix(c,c*.45,vein*st.y);
    c+=mix(vec3(.85,.10,.01),vec3(1.,.66,.12),heat*heat)*heat;
   }
   relief=.5;
  }else if(mode<.5&&reflection<.5){
   // Fire still runs under the flags beside a nest and below the roost.
   float close=0.;
   for(int i=0;i<LAMPS;i++)if(lamps[i].w>.9){vec3 d=P-lamps[i].xyz;close=max(close,1.-smoothstep(.45,1.9+.6*large,length(d*vec3(1.,.55,1.))));}
   if(close>.01){
    float net=abs(mNoise(P*3.1+1.7*mNoise(P*1.3))-.5),vein=1.-smoothstep(.010,.045,net);
    float heat=vein*close*(.62+.38*sin(clockTime*1.7+6.*large+P.x*.8));
    c=mix(c,c*vec3(.62,.46,.52),close*.4);
    c+=mix(vec3(.85,.10,.01),vec3(1.,.62,.10),heat*heat*heat)*heat;
   }
  }
`;
// The firebird keeps her painted colours, cut into barbs and ragged tips.
const feathers=`
  if(abs(mode-16.)<.25&&st.x>15.){
   // A vane of barbs either side of the shaft, combed towards the tip.
   float W=floor(st.x/16.)*.01,L=mod(st.x,16.),y=abs(st.y)*W;
   float barb=L-.85*y,pitchw=max(fwidth(barb),1e-5);
   float clump=barb*(7.+22.*smoothstep(.22,.05,W))+.9*mNoise(vec3(barb*9.,y*14.,W*40.));
   float ragged=smoothstep(.45,1.,abs(st.y)+.10*(mNoise(vec3(clump*3.,W*60.,2.))-.5));
   float gap=abs(fract(clump)-.5);
   if(reflection<.5&&ragged>.02&&gap<.20*ragged*ragged*step(.42,mHash(vec3(floor(clump),W*90.,3.))))discard;
   float hair=clamp(.0042/pitchw,0.,1.);
   float comb=sin(barb*430.)*hair*.55+sin(barb*158.+3.*mNoise(vec3(barb*20.,y*20.,1.)))*.62*clamp(.013/pitchw,0.,1.);
   float shaft=1.-smoothstep(.030,.060+.5*fwidth(st.y),abs(st.y));
   float edgeGlow=smoothstep(.35,1.,abs(st.y)),warm=smoothstep(.02,.35,col.r-col.b);
   c*=(.90+.22*comb)*mix(.74,1.,smoothstep(0.,.3,abs(st.y)));
   c=mix(c,vec3(.98,.76,.34),shaft*.6);
   // Warm feathers hold a coal under the surface; dark ones shift to teal.
   float smoulder=smoothstep(.50,.78,mFbm(restPoint*2.3+vec3(0.,-clockTime*.20,0.)));
   c+=vec3(.70,.24,.03)*warm*smoulder*(.18*edgeGlow+.4*pow(edgeGlow,6.));
   c+=(1.-warm)*vec3(.0,.085,.10)*pow(fres,1.4);
  }
`;
const paint=(look,extent,ground)=>`
 if(figure<.5&&abs(mode-3.)>.25&&abs(mode-11.)>.25${extent}){
  vec3 P=world;
  float large=mFbm(P*1.37),middle=mFbm(P*5.1+2.),above=P.y-sea;
  float tone=dot(col,vec3(.3,.59,.11));
${ground}
  vec3 glow=vec3(0.);
  for(int i=0;i<LAMPS;i++){
   float w=lamps[i].w;if(w<=0.)continue;
   vec3 ray=lamps[i].xyz-P;float d2=dot(ray,ray);if(d2>40.)continue;
   float flick=1.+.10*sin(clockTime*9.+float(i)*2.4)+.05*sin(clockTime*23.+float(i));
   float lam=sat(dot(n,ray*inversesqrt(d2+.001))*.75+.25);
   glow+=LAMPLIGHT*w*flick*lam/(.16+d2)*(1.-smoothstep(20.,40.,d2));
  }
  c+=(c*.85+.04)*glow*.22;
${look===0?`  // Light from the running fire, taken from a map of where it lies.
  {vec4 lv=texture2D(lavaMap,(P.xz+vec2(9.,8.3))/vec2(18.,14.75));vec2 to=lv.rg*2.-1.;
   float reach=lv.b*lv.b*lavaPower*exp(-.8*max(0.,above-.12))*(.93+.07*sin(clockTime*3.1+P.x));
   c+=(c*.8+.06)*vec3(1.5,.46,.08)*reach*sat(.42+.75*dot(n,normalize(vec3(to.x,-.18,to.y))));}
`:''} }
`;
// The colour each study's lamps give.
const settings=['#define LAMPLIGHT vec3(3.0,1.02,.20)\n','#define LAMPLIGHT vec3(2.5,1.24,.36)\n','#define LAMPLIGHT vec3(2.4,1.30,.46)\n'];
const helpers=`
#define LAMPS ${lampLimit}
uniform vec4 lamps[LAMPS];
uniform sampler2D lavaMap;uniform float lavaPower;
`;
export function surface(material,lamps,{look,extent='',rock,setting}){
 Object.assign(material.uniforms,{lamps,lavaMap:{value:null},lavaPower:{value:0}});
 let s=material.fragmentShader;
 s=replaceOnce(s,'void main(){',(setting??settings[look])+noise+helpers+brushwork+'void main(){');
 const ground=rock??(look===0?fire+feathers:'');
 s=replaceOnce(s,'// Roll off sunlit stone',paint(look,extent,ground)+'// Roll off sunlit stone');
 s=replaceOnce(s,'shade(sunCoord.xyz,ndl)','shade((sunMatrix*vec4(world+n*.017,1.)).xyz,ndl)');
 if(!/uniform mat4 sunMatrix/.test(s))s=replaceOnce(s,'void main(){','uniform mat4 sunMatrix;\nvoid main(){');
 material.fragmentShader=s;material.needsUpdate=true;
}
