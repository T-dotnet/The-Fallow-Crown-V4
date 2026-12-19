import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
// edition.mjs resolves an immutable survey at import time. Do not mock the
// board or the projection in this check, including the saved Feast layout.
for(const [id,revision,tip] of [['lastkey',2,[2.337,7.914,-8.66]],['feast',2,[0,7.3,-6.9]],['feast',1,[0,5.78,-6.9]]]){
 test(id+' revision '+revision+' fits the ceremonial roof and all landings',()=>{
  execFileSync(process.execPath,['--input-type=module','-e',`
   import assert from 'node:assert/strict';
   globalThis.location={search:'?battle=${id}'};
   globalThis.document={documentElement:{dataset:{encounter:'varda',terrain:'${revision}'}}};
   const {frameCourt,screenPoint,homeAngle}=await import('./dist/v2/framing.mjs');
   const {board}=await import('./dist/v2/edition.mjs');
   assert.equal(board.id,'${id}');
   for(const [w,h,top,bottom] of [[320,568,152,137],[390,844,167,129],[568,320,53,102],
    [844,390,60,108],[1024,768,101,159],[1440,900,112,194],[1920,1080,112,194]]){
    for(let i=0;i<16;i++){
     const v=frameCourt(w,h,{yaw:homeAngle+i*Math.PI/8,x:0,z:0,zoom:1},{top,bottom});
     const [x,y]=screenPoint(${JSON.stringify(tip)},v,w,h);
     if(!i)assert.ok(y>=(w>=1380?15:top)-.01&&x>0&&x<w,[w,h,x,y].join(','));
     for(const q of board.cells){
      const [u,r]=screenPoint(q.p,v,w,h);
      assert.ok(u>=0&&u<=w&&r>=top&&r<=h-bottom,[w,h,i,q.id,u,r].join(','));
     }
    }
   }
  `]);
 });
}

for(const revision of [1,2])test('Shipyard '+revision+' frames the jibs on desktop and keeps the phone grid',()=>{
 execFileSync(process.execPath,['--input-type=module','-e',`
  import assert from 'node:assert/strict';
  globalThis.location={search:'?battle=salvage'};
  globalThis.document={documentElement:{dataset:{encounter:'varda',terrain:'${revision}'}}};
  const {frameCourt,screenPoint,homeAngle}=await import('./dist/v2/framing.mjs');
  const {board}=await import('./dist/v2/edition.mjs');
  for(const [w,h,top,bottom,desktop] of [[320,568,152,137],[390,844,167,129],[568,320,53,102],
   [844,390,60,108],[1024,480,60,108],[1024,768,101,159,true],[1280,720,112,194,true],
   [1440,900,112,194,true],[1920,1080,112,194,true]]){
   const v=frameCourt(w,h,{yaw:homeAngle,x:0,z:0,zoom:1},{top,bottom});
   if(!desktop){
    assert.equal(board.vista(w,h),undefined);
    assert.equal(v.pitch,w/h<.91?.69:h<=510?.423:.502);
   }else{
    for(const s of [-1,1]){
     const pivot=[6.266*s,board.cell(s<0?'C2':'K2').y+2.998,-4.448];
     const [x,y]=screenPoint(pivot,v,w,h);
     assert.ok(y>50&&x>0&&x<w,[w,h,x,y].join(','));
    }
    assert.ok(w/v.span>=42);
   }
   for(const q of board.cells){
    const [u,r]=screenPoint(q.p,v,w,h);
    assert.ok(u>=0&&u<=w&&r>=top&&r<=h-bottom,[w,h,q.id,u,r].join(','));
   }
  }
 `]);
});
