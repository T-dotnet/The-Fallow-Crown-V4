// Serve the output of stage-diorama.mjs. Run against a subdirectory too,
// so requests that accidentally escape the packaged game fail the check.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=new URL(process.argv[2]||'http://127.0.0.1:8050/');
const game=path=>new URL('game/'+path,base).href;
const print=id=>'v4/art/'+id+'.webp';
const arrival=(dir,id)=>dir+'/arrivals/'+id+'.webp';

// Check the touch targets and return trail on a phone. Use the painted
// fallback here so this navigation test does not depend on GPU speed.
async function checkCompany(acts){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-webgl']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  for(const [url] of acts){
   const map=game(url+'&back=chapters');
   await page.goto(map);
   const company=page.locator('.world-head [aria-label="Company"]');
   await company.waitFor({state:'visible'});
   assert.ok((await company.boundingBox()).height>=44);
   await company.locator('img').first().tap();
   await page.waitForURL(u=>u.pathname===new URL(game('company.html')).pathname);
   await page.getByRole('button',{name:'Change job',exact:true}).tap();
   await page.locator('.j-summary').waitFor({state:'visible'});
   await page.getByRole('button',{name:'Back to the company'}).tap();
   await page.getByRole('link',{name:'Back to the map'}).tap();
   await page.waitForURL(map);
   await company.waitFor({state:'visible'});
   assert.equal(await page.locator('body').getAttribute('data-chapter'),new URL(map).searchParams.get('battle'));
  }
  assert.deepEqual(errors,[]);
  console.log('Party portraits open Company and return to the selected battle in all five Acts');
 }finally{await browser.close()}
}

async function check(browser){
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const errors=[],galleryRequests=[];
 page.on('request',r=>{if(r.url().includes('/packs/cards-'))galleryRequests.push(r.url())});
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 page.on('pageerror',e=>errors.push(e.message));
 const visit=path=>page.goto(game(path),{waitUntil:'domcontentloaded'});
 const verify=async (selector,path)=>{
  const expected=new URL(path,base).href;
  const img=page.locator(selector).first();
  await img.waitFor({state:'attached',timeout:15000});
  const [src,width,height]=await img.evaluate(async i=>{
   await i.decode();
   return [i.src,i.naturalWidth,i.naturalHeight];
  });
  assert.equal(src,expected,page.url()+' displayed '+src+' instead of '+expected);
  assert.deepEqual([width,height],path===print('glassfen-detail')?[910,1729]:[path.includes('winter-atlas')?1671:1672,941],path);
 };
 const cards=async selector=>page.locator(selector).evaluateAll(async images=>{
  await Promise.all(images.map(i=>{i.loading='eager';return i.decode()}));
  return images.map(i=>[i.closest('button').dataset.go||i.closest('button').dataset.id,i.src]);
 });
 await page.goto(base.href);
 await page.waitForURL(game('menu.html'));
 assert.deepEqual(galleryRequests,[]);
 await page.goto(base.href+'#dioramas');
 await page.waitForSelector('.room img');
 const rooms=await cards('.room img');
 const {records}=await import('../battlegrounds.mjs');
 const villages=['reedmarket','loafbridge','candle-arcade','chalk-hollow','ferry-steps'];
 assert.equal(rooms.length,72);
 assert.deepEqual(rooms.map(([id])=>id).sort(),[...records.map(r=>r.id),'company',...villages].sort());
 assert.equal(await page.locator('#matches').textContent(),'66 maps');
 for(const [id,src] of rooms)assert.equal(src,new URL('cards/'+id+'.webp',base).href);
 await page.locator('#towns').click();
 await page.waitForURL(base.href+'#villages');
 assert.deepEqual(await page.locator('.room:visible').evaluateAll(nodes=>nodes.map(n=>n.dataset.go)),villages);
 assert.equal(await page.locator('#matches').textContent(),'5 villages');
 console.log('Gallery decoded 66 battlefields, Company and all five villages on demand');

 // A shared settings link opens the actual title control, even for a player
 // using V4b paint. Neither value may substitute a 3D campaign atlas.
 await page.evaluate(()=>localStorage.setItem('fallow.v5.graphics','v4b'));
 await visit('menu.html?settings=battle-maps');
 const switcher=page.locator('#battle-maps');
 await switcher.waitFor({state:'visible'});
 const prefs=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)
  .filter(([k])=>k!=='fallow.v5.battleMaps')));
 assert.equal(await switcher.locator('b').innerText(),'Improved');
 const acts=[
  ['map.html?battle=glassfen','shrine/art/atlas.webp'],
  ['map.html?battle=scales','shrine/art/winter-atlas.webp'],
  ['varda.html?screen=atlas&battle=feast','varda/varda.webp'],
  ['lantern.html?screen=map&battle=quarry','lantern/art/ward.webp'],
  ['lantern.html?screen=map&battle=rampart','lantern/art/dam.webp']
 ];
 for(const choice of ['Original V5','Improved']){
  const before=await prefs();
  await switcher.click();
  assert.equal(await switcher.locator('b').innerText(),choice);
  assert.deepEqual(await prefs(),before);
  await page.reload();
  await switcher.waitFor({state:'visible'});
  assert.equal(await switcher.locator('b').innerText(),choice);
  assert.equal(await page.locator('#graphics b').innerText(),'V4b');
  assert.deepEqual(await prefs(),before);
  for(const [url,src] of acts){
   await visit(url);
   await verify('#painted',src);
   const company=page.locator('.world-head [aria-label="Company"]');
   await company.waitFor({state:'visible'});
   assert.equal((await company.innerText()).trim(),'Company');
   assert.equal(await page.locator('.map-links .travellers').count(),0);
   const faces=await company.locator('img').evaluateAll(async images=>{
    await Promise.all(images.map(i=>i.decode()));
    return images.map(i=>i.src);
   });
   assert.deepEqual(faces,['mara','archer','mage'].map(id=>new URL(print(id),base).href));
   assert.ok((await company.boundingBox()).height>=44);
   assert.ok(await page.locator('#painted').isVisible(),src);
   assert.equal(await page.locator('[data-act=landscape],canvas[data-atlas=relief]').count(),0);
  }
  console.log(choice,'keeps all five painted Act maps');
  await visit('menu.html?settings=battle-maps');
  await switcher.waitFor({state:'visible'});
  assert.equal(await switcher.locator('b').innerText(),choice);
 }
 console.log('Battle maps persists independently of graphics style and campaign progress');
 await checkCompany(acts);
 // Decode even the districts normally hidden by the fog of war.
 const {riverPanels,winterPanels,vardaPanels}=await import('../../dist/shrine/atlas-plates.mjs');
 const details=[...riverPanels,...winterPanels,...vardaPanels].map(({key})=>'shrine/art/atlas-'+key+'.webp');
 for(const id of ['quarry','rimeway','stormlift','rampart','seedvault','daybreak'])details.push('lantern/art/'+id+'.webp');
 await page.evaluate(async urls=>{
  for(const url of urls){
   const i=new Image();i.src=url;
   try{await i.decode()}catch{throw Error('Missing detail '+url)}
  }
 },details.map(p=>new URL(p,base).href));
 console.log('Decoded',details.length,'map close-ups');

 const groups={
  act:'ford ferry archive kiln gate bell scales furrow orchard weir mill letter rope thresh honey saltroad gorge',
  ward:'feast witness dye cistern glass hospice lastkey courier salvage toll',
  works:'quarry rimeway stormlift rampart seedvault daybreak broken-kiln mooring',
  phoenix:'firebird',first:'glassfen',choir:'choir'
 };
 const battles=Object.entries(groups).flatMap(([file,ids])=>ids.split(' ').map(id=>[file,id]));
 const floors=Array.from({length:15},(_,i)=>'floor-'+(i+1));
 await visit('chapters.html');
 const visited=new Set();
 for(const id of [...battles.filter(([file])=>file!=='choir').map(([,id])=>id),...floors]){
  await page.evaluate(id=>{location.hash=id},id);
  await verify('.art img[data-id="'+id+'"]',floors.includes(id)?arrival('dungeon',id):print(id));
  if(!floors.includes(id)){
   await page.locator('.company a:visible').filter({hasText:/^Company$/}).waitFor();
  }
  if(!visited.has(id)){
   for(const [key,src] of await cards('.entries button img')){
    visited.add(key);
    if(!floors.includes(key))assert.equal(src,new URL('v4/art/thumbs/'+key+'.webp',base).href);
   }
  }
 }
 assert.equal(visited.size,52);
 console.log('Chapter select decoded all 52 previews and thumbnails');

 // Pause the large renderer imports after their independent arrival modules
 // run. Acts IV and V create their curtain inside the entry itself. Hold
 // the dynamically requested battle stylesheet until navigation cancels it
 // so the 3D scene cannot replace the curtain before we inspect it.
 await page.route('**/css/lantern__battle.css',()=>{});
 await page.route(/\/js\/(first|act|choir|ward)\.js(?:\?.*)?$/,route=>route.fulfill({contentType:'text/javascript',body:'await new Promise(()=>{})'}));
 await page.route(/\/js\/works\.js(?:\?.*)?$/,route=>route.request().frame().url().includes('dungeon.html')
  ?route.fulfill({contentType:'text/javascript',body:'await new Promise(()=>{})'}):route.continue());
 const load=async (url,src)=>{
  console.log('Checking',url);
  await visit(url);
  await verify('.battle-paint',src);
 };
 for(const [file,id] of battles){
  const battle=id==='broken-kiln'?'kiln':id;
  await load(file+'.html?study=1&battle='+battle,print(id));
 }
 for(const id of ['quarry','rimeway','stormlift','daybreak'])await load('works.html?study=1&heroic=1&battle='+id,print(id));
 await page.setViewportSize({width:390,height:844});
 await load('first.html?study=1',print('glassfen-detail'));
 console.log('All 42 campaign battles and portrait Glassfen');
 await load('dungeon.html',arrival('dungeon','stairs'));
 for(const id of floors)await load('dungeon.html?floor='+id.slice(6),arrival('dungeon',id));
 await load('dungeon.html?sieges',arrival('siege','sieges'));
 for(const id of ['keep','gate','abbey','falls'])await load('dungeon.html?siege='+id,arrival('siege',id));
 for(const id of ['swamp','forest','desert','bloom','ship'])await load('dungeon.html?diorama='+id,arrival('siege',id));
 console.log('All 26 dungeon and siege loading illustrations');
 assert.deepEqual(errors,[]);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader']});
 try{await check(browser)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
