// Point this at a local HTTP server hosting the output of stage-diorama.mjs.
// Each real battle gets its own save drawer. Use --canvas to disable WebGL,
// FILTER='^act-ford$' for one route or QA_DIR for screenshots and a JSON report.
const {chromium}=require('playwright');
const {mkdirSync,writeFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8000/';
const canvas=process.argv.includes('--canvas'), filter=new RegExp(process.env.FILTER||'.');
// Mesa's surfaceless driver is also useful on Linux hosts without a GPU.
const mesa=!canvas&&process.env.QA_GL==='mesa';
const out=process.env.QA_DIR;
const [width,height]=(process.env.QA_SIZE||'800x600').split('x').map(Number);
async function battles(){
 const {fields}=await import('../../dist/v4/gallery/world.mjs');
 const {sites}=await import('../../dist/siege/board.mjs');
 const {fields:outdoors}=await import('../../dist/siege/fields/battles.mjs');
 const {hall}=await import('../../dist/dungeon/run.mjs');
 const maps=fields.map(({name:title,battle,encounter,heroic,group})=>{
  const file=encounter==='varda'?'ward':battle==='firebird'?'phoenix':'works';
  const early=encounter==='campaign';
  const [id,route]=battle==='glassfen'?['glassfen','first?journey=1']:battle==='choir'?['choir','choir']:
   early?['act-'+battle,'act?battle='+battle]:heroic?['heroic-'+battle,'works?study=1&heroic=1&battle='+battle]:
   [file+'-'+battle,file+'?v=3&screen=battle&arrived=1&battle='+battle];
  return {id,title,group,route,dialogue:battle!=='choir'};
 });
 for(let n=1;n<=15;n++){
  const title=hall(new URLSearchParams({floor:n})).chapter.title;
  maps.push({id:'floor-'+n,title,group:'Floor '+n+' of 15',route:'dungeon?floor='+n+'&party=archer,mage'});
 }
 for(const [key,{title}] of Object.entries(sites))maps.push({id:'siege-'+key,title,route:'dungeon?siege='+key});
 for(const [key,{title}] of Object.entries(outdoors))maps.push({id:'field-'+key,title,route:'dungeon?diorama='+key});
 return maps.map(m=>({...m,route:m.route.replace(/^([^?]+)/,'$1.html')}));
}
async function check(browser,{id,route,title,group,dialogue}){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',deviceScaleFactor:1,
  hasTouch:width<=560,isMobile:width<=560});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.stack?.slice(0,500)||e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))});
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 page.setDefaultTimeout(canvas?30000:420000);
 const result={id,route,errors};
 const shot=async()=>{if(out)await page.screenshot({path:out+'/'+id+'.png',timeout:420000})};
 try{
  await page.goto(new URL('game/'+route,base).href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('#battle-intro[open]')||
   document.querySelector('#rescue')?.getClientRects().length||
   document.querySelector('body[data-ready=true]:not([data-page=battle]) #folio'),undefined,{polling:100});
  Object.assign(result,await page.evaluate(()=>{
   const get=s=>document.querySelector(s);
   const intro=get('#battle-intro[open]');
   if(!intro)throw Error(document.body.innerText.slice(0,210));
   const title=get('#intro-title').textContent,order=get('#intro-order').textContent;
   const field=get('#court');
   const gl=field.getContext('webgl2');
   const renderer=gl&&!gl.isContextLost()?'webgl2':field.getContext('2d')?'canvas':'missing';
   const read=intro.querySelector('.read-opening');
   let lines=0;
   if(read){
    read.click();
    const dialogue=get('#opening-dialogue[open]');
    if(!dialogue||dialogue.querySelector('h2').textContent!==title||dialogue.innerText.includes('undefined'))throw Error('Missing dialogue');
    lines=dialogue.querySelectorAll('.exchange p').length;
    dialogue.querySelector('button').click();
   }
   intro.querySelector('button[autofocus]').click();
   const control=id=>{
    const b=document.querySelector('#dock [data-do="'+id+'"]');
    if(!b||b.disabled||!b.getClientRects().length)throw Error('Unavailable command: '+id);
    return b;
   };
   control('guard').click();
   control('confirm');
   control('cancel').click();
   control('guard');
   return {title,order,renderer,lines,heroic:document.documentElement.dataset.heroic==='true'};
  }));
  assert.equal(result.renderer,canvas?'canvas':'webgl2');
  assert.equal(result.title,title);
  if(group)assert.equal(result.order.split('✦')[0].trim(),group);
  assert.equal(!!result.lines,!!dialogue);
  assert.equal(result.heroic,id.startsWith('heroic-'));
  result.guard=true;
  await shot();
 }catch(e){
  errors.push(e.message.slice(0,430));
  errors.push(page.url()+' '+await page.locator('body').innerText({timeout:2500}).then(s=>s.slice(0,260)).catch(()=>''));
  if(!result.title)await shot().catch(()=>{});
 }finally{await page.close()}
 return result;
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const maps=(await battles()).filter(m=>filter.test(m.id));
 assert.ok(maps.length,'No matching maps');
 const graphics=canvas?['--disable-webgl']:mesa?
  ['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl-egl']:
  ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'];
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,
  env:mesa?{...process.env,LIBGL_ALWAYS_SOFTWARE:'1',EGL_PLATFORM:'surfaceless'}:undefined,
  args:['--disable-dev-shm-usage','--disable-gpu-watchdog',...graphics]});
 const results=[];
 try{
  for(const m of maps){
   const start=Date.now();
   const r=await check(browser,m);
   results.push(r);
   console.log(results.length+'/'+maps.length,r.id,r.title,r.renderer,Math.round((Date.now()-start)/100)/10+'s',
    r.errors.length?'FAIL '+JSON.stringify(r.errors):'OK '+r.lines+' lines');
   if(out)writeFileSync(out+'/report.json',JSON.stringify(results,null,2)+'\n');
  }
 }finally{await browser.close()}
 const failed=results.filter(r=>r.errors.length);
 console.log((maps.length-failed.length)+'/'+maps.length+' passed',failed.map(r=>r.id).join(' '));
 if(failed.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
