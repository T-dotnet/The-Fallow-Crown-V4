// The model stands in an oiled walnut tray. The painted sea around it, its
// small islands and the cranes stay as the game draws them.
import {ShaderMaterial,DoubleSide} from '../../shrine/vendor/three.module.min.js';
import {noise} from './matter.mjs';
import {scan} from './scans.mjs';
export function base(art,scans,open=false){
 // The basin hangs from the crossing's own group, below art.hidden.
 const all=[];art.stage.traverse(o=>{if(o.isMesh)all.push(o)});
 const find=text=>all.filter(o=>o.name.includes(text));
 const [tray]=find('Lacquer and gold leaf');
 if(!tray)throw Error('Diorama: missing display case');
 tray.material=new ShaderMaterial({
  side:DoubleSide,uniforms:{sun:art.u.sun,eye:art.u.eye,scanColour:scans.scanColour,scanRelief:scans.scanRelief},
  vertexShader:`attribute float surface;attribute vec3 pigment;varying vec3 w,n;varying float kind;
   void main(){kind=surface;w=(modelMatrix*vec4(position,1.)).xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:noise+(scans.glsl??scan)+`
   varying vec3 w,n;varying float kind;uniform vec3 sun,eye;
   void main(){
    vec3 N=normalize(n);if(dot(N,eye)<0.)N=-N;
    ${open?'if(abs(N.y)>.9&&w.y>-.2&&w.y<0.)discard;':''}
    vec2 t=normalize(vec2(N.z,-N.x)+vec2(1.e-5,0.));
    float along=abs(N.y)>.9?w.x:dot(w.xz,t);
    // One sawn board to a side, with an oiled finish.
    vec2 cut=vec2(along*.24,(abs(N.y)>.9?w.z:w.y)*.52+.31*floor(atan(N.x,N.z)*1.3));
    vec3 c=pow(texture(scanColour,vec3(cut,S_WALNUT)).rgb,vec3(2.2)),relief=texture(scanRelief,vec3(cut,S_WALNUT)).rgb;
    c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.35,.95,.62),.45)*1.25*mix(.7,1.1,relief.z);
    c*=.82+.4*mFbm(w*vec3(.7,3.,.7));
    N=mTilt(N,vec3(t.x,0.,t.y)*(relief.x*2.-1.)+vec3(0.,1.,0.)*(relief.y*2.-1.),.5);
    // One slim brass lip where the pool meets the case.
    bool brass=kind<1.5&&w.y>.255;
    if(brass)c=mix(vec3(.22,.125,.042),vec3(.47,.30,.105),mNoise(w*vec3(14.,30.,14.)));
    float light=max(dot(N,sun),0.);
    vec3 H=normalize(sun+eye);
    vec3 lin=c*(vec3(2.5,2.02,1.43)*light+mix(vec3(.16,.13,.10),vec3(.42,.49,.60),.5+.5*N.y));
    lin+=(brass?c*4.:vec3(.30,.27,.22))*pow(max(dot(N,H),0.),brass?26.:44.)*light*(brass?1.:.35);
    lin*=mix(.34,1.,smoothstep(-.64,-.32,w.y));
    gl_FragColor=vec4(mDevelop(lin),.4);
   }`
 });
}
