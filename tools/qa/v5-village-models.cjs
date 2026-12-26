// Run beside v5-villages.cjs on a staged game. Require a live WebGL 2
// context and exercise the doors, signs and camera with a clean save.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=process.argv[2]||'http://127.0.0.1:8050/';
const [width,height]=(process.env.QA_SIZE||'1100x700').split('x').map(Number);
const mesa=process.env.QA_GL==='mesa';
const towns=[
 ['Reedmarket','village.html?battle=glassfen&back=map','Tavern'],
 ['Loafbridge','village.html?region=2&battle=mill&back=map','Tavern'],
 ['Candle Arcade','varda.html?v=3&screen=town&battle=feast','Tavern'],
 ['Chalk Hollow','lantern.html?v=3&screen=village&battle=quarry','Market'],
 ['Ferry Steps','lantern.html?v=3&screen=village&battle=mooring','Market']
];
const sign=':is(.v-sign,.vh-sign,.port[data-shop])';
const market='.v-places [data-screen=market],.v-ways [data-service=market],.v-ways [data-site=shop]';

async function verify(browser,act,[name,url,shop]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:true});
 page.setDefaultTimeout(Number(process.env.QA_TIMEOUT)||165000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
 const loc=q=>page.locator(q);
 const controls=loc('[data-camera]');
 const waitForFrame=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
 const key=async k=>{await page.keyboard.press(k);await waitForFrame()};
 const tap=async k=>{await loc('[data-camera='+k+']').tap();await waitForFrame()};
 const visible=loc(sign+':visible');
 async function layout(){
  const nodes=loc('[data-camera],'+sign+':visible');
  const boxes=await nodes.evaluateAll(nodes=>nodes.map(el=>{
   const r=el.getBoundingClientRect();
   const target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
   return {id:el.dataset.camera||el.dataset.anchor||el.dataset.shop||el.dataset.site,
    hit:el.contains(target),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};
  }));
  for(const [i,b] of boxes.entries()){
   assert.ok(b.hit&&b.x>=0&&b.y>=0&&b.x+b.w<=width+1&&b.y+b.h<=height+1&&b.h>=40,name+' '+JSON.stringify(b));
   for(const a of boxes.slice(i+1)){
    const overlap=Math.min(b.x+b.w,a.x+a.w)-Math.max(b.x,a.x)>1&&Math.min(b.y+b.h,a.y+a.h)-Math.max(b.y,a.y)>1;
    assert.ok(!overlap,name+' overlaps '+a.id+' with '+b.id);
   }
  }
  return boxes;
 }
 try{
  await page.goto(new URL('game/'+url,root).href,{waitUntil:'domcontentloaded'});
  await loc('[data-model="'+act+'"] [data-camera=reset]').waitFor();
  await page.evaluate(()=>document.fonts.ready);await waitForFrame();
  assert.equal(await loc('h1').first().textContent(),name);
  assert.equal(await controls.count(),6);
  assert.ok(await loc('#realm,.mn-island,.vh-view canvas').first().evaluate(c=>{
   const gl=c.getContext('webgl2');return gl&&!gl.isContextLost();
  }),name+' lost its renderer');
  const compact=height<=500&&width>height;
  if(compact){assert.equal(await visible.count(),0);await tap('signs')}
  const home=await layout();
  assert.ok(home.length>=8,name+' needs at least two reachable signs');
  await loc(market).first().focus();await waitForFrame();
  await loc(sign+'.lit').first().waitFor({state:'attached'});
  await tap('signs');
  assert.equal(await visible.count(),0);
  assert.equal(await loc('[data-camera=signs]').getAttribute('aria-label'),'Show signs');
  await key('e');await key('h');
  assert.notDeepEqual(await layout(),home,'Turn did not move signs in '+name);
  await key('Home');
  assert.deepEqual(await layout(),home);
  await tap('out');assert.notDeepEqual(await layout(),home);
  await key('Home');await tap('in');assert.notDeepEqual(await layout(),home);
  await key('Home');
  // A swipe beginning on a button must rotate or pan, never open a shop.
  const button=visible.first(),r=await button.boundingBox();
  const x=r.x+r.width*.5,y=r.y+r.height*.5;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+(x>width/2?-1:1)*56,y-6,{steps:5});await page.mouse.up();
  await waitForFrame();
  assert.equal(await loc('.v-local:visible').count(),0);
  assert.notDeepEqual(await layout(),home,'A drag from a sign did not move '+name);
  await key('Home');assert.deepEqual(await layout(),home);
  if(width<900){
   const label=await button.locator('.v-caption').textContent();
   await button.tap();
   await loc('.v-local [aria-current=page]').filter({hasText:label}).waitFor();
  }else{
   // Choose the actual 3D facade, with signs hidden. Find the clickable
   // area independently of the position of the name on the case.
   await key('h');
   const [top,bottom]=await page.evaluate(()=>[
    document.querySelector('.v-head,.mn-head,.vh-head').getBoundingClientRect().bottom,
    document.querySelector('.v-dock,.landing,.vh-foot').getBoundingClientRect().top
   ]);
   const spot=act>3?[.402,.524]:act===3?[.386,.664]:[.34,.498];
   const tx=width*spot[0],ty=top+(bottom-top)*spot[1];
   await page.mouse.move(tx,ty);
   assert.match(await loc(':is(.v-places,.v-ways) .lit').first().innerText(),new RegExp(shop,'i'));
   await page.mouse.click(tx,ty);
   await loc('.v-local [aria-current=page]').filter({hasText:shop}).waitFor();
  }
  assert.deepEqual(errors,[]);
  console.log(name,width+'×'+height,'3D passed');
 }finally{await page.close()}
}

(async()=>{
 const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM||undefined,
  env:mesa?{...process.env,LIBGL_ALWAYS_SOFTWARE:'1',EGL_PLATFORM:'surfaceless'}:undefined,
  args:mesa?['--disable-dev-shm-usage','--disable-gpu-watchdog','--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl-egl']
   :['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']
 });
 try{
  for(const [index,town] of towns.entries()){
   if(!process.env.FILTER||new RegExp(process.env.FILTER).test(town[0]))await verify(browser,index+1,town);
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
