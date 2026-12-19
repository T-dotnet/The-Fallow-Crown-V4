// Serve dist locally. No renderer is created on this collection page.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=new URL(process.env.BASE||'http://127.0.0.1:9044').origin;
assert.ok(['localhost','127.0.0.1','[::1]'].includes(new URL(base).hostname));
const out=process.env.OUT;
if(out)require('node:fs').mkdirSync(out,{recursive:true});
const sizes=[[320,568],[360,640],[390,844],[430,932],[480,320],[568,320],[640,360],[667,375],[844,390],[932,430],[768,1024],[1024,768],[1440,900]];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,
  args:['--disable-gpu','--disable-webgl','--disable-dev-shm-usage','--renderer-process-limit=1']});
 const errors=[];
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
  page.setDefaultTimeout(12000);
  const device=await page.context().newCDPSession(page);
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
  page.on('pageerror',e=>errors.push(e.stack));
  await page.route(base+'/lantern/rq-qa',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang=en><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel=stylesheet href="./reliquary.css"><main id=root></main></html>'}));
  await page.goto(base+'/lantern/rq-qa');
  await page.evaluate(async()=>{
   const {mountTreasury}=await import('./reliquary.mjs'),{previous,spoils,echoes}=await import('./honours.mjs');
   window.calls=echoes;
   window.openTreasury=(edition,complete,context={})=>{
    window.closeTreasury?.();window.fail=false;window.routes=[];window.saves=0;
    window.profile={company:{job:'duelist'},prior:complete?previous.map(o=>o.order):[],
     cleared:complete?spoils.map(o=>o.id):[],gems:{ivo:{armor:'ice1'}},relics:complete?{ivo:'rampart'}:{}};
    window.closeTreasury=mountTreasury(document.querySelector('#root'),{edition,id:'firebird',profile:window.profile,...context,
     save(next){if(window.fail)return false;window.profile=next;window.saves++;return true},
     go(...args){window.routes.push(args.join())}});
   };
   window.openTreasury(2,true);
   await Promise.all([document.fonts.ready,document.querySelector('.shop-mural img').decode()]);
  });
  assert.match(await page.locator('.shop-mural img').getAttribute('src'),/\/art\/reliquary\.webp$/);
  let cases=0,buttons=0;
  for(const [width,height] of sizes){
   const insets=width===390?{top:47,bottom:34,left:0,right:0}:width===844?{top:0,bottom:21,left:44,right:44}:{top:0,bottom:0,left:0,right:0};
   await device.send('Emulation.setSafeAreaInsetsOverride',{insets});
   await page.setViewportSize({width,height});
   for(const edition of [1,2]){
    const {n,issues}=await page.evaluate(edition=>{
     const issues=[];let n=0;
     const q=s=>document.querySelector(s),get=(id,key)=>q('[data-rq="'+id+'"]'+(key?'[data-key="'+key+'"]':''));
     const press=(...args)=>get(...args).click();
     const test=stage=>{
      const screen=q('.reliquary'),top=screen.scrollTop;
      if(screen.scrollWidth>screen.clientWidth+1)issues.push(stage+' overflows display width');
      for(const b of document.querySelectorAll('.reliquary button')){
       b.scrollIntoView({block:'nearest'});
       const {x,y,width:w,height:h,right,bottom}=b.getBoundingClientRect(),name=stage+' '+b.dataset.rq+' '+(b.dataset.key||'');
       if(w<36||h<36||x<-.5||y<-.5||right>innerWidth+.5||bottom>innerHeight+.5||
         b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2)issues.push(name+' clipped '+[w,h,b.scrollWidth,b.scrollHeight]);
       if(!b.contains(document.elementFromPoint(x+w/2,y+h/2)))issues.push(name+' blocked');
       n++;
      }
      screen.scrollTop=top;
     };
     openTreasury(edition,false);test('fresh');
     if(get('equip'))issues.push('locked relic equippable');
     press('summons');
     if(document.querySelectorAll('.rq-calls .locked').length!==calls.length)issues.push('fresh calls');
     openTreasury(edition,true);test('full');
     press('relic','rampart');press('equip');
     if(profile.relics.mara!=='rampart'||profile.relics.ivo!==null)issues.push('transfer');
     press('hero','sela');press('relic','daybreak');press('equip');
     if(profile.relics.sela!=='daybreak'||profile.relics.mara!=='rampart'||profile.gems.ivo.armor!=='ice1')issues.push('equip');
     window.fail=true;press('equip');
     if(profile.relics.sela!=='daybreak'||!q('.rq-status').textContent.includes('Could not save')||!get('equip').textContent.includes('Remove'))issues.push('rollback');
     window.fail=false;press('equip');
     if(profile.relics.sela!==null||saves!==3)issues.push('remove');
     press('hero','mara');test('worn');
     press('summons');test('all calls');
     const labels=[...document.querySelectorAll('.rq-calls h2')].map(e=>e.textContent);
     if(labels.join()!==calls.map(o=>o.label).join())issues.push('summon order');
     for(const value of ['jobs','gems','battle','map'])press(value);
     if(routes.join('|')!=='jobs,firebird|gems,firebird|battle,firebird|map,firebird')issues.push('navigation');
     for(const suspended of [false,true]){
      openTreasury(edition,true,{returnTo:'battle',suspended});
      if(!!q('.shop-note')!==suspended)issues.push('formation warning');
      if(get('battle').innerText.trim()!==(suspended?'Resume':'Return'))issues.push('return label');
      press('battle');
      if(routes.join('|')!=='back,firebird')issues.push('battle return');
     }
     return {n,issues};
    },edition);
    cases++;buttons+=n;
    if(issues.length)errors.push([width,height,edition,issues]);
    if(out&&edition===2&&[320,390,568,1440].includes(width)){
     for(const key of ['summons','relics']){
      await page.evaluate(key=>{document.querySelector('[data-rq="'+key+'"]').click();document.querySelector('.reliquary').scrollTop=0},key);
      await page.screenshot({path:out+'/rq-'+width+'-'+key+'.jpg',quality:86});
     }
    }
   }
  }
  console.log({cases,buttons,failed:errors.length});
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
