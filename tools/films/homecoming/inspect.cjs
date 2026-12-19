// Check timestamps, story and gameplay anchors, post-encode sound, every video
// frame and all subtitle cues. Run with --plan before rendering, or --repo
// to audit the shipped copies without the original footage.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events');
const {root,work,films,width,height,fps,total,shots}=require('./timeline.cjs');
const {voices,places}=require('./scriptorium.cjs');
const repo=process.argv.includes('--repo'),plan=process.argv.includes('--plan');
const base=repo?path.join(root,'dist/screens/homecoming'):path.join(films,'homecoming');
const master=repo?path.join(root,'art/films/homecoming.mp4'):path.join(work,'master.mp4');
const captionFile=path.join(__dirname,'english.vtt');
const parameters=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_format','-show_streams','-of','json',file]));
const sec=value=>value.split(':').reduce((n,x)=>60*n+Number(x),0);
const trim=s=>s.toLowerCase().replace(/\s+/gu,' ').trim();
async function story(){
 const {chapters,town,acts}=await import(path.join(root,'dist/shrine/chronicle.mjs'));
 const {candidates}=await import(path.join(root,'dist/shrine/provisions.mjs'));
 const text=chapters.flatMap(c=>[...c.opening,...c.closing].map(t=>t.line));
 for(const [name,[who,words]] of Object.entries(voices)){
  // Name the street from Sera's preceding cue, so "there" is explicit.
  const line=words.join(' ').replace(/^Candle Row\. /,'');
  assert.ok(text.some(t=>t.includes(line)),name+' • '+who+' • '+line);
 }
 const maps=Object.values(places).filter(s=>s[0]);
 assert.deepEqual(maps.map(x=>x[1]),chapters.map(c=>c.title));
 assert.equal(places.atlas[1],acts[0].title);
 assert.equal(places.market[1],town.name);
 const recruit=candidates.find(c=>c.id==='archer');
 assert.equal(recruit.name,'Ivo Ash');assert.equal(recruit.cost,38);
 const list=fs.readFileSync(captionFile,'utf8').trim().split(/\n\n+/);
 assert.equal(list.shift(),'WEBVTT');assert.equal(list.length,31);
 let last=0;
 const cues=list.map(cue=>{
  const [stamp,...body]=cue.split('\n');
  const times=stamp.match(/^(\d\d:\d\d:\d\d\.\d{3}) --> (\d\d:\d\d:\d\d\.\d{3})(?: line:\d+%)?$/);
  assert.ok(times,stamp);const start=sec(times[1]),end=sec(times[2]);
  assert.ok(start>=last&&end-start>=1.5&&end<=total/fps,stamp);
  assert.ok(body.length>0&&body.length<=3,cue);
  assert.ok(body.every(t=>t.length<=48),cue);
  assert.ok(body.join(' ').length/(end-start)<22.5,'Fast cue '+cue);last=end;
  return {start,end,copy:trim(body.join(' '))};
 });
 assert.equal(last,108);
 for(const [key,[name,words]] of Object.entries(voices)){
  const s=shots.find(shot=>shot.name===key),c=cues.find(c=>c.start<=s.start/fps+.01&&c.end>s.start/fps);
  assert.ok(c&&c.copy.includes(trim(name+' — '+words.join(' '))),key);
 }
 for(const s of shots.filter(s=>s.hit)){
  const [second,target]=s.hit;
  assert.equal(s.index(Math.round(second*fps)),target,s.name);
 }
 console.log('Checked',maps.length,'maps,',Object.keys(voices).length,'dialogue cards,',cues.length,'English cues and seven timed impacts.');
}
function checkFile(file,limit){
 const m=parameters(file);
 assert.equal(m.streams.length,2);
 const [v,a]=m.streams;
 assert.equal(v.width,width);assert.equal(v.height,height);assert.equal(v.avg_frame_rate,fps+'/1');
 assert.equal(Number(v.nb_frames),total);
 assert.equal(v.codec_name,'h264');assert.equal(v.pix_fmt,'yuv420p');
 for(const k of ['color_space','color_transfer','color_primaries'])assert.equal(v[k],'bt709');
 assert.equal(a.codec_name,'aac');assert.equal(a.channels,2);assert.equal(Number(a.sample_rate),48000);
 for(const s of [v,a,m.format]){
  assert.equal(+s.start_time,0);assert.ok(Math.abs(+s.duration-108)<.002,'duration '+s.duration);
 }
 assert.ok(+m.format.size<limit,String(m.format.size));
 const top=Buffer.alloc(262144),f=fs.openSync(file,'r');
 try{fs.readSync(f,top,0,top.length,0)}finally{fs.closeSync(f)}
 const meta=top.indexOf('moov'),media=top.indexOf('mdat');
 assert.ok(meta>=0&&(media<0||meta<media),'moov must precede mdat');
 console.log(file,Number(m.format.size),'bytes,',v.width+'×'+v.height,v.avg_frame_rate,'fps,',v.duration,'seconds.');
}
async function scan(file){
 // A full decoder pass, then a miniature luminance readback. A repeat is
 // accepted in a menu hold, but never a missing interior shot.
 const scan=spawn('ffmpeg',['-hide_banner','-nostdin','-xerror','-threads','1','-filter_threads','1',
  '-i',file,'-map','0:v:0','-vf','scale=160:90:flags=area,format=gray','-threads','1','-f','rawvideo','pipe:1',
  '-map','0:a:0','-af','ebur128=peak=true:framelog=verbose','-f','null','-'],
  {stdio:['ignore','pipe','pipe']});
 const done=once(scan,'close');
 let stderr='';scan.stderr.on('data',data=>{stderr=(stderr+data).slice(-4096)});
 let frame=0,read=0,previous=Buffer.alloc(160*90),current=Buffer.alloc(160*90);
 const dim=[],high=[],motion=new Array(total).fill(0);
 for await(const data of scan.stdout){
  for(let p=0;p<data.length;){
   const n=Math.min(data.length-p,current.length-read);
   data.copy(current,read,p,p+n);p+=n;read+=n;
   if(read===current.length){
    let brightness=0,delta=0;
    for(let i=0;i<read;i++){brightness+=current[i];delta+=Math.abs(previous[i]-current[i])}
    if(brightness/read<6)dim.push(frame);
    if(brightness/read>248)high.push(frame);
    motion[frame++]=delta/read;
    [previous,current]=[current,previous];read=0;
   }
  }
 }
 assert.equal((await done)[0],0,stderr);assert.equal(read,0);assert.equal(frame,total);
 const levels=stderr.slice(stderr.lastIndexOf('Summary:'));
 const loud=Number(levels.match(/I:\s*([-.\d]+) LUFS/)?.[1]),peak=Number(levels.match(/Peak:\s*([-.\d]+) dBFS/)?.[1]);
 console.log('Decoded',frame,'frames at',loud,'LUFS,',peak,'dBTP. Dark frames',dim.length);
 assert.ok(Math.abs(loud+15)<.65&&peak<=-.8,levels);
 assert.deepEqual(high,[],'Overexposed shots');
 assert.deepEqual(dim.filter(n=>n>23&&n<2560&&(n<2313||n>2329)),[],'Lost picture');
 for(const shot of shots.filter(s=>s.hi>s.lo)){
  const moving=motion.slice(shot.start+1,shot.end).filter(x=>x>.18).length;
  const min=shot.name==='decision'?.035:.32;
  assert.ok(moving>min*(shot.n-1),shot.name+' only '+moving+' moving frames');
 }
 return motion;
}
async function main(){
 await story();if(plan)return;
 assert.equal(fs.readFileSync(base+'.vtt','utf8'),fs.readFileSync(captionFile,'utf8'));
 const still=parameters(base+'.jpg').streams[0];
 assert.equal(still.width,width);assert.equal(still.height,height);
 checkFile(base+'.mp4',24.7*1024*1024);
 checkFile(master,51000000);
 const a=await scan(base+'.mp4'),b=await scan(master);
 for(const s of shots.filter(s=>s.name!=='silence')){
  assert.ok(Math.abs(a[s.start]-b[s.start])<7,'Cut drift at '+s.name);
 }
 console.log('Verified both 108-second copies, audio, poster and English captions.');
}
main().catch(e=>{console.error(e);process.exitCode=1});
