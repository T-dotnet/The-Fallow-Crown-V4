// Run against a local dist server. Exercise the live overlay and fonts
// without importing battle.mjs, a renderer or WebGL.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.env.BASE||'http://127.0.0.1:9044').origin;
assert.ok(['127.0.0.1','localhost','[::1]'].includes(new URL(base).hostname));
const sizes=[[320,480],[360,640],[390,844],[480,320],[568,267],[844,390],[768,1024],[1280,800]];
const shots=process.env.OUT;
if(shots)require('node:fs').mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  headless:true,args:['--disable-gpu','--disable-webgl','--renderer-process-limit=1']});
 let count=0;
 const failures=[];
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  page.on('pageerror',e=>failures.push(e.message));
  page.on('response',r=>{if(r.status()>=400)failures.push(r.url())});
  const device=await page.context().newCDPSession(page);
  const url=base+'/lantern/results-qa';
  await page.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><meta charset="utf-8">'+
   '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+
   '<link rel="stylesheet" href="hud.css"><link rel="stylesheet" href="overlay.css"><link rel="stylesheet" href="battle.css">'+
   '<main id="play"><div id="overlay"></div></main></html>'}));
  await page.goto(url);
  await page.evaluate(async()=>{
   const {makeOverlay}=await import('./overlay.mjs'),{verifiedTraining,trainingSummary,settleTraining}=await import('./training.mjs');
   const {board}=await import('./maps.mjs'),{finalBoard,finalIds}=await import('./finale-maps.mjs');
   const {rules}=await import('./combat.mjs');
   window.openResult=async(edition,id,result)=>{
    window.draw?.destroy();
    document.body.dataset.version=edition;
    const g=rules(finalIds.includes(id)?finalBoard(id):board(id));
    const training=verifiedTraining({job:'cantor',xp:{warden:48,ranger:24,cantor:16,duelist:48}});
    const deployed={training},s={...g.start(deployed),result};
    const after=settleTraining(training,deployed,result);
    const settlement={saved:true,training:trainingSummary(training,after,deployed)};
    const root=document.querySelector('#overlay');
    window.draw=makeOverlay(root,{edition,board:g.board,rules:g});
    window.draw(s,{open:result,settlement,firstWin:true,reduce:true},{training:after,cleared:[id],silver:88});
    await document.fonts.ready;
   };
  });
  for(const [width,height] of sizes){
   const insets=width===390?{top:47,bottom:34,left:0,right:0}:width===844?{top:0,bottom:21,left:44,right:44}:{top:0,bottom:0,left:0,right:0};
   await device.send('Emulation.setSafeAreaInsetsOverride',{insets});
   await page.setViewportSize({width,height});
   for(const edition of [1,2])for(const id of ['firebird','daybreak','kiln','mooring'])for(const result of ['win','loss']){
    const errors=await page.evaluate(async({edition,id,result})=>{
     await window.openResult(edition,id,result);
     const dialog=document.querySelector('#paper'),training=dialog.querySelector('.lo-training');
     const names=training.querySelectorAll('.lo-unlocks span'),issues=[];
     if(names.length!==3||!training.textContent.includes('Rank up'))issues.push('missing rank or job');
     for(const el of [dialog,training,...training.querySelectorAll('div,p,span'),...dialog.querySelectorAll('footer button')]){
      if(el.scrollWidth>el.clientWidth+1)issues.push('overflow '+(el.className||el.tagName));
     }
     const rect=dialog.getBoundingClientRect();
     if(rect.left<0||rect.right>innerWidth+1||rect.top<0||rect.bottom>innerHeight+1)issues.push('clipped dialog');
     if(training.getBoundingClientRect().bottom>dialog.querySelector('footer').getBoundingClientRect().top+1)issues.push('training hidden by footer');
     for(const name of names){
      name.scrollIntoView({block:'center',behavior:'instant'});
      const b=name.getBoundingClientRect();
      if(!name.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))issues.push('hidden '+name.textContent);
     }
     dialog.scrollTop=dialog.scrollHeight;
     for(const el of dialog.querySelectorAll('footer button')){
      const b=el.getBoundingClientRect();
      if(!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))issues.push('blocked '+el.textContent);
     }
     dialog.scrollTop=0;
     return issues;
    },{edition,id,result});
    count++;
    if(errors.length)failures.push({width,height,id,result,edition,errors});
    if(shots&&id==='firebird'&&edition===2&&[320,568,390].includes(width)){
     await page.screenshot({path:shots+'/'+width+'-'+result+'.jpg',quality:80});
    }
   }
  }
  assert.deepEqual(failures,[]);
  console.log(count+' result screens passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
