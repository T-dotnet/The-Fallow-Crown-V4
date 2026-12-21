// Make icon miniatures for the bestiary using the actual combat rigs, their
// current armour and the same shadow, metal and cloth shaders as the field.
// Run from repo root with a local dist server on port 3200 (or set DIARY_URL).
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const ids=process.argv.slice(2);
const url=process.env.DIARY_URL||'http://127.0.0.1:3200';
const dest=process.env.DIARY_DIR||'dist/shrine/art/diary';
fs.mkdirSync(dest,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:!process.env.DISPLAY,
  args:['--disable-dev-shm-usage','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-unsafe-swiftshader',
    ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:['--use-angle=swiftshader'])]});
 try{
  const p=await b.newPage({viewport:{width:720,height:720}});
  p.on('pageerror',err=>console.error(err.message));
  await p.route('**/favicon.ico',route=>route.fulfill({status:204}));
  await p.addInitScript({path:require.resolve('./medallion.js')});
  await p.goto(url+'/shrine/art/atlas.webp',{timeout:150000});
  const all=await p.evaluate(async()=>{
   document.body.innerHTML='<canvas id="shrine"></canvas>';
   const [F,T,{makePaint},{roadBoard,roadIds},{winterBoard,winterIds},{dressPatrol},{soldier},{thornback},{dressWarden},{dressSentry},{animate}]=await Promise.all(
    ['forge','vendor/three.module.min','lacquer','road-board','winter-boards','road-foes','figures','thorn','warden','sentry','motion'].map(n=>import('/shrine/'+n+(n.startsWith('vendor/')?'.js':'.mjs'))));
   const canvas=document.querySelector('canvas'),art=await makePaint(canvas);
   art.stage.remove(art.water);
   const W=768;
   art.resize(W,W,1);
   art.u.night.value=.108;art.u.beacon.value=0;art.u.veil.value=0;
   const all=['glassfen',...roadIds,...winterIds];
   const {paint,back}=medallion(art,T,F,W);
   const plate=document.createElement('canvas');plate.width=plate.height=448;
   window.portraits=id=>{
    const i=all.indexOf(id);
    if(i<0)throw Error('Unknown battle '+id);
    const units={mire:soldier('mire',art),extra:soldier('extra',art),thorn:thornback(art)};
    dressWarden(units.mire,art);dressSentry(units.extra,art);
    if(i)dressPatrol(art,units,winterIds.includes(id)?winterBoard(id):roadBoard(id));
    paint(i);
    for(const who of Object.values(units))who.root.visible=false;
    const result={};
    for(const [name,actor] of Object.entries(units)){
     const animal=name==='thorn',ranger=name==='extra';
     actor.root.visible=true;actor.root.rotation.y=animal?-.545:ranger?-.4:.36;
     animate(actor,.86+i*.093,null,1,{dead:false,reduce:false,height:0});
     const h=animal?.617:ranger?1.171:1.14,span=animal?1.58:ranger?1.027:1.304,pitch=animal?.152:.087;
     back.rotation.x=-pitch;
     back.position.set(0,h-2.5*Math.sin(pitch),-2.5*Math.cos(pitch));
     back.scale.setScalar(span);
     art.draw({look:[0,h,0],span,yaw:0,pitch,time:1.42,redraw:true});
     const code=art.gl.getContext().getError();
     if(code)throw Error('WebGL '+code);
     const ctx=plate.getContext('2d');ctx.imageSmoothingQuality='high';
     ctx.drawImage(canvas,0,0,448,448);
     result[name]=plate.toDataURL('image/webp',.94).split(',')[1];
     actor.root.visible=false;
    }
    for(const actor of Object.values(units)){
     actor.root.traverse(o=>o.geometry?.dispose());actor.root.removeFromParent();
    }
    return result;
   };
   return all;
  });
  for(const id of ids.length?ids:all){
   const out=await p.evaluate(id=>window.portraits(id),id);
   for(const [k,v] of Object.entries(out)){
    const bytes=Buffer.from(v,'base64');
    if(bytes.length<5000||bytes.toString('ascii',8,12)!=='WEBP')throw Error('Invalid capture '+id);
    fs.writeFileSync(path.join(dest,id+'-'+k+'.webp'),bytes);
   }
   console.log(id,Date.now());
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err.message.slice(0,900));process.exitCode=1});
