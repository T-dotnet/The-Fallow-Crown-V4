// One continuous sleeve of skin from scapula to pastern. The support foot
// is an input, never the end of a chain of rotations. The elbow trails
// the wrist, the stifle leads the hock and the metatarsus turns forward.
import {direct} from '../../v2/glassfen/foes-craft.mjs';
import {Mesh,BufferGeometry,Float32BufferAttribute,DynamicDrawUsage,Sphere,Vector3,Quaternion,Matrix4} from '../../shrine/vendor/three.module.min.js';
import {PI,TAU,shift,sin,cos,mix,blend,tint,smooth,clamp,FUR,METAL,LEATHER,rng} from '../../shrine/forge.mjs';

// bone coordinate, half width, fore-aft depth, inset, shift toward muzzle.
// Rows above the joint follow the shoulder blade / pelvis into the trunk.
const front=[
 [-.8,.01,.021,.077,-.094],[-.73,.043,.081,.069,-.077],[-.53,.073,.122,.049,-.046],
 [-.31,.09,.145,.027,-.018],[-.09,.097,.147,.014,.006],[.14,.091,.138,.008,.004],
 [.35,.083,.122,.002,-.003],[.6,.074,.105,0,-.003],[.78,.064,.086,0,-.004],
 [.92,.058,.07,0,-.007],[1.03,.055,.064,0,-.007],[1.14,.053,.064,0,-.005],
 [1.31,.049,.056,0,-.004],[1.53,.043,.048,0,0],[1.74,.039,.042,0,.002],
 [1.9,.042,.044,0,0],[2.02,.042,.048,0,-.004],[2.18,.04,.044,0,-.002],
 [2.47,.039,.042,0,0],[2.75,.044,.047,0,.002],[3,.047,.051,0,.002],[3.16,.032,.038,0,.004]
];
const rear=[
 [-.65,.025,.045,.069,.01],[-.57,.056,.093,.046,.005],[-.43,.084,.133,.028,.002],
 [-.2,.104,.148,.012,-.007],[.04,.111,.166,.004,-.006],[.28,.116,.173,0,-.025],
 [.46,.115,.167,0,-.032],[.66,.099,.146,0,-.03],[.82,.084,.12,0,-.025],
 [.95,.07,.096,0,-.018],[1.08,.065,.083,0,-.014],[1.24,.06,.072,0,-.009],
 [1.43,.054,.068,0,-.002],[1.64,.047,.062,0,.001],[1.84,.043,.056,0,-.004],
 [1.96,.044,.055,0,-.01],[2.07,.042,.051,0,-.009],[2.22,.038,.043,0,-.002],
 [2.46,.035,.037,0,.001],[2.75,.039,.042,0,.002],[3,.046,.049,0,.003],[3.16,.032,.038,0,.004]
];

export function sleeve(parent,material,side,fore,p,small,{width=1,depth=width,height=1,plantigrade=false}={}){
 const rows=fore?front:rear,n=small?12:20,indices=[],coords=[],pigment=[],uv=[],tag=[];
 const trim=[],tufts=[];
 const geometry=new BufferGeometry(),mesh=new Mesh(geometry,material);
 mesh.name=fore?'Scapula to wrist':'Stifle to hock';
 parent.add(mesh);
 for(let j=0;j<rows.length;j++){
  const [t,w,d,inset,z]=rows[j];
  for(let i=0;i<n;i++){
   const a=TAU*i/n,u=sin(a),v=cos(a);
   const k=j*n+i,b=j*n+(i+1)%n;
   if(j)indices.push(k,b,b-n,k,b-n,k-n);
   const muscle=1+.041*cos(3*a+t*.81)*smooth(1.9,.14,t);
   coords.push((u*w*muscle-side*inset)*width,(v*d*muscle+z)*depth);
   const back=smooth(-.48,.83,-v),low=smooth(.32,1.62,t+back*.23+.175*sin(7*a+t));
   const dark=blend(p.coat,p.light,.37+.21*cos(3*a+.8*t)+.21*back+.13*sin(7*a+1.38*t));
   const c=blend(dark,blend(p.leg,p.pale,.5*back+.33*smooth(1.5,3,t)),low);
   pigment.push(...tint(c,(.82+.18*u*side)*(.96+.07*sin(a*8+.44*t))));
   uv.push(u*1.69+.45*sin(6*a+t),14.69+.86*t);tag.push(p.surface??FUR);
  }
 }
 for(const [j,dir] of [[0,1],[(rows.length-1)*n,-1]])for(let i=1;i<n-1;i++){
  indices.push(j,j+i+(dir<0?1:0),j+i+(dir>0?1:0));
 }
 // Separate loose hairs share the moving rings. Keep a slightly
 // irregular outline on the trailing edge of the elbow and breeches.
 const random=rng(fore?619:830);
 const count=p.surface?0:small?12:32;
 for(let j=0;j<count;j++){
  const row=Math.floor(random(3,fore?11:12)),i=Math.round(random(.155,.537)*n);
  const id=row*n+(side>0?i:n-i)%n,a=TAU*id/n;
  const w=random(.009,.023),d=random(.004,.014),l=random(.027,.059);
  const k=tag.length,shade=pigment.slice(3*id,3*id+3);
  const edge=sin(a),z=cos(a);
  for(const [across,out,down] of [[-w,-.006,0],[w,-.006,0],[0,d*.83,l*.39],[0,d,l]]){
   tufts.push([id,tag.length,z*across+edge*out,down,-edge*across+z*out-.28*down]);
   pigment.push(...tint(shade,.85+down/l*.23));tag.push(FUR);uv.push(.074*across/w,11+1.41*down);
  }
  indices.push(k,k+2,k+1,k,k+3,k+2,k+1,k+2,k+3);
 }
 if(fore&&p.strap){
  // Two piping edges and the dyed band have independent surface tags.
  const band=[[0,.001],[.07,.011],[.2,.011],[.28,.008],[.73,.008],[.8,.011],[.93,.011],[1,.002]];
  for(let j=1;j<band.length;j++){
   const rim=j!==4,k=tag.length;
   for(const [t,pad] of band.slice(j-1,j+1))for(let i=0;i<n;i++){
    const a=i*TAU/n;
    trim.push([14*n+i,tag.length,pad*sin(a),pad*cos(a),t]);
    tag.push(rim?METAL:LEATHER);uv.push(0,0);
    pigment.push(...tint(rim?p.metal:p.strap,j===3||j===7?.61:j===2||j===6?1.2:.95));
   }
   for(let i=0;i<n;i++){
    const v=k+i,b=k+(i+1)%n;
    indices.push(v,b+n,b,v,v+n,b+n);
   }
  }
 }
 geometry.setIndex(indices);
 for(const [key,size,data] of [['pigment',3,pigment],['uv',2,uv],['surface',1,tag]])
  geometry.setAttribute(key,new Float32BufferAttribute(data,size));
 const pos=new Float32BufferAttribute(new Float32Array(tag.length*3),3);
 geometry.setAttribute('position',pos.setUsage(DynamicDrawUsage));
 geometry.setAttribute('normal',new Float32BufferAttribute(new Float32Array(pos.count*3),3).setUsage(DynamicDrawUsage));
 geometry.boundingSphere=new Sphere(new Vector3(0,-.21,0),1.18);
 return (a,b,lift=0)=>{
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
  const load=clamp((.557*height+y)/(.264*height));
  const h=plantigrade?.833:fore?.805:.66;
  const knee=(fore?.465:.445)-.044*load;
  const dz=(fore?-.048-.1*load:.078+.024*load)*(plantigrade?.54:1);
  const heel=(plantigrade?-.022:fore?-.012-.068*lift:-.054-.043*load)*depth;
  const legZ=[0,z*knee+dz*depth,z+heel,z];
  const legY=[0,knee*y,h*y,y];
  mesh.position.set(...a);
  for(let j=0;j<rows.length;j++){
   const t=rows[j][0],bone=clamp(Math.floor(t),0,2),u=t-bone;
   const oy=t<0?-t*.243*height:mix(legY[bone],legY[bone+1],u);
   const ox=x*clamp(oy/Math.min(y,-.025));
   // Round both bends by blending the adjacent tangents at the joint.
   let oz=t<0?0:mix(legZ[bone],legZ[bone+1],u);
   for(let k=1;k<=2;k++){
    const w=k===1?.36:.28;
    const curve=Math.max(0,w-Math.abs(t-k));
    oz+=curve*curve/(4*w)*(legZ[k-1]-2*legZ[k]+legZ[k+1]);
   }
   for(let i=0;i<n;i++){
    const k=j*n+i;
    pos.setXYZ(k,ox+coords[2*k],oy,oz+coords[2*k+1]);
   }
  }
  for(const [id,k,dx,dy,dz] of tufts)pos.setXYZ(k,pos.getX(id)+dx,pos.getY(id)-dy,pos.getZ(id)+dz);
  for(const [id,k,dx,dz,t] of trim){
   const b=id+2*n;
   pos.setXYZ(k,mix(pos.getX(id),pos.getX(b),t)+dx,mix(pos.getY(id),pos.getY(b),t),mix(pos.getZ(id),pos.getZ(b),t)+dz);
  }
  pos.needsUpdate=true;
  geometry.computeVertexNormals();
 };
}

// Keep the campaign's four original tracks, including the diagonal travel
// phase and terrain offset. Fit the visible leg between its own two sockets.
// The old pivots remain usable by the charge, blink and collapse tracks.
export function fitStride(a,p,small,{rise=.075,stance=.165,span=.26,width=1,depth=width,spread=.044,plantigrade=false}={}){
 const {rig,body}=a;
 body.position.y=rise;
 const site=new Vector3(),q=new Quaternion(),hip=new Vector3();
 const limb=a.legs.map(({side,front,thigh,shank,foot})=>{
  for(const joint of [thigh,shank]){
   const old=direct(joint);
   old.geometry.dispose();old.removeFromParent();
  }
  const toe=direct(foot),dir=front?1:-1;
  rig.add(toe);
  const bend=sleeve(rig,toe.material,side,front,p,small,{width,depth,plantigrade,height:(.522+rise)/.65});
  const x=(stance-(front?0:.012))*side;
  return aimed=>{
   site.copy(foot.position).applyQuaternion(shank.quaternion).add(shank.position)
    .applyQuaternion(thigh.quaternion).add(thigh.position);
   q.copy(thigh.quaternion).multiply(shank.quaternion).multiply(foot.quaternion);
   // Transfer the authored dodge or splay, changing just the neutral stance.
   if(!aimed){
    site.x+=x-.25*side;
    site.z+=dir*(span-.19+spread*side);
   }
   toe.position.copy(site);toe.quaternion.copy(q);
   const lift=clamp((site.y+rig.position.y-.074)/.113);
   hip.set(x*.927,front?.004:-.02,dir*span).applyQuaternion(body.quaternion).add(body.position);
   bend(hip.toArray(),site.toArray(),lift);
  };
 });
 a.placeLegs=(aimed=false)=>{for(const set of limb)set(aimed)};
 a.placeLegs();
}

// The later acts run on a continuous step clock. A wolf and an aurochs
// can use the same support and swing phases at different stride lengths.
export function plantedLeg(toes,p,s,fore,small,{stance=1,span=1,ankle=.063,...build}={}){
 const bend=sleeve(toes.parent,toes.material,s,fore,p,small,build);
 const vertical=new Vector3(0,1,0),q=new Quaternion();
 const site=new Vector3(),inverse=new Matrix4();
 return (height,z,step,move,wind,push,fall,guard,outer)=>{
  const beat=step+(fore?0:PI)+(s<0?0:PI);
  // At trot the foot travels backwards at constant speed through
  // support, then swings clear and reaches forward before contact.
  const u=(beat/TAU%1+1)%1;
  const lift=u<.46?Math.pow(sin(PI*u/.46),1.47)*move:0;
  const reach=move*(u<.46?2*smooth(0,.46,u)-1:1-2*(u-.46)/.54);
  const offset=(fore?.045:-.049)*s*(1-move);
  const x=(fore?.129:.115)*s*stance;
  const A=[x,height+(fore?.004:-.018)+(fore?-.049:.044)*wind+.015*lift,
   z+(fore?.254:-.299)*span+.06*reach];
  const B=[s*((fore?.149:.132)*stance+.085*fall+.026*guard),.132*lift+(fore?.038:0)*wind,
   (fore?.315:-.361)*span+offset+.196*reach+(fore?.161:.022)*push+(fore?.23:-.083)*fall];
  toes.rotation.set(.69*lift*reach,(.065+.22*fall)*s,0);
  if(outer){
   // Undo only the extra performance tilt under a supporting paw.
   // The torso can pitch into contact while the sole stays horizontal.
   const e=outer.matrix.elements;
   if(outer.pawRoute){
    // Keep a supporting paw fixed in board space through a lean or turn.
    const run=(fore?.315:-.361)*span;
    const target=outer.pawRoute(s,fore,s*(fore?.149:.132)*stance,run+(fore?.045:-.049)*s,run);
    site.set(target.x,target.y+target.lift,target.z).applyMatrix4(inverse.copy(outer.matrix).invert()).toArray(B);
    toes.rotation.set(target.toe,.065*s,0);
   }else{
    site.fromArray(B).applyMatrix4(outer.matrix);
    const jump=outer.jump??Math.max(0,e[13]);
    B[1]+=(B[1]+jump-site.y)/e[5];
   }
   site.set(e[1],e[5],e[9]).normalize();
   toes.quaternion.premultiply(q.setFromUnitVectors(vertical,site));
  }
  toes.position.set(...B);
  bend(A,shift(B,0,ankle,-.006),lift);
 };
}
