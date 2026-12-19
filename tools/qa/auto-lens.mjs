// Replay Auto through the real V1 turn resolver, sampling the camera at
// video speed, independent of the test machine's graphics driver.
import assert from 'node:assert/strict';
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
if(isMainThread){
 const ids=process.argv.slice(2);
 for(const id of ids.length?ids:['ford','glassfen']){
  const summary=await new Promise((resolve,reject)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:id});
   w.on('message',resolve);w.on('error',reject);w.on('exit',code=>{if(code)reject(Error(id+' exited with '+code))});
  });
  console.log(JSON.stringify(summary));
 }
}else{
 const id=workerData;
 globalThis.location={search:'?battle='+id};
 const load=file=>import('../../dist/shrine/'+file+'.mjs');
 const D=await load('director'),{start,issue}=await load('encounter'),{autoOrder}=await load('autoplay');
 const {battleSeconds}=await load('timing');
 const {bell}=await load('board');
 if(bell)throw Error('Use v1-camera-motion.mjs for the articulated boss rigs.');
 const report={id,events:0,frames:0,zooms:0,peakZoom:1,peakRotation:0,peakSpeed:0};
 let s=start(),heads=D.headings();
 for(let i=0;!s.result&&i<180;i++){
  const order=autoOrder(s);assert.ok(order);
  const result=issue(s,order.id,order.tile);assert.ok(result);
  for(const e of result.events){
   report.events++;
   const w=1055,h=979,ratio=w/h;
   const wide=D.tactical(D.resetView(w,h),w,h,{left:56,right:88,top:88,bottom:145},s.at);
   const seconds=battleSeconds(e,D.timeFor(e),{}),samples=Math.ceil(seconds*60);
   let last=wide,peak=1;
   for(let n=0;n<=samples;n++){
    const t=n/samples;
    const view=D.cinematic(wide,s,e,D.samplePose(s,e,t,heads),t,ratio,1,false,{auto:true});
    const angle=Math.abs(D.angle(wide.yaw,view.yaw,1)-wide.yaw);
    report.frames++;
    peak=Math.max(peak,wide.span/view.span);
    report.peakRotation=Math.max(report.peakRotation,angle*180/Math.PI);
    report.peakSpeed=Math.max(report.peakSpeed,Math.abs(view.span/last.span-1)*100);
    last=view;
   }
   report.peakZoom=Math.max(report.peakZoom,peak);
   if(peak>1.01)report.zooms++;
   assert.equal(last.span,wide.span);
   heads=D.direction(e,heads);s=e.frame;
  }
  s=result.state;
 }
 report.result=s.result;report.turns=s.turn;
 parentPort.postMessage(report);
}
