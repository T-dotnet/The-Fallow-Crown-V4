// Capture actual WebGL battle frames for tools/battleground-cards.mjs.
// Use the same names and camera on the public gallery and the play build.
// Add --compare to capture Original V5 in a separate subfolder as well.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [base,folder]=process.argv.slice(2);
if(!base||!folder)throw Error('Supply a staged game URL and a directory for the PNGs');
const filter=new RegExp(process.env.FILTER||'.');
const compare=process.argv.includes('--compare');
// The Castle Siege selector displays a tighter 4:3 view of the same stage.
// Render directly at the native 960×720 card size, including the whole base.
const siege=process.argv.includes('--siege');
const viewport=siege?{width:960,height:720}:{width:1248,height:780};
function route(record,field){
 if(record.query)return 'dungeon.html?'+record.query;
 const {battle,encounter,heroic}=field;
 if(battle==='glassfen')return 'first.html?journey=1';
 if(battle==='choir')return 'choir.html';
 if(encounter==='campaign')return 'act.html?battle='+battle;
 if(heroic)return 'works.html?study=1&heroic=1&battle='+battle;
 const file=encounter==='varda'?'ward':battle==='firebird'?'phoenix':'works';
 return file+'.html?v=3&screen=battle&arrived=1&battle='+battle;
}
async function render(browser,url,id){
 const page=await browser.newPage({viewport,deviceScaleFactor:1,reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 page.on('console',msg=>{if(msg.type()==='error'||msg.text().includes('using painted surfaces'))errors.push(msg.text().slice(0,250))});
 page.setDefaultTimeout(Number(process.env.QA_TIMEOUT||90000));
 try{
  url.searchParams.set('capture','1');url.searchParams.set('clean','1');
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.choir?.world||document.querySelector('#rescue')?.getClientRects().length);
  const info=await page.evaluate(({id,compare,siege})=>{
   const {world,vm}=window.choir;
   const {art}=world,canvas=document.querySelector('#court'),gl=canvas.getContext('webgl2');
   if(!gl||gl.isContextLost())throw Error('WebGL2 unavailable');
   const m=art.diorama||{id:'glassfen',centre:[.19,-.86],size:[6.98,5.84],chamfer:1.31,peaks:[[2.02,5.23,-3.86],[-4.27,4.06,-1.3]]};
   // Project the base and the architectural peaks on the same axis. This
   // keeps the waterline and towers inside the card on long, narrow stages.
   const yaw=-.36,pitch=.593,C=Math.cos(yaw),S=Math.sin(yaw),cs=Math.cos(pitch),sn=Math.sin(pitch);
   const [cx,cz]=m.centre,[w,d]=m.size;
   const rad=Math.abs(w*C)+Math.abs(d*S)-(m.chamfer-.45)*Math.min(Math.abs(S),Math.abs(C));
   const low=-.79*cs-(cx*S+cz*C+Math.abs(w*S)+Math.abs(d*C)-(m.chamfer-.47)*Math.min(Math.abs(S),Math.abs(C)))*sn;
   const high=Math.max(m.displayHeight?.(C,S,cs,sn)||-5,...(m.peaks||[]).map(([x,y,z])=>y*cs-(x*S+z*C)*sn),.65*cs-(cx*S+cz*C-Math.abs(w*S)-Math.abs(d*C))*sn);
   const bottom=low-.12,top=high+(m.id==='firebird'?1.52:m.id==='daybreak'?1.15:.47);
   // Allow room above the orchard for the two tree canopies.
   const h=(bottom+top)*.5+(siege&&id==='field-bloom' ? .43 : 0);
   const span=siege?Math.max(rad*2/.934,(top-bottom)*4/3/.911):Math.max(rad*2/.849,(top-bottom)*1.6/.874);
   const view={pitch,yaw,look:[cx,(h+(cx*S+cz*C)*sn)/cs,cz],span,aperture:0,focusBand:null};
   if(!Number.isFinite(span))throw Error(id+' invalid camera');
   const draw=()=>{
    world.draw({state:vm.state,view,time:2.45,reduce:true,mode:'',clip:null,clean:true,bare:true,redraw:true});
    return canvas.toDataURL(siege?'image/webp':'image/png',.94).split(',')[1];
   };
   const image=draw();
   let original;
   if(compare){
    const before=JSON.stringify(vm.state);
    // Exercise each game's normal settings handler in the same scene.
    (window.choir.toggle||window.choir.send)('battle-maps');
    if(localStorage.getItem('fallow.v5.battleMaps')!=='original')throw Error('Missing map preference');
    original=draw();
    if(image===original)throw Error('Both battlefield styles rendered the same frame');
    if(before!==JSON.stringify(vm.state))throw Error('Switching changed the battle state');
   }
   let invalid=0;
   art.stage.traverse(o=>{if(o.matrixWorld.elements.some(n=>!Number.isFinite(n)))invalid++});
   return {view,width:canvas.width,height:canvas.height,profile:m.id,invalid,error:gl.getError(),image,original};
  },{id,compare,siege});
  assert.deepEqual(errors,[]);assert.equal(info.invalid,0);assert.equal(info.error,0);
  if(siege)assert.deepEqual([info.width,info.height],[960,720]);
  else assert.ok(info.width>=864&&Math.abs(info.width/info.height-1.6)<.01);
  const filename=siege?id.replace(/^(field|siege)-/,'')+'.webp':id+'.png';
  fs.writeFileSync(path.join(folder,filename),Buffer.from(info.image,'base64'));
  if(compare)fs.writeFileSync(path.join(folder,'original',filename),Buffer.from(info.original,'base64'));
  delete info.image;delete info.original;return info;
 }finally{await page.close()}
}
(async()=>{
 const {records}=await import('../battlegrounds.mjs');
 const {fields}=await import('../../dist/v4/gallery/world.mjs');
 const mesa=process.env.QA_GL==='mesa';
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,
  env:mesa?{...process.env,LIBGL_ALWAYS_SOFTWARE:'1',EGL_PLATFORM:'surfaceless'}:process.env,
  args:mesa?['--disable-dev-shm-usage','--disable-gpu-watchdog','--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl-egl']:['--enable-unsafe-swiftshader']});
 fs.mkdirSync(folder,{recursive:true});
 if(compare)fs.mkdirSync(path.join(folder,'original'),{recursive:true});
 try{
  for(const [i,record] of records.entries())if(filter.test(record.id)&&(!siege||/^(field|siege)-/.test(record.id))){
   const url=new URL('game/'+route(record,fields[i]),base);
   try{console.log(record.id,JSON.stringify(await render(browser,url,record.id)))}
   catch(error){console.error(record.id,error);process.exitCode=1}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
