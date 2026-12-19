/** Recreate the insert of the unopened tide vault with the game's own renderer. */
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const into=process.env.CAPTURE_ROOT||'/tmp';
const base=process.env.BASE||'http://127.0.0.1:3000';
async function capture(){
  const headless=!process.env.DISPLAY||process.env.CAPTURE_SWIFT==='1';
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless,timeout:120000,
    args:['--no-sandbox','--disable-dev-shm-usage','--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
      '--use-gl=angle',headless?'--use-angle=swiftshader':'--use-angle=gl']
  });
  try {
    const page=await browser.newPage({viewport:{width:1060,height:712},deviceScaleFactor:1});
    await page.route('**/favicon.ico',route=>route.fulfill({status:204}));
    await page.goto(base+'/shrine/art/atlas.webp');
    const data=await page.evaluate(async()=>{
      document.body.innerHTML='<canvas id="shrine"></canvas>';
      Object.assign(document.body.style,{background:'#071422',margin:0,overflow:'hidden'});
      const [{makePaint},{buildRoad},{roadBoard},{archive}]=await Promise.all(
        ['lacquer','road-islands','road-board','road-archive'].map(s=>import('/shrine/'+s+'.mjs')));
      const canvas=document.querySelector('canvas'),art=await makePaint(canvas);
      art.resize(innerWidth,innerHeight,1);
      const road=buildRoad(art,roadBoard('archive'),archive);
      const time=2.16, view={yaw:.172,pitch:.377,look:[0,3.226,-3.427],span:7.912};
      road.tick(time,view,false,{ledger:false});
      art.draw({...view,time,moving:true,redraw:true});
      if(art.gl.getContext().getError())throw Error('WebGL failed');
      return canvas.toDataURL('image/jpeg',.944).split(',')[1];
    });
    fs.mkdirSync(into,{recursive:true});
    fs.writeFileSync(path.join(into,'fg-road-salt2-archive-zoom.jpg'),Buffer.from(data,'base64'));
  } finally {await browser.close();}
}
capture().catch(err=>{console.error(err);process.exitCode=1;});
