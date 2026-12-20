import {FloatType,StaticDrawUsage,Uint8BufferAttribute} from './vendor/three.module.min.js';

// The painter reads floating point inputs. WebGL converts unsigned bytes
// to the same values when normalized is false. Leave fractional tags, UV
// drawings, animated data and every position, normal and colour alone.
function pack(mesh,key,size){
 const a=mesh.getAttribute(key);
 if(!a||a.itemSize!==size||a.normalized||a.version||a.usage!==StaticDrawUsage||
    a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||a.gpuType!==FloatType||
    a.updateRanges?.length||Object.hasOwn(a,'onUploadCallback')||!(a.array instanceof Float32Array))return;
 const values=a.array;
 if(key==='surface'){
  for(let i=0;i<values.length;i++)if(!Object.is(values[i],values[i]&255))return;
 }else{
  for(let i=0;i<values.length;i++)if(!Object.is(values[i],0))return;
 }
 const packed=new Uint8BufferAttribute(values,size,false);
 packed.name=a.name;
 mesh.setAttribute(key,packed);
}

// Run once before any GL upload, after dressing the actors and cutting
// the architecture. On a low-detail desktop the unmarked UVs must stay
// writable in case a later resize enables the architectural engraving.
export function packPaintedMeshes(root,paint,finished){
 root.traverse(o=>{
  if(!o.isMesh||o.material!==paint||!o.geometry.hasAttribute('surface'))return;
  pack(o.geometry,'surface',1);
  if(finished)pack(o.geometry,'uv',2);
 });
}
