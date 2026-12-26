import {ShaderMaterial,Vector3,Vector4} from '../../shrine/vendor/three.module.min.js';
import {FACE,ENEMY,smooth} from '../../shrine/forge.mjs';

// Local measurements on the three sculpts, in rig coordinates. The companion
// rigs use role IDs, including when the party order changes between acts.
const profiles={
 mara:  {tag:FACE, eye:[.0368,.11765],mouth:[.0011,.0438,.0273],lid:['.705,.375,.221','.931,.635,.405']},
 archer:{tag:ENEMY,eye:[.03536,.114], mouth:[0,.046,.031],      lid:['.704,.381,.228','.919,.583,.327']},
 mage:  {tag:ENEMY,eye:[.03332,.114], mouth:[0,.046,.0232],     lid:['.539,.267,.162','.762,.431,.281']}
};
const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));

// Brow tension, eyelid closure, smile and jaw opening. Sample the same event
// clock as the hands so replays, speed changes and seeking are deterministic.
export function expressionAt(out,id,event,t,time,options={}){
 const kind=event?.kind,active=event?.actor===id;
 const down=options.dead||event?.defeated?.includes(id);
 if(options.reduce)return out.set(0,down?1:0,0,0);
 if(down)return out.set(0,options.dead?1:smooth(.42,.58,t),0,0);
 const beat=pulse(t,.05,.285,.54,.87),push=pulse(t,.2,.41,.54,.725);
 const hit=options.received;
 if(hit?.guarded||active&&kind==='parry'&&!options.riposte)
  return out.set(.69+.24*push,.121+.87*pulse(t,.412,.47,.504,.557),-.5,.61*push);
 if(hit?.damage>0||event?.hits?.includes(id))
  return out.set(.34+.53*push,pulse(t,.44,.49,.56,.72),-.37,.62*pulse(t,.43,.49,.58,.81));
 if(active){
  if(kind==='guard')return out.set(.58+.38*beat,.18,-.41,.21*beat);
  if(kind==='move'&&id==='mara')return out.set(.59,.115,-.21,.143);
  if(id==='archer'&&kind==='arrow'){
   const focus=pulse(t,.018,.205,.349,.626);
   return out.set(.93*focus,.31*focus,-1.34*focus,0);
  }
  if(id==='mage'&&['lightning','frost','ember','tempest','sanctuary','vesna'].includes(kind)){
   const gather=pulse(t,.022,.118,.216,.313);
   return out.set(-.51*gather+.93*pulse(t,.23,.36,.54,.82),gather,-.17,.758*pulse(t,.186,.36,.531,.725)+.08*beat);
  }
  if(options.riposte||['strike','bash','lunge','spear'].includes(kind))
   return out.set(.37+.66*beat,.073+.12*push,-.32,.125*beat+.785*pulse(t,.164,.355,.512,.73));
 }
 // Stagger blinks and release the smile when battle resumes. Avoid a common
 // reset on every order when several characters are sharing the same clock.
 const clock=(time+(id==='archer'?1.42:id==='mage'?.83:0))%5.3;
 const blink=pulse(clock,3.67,3.76,3.81,3.964);
 if(id==='archer')return out.set(-.25,blink,.14,0);
 if(id==='mage')return out.set(0,blink,0,0);
 if(event&&kind!=='idle'&&kind!=='inspect')return out.set(.19,.02,-.1,0);
 return out.set(.72-1.24*pulse(clock,.27,1.72,3.83,4.5),blink,
  -.16+1.01*pulse(clock,.43,1.67,3.35,4.14),0);
}

// Evaluate the shapes on the GPU. The original face remains available for
// the painted details, and the much larger hair and costume buffers never
// have to be re-uploaded just because a character blinked.
function shaders({tag,eye:[cx,eye],mouth:[centre,lip,width],lid,dialogue},archer){
 const header=`
#define FACIAL_POSE
uniform vec4 expression;
`;
 const vertex=header+(dialogue?'uniform vec3 focusAndLips;\n':'')+`
float falloff(float distanceToMark,float spread){
 float k=distanceToMark/spread;
 return exp(-k*k);
}
vec3 poseFace(vec3 p,float faceMode){
 float x=p.x,y=p.y,ab=abs(x);
 if(abs(faceMode-${tag}.)>.2||p.z<.027||y>.185||ab>.076)return p;
 float mask=smoothstep(.034,.065,p.z)*(1.-smoothstep(.052,.073,ab));
 float chin=mask*(1.-smoothstep(.032,.055,y))*smoothstep(-.001,.018,y);
 float jaw=mask*(1.-smoothstep(.039,.051,y))*smoothstep(-.003,.014,y);
 float h=(x-${centre.toFixed(5)})/${width};
 float corners=mask*falloff(abs(h)-.91,.56)*falloff(y-${lip},.014);
 float mouth=mask*falloff(y-${lip},.009)*falloff(h,.94);
 float cheek=mask*falloff(ab-.046,.022)*falloff(y-.081,.021);
 float brow=mask*falloff(y-.137,.011)*falloff(ab-.032,.031);
 float inner=1.-smoothstep(.011,.045,ab);
 float orbit=mask*falloff(ab-${cx},.019)*falloff(y-${eye},.0098);
 float lid=mask*falloff(ab-${cx},.023)*falloff(y-${eye},.0072);
 float rise=${archer?'(x>0.?1.23:.38)*':''}.0087*corners+.0033*cheek;
 p+=expression.x*vec3(-sign(x)*.00265*brow*inner,(.005-.015*inner)*brow+.0021*cheek,.0039*brow*inner+.002*cheek);
 p+=expression.y*vec3(0.,-(y-${eye})*.79*orbit-.0013*lid,.0029*lid+.0014*cheek);
 p+=expression.z*vec3(sign(x)*.002*corners,rise,.00255*cheek+.0017*corners);
 p+=expression.w*vec3(.0036*sign(x)*mouth,-.0118*jaw+.0056*mouth*tanh((y-${lip})*440.),-.0045*chin-.0047*mouth+.0012*corners);
 ${dialogue?`
 // The centre of each eye leads the lids, then disappears under a blink.
 float pupil=orbit*falloff(ab-${cx},.013)*(1.-expression.y);
 p.xy+=focusAndLips.xy*vec2(.0038,.0023)*pupil;
 // Pull the lip corners apart or bring the lips forward on a round sound.
 p.x+=sign(x)*.0042*corners*focusAndLips.z;
 p.z+=.0048*mouth*max(0.,-focusAndLips.z);`:''}
 return p;
}
`;
 const fragment=header+`
vec3 expressionInk(vec3 ink,vec3 rest){
 float x=rest.x-${centre.toFixed(5)},y=rest.y;
 float aa=clamp(fwidth(y)*.8,.00054,.0027);
 if(rest.z<.038)return ink;
 const vec3 pen=vec3(.116,.043,.056);
 float h=x/${width},u=abs(h);
 float dy=y-(${lip}-.00185*h*h);
 float gap=(.0018+.0039*expression.w)*pow(max(0.,1.-h*h),.72);
 float opening=(1.-smoothstep(gap-aa*.7,gap+.72*aa,abs(dy)))*(1.-smoothstep(.89,1.025,u));
 vec3 inner=mix(vec3(.136,.043,.052),vec3(.34,.083,.086),smoothstep(0.,.004,-dy));
 float teeth=smoothstep(.0001,.0018,dy)*(1.-smoothstep(.003,.0045,dy))*(1.-smoothstep(.58,.86,u));
 inner=mix(inner,vec3(.993,.813,.599),.92*teeth);
 ${archer?`
 // Close the painted grin as Ivo takes aim.
 float grip=y-.046-.004*h-.0025*h*h;
 float press=1.-smoothstep(.005,.011,abs(grip));
 float focus=smoothstep(.2,1.,expression.x)*press*(1.-smoothstep(.96,1.2,u));
 vec3 lips=mix(vec3(.863,.51,.315),vec3(.558,.248,.179),1.-smoothstep(0.,.008,abs(grip)));
 lips=mix(lips,pen,1.-smoothstep(.0013,.0033+aa,abs(grip)));
 ink=mix(ink,lips,focus);`:''}
 ink=mix(ink,inner,opening*smoothstep(.04,.36,expression.w));
 float offset=(abs(rest.x)-${cx})/.024;
 float v=y-${eye}-.0016*offset;
 float almond=1.-min(1.,offset*offset);
 float coverage=smoothstep(.39,.95,expression.y)*(1.-smoothstep(.86,1.23,abs(offset)))*
   (1.-smoothstep(.007*almond+.0017,.011*almond+.0055,abs(v)));
 vec3 skin=mix(vec3(${lid[0]}),vec3(${lid[1]}),smoothstep(-.004,.004,-v));
 skin+=.044*cos(v*703.+x*230.);
 float line=(1.-smoothstep(.00072,.00155+aa,abs(v+.0041*almond)))*smoothstep(0.,.24,almond);
 return mix(ink,mix(skin,pen,line),coverage);
}
`;
 return {vertex,fragment};
}

// Give one sculpted head its own copy of the face program. The returned
// weights are the brow, lid, smile and jaw channels sampled by the shader.
export function fitFace(actor,paint,profile,closeGrin=false,copy=false){
 const head=actor.neck?.children.find(part=>part.isMesh&&
  part.geometry.attributes.surface?.array.some(tag=>(tag&127)===profile.tag));
 if(!head?.material?.isShaderMaterial||head.material.uniforms?.expression)return null;
 const {vertex,fragment}=shaders(profile,closeGrin);
 const base=head.material;
 // Mara shares the stage material. The companions already own their face
 // materials, including the async texture loader and disposal callback.
 // A finished figure may share both with its neighbours, so it asks for a copy.
 const material=copy||base===paint?new ShaderMaterial({side:base.side,uniforms:{...base.uniforms}}):base;
 if(material!==base&&copy){
  Object.assign(material,{defines:{...base.defines},transparent:base.transparent,
   depthWrite:base.depthWrite,userData:base.userData});
  if(Object.hasOwn(base,'onBeforeRender'))material.onBeforeRender=(...v)=>base.onBeforeRender(...v);
 }
 material.vertexShader=vertex+base.vertexShader;
 material.fragmentShader=fragment+base.fragmentShader;
 const weights=new Vector4(0,0,0,0);
 material.uniforms.expression={value:weights};
 if(profile.dialogue){
  weights.focusAndLips=new Vector3();
  material.uniforms.focusAndLips={value:weights.focusAndLips};
 }
 material.needsUpdate=true;
 head.material=material;
 actor.face=weights;
 return weights;
}

export function fitExpression(actor,paint){
 const id=actor?.id;
 if(!Object.hasOwn(profiles,id)||actor.expression)return false;
 const weights=fitFace(actor,paint,profiles[id],id==='archer');
 if(!weights)return false;
 actor.expression=(event,t,time,options)=>expressionAt(weights,id,event,t,time,options);
 return true;
}
