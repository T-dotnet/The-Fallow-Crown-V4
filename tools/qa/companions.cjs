// Compare the actual production meshes, at a consistent physical scale
// and neutral lighting. This narrow test stage uses the shipped shader.
const {chromium}=require('playwright');
const {mkdirSync,writeFileSync}=require('node:fs');
const base=process.env.BASE||'http://127.0.0.1:9044',out=process.env.QA_SHOTS||'/tmp/companion-proofs';
const roster=['mara','ivo','sela','guard','healer','smith','scout','torch','marshal'];
const names=process.argv.slice(2).length?process.argv.slice(2):roster;
const [width,height]=String(process.env.QA_SIZE||'760x880').split('x').map(Number);
mkdirSync(out,{recursive:true});
(async()=>{
 const errors=[];
 const browser=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',headless:!process.env.DISPLAY,
  args:['--disable-gpu-watchdog','--disable-hang-monitor','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
   ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 try{
 const page=await browser.newPage({viewport:{width,height},ignoreHTTPSErrors:true});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_OPERATION'))errors.push(m.text().slice(0,320))});
 await page.route('**/v2/proof.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html data-encounter="glassfen"><style>body{margin:0}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas></html>'}));
 await page.goto(base+'/v2/proof.html');
 await page.evaluate(async names=>{
  const [{makePaint},{company},{recruit},{animate},T,{perform}]=await Promise.all(['/shrine/lacquer.mjs','/v2/company.mjs','/varda/cast.mjs','/shrine/motion.mjs','/shrine/vendor/three.module.min.js','/v2/performance.mjs'].map(p=>import(p)));
  const art=await makePaint(document.querySelector('canvas'));
  const s={units:names.filter(id=>!['torch','marshal'].includes(id)).map(id=>({id,side:'hero'}))};
  const cast=company(art,s);
  for(const id of ['marshal','torch'])if(names.includes(id))cast[id]=recruit(id,art);
  await Promise.all(Object.values(cast).map(a=>a.ready));
  for(const a of Object.values(cast))a.root.visible=false;
  art.resize(innerWidth,innerHeight,1,'high');
  art.u.climate.value=1;art.u.sea.value=-22;art.u.horizon.value.set(.034,.078,.097);art.u.veil.value=.02;
  window.take=(id,yaw,span,full)=>{
   const actor=cast[id];
   actor.root.visible=true;actor.root.position.set(0,0,0);actor.root.rotation.y=yaw;
   animate(actor,2.2,null,0,{perform});
   actor.root.updateWorldMatrix(true,true);
   const center=actor.neck.localToWorld(new T.Vector3(0,.071,0));
   const view={look:full?[0,.665,0]:[center.x,center.y-.056,center.z],
    span,yaw:0,pitch:.062,time:2.2,redraw:true};
   art.draw(view);
   const data=[art.gl.info.render.triangles,art.gl.getContext().getError()];
   actor.root.visible=false;
   return data;
  };
 },names);
 const poses={face:[-.46,.48,false],gear:[.42,1.47,true],reverse:[-2.31,1.47,true],side:[-1.23,.48,false]};
 for(const id of names){
  for(const kind of (process.env.QA_POSES||'face,gear').split(',')){
   const data=await page.evaluate(([id,options])=>window.take(id,...options),[id,poses[kind]]);
   if(data[1])throw new Error(id+' GL error '+data[1]);
   writeFileSync(out+'/'+id+'-'+kind+'.jpg',await page.screenshot({type:'jpeg',quality:95}));
   console.log(id,kind,...data);
  }
 }
 if(errors.length)throw Error(errors.join(' / '));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
