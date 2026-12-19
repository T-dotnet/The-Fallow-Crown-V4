// Run against a dist server, with a separate temporary browser context for each route.
// BASE=http://127.0.0.1:9044 QA_SHOTS=/tmp/mara QA_SIZE=1280x720x1 node tools/qa/mara-details.cjs
// Optional filters: v1-front v2-three-quarter v1-strike v2-context. --check needs no browser.
const assert=require('node:assert/strict');
const {mkdirSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const base=(process.env.BASE||'http://127.0.0.1:9044').replace(/\/$/,'');
const out=process.env.QA_SHOTS||'/tmp/mara-details';
const [width,height,dpr=1]=(process.env.QA_SIZE||'1280x720x1').split('x').map(Number);
const check=process.argv.includes('--check');
const filter=process.argv.slice(2).filter(a=>a!=='--check');
const angles=[
 {name:'front',battle:'gate',index:2,seconds:8.25},
 {name:'three-quarter',battle:'glassfen',index:2,seconds:12.7}
];
const orders={
 1:'move:E6 lightning:I6 end move:F6 parry end strike:G6',
 2:'move:F6 guard move:C7 pin:D3 move:E6 frost:H6 end move:H6 strike:I6'
};

// Also used by --check. Resolve the actual hits first, with the state *before*
// the strike as the input to each game's animation player. Never edit a save.
async function sample({edition,film,commands,views,source=''}){
 const first=edition===1;
 const fail=msg=>{throw Error(msg)};
 function grab(canvas,meta){
  const gl=canvas.getContext('webgl2');
  if(!gl||gl.isContextLost())fail('WebGL unavailable');
  const {drawingBufferWidth:w,drawingBufferHeight:h}=gl;
  if(w<120||h<120||w!==canvas.width||h!==canvas.height)fail('Invalid framebuffer');
  // Check pixels around the subject, before the browser releases the buffer.
  // Encode the original canvas in its entirety, without a second drawing pass.
  const a=Math.floor(w*.32),b=Math.floor(h*.38),pixels=new Uint8Array(a*b*4);
  gl.readPixels(Math.floor((w-a)/2),Math.floor((h-b)/2),a,b,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  let low=255,high=0,opaque=0;
  for(let i=0;i<pixels.length;i+=4){
   const l=(pixels[i]+2*pixels[i+1]+pixels[i+2])/4;
   low=Math.min(low,l);high=Math.max(high,l);
   if(pixels[i+3])opaque++;
  }
  const error=gl.getError();
  if(error||opaque<a*b*.9||high-low<36)fail('Invalid render '+JSON.stringify({error,w,h,low,high,opaque}));
  const url=canvas.toDataURL('image/jpeg',.965);
  if(!url.startsWith('data:image/jpeg;base64,'))fail('Canvas failed to encode');
  return {...meta,size:[w,h],contrast:high-low,jpeg:url.split(',')[1]};
 }
 if(film){
  const {reelById,shotAt}=await import(source+'/shrine/cinema-catalog.mjs');
  const id=film.battle+'-in',reel=reelById(id),shot=shotAt(reel,film.seconds);
  if(shot.index!==film.index||shot.from[0]!=='mara'||shot.caption?.speaker!=='Mara')fail('Wrong cut in '+id);
  const meta={name:film.name,film:id,shot:shot.index,seconds:film.seconds};
  if(source)return [meta];
  const dialog=document.querySelector('dialog.cinema[open]');
  if(dialog?.dataset.filmId!==id||!dialog.classList.contains('is-paused'))fail('Unexpected film player');
  const seek=dialog.querySelector('input[type=range]'),canvas=dialog.querySelector('canvas');
  seek.value=String(film.seconds);
  seek.dispatchEvent(new Event('input'));
  if(Math.abs(+seek.value-film.seconds)>.001||+dialog.dataset.shot!==shot.index||
    dialog.querySelector('.cine-lines strong').textContent!=='Mara'||canvas.hidden||
    dialog.classList.contains('is-still'))fail('Player failed to seek live 3D cut in '+id);
  return [grab(canvas,meta)];
 }
 const api=await import(source+(first?'/shrine/encounter.mjs':'/v2/glassfen/rules.mjs'));
 const director=first?await import(source+'/shrine/director.mjs'):null;
 const app=source?null:first?window.glassfen:window.choir;
 const profile=source&&first?(await import(source+'/shrine/vault.mjs')).freshBook().profile:undefined;
 let state=source?api.start(profile):structuredClone(first?app.vm.s:app.vm.state);
 let heads=director?.headings(),time=first?2.14:2.15,event;
 const path=commands.split(' ');
 for(const [i,step] of path.entries()){
  const result=(first?api.issue:api.apply)(state,...step.split(':'));
  if(!result||result.ok===false)fail('Rejected '+step+' in V'+edition);
  if(i===path.length-1){event=result.events[0];break}
  if(first)for(const e of result.events){
   heads=director.direction(e,heads);time+=director.timeFor(e);
  }
  state=result.state;
 }
 if(event.kind!=='strike'||event.actor!=='mara'||!event.hits.some(q=>(q.id||q)==='mire'))fail('Missing Mara strike');
 // The Warden braces in V2. Catch the fingers before his shield crosses them.
 const progress=first?.402:.383,clip={event,progress};
 if(first)time+=director.timeFor(event)*progress;
 const meta={from:event.from,to:event.to,target:'mire',progress};
 if(source)return views.map(name=>({name,...meta}));
 const T=await import('/shrine/vendor/three.module.min.js');
 const stage=first?app.stage:app.world,{art,units}=stage,{mara,mire}=units;
 const canvas=art.gl.domElement,aspect=canvas.width/canvas.height;
 const draw=view=>first?
  stage.draw({...app.vm,s:state,heads,busy:true,inspect:'',clean:true},time,clip,false,view):
  stage.draw({state,time,clip,view,clean:true,redraw:true});
 // Solve the joints on the normal battle camera. Only the lens changes between
 // captures. The renderer handles real map occlusion, effects, light and focus.
 draw();
 const pos=node=>node.getWorldPosition(new T.Vector3());
 const hand=mara.arms[1].hand,wrist=pos(hand),blade=new T.Vector3(0,1,0).transformDirection(mara.sword.matrixWorld);
 const actor=pos(mara.root),enemy=pos(mire.root),axis=enemy.clone().sub(actor).setY(0).normalize();
 if(!mara.root.visible||!mire.root.visible||!mara.sword.visible||blade.dot(axis)<.72||
    wrist.distanceTo(pos(mara.sword))>.03||!art.u.faceMap.value?.image?.width)fail('Unexpected strike rig or texture');
 const heading=Math.atan2(axis.x,axis.z);
 return views.map(name=>{
  const detail=name==='strike';
  const look=detail?wrist.clone().addScaledVector(blade,.029):
   actor.clone().lerp(enemy,.5).add(new T.Vector3(0,.79,0));
  const span=detail?Math.max(.40,.295*aspect):Math.max(2.75,2.12*aspect);
  const yaw=heading+(first?1.18:1.68),pitch=first?.56:.51;
  draw({look:look.toArray(),span,yaw,pitch});
  const inFrame=p=>{
   const q=p.clone().project(art.camera);
   return Math.abs(q.x)<.98&&Math.abs(q.y)<.98&&Math.abs(q.z)<1;
  };
  if(!inFrame(pos(hand))||pos(hand).distanceTo(wrist)>.001||
    !detail&&(!inFrame(pos(mara.neck))||!inFrame(enemy)))fail('Subject escaped '+name+' frame');
  // The blade, guard and forearm share a small area on screen. Check the
  // actual visible triangles along the lens axis through the wrist socket.
  const ray=new T.Raycaster();
  ray.setFromCamera(wrist.clone().project(art.camera),art.camera);
  const solid=[];
  for(const root of [art.solids,art.actors])root.traverseVisible(o=>{
   if(o.isMesh&&o.material?.visible&&!o.material.transparent)solid.push(o);
  });
  const firstHit=ray.intersectObjects(solid,false)[0];
  if(firstHit?.object!==hand.children[0])fail('Sword hand occluded in '+name);
  return grab(canvas,{name,...meta,span,yaw,pitch});
 });
}

async function run(){
 assert.ok(Number.isInteger(width)&&Number.isInteger(height)&&width>0&&height>0&&dpr>0,'Use QA_SIZE=1280x720x1');
 const jobs=[];
 for(const edition of [1,2]){
  const wanted=name=>!filter.length||filter.includes('v'+edition+'-'+name);
  for(const film of angles)if(wanted(film.name)){
   const route=edition===1?'/crown.html?screen=chapters&chapter='+film.battle:
    '/v2/scene/?back=diary&when=in&battle='+film.battle;
   jobs.push({edition,route:route+'&capture',film,views:[film.name]});
  }
  const views=['strike','context'].filter(wanted);
  if(views.length)jobs.push({edition,views,commands:orders[edition],
   route:(edition===1?'/glassfen-3d.html':'/v2/glassfen/')+'?capture&new=1'});
 }
 for(const key of filter)assert.ok(jobs.some(j=>j.views.some(name=>key==='v'+j.edition+'-'+name)),'Unknown view '+key);
 if(check){
  const source=pathToFileURL(join(__dirname,'../../dist')).href;
  for(const job of jobs)console.log('V'+job.edition,await sample({...job,source}));
  return;
 }
 mkdirSync(out,{recursive:true});
 const {chromium}=require('playwright');
 const browser=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',
  headless:!process.env.DISPLAY,args:['--disable-gpu-watchdog','--disable-hang-monitor','--disable-dev-shm-usage',
   '--enable-unsafe-swiftshader','--ignore-gpu-blocklist',...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 try{
  for(const job of jobs){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,ignoreHTTPSErrors:true});
   const errors=[];
   page.setDefaultTimeout(240000);
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(/VALIDATE_STATUS|INVALID_OPERATION|shader failed|cutscene (still|from its still)/i.test(m.text()))errors.push(m.text())});
   try{
    console.log('Capturing',job.route,job.views.join(', '));
    await page.goto(base+job.route,{waitUntil:'domcontentloaded'});
    if(job.film){
     if(job.edition===1)await page.locator('[data-act="chapter-scene"][data-val="'+job.film.battle+'"]').click();
     const player=page.locator('dialog.cinema[open]');
     await player.evaluate(el=>{if(!el.classList.contains('is-paused'))el.querySelector('[data-film=pause]').click()});
     await page.waitForFunction(()=>{
      const d=document.querySelector('dialog.cinema[open].is-ready');
      return d&&(d.classList.contains('is-still')||!d.querySelector('canvas').hidden);
     });
    }else await page.waitForFunction(v=>v===1?!!window.glassfen?.stage:!!window.choir?.world,job.edition);
    const shots=await page.evaluate(sample,job);
    assert.deepEqual(shots.map(s=>s.name),job.views);
    assert.deepEqual(errors,[]);
    for(const {jpeg,...meta} of shots){
     const file=join(out,'v'+job.edition+'-'+meta.name+'.jpg');
     const data=Buffer.from(jpeg,'base64');
     assert.ok(data.length>1024&&data.readUInt16BE()===0xffd8&&data.readUInt16BE(data.length-2)===0xffd9);
     writeFileSync(file,data);
     console.log(file,JSON.stringify(meta));
    }
   }finally{await page.close()}
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
