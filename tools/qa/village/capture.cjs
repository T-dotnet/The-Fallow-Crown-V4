// Run against dist served at BASE. A clean, temporary mobile browser plays
// the tutorial by touch. Capture mode only stops the automatic render clock.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=(process.env.BASE||'http://127.0.0.1:3000').replace(/\/$/,'');
const output=path.resolve(process.env.FILM_DIR||'films'),work=path.join(output,'village-takes');
const landscape={width:864,height:414},portrait={width:390,height:844},dpr=2;
const info=(...args)=>console.log(Math.round(performance.now()/1000)+'s',...args);
const pick=(act,val)=>'button[data-act="'+act+'"]'+(val?'[data-val="'+val+'"]':'');
fs.mkdirSync(work,{recursive:true});
(async()=>{
 const headless=!process.env.DISPLAY||process.env.HEADLESS==='1';
 const browser=await chromium.launch({
  headless,executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:['--no-sandbox','--disable-dev-shm-usage','--disable-renderer-backgrounding','--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist','--use-angle='+(headless?'swiftshader':'gl')]
 });
 try{
  const p=await browser.newPage({viewport:landscape,deviceScaleFactor:dpr,hasTouch:true,isMobile:true,locale:'en-GB'});
  p.setDefaultTimeout(180000);p.setDefaultNavigationTimeout(210000);
  const errors=[],frames=[],layout=[];
  p.on('pageerror',err=>{errors.push(err.message);info('page error',err.message)});
  p.on('response',res=>{if(res.status()>=400)errors.push(res.status()+' '+res.url())});
  p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(-400))});
  // Follow the normal battle link. Preserve the single-frame camera setting
  // on the next page, where the link deliberately leaves the flag behind.
  await p.addInitScript(()=>{
   if(location.pathname.endsWith('/glassfen-3d.html')){
    const u=new URL(location.href);u.searchParams.set('capture','1');history.replaceState(null,'',u);
   }
  });
  const ready=async page=>{
   await p.waitForFunction(name=>document.body?.dataset.ready==='true'&&(name==='battle'?
    !!window.glassfen&&document.querySelector('#veil')?.hidden:document.body.dataset.page===name),page,{polling:100});
   const ok=await p.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.images].filter(el=>el.currentSrc||el.src).map(el=>el.decode()));
    return !document.body.classList.contains('no-map')&&document.querySelector('#rescue')?.hidden!==false;
   });
   assert.ok(ok,'3D view unavailable on '+page);
   await p.waitForFunction(()=>document.querySelector('#notice')?.hidden!==false,null,{polling:80});
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  };
  const manifest=()=>fs.writeFileSync(path.join(work,'takes.json'),JSON.stringify({dpr,landscape,portrait,frames,layout,errors},null,2));
  async function observe(label){
   const state=await p.evaluate(()=>{
    const profile=window.ledger?.book.profile||window.glassfen?.vm.profile;
    const {silver,party,bag}=profile;
    const buttons=[...document.querySelectorAll('button[data-act]')].filter(o=>o.getClientRects().length&&getComputedStyle(o).visibility!=='hidden');
    const blocked=[],overlap=[],name=o=>[o.dataset.act,o.dataset.val].filter(Boolean).join('/');
    for(const [i,o] of buttons.entries()){
     const r=o.getBoundingClientRect(),x=r.x+r.width*.5,y=r.y+r.height*.5;
     if(!o.disabled&&!o.contains(document.elementFromPoint(x,y)))blocked.push(name(o));
     for(const other of buttons.slice(0,i)){
      const a=other.getBoundingClientRect();
      if(Math.min(a.right,r.right)-Math.max(a.left,r.left)>3&&Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top)>3)
       overlap.push([name(o),name(other)]);
     }
    }
    const warnings=[];
    for(const o of document.querySelectorAll('.ware p,.deed p,.ribbon,.hire small,.recruit b,button span,.world-head h2')){
     if(!o.clientWidth||!o.getClientRects().length)continue;
     if(o.scrollWidth-o.clientWidth>3||o.scrollHeight-o.clientHeight>5)warnings.push(o.textContent);
    }
    return {silver,party,bag,allies:window.glassfen?.vm.s.allies?.map(o=>o.id),
     viewport:[innerWidth,innerHeight],blocked,overlap,warnings};
   });
   layout.push({label,...state});
   info(label,JSON.stringify(state));
   return state;
  }
  async function photo(file){
   await p.screenshot({path:file,type:'jpeg',quality:98,timeout:180000});
  }
  async function upright(page){
   await p.setViewportSize(portrait);await ready(page);
   await observe(page+'-phone');
   await photo(path.join(output,page+'-phone.jpg'));
   await p.setViewportSize(landscape);await ready(page);
  }
  async function shot(id,page,amount,next,act,val){
   const state=await observe(id);
   manifest();assert.equal(state.silver,amount,id+' silver');
   const expected=['town','ivo'].includes(id)?[]:['ivo-hired','sela'].includes(id)?['archer']:['archer','mage'];
   assert.deepEqual(state.party,expected,id+' party');
   if(id==='tonic')assert.equal(state.bag.tonic,2);
   if(amount===0)assert.deepEqual(state.bag,{tonic:2,salt:1,balm:2});
   if(page==='battle')assert.deepEqual(state.allies,expected);
   let tap=null;
   if(act){
    const sel=pick(act,val);
    tap=await p.evaluate(sel=>{
     const node=document.querySelector(sel);
     if(!node||node.disabled)throw Error('Missing or disabled '+sel);
     const r=node.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
     if(!node.contains(document.elementFromPoint(x,y)))throw Error('Blocked tap '+sel+' at '+x+', '+y);
     return {x,y,width:r.width,height:r.height,title:node.innerText||node.getAttribute('aria-label')};
    },sel);
   }
   await photo(path.join(work,id+'.jpg'));
   frames.push({id,page,act,val,tap});manifest();
   if(act){await p.touchscreen.tap(tap.x,tap.y);await ready(next)}
  }
  await p.goto(base+'/crown.html?screen=town&capture=1');await ready('town');
  await shot('town','town',100,'tavern','site','tavern');
  await shot('ivo','tavern',100,'tavern','hire','archer');
  await shot('ivo-hired','tavern',62,'tavern','candidate','mage');
  await shot('sela','tavern',62,'tavern','hire','mage');
  await upright('tavern');
  await shot('company','tavern',18,'town','back');
  await shot('deployed','town',18,'market','site','market');
  await upright('market');
  await shot('buy','market',18,'market','buy','tonic');
  await shot('tonic','market',8,'market','buy','balm');
  await shot('stocked','market',0,'market','set','sell');
  await shot('sell','market',0,'town','back');
  await shot('quay','town',0,'map','go','map');
  await shot('map','map',0,'intro','begin','glassfen');
  await shot('warden','intro',0,'intro','next');
  await shot('mara','intro',0,'intro','next');
  await shot('queen','intro',0,'battle','next');
  await shot('glassfen','battle',0);
  assert.deepEqual(errors,[],'Browser errors');
  assert.ok(layout.every(a=>a.blocked.length===0&&a.overlap.length===0),'Inspect layout warnings in takes.json');
  info('All village actions and the Glassfen handoff passed.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
