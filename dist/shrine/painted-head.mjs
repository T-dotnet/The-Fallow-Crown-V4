// Dimensions on the sculpt are millimetres above the chin. The four rows
// on each panel are measured from its top. Each head requests only its own
// painting, including when the other half of the original diptych is absent.
import {Vector4} from './vendor/three.module.min.js';
import {loadPortrait,portraitReady,projectPortrait} from './portrait-refresh.mjs';
export {finalPortrait} from './portrait-refresh.mjs';

const civic=[256,256,35,1],watch=[106,79,51,1.07];
// grid (w, h, half eye separation, poses), model rows (pupils, nose, lips,
// lip scale), painted centreline (eyes, nose, lips, half pupil separation),
// painted rows (pupils, nose, lips, chin), in pixels on the 887-square panels.
const faces={
 torch:    ['lida',civic,[107,79,51,1.08],[454,457,459,134],[345,514,628,800]],
 marshal:  ['marko',civic,[107,79,51,1.17],[453,458,461,137],[332,499,618,810]],
 scribe:   ['sera',civic,watch,[454,462,462,135],[356,510,644,817]],
 baker:    ['sima',civic,[106,79,51,1.18],[457,457,463,134],[354,500,618,826]],
 council:  ['councillor',civic,watch,[459,460,461,128],[338,495,624,846]],
 surveyor: ['surveyor',civic,[106,79,51,1.13],[454,456,459,129],[344,495,628,839]],
 sentry:   ['sentry',[256,256,33,1],[115,78,45,1.15],[450,454,451,134],[334,501,632,809]],
 petar:    ['petar',[256,256,38,1],[114,75,46,1.14],[458,463,462,134],[321,476,612,856]],
 veyra:    ['veyra',[320,320,36,1],[137,95,54,1.01],[456,459,463,141],[338,504,644,823]],
 dask:     ['dask',[288,320,41,3],[149,100,54,1.1],[458,461,465,143],[322,513,646,853]]
};

// Watercolour landmarks in the same 887-unit chart. Keep the separate
// expression sheet for the commander's blink and speech.
const watercolours={
 torch:  [[474,480,482,139],[343,480,605,826]],
 marshal:[[458,464,462,140],[337,518,626,830]],
 sentry: [[449,455,454,134],[333,528,630,797]],
 veyra:  [[460,465,466,140],[331,533,640,817]],
 dask:   [[456,462,462,139],[305,503,619,847]],
 petar:  [[458,464,461,135],[306,485,603,844]]
};
// Native marks on the large single plates. Convert once when the ink
// arrives so the shader can continue to work in its 887-unit chart.
const closeStudies={
 lida: [[672.5,682,682,195.5],[483,673,856,1163]],
 marko:[[647.5,653,655,200.5],[470,730,884,1173]],
 sera: [[641.5,651,649,191.5],[489,720,891,1134]],
 sima: [[638,640,645,192],[489,688,859,1176]],
 councillor:[[646,650,654,184],[446,654,842,1235]],
 surveyor:[[634,637,640,195],[473,707,895,1203]],
 dask: [[643.5,650,655,198.5],[426,725,874,1200]],
 petar:[[648,664,662,190],[425,691,842,1193]]
};
// The two sizes of each resident are exports of the same painting.
// Measure once on the master so falling back never shifts a pupil or lip.
// Horizontal distances are in the sculpt's grid, before skull width.
// The relief, emergency ink and both paintings use these same landmarks.
export const residentMarks={
 scribe:  {gap:39.5,eye:116,nose:78,lip:45,mouth:1.06},
 baker:   {gap:38,  eye:114,nose:78,lip:44,mouth:1.16},
 council: {gap:35.5,eye:118,nose:76,lip:41,mouth:1.04},
 surveyor:{gap:37.5,eye:117,nose:77,lip:43,mouth:1.09}
};
for(const id of Object.keys(residentMarks)){
 const [name]=faces[id];
 watercolours[id]=closeStudies[name].map(row=>row.map(n=>n*887/1254));
}
const gallery=new WeakMap();
function request(paint,name,painted){
 const owner=paint.uniforms.faceMap||paint;
 let cache=gallery.get(owner);
 if(!cache){cache=new Map();gallery.set(owner,cache)}
 if(!cache.has(name)){
  const entry={refs:0};
  const url=new URL((painted?'../v4/art/faces/':'./art/portrait-')+name+'.webp',import.meta.url);
  entry.ready=loadPortrait(paint,url,painted&&closeStudies[name]?name:null).then(map=>{
   if(!entry.refs){map.dispose();return null}
   map.name=name+' · tempera';
   map.anisotropy=Math.max(4,owner.value?.anisotropy||0);
   entry.texture=map;
   return map;
  }).catch(()=>{
   if(cache.get(name)===entry)cache.delete(name);
   return null;
  });
  cache.set(name,entry);
 }
 const entry=cache.get(name);
 entry.refs++;
 return {ready:entry.ready,release(){
  if(--entry.refs)return;
  if(cache.get(name)===entry)cache.delete(name);
  entry.texture?.dispose();
 }};
}

// The rest vertex is in the head's own space. Feather the painting into
// the jaw where the cheek turns away; do not print lips on the underchin.
// Dask's animated UV rows retain his separately painted lids and mouth.
const shader=`
uniform vec4 facePanel,faceModel,faceAxis,faceRows;
uniform float tempera;
vec3 faceColour(sampler2D localInk,sampler2D plate,vec2 coord,vec3 point,vec3 skin){
 // Dask's hair samples the brushwork above his third expression.
 if(facePanel.w>2.5&&coord.y>.912)return skin*texture2D(localInk,coord).rgb*1.38;
 if(tempera<.5){
  #ifdef RESIDENT_WASH
  // The emergency canvas was drawn for the shorter civic bridge.
  // Keep its eyes, nostrils and lip seam on the new carved rows too.
  float h=coord.y*facePanel.y;
  float row=mix(0.,51.,min(h/faceModel.z,1.))
    +28.*clamp((h-faceModel.z)/(faceModel.y-faceModel.z),0.,1.)
    +27.*clamp((h-faceModel.y)/(faceModel.x-faceModel.y),0.,1.)+max(0.,h-faceModel.x);
  coord=vec2(.5+(coord.x-.5)*35./facePanel.z,row/facePanel.y);
  #endif
  return texture2D(localInk,coord).rgb;
 }
 vec4 a=faceAxis,b=faceRows;
 float slot=coord.y*facePanel.w;
 float pose=min(floor(slot),facePanel.w-1.);
 float x=(coord.x-.5)*facePanel.x;
 float y=(slot-pose)*facePanel.y;
 float jaw=clamp(y/faceModel.z,0.,1.);
 float lip=clamp((y-faceModel.z)/(faceModel.y-faceModel.z),0.,1.);
 float brow=clamp((y-faceModel.y)/(faceModel.x-faceModel.y),0.,1.);
 // Keep lid and iris proportions even for short bridges.
 float relief=1.-(faceModel.x-faceModel.y)*a.w/facePanel.z/(b.y-b.x);
 brow+=brow*(1.-brow)*brow*clamp(relief,0.,.42);
 float v=mix(b.w,b.z,jaw)+(b.y-b.z)*lip+(b.x-b.y)*brow;
 float scale=a.w/facePanel.z;
 v-=max(y-faceModel.x,0.)*scale;
 float axis=mix(mix(a.z,a.y,lip),a.x,brow);
 float u=x*scale;
 float mouth=1.-smoothstep(.0,.23,abs(y-faceModel.z)/faceModel.x);
 u*=1.+(faceModel.w-1.)*mouth*(1.-smoothstep(95.,254.,abs(u)));
 // The painted ears belong to the flat study. Wrap the cheek pigment
 // across the arc of the sculpt so only its 3D helix shows in profile.
 float cheek=abs(u);
 u=sign(u)*(min(cheek,191.)+max(0.,cheek-191.)/(1.+.0074*max(0.,cheek-191.)));
 #ifdef RESIDENT_WASH
 // Register the lashes to the curved lids without widening the bridge.
 vec2 socket=vec2(abs(u)-a.w,v-b.x);
 float lid=1.-smoothstep(.34,1.,length(socket/vec2(99.,61.)));
 #ifdef SCRIBE_WASH
 u-=sign(u)*.083*lid*socket.x;
 v-=.155*lid*socket.y;
 // Meet the sculpted hair with the fine hairs on the painted forehead.
 v-=50.*smoothstep(140.,184.,y);
 // The flat study has a narrow, inked chin. Pull its outer contour
 // away from the turning jaw without moving the lips or the cheek mark.
 u*=1.-.53*(1.-smoothstep(0.,.91,jaw))*smoothstep(12.,135.,abs(u));
 #else
 u-=sign(u)*.052*lid*socket.x;
 v-=.095*lid*socket.y;
 v-=46.*smoothstep(143.,191.,y);
 // Draw the study's outer contour beneath the jaw, leaving the actual
 // edge to the sculpt. Avoid stretching the moustache at the corners.
 u*=1.-.38*(1.-smoothstep(0.,.95,jaw))*smoothstep(38.,155.,abs(u));
 #endif
 #endif
 vec2 uv=clamp(vec2(axis+u,887.-v)/887.,.019,.981);
 vec3 ink=texture2D(plate,uv,-.3).rgb;
 #ifdef CLOSE_PORTRAITS
 ink=resolvePigment(plate,uv,ink);
 #endif
 #ifdef RESIDENT_WASH
 // Keep the same paper light as the company, including in warm scenes.
 float value=dot(ink,vec3(.26,.63,.11));
 ink=mix(ink,vec3(value),.13)+smoothstep(.29,.84,value)*vec3(.028,.052,.061);
 // Soften the orange mid-tones in the shadow of the headwear.
 float wash=smoothstep(.16,.57,value)*(1.-smoothstep(.78,1.,value));
 ink+=vec3(.038,.06,.062)*wash;
 #endif
 // Soft reflected light under the brows, with catchlights that disappear
 // before they become subpixel sparks in a wide view.
 vec2 eye=vec2(abs(u)-a.w,v-b.x);
 float orbit=1.-smoothstep(13.,106.,length(eye*vec2(1.,1.6)));
 float iris=1.-smoothstep(9.,28.,length(eye));
 float gleam=1.-smoothstep(1.,5.2,length(eye+vec2(5.*sign(x),5.)));
 #ifdef RESIDENT_WASH
 // Each of these irises already contains a painted catchlight.
 ink*=vec3(.969,.995,1.027)+orbit*vec3(.035,.042,.052);
 #else
 ink*=vec3(.952,.988,1.041)+orbit*vec3(.108,.143,.171)+.091*iris;
 ink+=vec3(.8,.78,.63)*gleam*(1.-smoothstep(2.,12.,fwidth(u)));
 #endif
 if(pose>.5){
  float live=pose<1.5?1.-smoothstep(69.,111.,length(eye*vec2(1.,1.51))):
    1.-smoothstep(100.,158.,length(vec2(u,(v-b.z)*2.86)));
  ink=mix(ink,texture2D(localInk,coord).rgb,live);
 }
 // Under the cheekbone the contour turns inward. Fade before the edge
 // of the painted study meets the side of the jaw, including broad smiles.
 float lower=1.-smoothstep(.72,1.58,y/faceModel.z);
 float temple=1.-smoothstep(218.-31.*lower,331.-59.*lower,cheek+76.*(1.-jaw));
 float edge=smoothstep(.007,.051,point.z)*smoothstep(0.,.014,y*.001)*temple;
 return mix(skin,ink,edge);
}
`;
const sample='texture2D(enemyMap,st).rgb';
function project(material,paint,id){
 if(material===paint||!material?.isShaderMaterial||!faces[id]||
    !material.fragmentShader.includes(sample)||!material.fragmentShader.includes('restPoint'))return material;
 const [name,grid,model]=faces[id];
 const study=paint.uniforms.pigments&&watercolours[id];
 const marks=study&&residentMarks[id];
 if(marks){
  material.defines.RESIDENT_WASH=1;
  if(id==='scribe')material.defines.SCRIBE_WASH=1;
 }
 const [axis,rows]=study||faces[id].slice(3);
 const source=request(paint,name,study);
 const u=material.uniforms;
 const sheet={value:null},enabled={value:0};
 Object.assign(u,{tempera:enabled,temperaMap:sheet,
  facePanel:{value:new Vector4(...grid)},faceModel:{value:new Vector4(...model)},
  faceAxis:{value:new Vector4(...axis)},faceRows:{value:new Vector4(...rows)}});
 if(marks){
  u.facePanel.value.z=marks.gap;
  u.faceModel.value.set(marks.eye,marks.nose,marks.lip,marks.mouth);
 }
 material.fragmentShader=projectPortrait(
  material.fragmentShader.replace(sample,'faceColour(enemyMap,temperaMap,st,restPoint,col)'),
  'uniform sampler2D temperaMap;\n'+shader);
 let closed=false;
 const done=source.ready.then(texture=>{
  if(!texture||closed)return false;
  if(texture.userData?.closePortrait){
   const [axis,rows]=closeStudies[name];
   u.faceAxis.value.fromArray(axis).multiplyScalar(887/1254);
   u.faceRows.value.fromArray(rows).multiplyScalar(887/1254);
  }
  sheet.value=texture;
  enabled.value=1;
  if(grid[3]===1)material.userData.retireInk?.();
  return true;
 });
 material.userData.ready=portraitReady(paint,done);
 function release(){
  material.removeEventListener('dispose',release);
  closed=true;
  sheet.value=null;
  source.release();
 }
 material.addEventListener('dispose',release);
 return material;
}
export const paintResident=(material,paint,id)=>project(material,paint,id);
export const paintSentry=(material,paint)=>project(material,paint,'sentry');
export const paintPetar=(material,paint)=>project(material,paint,'petar');
export const paintVeyra=(material,paint)=>project(material,paint,'veyra');
export const paintDask=(material,paint)=>project(material,paint,'dask');
