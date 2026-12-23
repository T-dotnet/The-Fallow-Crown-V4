// Photographed surfaces for the model: public-domain scans from Poly Haven
// (see scans/CREDITS.md). Colour carries its own cavity shading. Relief
// holds the two slopes of the surface and its height.
import {DataArrayTexture,RGBAFormat,UnsignedByteType,RepeatWrapping,LinearMipmapLinearFilter,LinearFilter} from '../../shrine/vendor/three.module.min.js';
import {mobileDisplay} from '../../shrine/resolution.mjs';
export const layers=['limestone','paving','moss','turf','mud','pebbles','timber','bark','walnut'];

export async function loadScans(size=mobileDisplay()?512:1024){
 const canvas=new OffscreenCanvas(size,size),pen=canvas.getContext('2d',{willReadFrequently:true});
 const picture=async name=>{
  const reply=await fetch(new URL('./scans/'+name,import.meta.url));
  if(!reply.ok)throw Error('Diorama: missing surface '+name);
  return createImageBitmap(await reply.blob(),{colorSpaceConversion:'none'});
 };
 async function stack(suffix){
  const images=await Promise.all(layers.map(n=>picture(n+suffix)));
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
 return {scanColour:{value:colour},scanRelief:{value:relief},dispose(){colour.dispose();relief.dispose()}};
}
export const scanUniforms=`
uniform highp sampler2DArray scanColour,scanRelief;
`;
// Project a scan along whichever axes face the surface. Gradients are taken
// once outside the branches so the smaller images are chosen correctly.
export const scan=scanUniforms+layers.map((n,i)=>`#define S_${n.toUpperCase()} ${i}.\n`).join('')+`
struct Scan{vec3 colour;vec3 slope;float height;};
void mTake(vec2 p,vec2 dx,vec2 dy,float layer,float w,vec3 t,vec3 b,inout Scan s){
 vec3 c=textureGrad(scanColour,vec3(p,layer),dx,dy).rgb,r=textureGrad(scanRelief,vec3(p,layer),dx,dy).rgb;
 s.colour+=w*pow(c,vec3(2.2));s.height+=w*r.z;
 s.slope+=w*(t*(r.x*2.-1.)+b*(r.y*2.-1.));
}
Scan mScan(vec3 p,vec3 n,vec3 ex,vec3 ey,float layer,float scale,vec2 shift){
 Scan s=Scan(vec3(0.),vec3(0.),0.);
 vec3 w=abs(n);w*=w;w*=w;w*=w;w=max(w/(w.x+w.y+w.z)-.05,0.);w/=w.x+w.y+w.z;
 p*=scale;ex*=scale;ey*=scale;
 if(w.x>0.)mTake(p.zy+shift,ex.zy,ey.zy,layer,w.x,vec3(0.,0.,1.),vec3(0.,1.,0.),s);
 if(w.y>0.)mTake(p.xz+shift,ex.xz,ey.xz,layer,w.y,vec3(1.,0.,0.),vec3(0.,0.,1.),s);
 if(w.z>0.)mTake(p.xy+shift,ex.xy,ey.xy,layer,w.z,vec3(1.,0.,0.),vec3(0.,1.,0.),s);
 return s;
}
vec3 mTilt(vec3 n,vec3 slope,float amount){return normalize(n+amount*(slope-n*dot(n,slope)));}
Scan mBlend(Scan a,Scan b,float k){return Scan(mix(a.colour,b.colour,k),mix(a.slope,b.slope,k),mix(a.height,b.height,k));}
`;
