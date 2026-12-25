// Draw the dungeon and siege prints and press them into dist/.
//   node tools/prints/render.cjs [names…] [--to folder]
// Without a name every print is made. Needs Playwright, and Python with
// Pillow and numpy.
const {createServer}=require('node:http');
const {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync}=require('node:fs');
const {execFile}=require('node:child_process');
const {tmpdir}=require('node:os');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
const args=process.argv.slice(2),to=args.includes('--to')?path.resolve(args.splice(args.indexOf('--to'),2)[1]):null;
const press=(from,out,seed)=>new Promise((ok,no)=>execFile('python3',[path.join(__dirname,'press.py'),from,out,String(seed)],(e,_,err)=>e?no(Error(err)):ok()));
(async()=>{
 const server=createServer((q,r)=>{
  const name=path.basename(new URL(q.url,'http://x').pathname);
  if(!/^[\w-]+\.mjs$/.test(name)){r.setHeader('content-type','text/html');return r.end('<!doctype html><body></body>')}
  r.setHeader('content-type','text/javascript');r.end(readFileSync(path.join(__dirname,name)));
 }).listen(0,'127.0.0.1');
 await new Promise(ok=>server.once('listening',ok));
 const work=mkdtempSync(path.join(tmpdir(),'prints-')),browser=await chromium.launch();
 const url='http://127.0.0.1:'+server.address().port+'/';
 try{
  const first=await browser.newPage();await first.goto(url);
  const all=await first.evaluate(async()=>(await import('/scenes.mjs')).index);
  const wanted=args.length?all.filter(p=>args.includes(p.name)):all;
  if(args.some(n=>!all.some(p=>p.name===n)))throw Error('Unknown print. Choose from '+all.map(p=>p.name).join(', '));
  const queue=[...wanted];
  await Promise.all(Array.from({length:3},async()=>{
   const page=await browser.newPage();await page.goto(url);
   page.on('pageerror',e=>console.error(e));
   for(let p;p=queue.shift();){
    const data=await page.evaluate(async name=>{
     const {draw}=await import('/scenes.mjs'),c=document.createElement('canvas');
     c.width=3344;c.height=1882;const g=c.getContext('2d');g.scale(2,2);draw(name,g);return c.toDataURL('image/png');
    },p.name);
    const flat=path.join(work,p.name+'.png');writeFileSync(flat,Buffer.from(data.split(',')[1],'base64'));
    const out=path.join(to||path.join(root,'dist',p.folder,'prints'),p.name+'.webp');mkdirSync(path.dirname(out),{recursive:true});
    await press(flat,out,p.seed);console.log(path.relative(root,out));
   }
  }));
 }finally{await browser.close();server.close();rmSync(work,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
