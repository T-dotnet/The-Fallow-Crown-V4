// Weight for every action, laid over the game's own effects: sparks that fall
// and skip, a ring of dust, chips of the floor, a flash, and gold for mending.
// One batch, moved in its shader, and a pure function of the clip.
import {InstancedBufferGeometry,InstancedBufferAttribute,Float32BufferAttribute,Mesh,ShaderMaterial,CustomBlending,OneFactor,OneMinusSrcAlphaFactor,AddEquation} from '../../../shrine/vendor/three.module.min.js';
import {rng} from '../../../shrine/forge.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {noise} from '../matter.mjs';
import {impact} from '../motion.mjs';
const most=10;
const colours={fire:[1,.36,.06],ice:[.42,.82,1],storm:[.70,.58,1],light:[1,.82,.40],earth:[.92,.62,.28],physical:[1,.70,.34],basic:[1,.70,.34],mend:[1,.80,.34]};
const elements={ember:'fire',torch:'fire',burn:'fire',gust:'fire',dive:'fire',peck:'fire',hatch:'fire',rebirth:'fire',frost:'ice',thaw:'ice',storm:'storm',pin:'storm',surge:'ice',slam:'earth',shatter:'fire'};
// Kinds: 0 spark, 1 dust, 2 ring, 3 flash, 4 chip, 5 mote.
const recipe=[[0,26],[1,9],[2,1],[3,1],[4,9],[5,14]];
export function blows(art,board){
 const r=rng(77123),few=mobileDisplay()?.5:1,seed=[],slot=[];
 for(let i=0;i<most;i++)for(const [kind,n] of recipe)for(let k=0;k<Math.max(1,Math.round(n*few));k++){seed.push(r(),r(),r(),r());slot.push(i,kind)}
 const g=new InstancedBufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
 g.setAttribute('seed',new InstancedBufferAttribute(new Float32Array(seed),4));
 g.setAttribute('slot',new InstancedBufferAttribute(new Float32Array(slot),2));g.instanceCount=seed.length/4;
 const at={value:new Float32Array(most*4)},force={value:new Float32Array(most)},u={at,force,now:{value:0},tone:{value:[1,.7,.3]},push:{value:[0,0,0]},mode:{value:0}};
 const mesh=new Mesh(g,new ShaderMaterial({transparent:true,depthWrite:false,blending:CustomBlending,blendEquation:AddEquation,blendSrc:OneFactor,blendDst:OneMinusSrcAlphaFactor,uniforms:u,
  vertexShader:`attribute vec4 seed;attribute vec2 slot;uniform vec4 at[${most}];uniform float force[${most}];uniform float now,mode;uniform vec3 push,tone;
   varying vec2 v;varying vec4 ink;varying float kind,life;varying vec3 grain;
   void main(){
    int i=int(slot.x+.5);kind=slot.y;v=position.xy;grain=seed.xyz*9.;
    float power=force[i],t=now-at[i].w,a=seed.x*6.2832;vec3 o=at[i].xyz,p=o;vec2 size=vec2(0.);ink=vec4(0.);
    vec3 ring=vec3(cos(a),0.,sin(a));bool walk=mode>1.5,heal=mode>.5&&mode<1.5;
    float span=kind<.5?.85:kind<1.5?1.05:kind<2.5?.46:kind<3.5?.17:kind<4.5?.80:1.3;
    if(kind>4.5)t-=.30*seed.w;
    life=t/span;
    bool use=power>0.&&life>0.&&life<1.&&(walk?kind>.5&&kind<1.5&&seed.w<.6:heal?kind>4.5||kind>1.5&&kind<3.5:kind<4.5);
    vec4 e=vec4(0.);
    if(use){
     if(kind<.5||kind>3.5&&kind<4.5){
      bool chip=kind>3.5;float go=(chip?1.5:2.6)*(.35+.65*seed.z)*(.7+.5*power),lift=(chip?2.3:3.0)*(.35+.65*seed.y);
      vec3 out_=ring*go+push*go*1.1;float grav=7.6,fall=2.*(lift)/grav,h=.78;
      // Up, down to the floor, then one low skip.
      float land=(lift+sqrt(lift*lift+2.*grav*h))/grav;
      float s=min(t,land),y=h+lift*s-.5*grav*s*s;
      if(t>land){float q=t-land,up=lift*.34;y=max(0.,up*q-.5*grav*q*q);}
      float drag=1.-exp(-1.9*t);
      p=o-push*.62+out_*drag/1.9+vec3(0.,y+.03,0.);
      float vy=t<land?lift-grav*t:0.;vec3 vel=out_*exp(-1.9*t)+vec3(0.,vy,0.);
      e=viewMatrix*vec4(p,1.);vec2 dir=(viewMatrix*vec4(vel,0.)).xy;float l=length(dir);dir=l>.01?dir/l:vec2(1.,0.);
      if(chip){float w=t*9.*(seed.w-.5)+a;dir=vec2(cos(w),sin(w));size=vec2(.022,.015)*(.5+seed.w);ink=vec4(vec3(.40,.35,.30)*(.5+.8*seed.y),1.)*(1.-smoothstep(.75,1.,life));}
      else{size=vec2(.030+.030*l,.0155)*(1.-.55*life)*(.7+.6*power);ink=vec4(mix(vec3(1.,.95,.78),tone,smoothstep(0.,.45,life))*1.5*(1.-smoothstep(.55,1.,life)),.0);}
      e.xy+=dir*position.x*size.x+vec2(-dir.y,dir.x)*position.y*size.y;
     }else if(kind<1.5){
      float d=(walk?.12:.62)*(1.-exp(-4.*t))*(.5+.6*seed.z);
      p=o+ring*d+vec3(0.,.05+(walk?.10:.30)*life*(.4+seed.y),0.);e=viewMatrix*vec4(p,1.);
      e.xy+=position.xy*(walk?.05+.10*life:.13+.30*life)*(.7+.6*seed.w);
      ink=vec4(mix(vec3(.55,.50,.47),tone,walk?0.:.16*(1.-life)),1.)*((walk?.20:.26)*smoothstep(0.,.10,life)*(1.-life)*(1.-life)*power);
     }else if(kind<2.5){
      float w=(heal?.62:.95)*(1.-pow(1.-life,3.))*(.7+.4*power)+.05;
      e=viewMatrix*vec4(o+vec3(position.x*w,.035,position.y*w),1.);ink=vec4(tone,0.)*(1.-life)*(1.-life)*(heal?.9:1.25);
     }else if(kind<3.5){
      e=viewMatrix*vec4(o-push*.5+vec3(0.,.78,0.),1.);e.z+=.6;e.xy+=position.xy*(.34+.5*life)*(.65+.5*power);ink=vec4(mix(vec3(1.),tone,.35+.65*life),0.)*(1.-life)*(heal?.35:.85);
     }else{
      p=o+ring*(.12+.26*seed.z)*(1.-.45*life)+vec3(.05*sin(t*5.+a),.05+1.25*life*(.5+.6*seed.y),0.);e=viewMatrix*vec4(p,1.);
      e.xy+=position.xy*(.030+.034*seed.w)*(1.-.4*life);ink=vec4(tone*1.3,0.)*smoothstep(0.,.15,life)*(1.-smoothstep(.6,1.,life));
     }
    }
    gl_Position=use?projectionMatrix*e:vec4(2.,2.,2.,1.);
   }`,
  fragmentShader:noise+`varying vec2 v;varying vec4 ink;varying float kind,life;varying vec3 grain;
   void main(){
    float d=length(v),m;
    if(kind<.5)m=(1.-smoothstep(.2,1.,abs(v.y)))*(1.-smoothstep(.3,1.,abs(v.x)));
    else if(kind<1.5)m=(1.-smoothstep(.1,1.,d))*smoothstep(.20,.62,mFbm(vec3(v*1.5,life*.8)+grain))*1.7;
    else if(kind<2.5){float w=.05+.13*(1.-life);m=smoothstep(1.-w*2.,1.-w,d)*(1.-smoothstep(1.-w*.5,1.,d))*(.45+.8*mNoise(vec3(v*6.,2.)));}
    else if(kind<3.5){float s=abs(v.x*v.y);m=(1.-smoothstep(0.,1.,d))*(.55*(1.-smoothstep(0.,.6,d))+.9*(1.-smoothstep(0.,.018,s)));}
    else if(kind<4.5)m=step(abs(v.x)+abs(v.y)*.7,1.);
    else m=pow(1.-min(1.,d),1.5)*1.6;
    gl_FragColor=ink*min(m,1.6);
   }`}));
 mesh.name='Diorama · Blows';mesh.frustumCulled=false;mesh.renderOrder=9;mesh.visible=false;art.hidden.add(mesh);
 const point=id=>{try{return board.point(id)}catch{return null}};
 function tick(clip,reduce){
  const e=clip?.event;mesh.visible=false;if(!e||reduce)return null;
  const t=clip.progress;let spots=[],mode=0;
  if(e.kind==='move'){
   mode=2;const path=e.path||e.tiles||[],n=path.length;
   spots=path.slice(0,most).map((id,i)=>({p:point(id),w:.04+1.02*i/Math.max(1,n),k:.8}));u.now.value=t*1.15;
  }else{
   const hits=(e.hits||[]).filter(h=>h.damage||h.guarded),heal=hits.length>0&&hits.every(h=>h.damage<0);mode=heal?1:0;
   spots=hits.slice(0,most).map(h=>({p:point(h.at),w:0,k:Math.min(1.5,.55+Math.abs(h.damage||2)/13)}));
   if(!spots.length&&['shatter','hatch','rebirth'].includes(e.kind))spots=[{p:point(e.to||e.from),w:0,k:1.4}];
   u.now.value=(t-impact)*1.9;
   if(u.now.value<=0)return null;
  }
  spots=spots.filter(s=>s.p);if(!spots.length)return null;
  force.value.fill(0);spots.forEach((s,i)=>{at.value.set([s.p[0],s.p[1]+.02,s.p[2],s.w],i*4);force.value[i]=s.k});
  // The metal flash reads separately from the element on the incoming blow.
  const caught=e.hits?.some(h=>h.reaction==='Parry');
  const first=caught?'ice':e.hits?.find(h=>h.element)?.element;
  u.tone.value=colours[mode===1?'mend':first&&first!=='basic'?first:e.element&&colours[e.element]&&e.element!=='basic'?e.element:elements[e.order]||elements[e.kind]||'physical']||colours.physical;
  const a=point(e.from),b=spots[0].p;let push=[0,0,0];if(a&&b&&mode===0){const x=b[0]-a[0],z=b[2]-a[2],l=Math.hypot(x,z);if(l>.1)push=[x/l*.62,0,z/l*.62]}
  u.push.value=push;u.mode.value=mode;mesh.visible=true;
  const k=mode===0?Math.max(0,1-u.now.value/.34)**2:0;
  return k?{p:spots[0].p,k:k*spots[0].k,tone:u.tone.value}:null;
 }
 return {tick,dispose(){mesh.removeFromParent();g.dispose();mesh.material.dispose()}};
}
