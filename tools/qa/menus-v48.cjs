// Read-only walkthrough of the game in isolated Chromium profiles.
// node tools/qa/menus-v48.cjs http://127.0.0.1:9044 [menus|jobs|scenes]
// QA_STILLS=1 exercises layouts without a GPU. QA_VERSION=1 or 2 limits the edition.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const origin=process.argv[2]||'http://127.0.0.1:9044';
const group=process.argv[3]||'all';
const stills=process.env.QA_STILLS==='1';
const out=process.env.QA_DIR||'/tmp/v48-menu';
fs.mkdirSync(out,{recursive:true});
const sizes=[[390,844,0,47,34],[1280,720],[320,480],[568,267,21,0,11],[844,390,44,0,21]];
const title=v=>v===1?'/crown.html?screen=title':'/v2/menu/';
const ready='body[data-ready="true"]';
const boot=v=>v===1?ready:'#folio:not([inert]) #new svg';
const act3=(v,screen,id='feast')=>'/varda/?v='+v+'&screen='+screen+'&battle='+id;
const back=v=>v===1?'[data-act=back]':'#close';
const open=(v,k)=>v===1?'[data-act=go][data-val='+k+']':'#'+k;
const log=(...a)=>console.log(...a);
let p,cdp;
async function size([width,height,x=0,top=0,bottom=0]){
 await p.setViewportSize({width,height});
 await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:x,right:x,top,bottom}});
 await p.evaluate(async()=>{await document.fonts.ready;document.body.getBoundingClientRect()});
}
async function visit(route,selector=ready){
 await p.goto(new URL(route,origin).href,{waitUntil:'domcontentloaded'});
 await p.locator(selector).first().waitFor({state:'attached'});
}
async function click(selector){await p.locator(selector).first().click()}
async function shot(label){
 const filename=path.join(out,label+'.jpg');
 const data=await p.screenshot({type:'jpeg',quality:60,animations:'disabled',timeout:45000});
 const bytes=fs.readdirSync(out).reduce((n,file)=>n+fs.statSync(path.join(out,file)).size,0);
 const previous=fs.existsSync(filename)?fs.statSync(filename).size:0;
 if(bytes+data.length-previous<4500000)fs.writeFileSync(filename,data);
}
async function audit(label,pics=2){
 for(const [i,v] of sizes.entries()){
  await size(v);
  const {text,hits,clip,edge}=await p.evaluate(([w,h,x=0,t=0,b=0])=>{
   const page=Array.from(document.querySelectorAll('dialog[open]')).at(-1)||
    document.querySelector('.fc-chapel:not([hidden])')||document.body;
   const hits=[],clip=[],edge=[];
   for(const el of page.querySelectorAll('button,a[href],input')){
    if(!el.offsetWidth||!el.offsetHeight||el.closest('[hidden],[inert]')||getComputedStyle(el).visibility==='hidden')continue;
    const name=(el.getAttribute('aria-label')||el.innerText||el.title||el.className||'?').trim().replace(/\s+/g,' ').slice(0,23);
    const inspect=()=>{
     const r=el.getBoundingClientRect(),a=r.left+r.width/2,d=r.top+r.height/2;
     return [el.contains(document.elementFromPoint(a,d)),a,d];
    };
    const pos=[];
    let [ok,a,d]=inspect();
    if(!ok){
     for(let e=el.parentElement;e;e=e.parentElement)pos.push([e,e.scrollLeft,e.scrollTop]);
     el.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
     [ok,a,d]=inspect();
    }
    if(!ok&&!el.disabled&&getComputedStyle(el).pointerEvents!=='none')hits.push(name);
    if(ok&&(a<x||a>w-x||d<t||d>h-b))edge.push(name);
    if(el.scrollWidth>el.clientWidth+5||el.scrollHeight>el.clientHeight+5)clip.push(name+' '+el.scrollWidth+'×'+el.scrollHeight+'/'+el.clientWidth+'×'+el.clientHeight);
    for(const [el,left,top]of pos)el.scrollTo({left,top,behavior:'instant'});
   }
   return {text:page.innerText.replace(/\s+/g,' ').slice(0,320),hits,clip,edge};
  },v);
  if(i===0)log(label,text);
  if(hits.length||clip.length||edge.length)log(label,v[0],JSON.stringify({hits,clip,edge}));
  if(hits.length||edge.length)process.exitCode=1;
  if(i<pics||(hits.length&&pics))await shot(label+'-'+v[0]);
 }
 await size(sizes[0]);
}
async function earlier(){
 await p.evaluate(async()=>{
  const {createVault,freshBook,slots}=await import('/shrine/vault.mjs');
  const {battleIds,freshCompany}=await import('/v2/acts/profile.mjs');
  const {snapshot}=await import('/v2/menu/records.mjs');
  const book=freshBook();book.map='thresh';book.profile=freshCompany(battleIds);
  const vault=createVault();
  for(const n of slots)if(!vault.put(book,n))throw Error('seed V1');
  localStorage.setItem('fallow.v2.victories',JSON.stringify(battleIds));
  localStorage.setItem('fallow.v2.profile',JSON.stringify(book.profile));localStorage.setItem('fallow.v2.last','thresh');
  for(let i=1;i<=4;i++)localStorage.setItem('fallow.v2.slot.'+i,JSON.stringify({...snapshot(),updated:Date.now()}));
 });
}
async function capital(){
 await p.evaluate(async()=>{
  const {openCampaign}=await import('/varda/save.mjs');
  for(const edition of ['1','2']){
   const c=openCampaign('?v='+edition+'&screen=jobs&battle=lastkey');
   if(!c.writeBattle(null,{...c.profile,varda:c.chapters.map(q=>q.id),job:'regent',materials:{hide:2,horn:1,blade:1,shield:1},crafted:['hornblade','ringguard'],weapon:'hornblade',shield:'ringguard'}))throw Error('seed Act III');
   for(const n of c.slots)if(!c.copy(n))throw Error('slot Act III');
  }
 });
}
async function menus(v){
 const third=v===1?'[data-act=load-capital]':'#panel .setting:has-text("Act III")';
 const resume=v===1?'[data-act=resume]':'#start';
 await visit(title(v),boot(v));
 await audit('v'+v+'-fresh',0);
 await visit(act3(v,'save'));
 await click('[data-slot="1"]');
 log('Varda manual save',v,await p.locator('.rec-note').innerText(),await p.evaluate(()=>Object.keys(localStorage)));
 await visit(title(v),boot(v));
 assert.equal(await p.isVisible(resume),false,'Manual-only record is not an autosave');
 await click(open(v,'load'));await p.locator('.slot').first().waitFor();
 await audit('v'+v+'-manual-only',1);
 assert.ok(await p.isVisible(third),'Manual Act III slots must be reachable from the title');
 await click(third);
 assert.ok(await p.locator('button[data-slot="1"]').isEnabled());
 await click('.records header [aria-label="Title screen"]');
 await p.locator(boot(v)).waitFor({state:'attached'});
 await earlier();
 await visit(title(v),boot(v));
 await audit('v'+v+'-title');
 assert.match(await p.locator(resume).innerText(),/Act III/);
 if(v===2)assert.equal(await p.locator(resume).getAttribute('href'),'/varda/?v=2');
 for(const page of ['settings','save','load']){
  await click(open(v,page));
  await p.locator(page==='settings'?'.setting':'.slot').first().waitFor();
  await audit('v'+v+'-'+page,page==='save'?0:2);
  if(page==='settings'&&v===2){
   const get=()=>p.evaluate(async()=>{
    const {battleSettings,viewSettings}=await import('/v2/preferences.mjs');
    return {v1:battleSettings('1'),v2:battleSettings(),view:viewSettings()};
   });
   const first=await get();
   assert.equal(first.v2.reduce,true);
   await click('#theme');
   await p.waitForFunction(()=>localStorage.getItem('fallow.v2.title.music')==='on');
   for(const id of ['quality','cinema','sound','fast'])await click('[data-pref='+id+']');
   await visit(title(v),boot(v));await click('#settings');
   await p.locator('#theme[aria-pressed=true]').waitFor();
   await click('#theme');
   await p.waitForFunction(()=>localStorage.getItem('fallow.v2.title.music')==='off');
   const current=await get();
   assert.deepEqual(current.v1,first.v1);
   assert.deepEqual(current.v2,{quality:'high',high:true,cinema:true,sound:true,fast:false,reduce:false});
   assert.deepEqual(current.view,{quality:'high',reduce:false});
   await click('[data-pref=reduce]');
   assert.equal(await p.locator('[data-pref=cinema]').getAttribute('aria-pressed'),'false');
  }
  if(page==='load'&&v===2){
   await click('#copy-v1');await audit('v2-import',0);
  }
  await click(back(v));
 }
 await capital();
 await visit(title(v),boot(v));
 log('With Varda',v,await p.locator(v===1?'[data-act=resume]':'#start').innerText());
 await click(open(v,'save'));
 await p.locator('.records').waitFor();
 await audit('v'+v+'-3-save',0);
 await visit(title(v),boot(v));
 await click(open(v,'load'));
 await click(third);
 await p.locator('.records').waitFor();
 await audit('v'+v+'-3-load',v===2?2:0);
 await click('[data-slot="4"]');
 await audit('v'+v+'-3-confirm',0);
 await click('dialog[open] .yes');
 await p.waitForURL(/screen=atlas/);
 log('Restored',p.url());
}
(async()=>{
 const args=stills?['--disable-gpu','--disable-webgl']:['--enable-unsafe-swiftshader','--disable-gpu-watchdog'];
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:[...args,'--disable-dev-shm-usage']});
 try{
  for(const mode of ['menus','jobs','scenes'])if(group===mode||group==='all'){
   for(const v of process.env.QA_VERSION?[Number(process.env.QA_VERSION)]:[1,2]){
    p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
    p.setDefaultTimeout(stills?90000:180000);
    p.on('pageerror',e=>{log('ERROR',e.message);process.exitCode=1});
    cdp=await p.context().newCDPSession(p);
    try{
     if(mode==='menus')await menus(v);
     if(mode==='jobs')await jobs(v);
     if(mode==='scenes')await scenes(v);
    }catch(e){log(mode,v,p.url(),e.stack);process.exitCode=1}
    await p.close();
   }
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

async function jobs(v){
 await visit(title(v),boot(v));
 await earlier();await capital();
 try{
  if(v===1&&stills){
   // The first edition hosts its character sheet inside the battlefield.
   // On a GPU-less runner mount that same component on its normal page.
   await p.route('**/shrine/main.mjs',r=>r.fulfill({contentType:'text/javascript',body:`
    import {createChapel} from './chapel.mjs';
    import {createVault} from './vault.mjs';
    export function mount(){
     document.querySelector('#veil').hidden=true;
     createChapel(()=>{}).open(createVault().get().profile);
    }`}));
  }
  if(v===1)await visit('/glassfen-3d.html?panel=jobs&back=map&from=thresh','.fc-chapel:not([hidden])');
  else await visit('/v2/jobs/?battle=thresh&back=menu','main:not([inert]) figure:is([data-scene=ready],[data-scene=unavailable])');
  const selector=tab=>v===1?'[data-cp=tab][data-value='+tab+']':'button[data-tab='+tab+']';
  await audit('v'+v+'-jobs');
  for(const tab of v===1?['skills','gear']:['skills','gear','bag']){
   await click(selector(tab));
   await audit('v'+v+'-'+tab,tab==='gear'?2:0);
  }
 }catch(e){log('Jobs',v,p.url(),e.message);process.exitCode=1}
 await visit(act3(v,'jobs'),'body[data-ready=true] .vestry-tabs');
 await p.locator('figure:is([data-scene=ready],[data-scene=unavailable])').first().waitFor({state:'attached'});
 log('Act III fitting',v,await p.locator('figure').first().getAttribute('data-scene'));
 await audit('v'+v+'-3-jobs',v===2?2:0);
 for(const tab of ['skills','gear','bag','summons']){
  await click('[data-do=tab][data-id='+tab+']');
  await audit('v'+v+'-3-'+tab,v===2&&['bag','gear'].includes(tab)?2:0);
 }
}

async function scenes(v){
 await visit(title(v),boot(v));
 await earlier();await capital();
 for(const [id,film]of [['glassfen',true],['ford',false],['scales',true],['mill',false]]){
  const url=v===1?'/crown.html?screen='+(film?'intro':'closing')+'&chapter='+id:
   '/v2/scene/?battle='+id+'&when='+(film?'in':'out');
  await visit(url,film?'.cinema[open]':v===1?'.scene .speech':'#folio[open]');
  if(film){
   await click('[data-film=pause]');
   await click('[data-film=next]');
   await p.locator('.cinema.is-ready').waitFor();
   log('Film',id,await p.locator('.cinema').getAttribute('class'));
  }
  await audit('v'+v+'-'+id,film?(id==='glassfen'&&v===1||id==='scales'&&v===2?2:0):(id==='mill'?2:0));
 }
 const diary=act3(v,'diary','lastkey');
 const current=ready+' [data-choose=lastkey][aria-current=page]';
 const saves=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)
  .filter(([key])=>/^fallow\.varda\.[12](\.\d+)?$/.test(key))));
 const before=await saves(),battles=[];
 p.on('request',r=>{if(r.isNavigationRequest()&&new URL(r.url()).searchParams.get('screen')==='battle')battles.push(r.url())});
 await visit(act3(v,'diary'));
 await click('[data-choose=lastkey]');
 await p.locator(current).waitFor();
 await p.locator('.vb-film time').first().waitFor();
 await audit('v'+v+'-3-diary',v===2?2:0);
 async function returned(){
  await p.waitForURL(new URL(diary,origin).href);
  await p.locator(current).waitFor();
  assert.deepEqual(await saves(),before);
  assert.deepEqual(battles,[]);
 }
 for(const screen of ['opening','closing']){
  const film='varda-lastkey-'+(screen==='opening'?'in':'out');
  await click('a.vb-film[data-page-link='+screen+']');
  await p.locator('.cinema[open][data-film-id="'+film+'"]').waitFor();
  await click('[data-film=pause]');
  await click('[data-film=next]');
  await p.locator('.cinema.is-ready').waitFor();
  assert.ok(await p.locator('.cine-lines[aria-live=polite] blockquote').textContent());
  await audit('v'+v+'-3-'+screen,screen==='opening'&&v===2?2:0);
  await p.locator('.cine-track input').evaluate(el=>{
   el.value=el.max-.15;el.dispatchEvent(new Event('input'));
  });
  await click('[data-film=next][aria-label=Replay]');
  await p.locator('.cinema[data-shot="0"]').waitFor();
  if(screen==='opening')await click('[data-film=exit][aria-label=Close]');
  else if(v===1)await p.keyboard.press('Escape');
  else await p.locator('.cine-track input').evaluate(el=>{
   el.value=el.max;el.dispatchEvent(new Event('input'));
  });
  await returned();
 }
 // A failed download must retain the readable script and a safe return.
 await p.route('**/varda/films.mjs',route=>route.abort());
 await visit(act3(v,'opening','lastkey')+'&back=diary','.vb-lines h2');
 await click('[data-step="1"]');
 await click('[data-step="-1"]');
 await click('[data-skip]');
 await returned();
 log('V'+v+' Act III diary returns, unchanged saves and text fallback passed');
}
