// Build the mobile walkthrough from the exact frames and touch positions
// captured by capture.cjs. The guide strip sits below the original viewport.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {spawn,execFileSync}=require('node:child_process');
const {once}=require('node:events');
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const out=path.resolve(process.env.FILM_DIR||'films'),work=path.join(out,'village-takes');
const shrine=path.resolve(__dirname,'../../../dist/shrine');
const {frames,dpr,landscape,errors}=JSON.parse(fs.readFileSync(path.join(work,'takes.json')));
const W=landscape.width*dpr,H=W*9/16,screen=landscape.height*dpr;
const rate=24,audioRate=48000;
const phases=['I   ·   THE DRY BOOT','II   ·   FERRY EXCHANGE','III   ·   THE ACT MAP','IV   ·   GLASSFEN'];
const rows=[
 ['town',54,0,'Open The Dry Boot with 100 silver.'],
 ['ivo',58,0,'Hire Ivo for 38 silver. His arrows reach five tiles.'],
 ['ivo-hired',34,0,'Select Sela Rill.'],
 ['sela',54,0,'Hire Sela for 44 silver. She can freeze water.'],
 ['company',48,0,'Both allies are deployed. Go back to town.'],
 ['deployed',46,1,'Take your last 18 silver to the Ferry Exchange.'],
 ['buy',55,1,'Buy Amber Tonic for 10 silver. It restores 10 HP.'],
 ['tonic',52,1,'Spend 8 silver on Willow Balm to cure poison.'],
 ['stocked',38,1,'Tap Sell to check resale prices.'],
 ['sell',42,1,'Keep your supplies and return to town.'],
 ['quay',35,2,'Open the Act map.'],
 ['map',51,2,'Choose Enter battle at Glassfen.'],
 ['warden',39,3,'Tap Next to read the opening scene.'],
 ['mara',37,3,'Tap Next to read the opening scene.'],
 ['queen',47,3,'Tap Begin battle to deploy your party.'],
 ['glassfen',72,3,'Mara, Ivo and Sela are ready at Glassfen.']
];
let total=0;
assert.deepEqual(errors,[]);
assert.deepEqual(frames.map(f=>f.id),rows.map(r=>r[0]));
const shots=rows.map(([id,n,phase,text],i)=>{
 const start=total;total+=n;
 return {...frames[i],n,start,end:total,phase,text};
});
const seconds=total/rate,channelCount=2;
const tstamp=n=>new Date(Math.round(n*1000/rate)).toISOString().slice(11,23);
function captions(){
 const cues=[];
 for(const a of shots){
  const prior=cues.at(-1);
  if(a.text===prior?.text)prior.end=a.end;
  else cues.push({...a});
 }
 const data=['WEBVTT','','NOTE','Reedmarket · English touch guide',''];
 for(const a of cues)data.push(tstamp(a.start)+' --> '+tstamp(a.end)+' line:12%',a.text,'');
 fs.writeFileSync(path.join(out,'village.vtt'),data.join('\n')+'\n');
}
function score(){
 const clip=new Float32Array(seconds*audioRate*channelCount);
 const cache=new Map();
 function mix(id,start,gain,loop=false){
  if(!cache.has(id)){
   const src=path.join(shrine,'sound',id+'.mp3');
   const bytes=execFileSync('ffmpeg',['-v','error','-i',src,'-t',String(seconds),'-ac','2','-ar',String(audioRate),'-f','f32le','pipe:1'],{maxBuffer:24<<20});
   cache.set(id,new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4));
  }
  const cue=cache.get(id),offset=Math.round(start*audioRate)*2;
  for(let i=0;i<clip.length-offset&&(loop||i<cue.length);i++)clip[offset+i]+=cue[i%cue.length]*gain;
 }
 mix('music',0,.591);mix('ambient',0,.315,true);
 for(const a of shots){
  if(!a.tap)continue;
  const time=(a.end-2)/rate;
  mix(a.act==='back'?'cancel':'select',time,.571);
  if(a.act==='hire'||a.act==='buy')mix('confirm',time+.062,.72);
 }
 let square=0,peak=0;
 for(const v of clip){square+=v*v;peak=Math.max(peak,Math.abs(v))}
 const gain=Math.min(.835/peak,.075/Math.sqrt(square/clip.length));
 for(let i=0;i<clip.length;i+=2){
  const t=i*.5/audioRate;
  const ramp=Math.min(1,t/.49,(seconds-t)/1.21);
  const k=gain*ramp*ramp*(3-2*ramp);
  clip[i]*=k;clip[i+1]*=k;
 }
 fs.writeFileSync(path.join(work,'audio.f32'),Buffer.from(clip.buffer));
}
for(const [file,font] of [['cinzel','Cinzel'],['source','Source']]){
 assert.ok(GlobalFonts.registerFromPath(path.join(shrine,'vendor',file+'.woff2'),font));
}
const canvas=createCanvas(W,H),g=canvas.getContext('2d');
const tau=Math.PI*2;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
function diamond(x,y,w,h,color){
 g.fillStyle=color;g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y-h);g.lineTo(x+w,y);g.lineTo(x,y+h);g.closePath();g.fill();
}
function star(x,y,r){
 g.save();g.translate(x,y);
 for(let i=0;i<8;i++){
  const d=i%2?.643:1;
  diamond(0,-r*d*.49,r*.143,r*.504*d,'#ffd991');
  g.rotate(Math.PI/4);
 }
 g.restore();
}
function guide(a){
 const bg=g.createLinearGradient(0,screen,0,H);
 bg.addColorStop(0,'#1a2831');bg.addColorStop(1,'#08111a');
 g.fillStyle=bg;g.fillRect(0,screen,W,H-screen);
 const gold=g.createLinearGradient(0,0,W,0);
 for(const [k,c] of [[0,'#78502a'],[.46,'#ffde94'],[1,'#986235']])gold.addColorStop(k,c);
 g.fillStyle=gold;g.fillRect(0,screen,W,3);
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 g.font='600 28px Cinzel';g.letterSpacing='2.6px';
 const title=phases[a.phase],y=screen+41;
 const w=g.measureText(title).width;
 g.strokeStyle=g.fillStyle='#edbd70';g.lineWidth=.72;
 g.strokeText(title,W/2,y);g.fillText(title,W/2,y);
 for(const d of [-1,1]){
  const x=W/2+d*(w*.5+26);
  star(x,y,10);
  g.fillStyle=gold;g.fillRect(x+14*d,y,124*d,1.3);
  diamond(x+143*d,y,5,3,'#c7a361');
 }
 g.letterSpacing='0px';g.font='600 48px Source';g.fillStyle=g.strokeStyle='#ffefd0';g.lineWidth=1.675;
 assert.ok(g.measureText(a.text).width<W-88,'Caption width '+a.id);
 g.strokeText(a.text,W/2,screen+95);g.fillText(a.text,W/2,screen+95);
}
function marker(tap,progress){
 const {x,y,height}=tap;
 g.save();g.translate(x*dpr,y*dpr);
 const t=clamp(progress);
 g.globalAlpha=ease(t*4);
 const pulse=ease((t-.58)*3.1),target=Math.min(53,Math.max(34,height*dpr*.49));
 const radius=target*(1.64-.66*ease(t*1.6)-.23*pulse);
 const line=(r,w,c)=>{
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,tau);g.stroke();
 };
 const halo=g.createRadialGradient(0,0,0,0,0,radius*1.69);
 halo.addColorStop(0,'#ffdf7123');halo.addColorStop(.52,'#ffa30728');halo.addColorStop(1,'#ffc03500');
 g.fillStyle=halo;g.fillRect(-radius*2,-radius*2,radius*4,radius*4);
 line(radius,11,'#21160cd1');line(radius,6,'#ffb832');line(radius-1,2.4,'#ffffcd');line(radius+9,1.9,'#ffde89');
 for(let i=0;i<4;i++){diamond(0,radius+8,5,11,'#fff6bb');g.rotate(tau*.25)}
 if(pulse>0){
  g.globalAlpha=pulse;
  g.fillStyle='#ffcd4da5';g.beginPath();g.arc(0,0,13*pulse,0,tau);g.fill();
  g.fillStyle='#fff9bf';g.beginPath();g.arc(0,0,7*pulse,0,tau);g.fill();
 }
 g.restore();
}
function createEncoder(){
 return spawn('ffmpeg',[
  '-hide_banner','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(rate),'-i','pipe:0',
  '-f','f32le','-ar','48000','-ac','2','-i',path.join(work,'audio.f32'),
  '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
  '-c:v','libx264','-preset','veryfast','-threads','2','-crf','18','-maxrate','2330k','-bufsize','2870k','-g','48',
  '-profile:v','high','-level','4.1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-c:a','aac','-b:a','152k','-movflags','+faststart','-metadata','title=The Fallow Crown · Reedmarket',
  path.join(out,'village.mp4')],{stdio:['pipe','ignore','inherit']});
}
(async()=>{
 captions();score();
 const encoder=createEncoder();let prior;
 const exit=once(encoder,'exit');
 for(const a of shots){
  const image=await loadImage(path.join(work,a.id+'.jpg'));
  assert.equal(image.width,W);assert.equal(image.height,screen);
  const dissolve=prior?(prior.page===a.page?2:5):0;
  let still;
  for(let frame=0;frame<a.n;frame++){
   const touch=a.tap&&frame>=a.n-16;
   let pixels;
   if(frame>=dissolve&&!touch&&still)pixels=still;
   else{
    g.drawImage(image,0,0);
    if(frame<dissolve){
     g.globalAlpha=1-ease((frame+1)/(dissolve+1));g.drawImage(prior.image,0,0);g.globalAlpha=1;
    }
    guide(a);
    if(touch)marker(a.tap,(frame-a.n+17)/16);
    if(frame===0&&a.id==='town')fs.writeFileSync(path.join(out,'village.jpg'),canvas.toBuffer('image/jpeg',96));
    if(a.n-frame===5&&touch)fs.writeFileSync(path.join(work,a.id+'-guide.jpg'),canvas.toBuffer('image/jpeg',94));
    pixels=canvas.data();
    if(frame>=dissolve&&!touch)still=pixels;
   }
   if(!encoder.stdin.write(pixels))await once(encoder.stdin,'drain');
  }
  console.log(a.id,tstamp(a.start),tstamp(a.end));
  prior={...a,image};
 }
 encoder.stdin.end();
 assert.equal((await exit)[0],0,'ffmpeg failed');
 const target=path.join(out,'village.mp4');
 assert.ok(fs.statSync(target).size<12000000,'Video exceeds 12 MB');
 const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',target]));
 assert.deepEqual(probe.streams.map(s=>s.codec_name),['h264','aac']);
 assert.equal(+probe.streams[0].nb_frames,total);assert.equal(probe.streams[0].r_frame_rate,'24/1');
 console.log('Verified',total,'frames,',seconds,'seconds,',fs.statSync(target).size,'bytes');
})().catch(err=>{console.error(err);process.exit(1)});
