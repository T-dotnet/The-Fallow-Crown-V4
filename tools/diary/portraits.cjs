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
  await p.goto(url+'/shrine/art/atlas.webp',{timeout:150000});
  const all=await p.evaluate(async()=>{
   document.body.innerHTML='<canvas id="shrine"></canvas>';
   const [F,T,{makePaint},{roadBoard,roadIds},{winterBoard,winterIds},{dressPatrol},{soldier},{thornback},{dressWarden},{dressSentry},{animate}]=await Promise.all(
    ['forge','vendor/three.module.min','lacquer','road-board','winter-boards','road-foes','figures','thorn','warden','sentry','motion'].map(n=>import('/shrine/'+n+(n.startsWith('vendor/')?'.js':'.mjs'))));
   const {rng,PI,TAU}=F,canvas=document.querySelector('canvas'),art=await makePaint(canvas);
   art.stage.remove(art.water);
   const W=768;
   art.resize(W,W,1);
   art.u.night.value=.108;art.u.beacon.value=0;art.u.veil.value=0;
   // The blue-and-gold ground and punched circles surround the miniatures,
   // with a different enamel and number of rays for each region of the book.
   const bg=document.createElement('canvas');bg.width=bg.height=W;
   const g=bg.getContext('2d',{alpha:false});
   const pigments=['16494c','6d4525','294d72','355369','773122','145452','29597a','87531d','672c40','244867','79352d','195247','512f49','885822','464575','2f3e5b'];
   const all=['glassfen',...roadIds,...winterIds];
   function paint(i){
    const r=rng(621+i),N=32+2*i;
    const gradient=g.createRadialGradient(W/2,W/2,80,W/2,W/2,W*.69);
    gradient.addColorStop(0,'#'+pigments[i]);gradient.addColorStop(.8,'#0e1920');gradient.addColorStop(1,'#060d12');
    g.fillStyle=gradient;g.fillRect(0,0,W,W);
    const line=(x,y,j,k,c,w)=>{g.beginPath();g.moveTo(x,y);g.lineTo(j,k);g.lineWidth=w;g.strokeStyle=c;g.stroke()};
    function diamond(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y-h);g.lineTo(x+w,y);g.lineTo(x,y+h);g.closePath();g.fill()}
    g.save();g.translate(W*.5,W*.51);
    for(const rad of [302,307,329,333,386,393]){
     g.strokeStyle=rad===329?'#e7c77f':'#bd893b9f';g.lineWidth=rad===329?2.2:1.55;g.beginPath();g.arc(0,0,rad,0,TAU);g.stroke();
    }
    for(let n=0;n<N*2;n++){
     line(0,126,0,299,'#e1ba761c',n%2?1:3.4);
     diamond(0,318,n%2?2:4.7,n%2?3:8,n%2?'#be9850':'#f3d288');
     if(!(n%4))diamond(0,357,2.4,15,'#af834d');
     g.rotate(TAU/(N*2));
    }
    g.restore();
    for(let j=0;j<3900;j++){g.fillStyle=r()>.5?'#eed39b26':'#18120b0f';g.fillRect(r()*W,r()*W,r()*3.2,r()*3)}
    for(let j=0;j<41;j++){const x=r()*W,y=r()*W,a=r()*5;diamond(x,y,a*.42,a,'#eac56c9c');diamond(x,y,a*.98,a*.24,'#fee7b57f')}
   }
   const tex=new T.CanvasTexture(bg);tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
   const back=new T.Mesh(new T.PlaneGeometry(1.002,1.002),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
   art.hidden.add(back);
   const plate=document.createElement('canvas');plate.width=plate.height=448;
   window.portraits=id=>{
    const i=all.indexOf(id);
    if(i<0)throw Error('Unknown battle '+id);
    const units={mire:soldier('mire',art),extra:soldier('extra',art),thorn:thornback(art)};
    dressWarden(units.mire,art);dressSentry(units.extra,art);
    if(i)dressPatrol(art,units,winterIds.includes(id)?winterBoard(id):roadBoard(id));
    paint(i);tex.needsUpdate=true;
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
