// A loopback-only browser audit of the published web files. Chromium emulates mobile screen sizes.
const fs=require('node:fs'),path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {root,films}=require('./timeline.cjs');
const parent=process.argv.includes('--repo')?path.join(root,'dist/screens'):films;
for(const ext of ['mp4','jpg','vtt'])assert.ok(fs.existsSync(path.join(parent,'homecoming.'+ext)));
const types={'mp4':'video/mp4','jpg':'image/jpeg','vtt':'text/vtt; charset=utf-8'};
const site=http.createServer((req,res)=>{
 if(req.url==='/')return res.writeHead(200,{'content-type':'text/html'}).end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Homecoming QA</title><style>body{margin:0;background:#08121a;display:grid;place-items:center;height:100dvh}video{display:block;width:100%;max-height:100dvh}*{box-sizing:border-box}</style><video playsinline preload="metadata" controls poster="/homecoming.jpg" src="/homecoming.mp4"><track kind="captions" label="English" src="/homecoming.vtt" srclang="en" default></video>');
 const ext=req.url.match(/^\/homecoming\.(mp4|vtt|jpg)$/)?.[1];
 if(!ext)return res.writeHead(204).end();
 const file=path.join(parent,'homecoming.'+ext);
 const size=fs.statSync(file).size;
 const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
 const start=range?+range[1]:0,end=Math.min(range?.[2]?+range[2]:size-1,size-1);
 if(start>=size)return res.writeHead(416,{'content-range':'bytes */'+size}).end();
 const headers={'content-type':types[ext],'accept-ranges':'bytes','content-length':end+1-start};
 if(range)headers['content-range']='bytes '+start+'-'+end+'/'+size;
 res.writeHead(range?206:200,headers);
 if(req.method==='HEAD')return res.end();
 const fileStream=fs.createReadStream(file,{start,end});
 res.on('close',()=>fileStream.destroy());
 fileStream.pipe(res);
});
(async()=>{
 await new Promise(done=>site.listen(0,'127.0.0.1',done));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,args:['--disable-dev-shm-usage','--disable-gpu','--renderer-process-limit=1']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 page.setDefaultTimeout(90000);
 await page.goto('http://127.0.0.1:'+site.address().port+'/');
 await page.waitForFunction(()=>{
  const v=document.querySelector('video');
  return v.readyState>=1&&v.textTracks[0].cues?.length===31;
 });
 const v=page.locator('video');
 const facts=await v.evaluate(v=>[v.videoWidth,v.videoHeight,v.duration,v.playsInline,v.textTracks[0].language]);
 console.log(facts);assert.deepEqual(facts,[1280,720,108,true,'en']);
 await page.tap('video');
 await v.evaluate(async v=>{if(v.paused){v.muted=true;await v.play()}});
 await page.waitForFunction(()=>document.querySelector('video').currentTime>.18);
 await v.evaluate(v=>v.pause());
 const points=[[390,844,12,'dead six years'],[844,390,36.4,'Lightning strikes'],[844,390,63.96,'gold ward'],[390,844,98.8,'in the bell'],[1280,720,103.21,'Homecoming']];
 for(const [width,height,t,copy] of points){
  await page.setViewportSize({width,height});
  await v.evaluate(async(v,t)=>{
   const reached=new Promise(resolve=>v.addEventListener('seeked',resolve,{once:true}));
   v.currentTime=t;await reached;
  },t);
  await page.waitForFunction(line=>Array.from(document.querySelector('video').textTracks[0].activeCues).some(c=>c.text.includes(line)),copy);
  const proof=await v.evaluate(v=>{
   const b=v.getBoundingClientRect(),c=document.createElement('canvas');
   c.width=96;c.height=54;
   const p=c.getContext('2d');p.drawImage(v,0,0,96,54);
   const img=p.getImageData(0,0,96,54).data;
   let brightness=0;for(let i=0;i<img.length;i+=4)brightness+=img[i]+img[i+1]+img[i+2];
   return [v.paused,b.x>=-.01&&b.right<=innerWidth+.01&&b.y>=-.01&&b.bottom<=innerHeight+.01,brightness/(96*54*3)>14,!v.error];
  });
  assert.deepEqual(proof,[true,true,true,true]);console.log(width+'×'+height,t,copy);
 }
 assert.deepEqual(errors,[]);console.log('Playback, captions, five seeks and two orientation changes passed.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>site.close());
