const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:812,height:375},hasTouch:true});
  p.setDefaultTimeout(120000);
  const errors=[], files=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',res=>{if(res.url().includes('/shrine/sound/')){files.push(res.url()); if(!res.ok())errors.push(res.url());}});
  const initialize=async()=>{
    window.started=[];window.loaded=0;window.stopped=0;
    const Original=window.AudioContext;
    window.AudioContext=class extends Original{
      constructor(opts){super(opts);window.ctx=this;}
      createBufferSource(){
       const source=super.createBufferSource(), raw=source.start.bind(source);
       source.start=(...args)=>{
        started.push([source.buffer.duration,source.loop,source.playbackRate.value,...args]);source.onended=source.onended||(()=>{stopped++});return raw(...args);
       };return source;
      }
      async decodeAudioData(buf){
       const r=await super.decodeAudioData(buf);window.loaded++;return r;
      }
    };
    const {createAudio,cueSeconds,preloadCues,eventCues}=await import('/shrine/audio.mjs');
    window.a=createAudio();window.cueSeconds=cueSeconds;window.expected=preloadCues.length;
    window.plan=eventCues;
    document.body.innerHTML='<button style="width:160px;height:80px">Sound</button>';
    document.querySelector('button').onclick=()=>a.setEnabled(true);
    a.unlock();a.play('move');
  };
  const url=new URL('/shrine/audio.mjs',process.argv[2]||'http://localhost:3000/');
  await p.goto(url.href);
  await p.evaluate(initialize);
  assert.equal(files.length,0);
  await p.tap('button');
  await p.waitForFunction(()=>window.loaded===expected);
  const data=await p.evaluate(async()=>{
    const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
    const active=ctx.state;
    const beds=started.filter(s=>s[1]);
    a.play('move',1.11);await wait(100);
    a.play('strike',1.45);await wait(90);
    const before=started.length;a.setEnabled(false);a.play('lightning');await wait(160);
    const muted=ctx.state,count=started.length;
    return {active,beds,before,muted,count,names:Object.keys(cueSeconds),starts:started};
  });
  console.log(data.active,data.beds,data.muted);
  assert.equal(data.active,'running');assert.equal(data.muted,'suspended');
  assert.equal(data.beds.length,2);assert.equal(data.before,6);assert.equal(data.count,data.before);
  await p.tap('button');
  await p.waitForFunction(()=>window.started.length>=8);
  assert.ok(await p.evaluate(()=>started.slice(6,8).every(s=>s[1]&&s[4]>.05)),'Resume loops where muted');
  await p.evaluate(()=>{window.a.play('death');});
  await p.waitForFunction(()=>window.started.length>=9);
  await p.evaluate(()=>window.a.playEvent({kind:'counter',attacker:'thorn',defeated:['thorn']},1.88));
  await p.waitForFunction(()=>window.started.length>=11);
  const hits=await p.evaluate(()=>window.started.slice(-2));
  assert.equal(hits[0][0],2.28);assert.equal(hits[1][0],1.63);
  const clash=hits[1][3]-hits[0][3];
  assert.ok(Math.abs(clash-.61*1.88)<.01,'Counter sound lands with the blade');
  assert.ok(Math.abs(clash+.785/hits[1][2]-1.88*(.61+.39*.785))<.01,'Body meets the ground on the collapse frame');
  await p.evaluate(()=>{
    a.playEvent({kind:'move',path:['C6','D6','E6'],frame:{turn:2,ice:{E6:4}}},.74);
    a.playEvent({kind:'enemy-move',path:['I6','H6','G6'],frame:{turn:5,ice:{G6:7}}},.74);
  });
  await p.waitForFunction(()=>window.started.length>=15);
  const steps=await p.evaluate(()=>window.started.slice(-4));
  assert.deepEqual(steps.map(s=>Number(s[0].toFixed(2))),[.58,.66,.71,.66]);
  assert.ok(Math.abs(steps[1][3]-steps[0][3]-.37)<.01,'Legacy actorless films keep their old cue list');
  const gait=await p.evaluate(async()=>{
    const {footfalls,timeFor}=await import('/shrine/director.mjs');
    a.skip();
    await new Promise(resolve=>setTimeout(resolve,130));
    const move={actor:'mara',kind:'move',path:['B6','B5','B4','C4'],frame:{turn:1,ice:{}}};
    const seconds=timeFor(move),expected=footfalls(move,seconds);
    const first=started.length;
    a.playEvent(move,seconds);
    await Promise.resolve();
    const output=started.slice(first);
    a.skip();
    return {expected,output};
  });
  assert.equal(gait.output.length,9);
  assert.equal(gait.output.length,gait.expected.length);
  const offsets=gait.output.map((s,i)=>s[3]+(.117-s[4])/s[2]-gait.expected[i].time);
  assert.ok(Math.max(...offsets)-Math.min(...offsets)<.025,'A Web Audio heel wandered from the foot animation');
  await p.evaluate(()=>{window.a.stop()});
  await p.waitForFunction(()=>ctx.state==='closed');
  const total=await p.evaluate(()=>expected);
  assert.equal(files.length,total);assert.equal(new Set(files).size,total);assert.deepEqual(errors,[]);
  console.log('PASS. Audio gesture, optional loading,',total,'decodes, terrain, counter, collapse, mute/suspend, toggle and stop.');

  const bossFiles=['slam','incense','toll','judgment','ruin','break'];
  assert.ok(!files.some(s=>bossFiles.some(k=>s.endsWith('/'+k+'.mp3'))));
  files.length=0;url.search='?battle=bell';
  await p.goto(url.href);await p.evaluate(initialize);
  assert.equal(files.length,0);
  await p.tap('button');
  await p.waitForFunction(()=>window.loaded===expected);
  assert.equal(files.length,total+bossFiles.length);
  assert.ok(bossFiles.every(k=>files.some(s=>s.endsWith('/'+k+'.mp3'))));
  const boss=await p.evaluate(()=>{
    const counter={kind:'counter',attack:'slam',attacker:'hammer',defeated:['hammer']};
    const dodge={kind:'dodge',attack:'judgment',attacker:'heart'};
    a.playEvent(counter,2.3);a.playEvent(dodge,1.35);
    for(const key of ['incense','toll','ruin'])a.playEvent({kind:key},cueSeconds[key]);
    return {
      terrain:plan({kind:'move',path:['F6','F5','F4'],frame:{turn:1,ice:{},boss:true}},.74),
      counter:plan(counter,2.3),dodge:plan(dodge,1.35),
      parry:plan({kind:'parry',attack:'toll',attacker:'halo',warded:true},1.62),
      burst:plan({kind:'tempest',defeated:['censer','halo']},2.97),
      loss:plan({kind:'counter',attack:'slam',attacker:'hammer',defeated:['hammer','mara']},2.3)
    };
  });
  await p.waitForFunction(()=>window.started.length===10);
  const names=v=>v.map(q=>q.key);
  assert.deepEqual(names(boss.terrain),['wade','plank']);
  assert.deepEqual(names(boss.counter),['slam','counter','break']);
  assert.deepEqual(names(boss.parry),['toll','parry']);
  assert.deepEqual(names(boss.dodge),['judgment','dodge']);
  assert.deepEqual(names(boss.burst),['lightning','break','break']);
  assert.deepEqual(names(boss.loss),['slam','counter','break','defeat']);
  assert.ok(Math.abs(boss.counter[2].delay-.61*2.3)<1e-6);
  assert.ok(Math.abs(boss.loss[3].delay-.46*2.3)<1e-6);
  for(const [entry,nominal,duration] of [[boss.counter[0],1.86,2.3],[boss.dodge[0],2.36,1.35],[boss.parry[0],2.24,1.62]]){
    const hit=entry.delay+(.46*nominal-entry.offset)/entry.rate;
    assert.ok(Math.abs(hit-.46*duration)<1e-6);
  }
  await p.evaluate(()=>a.stop());
  await p.waitForFunction(()=>ctx.state==='closed');
  assert.deepEqual(errors,[]);
  console.log('PASS. Boss-only downloads, terrain, layered attacks, retiming, counter and simultaneous seal breaks.');
 }finally{await browser.close()}
})()
