// Local phone checks for Acts I and II. The film player uses its
// stills and genuine audio. Stop at the battle document before WebGL starts.
// BASE=http://127.0.0.1:9044 node tools/qa/winter-film-routes.cjs [--edition=1] [honey ...]
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=new URL(process.env.BASE||'http://127.0.0.1:9044');
assert.ok(['localhost','127.0.0.1','[::1]'].includes(base.hostname));
const args=process.argv.slice(2),edition=args.find(x=>x.startsWith('--edition='))?.slice(10);
assert.ok(!edition||['1','2'].includes(edition));
const filter=args.filter(x=>!x.startsWith('--')),screens=[[390,844],[844,390],[320,568],[568,320]];

async function run(){
 const {chapters}=await import('../../dist/shrine/chronicle.mjs');
 const {northernChapters,winterRoute}=await import('../../dist/shrine/winter-story.mjs');
 const {freshBook}=await import('../../dist/shrine/vault.mjs');
 const {reelById}=await import('../../dist/shrine/cinema-catalog.mjs');
 const story=[...chapters,...winterRoute];
 const chosen=[...chapters,...northernChapters].filter(c=>!filter.length||filter.includes(c.id));
 assert.ok(chosen.length);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  headless:true,args:['--disable-gpu','--disable-webgl','--disable-dev-shm-usage','--disable-background-networking',
   '--renderer-process-limit=1','--autoplay-policy=user-gesture-required']});
 const errors=[],counts={films:0,voiceStarts:0,screens:0,controls:0,illustrated:0};
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
  page.setDefaultTimeout(20000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
  await page.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(url.origin!==base.origin)return r.abort();
   if(['/glassfen-3d.html','/v2/glassfen/','/v2/acts/battle.html','/varda/'].includes(url.pathname))
    return r.fulfill({contentType:'text/html',body:'<title>Battle handoff</title>'});
   return r.continue();
  });
  await page.addInitScript(()=>{
   // Follow only decoded dialogue buffers through to an actual scheduled
   // voice. Ambience and button clicks cannot satisfy this check.
   const tracks=new WeakMap(),bytes=Response.prototype.arrayBuffer,decode=AudioContext.prototype.decodeAudioData;
   const start=AudioBufferSourceNode.prototype.start;
   window.winterVoices=[];
   Response.prototype.arrayBuffer=async function(){
    const data=await bytes.call(this);
    if(this.url.includes('/sound/dialogue/'))tracks.set(data,this.url.split('/').pop());
    return data;
   };
   AudioContext.prototype.decodeAudioData=async function(data,...args){
    const buffer=await decode.call(this,data,...args);
    if(tracks.has(data))tracks.set(buffer,tracks.get(data));
    return buffer;
   };
   AudioBufferSourceNode.prototype.start=function(...args){
    start.apply(this,args);
    if(tracks.has(this.buffer))window.winterVoices.push(tracks.get(this.buffer));
   };
  });
  const go=uri=>page.goto(new URL(uri,base).href,{waitUntil:'domcontentloaded'});
  const tap=selector=>page.locator(selector).tap();
  const resize=([width,height])=>page.setViewportSize({width,height});
  await go('/shrine/art/crown.svg');
  async function setup(c,finished){
   const book=freshBook(),n=story.indexOf(c);
   book.map=c.id;
   book.profile.cleared=[...story.slice(0,n<0?-1:n),...(finished?[c]:[])].map(x=>x.id);
   await page.evaluate(book=>{
    localStorage.clear();sessionStorage.clear();
    localStorage.setItem('fallow-crown:ledger:v3:auto',JSON.stringify(book));
    localStorage.setItem('fallow.v2.victories',JSON.stringify(book.profile.cleared));
   },book);
  }
  async function inspect(id,last,sizes){
   const reel=reelById(id),dialog=page.locator('dialog.cinema.is-ready[data-film-id="'+id+'"]');
   await dialog.waitFor();
   await tap('[data-film=pause]');
   await page.evaluate(()=>document.fonts.ready);
   const seek=shot=>dialog.locator('input').evaluate((slider,time)=>{
    slider.value=time;slider.dispatchEvent(new Event('input'));
   },shot.start+.1);
   const spoken=reel.shots.find(s=>s.caption);
   await seek(spoken);
   await tap('[data-film=pause]');
   await page.waitForFunction(id=>window.winterVoices.includes(id+'.mp3'),id);
   await tap('[data-film=pause]');
   counts.voiceStarts++;
   for(const size of sizes){
    await resize(size);
    const report=await dialog.evaluate((root,shots)=>{
     const errors=[];
     const slider=root.querySelector('input'),control=root.querySelector('.cine-controls');
     const head=root.querySelector('.cine-head');
     for(const shot of shots){
      slider.value=shot.start+.1;slider.dispatchEvent(new Event('input'));
      if(!shot.caption)continue;
      const text=root.querySelector('blockquote'),box=text.getBoundingClientRect();
      if(text.textContent!==shot.caption.line||box.top<head.getBoundingClientRect().bottom||
       box.bottom>control.getBoundingClientRect().top||box.left<0||box.right>innerWidth+1)
       errors.push('caption '+shot.index);
     }
     const controls=root.querySelectorAll('button:not([hidden]),input');
     for(const el of controls){
      const r=el.getBoundingClientRect();
      if(r.left<-.1||r.right>innerWidth+.1||r.top<-.1||r.bottom>innerHeight+.1||
       !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||
       (el.tagName==='BUTTON'&&(r.width<43||r.height<43)))errors.push(el.dataset.film||'scrubber');
     }
     return {errors,count:controls.length};
    },reel.shots);
    counts.screens++;counts.controls+=report.count;
    if(report.errors.length)errors.push([id,size,report.errors]);
   }
   assert.equal(await dialog.locator('[data-film=next]').getAttribute('aria-label'),last,id);
   await tap(last==='Replay'?'[data-film=exit]':'[data-film=next]');
   await dialog.waitFor({state:'detached'});
   counts.films++;
  }
  for(const v of (edition?[Number(edition)]:[1,2]))for(const c of chosen){
   const {id,contract}=c,classic=v===1,n=story.indexOf(c);
   const sizes=classic?screens.slice(0,2):screens.slice(2);
   await resize(sizes[0]);await setup(c,false);
   if(classic){
    await go('/crown.html?screen='+(contract?'contracts':'map')+'&chapter='+id);
    await tap('[data-act=begin][data-val="'+id+'"]');
   }else{
    await go((contract?'/v2/town/?screen=contracts&battle=':'/v2/map/?battle=')+id);
    await tap('a.primary[href*="battle='+id+'&"]');
   }
   await inspect(id+'-in','Begin battle',sizes);
   const field=classic?'/glassfen-3d.html':id==='glassfen'?'/v2/glassfen/':'/v2/acts/battle.html';
   await page.waitForURL(url=>url.pathname===field&&(url.searchParams.get('battle')||'glassfen')===id);
   await setup(c,true);
   await go(classic?'/crown.html?screen=closing&back=battle&chapter='+id:'/v2/scene/?battle='+id+'&when=out');
   if(reelById(id+'-out'))await inspect(id+'-out','Continue',sizes);
   else{
    for(const {line} of c.closing){
     const text=await page.locator('blockquote').first().textContent();
     assert.ok(text.includes(line),text);
     await tap(classic?'[data-act=next]':'[data-film=next]');
    }
    counts.illustrated++;
   }
   if(id==='thresh')await page.waitForURL(new URL('/varda/?v='+v,base).href);
   else if(classic)await page.locator('body[data-page="'+(contract?'contracts':'map')+'"][data-chapter="'+(contract?id:story[n+1].id)+'"]').waitFor();
   else await page.waitForURL(new URL(contract?'/v2/acts/#'+id:'/v2/map/?battle='+story[n+1].id+'&from='+id,base).href);
   console.log('V'+v,id,'opening, closing and handoffs');
  }
  const id=chosen.at(-1).id;
  const replay=id+(reelById(id+'-out')?'-out':'-in');
  for(const classic of (edition?[edition==='1']:[true,false])){
   await resize(screens[0]);
   await go(classic?'/crown.html?screen=chapters&chapter='+id:'/v2/acts/#'+id);
   if(classic)await tap('[data-act=chapter-scene]');
   else {await tap('#read');await tap('.watch')}
   await inspect(id+'-in',classic?'Replay':'Back to chapters',screens);
   await page.locator(classic?'[data-act=chapter-scene]':'#read').waitFor();
   await go(classic?'/crown.html?screen=diary&edition=complete':'/v2/diary/?edition=complete');
   await tap('[data-key=cutscenes]');await tap('[data-d=open][data-key="'+replay+'"]');await tap('[data-d=replay]');
   await inspect(replay,classic?'Replay':'Back to diary',screens);
   await page.locator('[data-d=replay]').waitFor();
   assert.equal(await page.locator('.di-entry h2').textContent(),reelById(replay).title);
  }
  console.log(counts);assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
