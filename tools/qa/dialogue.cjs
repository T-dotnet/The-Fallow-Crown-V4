// Real MP3 decode and mobile controls, including autoplay restrictions.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fg-voices/proof';
fs.mkdirSync(out,{recursive:true});
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,
  args:['--disable-dev-shm-usage','--autoplay-policy=user-gesture-required','--disable-webgl']});
 try{
 const errors=[];
 const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,
  ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1',reducedMotion:'reduce'});
 page.setDefaultTimeout(75000);
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
 await page.addInitScript(()=>{
  window.starts=[]; window.stops=0;
  const proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
  proto.start=function(...args){
   if(this.buffer.duration>15)window.starts.push({length:this.buffer.duration,at:args[1],limit:args[2]});
   return start.apply(this,args);
  };
  proto.stop=function(...args){if(this.buffer.duration>15)window.stops++;return stop.apply(this,args)};
 });
 await page.goto(base+'/crown.html?screen=diary&edition=complete');
 const q=k=>page.locator('[data-film="'+k+'"]');
 const tap=key=>q(key).tap();
 const snap=key=>page.screenshot({path:out+'/'+key+'.jpg',quality:90});
 const film=async id=>page.evaluate(async id=>{
  const c=await import('/shrine/cinema.mjs');
  window.done=c.playFilm(id,{prefs:{sound:false,reduce:true},replay:true});
 },id);
 await film('glassfen-in');
 await page.locator('dialog.cinema.is-ready').waitFor();
 await page.waitForFunction(()=>['blocked','ready'].includes(document.querySelector('[data-film=voice]').dataset.state));
 await snap('intro');
 if(await q('listen').isVisible()){console.log('audio locked until gesture');await tap('listen')}
 await page.waitForFunction(()=>window.starts.length>0);
 await tap('pause');
 assert.ok(await page.evaluate(()=>window.stops>0));
 await page.locator('dialog.cinema input').evaluate(el=>{el.value='1.25';el.dispatchEvent(new Event('input'))});
 const before=await page.evaluate(()=>window.starts.length);
 await tap('pause');
 await page.waitForFunction(n=>window.starts.length>n,before);
 assert.equal(await page.evaluate(()=>window.starts.at(-1).at),1.25);
 await page.locator('dialog.cinema input').evaluate(el=>{el.value='2.6';el.dispatchEvent(new Event('input'))});
 assert.equal(await page.evaluate(()=>window.starts.at(-1).at),2.6);
 await tap('voice');assert.equal(await q('voice').getAttribute('aria-pressed'),'false');
 const n=await page.evaluate(()=>window.starts.length);
 await tap('next');await tap('pause');await tap('voice');
 assert.equal(await page.evaluate(()=>window.starts.length),n);
 await tap('sound');assert.equal(await q('voice').getAttribute('aria-pressed'),'true');
 await tap('sound');await tap('pause');
 await page.waitForFunction(n=>window.starts.length>n,n);
 await tap('exit');
 assert.equal(await page.evaluate(()=>window.done),'closed');
 const verified=await page.evaluate(async()=>{
  const {films,reelById}=await import('/shrine/cinema-catalog.mjs');
  const {chapters}=await import('/varda/story.mjs');
  const {reel}=await import('/varda/films.mjs');
  const all=[...films.map(f=>reelById(f.id)),...chapters.flatMap(c=>[reel(c,'in'),reel(c,'out')])];
  const context=new AudioContext(),samples=[];
  for(const film of all){
   const buffer=await context.decodeAudioData(await (await fetch('/shrine/sound/dialogue/'+film.id+'.mp3')).arrayBuffer());
   const src=buffer.getChannelData(0);
   if(Math.abs(buffer.duration-film.duration)>.09)throw Error('duration '+film.id);
   for(const s of film.shots){
    const from=Math.round(s.start*buffer.sampleRate),to=Math.min(src.length,Math.round((s.start+s.duration)*buffer.sampleRate));
    let sum=0;
    for(let i=from;i<to;i++)sum+=src[i]*src[i];
    const amp=Math.sqrt(sum/(to-from));
    if((s.caption&&!(amp>.032))||(!s.caption&&!(amp<.01)))throw Error('bad audio '+film.id+' '+s.index+' '+amp);
    if(s.caption)samples.push(amp);
   }
  }
  await context.close();
  return {films:all.length,captions:samples.length,minimum:Math.min(...samples)};
 });
 console.log(verified);assert.equal(verified.captions,168);assert.equal(verified.films,50);
 const check=async()=>{
  const failures=await page.evaluate(()=>[...document.querySelectorAll('dialog.cinema button:not([hidden])')].filter(el=>{
   const b=el.getBoundingClientRect();
   const top=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
   return !el.contains(top)||b.width<43||b.height<43||b.left<-.1||b.right>innerWidth+.1;
  }).map(e=>e.dataset.film));
  assert.deepEqual(failures,[]);
 };
 for(const [w,h,id] of [[320,568,'thresh-out'],[568,320,'bell-out'],[390,844,'scales-in'],[375,667,'honey-in'],[667,375,'orchard-out'],[844,390,'thresh-in'],[1366,800,'bell-in']]){
  await page.setViewportSize({width:w,height:h});
  await film(id);
  await page.locator('dialog.cinema.is-ready').waitFor();
  await page.waitForFunction(()=>document.querySelector('[data-film=voice]').dataset.state==='ready');
  await tap('pause');await tap('next');await check();await snap(id+'-'+w);await tap('exit');
 }
 assert.deepEqual(errors,[]);
 console.log('Passed pause, next, exit, same-shot seek, per-device preference, silent holds and phone/desktop buttons.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
