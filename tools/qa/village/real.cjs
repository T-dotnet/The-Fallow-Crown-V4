const fs=require('node:fs');const assert=require('node:assert/strict');const {chromium}=require('playwright');
const target='/tmp/hub-mir/' + (process.argv[2]||'real');fs.mkdirSync(target,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:false,args:['--disable-dev-shm-usage','--no-sandbox','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:320,height:568},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'en-GB',reducedMotion:'reduce'});
 try{
 const logs=[];p.setDefaultTimeout(180000);p.on('pageerror',e=>logs.push('ERR '+e));p.on('console',e=>{if(['warning','error'].includes(e.type()))console.log(e.text().slice(0,180))});
 const ready=async()=>await p.waitForSelector('body[data-ready=true]');
 await p.addInitScript(()=>localStorage.setItem('fallow-crown:glassfen:shrine:v2:prefs',JSON.stringify({quality:'low',reduce:true})));
 await p.goto((process.env.QA_BASE||'http://127.0.0.1:3000')+'/crown.html?capture&screen=title&map=relief');await ready();
 await p.evaluate(async()=>{
 const {chapters}=await import('./shrine/chronicle.mjs');
 const pr=ledger.book.profile;pr.cleared=chapters.map(c=>c.id);pr.roster=pr.party=['guard','healer'];
 });
 const go=async(page)=>{await p.evaluate(s=>ledger.go(s),page);await ready();assert.equal(await p.locator('body.no-map').count(),0)};
 const review=async(label)=>{
 await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
 const report=await p.evaluate(label=>{
 const issues=[],visible=el=>el.getBoundingClientRect().width&&getComputedStyle(el).visibility!=='hidden';
 const body=el=>el.dataset?.val||el.dataset?.act||el.tagName;
 const bounds=el=>{const box=el.getBoundingClientRect();return[box.x,box.y,box.width,box.height].map(n=>Math.round(n))};
 const btns=Array.from(document.querySelectorAll('#folio button:not(:disabled)')).filter(visible);
 for(const el of btns){
 const [x,y,w,h]=bounds(el);
 if(x< -1||x+w>innerWidth+1||y< -1||y+h>innerHeight+1)issues.push(['OOB',body(el),bounds(el)]);
 const x1=x+w/2,y1=y+h/2;
 const t=document.elementFromPoint(x1,y1)?.closest('button');if(el!==t)issues.push(['MASKED',body(el),t?body(t):'?']);
 for(const other of btns.slice(btns.indexOf(el)+1)){
 const [X,Y,W,H]=bounds(other);const ix=Math.min(x+w,X+W)-Math.max(x,X),iy=Math.min(y+h,Y+H)-Math.max(y,Y);
 if(ix>1&&iy>1)issues.push(['OVERLAP',body(el),body(other),ix,iy]);
 }
 }
 return {label,issues}
 },label);
 if(report.issues.length)logs.push(JSON.stringify(report));
 await p.screenshot({path:target+'/'+label+'.jpg',type:'jpeg',quality:92,animations:'disabled',timeout:180000});
 console.log(label,report.issues.length);fs.writeFileSync(target+'/real.txt',logs.join('\n'));
 };
 for(const name of ['town','tavern','market','map']){
 await go(name);
 for(const [w,h] of [[320,568],[667,375],[844,390]]){
 if(p.viewportSize().width!==w)await p.setViewportSize({width:w,height:h});
 await review(w+'x'+h+'-'+name);
 }
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
