// Exercise only the gallery in a disposable browser context.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const origin=process.env.FALLOW_PREVIEW||'http://127.0.0.1:8014';
const pictures=process.env.GALLERY_SHOTS;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal','--mute-audio']});
 const p=await browser.newPage({viewport:{width:1440,height:960}}),errors=[];
 p.setDefaultTimeout(40000);
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.on('response',r=>{if(r.status()>=400){errors.push(r.url());console.log(r.status(),r.url())}});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))});
 const click=s=>p.locator(s).first().click();
 const snap=async n=>{
  if(!pictures)return;
  await p.evaluate(async()=>{
   await document.fonts.ready;
   const visible=[...document.images].filter(img=>img.getBoundingClientRect().top<innerHeight);
   await Promise.all(visible.map(img=>img.decode()));
  });
  await p.screenshot({path:pictures+'/'+n+'.jpg',quality:85});
 };
 const cat=async c=>p.locator('nav a').getByText(c,{exact:true}).click();
 const press=k=>p.keyboard.press(k);
 const fits=async()=>assert(await p.evaluate(()=>innerWidth>=document.body.scrollWidth));
 try{
  await p.goto(origin+'/v4/gallery/',{waitUntil:'load',timeout:60000});
  await p.waitForFunction(()=>document.querySelector('output')?.textContent==='42 entries');
  for(const [c,n] of Object.entries({Battlefields:42,Characters:43,Enemies:133,Summons:13,Jobs:16,Arts:174,Items:62,Paintings:42})){
   await cat(c);
   const count=await p.locator('#cards>button').count();
   const bad=await p.evaluate(async()=>{
    const a=[...document.querySelectorAll('#cards img')];
    for(const img of a)img.loading='eager';
    await Promise.allSettled(a.map(img=>img.decode()));
    return a.filter(img=>!img.naturalWidth).map(img=>img.src);
   });
   console.log(c,count,bad.slice(0,4));
   await fits();assert.equal(count,n);assert(!bad.length);
   await snap(c);
  }
  await cat('Battlefields');
  await p.getByRole('button',{name:'Heroic',exact:true}).click();
  assert.equal(await p.locator('.card').count(),4);
  await click('.card');await snap('detail');
  await p.getByText('View painting',{exact:true}).click();
  assert((await p.locator('.media img').getAttribute('src')).includes('/art/'));
  await press('ArrowRight');await press('ArrowLeft');await press('Escape');
  await click('#list');await snap('list');await click('#grid');
  await p.locator('input').fill('mara');await snap('search');
  assert.match(await p.locator('#cards strong').first().textContent(),/^Mara/);
  await p.locator('input').fill('zzzzzzz');
  assert(await p.locator('#empty').isVisible());
  await click('#empty button');
  await cat('Characters');await p.getByText('3D models',{exact:true}).click();
  assert.equal(await p.locator('.models .card').count(),9);
  await snap('models');
  await click('.card');await p.locator('.controls button').first().waitFor();
  await p.getByText('Portrait',{exact:true}).click();
  await click('#detail .close');
  for(const [c,b] of [['Battlefields','View in 3D'],['Characters','View in 3D'],['Summons','Play summon']]){
   await cat(c);await click('.card');await p.getByRole('button',{name:b}).click();
   await p.locator('.controls button').first().waitFor({state:'visible'});
   await snap('view'+c);
   if(c!=='Summons'){
    await click('.controls button:nth-child(3)');await click('.controls button');
    await p.getByText('Pause',{exact:true}).waitFor();
   }
   await click('#detail .close');
   console.log('Stage passed',c);
  }
  await p.setViewportSize({width:390,height:844});
  for(const name of ['Battlefields','Characters','Arts']){
   await cat(name);await fits();await snap('mobile'+name);
   await click('.card');await snap('mobile'+name+'Detail');await click('#detail .close');
  }
  if(!process.argv.includes('--skip-film')){
   await click('#reel');
   await p.waitForFunction(()=>document.querySelector('video').currentTime>0);
   const length=await p.locator('video').evaluate(v=>v.duration);
   assert.equal(length,90);
   await click('#film .close');
  }
  assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage)),[]);
  assert.deepEqual(errors,[]);
  console.log('Gallery passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
