// Films every live shot in cut.json. A rerun resumes from the first missing frame.
//   node tools/films/descent/capture.cjs [--proof] [shot ...]
// HEIGHT=1080 films larger frames, at about twice the time.
const fs=require('node:fs'),path=require('node:path');
const {open,launch}=require('./camera.cjs');
const work=process.env.DESCENT||'/tmp/films/descent',jobs=+(process.env.JOBS||4);
const args=process.argv.slice(2),proof=args.includes('--proof'),only=args.filter(a=>!a.startsWith('--'));
const cut=require('./cut.json').shots.filter(s=>s.hall&&(!only.length||only.includes(s.key)));
const height=proof?360:+(process.env.HEIGHT||720),width=height*16/9,folder=path.join(work,proof?'proof':'frames');
// The changing halls share one slow turn, so only the plan changes on a cut.
for(const s of cut)if(s.series!==undefined){
 const a=t=>({court:.76-.06*t,yaw:-.42+.2*t,pitch:.62});
 s.cam=[a(s.series/120),a((s.series+s.n)/120)];s.ease='linear';s.blur=false;
}
const file=(s,i)=>path.join(folder,s.key,String(i).padStart(4,'0')+'.jpg');
const wanted=s=>proof?[...new Set([0,Math.round(s.n*.5),s.n-1])]:Array.from({length:s.n},(_,i)=>i);
const left=s=>wanted(s).filter(i=>!fs.existsSync(file(s,i)));
(async()=>{
 fs.mkdirSync(folder,{recursive:true});
 const note=path.join(work,'cues.json'),cues=fs.existsSync(note)?JSON.parse(fs.readFileSync(note)):{};
 // Split long shots so that every worker stays busy to the end.
 const queue=cut.flatMap(s=>{
  const all=left(s),parts=[];
  if(s.event&&!cues[s.key]&&!all.length)return [{s,list:[]}];
  for(let i=0;i<all.length;i+=45)parts.push({s,list:all.slice(i,i+45)});
  return parts;
 }).sort((a,b)=>b.list.length-a.list.length||a.s.hall.localeCompare(b.s.hall));
 let count=queue.reduce((n,q)=>n+q.list.length,0);const began=Date.now(),total=count;
 console.log(total,'frames');
 async function worker(){
  // One browser each. Pages in the same browser would share a single renderer.
  const browser=await launch();
  let page,hall;
  while(queue.length){
   const at=Math.max(0,queue.findIndex(q=>q.s.hall===hall)),{s,list}=queue.splice(at,1)[0];
   if(s.hall!==hall){await page?.close();page=await open(browser,{hall:hall=s.hall,width,height})}
   if(s.event&&!cues[s.key]){cues[s.key]=await page.evaluate(s=>film.info(s),s);fs.writeFileSync(note,JSON.stringify(cues,null,1))}
   fs.mkdirSync(path.join(folder,s.key),{recursive:true});
   for(const i of list){
    const data=Buffer.from(await page.evaluate(([s,i])=>film.shoot(s,i,.96),[s,i]),'base64');
    if(data.length<8000)throw Error('Empty frame '+s.key+' '+i);
    fs.writeFileSync(file(s,i)+'.part',data);fs.renameSync(file(s,i)+'.part',file(s,i));
    if(--count%50===0)console.log(count,'left',Math.round((Date.now()-began)/1000)+'s');
   }
   console.log('done',s.key);
  }
  await browser.close();
 }
 await Promise.all(Array.from({length:jobs},worker));
 console.log('COMPLETE');
})().catch(e=>{console.error(e);process.exitCode=1});
