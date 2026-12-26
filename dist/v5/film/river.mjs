// Moving current for the film sets. The same phase function that displaces
// the mesh positions the hull, its flotsam and both sides of the waterline.
import * as T from '../../shrine/vendor/three.module.min.js';
import {sin,cos} from '../../shrine/forge.mjs';

export function river(scene,{size=72,storm=false,ice=false}={}){
 const clock={value:0},strength=storm?.112:.034;
 const hull={value:new T.Vector4()},yaw={value:0};
 const material=new T.ShaderMaterial({uniforms:{clock,hull,yaw,swell:{value:strength},storm:{value:+storm},ice:{value:+ice}},
  side:T.DoubleSide,vertexShader:`
   uniform float clock,swell;
   varying vec3 p;
   void main(){
    p=position;
    p.y+=swell*(sin(p.z*3.6-clock*2.3+p.x*.6)+.62*cos(p.x*2.47+clock*1.99+p.z*1.64));
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }
  `,fragmentShader:`
   uniform float clock,storm,ice;
   uniform vec4 hull;
   uniform float yaw;
   varying vec3 p;
   float hash(vec2 a){
    vec3 k=fract(a.xyx*vec3(.1031,.1195,.0973));
    k+=dot(k,k.yzx+31.32);return fract((k.x+k.y)*k.z);
   }
   float wash(vec2 p){
    vec2 i=floor(p),u=fract(p);
    u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1.,0)),u.x),mix(hash(i+vec2(0.,1)),hash(i+1.),u.x),u.y);
   }
   void main(){
    vec2 q=p.xz;
    float time=clock*mix(.46,1.13,storm);
    vec2 st=q*vec2(1.65,3.8)-vec2(.3,1.8)*time;
    float broad=wash(st*.252+vec2(0.,time*.34));
    float streak=wash(st*vec2(.6,2.)+broad*2.5);
    float s=sin(13.*q.y-3.67*time+5.42*broad+.72*sin(4.*q.x)+3.11*streak);
    float edge=1.-smoothstep(.012,.021+min(.92,fwidth(s)),abs(s));
    vec3 ink=mix(vec3(.027,.15,.187),vec3(.034,.067,.115),storm);
    vec3 colour=mix(ink,mix(vec3(.086,.396,.432),vec3(.153,.35,.411),storm),broad+.17*streak);
    vec3 mirror=mix(vec3(1.,.587,.234),vec3(.371,.564,.724),storm);
    float ray=exp(-abs(q.x+1.92+.23*q.y+1.36*streak-.42)*.96);
    float foam=smoothstep(.68,.903,streak+storm*.056);
    colour+=vec3(.465,.612,.596)*foam*(.55+.32*storm);
    colour+=edge*mix(vec3(.135,.294,.332),mirror,.5)*(.13+streak*.58);
    colour+=mirror*ray*(.263+.96*foam+.67*edge)*smoothstep(.26,.76,streak)*(.89-storm*.44);
    if(hull.z>0.){
     vec2 local=q-hull.xy;
     vec2 bow=abs(mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*local)-hull.zw;
     float bank=length(max(bow,0.))+min(max(bow.x,bow.y),0.);
     colour*=.459+.541*smoothstep(-.06,.449,bank);
     float wake=sin(28.*bank+.95*time+6.*streak)*.5+.5;
     colour+=vec3(.47,.637,.697)*exp(-abs(bank)*4.3)*wake*(.13+.92*streak);
     colour+=vec3(.41,.72,.83)*foam*exp(-abs(bank-.131)*3.);
    }
    colour+=storm*exp(-abs(abs(q.x)-1.818+.205*streak)*3.3)*vec3(.624,.288,.091)*streak;
    colour=mix(colour,vec3(.64,.775,.838),ice*.29);
    colour=mix(colour,mix(vec3(.811,.61,.412),vec3(.109,.144,.183),storm),smoothstep(11.,44.,length(q))*.68);
    float farBank=1.-smoothstep(48.,86.,length(q));
    gl_FragColor=vec4(colour*(.952+.086*hash(floor(q*147.))),farBank);
   }`});
 if(size>100)material.transparent=true;
 const grid=new T.PlaneGeometry(size,size,150,120).rotateX(-Math.PI/2);
 if(size>100){
  // Put most samples under the lens and spread the last few towards infinity.
  const p=grid.attributes.position;
  const near=v=>v*(.193+.807*(2*v/size)**4);
  for(let j=0;j<p.count;j++)p.setXYZ(j,near(p.getX(j)),0,near(p.getZ(j)));
 }
 const water=new T.Mesh(grid,material);
 water.name='The current';scene.add(water);
 const height=(x,z,t)=>strength*(sin(z*3.6-t*2.3+x*.6)+.62*cos(x*2.47+t*1.99+z*1.64));
 function float(model,x,z,t,yaw,beam,length,lift=0){
  const a=sin(yaw),b=cos(yaw);
  const sample=(u,v)=>height(x+u*b+v*a,z-u*a+v*b,t);
  const left=sample(-beam/2,0),right=sample(beam/2,0);
  const fore=sample(0,-length/2),aft=sample(0,length/2);
  model.position.set(x,(fore+aft+left+right)*.25+lift,z);
  model.rotation.set(Math.atan2(fore-aft,length),yaw,Math.atan2(right-left,beam),'YXZ');
 }
 function wake(model,beam,length){
  hull.value.set(model.position.x,model.position.z,beam*.5,length*.5);
  yaw.value=model.rotation.y;
 }
 return {water,height,float,wake,step(t){clock.value=t}};
}
