// Navigate from the title just as a new player would, then verify every
// illuminated list and its matching map on the same device.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const base=process.argv[2]||'http://127.0.0.1:3000';
const shots=process.env.QA_SHOTS;
if(shots)mkdirSync(shots,{recursive:true});
const sizes=(process.env.QA_SIZES||'1440x900,390x844,844x390,320x480,568x267,2560x1440,1055x979').split(',').map(v=>v.split('x').map(Number));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',args:['--disable-gpu']});
 try{
  const p=await browser.newPage({ignoreHTTPSErrors:true,reducedMotion:'reduce',deviceScaleFactor:2});
  p.setDefaultTimeout(60000);
  const issues=[];
  p.on('pageerror',e=>{console.error(e);issues.push(e.message)});
  p.on('response',m=>{if(m.status()>=400)issues.push(m.url()+' '+m.status())});
  const snap=async key=>{
   await p.evaluate(()=>document.fonts.ready);
   if(shots)await p.screenshot({path:shots+'/selector-'+key+'.jpg',quality:94,scale:'css',animations:'disabled'});
  };
  const expect=async id=>{
   await p.waitForFunction(key=>{
    const i=document.querySelector('.art img');
    return i?.dataset.id===key&&i.complete&&i.naturalWidth>0;
   },id);
   const data=await p.evaluate(()=>{
    const i=document.querySelector('.art img'),links=[...document.querySelectorAll('header a,.turn-list button,.extra,article .enter,#read,.company a')];
    return {width:i.naturalWidth,src:i.currentSrc,over:document.documentElement.scrollWidth-innerWidth,
     bad:links.filter(b=>{
      const r=b.getBoundingClientRect();
      return !r.width||r.left<-.5||r.right>innerWidth+.5||r.height<32||b.scrollWidth>b.clientWidth+2||
       (r.bottom<=innerHeight&&r.top>=0&&!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)));
     }).map(b=>b.outerHTML.slice(0,70))};
   });
   if(data.over>1||data.bad.length)issues.push([p.viewportSize(),id,data]);
   if(['scales','feast','lastkey'].includes(id)){
    assert.ok(data.width>=1400,data.src+' '+data.width);
    assert.ok(data.src.includes('/atlas-'+id+'.webp'));
   }
  };
  for(const [w,h] of sizes){
   await p.setViewportSize({width:w,height:h});
   await p.goto(base+'/v2/menu/');
   await p.locator('#chapters').click();
   await expect('glassfen');
   await p.locator('nav [data-act="2"]').click();
   await p.waitForURL(u=>u.pathname==='/v2/map/'&&u.searchParams.get('battle')==='scales');
   await p.locator('.world-foot').waitFor();
   await p.waitForFunction(()=>document.querySelector('#atlas-plates img[data-site=scales]')?.naturalWidth>1400);
   await snap('map-'+w);
   await p.locator('[aria-label="Chapter select"]').click();
   await expect('scales');
   await snap('scales-'+w);
   await p.locator('[data-change="1"]').click();
   await expect('feast');
   await p.locator('[data-id=lastkey]').click();
   await expect('lastkey');
   await snap('lastkey-'+w);
   assert.match(await p.locator('#village').innerText(),/Candle Arcade/);
   await p.locator('#read').click();
   assert.match(await p.locator('.watch').getAttribute('href'),/screen=opening&battle=lastkey/);
   await p.locator('#close').click();
   await p.locator('[data-change="1"]').click();
   await expect('honey');
   await p.locator('[data-change="1"]').click();
   await expect('glassfen');
   await p.locator('nav [data-act="3"]').click();
   await p.waitForURL(u=>u.pathname==='/varda/'&&u.searchParams.get('v')==='2');
   await p.locator('.site[data-choose=feast]').waitFor();
   console.log(w,h,'links and high-resolution paintings',issues.length,'issues');
  }
  assert.deepEqual(issues,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
