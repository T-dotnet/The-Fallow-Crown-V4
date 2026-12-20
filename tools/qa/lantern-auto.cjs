// Serve dist locally, then BASE=http://127.0.0.1:9044 node tools/qa/lantern-auto.cjs
// QA_EDITION=1 or 2 limits the run. QA_FILMS_ONLY=1 seeks every opening and ending.
// Two isolated saves. V1 starts fresh and V2 inherits the four earlier seals.
// Only raster submission is replaced. The game runs every order, animation,
// camera, projection, autosave and film transition. No public host or WebGL.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.env.BASE||'http://127.0.0.1:9044').origin;
assert.ok(['127.0.0.1','localhost','[::1]'].includes(new URL(base).hostname),'Serve dist on loopback');
const editions=process.env.QA_EDITION?[Number(process.env.QA_EDITION)]:[1,2];
const timeout=Number(process.env.QA_TIMEOUT||90000);
const boards=['quarry','rimeway','stormlift','firebird','rampart','seedvault','daybreak'];
const gifts=[['Chalk Eye'],['Frost Lily'],['Bolt Crown'],['Dawn Ruby','Ashen Plume','The Phoenix'],
 ['Rampart Clasp','The Gatekeeper'],['Golden Sheaf','The Ferryman'],['Crown of Dawn','The Open River']];
const prior=['vesna','harvest','deluge','veyrahour'];
const route=(v,id,screen='battle')=>base+'/lantern/?'+new URLSearchParams({v,screen,battle:id});

function harness(){
 const screen=new URL(location.href).searchParams.get('screen');
 if(!['battle','scene','prelude','ending'].includes(screen))return;
 const stats=window.qa={frames:0,auto:0,marks:0,energy:0,commands:[]};
 window.CPURenderer=class{
  constructor({canvas}){
   this.canvas=canvas;
   this.info={reset(){}};
   this.capabilities={maxTextureSize:4096,getMaxAnisotropy:()=>8};
  }
  getContext(){
   return {MAX_RENDERBUFFER_SIZE:1,MAX_VIEWPORT_DIMS:2,getParameter:n=>n===1?4096:[4096,4096],
    FRAMEBUFFER:0x8D40,FRAMEBUFFER_COMPLETE:0x8CD5,checkFramebufferStatus:target=>target===0x8D40?0x8CD5:0};
  }
  setSize(x,y){this.canvas.width=x;this.canvas.height=y}
  setRenderTarget(target){this.depth=!!target?.depthTexture}
  setClearColor(){} clear(){} dispose(){}
  render(scene,camera){
   // Surface uses a depth texture. The mirror lacks one, and the
   // shadow projection has far=45. Close-ups can be narrower than 2.
   if(!this.depth||camera.far!==90)return;
   const values=[...camera.matrixWorld.elements,...camera.projectionMatrix.elements];
   if(!values.every(Number.isFinite))throw Error('Nonfinite camera');
   stats.frames++;
   if(document.getElementById('play')?.classList.contains('automatic'))stats.auto++;
   // Three normally updates world transforms on submission. Keep this
   // step for socket-driven spells, even with a CPU-only drawing surface.
   scene.updateMatrixWorld();
   const fx=scene.children.find(group=>group.isGroup);
   if(fx?.children.some(m=>m.name==='Lantern · elemental light'&&m.visible))stats.marks++;
   if(stats.frames%19===1)scene.traverseVisible(o=>{
    if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('Nonfinite pose '+o.name);
    const light=o.material?.uniforms?.energy?.value;
    if(light){
     const power=light.length();
     if(!Number.isFinite(power))throw Error('Nonfinite illumination');
     stats.energy=Math.max(stats.energy,power);
    }
   });
  }
 };
 if(screen!=='battle')return;
 // Run the actual tick at its maximum 100 ms step during orders. Yield to
 // browser events each step. Keep real frames for controls, CSS and films.
 const frame=requestAnimationFrame.bind(window),cancel=cancelAnimationFrame.bind(window);
 const channel=new MessageChannel(),queue=new Map();
 let id=0,now=0;
 channel.port1.onmessage=({data})=>{
  const cb=queue.get(data);
  if(cb){queue.delete(data);cb(now=Math.max(now+100,performance.now()))}
 };
 window.requestAnimationFrame=cb=>{
  if(cb.name!=='tick'||!document.body?.dataset.ready)return frame(cb);
  if(!document.querySelector('#play.automatic,#play.performing'))return frame(t=>cb(now=Math.max(t,now+16)));
  const key=--id;queue.set(key,cb);channel.port2.postMessage(key);return key;
 };
 window.cancelAnimationFrame=key=>key<0?queue.delete(key):cancel(key);
 const write=Storage.prototype.setItem;
 Storage.prototype.setItem=function(key,value){
  const result=write.call(this,key,value);
  if(/^fallow\.lantern\.[12]$/.test(key)){
   const book=JSON.parse(value),record=book.battles[book.active];
   if(record?.orders.length){
    stats.commands.push(record.orders.at(-1)[0]);
    stats.orderCount=record.orders.length;
   }
  }
  return result;
 };
}

async function install(page,errors){
 await page.addInitScript(harness);
 await page.route('**/*',async r=>{
  const req=r.request(),url=new URL(req.url());
  if(url.origin!==base||!['GET','HEAD'].includes(req.method())){
   errors.push('Unexpected request '+req.method()+' '+req.url());return r.abort();
  }
  if(url.pathname!=='/shrine/lacquer.mjs')return r.continue();
  const response=await r.fetch(),body=await response.text();
  const stub=body.replace('new T.WebGLRenderer(','new window.CPURenderer(');
  if(stub===body)errors.push('Renderer entry changed');
  return r.fulfill({response,body:stub});
 });
 page.on('pageerror',e=>{if(errors.length<6){console.error('Runtime',e.message);errors.push(e.stack||e.message)}});
 page.on('console',msg=>{
  if((msg.type()==='error'||msg.text().includes('Playing Lantern dialogue over'))&&errors.length<12)
   errors.push(msg.text().slice(0,320));
 });
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
}

async function ready(page,v,id,screen='battle'){
 await page.waitForURL(url=>url.pathname==='/lantern/'&&url.searchParams.get('v')===String(v)&&
  url.searchParams.get('battle')===id&&url.searchParams.get('screen')===screen);
 await page.waitForSelector('body[data-ready=true][data-page='+screen+'][data-chapter='+id+'],#rescue:not([hidden])',{state:'attached'});
 assert.ok(await page.locator('body[data-ready=true][data-version="'+v+'"]').count(),id+' '+screen+' could not open');
 if(screen==='scene'||screen==='prelude'||screen==='ending'){
  assert.equal(await page.locator('.lantern-film.is-still').count(),0,id+' '+screen+' fell back to a painting');
  assert.ok(await page.evaluate(()=>window.qa.frames>0),id+' '+screen+' has no frame');
 }
}
const read=(page,v)=>page.evaluate(v=>JSON.parse(localStorage.getItem('fallow.lantern.'+v)),v);
const press=(page,selector)=>page.locator(selector+':visible').first().click();
async function resume(page,v){
 await press(page,'#tools [data-do=list]');
 await press(page,'#dock [data-do=tile]');
 await press(page,'[data-do=confirm]');
 const moved=await read(page,v);
 assert.equal(moved.battles.quarry.orders[0][0],'move');
 await page.reload({waitUntil:'domcontentloaded'});
 await ready(page,v,'quarry');
 assert.deepEqual(await read(page,v),moved,'reload changed checkpoint');
 await press(page,'[data-do=undo]');
 await page.waitForSelector('#play:not(.performing)');
 const log=(await read(page,v)).battles.quarry.orders;
 assert.deepEqual(log.map(a=>a[0]),['move','undo']);
}

async function play(page,v,i,errors){
 const id=boards[i],now=Date.now();
 await ready(page,v,id);
 const before=await read(page,v),form=before.battles[id].formation;
 assert.deepEqual(form.cleared,boards.slice(0,i));
 assert.deepEqual(form.prior,v===1?[]:prior);
 if(i>3)assert.ok(form.pursuit.phoenix);
 if(i>4)assert.deepEqual(form.pursuit.broken,['left','right']);
 if(i===6)assert.equal(form.pursuit.rescued,2);
 if(!i)await resume(page,v);
 console.error('Auto',v,id,Math.round((Date.now()-now)/1000)+'s to ready');
 await press(page,'[data-do=auto]');
 await page.waitForFunction(()=>document.querySelector('#paper[open],#persistence')||
  window.qa.auto>0&&!document.querySelector('#play.automatic'),null,{timeout,polling:125});
 const result=await page.evaluate(()=>({
  ...window.qa,title:document.querySelector('#lo-title')?.textContent,
  rewards:[...document.querySelectorAll('.lo-reward b')].map(el=>el.textContent.split(' · ').at(-1)),
  label:document.querySelector('.lo-spoils h3')?.textContent,
  notice:document.querySelector('#persistence,.lo-alert')?.textContent||''
 }));
 assert.deepEqual(errors,[]);
 assert.equal(result.notice,'');
 assert.equal(result.title,'Victory');
 assert.equal(result.label,'New rewards');
 const purse=i>=3?40:28;
 assert.deepEqual(result.rewards,['+24 JP',purse+' silver',...gifts[i]]);
 assert.ok(result.auto>10&&result.frames>=result.auto&&result.commands.length>3,'Auto did not run');
 const won=await read(page,v);
 assert.equal(won.edition,v);
 const job=form.training.job;
 assert.equal(won.profile.training.jp[job],before.profile.training.jp[job]+24);
 assert.equal(won.profile.training.xp[job],before.profile.training.xp[job]+24);
 assert.equal(won.profile.silver,before.profile.silver+purse);
 assert.equal(won.active,id);assert.equal(won.ending,id);
 assert.ok(!won.battles[id]);
 assert.deepEqual(won.profile.cleared,boards.slice(0,i+1));
 assert.ok(won.revision>before.revision);
 if(i>3)assert.ok(result.commands.includes('summon'),'Phoenix not used');
 if(v===2&&i<4)assert.ok(result.commands.includes('harvest'),'Earlier reward not used');
 assert.equal(result.marks>0,id!=='firebird','Wrong enemy particle pass');
 assert.ok(result.energy>0,'No illumination sampled');
 const {commands,orderCount,...summary}=result;
 console.log(JSON.stringify({v,id,...summary,orders:orderCount+1,ms:Date.now()-now}));
 // The film owns the return point. Leaving the battle must not mark the
 // following chapter as won, even when crossing the act boundary.
 await press(page,'[data-ending]');
 await ready(page,v,id,'ending');
 assert.equal((await read(page,v)).ending,id);
 await press(page,'[data-film-id="'+id+'-out"] [data-film=exit]');
 const next=boards[i+1]||id;
 await ready(page,v,next,'map');
 const saved=await read(page,v);
 assert.equal(saved.ending,'');assert.deepEqual(saved.profile,won.profile);
 if(i+1===boards.length)return;
 await press(page,'[data-page-link=battle]');
 if(next==='rampart'){
  await ready(page,v,next,'prelude');
  await press(page,'[data-film-id="rampart-prelude"] [data-film=exit]');
 }
 await ready(page,v,next,'scene');
 await press(page,'[data-film-id="'+next+'-in"] [data-film=exit]');
}

// Fit earned equipment with the real controls, then load an already beaten
// board in capture mode and check the resulting unspent turn.
async function equip(page,v){
 await press(page,'[data-page-link=gems]');
 await ready(page,v,'daybreak','gems');
 await press(page,'[data-gem=fire2]');
 await press(page,'[data-gem=fit]');
 assert.equal((await read(page,v)).profile.gems.mara.weapon,'fire2');
 await press(page,'[data-gem=done]');
 await ready(page,v,'daybreak','map');
 await press(page,'[data-page-link=relics]');
 await ready(page,v,'daybreak','relics');
 await press(page,'[data-rq=relic][data-key=daybreak]');
 await press(page,'[data-rq=equip]');
 assert.equal((await read(page,v)).profile.relics.mara,'daybreak');
}

// Sample each earned call from the same live capture formation. No real
// battle is running in capture mode and the saved campaign stays untouched.
async function calls(page,v){
 const before=await read(page,v);
 await page.goto(route(v,'quarry')+'&capture=1',{waitUntil:'domcontentloaded'});
 await ready(page,v,'quarry');
 const gear=await page.evaluate(()=>{
  const h=window.choir.vm.state.units.find(a=>a.id==='mara');
  return [h.weapon,h.relic,h.ap];
 });
 assert.deepEqual(gear,['fire2','daybreak',4]);
 const samples=await page.evaluate(()=>{
  const {rules,vm,world,lens}=window.choir,s=vm.state;
  return s.calls.map(order=>{
   const a=rules.apply(s,order);
   if(!a.ok)throw Error(order+' · '+a.reason);
   const event=a.events.find(e=>e.order===order);
   const first=window.qa.frames;
   for(const progress of [.19,.46,.69,.91]){
    const clip={event,progress},time=2+progress*5;
    const view=lens.sample(s,clip,time,performance.now());
    world.draw({state:s,clip,view,time,clean:true});
   }
   if(window.qa.frames!==first+4)throw Error('Missing frames for '+order);
   return order;
  });
 });
 assert.deepEqual(samples,[...(v===2?prior:[]),'summon','bastion','harbour','river']);
 assert.deepEqual(await read(page,v),before);
 console.log(JSON.stringify({v,gear,samples,readonly:true}));
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER||process.env.CHROMIUM||'/usr/bin/chromium',
  headless:true,args:['--disable-webgl','--disable-gpu','--disable-dev-shm-usage','--renderer-process-limit=1']});
 try{
  for(const v of editions){
   assert.ok([1,2].includes(v));
   const mobile=v===2,viewport=mobile?{width:390,height:844}:{width:1100,height:740};
   const page=await browser.newPage({viewport,hasTouch:mobile,isMobile:mobile,serviceWorkers:'block'});
   const errors=[];
   page.setDefaultTimeout(Math.min(60000,timeout));
   try{
    await install(page,errors);
    if(process.env.QA_FILMS_ONLY){
     const selected=process.env.QA_FILMS_ONLY==='1'?boards:process.env.QA_FILMS_ONLY.split(',');
     for(const id of selected)for(const screen of ['quarry','rampart'].includes(id)?['prelude','scene','ending']:['scene','ending']){
      assert.ok(boards.includes(id));
      await page.goto(route(v,id,screen)+'&replay=1',{waitUntil:'domcontentloaded'});
      await ready(page,v,id,screen);
      const outcome=await page.evaluate(()=>{
       const slider=document.querySelector('.cine-track input');
       for(const t of [.24,.51,.86]){
        slider.value=Number(slider.max)*t;slider.dispatchEvent(new Event('input',{bubbles:true}));
       }
       return {frames:window.qa.frames,still:!!document.querySelector('.lantern-film.is-still')};
      });
      assert.ok(outcome.frames>=4&&!outcome.still);
      assert.deepEqual(errors,[]);
      console.log(JSON.stringify({v,id,screen,...outcome}));
     }
     continue;
    }
    if(v===2){
     await page.goto(route(v,'quarry','map'));
     await ready(page,v,'quarry','map');
     const inherited=await page.evaluate(async()=>{
      const {openCampaign}=await import('/varda/save.mjs');
      const {summons}=await import('/varda/gear.mjs');
      const c=openCampaign('?v=2&screen=battle&battle=lastkey');
      if(!c.writeBattle(null,{...c.profile,trophies:['bell','thresh'],cleared:['bell','thresh'],varda:['glass','lastkey']}))throw Error('Fixture not saved');
      return summons(c.profile);
     });
     assert.deepEqual(inherited,prior);
    }
    await page.goto(route(v,'quarry'),{waitUntil:'domcontentloaded'});
    for(let i=0;i<boards.length;i++)await play(page,v,i,errors);
    await equip(page,v);
    await calls(page,v);
    assert.equal(await read(page,3-v),null);
    assert.deepEqual(errors,[]);
   }catch(err){
    console.error(page.url(),errors.slice(0,5),await page.evaluate(()=>[document.body.innerText.slice(-540),window.qa]).catch(()=>null));throw err;
   }finally{await page.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
