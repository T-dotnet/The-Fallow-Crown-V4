// node tools/qa/v2-acts.cjs [base URL] [ford,bell,...]
// QA_SIZES=1280x720,390x844,844x390 changes the viewport sweep.
// QA_LOADER=1 pauses at scene setup to check the illustrated arrival,
// then verifies that the first turn replaces it. Includes both standalones.
// The WebGL scene is the only substitute. Controls, projections, deployment,
// forecasts, movement events and undo all run through the shipping modules.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:3000';
const loading=process.env.QA_LOADER==='1';
const sizes=(process.env.QA_SIZES||'1280x720,390x844').split(',').map(s=>s.split('x').map(Number));
const scene=`
 import {screenPoint,homeAngle} from '/v2/framing.mjs';
 export const mainView={yaw:homeAngle};
 export async function makeScene(canvas,state,step){
  if(${loading})await new Promise(resolve=>{window.openBattle=resolve});
  step('paint');step('cast');step('effects');
  let w=canvas.clientWidth,h=canvas.clientHeight,view;
  return {art:{u:{sea:{value:.032}},project:p=>screenPoint(p,view,w,h)},
   resize(a,b){w=a;h=b},
   draw(data){view=data.view;this.art.u.sea.value=[.032,.137,.335][data.state.tide]}};
 }
`;

async function battle({id,spawn,count,loading}){
 const {vm,render,send,resize}=window.choir;
 const {rules,cells,mapId,titleOfBattle}=await import('/v2/edition.mjs');
 const el=q=>document.querySelector(q);
 const warnings=[];
 let checks=0;
 function check(ok,message){
  checks++;
  if(!ok)warnings.push(message);
 }
 const bar=el('#progress');
 check(el('#load').hidden&&el('#rescue').hidden&&el('#loading').textContent==='Ready','arrival still open');
 check(bar.getAttribute('aria-valuenow')==='7'&&bar.firstElementChild.style.width==='100%','arrival progress incomplete');
 check(el('#load h1').textContent===titleOfBattle,'wrong arrival title');
 if(loading)return {checks,warnings};
 function press(container,cmd,key){
  const selector=container+' button[data-do="'+cmd+'"]'+(key?'[data-key="'+key+'"]':'');
  const button=el(selector);
  if(!button||button.disabled)throw Error('Unavailable '+selector);
  button.click();
 }
 function layout(stage){
  render();
  const modal=el('#paper[open]');
  const groups=modal?[modal]:Array.from(document.querySelectorAll('#top>div,#tools,#dock>div')).filter(e=>e.offsetWidth);
  for(const [i,g] of groups.entries()){
   const r=g.getBoundingClientRect(),label=stage+' '+(g.id||g.className||'title');
   check(r.left>=-.6&&r.top>=-.6&&r.right<=innerWidth+.6&&r.bottom<=innerHeight+.6&&g.scrollWidth<=g.clientWidth+2,label+' overflow');
   if(modal)continue;
   for(const b of g.querySelectorAll('button')){
    if(!b.offsetWidth)continue;
    const q=b.getBoundingClientRect();
    check(b.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)),label+' blocked '+b.dataset.do);
    check(b.scrollWidth<=b.clientWidth+2,label+' clipped '+b.dataset.do);
   }
   for(const other of groups.slice(i+1)){
    const q=other.getBoundingClientRect();
    check(Math.min(r.right,q.right)-Math.max(r.left,q.left)<2||
     Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)<2,label+' overlaps '+(other.id||other.className));
   }
  }
  if(!modal)for(const m of document.querySelectorAll('#marks .post:not([hidden])')){
   const r=m.getBoundingClientRect();
   check(m.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),stage+' blocked objective '+m.dataset.key);
  }
 }
 resize();send('restart');layout('opening');
 check(mapId===id&&cells.length===count,'wrong board for '+id);
 check(el('.oath h1')?.textContent===titleOfBattle&&el('.oath p')?.textContent.includes(rules.objective(vm.state)),'wrong title or objective');
 const actor=()=>vm.state.units.find(u=>u.id===vm.state.active);
 for(const hero of ['ivo','sela','mara']){
  press('#top','select',hero);
  check(vm.state.active===hero&&actor().at===spawn[hero],'switch to '+hero);
 }
 press('#dock','arts');layout('arts');
 check(el('#dock .arts button'),'missing Arts');
 press('#dock','arts');
 press('#top','forecast');layout('forecast');
 check(el('#paper[open] .forecast-head'),'enemy forecast');
 press('#paper','close');
 const from=actor().at,saved=JSON.stringify(vm.state);
 const to=rules.targets(vm.state,'move')[0];
 if(!to)throw Error('No legal opening move for Mara on '+id);
 press('#dock','move');press('#tools','list');layout('move list');
 press('#paper','tile',to);layout('move preview');
 check(vm.pending&&vm.target===to&&vm.mode==='move'&&JSON.stringify(vm.state)===saved,'move preview changed the battle');
 press('#dock','confirm');
 check(vm.busy&&window.choir.play?.event?.kind==='move','no movement clip');
 press('#beats','skip');layout('moved');
 check(actor().at===to&&actor().moved,'move did not resolve');
 press('#dock','undo');layout('undo');
 check(actor().at===from&&!actor().moved&&JSON.stringify(vm.state)===saved,'undo changed the battle');
 for(const next of ['ivo','sela']){
  press('#dock','guard');press('#dock','confirm');press('#beats','skip');
  check(vm.state.active===next&&vm.state.round===1,'automatic handoff to '+next);
 }
 layout('last hero');
 check(!/undefined|NaN/.test(el('#play').innerText),'invalid readout');
 return {checks,warnings};
}

(async()=>{
 const {campaignBoard,campaignIds}=await import('../../dist/v2/acts/boards.mjs');
 const ids=process.argv[3]?.split(',')||(loading?['choir','glassfen',...campaignIds]:campaignIds);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  headless:true,timeout:180000,args:['--disable-dev-shm-usage','--disable-gpu','--disable-webgl']});
 try{
  const page=await browser.newPage({reducedMotion:'reduce',ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'});
  page.setDefaultTimeout(75000);
  const device=await page.context().newCDPSession(page);
  const issues=[];
  async function ready(){
   await page.waitForFunction(()=>!!window.choir||document.querySelector('#rescue:not([hidden])'));
   if(!await page.evaluate(()=>!!window.choir))throw Error('Failed to initialize battle');
  }
  let checks=0,current='';
  page.on('pageerror',e=>{issues.push([current,e.message]);console.error(current,e.stack||e.message)});
  page.on('console',e=>{if(e.type()==='error')console.error(current,e.text().slice(0,1000))});
  page.on('response',r=>{if(r.status()>=400)issues.push([current,r.url(),r.status()])});
  await page.route(/\/v2\/(?:(?:acts|glassfen)\/)?scene\.mjs/,r=>r.fulfill({contentType:'application/javascript',body:scene}));
  for(const id of ids){
   current=id;
   try{
    const board=loading?null:campaignBoard(id);
    const path=id==='choir'?'/v2/?capture':id==='glassfen'?'/v2/glassfen/?capture':'/v2/acts/battle.html?battle='+id+'&capture';
    const response=await page.goto(new URL(path,base).href);
    if(!response.ok())throw Error('Battle route returned HTTP '+response.status());
    if(loading){
     await page.waitForFunction(()=>!!window.openBattle||document.querySelector('#rescue:not([hidden])'));
     await page.evaluate(async()=>{
      await document.fonts.ready;
      await document.querySelector('#load .battle-paint').decode();
     });
    }else{
     await ready();
     await page.evaluate(()=>document.fonts.ready);
    }
    for(const [width,height] of sizes){
     current=id+' '+width+'x'+height;
     const insets=width===390&&height===844?{top:47,bottom:34,left:0,right:0}:
      width===844&&height===390?{top:0,bottom:21,left:44,right:44}:{top:0,bottom:0,left:0,right:0};
     await device.send('Emulation.setSafeAreaInsetsOverride',{insets});
     await page.setViewportSize({width,height});
     if(loading){
      const errors=await page.evaluate(({left,right,top,bottom})=>{
       const load=document.querySelector('#load'),errors=[];
       if(load.hidden||load.clientWidth<load.scrollWidth-1||load.clientHeight<load.scrollHeight-1)errors.push('arrival overflow');
       if(load.querySelector('#progress').getAttribute('aria-valuenow')!=='3')errors.push('wrong scene stage');
       for(const selector of ['small','h1','#progress','#loading']){
        const node=load.querySelector(selector),r=node.getBoundingClientRect();
        if(!r.height||r.left<left-1||r.top<top-1||r.right>innerWidth-right+1||r.bottom>innerHeight-bottom+1)errors.push(selector+' unsafe');
       }
       return errors;
      },insets);
      if(errors.length)issues.push([current,...errors]);
      checks+=6;
      continue;
     }
     const result=await page.evaluate(battle,{id,spawn:board.spawn,count:board.cells.length});
     checks+=result.checks;
     if(result.warnings.length)issues.push([current,...result.warnings]);
     console.log(current,result.checks,'checks',result.warnings);
    }
    if(loading){
     await page.evaluate(()=>window.openBattle());
     await ready();
     const result=await page.evaluate(battle,{id,loading});
     checks+=result.checks;
     if(result.warnings.length)issues.push([id,...result.warnings]);
     console.log(id,'arrival and first turn',result.warnings);
    }
   }catch(e){issues.push([current,e.message]);console.error(current,e.message)}
  }
  console.log({checks,issues});
  assert.deepEqual(issues,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
