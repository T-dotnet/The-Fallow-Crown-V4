// The photographed surfaces a page asks for, stacked in one array texture.
import {DataArrayTexture,RGBAFormat,UnsignedByteType,RepeatWrapping,LinearMipmapLinearFilter,LinearFilter} from '../../../shrine/vendor/three.module.min.js';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {scan} from '../scans.mjs';
const local=['basalt','slabs','ash','slate','plaster','travertine'];
const acts=['leaves','salt','snow','brick','flags','cliff','sandstone','ashlar','rubble','cobble','straw','ochre'];
const place=name=>new URL((local.includes(name)?'./scans/':acts.includes(name)?'../acts/scans/':'../scans/')+name,import.meta.url).href;

// A layer may be given a part to play: 'face=cliff' is sampled as S_FACE.
export async function loadScans(plan,size=mobileDisplay()?512:1024){
 const parts=plan.map(n=>n.split('=')),layers=parts.map(p=>p.at(-1));
 const pen=new OffscreenCanvas(size,size).getContext('2d',{willReadFrequently:true});
 async function stack(suffix){
  const images=await Promise.all(layers.map(async name=>{
   const reply=await fetch(place(name)+suffix);
   if(!reply.ok)throw Error('Diorama: missing surface '+name);
   return createImageBitmap(await reply.blob(),{colorSpaceConversion:'none'});
  }));
  const data=new Uint8Array(size*size*4*layers.length);
  images.forEach((image,i)=>{
   pen.drawImage(image,0,0,size,size);image.close();
   data.set(pen.getImageData(0,0,size,size).data,i*size*size*4);
  });
  const map=new DataArrayTexture(data,size,size,layers.length);
  map.format=RGBAFormat;map.type=UnsignedByteType;map.wrapS=map.wrapT=RepeatWrapping;
  map.minFilter=LinearMipmapLinearFilter;map.magFilter=LinearFilter;
  map.generateMipmaps=true;map.anisotropy=+(globalThis.__aniso??4);map.needsUpdate=true;
  return map;
 }
 const [colour,relief]=await Promise.all([stack('.webp'),stack('-relief.jpg')]);
 return {scanColour:{value:colour},scanRelief:{value:relief},
  glsl:'uniform highp sampler2DArray scanColour,scanRelief;\n'+parts.map(([n],i)=>`#define S_${n.toUpperCase()} ${i}.\n`).join('')+scan.slice(scan.indexOf('struct Scan'))};
}
