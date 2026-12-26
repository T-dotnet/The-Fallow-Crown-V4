// Photographed surfaces used by the active battle, stacked in two mipmapped
// arrays. A role can share a layer (e.g. snow on both the shore and bank).
import {DataArrayTexture,RepeatWrapping,LinearMipmapLinearFilter,LinearFilter} from '../../../shrine/vendor/three.module.min.js';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {scan,scanUniforms} from '../scans.mjs';
const local=['basalt','slabs','ash','slate','plaster','travertine'];
const acts=['leaves','salt','snow','brick','flags','cliff','sandstone','ashlar','rubble','cobble','straw','ochre'];
export const scanURL=(name,suffix='.webp')=>new URL((local.includes(name)?'./scans/':acts.includes(name)?'../acts/scans/':'../scans/')+name+suffix,import.meta.url).href;

export function layersFor(plan){
 const layers=[],roles=[];
 for(const entry of plan){
  const [role,name=role]=entry.split('=');
  if(!layers.includes(name))layers.push(name);
  roles.push('#define S_'+role.toUpperCase()+' '+layers.indexOf(name)+'.\n');
 }
 return {layers,glsl:scanUniforms+roles.join('')+scan.slice(scan.indexOf('struct Scan'))};
}

// Sample the middle of each sixteenth patch to balance dark slate and pale
// plaster to the same exposure. Keep their hue, cavities and chisel marks.
export function exposure(bytes,size){
 const step=Math.max(1,Math.floor(size/16));
 let sum=0,count=0;
 for(let y=step>>1;y<size;y+=step)for(let x=step>>1;x<size;x+=step){
  const i=4*(y*size+x);
  sum+=.26*bytes[i]+.63*bytes[i+1]+.11*bytes[i+2];count++;
 }
 return Math.max(.08,sum/(count*255));
}

export async function loadScans(plan,size=mobileDisplay()?384:768,signal){
 const {layers,glsl}=layersFor(plan);
 const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(size,size):document.createElement('canvas');
 canvas.width=canvas.height=size;
 const pen=canvas.getContext('2d',{willReadFrequently:true});
 const width=size*size*4,colour=new Uint8Array(width*layers.length),relief=new Uint8Array(colour.length);
 const levels=new Float32Array(layers.length);
 // Release decoded images as soon as their pixels have been copied. Keep
 // colour and slope pixels paired even when requests complete out of order.
 async function read(name,i,data,suffix){
  const reply=await fetch(scanURL(name,suffix),{signal});
  if(!reply.ok)throw Error('Missing surface '+name+suffix);
  const image=await createImageBitmap(await reply.blob(),{colorSpaceConversion:'none'});
  try{
   pen.drawImage(image,0,0,size,size);
   const {data:pixels}=pen.getImageData(0,0,size,size);
   if(data===colour)levels[i]=exposure(pixels,size);
   data.set(pixels,i*width);
  }finally{image.close()}
 }
 await Promise.all(layers.flatMap((name,i)=>[read(name,i,colour,'.webp'),read(name,i,relief,'-relief.jpg')]));
 function stack(data){
  const map=new DataArrayTexture(data,size,size,layers.length);
  map.wrapS=map.wrapT=RepeatWrapping;
  map.minFilter=LinearMipmapLinearFilter;map.magFilter=LinearFilter;
  map.generateMipmaps=true;map.anisotropy=mobileDisplay()?2:4;map.needsUpdate=true;
  return {value:map};
 }
 const scanColour=stack(colour),scanRelief=stack(relief);
 return {scanColour,scanRelief,levels,glsl,dispose(){scanColour.value.dispose();scanRelief.value.dispose()}};
}
