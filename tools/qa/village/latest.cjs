const fs=require('node:fs');const assert=require('node:assert/strict');const {chromium}=require('playwright');
const target='/tmp/hub-mir/' + (process.argv[2]||'latest');fs.mkdirSync(target,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--disable-dev-shm-usage','--no-sandbox','--disable-gpu','--disable-webgl','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:320,height:568},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'en-GB',reducedMotion:'reduce'});
 try{
 const errors=[],logs=[];p.setDefaultTimeout(120000);p.on('pageerror',e=>errors.push('ERR '+e));
 const log=s=>{logs.push(s);console.log(s);fs.writeFileSync(target+'/latest.txt',logs.join('\n'))};
 const ready=async()=>await p.waitForSelector('body[data-ready=true]');
 const go=async name=>{await p.evaluate(s=>ledger.go(s),name);await ready()};
 const tap=async(k,v)=>{await p.locator('[data-act="'+k+'"]'+(v?'[data-val="'+v+'"]':'')).first().tap();await ready()};
 const shot=async label=>{await p.screenshot({path:target+'/'+p.viewportSize().width+'-'+label+'.jpg',type:'jpeg',quality:92,animations:'disabled'})};
 await p.goto((process.env.QA_BASE||'http://127.0.0.1:3000')+'/crown.html?capture&screen=map');await ready();await shot('fog');
 const cdp=await p.context().newCDPSession(p);
 const touch=async(type,delta)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:145-delta,y:218,id:1},{x:145+delta,y:218,id:2}]});
 const pos=async()=>p.evaluate(()=>{const r=document.getElementById('painted').getBoundingClientRect();return {w:r.width,x:(145-r.left)/r.width,y:(218-r.top)/r.height,z:visualViewport.scale}});
 const before=await pos();await touch('touchStart',40);await touch('touchMove',51);await touch('touchMove',60);await touch('touchEnd',0);
 await p.waitForTimeout(100);const after=await pos();
 log('Pinch from '+JSON.stringify(before)+' to '+JSON.stringify(after));
 assert(after.w>before.w);assert.equal(after.z,1);assert(Math.abs(after.x-before.x)<.01);assert(Math.abs(after.y-before.y)<.01);
 await tap('north');await tap('focus');await tap('go','town');await tap('site','tavern');
 await tap('hire','archer');await shot('recruited');assert(await p.locator('#notice').isHidden());
 await tap('candidate','guard');await tap('hire','guard');
 await tap('saves');await tap('save','1');await shot('receipt');assert(await p.locator('#notice').isHidden());
 await tap('back');await tap('back');await tap('site','market');await tap('buy','tonic');await shot('bought');assert(await p.locator('#notice').isHidden());
 await tap('saves');await tap('save','2');await tap('save','3');await tap('save','4');
 await go('load');
 const labels=async()=>await p.evaluate(()=>Array.from(document.querySelectorAll('.slot')).map(el=>[el.innerText.slice(0,20),el.clientHeight,el.getBoundingClientRect().bottom]));
 log(JSON.stringify(await labels()));await shot('load');
 const check=async()=>{const d=await p.evaluate(()=>{const pane=document.querySelector('.leaves');return{overflow:pane.scrollHeight-pane.clientHeight,panelEnd:pane.getBoundingClientRect().bottom,last:document.querySelector('[data-val="4"]').getBoundingClientRect().bottom}});log(JSON.stringify(d));assert(d.panelEnd>=d.last-1)};
 await check();
 for(const [w,h] of [[568,320],[667,375],[844,390],[375,667],[320,568]]){
 await p.setViewportSize({width:w,height:h});await p.waitForTimeout(100);
 await check();await shot('load');
 }
 log('PASS All four saved slots available without scrolling at the five widths.');
 await go('intro');await shot('intro');
 await go('story');await tap('set','4');await shot('story');await go('settings');await tap('pref','fast');await tap('pref','quality');await tap('pref','quality');await shot('settings');
 await go('map');await tap('relief');await shot('fallback');
 assert.deepEqual(errors,[]);log('PASS No uncaught exceptions.');
 }catch(e){await p.screenshot({path:target+'/fail.jpg'});throw e}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
