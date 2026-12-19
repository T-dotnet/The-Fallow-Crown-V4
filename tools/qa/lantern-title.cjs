// Serve dist locally. Use an isolated browser context per edition and stop
// navigation at the target battle. The checks never contact a live game.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.env.BASE||'http://127.0.0.1:9044').origin;
assert.ok(['localhost','127.0.0.1','[::1]'].includes(new URL(base).hostname));

async function test(browser,v){
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
 const title=v===1?'/crown.html?screen=title':'/v2/menu/';
 const play=v===1?'[data-act="resume"]':'#start';
 const menu=id=>v===1?'[data-act="go"][data-val="'+id+'"]':'#'+id;
 const prefix='/lantern/?v='+v+'&screen=';
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await page.route('**/*',r=>{
  const u=new URL(r.request().url());
  if(u.origin!==base||r.request().method()!=='GET'){errors.push(u.href);return r.abort()}
  if(u.pathname==='/lantern/'&&u.searchParams.get('screen')==='battle'||u.pathname==='/prologue/')
   return r.fulfill({contentType:'text/html',body:'<!doctype html><title>Arrived</title>'});
  return r.continue();
 });
 const go=path=>page.goto(base+path);
 const click=selector=>page.locator(selector).click();
 const at=path=>page.waitForURL(base+path);
 const ready=async()=>{
  await page.waitForSelector(v===1?'body[data-page="title"][data-ready="true"]':'#folio:not([inert])');
  await page.evaluate(()=>document.fonts.ready);
 };
 const book=()=>page.evaluate(v=>JSON.parse(localStorage.getItem('fallow.lantern.'+v)),v);
 await go(title);await ready();
 assert.equal(await page.locator(play).isVisible(),false);
 assert.ok(await page.locator(menu('save')).isDisabled());
 // Earn the village request without touching the Act I campaign. Record
 // a real order at the dam so Continue and a manual save have a destination.
 await page.evaluate(async v=>{
  const {openBook,formation}=await import('/lantern/book.mjs');
  const {rules}=await import('/lantern/combat.mjs');
  const {board}=await import('/lantern/maps.mjs');
  const {finalBoard}=await import('/lantern/finale-maps.mjs');
  const {nextOrder}=await import('/lantern/auto.mjs');
  const book=openBook(v);
  for(const field of [board('kiln'),finalBoard('daybreak')]){
   const id=field.id,start=formation(book.profile,id),game=rules(field),log=[];
   let s=game.start(start);
   if(!book.checkpoint(id,start,log,s))throw Error('Missing opening checkpoint');
   while(!s.result&&log.length<80){
    const q=nextOrder(s,game),step=game.apply(s,q.order,q.to);
    if(!step.ok)throw Error(step.reason);
    s=step.state;log.push([q.order,q.to??null]);
    if(!book.checkpoint(id,start,log,s))throw Error('Order was not saved');
    if(id==='daybreak')break;
   }
   if(id==='kiln'&&(s.result!=='win'||!book.finish(id)))throw Error('The request did not settle');
  }
 },v);
 const initial=await book();
 if(v===2){
  await go('/v2/acts/#kiln');
  await page.waitForSelector('.entries [data-id="kiln"]');
  assert.equal(await page.locator('#progress').textContent(),'0 / 7 complete');
  assert.equal(await page.locator('.enter span').first().textContent(),'Enter battle');
  assert.equal(await page.locator('.entries [data-id="kiln"]').getAttribute('aria-label'),'The Kiln Steps');
 }
 await go(title);await ready();
 assert.match(await page.locator(play).textContent(),/Act V · The Crown Dam/);
 assert.ok(await page.locator(menu('save')).isEnabled());
 for(const [width,height] of [[320,568],[568,320],[390,844],[1280,800]]){
  await page.setViewportSize({width,height});
  const rect=await page.locator('.cover-panel').boundingBox();
  assert.ok(rect.y>=-1&&rect.y+rect.height<=height+1,'Title cropped at '+width+'×'+height);
 }
 await page.setViewportSize({width:390,height:844});
 await click(play);await at(prefix+'battle&battle=daybreak');
 await go(title);await ready();await click(menu('save'));
 await at(prefix+'save&battle=daybreak&back=title');
 await click('[data-slot="0"]');
 await page.waitForSelector('[role=status]:has-text("Saved in slot 1")');
 assert.deepEqual(await book(),initial);
 await click('.ll-back');await at(title);await ready();
 await click(v===1?'[data-act="new"]':'#new');
 await at('/prologue/?v='+v);
 await go(title);await ready();
 assert.match(await page.locator(play).textContent(),/Prologue/);
 assert.deepEqual(await book(),initial);
 await click(menu('load'));
 await click('.leaves .setting:has-text("Acts IV")');
 await at(prefix+'load&battle=daybreak&back=title');
 await click('[data-slot="0"]');
 await click('[data-do="confirm"]');
 await at(prefix+'battle&battle=daybreak');
 assert.deepEqual((await book()).battles,initial.battles);
 await go(title);await ready();
 assert.match(await page.locator(play).textContent(),/Act V · The Crown Dam/);
 assert.deepEqual(errors,[]);
 console.log('V'+v+' late Continue, manual save, title return, new game and restore passed');
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',
  args:['--disable-gpu','--disable-gpu-shader-disk-cache','--disk-cache-size=1']});
 try{for(const v of [2,1])await test(browser,v)}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
