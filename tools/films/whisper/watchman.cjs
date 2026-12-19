// The East Light • offline portrait unit.
// Run with the Playwright and WebGL setup in tools/capture.cjs. Only the
// game's own assets are served, on an ephemeral loopback socket. The rig,
// cloth simulation, metal, paint, shadow and lighting passes all come from
// the game. A narrow-band rim light and the actors' eyelines are for this cut.
const fs=require('node:fs'),path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const source=path.resolve(__dirname,'../../../dist');
const output=process.argv[2]||'/tmp/whisper-ts';
// The other 35% belongs to the text plate. Preserve every filmed pixel.
const width=832,height=720;
const shots={vow:120,child:108,truth:60};
const quick=process.argv.includes('--proof');
const server=http.createServer((req,res)=>{
 const file=path.resolve(source,'.'+req.url);
 if(req.url==='/favicon.ico')return res.writeHead(204).end();
 if(req.url==='/')return res.end('<!doctype html><meta charset="utf-8"><canvas></canvas>');
 const type={'.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp'}[path.extname(file)];
 if(!file.startsWith(source+path.sep)||!type||!fs.existsSync(file))return res.writeHead(404).end();
 res.setHeader('content-type',type);fs.createReadStream(file).pipe(res);
});
async function render(){
 fs.mkdirSync(output,{recursive:true});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const headless=!process.env.DISPLAY||process.env.CAPTURE_SWIFT==='1';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless,
 args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader',
 '--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows',
 ...(headless?[]:['--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl'])]});
 try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  page.on('pageerror',msg=>console.error(msg));
  page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())});
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await page.evaluate(async()=>{
   const [{makePaint},{soldier},{animate},{dressWarden},T]=await Promise.all(
    ['lacquer.mjs','figures.mjs','motion.mjs','warden.mjs','vendor/three.module.min.js']
     .map(lib=>import('./shrine/'+lib)));
   const art=await makePaint(document.querySelector('canvas'));
   const {u}=art;
   const actors={warden:soldier('mire',art),mara:soldier('mara',art)};
   dressWarden(actors.warden,art);
   art.resize(innerWidth,innerHeight);
   art.water.layers.disable(0);
   // The portrait stage has no reflective floor. Omit the underside draw.
   const draw=art.gl.render.bind(art.gl);
   art.gl.render=(scene,cam)=>{if(!u.reflection.value)draw(scene,cam)};
   // A dim painted infinity wall, excluded from the game's shadow pass.
   const wall=new T.Mesh(new T.PlaneGeometry(5,5),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,
    vertexShader:`void main(){gl_Position=vec4(position.xy,.9999,1.);}`,
    fragmentShader:`uniform float clockTime;uniform vec2 viewport;uniform sampler2D grain;
     void main(){
      vec2 uv=gl_FragCoord.xy/viewport;float t=clockTime;
      vec2 p=uv*vec2(.73,.65);
      vec3 n=texture2D(grain,p+vec2(.023,-.01)*t).rgb;
      float cloud=texture2D(grain,p*.48+n.xy*.055-vec2(.01,-.003)*t).r;
      float slope=smoothstep(.03,1.05,uv.y+cloud*.39);
      vec3 sky=mix(vec3(.023,.055,.084),vec3(.11,.199,.225),slope);
      sky+=(cloud-.44)*vec3(.12,.19,.207)+(n.x-.54)*.04;
      gl_FragColor=vec4(sky,0.);
     }`}));
   wall.frustumCulled=false;wall.renderOrder=-10;art.hidden.add(wall);
   // The metal picks up cool backlight through the fen mist, and firelight
   // rakes across the face from the opposite bank.
   art.paint.fragmentShader=art.paint.fragmentShader.replace('gl_FragColor=vec4(mist(c,world)',
    `float edgeKey=pow(fres,2.1)*(.28+.72*sat(dot(n,vec3(.56,.76,-.38))));
     c*=.72+.12*n.y+.092*sat(dot(n,vec3(-.72,.23,-.4)));
     if(abs(mode-10.)<.1)c*=vec3(.50,.29,.21);
     c+=vec3(.235,.438,.52)*edgeKey;
     gl_FragColor=vec4(mist(c,world)`);
   const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
   window.take=([shot,index,total])=>{
    const f=index/(total-1),t=index/24,k=smooth(-.23,1.18,f);
    const child=shot==='child',whisper=shot==='truth';
    const actor=child?actors.mara:actors.warden;
    actors.mara.root.visible=child;actors.warden.root.visible=!child;
    const time=child?4.7+t*.74:whisper?4.11+t*.86:1.04+t*.64;
    actor.root.rotation.y=child?-.32:-.49;
    animate(actor,time);
    let angle,span,y,side,pitch;
    if(child){
     angle=-.689+.254*k;span=.984-.26*k;y=1.125+.048*k;side=.253;pitch=.025-.065*k;
     actor.neck.rotation.x+=.081-.104*smooth(.28,.65,f);
     actor.neck.rotation.y+=.084-.139*smooth(.12,.56,f);
    }else if(whisper){
     angle=.096+.19*k;span=.635-.076*k;y=1.138+.003*k;side=-.284;pitch=.075;
     actor.neck.rotation.x+=.11+.088*smooth(.18,.60,f)-.13*smooth(.62,.95,f);
     actor.neck.rotation.y-=.14-.093*k;
    }else{
     angle=.16+.233*k;span=1.56-.519*k;y=1.08+.063*k;side=-.298;pitch=.116-.136*k;
     actor.neck.rotation.x+=.139-.154*smooth(.05,.46,f)+.034*smooth(.61,.76,f);
     actor.neck.rotation.y+=.05-.232*smooth(.11,.66,f);
    }
    const yaw=actor.root.rotation.y+angle;
    side+=child?-.175:.175;
    const look=[Math.cos(yaw)*span*side,y,-Math.sin(yaw)*span*side];
    u.focus.value=.45;u.night.value=.93;
    u.energy.value.set(.01,.025,.048);u.spell.value.set(.12,1.44,.2);
    u.flame.value.set(child?.61:-.66,1.14+.09*Math.sin(t*2),.53);
    u.beacon.value=(child?.84:whisper?.44:.64)+.031*Math.sin(t*4.4)+.032*Math.sin(t*7.7);
    art.draw({look,span:span*.65,yaw,pitch,time,moving:true});
    return art.gl.domElement.toDataURL('image/jpeg',.978).split(',')[1];
   };
  });
  for(const pass of (quick?[0]:[0,1,2]))for(const [shot,count] of Object.entries(shots)){
   const frames=quick?[0,count/2,count-1]:Array.from({length:count},(_,i)=>i);
   for(const i of frames){
    if(!quick&&pass!==([0,count/2,count-1].includes(i)?0:(i%2)+1))continue;
    const target=path.join(output,(quick?'proof-':'')+shot+'-'+String(i).padStart(3,'0')+'.jpg');
    if(!quick&&fs.existsSync(target))continue;
    const data=await page.evaluate(opts=>take(opts),[shot,i,count]);
    if(data.length<4096)throw Error('Empty frame '+i);
    fs.writeFileSync(target,Buffer.from(data,'base64'));
    if(quick||i%24===0)console.log(shot,i,new Date().toISOString());
   }
  }
 }finally{await browser.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
