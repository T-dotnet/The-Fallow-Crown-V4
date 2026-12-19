import {cos,sin,shift,smooth} from '../../shrine/forge.mjs';

// The old water extends to the end of the camera frustum. Stop at a
// painted bank so the beaten gold of sanctuary-sky can show through. The
// slope of the eye is shared by the reflected scene and the visible one.
const uniforms='uniform float riverBank;\n';
const farWater=`
 float alongRiver=-dot(axis,v);
 float acrossRiver=dot(side,v);
 float horizonBend=.069*sin(1.71*acrossRiver+t*.067)+.092*sin(.74*acrossRiver)+.076*(n.g-.5);
 float toBank=riverBank+horizonBend-alongRiver;
 if(toBank<0.)discard;

 // A ribbon of gold foil, broken into dashes by the waves. Blue shows
 // through in the troughs. Keep the existing reflection and spell strokes.
 float skyPath=smoothstep(.04,.91,cos(.73*acrossRiver+.153*wave));
 float brokenLight=smoothstep(.09,.57,wave+.55*chop+.14*(n.g-.5));
 float reach=(1.-smoothstep(.62,5.69,toBank))*(1.-edge*.88);
 vec3 waterInk=mist(c,p);
 vec3 skyLeaf=vec3(.83,.465,.128)*(.26+.74*skyPath)*(.85-.39*night);
 waterInk+=reach*skyLeaf*(.185+brokenLight*.68);
 vec3 haze=horizon*.81+.037*(b.g-.5);
 float air=1.-smoothstep(.0,1.76,toBank);
 gl_FragColor=vec4(mix(waterInk,haze,air),bank*(1.-air));`;

// The scattered rocks, drifts and submerged feet of masonry reach beyond
// the walkable survey. Project both ends of each narrow slice of low land
// so every one of them still has water under it on the reverse angle.
function foreshore(solids){
 const lo=new Float32Array(161).fill(Infinity);
 const hi=new Float32Array(161).fill(-Infinity);
 solids?.updateMatrixWorld(true);
 solids?.traverse(mesh=>{
  const p=mesh.geometry?.attributes.position;
  if(!p||mesh.isInstancedMesh)return;
  const m=mesh.matrixWorld.elements;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   if(m[1]*x+m[5]*y+m[9]*z+m[13]>.81)continue;
   const col=Math.round((m[0]*x+m[4]*y+m[8]*z+m[12])*4)+80;
   const v=m[2]*x+m[6]*y+m[10]*z+m[14];
   if(col<0||col>160||Math.abs(v)>20)continue;
   if(lo[col]>v)lo[col]=v;
   if(hi[col]<v)hi[col]=v;
  }
 });
 return (x,z)=>{
  let rear=0;
  for(let i=0;i<lo.length;i++)if(lo[i]!==Infinity)
   rear=Math.max(rear,-(i-80)*.25*x-(z<0?hi[i]:lo[i])*z);
  return rear;
 };
}

// Move only the sky, never the court, controls, or mirror.
export function riverSky(art,board){
 const mat=art.water?.material,source=mat?.fragmentShader;
 const end='gl_FragColor=vec4(mist(c,p),bank);';
 if(!source?.includes(end)||!source.includes('vec2 axis=normalize(eye.xz);'))return view=>view;
 const bank={value:7.64};
 mat.uniforms={...mat.uniforms,riverBank:bank};
 mat.fragmentShader=uniforms+source.replace(end,farWater);
 mat.needsUpdate=true;
 const cells=board.cells||board.field;
 let reach;
 return view=>{
  reach??=foreshore(art.solids);
  const x=sin(view.yaw),z=cos(view.yaw);
  let rear=3.97;
  for(const q of cells)rear=Math.max(rear,-q.x*x-q.z*z);
  bank.value=Math.max(reach(x,z)+.57,rear+1.31+.28*smooth(.28,.91,view.pitch));
  // skyFrame measures its horizon 7.64 units beyond world zero.
  const d=bank.value-7.64;
  return {...view,look:shift(view.look,d*x,0,d*z)};
 };
}
