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
