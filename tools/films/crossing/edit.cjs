// Run from the repository root after capture.cjs and music.py.
// The rough proof displays only recorded frames. The master requires
// every motion frame and always uses the original HUD at its native size.
const fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const {loadImage}=require('@napi-rs/canvas');
const {reel,width:W,height:H,fps,frames}=require('./cut.cjs');
const {root,raw,canvas,ctx,materials,poster,lower,interaction,finalCard,spot,fade,ease,wash}=require('./plates.cjs');
const dest=process.env.MOVIE||path.resolve(root,'../gameplay-1');
const stills=['review','hud','submenu','defence'];
const args=process.argv.slice(2);
const rough=args.includes('--rough');
const base=rough?path.join(root,'rough'):dest;
function sources(s){
 if(!s.route)return Array.from({length:s.n},()=>-1);
 const desired=Array.from({length:s.n},(_,i)=>s.start+i);
 const captured=desired.filter(f=>fs.existsSync(raw(f)));
 if(!captured.length)throw Error('Missing entire shot '+s.name);
 if(stills.includes(s.framing)&&captured.length===1)return desired.map(()=>captured[0]);
 if(!rough&&captured.length!==s.n)throw Error('Missing '+(s.n-captured.length)+' frames from '+s.name);
 let index=0;
 return desired.map(i=>{
  if(index+1<captured.length&&captured[index+1]<=i)index++;
  return captured[index]
 })
}
function draw(c,art,s,n,im){
 const t=(n-s.start)/(s.n-1),ui=stills.includes(s.framing),jobs=s.framing==='wardrobe';
 if(!s.route){finalCard(c,art,t);return}
 // The game renders all camera movement. Only a settling move on the
 // decision screens is editorial. It preserves the HUD's safe margins.
 const z=ui?1+.011*ease(t,.02,.99):1;
 const ox=ui?W*.515:0,oy=ui?H*.675:0;
 c.save();c.translate(ox*(1-z),oy*(1-z));c.scale(z,z);c.drawImage(im,0,0,W,H);
 if(ui||jobs)interaction(c,s.name,t);
 c.restore();
 if(!ui&&!jobs){
  c.drawImage(art.veil,0,0);
  lower(c,art,s.name,t,s.n)
 }
 if(s.name==='spire'){
  const alpha=ease(t,.53,1);
  // Match the native amber column to the gold halo on the end card.
  spot(c,636,240,311+544*alpha,'255,197,91',alpha*.37);
  wash(c,fade('252,212,125',alpha*.829))
 }
}
async function render(art){
 const shots=reel.map(s=>({s,list:sources(s)}));
 const music=path.join(root,'score.wav');
 if(!fs.existsSync(music))throw Error('Run music.py first');
 const img=canvas(),c=ctx(img);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 // Encode the web copy and the higher bitrate master directly from the
 // same RGBA frames. Neither output incurs a second compression pass.
 const prints=[{base,rate:2700,buffer:5200,limit:24000000}];
 if(!rough)prints.push({base:path.join(root,'master'),rate:4520,buffer:7800,limit:40000000});
 const outputs=prints.flatMap(({base,rate,buffer})=>{
 const target=rough?['-preset','veryfast','-crf','22']:['-preset','fast','-crf','18'];
 return ['-map','0:v:0','-map','1:a:0','-map_metadata','-1',
   '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
   '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
   '-c:v','libx264',...target,'-profile:v','high','-level','3.1',
   '-maxrate',rate+'k','-bufsize',buffer+'k','-threads','1','-g','48',
   // Static gain from the measured -15.01 LUFS, -2.19 dBTP PCM mix.
   '-af','volume=-1dB','-c:a','aac','-b:a','176k','-ar','48000','-ac','2',
   '-metadata','title=The Fallow Crown • The Crossing',
   '-metadata','comment=Glassfen gameplay montage, Act I','-movflags','+faststart',base+'.part.mp4'];
 });
 const ff=spawn('ffmpeg',['-hide_banner','-nostdin','-v','error','-y','-threads','1',
   '-filter_threads','1','-filter_complex_threads','1',
   '-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-framerate',String(fps),'-i','pipe:0',
   '-i',music,...outputs],
   {stdio:['pipe','ignore','inherit']});
 const closed=once(ff,'close');let sent=0;
 try{
  for(const {s,list} of shots){
   let last=null,im=null;
   console.log(new Date().toISOString(),s.start,s.name,new Set(list).size);
   for(let i=0;i<list.length;i++){
    const f=list[i],n=s.start+i;
    if(f!==last&&f>=0){im=await loadImage(raw(f));last=f}
    draw(c,art,s,n,im);
    if(!ff.stdin.write(img.data()))await once(ff.stdin,'drain');
    sent++;
    // Keep native image buffers short-lived in a shared capture session.
    if(sent%24===0)global.gc?.();
   }
  }
 }finally{ff.stdin.end()}
 const [rc]=await closed;
 if(rc||sent!==frames)throw Error('Video stopped at frame '+sent+', ffmpeg exit '+rc);
 for(const {base,limit} of prints){
  const film=base+'.part.mp4',size=fs.statSync(film).size;
  if(size>=limit)throw Error(film+' exceeds '+limit/1e6+' MB');
  fs.renameSync(film,base+'.mp4');
  console.log('Finished',base+'.mp4',sent+' frames, '+(size/1e6).toFixed(2)+' MB',new Date().toISOString())
 }
}
async function proofs(art,ids){
 const img=canvas(),c=ctx(img);
 for(const n of ids){
  const s=reel.find(t=>n>=t.start&&n<t.end);
  if(!s)throw Error('Outside the edit '+n);
  let frame=n;if(stills.includes(s.framing)&&!fs.existsSync(raw(frame)))frame=s.start;
  const src=s.route?await loadImage(raw(frame)):null;
  draw(c,art,s,n,src);
  fs.writeFileSync(path.join(root,'proof-'+n+'.jpg'),img.toBuffer('image/jpeg',96));
 }
}
(async()=>{
 fs.mkdirSync(path.dirname(base),{recursive:true});
 const art=await materials();
 const cover=await poster(art);
 fs.writeFileSync(base+'.jpg',cover.toBuffer('image/jpeg',96));
 fs.copyFileSync(path.join(__dirname,'crossing.vtt'),base+'.vtt');
 fs.copyFileSync(path.join(__dirname,'cue-sheet.md'),base+'.md');
 const ids=args.filter(n=>/^\d+$/.test(n)).map(Number);
 if(ids.length)await proofs(art,ids);
 else if(!args.includes('--poster'))await render(art)
})().catch(err=>{console.error(err);process.exitCode=1});

