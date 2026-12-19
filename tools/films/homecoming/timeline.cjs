// Homecoming. Cuts are half-open intervals on the same 24 Hz clock as foley.hpp.
// Two-point retimes align an impact to the score without delaying the wind-up.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..');
const films=process.env.FILM_DIR||'/tmp/films';
const work=path.join(films,'homecoming');
const scratch=process.env.RUSHES||'/tmp';
const width=1280,height=720,fps=24,total=108*fps;
const frames=(dir,digits=4,prefix='')=>n=>path.join(dir,prefix+String(n).padStart(digits,'0')+'.jpg');
const field=key=>frames(path.join(work,'live',key));
const borrowed=key=>frames(path.join(films,'company',key));
const grid=key=>frames(path.join(scratch,key+'-film'),6);
const actor=name=>frames(path.join(scratch,'whisper-ts'),3,name+'-');
const scene=key=>()=>path.join(root,'art/masters',key+'.png');
const still=key=>()=>path.join(films,'company/hud',key+'.jpg');
const atlas=frames(path.join(scratch,'fg-atlas-final-frames'),3);
const board=name=>()=>path.join(scratch,'fg-189-qa','road-qa-'+name+'-film.jpg');
const crossing=path.join(root,'art/films/gameplay-1.mp4');
const dawn=path.join(scratch,'whisper-ts/dawn.mp4');
const shots=[];
function take(end,name,source,lo=0,hi=lo,hit=null){
 const start=shots.at(-1)?.end||0,n=end-start;
 const index=frame=>{
  const x=frame-start;
  if(hit){
   const [second,target]=hit,m=Math.round(second*fps)-start;
   if(x<=m)return lo+(target-lo)*x/m;
   return target+(hi-target)*(x-m)/(n-1-m);
  }
  return lo+(hi-lo)*x/(n-1);
 };
 assert.ok(n>0&&Number.isInteger(n));
 shots.push({name,start,end,n,source,lo,hi,index,hit,video:typeof source==='string'});
}
// The voice of the queen comes first, before the court that bears her seal.
take(70,  'dawn',dawn,0,69);
take(120, 'shrine',field('shrine'),0,49);
take(240, 'flood',scene('flood'));
take(372, 'child',actor('child'),0,107);
take(480, 'landing',field('landing'),0,70);
take(600, 'order',actor('vow'),0,119);
// Preserve the true game's button labels, cost readouts and targeting artwork.
take(696, 'decision',crossing,180,269);
take(735, 'footsteps',grid('glassfen'),28,57);
take(768, 'ice',crossing,747,779);
take(840, 'parry',grid('glassfen'),131,171,[33.4,150]);
take(912, 'bolt',grid('glassfen'),77,130,[36.3,100]);
take(996, 'atlas',atlas,0,239);
take(1048,'market',borrowed('quay'),0,51);
take(1084,'hire',still('ivo'));
take(1104,'crew',still('ivo-joined'));
take(1152,'armour',crossing,954,1001);
take(1200,'duelist',crossing,1104,1151);
take(1236,'ford',board('ford'));
take(1296,'alder',field('alder'),0,59);
take(1380,'ember',field('fire'),0,56,[55.8,25]);
take(1464,'lanterns',field('three'),0,63);
take(1587,'oath',borrowed('oath'),0,122);
take(1692,'rescue',scene('rescue'));
take(1731,'salt',field('stairs'),0,38);
take(1764,'folio',field('folio'),0,32);
take(1884,'ledger',scene('ledger'));
take(1924,'kiln',field('coal'),0,39);
take(1980,'glaze',field('seal'),0,55,[81,21]);
take(2012,'strike',field('steel'),0,31);
take(2076,'gate',field('wheel'),0,63);
take(2160,'monument',field('mother'),0,67);
take(2203,'fist',grid('fg-bell'),57,101,[90.9,79]);
take(2244,'incense',grid('fg-bell'),187,229,[92.7,211]);
take(2289,'fracture',grid('fg-bell'),391,435,[94.4,414]);
take(2313,'heart',grid('fg-bell'),449,473);
take(2316,'silence',null);
take(2424,'vesna',scene('queen'));
take(2592,'title',scene('mara-halo'));
assert.equal(shots.at(-1).end,total);
const score=path.join(films,'homecoming-score.wav');
function audit(){
 for(const take of shots){
  const {name,source,lo,hi,start,end,index,video,hit}=take;
  assert.equal(index(start),lo);assert.equal(index(end-1),hi);
  if(!source)continue;
  if(hit)assert.equal(index(Math.round(hit[0]*fps)),hit[1]);
  if(video){assert.ok(fs.existsSync(source),name);continue}
  for(let i=lo;i<=hi;i++)assert.ok(fs.existsSync(source(i)),name+' • '+source(i));
 }
 assert.ok(fs.existsSync(path.join(root,'art/masters/wordmark.png')));
 const buf=Buffer.alloc(44),fd=fs.openSync(score,'r');
 try{fs.readSync(fd,buf,0,44,0)}finally{fs.closeSync(fd)}
 assert.equal(buf.readUInt32LE(24),48000);
 assert.equal(buf.readUInt32LE(40),48000*6*108);
 const oath=shots.find(s=>s.name==='oath');
 assert.deepEqual([oath.start,oath.n],[1464,123]);
 console.log('Checked',shots.length,'cuts and',total,'frames with',108*48000,'samples per channel.');
}
if(require.main===module)audit();
module.exports={root,films,work,width,height,fps,total,shots,score,audit};
