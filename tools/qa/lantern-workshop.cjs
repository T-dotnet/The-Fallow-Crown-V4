// Orthographic lighting and joint studies with the actual game geometry.
// QA_SHOTS=/tmp/study node tools/qa/lantern-workshop.cjs quarry rimeway
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const out=process.env.QA_SHOTS||'/tmp/lantern-study',base=process.env.BASE||'http://127.0.0.1:9044';
const [w,h]=(process.env.QA_SIZE||'1200x750').split('x').map(Number);
fs.mkdirSync(out,{recursive:true});
async function prepare(id){
 const [{makePaint},{courtFinish},{board},{finalBoard},{company},{animate},{encounter,final}]=await Promise.all(
  ['/shrine/lacquer.mjs','/varda/land-finish.mjs','./maps.mjs','./finale-maps.mjs','/v2/company.mjs','/shrine/motion.mjs','./roster.mjs'].map(p=>import(p)));
 const late=final(id),b=late?finalBoard(id):board(id),s=encounter(b),art=await makePaint(document.querySelector('canvas'),courtFinish);
 const {buildLand}=await import(late?'./finale-land.mjs':'./land.mjs');
 const u=art.u,land=await buildLand(art,b),party=company(art,s),t=2.15;
 art.resize(innerWidth,innerHeight,1,'high');
 u.sea.value=.032;u.tide.value=.11;u.wake.value.set(-50,-50);u.night.value=land.dusk;u.veil.value=land.mist;
 if(b.crossings?.length)s.frozen=b.crossings[1];
 for(const [key,model] of Object.entries(party)){
  model.root.position.set(...b.point(b.spawn[key]));model.root.rotation.y=3;
  animate(model,t,null,1,{yaw:3,pos:b.point(b.spawn[key])});
 }
 let render=()=>{};
 if(late){
  const {makeCrown}=await import('./crown.mjs'),dask=await makeCrown(art,b);
  dask.root.position.set(...b.point(b.spawn.boss));
  render=(view,open)=>dask.pose(t,open?{view,breach:1,left:0,right:0,fall:1}:{view});
 }else if(b.boss){
  const {makePhoenix}=await import('./phoenix.mjs'),{makeNest}=await import('./nests.mjs');
  const p=makePhoenix(art);
  p.root.position.set(...b.point(b.spawn.boss));p.root.scale.setScalar(1.419);
  p.pose(t,{spread:1});
  b.nests.forEach((q,i)=>{const egg=makeNest(art,i);egg.root.position.set(...b.point(q));egg.pose(t,{heat:.74})});
 }else{
  const {makeFoes,poseFoe}=await import('./foes.mjs'),set=await makeFoes(art,b,s);
  for(const [key,m] of Object.entries(set)){
   const c=b.point(b.spawn[key]);
   m.root.position.set(...c);m.root.rotation.y=Math.max(-.87,Math.min(.87,b.aim(b.spawn[key],b.home)));
   poseFoe(m,t);
  }
 }
 window.showCast=key=>{
  const [x,y,z]=b.point(b.spawn[key]||b.home);
  const big=key==='boss',bird=id==='firebird';
  const wide={look:[0,bird?4.9:id==='daybreak'?4.4:late?4.1:3.15,-.38],span:(bird?23.2:id==='daybreak'?24.8:late?23:19.5)*Math.max(1,innerWidth/innerHeight/1.6),yaw:bird?-.18:-.29,pitch:.487};
  const open=key==='breach';
  if(open){s.result='win';s.bells=b.controls}
  const v=open||key==='full'?wide:big?{look:[x,y+(bird?2.7:1.8),z-(bird?0:1.22)],span:bird?16.75:id==='daybreak'?13.1:9.8,yaw:.13,pitch:.223}:
   {look:[x,y+.743,z],span:4.42,yaw:-.18,pitch:.236};
  land.update(t,s,v,false);render(v,open);art.draw({...v,time:t,redraw:true});
  return [art.gl.info.render.triangles,art.gl.getContext().getError()];
 };
 return ['full',...id==='daybreak'?['boss','breach']:b.boss?['boss']:['mire','extra','thorn']];
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',headless:!process.env.DISPLAY,
  args:['--disable-gpu-watchdog','--disable-hang-monitor','--disable-dev-shm-usage','--ignore-gpu-blocklist','--enable-unsafe-swiftshader',
   ...process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[]]});
 try{
 for(const id of process.argv.slice(2)){
  const p=await browser.newPage({viewport:{width:w,height:h},ignoreHTTPSErrors:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>r.status()>=400&&errors.push(r.url()));
  await p.route('**/lantern/study.html',r=>r.fulfill({contentType:'text/html',body:'<style>body{margin:0}canvas{width:100%;height:100%;display:block}</style><canvas></canvas>'}));
  await p.goto(base+'/lantern/study.html');
  const list=await p.evaluate(prepare,id);
  for(const key of list){
   const [n,gl]=await p.evaluate(key=>showCast(key),key);
   assert.equal(gl,0);assert.ok(n>5000);
   const jpeg=await p.screenshot({type:'jpeg',quality:93,fullPage:false});
   assert.ok(jpeg.length>3000);fs.writeFileSync(out+'/'+id+'-'+key+'.jpg',jpeg);
   console.log(id,key,n,jpeg.length);
  }
  assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
