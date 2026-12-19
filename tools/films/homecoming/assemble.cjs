// Run from the repository root with the archived gameplay rushes mounted.
// No intermediate frame directory. The web copy and master share one scan.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events');
const {loadImage}=require('@napi-rs/canvas');
const {films,work,width:W,height:H,fps,total,shots,score,audit}=require('./timeline.cjs');
const {paper}=require('./scriptorium.cjs');
const {prepare,shoot}=require('./photography.cjs');
const dest=path.join(films,'homecoming');
const args=process.argv.slice(2);
const safe=['-hide_banner','-v','error','-nostdin','-threads','1','-filter_threads','1','-filter_complex_threads','1'];
const niceQuality=c=>{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'};
async function* movie(shot,start,end){
 // A single short select for each take borrowed from the finished captures.
 // Decode the original timebase in presentation order, including B-frames.
 const frame0=Math.round(shot.index(start)),length=1+Math.round(shot.index(end-1))-frame0;
 const source=spawn('ffmpeg',[...safe,'-ss',String(frame0/fps),'-i',shot.source,
  '-map','0:v:0','-frames:v',String(length),'-threads','1',
  '-s',W+'x'+H,'-pix_fmt','rgba','-f','rawvideo','pipe:1'],{stdio:['ignore','pipe','inherit']});
 const done=once(source,'close');
 const pic=paper(),ctx=pic.getContext('2d'),image=ctx.createImageData(W,H);
 const bytes=Buffer.from(image.data.buffer,image.data.byteOffset,image.data.byteLength);
 let read=0,i=start,counter=frame0;
 try{
  for await(const data of source.stdout){
   for(let p=0;p<data.length;){
    const n=Math.min(data.length-p,bytes.length-read);
    data.copy(bytes,read,p,p+n);p+=n;read+=n;
    if(read===bytes.length){
     read=0;ctx.putImageData(image,0,0);
     while(i<end&&Math.round(shot.index(i))===counter)yield [i++,pic];
     counter++;
    }
   }
  }
  assert.equal((await done)[0],0,'Cannot decode '+shot.source);
  assert.equal(read,0);assert.equal(i,end,'Short select '+shot.name);
 }finally{
  if(source.exitCode===null)source.kill();
 }
}
async function* rushes(shot,start,end){
 if(shot.video){yield*movie(shot,start,end);return}
 const cache=new Map();
 async function load(index){
  if(!shot.source)return null;
  if(!cache.has(index))cache.set(index,await loadImage(shot.source(index)));
  return cache.get(index);
 }
 for(let frame=start;frame<end;frame++){
  const position=shot.index(frame);
  // A soft shutter prevents a held frame in a slowed acting beat. Keep
  // flashes and fine etched details sharp in the quicker movement cuts.
  const lo=Math.floor(position),fraction=position-lo;
  const blend=!['child','atlas','order','fist','incense','fracture','heart'].includes(shot.name);
  const a=blend?lo:Math.round(position),b=blend&&fraction>.035?lo+1:null;
  const im=await load(a),next=b===null?null:await load(b);
  for(const key of cache.keys())if(key!==a&&key!==b)cache.delete(key);
  yield [frame,im,next,fraction];
 }
}
async function* reel(art,start=0,end=total){
 const canvas=paper(),c=canvas.getContext('2d');niceQuality(c);
 for(const shot of shots){
  const first=Math.max(start,shot.start),last=Math.min(end,shot.end);
  if(last<=first)continue;
  if(last-first>1)console.log(new Date().toISOString(),shot.name,first,last,'RSS',Math.round(process.memoryUsage().rss/1048576));
  for await(const [n,im,next,k] of rushes(shot,first,last)){
   shoot(c,art,shot,n,im,next,k);
   yield [n,canvas];
  }
 }
}
async function proof(art,custom){
 const frames=custom.length?custom.map(s=>Math.round(Number(s)*fps)):shots.filter(s=>s.name!=='silence').map(s=>s.start+Math.floor(s.n*.55));
 const w=384,h=216,cols=3,rows=4;
 let contact,ctx;
 for(let i=0;i<frames.length;i++){
  const frame=frames[i],index=i%(rows*cols);
  if(index===0){contact=paper(w*cols,h*rows);ctx=contact.getContext('2d');niceQuality(ctx)}
  for await(const [n,screen] of reel(art,frame,frame+1)){
   const key=shots.find(s=>s.start<=n&&s.end>n).name;
   console.log(n,key);
   ctx.drawImage(screen,(index%cols)*w,Math.floor(index/cols)*h,w,h);
   const target=path.join(work,'proof-'+key+(custom.length?'-'+frame:'')+'.jpg');
   fs.writeFileSync(target,screen.toBuffer('image/jpeg',93));
  }
  if(index===rows*cols-1||i+1===frames.length)fs.writeFileSync(path.join(work,'sheet-'+Math.floor(i/(rows*cols))+'.jpg'),contact.toBuffer('image/jpeg',91));
 }
}
async function cover(art){
 const last=shots.at(-1),canvas=paper(),c=canvas.getContext('2d');niceQuality(c);
 const img=await loadImage(last.source(0));
 shoot(c,art,last,last.start+54,img,null,0,true);
 fs.writeFileSync(dest+'.jpg',canvas.toBuffer('image/jpeg',94));
 fs.copyFileSync(path.join(__dirname,'english.vtt'),dest+'.vtt');
}
// Some FFmpeg builds let the raw frame's unspecified transfer function
// override the output flags. Signal the same matrix in the stream and MP4
// header. Stream copy preserves the exact compressed picture and sound.
function tag(file){
 const video=f=>JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_streams','-of','json',f])).streams[0];
 const tagged=v=>['color_space','color_transfer','color_primaries'].every(key=>v[key]==='bt709');
 const original=video(file);
 if(tagged(original))return;
 assert.equal(original.color_space,'bt709');
 const updated=file+'.tag.mp4';
 execFileSync('ffmpeg',[...safe,'-y','-i',file,'-map','0','-c','copy',
  '-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0',
  '-colorspace:v','bt709','-color_primaries:v','bt709','-color_trc:v','bt709',
  '-movflags','+faststart+write_colr',updated],{stdio:['ignore','ignore','inherit']});
 const result=video(updated);
 assert.ok(tagged(result),'Failed to tag BT.709');
 assert.equal(result.nb_frames,original.nb_frames);
 assert.equal(result.duration,original.duration);
 fs.renameSync(updated,file);
}
async function encode(art){
 const copies=[
  {file:dest,crf:18,rate:1625,buf:2290,limit:25899827},
  {file:path.join(work,'master'),crf:16,rate:3330,buf:5310,limit:51000000}
 ];
 const sinks=copies.flatMap(({file,crf,rate,buf})=>[
  '-map','0:v:0','-map','1:a:0','-map_metadata','-1',
  '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
  '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-c:v','libx264','-preset','medium','-profile:v','high','-level','3.1','-g','48',
  '-crf',String(crf),'-maxrate',rate+'k','-bufsize',buf+'k','-threads:v','1',
  '-x264-params','aq-mode=3:aq-strength=0.82:ref=4:lookahead-threads=1',
  '-c:a','aac','-b:a','192k','-ar','48000','-ac','2','-threads:a','1',
  '-metadata','title=The Fallow Crown • Homecoming',
  '-metadata','comment=Act I • Story and gameplay','-metadata:s:a:0','language=eng',
  '-movflags','+faststart+write_colr',file+'.part.mp4'
 ]);
 const encoder=spawn('ffmpeg',[...safe,'-y','-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,
  '-framerate',String(fps),'-i','pipe:0','-i',score,...sinks],{stdio:['pipe','ignore','inherit']});
 const closed=once(encoder,'close');
 let failure=null,counter=0;encoder.stdin.on('error',err=>{failure=err});
 try{
  for await(const [n,canvas] of reel(art)){
   assert.equal(counter,n);counter++;
   if(failure)throw failure;
   if(!encoder.stdin.write(canvas.data()))await once(encoder.stdin,'drain');
  }
  encoder.stdin.end();assert.equal((await closed)[0],0,'Encoding error');assert.equal(counter,total);
  for(const {file,limit} of copies){
   tag(file+'.part.mp4');
   const bytes=fs.statSync(file+'.part.mp4').size;
   assert.ok(bytes<limit,'Oversize '+file+' '+bytes);console.log(file,bytes);
  }
  for(const {file} of copies)fs.renameSync(file+'.part.mp4',file+'.mp4');
 }finally{
  if(encoder.exitCode===null)encoder.kill();
 }
}
async function run(){
 fs.mkdirSync(work,{recursive:true});
 if(args[0]==='--tag'){tag(dest+'.mp4');tag(path.join(work,'master.mp4'));return}
 audit();const art=await prepare();
 if(args[0]==='--proof')return proof(art,args.slice(1));
 await cover(art);
 if(args[0]!=='--poster')await encode(art);
}
run().catch(e=>{console.error(e);process.exitCode=1});
