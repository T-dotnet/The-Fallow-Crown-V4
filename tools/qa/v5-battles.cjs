// Point this at a local HTTP server hosting the output of stage-diorama.mjs.
// Each real battle gets its own save drawer. Use --canvas to disable WebGL,
// --orders to compare destinations, move one hero and undo the move,
// --maps to switch the battlefield in Settings without losing a turn,
// --auto to play through the result sheet, --cinematic to do so with the film controls,
// FILTER='^act-ford$' for one route or QA_DIR for screenshots and a JSON report.
const {chromium}=require('playwright');
const {mkdirSync,writeFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8000/';
const canvas=process.argv.includes('--canvas'), filter=new RegExp(process.env.FILTER||'.');
const cinematic=process.argv.includes('--cinematic');
const orders=process.argv.includes('--orders'),auto=cinematic||process.argv.includes('--auto');
const switchMaps=process.argv.includes('--maps');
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
// Use the accessible controls in both battle engines. The first cycles a
// cursor before previewing. The second previews a target immediately.
async function checkMove(page,id){
 // "Preview Guard" and the regular command can appear together.
 const button=id=>page.locator('#dock [data-do="'+id+'"]:not(.v4-preview)');
 const activate=locator=>width<=560?locator.tap():locator.click();
 const actor=page.locator('#dock [data-do=details][data-hero]');
 // The desktop rail hides the square visually but keeps it in the label.
 const stats=()=>actor.getAttribute('aria-label');
 const square=label=>label.match(/\b[A-Z]\d{1,2}\b/)?.[0];
 const preview=async()=>{
  await page.locator('#court').focus();
  await page.keyboard.press('m');
  await page.keyboard.press(']');
  if(!await button('confirm').isVisible())await page.keyboard.press('Enter');
  await button('confirm').waitFor();
 };
 const finish=async()=>{
  await page.locator('#beats [data-do=skip]').evaluateAll(buttons=>buttons[0]?.click());
  await button('guard').waitFor();
 };
 const before=await stats();
 const route=page.locator('#dock .v5-route');
 if(id==='glassfen'){
  // The opening suggestion is a real comparison. A one-pixel overflow
  // here can add a native scrollbar even when every number is visible.
  await activate(page.getByRole('button',{name:'Preview F6',exact:true}));
  await route.waitFor();
  assert.deepEqual(await route.locator('.v5-health b').allInnerTexts(),['23 HP','34 HP']);
  const fits=await route.locator('.v5-plan').evaluate(async el=>{
   await document.fonts.ready;
   return el.scrollHeight<=el.clientHeight&&el.scrollWidth<=el.clientWidth;
  });
  assert.ok(fits,'Opening forecast should fit without scrolling');
  assert.equal(await stats(),before,'Opening suggestion spent a resource');
  await activate(button('cancel'));
  await button('guard').waitFor();
 }
 await preview();
 await route.waitFor();
 const target=square(await route.locator('.v5-destination').innerText());
 assert.ok(target,'Missing destination');
 const first=await route.locator('.v5-plan').innerText();
 assert.match(first,/HP|Falls/);
 // The list is an alternative way to aim. Opening it again and selecting
 // the same square must never double as confirmation.
 await page.locator('#court').focus();
 await page.keyboard.press('l');
 const tiles=page.locator('.v5-tiles .v3-square');
 await tiles.first().waitFor();
 const total=await tiles.count();
 const selected=page.locator('.v5-tiles [aria-pressed=true]');
 assert.equal(await selected.getAttribute('data-key'),target);
 await activate(selected);
 await route.waitFor();
 assert.equal(await route.locator('.v5-plan').innerText(),first,'List changed the selected order');
 await page.locator('#court').focus();
 await page.keyboard.press('l');
 await selected.waitFor();
 const filters=page.locator('.v5-filters input');
 if(await filters.count()>1){
  const filter=filters.last();
  const count=Number(await filter.locator('..').locator('span').innerText());
  await activate(filter);
  const matches=page.locator('.v5-tiles .v3-square:visible');
  const keys=await matches.evaluateAll(list=>list.map(b=>b.dataset.key));
  assert.equal(keys.length,count);
  await activate(matches.first());
  const group=route.locator('.v5-filter');
  await group.waitFor();
  if(count>1)await activate(route.locator('[data-do=next-target]'));
  assert.equal(square(await route.locator('.v5-destination').innerText()),keys[1]||keys[0]);
  await activate(group);
  assert.ok(await filter.isChecked(),'Changing square dropped the filter');
  await activate(filters.first());
  assert.equal(await matches.count(),total);
 }
 await activate(page.locator('.v5-tiles [data-key="'+target+'"]'));
 await route.waitFor();
 assert.equal(await route.locator('.v5-plan').innerText(),first,'Filtering changed the selected order');
 assert.equal(await stats(),before,'Selecting a preview issued an order');
 await activate(button('cancel'));
 await button('guard').waitFor();
 assert.equal(await stats(),before,'Cancel changed the active hero');
 await preview();
 await activate(button('confirm'));
 await finish();
 await button('undo').waitFor();
 const moved=await stats();
 const from=square(before),to=square(moved);
 assert.ok(from&&to&&from!==to,'Move did not change the hero’s square');
 // The Choir uses one move and one action instead of AP.
 if(before.includes(' AP')){
  const points=label=>Number(label.match(/(\d+) of \d+ AP/)?.[1]);
  assert.equal(points(moved),points(before)-1,'Move should cost one AP');
 }else assert.ok(moved.includes('Action left'),'The hero should still have an action');
 // In the later acts, dungeons and sieges, Move is spent now. Tiles
 // must offer the remaining legal orders instead of an empty grid.
 if(/^(works|heroic|phoenix|floor|siege|field)-/.test(id)){
  await page.locator('#court').focus();
  await page.keyboard.press('l');
  const choices=page.locator('#dock .v5-orders');
  await choices.waitFor();
  assert.equal(await choices.locator('[data-do=move]').count(),0);
  assert.equal(await choices.locator('[data-do=undo]').count(),1);
  await activate(choices.locator('[data-do=guard]'));
  await button('confirm').waitFor();
  assert.equal(await stats(),moved,'Browsing post-move orders changed the turn');
  await activate(button('cancel'));
  await button('undo').waitFor();
 }
 const follow=page.locator('#dock .v5-next .v4-preview');
 if(await follow.count()){
  await activate(follow);
  await button('confirm').waitFor();
  assert.equal(await stats(),moved,'The suggested order spent a resource');
  await activate(button('cancel'));
  await button('undo').waitFor();
  assert.equal(await stats(),moved,'Cancelling a suggestion changed the turn');
 }
 await activate(button('undo'));
 await finish();
 await button('undo').waitFor({state:'hidden'});
 assert.equal(await stats(),before,'Undo did not restore the hero’s position and resources');
 return {from,to,destinations:total,undo:true};
}
// Use the same Settings panels players reach from the gold cog. The early
// campaign has a Settings tab, while later encounters use a separate panel.
async function checkBattleMaps(page,shot){
 const activate=locator=>width<=560?locator.tap():locator.click();
 const menu=page.locator('[data-do=menu]:visible').first();
 const tab=page.locator('#tab-Settings');
 const button=page.getByRole('button',{name:/Battle maps/i});
 const actor=page.locator('#dock [data-do=details][data-hero]');
 const state=async()=>({
  url:page.url(),
  hero:await actor.getAttribute('aria-label'),
  other:await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)
   .filter(([key])=>key!=='fallow.v5.battleMaps')))
 });
 const before=await state();
 assert.ok(before.hero,'Missing active hero');
 const checkLabel=async expected=>{
  await button.waitFor({timeout:15000});
  await button.scrollIntoViewIfNeeded();
  assert.equal(await button.locator('b').textContent(),expected);
  assert.ok(await button.evaluate(b=>{
   const bounds=b.getBoundingClientRect(),label=b.querySelector('b').getBoundingClientRect();
   return bounds.top>=-1&&bounds.bottom<=innerHeight+1&&bounds.left>=-1&&bounds.right<=innerWidth+1&&
    b.scrollWidth<=b.clientWidth+1&&label.right<=bounds.right+1;
  }),'Clipped Battle maps setting');
 };
 for(const [from,to,key] of [['Improved','Original V5','original'],['Original V5','Improved','improved']]){
  await activate(menu);
  if(await tab.isVisible())await activate(tab);
  await checkLabel(from);
  await activate(button);
  await checkLabel(to);
  assert.equal(await page.evaluate(()=>localStorage.getItem('fallow.v5.battleMaps')),key);
  await shot('-settings-'+key);
  await page.keyboard.press('Escape');
  await menu.waitFor();
  assert.deepEqual(await state(),before,'Battle maps changed the turn, another preference or a save');
  if(key==='original')await shot('-original');
 }
 return {original:true,improved:true};
}
// Run the real on-screen orders, including enemy turns and reward animations.
// A paused Auto button or an unrelated dialog isn't a finished battle.
async function playToResult(page){
 const button=page.locator('button[data-do=auto]:visible').first();
 if(width<=560)await button.tap();else await button.click();
 await page.locator('#play.automatic').waitFor();
 if(cinematic){
  const enter=page.locator('[data-cine=enter]');
  if(width<=560)await enter.tap();else await enter.click();
  const film=page.locator('#play.automatic.cinematic');
  await film.waitFor();
  // Wait for the letterbox animation, then check both screen edges.
  const [top,bottom]=await film.locator('.cine-bar').evaluateAll(async bars=>{
   await Promise.all(bars.flatMap(el=>el.getAnimations().map(a=>a.finished)));
   return bars.map(el=>el.getBoundingClientRect().toJSON());
  });
  assert.ok(top.height>0&&top.top===0&&bottom.top>top.bottom&&Math.abs(bottom.bottom-height)<1);
  await page.keyboard.press('Escape');
  await page.locator('#play.automatic:not(.cinematic)').waitFor();
  await page.keyboard.press('Shift+c');
  await film.waitFor();
  await page.keyboard.press('Shift+a');
  await page.locator('#play:not(.automatic):not(.cinematic):not(.performing)').waitFor();
  await page.keyboard.press('Shift+a');
  await film.waitFor();
 }
 await page.waitForFunction(()=>document.querySelector('.fc-result')||!document.querySelector('#play.automatic'),
  null,{polling:500,timeout:Number(process.env.QA_TIMEOUT||1200000)});
 const sheet=page.locator('.fc-result:visible');
 await sheet.waitFor({timeout:30000});
 return sheet.evaluate(element=>({
  outcome:element.dataset.outcome,
  title:element.querySelector('.fc-battle').textContent.trim(),
  caption:element.querySelector('.fc-caption').textContent.trim(),
  warning:element.querySelector('.fc-caution')?.textContent||''
 }));
}
async function check(browser,{id,route,title,group,dialogue}){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:cinematic?'no-preference':'reduce',deviceScaleFactor:1,
  hasTouch:width<=560,isMobile:width<=560});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.stack?.slice(0,500)||e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))});
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 page.setDefaultTimeout(canvas?30000:420000);
 const result={id,route,errors};
 const shot=async(suffix='')=>{if(out)await page.screenshot({path:out+'/'+id+suffix+'.png',timeout:420000})};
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
  if(switchMaps)result.battleMaps=await checkBattleMaps(page,shot);
  if(orders)result.move=await checkMove(page,id);
  if(auto){
   result.auto=await playToResult(page);
   await shot('-result');
   assert.equal(result.auto.warning,'');
   assert.ok(result.auto.title.includes(title),'Wrong battle in the result sheet');
   assert.equal(result.auto.outcome,'win');
  }
 }catch(e){
  errors.push(e.message.slice(0,430));
  errors.push(page.url()+' '+await page.locator('body').innerText({timeout:2500}).then(s=>s.slice(0,260)).catch(()=>''));
  await shot('-failed').catch(()=>{});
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
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,ignoreDefaultArgs:['--hide-scrollbars'],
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
