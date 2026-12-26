// The finished capes and scarves are independent flat triangles. They have
// no shared vertices, so all three corners can use the same unit normal.
// Keep the original buffers and compute this once per triangle, in place.
export function clothNormals(geometry){
 const {position,normal}=geometry.attributes;
 if(geometry.index||position.itemSize!==3||normal?.itemSize!==3||
    position.isInterleavedBufferAttribute||normal.isInterleavedBufferAttribute||
    !(position.array instanceof Float32Array)||!(normal.array instanceof Float32Array))
  return geometry.computeVertexNormals();
 const v=position.array,n=normal.array;
 for(let i=0;i<v.length;i+=9){
  // Match Three's winding, including Float32 rounding before normalization.
  const ax=v[i+6]-v[i+3],ay=v[i+7]-v[i+4],az=v[i+8]-v[i+5];
  const bx=v[i]-v[i+3],by=v[i+1]-v[i+4],bz=v[i+2]-v[i+5];
  const x=Math.fround(ay*bz-az*by),y=Math.fround(az*bx-ax*bz),z=Math.fround(ax*by-ay*bx);
  const inverse=1/(Math.sqrt(x*x+y*y+z*z)||1);
  n[i]=n[i+3]=n[i+6]=x*inverse;
  n[i+1]=n[i+4]=n[i+7]=y*inverse;
  n[i+2]=n[i+5]=n[i+8]=z*inverse;
 }
 normal.needsUpdate=true;
}
