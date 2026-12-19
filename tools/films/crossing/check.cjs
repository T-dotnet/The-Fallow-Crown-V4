// Check the cut against the same game code that supplied the photographs.
// --plan validates all claims without requiring a render.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {reel,paths,width,height,fps,frames}=require('./cut.cjs');
const root=process.env.CROSSING||'/tmp/films/crossing';
const game=process.env.GAME||path.resolve(__dirname,'../../../dist');
const dest=process.env.MOVIE||path.resolve(root,'../gameplay-1');

function captions(file){
 const text=fs.readFileSync(file,'utf8').trim();
 assert(text.startsWith('WEBVTT\n\n'));
 let end=0;
 const parse=s=>s.split(':').reduce((n,val)=>n*60+Number(val),0);
 const parts=text.split(/\n\n+/).slice(1).filter(p=>!p.startsWith('NOTE'));
 assert.equal(parts.length,19);
 for(const cue of parts){
  const [stamp,...body]=cue.split('\n');
  const times=stamp.match(/^(\d\d:\d\d:\d\d\.\d{3}) --> (\d\d:\d\d:\d\d\.\d{3})(?: line:\d+%)?$/);
  assert(times,stamp);
  const a=parse(times[1]),b=parse(times[2]);
  assert(a>=end&&b-a>1.3&&b<=frames/fps,stamp);
  assert(body.length>0&&body.length<=3);
  assert(body.every(line=>line.length<=48),cue);
  end=b;
 }
 console.log('Verified',parts.length,'non-overlapping English cues');
}
async function plan(){
 globalThis.location={search:''};
 const {issue,start}=await import(path.join(game,'shrine/encounter.mjs'));
 const {reward,equip,createProfile,rank,unlocked}=await import(path.join(game,'shrine/jobs.mjs'));
 const routes={},events={};
 let won,confirmed=0;
 for(const [name,orders] of Object.entries(paths)){
  const advanced=['cantor','duelist'].includes(name);
  let profile=advanced?equip(won,'job',name):createProfile();
  if(advanced)assert.equal(profile.job,name);
  let state=start(profile);
  const list=[];
  for(const key of orders.split(' ')){
   const [action,tile]=key.split('.');
   const command=issue(state,action,tile);
   assert(command,name+' '+key);confirmed++;
   for(const e of command.events){profile=reward(profile,e);list.push(e)}
   state=command.state;
  }
  routes[name]=list;
  if(name==='crown'){
   assert.equal(state.result,'win');
   won=reward(profile,{kind:'win'});
   assert.equal(rank(won,'warden'),4);assert.equal(won.jp.warden,88);
   assert(unlocked(won,'cantor')&&unlocked(won,'duelist'));
  }
 }
 let count=0;
 for(const s of reel){
  assert.equal(s.start,count);count+=s.n;
  if(!s.route)continue;
  const [kind,to]=s.key.split('.');
  const e=routes[s.route].find(e=>e.kind===kind&&(!to||to===e.to));
  assert(e,'Missing '+s.name);
  events[s.name]=e;
 }
 assert.equal(count,frames);assert.equal(count/fps,62.5);
 assert.equal(events.rain.weather,'Storm');
 assert.equal(events.rain.frame.turn,4);
 assert.equal(events.bolt.damage[0].amount,7);
 assert.deepEqual(events.torch.tiles,['H6','G6']);
 assert.deepEqual(events.current.defeated,['mire']);
 assert.equal(events.current.damage.find(a=>a.id==='mara').amount,5);
 assert.equal(events.freeze.frame.ice.G6-events.freeze.frame.turn,2);
 assert.deepEqual(events.bridge.path,['F6','G6','H6','I6']);
 assert.deepEqual(events.return.defeated,['mire']);
 assert.deepEqual(events.sun.hits,['extra']);
 assert.equal(events.lunge.landing,'F6');assert.equal(events.lunge.to,'G6');
 assert.equal(events.last.to,'K6');
 console.log('Verified',confirmed,'accepted orders,',reel.length,'cuts and the job unlocks');
 captions(path.join(__dirname,'crossing.vtt'))
}
function video(file,limit){
 const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file]));
 const v=info.streams.find(x=>x.codec_type==='video'),a=info.streams.find(x=>x.codec_type==='audio');
 assert.equal(v.codec_name,'h264');assert.equal(v.pix_fmt,'yuv420p');
 assert.equal(v.width,width);assert.equal(v.height,height);assert.equal(v.color_space,'bt709');
 assert.equal(v.avg_frame_rate,fps+'/1');assert.equal(+v.nb_frames,frames);
 assert.equal(a.codec_name,'aac');assert.equal(a.channels,2);assert.equal(+a.sample_rate,48000);
 assert(Math.abs(+v.duration-+a.duration)<.044);
 assert(+info.format.size<limit);
 assert.equal(fs.readFileSync(dest+'.vtt','utf8'),fs.readFileSync(path.join(__dirname,'crossing.vtt'),'utf8'));
 const jpeg=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',dest+'.jpg'])).streams[0];
 assert.equal(jpeg.width,width);assert.equal(jpeg.height,height);
 const bytes=fs.readFileSync(file);
 assert(bytes.indexOf('moov')>=0&&bytes.indexOf('moov')<bytes.indexOf('mdat'),'Missing fast start');
 execFileSync('ffmpeg',['-hide_banner','-nostdin','-v','error','-xerror','-threads','1',
   '-filter_threads','1','-i',file,'-f','null','-'],{stdio:['ignore','ignore','inherit']});
 console.log('Decoded',file,info.format.duration+'s,',(+info.format.size/1e6).toFixed(2)+' MB,',v.width+'×'+v.height,v.avg_frame_rate,a.codec_name,a.channel_layout);
}
plan().then(()=>{
 if(process.argv.includes('--plan'))return;
 video(dest+'.mp4',24000000);
 video(path.join(root,'master.mp4'),40000000);
}).catch(e=>{console.error(e);process.exitCode=1});

