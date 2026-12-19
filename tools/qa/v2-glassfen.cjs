// Run node tools/qa/v2-glassfen.cjs [base URL] [desktop,phone].
// Real HUD, browser input, board, event queues and renderer. ?capture pauses
// the clock for deterministic shots. Orders never edit game state directly.
// Set QA_TAPS=1 for native pointer input on every button, QA_DIR for stills.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base=process.argv[2]||'http://127.0.0.1:3000';
const devices={desktop:[1280,800],phone:[390,844],landscape:[844,390]};
const selected=(process.argv[3]||'desktop,phone').split(',');
const out=process.env.QA_DIR;
const strict=process.env.QA_TAPS==='1';
if(out)fs.mkdirSync(out,{recursive:true});

const approaches={
 causeway:[
  'move:F6 guard move:C7 pin:D3 move:E6 frost:H6 end',
  'move:H6 bash:I6 select:sela move:G6 frost:H6 move:F6 strike:I6 end',
  'select:ivo ember:I6 select:sela strike:I6 select:mara move:K6 beacon:K6'
 ],
 ridge:[
  'select:sela move:B3 frost:D3 move:D4 strike:D3 move:C7 strike:D3 end',
  'select:sela frost:E2 select:mara move:F3 channel:F3 end',
  'move:J4 guard ember:E6 select:sela move:C6 storm:F6 end',
  'move:K6 beacon:K6'
 ]
};

function instructions(route){
 const items=[];
 const press=(scope,id,key='',native=false)=>items.push({type:'press',native:strict||native,
  selector:scope+' button[data-do="'+id+'"]'+(key?'[data-key="'+key+'"]':'')});
 for(const [index,line] of route.entries())for(const token of line.split(' ')){
  const [id,to='']=token.split(':');
  if(id==='select'){
   press('#top','select',to);
   items.push({type:'selected',to});
   continue;
  }
  if(['pin','bash','frost','ember','storm','rally'].includes(id))press('#dock','arts');
  const ritual=id==='beacon'||id==='channel';
  press('#dock',id,'',ritual);
  if(to&&!ritual){
   press('#tools','list');
   press('#paper[open] .tile-list','tile',to);
  }
  items.push({type:'preview',id,to,round:index+1});
  press('#dock','confirm','',ritual||index===0&&id==='move');
  items.push({type:'clip',id,to,ritual});
  press('#beats','skip');
 }
 return items;
}

// Batch ordinary button clicks on slow software renderers. Confirm buttons
// and both rituals still exercise actual mouse/touch routing in this mode.
function dispatch(batch){
 const game=window.glassfen2;
 for(const step of batch){
  const v=game.vm;
  if(step.type==='press'){
   const button=document.querySelector(step.selector);
   if(!button||button.disabled||button.getAttribute('aria-disabled')==='true')
    throw Error('Unavailable '+step.selector+' for '+v.state.active+' on round '+v.state.round);
   button.click();
  }else if(step.type==='selected'){
   if(v.state.active!==step.to||v.pending||v.busy)throw Error('Failed to select '+step.to);
  }else if(step.type==='preview'){
   if(!v.pending||v.busy||v.target!==step.to||v.mode!==step.id||v.state.round!==step.round)
    throw Error('Wrong preview on '+step.id+' '+step.to+' in round '+step.round);
  }else if(step.type==='clip'){
   const e=game.play?.event;
   if(!v.busy||!e)throw Error('No animation after '+step.id);
   if(step.ritual&&(e.kind!=='ring'||e.target!==step.id||e.to!==step.to))
    throw Error('Wrong ritual at '+step.to);
  }
 }
}

async function trial(browser,device){
 assert.ok(devices[device],'Unknown device '+device);
 const [width,height]=devices[device],mobile=device!=='desktop',input=mobile?'tap':'click';
 const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,
  deviceScaleFactor:1,ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'});
 p.setDefaultTimeout(240000);
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.on('response',resp=>{if(resp.status()>=400)errors.push([resp.url(),resp.status()])});
 const shot=async label=>{
  if(!out)return;
  await p.screenshot({path:path.join(out,'glassfen-'+device+'-'+label+'.jpg'),quality:90});
 };
 try{
  await p.goto(new URL('/v2/glassfen/?capture',base).href);
  await p.waitForFunction(()=>window.glassfen2);
  await p.evaluate(()=>document.fonts.ready);
  await shot('opening');
  for(const [name,route] of Object.entries(approaches)){
   const items=instructions(route),batch=[];
   const flush=async()=>{if(batch.length)await p.evaluate(dispatch,batch.splice(0))};
   for(const step of items){
    if(step.type==='press'&&step.native){
     await flush();
     await p.locator(step.selector)[input]();
    }else{
     batch.push(step);
     if(step.ritual&&step.type==='clip'){
      await flush();
      await p.evaluate(()=>window.glassfen2.seek(.672));
      await shot(name+'-'+step.id);
     }
    }
   }
   await flush();
   const end=await p.evaluate(()=>{
    const {state:s,busy}=glassfen2.vm;
    return {result:s.result,round:s.round,busy,beacon:s.beacon,channelled:s.channelled,
     broken:s.broken,location:s.units.find(u=>u.id==='mara').at,hp:s.units.map(u=>u.hp),
     title:document.querySelector('#paper[open] h2')?.textContent,
     writes:localStorage.length+sessionStorage.length};
   });
   assert.equal(end.result,'win');assert.equal(end.round,route.length);
   assert.ok(end.title&&end.beacon&&!end.busy);
   assert.equal(end.channelled,name==='ridge');assert.equal(end.location,'K6');
   assert.deepEqual(end.broken,name==='ridge'?['E6']:[]);
   assert.deepEqual(end.hp,name==='ridge'?[36,25,24,15,0,20]:[36,15,24,0,10,24]);
   assert.equal(end.writes,0);assert.deepEqual(errors,[]);
   await shot(name+'-won');
   await p.locator('#paper[open] [data-do=restart]')[input]();
   const restarted=await p.evaluate(()=>{
    const {round,result,active,beacon,channelled,broken}=glassfen2.vm.state;
    return [round,result,active,beacon,channelled,broken.length,document.querySelector('#paper').open];
   });
   assert.deepEqual(restarted,[1,null,'mara',false,false,0,false]);
   console.log(device,name,items.filter(i=>i.type==='press').length,'buttons,',end.round,'rounds, victory and reset');
  }
  assert.deepEqual(errors,[]);
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  headless:!process.env.DISPLAY,args:['--disable-gpu-watchdog','--disable-dev-shm-usage',
   '--enable-unsafe-swiftshader','--ignore-gpu-blocklist',...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 try{for(const device of selected)await trial(browser,device)}
 finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
