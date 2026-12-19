// CPU-only phone checks. Substitute drawing only. Set OUT for screenshots.
// BASE=http://127.0.0.1:9044 node tools/qa/v2-phone-command.cjs [glassfen scales lastkey ...]
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=new URL(process.env.BASE||'http://127.0.0.1:9044');
assert.ok(['localhost','127.0.0.1','[::1]'].includes(base.hostname));
if(process.env.OUT)require('node:fs').mkdirSync(process.env.OUT,{recursive:true});
const scene=`
 import {screenPoint,homeAngle} from '/v2/framing.mjs';
 export const mainView={yaw:homeAngle};
 export async function makeScene(canvas,state,step){
  step('paint');step('cast');step('effects');
  let w=canvas.clientWidth,h=canvas.clientHeight,view;
  return {art:{u:{sea:{value:.032}},project:p=>screenPoint(p,view,w,h)},
   resize(a,b){w=a;h=b},
   draw(data){view=data.view;this.art.u.sea.value=[.032,.137,.335][data.state.tide]}};
 }
`;
const routes={glassfen:'/v2/glassfen/?journey=1&capture',scales:'/v2/acts/battle.html?battle=scales&capture',
 lastkey:'/varda/?v=2&screen=battle&battle=lastkey&capture',v1:'/varda/?v=1&screen=battle&battle=lastkey&capture',
 choir:'/v2/?capture',standalone:'/v2/glassfen/?capture'};
const sizes=[[320,568],[390,844],[430,932],[480,320],[535,320],[536,320],[568,320],[640,360],[667,375],[844,390],[956,440],[768,1024],[1280,720]];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  headless:true,args:['--disable-gpu','--disable-webgl','--disable-dev-shm-usage','--renderer-process-limit=1']});
 const errors=[];
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
  page.setDefaultTimeout(45000);
  const device=await page.context().newCDPSession(page);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
  await page.route(/\/(?:v2\/(?:(?:acts|glassfen)\/)?|varda\/)scene\.mjs/,r=>r.fulfill({contentType:'application/javascript',body:scene}));
  async function resize(width,height){
   const insets=width===390&&height===844?{top:47,bottom:34,left:0,right:0}:
    width===844&&height===390?{top:0,bottom:21,left:44,right:44}:{top:0,bottom:0,left:0,right:0};
   await device.send('Emulation.setSafeAreaInsetsOverride',{insets});
   await page.setViewportSize({width,height});
   await page.evaluate(()=>{window.choir.resize();window.choir.render()});
  }
  for(const [id,path] of Object.entries(routes)){
   if(process.argv.length>2&&!process.argv.includes(id))continue;
   await page.goto(new URL(path,base).href);
   await page.waitForFunction(()=>!!window.choir);
   await page.evaluate(()=>document.fonts.ready);
   const camera=page.locator('#tools [data-do=camera]');
   const press=key=>page.locator('#tools [data-do="'+key+'"]').tap();
   const screenshot=label=>process.env.OUT?page.screenshot({path:process.env.OUT+'/'+id+'-'+label+'.jpg',quality:87}):null;
   const note=(detail,message)=>{if(!detail)errors.push([id,message])};
   for(const [width,height] of sizes){
    await resize(width,height);
    const classic=id==='v1'||width===1280||width===768;
    const info=await page.evaluate(classic=>{
     const problems=[],q=s=>document.querySelector(s),tools=q('#tools');
     const rect=n=>n.getBoundingClientRect(),frame=()=>JSON.stringify(window.choir.view());
     const {send,cam,render,vm}=window.choir;
     const command=id=>tools.querySelector('[data-do="'+id+'"]');
     const shown=root=>[...root.querySelectorAll('button')].filter(b=>b.offsetWidth);
     const test=()=>{
      for(const b of shown(tools)){
       const r=rect(b);
       if(r.left<-.1||r.top<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1||
        b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1)
         problems.push('clipped '+b.dataset.do+' '+[r.width,r.height,b.scrollWidth,b.scrollHeight].join('/'));
       if(!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))problems.push('blocked '+b.dataset.do);
      }
     };
     if(classic){
      if(command('camera')||tools.dataset.phone)problems.push('desktop or V1 changed');
      return problems;
     }
     if(!command('camera'))return ['missing camera'];
     const before=frame(),rail=JSON.stringify(rect(tools));
     if(shown(tools).map(b=>b.dataset.do).join()!=='camera,forecast,list,auto')problems.push('wrong list');
     test();
     if(tools.dataset.phone==='row'&&!q('#dock .cap .locket img')?.offsetWidth)problems.push('hidden portrait');
     const actor=q('#dock .cap'),name=actor.querySelector('strong');
     if(name.scrollWidth>name.clientWidth+1||actor.scrollWidth>actor.clientWidth+2)problems.push('clipped name');
     const stack=rect(q('#dock .stack')),button=rect(q('#dock .tray button'));
     if(button.width<=0||button.bottom>stack.bottom+.5)problems.push('orders do not fit');
     command('camera').click();render();
     if(frame()!==before||JSON.stringify(rect(tools))!==rail)problems.push('camera moved');
     if(shown(tools).length!==10)problems.push('missing action');
     test();
     for(const id of ['in','out','rotate-right','rotate-left','focus','reset']){
      const key=id.startsWith('rotate')?'yaw':'zoom',was=cam[key];
      command(id).click();render();
      if(cam[key]===was)problems.push('inactive '+id);
     }
     if(command('camera').getAttribute('aria-expanded')!=='true')problems.push('premature dismissal');
     send('move');
     if(command('camera').getAttribute('aria-expanded')!=='false')problems.push('did not dismiss');
     for(const id of ['guard','arts',...(vm.state.bag?['bag']:[])]){
      send(id);
      const box=rect(tools),panel=rect(q('#dock>div'));
      const dx=Math.min(box.right,panel.right)-Math.max(box.left,panel.left);
      const dy=Math.min(box.bottom,panel.bottom)-Math.max(box.top,panel.top);
      if(dx>2&&dy>2)problems.push(id+' overlaps tools');
      send('cancel');
     }
     return problems;
    },classic);
    if(info.length){console.log(id,width,info);errors.push([id,width,info])}
    if(!classic&&(width===390||width===568)){
     await screenshot(width+'-bar');
     await press('camera');await screenshot(width+'-tray');
     await page.keyboard.press('Escape');
     note(await camera.getAttribute('aria-expanded')==='false','Escape did not close');
    }
   }
   console.log(id,'layouts');
   if(id==='v1')continue;
   for(const size of [[390,844],[568,320]]){
    await resize(...size);
    const frame=()=>page.evaluate(()=>window.choir.view());
    const before=await frame();
    await press('camera');
    assert.deepEqual(await frame(),before);
    await press('in');
    assert.ok(await page.evaluate(()=>window.choir.cam.zoom>1));
    await press('rotate-right');
    assert.notEqual((await frame()).yaw,before.yaw);
    await press('reset');
    await page.keyboard.press('Escape');
    note(await camera.getAttribute('aria-expanded')==='false','Escape did not close');
    await page.evaluate(()=>window.choir.send('guard'));
    const pending=await page.evaluate(()=>window.choir.vm.pending);
    assert.ok(pending);
    await press('camera');await page.keyboard.press('Escape');
    assert.ok(await page.evaluate(()=>window.choir.vm.pending),'Escape lost pending order');
    await page.evaluate(()=>window.choir.send('cancel'));
    await press('camera');await press('list');
    await page.locator('#paper[open]').waitFor();
    assert.equal(await camera.getAttribute('aria-expanded'),'false');
    await page.keyboard.press('Escape');await page.locator('#paper').waitFor({state:'hidden'});
    await press('camera');await press('forecast');
    await page.locator('#paper[open]').waitFor();
    await page.keyboard.press('Escape');await page.locator('#paper').waitFor({state:'hidden'});
    await press('camera');
    const aim=await page.evaluate(async()=>{
     const {rules,cell}=await import('/v2/edition.mjs');
     const {vm,world}=window.choir;
     for(const id of rules.targets(vm.state,'move')){
      const p=cell(id),[x,y]=world.art.project([p.x,p.y+.03,p.z]);
      const node=document.elementFromPoint(x,y);
      if(node?.id==='court'||node?.closest('#marks [data-do=tile]')?.dataset.key===id)return {x,y,id};
     }
    });
    if(aim){
     await page.touchscreen.tap(aim.x,aim.y);
     const selected=await page.evaluate(()=>({pending:window.choir.vm.pending,target:window.choir.vm.target}));
     assert.equal(await camera.getAttribute('aria-expanded'),'false');
     assert.deepEqual(selected,{pending:true,target:aim.id},id+' first board tap after opening');
     await page.evaluate(()=>window.choir.send('cancel'));
    }else errors.push([id,size,'no clear tile']);
    await press('camera');
    await page.locator('#dock [data-do=arts]').tap();
    assert.equal(await camera.getAttribute('aria-expanded'),'false');
    await page.evaluate(()=>window.choir.send('cancel'));
    await page.evaluate(()=>{
     const click=id=>document.querySelector('#tools [data-do='+id+']').click();
     click('camera');click('auto');
     if(!window.choir.vm.auto)throw new Error('Auto not enabled');
     document.querySelector('[data-do=stop-auto]').click();
     if(window.choir.vm.auto)throw new Error('Auto not stopped');
    });
   }
   console.log(id,'touch and Escape passed');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
