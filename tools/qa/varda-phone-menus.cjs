// CPU-only phone checks against a locally served dist. Uses one temporary
// browser context, prefilled with both editions at Veyra's ending.
// BASE=http://127.0.0.1:9044 node tools/qa/varda-phone-menus.cjs
// Optional: --edition=1 atlas diary jobs     (default: both, all menus)
// This exercises DOM controls and URL handoffs, not WebGL models.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:9044';
const args=process.argv.slice(2),version=args.find(a=>a.startsWith('--edition='))?.slice(10);
const pages=args.filter(x=>!x.startsWith('--'));
assert.ok(!version||['1','2'].includes(version),'Expected --edition=1 or --edition=2');
const sizes=[[390,844],[844,390],[320,568],[568,320]];
const opts={executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--disable-gpu','--disable-webgl','--disable-dev-shm-usage','--disable-background-networking','--renderer-process-limit=1']};
(async()=>{
 const browser=await chromium.launch(opts);
 const p=await browser.newPage({isMobile:true,hasTouch:true,deviceScaleFactor:1,viewport:{width:390,height:844},reducedMotion:'reduce'});
 p.setDefaultTimeout(30000);
 let failures=0;
 const issue=(...args)=>{failures++;console.error(...args)};
 p.on('pageerror',e=>issue('ERR',p.url(),String(e).slice(0,170)));
 p.on('response',r=>{if(r.status()>=400)issue('HTTP',r.status(),r.url().slice(-90))});
 await p.addInitScript(()=>{
  for (const edition of ['1','2']){
   const key='fallow.varda.'+edition;
   if(!localStorage.getItem(key)){
    const profile={varda:['feast','witness','dye','cistern','glass','hospice','lastkey','courier','salvage','toll'],
     materials:{hide:7,horn:1,blade:19,shield:9},silver:904,job:'regent',weapon:'keylance',shield:'rainshield',party:['torch','marshal'],roster:['archer','mage','torch','marshal']};
    const value=JSON.stringify({version:1,edition,profile,battles:{},active:'lastkey',ending:'lastkey',updated:Date.now(),revision:1});
    for(const suffix of ['','.1','.2','.3','.4'])localStorage.setItem(key+suffix,value);
   }
  }
 });
 const routes=v=>[
  ['menu',v===1?'/crown.html?screen=title':'/v2/menu/'],
  ['chapters',v===1?'/crown.html?screen=chapters&chapter=lastkey':'/v2/acts/#lastkey'],
  ...['atlas','diary','save','load','town','market','tavern','contracts','jobs','workshop'].map(screen=>[screen,'/varda/?v='+v+'&screen='+screen+'&battle=lastkey'])
 ];
 let count=0,ctrl=0;
 try{
 for(const name of pages)assert.ok(routes(1).some(([key])=>name===key),'Unknown page '+name);
 for(const v of version?[Number(version)]:[1,2])for(const [name,url] of routes(v)){
  if(pages.length&&!pages.includes(name))continue;
  const goto=async()=>{
   await p.goto(new URL(url,base).href,{waitUntil:'domcontentloaded'});
   if(url.includes('/varda/'))await p.waitForFunction(()=>document.body.dataset.ready==='true');
   else await p.waitForSelector('nav a,nav button,.chapter-select');
   await p.evaluate(()=>document.fonts.ready);
  };
  try{
   await goto();
   const substates=[['',null]];
   if(name==='jobs')for(const tab of ['skills','gear','bag','summons'])substates.push([tab,'[data-do="tab"][data-id="'+tab+'"]']);
   if(name==='atlas')substates.push(['options','[data-act=menu]']);
   if(name==='chapters'&&v===2)substates.push(['story','#read']);
   if(name==='workshop')substates.push(['review','[data-do=review]']);
   if(name==='load')substates.push(['slots','[data-slot="1"]']);
   if(name==='save')substates.push(['slots','[data-slot="2"]']);
   for(const [tab,select] of substates){
    if(select)await p.tap(select);
    for(const [width,height] of sizes){
     await p.setViewportSize({width,height});
     const data=await p.evaluate(async ()=>{
      await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
      const root=document.querySelector('dialog[open]')||document;
      const warnings=[],redirects={};
      let keys=0;
      const name=e=>String(e.dataset.do||e.dataset.act||e.dataset.pageLink||e.dataset.shop||e.dataset.choose||e.id||e.getAttribute('aria-label')||e.innerText.trim().replace(/\n/g,' ')||e.className).slice(0,26);
      for(const el of root.querySelectorAll('a[href],button:not(:disabled)')){
       if(!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})||el.closest('[inert]'))continue;
       let b=el.getBoundingClientRect();
       if(!b.width||!b.height)continue;
       keys++;
       const id=name(el)+(el.dataset.id?'-'+el.dataset.id:'');
       if(el.href?.includes('screen=opening')||el.href?.includes('screen=closing'))redirects[id]=el.href.split('?').at(-1);
       // Try the central target and points either side of any inset
       // icon. A scrollable list is allowed to begin offscreen.
       const hit=()=>{
        const b=el.getBoundingClientRect();
        return [[.5,.5],[.26,.5],[.74,.5],[.5,.22],[.5,.78]].some(([x,y])=>el.contains(document.elementFromPoint(b.left+x*b.width,b.top+y*b.height)));
       };
       if(!hit()){
        el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
        if(!hit()){
         b=el.getBoundingClientRect();
         const blocker=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
         warnings.push(['blocked',id,...[b.x,b.y,b.width,b.height].map(Math.round),blocker?.tagName,blocker?.className?.baseVal||blocker?.className||'']);
        }
       }
       if(b.width<25||b.height<25)warnings.push(['tiny',id,Math.round(b.width),Math.round(b.height)]);
       if(el.scrollWidth>el.clientWidth+3&&el.clientWidth>0&&getComputedStyle(el).overflowX==='hidden')warnings.push(['crop',id,el.clientWidth,el.scrollWidth]);
      }
      if(document.documentElement.scrollWidth>innerWidth+3)warnings.push(['overflow',document.documentElement.scrollWidth,innerWidth]);
      return {warnings,keys,redirects};
     });
     count++;ctrl+=data.keys;
     if(!data.keys)issue('No controls',v,name,tab,width);
     if(data.warnings.length)issue(v,name,tab,width,JSON.stringify(data.warnings));
     if(width===390){
      const handoffs=Object.values(data.redirects);
      const want=(screen,id='lastkey',back='')=>{
       const expected='v='+v+'&screen='+screen+'&battle='+id+(back?'&back='+back:'');
       if(!handoffs.includes(expected))issue('Missing film',v,name,tab,expected,handoffs);
      };
      if(name==='menu'&&v===2)want('closing');
      if(name==='town'||name==='atlas'&&!tab||name==='chapters'&&v===2&&!tab)want('opening');
      if(name==='diary'||name==='atlas'&&tab){
       want('opening','lastkey',name);want('closing','lastkey',name);
      }
      if(name==='chapters'&&tab==='story')want('opening','lastkey','chapters');
      if(name==='contracts')for(const id of ['courier','salvage','toll'])want('opening',id);
     }
    }
   }
   console.log('done',v,name,count,ctrl)
  }catch(e){issue('FAILED',v,name,String(e).slice(0,300))}
 }
 }finally{await browser.close()}
 console.log(JSON.stringify({states:count,controls:ctrl,failures}));
 if(failures)process.exitCode=1;
})().catch(e=>{console.error(String(e));process.exitCode=1})
