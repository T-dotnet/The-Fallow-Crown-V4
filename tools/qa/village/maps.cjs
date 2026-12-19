const fs=require('node:fs');const {chromium}=require('playwright');
const target='/tmp/hub-mir/' + (process.argv[2]||'base');fs.mkdirSync(target,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--disable-dev-shm-usage','--no-sandbox','--disable-gpu','--disable-webgl','--disable-background-networking']});
 try{
 const p=await b.newPage({viewport:{width:320,height:568},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'en-GB'});
 const logs=[];p.setDefaultTimeout(90000);p.on('pageerror',e=>logs.push('ERR '+e));
 await p.goto((process.env.QA_BASE||'http://127.0.0.1:3000')+'/crown.html?capture&screen=map');await p.waitForSelector('body[data-ready=true]');
 const ids=await p.evaluate(async()=>{
 const {chapters}=await import('./shrine/chronicle.mjs');
 const pr=ledger.book.profile;pr.cleared=chapters.map(c=>c.id);pr.roster=pr.party=['guard','healer'];
 await ledger.render();return pr.cleared;
 });
 const review=async(label,check=true)=>{
 const report=await p.evaluate(({label,check})=>{
 const issues=[],visible=el=>el.getBoundingClientRect().width&&getComputedStyle(el).visibility!=='hidden';
 const body=el=>[el.dataset?.val||el.dataset?.act||el.tagName].join(' ');
 const bounds=el=>{const box=el.getBoundingClientRect();return[box.x,box.y,box.width,box.height].map(n=>Math.round(n))};
 const btns=Array.from(document.querySelectorAll('#folio button:not(:disabled)')).filter(visible);
 if(check&&!visible(document.querySelector('.site.picked')))issues.push(['NO PICKED',document.querySelector('.site.picked').dataset.val]);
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
 const turn=document.querySelector('.turn-page');if(turn){
 const title=document.querySelector('.quest h3');const r=document.createRange();r.selectNodeContents(title);
 const text=r.getBoundingClientRect(),box=turn.getBoundingClientRect();
 if(text.right>box.left&&text.bottom>box.top&&text.top<box.bottom)issues.push(['QUEST TITLE']);
 }
 return {label,issues}
 },{label,check});
 if(report.issues.length)logs.push(JSON.stringify(report));
 };
 for(const [w,h] of [[320,568],[667,375],[390,844],[844,390],[375,667],[568,320],[854,320],[360,740],[768,1024],[1280,720]]){
 const key=w+'x'+h;
 await p.setViewportSize({width:w,height:h}); await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 await review(key+'-rotate');
 await p.evaluate(()=>ledger.command('north'));await review(key+'-all');
 for(const id of ids){
 await p.evaluate(async id=>{ledger.command('site',id);await new Promise(r=>requestAnimationFrame(r))},id);
 await review(key+'-'+id);
 }
 console.log(key,logs.length);fs.writeFileSync(target+'/maps.txt',logs.join('\n'));
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
