import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coatPlate,coatSize} from './dist/shrine/coat.mjs';

test('Brushed coats have tapered directional grain, a neutral last mip and no jump at a wrapped seam',async()=>{
 const plate=coatPlate(),n=coatSize;
 assert.equal(plate,coatPlate());
 assert.ok(plate instanceof Uint8Array);
 assert.equal(plate.length,n*n);
 assert.equal(plate.byteLength,256*1024);
 const fresh=await import('./dist/shrine/coat.mjs?repeat');
 assert.deepEqual(fresh.coatPlate(),plate);
 let sum=0,square=0,along=0,across=0,hSeam=0,vSeam=0;
 for(let i=0;i<plate.length;i++){
  const h=Math.abs(plate[i]-plate[i%n?i-1:i+n-1]);
  const v=Math.abs(plate[i]-plate[(i+plate.length-n)%plate.length]);
  sum+=plate[i];square+=(plate[i]-128)**2;
  across+=h;along+=v;
  if(i%n===0)hSeam+=h;
  if(i<n)vSeam+=v;
 }
 const deviation=Math.sqrt(square/plate.length);
 assert.ok(Math.abs(sum/plate.length-128)<.1);
 assert.ok(deviation>20&&deviation<37);
 assert.ok(across>along*3);
 assert.ok(hSeam*n<across*1.35);
 assert.ok(vSeam*n<along*1.35);
});
