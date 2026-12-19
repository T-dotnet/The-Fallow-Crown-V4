// A cut to the quarry itself. These are the carved houses of the Seventh
// Tooth, seen at street level from the crane below the eastern chapel.
import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,group,shift,sin,smooth,mix,clamp,PI,zero,CLOTH,METAL,WOOD,SKIN,GLOW,brass,gilt} from '../shrine/forge.mjs';
import {district} from '../shrine/foreshore-quarry-district.mjs';
import {weather} from '../shrine/foreshore-quarry-weather.mjs';
import {quarryPaint} from '../shrine/foreshore-quarry-light.mjs';

const quarry=[0,3.396,.536];
const timing=([x,y,z])=>clamp(.085+.052*Math.hypot(x*1.4,(y-3.4)*1.7,z-.55)+.027*sin(4*x+z),.072,.84);

// One contiguous strip of luminous triangles per window or street lamp.
// Write only its own pigment. Stone, glass and shutters stay on the same
// mesh, so the mullions remain in front of the new light at every angle.
function panes(mesh,origin){
 const {position,surface,pigment}=mesh.geometry.attributes;
 const panes=[];
 pigment.setUsage(T.DynamicDrawUsage);
 for(let i=0;i<surface.count;){
  if(surface.getX(i)!==GLOW){
   // Cobalt shadows on the chalk before the neighbours wake up.
   pigment.setXYZ(i,pigment.getX(i)*.39,pigment.getY(i)*.48,pigment.getZ(i)*.694);
   i++;continue;
  }
  const start=i,lo=[Infinity,Infinity,Infinity],hi=lo.map(n=>-n);
  while(i<surface.count&&surface.getX(i)===GLOW){
   for(let j=0;j<3;j++){
    const q=position.array[i*3+j]+origin[j];
    lo[j]=Math.min(lo[j],q);hi[j]=Math.max(hi[j],q);
   }
   i++;
  }
  const point=lo.map((n,j)=>(n+hi[j])*.5);
  const original=pigment.array.slice(start*3,i*3);
  panes.push({point,at:timing(point),start:start*3,original,previous:-1});
 }
 const update=t=>{
  let changed=false;
  for(const pane of panes){
   const {at,original,start}=pane;
   const k=smooth(at,at+.074,t);
   if(k===pane.previous)continue;
   pane.previous=k;
   const warmth=1.27+.66*sin(PI*k);
   for(let j=0;j<original.length;j++)pigment.array[start+j]=mix([.031,.063,.11][j%3],original[j]*warmth,k);
   pigment.addUpdateRange(start,original.length);
   changed=true;
  }
  if(changed)pigment.needsUpdate=true;
 };
 return {panes,update};
}

// The halos share a single depth-tested draw. Their centres come from
// the actual arches, never from a projected card or screen coordinate.
function halos(parent,all,size){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(all.flatMap(({point})=>point),3));
 geo.setAttribute('ignition',new T.Float32BufferAttribute(all.map(o=>o.at),1));
 const progress={value:0},width={value:1};
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{progress,width,pixels:size},
  vertexShader:`
   attribute float ignition;
   uniform float progress,width;
   uniform vec2 pixels;
   varying float power;
   void main(){
    vec4 pos=modelViewMatrix*vec4(position,1.);
    pos.z+=.078;
    float lit=smoothstep(ignition,ignition+.074,progress);
    power=lit*(1.-.51*smoothstep(ignition+.086,ignition+.19,progress));
    gl_Position=projectionMatrix*pos;
    gl_PointSize=clamp(.64*pixels.x/width,4.,182.);
   }
  `,
  fragmentShader:`
   varying float power;
   void main(){
    vec2 p=2.*gl_PointCoord-1.;
    float q=dot(p,p);
    vec3 c=vec3(1.,.415,.117)*exp(-5.73*q)+vec3(.84,.651,.173)*exp(-38.*q);
    gl_FragColor=vec4(c,power*.541);
   }
  `
 });
 const glow=new T.Points(geo,material);
 glow.renderOrder=11;glow.name='Replies in the dark';glow.frustumCulled=false;
 parent.add(glow);
 return (t,span)=>{progress.value=t;width.value=span};
}

// Residents lift a taper to the sill, lean over the flame, then let
// their arm drop. Shoulder and lantern share a pivot at the sleeve.
function tender(art,parent,point,colour,yaw){
 const base=group(parent,point),body=new Forge(),wool='41222c';
 base.name='Lamplighter';base.rotation.y=yaw;
 for(const s of [-1,1])body.rod([s*.033,0,.00],[s*.026,.181,0],.018,.026,wool,CLOTH,7);
 body.lathe(zero,[[.088,.071,.061],[.189,.047,.044],[.262,.061,.041],[.288,.038]],colour,CLOTH,10);
 body.lathe(zero,[[.174,.051,.05],[.186,.051,.05]],brass,METAL,9);
 body.oval([0,.316,.009],[.037,.048,.044],'c18060',SKIN,10,6);
 body.oval([0,.338,-.003],[.046,.037,.056],wool,CLOTH,9,6);
 body.rod([-.052,.256,0],[-.082,.167,.052],.022,.018,colour,CLOTH,8);
 body.bake(base,art.paint);
 const arm=group(base,[.053,.261,0]),sleeve=new Forge();
 sleeve.rod(zero,[.022,.014,.078],.025,.021,colour,CLOTH,8);
 sleeve.rod([.022,.014,.078],[.01,.078,.156],.021,.015,colour,CLOTH,7);
 sleeve.oval([.01,.078,.156],[.016,.019,.021],'c18060',SKIN,8,4);
 sleeve.bake(arm,art.paint);
 const taper=group(arm,[.01,.078,.156]),wax=new Forge();
 wax.rod([0,-.033,0],[0,.079,0],.008,.007,'f9dca4',WOOD,8);
 wax.rod([0,.008,0],[0,.021,0],.021,.022,gilt,METAL,10);
 wax.oval([0,.104,0],[.012,.029,.012],'ffad24',GLOW,8,4);
 wax.oval([0,.096,.004],[.009,.017,.009],'fffaac',GLOW,7,4);
 wax.bake(taper,art.paint);
 const at=timing(point);
 return (t,time)=>{
  const lift=smooth(at-.099,at+.018,t)*(1-smooth(at+.103,at+.315,t));
  base.rotation.x=.066*lift;
  arm.rotation.x=.834-1.076*lift;
  taper.rotation.x=-arm.rotation.x-base.rotation.x+.048*sin(7.17*time+yaw);
 };
}

export function lampDistrict(art){
 const root=group(art.solids),sky=group(art.hidden),paint=quarryPaint(art);
 root.name='The lamp district · the chalk basin';
 const town=group(root,[-9.878,0,-9.402]);
 const wards=district(town,paint),clusters=[];
 for(const [i,{mesh}] of wards.entries()){
  // Keep the upper chapel, winding road and lower yard. The western
  // watch and cutting floor lie outside the lens in this street view.
  if(i<3){town.remove(mesh);mesh.geometry.dispose();continue}
  const offset=town.position.clone().add(mesh.position).toArray();
  clusters.push(panes(mesh,offset));
 }
 const lights=clusters.flatMap(c=>c.panes);
 const glint=halos(sky,lights,art.u.viewport);
 const air=weather({...art,hidden:sky},paint);
 const locals=[
  tender(art,root,[-.132,3.044,.625],'bc471b',PI-.17),
  tender(art,root,[-1.357,3.044,.554],'147075',PI-.21),
  tender(art,root,[1.053,3.044,.561],'772144',PI-.167),
  tender(art,root,[.702,3.476,-2.028],'775428',PI+.24),
  tender(art,root,[.641,3.801,-4.166],'813323',PI+.166)
 ];
 function update(time,t,view,reduce){
  const {u}=art;
  u.climate.value=6;u.night.value=.64;u.veil.value=.034;u.tide.value=0;u.sea.value=.022;
  u.wake.value.set(-50,-50);
  u.horizon.value.set(.13,.18,.29);u.deepTint.value.set(.014,.054,.112);u.shoalTint.value.set(.049,.243,.284);
  u.flame.value.set(...shift(quarry,0,0,.14));u.beacon.value=.08+smooth(.08,.21,t)*.83;
  for(const cluster of clusters)cluster.update(t);
  for(const local of locals)local(t,time);
  glint(t,view.span);air(time,reduce,{});
 }
 return {anchors:{quarry},root,sky,update,lights};
}
