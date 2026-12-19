// Run node tools/qa/v2-glassfen-layout.cjs [base URL]. Mock only WebGL.
// Use the real gate, battle controls, forecast and camera. Set QA_DIR for
// small layout proofs, or QA_SIZES=390x844,844x390 for a focused pass.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR;
const base=process.argv[2]||'http://127.0.0.1:3000';
const sizes=(process.env.QA_SIZES||'320x568,360x740,390x844,430x932,535x680,536x680,536x320,568x320,640x360,667x375,736x414,844x390,932x430,768x1024,1024x586,1280x720,1440x900,1920x1080')
 .split(',').map(d=>d.split('x').map(Number));
const stub=`
 import {screenPoint,homeAngle} from '/v2/framing.mjs';
 export const mainView={yaw:homeAngle};
 export function makeScene(canvas){
  let w=canvas.clientWidth,h=canvas.clientHeight,view;
  return {art:{u:{sea:{value:.032}},project:p=>screenPoint(p,view,w,h)},resize(a,b){w=a;h=b},
   draw(data){view=data.view;this.art.u.sea.value=[.032,.137,.276][data.state.tide]}};
 }
`;

// Play the upper route to test a turn on the rune, a lost span, the last
// beacon order and victory. No test-only state is inserted into the fight.
function exercise(){
 const {send,render,vm,seek}=window.glassfen2;
 const el=q=>document.querySelector(q);
 const posts=()=>[...document.querySelectorAll('#marks .post:not([hidden])')];
 const warnings=[];
 let total=0;
 const expect=(value,message)=>{total++;if(!value)warnings.push(message)};
 const rect=node=>node.getBoundingClientRect();
 function check(step){
  render();
  const modal=el('#paper[open]');
  const nodes=modal?[modal]:[...document.querySelectorAll('#top>div,#tools,#dock>div')];
  for(const [index,node] of nodes.entries()){
   const r=rect(node),name=step+' '+(node.id||node.className||'title');
   expect(r.left>=-.6&&r.top>=-.6&&r.right<=innerWidth+.6&&r.bottom<=innerHeight+.6&&
    node.scrollWidth-node.clientWidth<=2,name+' overflow');
   if(modal)continue;
   for(const b of node.querySelectorAll('button')){
    if(!b.offsetWidth)continue;
    const q=rect(b);
    expect(b.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)),name+' blocked '+b.dataset.do);
    expect(b.scrollWidth<=b.clientWidth+2,name+' label '+b.dataset.do);
   }
   for(const other of nodes.slice(index+1)){
    const q=rect(other),dx=Math.min(r.right,q.right)-Math.max(r.left,q.left),dy=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);
    expect(dx<2||dy<2,name+' overlaps '+(other.id||other.className));
   }
  }
  if(modal)return;
  for(const m of posts()){
   const r=rect(m);
   expect(r.bottom<=rect(el('#dock')).top,step+' pin behind command tray '+m.dataset.key);
   expect(m.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),step+' blocked pin '+m.dataset.key);
  }
 }
 const play=sequence=>{
  for(const token of sequence.split(' ')){
   const [id,to]=token.split(':');
   if(id==='select'){send('select',to);continue}
   send(id);
   if(to&&!vm.pending)send('tile',to);
   if(!vm.pending||vm.mode!==id)throw Error('Missing forecast for '+token);
   send('confirm');
   if(!vm.busy)throw Error('Missing clip for '+token);
   send('skip');
  }
 };
 const close=()=>el('#paper [data-do=close]').click();
 send('restart');check('opening');
 expect(el('.oath h1').textContent==='Glassfen','title');
 expect(el('.oath p').textContent.includes('K6'),'objective');
 expect(posts().map(m=>m.dataset.key).sort().join(',')==='F3,K6','opening pins');
 for(const id of ['guide','controls','menu','details','list','forecast']){
  send(id);check(id);
  const copy=el('#paper').textContent;
  if(id==='guide')expect(copy.includes('K6')&&copy.includes('F3')&&!copy.includes('Knight'),'guide text');
  if(id==='controls')expect(copy.includes('beacon')&&!copy.includes('bell'),'keyboard text');
  if(id==='details'||id==='menu')expect(el('#paper [data-do=reselect]')?.textContent==='Find Mara','reselect');
  if(id==='menu')expect(el('.other-encounter')?.pathname==='/v2/','alternate encounter');
  close();
 }
 send('arts');check('arts');
 expect(posts().some(m=>m.dataset.key==='K6'),'beacon stays visible under Arts');
 send('cancel');
 send('tile','F6');check('preview');send('cancel');
 play('select:sela move:B3 frost:D3 move:D4 strike:D3 move:C7 strike:D3 end');
 play('select:sela frost:E2 move:C6 select:mara move:F3');check('rune');
 expect(el('.call[data-do=channel]'),'rune action');
 send('channel');check('rune forecast');send('confirm');seek(.7);
 const gains=[...document.querySelectorAll('.damage:not([hidden])')];
 expect(gains.length===3&&gains.every(m=>/Full|Focus/.test(m.textContent)),'rune effect');
 send('skip');check('spent');
 expect(!posts().some(m=>m.dataset.key==='F3'),'rune stayed visible');
 play('end move:J4 guard ember:E6 select:sela move:D6');check('bridge');
 expect(el('.call[data-do=repair]')&&posts().some(m=>m.dataset.key==='E6'),'repair action');
 send('repair');check('repair forecast');send('cancel');
 play('storm:F6 end move:K6');check('beacon');
 expect(el('.call[data-do=beacon]'),'beacon action');
 send('beacon');check('beacon forecast');send('confirm');send('skip');check('victory');
 expect(vm.state.result==='win'&&el('#modal-name').textContent.includes('beacon'),'result');
 expect(!el('#paper').textContent.includes('bells'),'conclusion');
 send('close');el('#paper').close();send('restart');render();
 return {warnings,total};
}

(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,
  timeout:180000,args:['--disable-dev-shm-usage','--disable-gpu','--disable-webgl']});
 try{
  const page=await browser.newPage({reducedMotion:'reduce'});
  const device=await page.context().newCDPSession(page);
  page.setDefaultTimeout(180000);
  const errors=[],issues=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('response',resp=>{if(resp.status()>=400)errors.push([resp.url(),resp.status()])});
  await page.route(/\/v2\/(?:glassfen\/)?scene\.mjs/,r=>r.fulfill({contentType:'application/javascript',body:stub}));
  await page.goto(new URL('/v2/glassfen/?capture',base).href);
  await page.waitForFunction(()=>window.glassfen2);
  await page.evaluate(()=>document.fonts.ready);
  let checks=0;
  for(const [width,height] of sizes){
   const insets=width===390&&height===844?{top:47,bottom:34,left:0,right:0}:
    width===844&&height===390?{top:0,bottom:21,left:44,right:44}:{top:0,bottom:0,left:0,right:0};
   await device.send('Emulation.setSafeAreaInsetsOverride',{insets});
   await page.setViewportSize({width,height});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const {warnings,total}=await page.evaluate(exercise);
   checks+=total;
   if(warnings.length)issues.push([width,height,warnings]);
   if(out&&[390,568,1280].includes(width)){
    const snap=kind=>page.screenshot({path:out+'/'+kind+'-'+width+'.jpg',quality:90});
    await snap('hud');
    await page.evaluate(()=>{document.querySelector('#load').hidden=false});
    await snap('loading');
    await page.evaluate(()=>{document.querySelector('#load').hidden=true});
   }
   console.log(width,height,total,'checks,',warnings.length,'issues');
  }
  await page.locator('#top [data-do=menu]').click();
  await page.locator('.other-encounter').click();
  await page.waitForFunction(()=>document.body.dataset.ready&&document.querySelector('.oath h1')?.textContent==='The Sunken Choir');
  await page.locator('#top [data-do=menu]').click();
  assert.equal(await page.locator('.other-encounter').getAttribute('href'),'/v2/glassfen/');
  assert.equal(await page.locator('#paper [data-do=reselect]').textContent(),'Find Mara');
  await page.locator('.other-encounter').click();
  await page.waitForFunction(()=>document.body.dataset.ready&&document.querySelector('.oath h1')?.textContent==='Glassfen');
  if(out)fs.writeFileSync(out+'/report.json',JSON.stringify({checks,errors,issues},null,2));
  console.log({checks,errors,issues:issues.map(([w,h,a])=>[w,h,a[0]])});
  assert.deepEqual(errors,[]);assert.deepEqual(issues,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
