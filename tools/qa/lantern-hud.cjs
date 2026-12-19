// Serve dist locally. The CPU fixture renders the live combat orders without a GPU.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=new URL(process.env.BASE||'http://127.0.0.1:9044').origin;
assert.ok(['localhost','127.0.0.1','[::1]'].includes(new URL(base).hostname));
const out=process.env.OUT,details=process.env.DETAILS;
if(out)require('node:fs').mkdirSync(out,{recursive:true});
const screens=[[320,568],[390,844],[430,932],[480,320],[535,320],[568,320],[640,360],[667,375],[844,390],[956,440],[768,1024],[1024,768],[1440,900]];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--disable-gpu','--disable-webgl','--disable-dev-shm-usage','--renderer-process-limit=1']});
 const failures=[];
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
  page.setDefaultTimeout(15000);
  const device=await page.context().newCDPSession(page);
  page.on('response',r=>{if(r.status()>=400)failures.push([r.status(),r.url()])});
  page.on('pageerror',e=>failures.push(e.stack));
  await page.route(base+'/lantern/hud-qa',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel=stylesheet href="./hud.css"><main id=play><canvas id=court></canvas><div id=hud></div></main><dialog id=paper><header class=page-heading>Unit details<button data-close>×</button></header><div class=page-body></div></dialog></html>'}));
  await page.goto(base+'/lantern/hud-qa');
  const ids=await page.evaluate(async()=>{
   const {makeHud}=await import('./hud.mjs'),{ids,board}=await import('./maps.mjs'),{finalIds,finalBoard}=await import('./finale-maps.mjs');
   const {rules}=await import('./combat.mjs'),{previous,echoes}=await import('./honours.mjs'),{details}=await import('./details.mjs');
   const roster=[...ids,...finalIds];
   window.setup=(edition,id)=>{
    window.draw?.destroy();
    const b=ids.includes(id)?board(id):finalBoard(id),profile={cleared:roster,prior:previous.map(c=>c.order),gems:{mara:{weapon:'fire1',armor:'earth1'}},relics:{mara:'rampart',ivo:'firebird',sela:'seedvault'}};
    const r=rules(b),state=r.start(profile);
    const ui={mode:'move',reduce:true},calls=[];
    const redraw=()=>window.draw(state,ui);
    const draw=makeHud(document.querySelector('#hud'),{edition,board:b,rules:r,
     order(...args){calls.push(['order',...args])},select(mode,target){calls.push(['select',mode,target]);Object.assign(ui,{mode,target});redraw()},
     toggle(key){calls.push(['toggle',key]);ui[key]=!ui[key];redraw()},inspect(key){
      calls.push(['inspect',key]);
      const dialog=document.querySelector('#paper');
      dialog.querySelector('.page-body').innerHTML=details(state,key,b,r);
      dialog.querySelector('button').onclick=()=>dialog.close();
      dialog.showModal();dialog.scrollTop=0;
     },
     go(screen,id){calls.push(['go',screen,id])},camera(key){calls.push(['camera',key])}});
    Object.assign(window,{draw,redraw,state,ui,calls,echoes});redraw();
   };
   window.setup(2,ids[0]);await document.fonts.ready;
   return roster;
  });
  let cases=0,buttons=0,inspected=0;
  for(const [width,height] of screens){
   const insets=width===390?{top:47,bottom:34,left:0,right:0}:width===844?{top:0,bottom:21,left:44,right:44}:{top:0,bottom:0,left:0,right:0};
   await device.send('Emulation.setSafeAreaInsetsOverride',{insets});
   await page.setViewportSize({width,height});
   for(const edition of [1,2]){
    const list=process.env.QUICK?['daybreak']:ids;
    if(details){
     const result=await page.evaluate(({edition,list})=>{
      let count=0;const issues=[];
      for(const id of list){
       window.setup(edition,id);
       for(const u of window.state.units){
        window.draw.command('details',u.id);
        const dialog=document.querySelector('#paper'),sheet=dialog.querySelector('article'),marked=sheet.querySelector('details');
        if(marked)marked.open=true;
        if(sheet.querySelector('h2').textContent!==u.name)issues.push([id,u.id,'wrong heading']);
        if(dialog.scrollWidth>dialog.clientWidth+1||sheet.scrollWidth>sheet.clientWidth+1)issues.push([id,u.id,'sideways overflow']);
        dialog.scrollTop=dialog.scrollHeight;
        if(sheet.getBoundingClientRect().bottom>innerHeight+1)issues.push([id,u.id,'clipped']);
        const close=dialog.querySelector('[data-close]'),box=close.getBoundingClientRect();
        if(!close.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)))issues.push([id,u.id,'unreachable close']);
        close.click();count++;
       }
      }
      return {count,issues};
     },{edition,list});
     inspected+=result.count;
     if(result.issues.length)failures.push([width,height,edition,...result.issues]);
     if(out&&edition===2&&[320,390,568,1440].includes(width)){
      for(const name of ['mara','boss']){
       await page.evaluate(name=>window.draw.command('details',name),name);
       await page.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:86});
       await page.evaluate(()=>document.querySelector('#paper').close());
      }
     }
     continue;
    }
    for(const id of list){
     const {issues,n}=await page.evaluate(({edition,id})=>{
      const issues=[];let n=0;
      const btn=id=>document.querySelector('[data-do="'+id+'"]');
      window.setup(edition,id);
      const {draw,ui,calls,state,redraw,echoes}=window;
      const bounds=JSON.stringify(draw.bounds());
      const test=(panel,region='#hud')=>{
       if(bounds!==JSON.stringify(draw.bounds()))issues.push(panel+' changed bounds');
       for(const b of document.querySelectorAll(region+' button')){
        if(!b.offsetWidth||getComputedStyle(b).visibility!=='visible')continue;
        const rect=b.getBoundingClientRect(),{x,y,width:w,height:h,right,bottom}=rect;
        if(b.closest('.choices')){
         if(b.scrollHeight>b.clientHeight+2||b.scrollWidth>b.clientWidth+2)issues.push(panel+' clipped text '+b.dataset.do);
         const parent=b.closest('.choices').getBoundingClientRect();
         if(y<parent.y||bottom>parent.bottom)continue;
        }
        const name=panel+' '+b.dataset.do;
        if(x<-.2||y<-.2||right>innerWidth+.2||bottom>innerHeight+.2)issues.push(name+' clipped '+[x,y,w,h]);
        if(!b.contains(document.elementFromPoint(x+w/2,y+h/2)))issues.push(name+' blocked');
        n++;
       }
      };
      test('base');
      if(btn('camera')){
       btn('camera').click();test('camera','#tools');
       for(const key of ['in','out','rotate-right','rotate-left','reset','focus']){
        btn(key).click();
        if(calls.at(-1)?.join()!=='camera,'+key)issues.push('camera '+key);
       }
      }
      btn('list').click();test('Tiles');
      btn('grid').click();
      if(!ui.grid)issues.push('grid');
      const target=btn('tile')?.dataset.key;
      btn('tile')?.click();
      if(ui.target!==target||!btn('confirm'))issues.push('tile select');
      else{test('preview');btn('confirm').click();if(calls.at(-1).join()!=='order,move,'+target)issues.push('confirm');btn('cancel').click()}
      for(const key of ['arts','bag','guard','end']){
       btn(key).focus({preventScroll:true});btn(key).click();test(key);
       if(key==='arts'){
        for(const call of echoes)if(!btn(call.order))issues.push('missing '+call.order);
        if(!document.activeElement.matches('.palette .choice[aria-disabled=false]'))issues.push('book focus');
       }
       btn('cancel').click();
      }
      btn('arts').click();btn('move').click();
      if(btn('summon'))issues.push('repeat order did not close the book');
      for(const call of echoes){
       btn('arts').click();
       const b=btn(call.order);b.scrollIntoView({block:'nearest'});
       const r=b.getBoundingClientRect();
       if(!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push('inaccessible '+call.order);
       b.click();
       if(ui.target!==state.units[0].at||!btn('confirm')||!document.querySelector('#dock .aim').textContent.includes(call.effect))issues.push('preview '+call.order);
       else btn('cancel').click();
      }
      btn('forecast').click();
      if(!ui.threats)issues.push('threats');
      btn('auto').click();btn('stop-auto').click();
      if(ui.auto)issues.push('auto');
      ui.busy=true;ui.hint='The Phoenix';redraw();btn('skip').click();
      if(calls.at(-1)?.join()!=='toggle,skip')issues.push('skip');
      ui.busy=false;ui.hint='';redraw();
      return {issues,n};
     },{edition,id});
     if(id==='daybreak'&&width===390){
      await page.locator('#dock [data-do="arts"]').press('Enter');
      assert.ok(await page.evaluate(()=>document.activeElement.matches('.palette .choice[aria-disabled=false]')));
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#dock .palette').count(),0);
     }
     if(issues.length)failures.push([width,height,edition,id,...issues]);
     cases++;buttons+=n;
     if(out&&id==='daybreak'&&[320,390,568,1440].includes(width)){
      for(const key of ['idle','arts']){
       if(key==='arts')await page.evaluate(()=>window.draw.command('arts'));
       await page.screenshot({path:out+'/'+edition+'-'+width+'-'+key+'.jpg',quality:86});
      }
     }
    }
   }
  }
  console.log({cases,buttons,inspected,failed:failures.length});
  if(failures.length){console.log(JSON.stringify(failures.slice(0,20)));process.exitCode=1}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
