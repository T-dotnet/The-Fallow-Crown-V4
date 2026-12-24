// Render every shot of every V5 cut scene and report errors or fallbacks. Serve
// dist, then: node tools/qa/v5-films.cjs http://127.0.0.1:8000 /tmp/films [filter]
// The source pages are dressed as tools/stage-diorama.mjs packages them: V5 and
// V4-paint flags, and the dioramas' figures and sets. EDITION=v3 renders the same shots
// without them, for comparison. REDUCE=1 asks for reduced motion.
const {chromium}=require('playwright');
const fs=require('node:fs');
const [base,out,filter='']=process.argv.slice(2);
const packaged=process.env.EDITION!=='v3';
const size={width:+(process.env.WIDTH||640),height:+(process.env.HEIGHT||400)};
const scene='/v3/scene/?battle=glassfen&when=in';
const lantern=id=>'/v3/lantern/?v=3&screen=map&battle='+id;
const swaps=['motion','figures','companions'].map(k=>['/shrine/'+k+'.mjs',k]);
const importmap=JSON.stringify({
 imports:{...Object.fromEntries(swaps.map(([from,k])=>[from,'/v4/diorama/campaign/'+k+'.mjs'])),
  '/v5/film/finish.mjs':'/v4/diorama/campaign/finish.mjs','/v5/film/table.mjs':'/v4/diorama/campaign/table.mjs'},
 scopes:{'/v4/diorama/':Object.fromEntries(swaps.map(([from])=>[from,from]))}
});
async function dress(page){
 if(!packaged)return;
 await page.route(url=>url.pathname.endsWith('/'),async route=>{
  const response=await route.fetch(),html=await response.text();
  await route.fulfill({response,body:html
   .replace('<html ','<html data-cinema="v5" data-paint="v4" ')
   .replace('<head>','<head><script type="importmap">'+importmap+'</script>')});
 });
}
const reducedMotion=process.env.REDUCE?'reduce':'no-preference';

async function catalogue(page){
 await page.goto(base+scene);
 return page.evaluate(async()=>{
  const {films}=await import('/shrine/cinema.mjs');
  const {chapters}=await import('/varda/story.mjs');
  const list=films.map(f=>({kind:'reel',id:f.id}));
  for(const c of chapters)for(const phase of ['in','out'])list.push({kind:'varda',id:'varda-'+c.id+'-'+phase,chapter:c.id,phase});
  const lantern=await import('/lantern/story.mjs');
  for(const c of [...lantern.chapters,...lantern.contracts])for(const ending of [false,true])
   list.push({kind:'lantern',id:c.id+(ending?'-out':'-in'),chapter:c.id,ending});
  for(const id of ['quarry','rampart'])list.push({kind:'prelude',id:id+'-prelude',chapter:id});
  list.push({kind:'epilogue',id:'daybreak-epilogue',chapter:'daybreak'});
  for(const id of ['quarry','rimeway','stormlift','daybreak'])for(const ending of [false,true])
   list.push({kind:'heroic',id:'heroic-'+id+(ending?'-out':'-in'),chapter:id,ending});
  return list;
 });
}

// Start one film in the page and return its shot times.
async function start(film){
 const prefs={sound:false,voice:false,quality:'auto',reduce:matchMedia('(prefers-reduced-motion: reduce)').matches};
 const profile={travellers:['archer','mage'],fielded:['archer','mage']};
 let plan;
 if(film.kind==='reel'||film.kind==='varda'){
  const cinema=await import('/shrine/cinema.mjs');
  if(film.kind==='reel'){
   plan=(await import('/shrine/cinema-catalog.mjs')).reelById(film.id);
   cinema.playFilm(film.id,{prefs,replay:true});
  }else{
   const {chapters}=await import('/varda/story.mjs');
   plan=(await import('/varda/films.mjs')).reel(chapters.find(c=>c.id===film.chapter),film.phase);
   cinema.playReel(plan,{prefs,replay:true});
  }
 }else{
  if(film.kind==='heroic')document.documentElement.dataset.heroic='true';
  // Dress the page as the film route does: its stylesheet and an empty folio.
  await new Promise((ok,fail)=>{
   const link=Object.assign(document.createElement('link'),{rel:'stylesheet',href:'/lantern/cutscene.css',onload:ok,onerror:fail});
   document.head.append(link);
  });
  for(const sheet of document.querySelectorAll('link[rel=stylesheet][href*="atlas"],link[rel=stylesheet][href*="ledger"],link[rel=stylesheet][href*="map"]'))sheet.remove();
  const root=document.createElement('main');
  root.id='folio';
  document.body.replaceChildren(root);
  const options={id:film.chapter,edition:'3',ending:film.ending,profile,sound:false,reduce:prefs.reduce,replay:true,root};
  const scenes=await import('/lantern/cutscene.mjs');
  if(film.kind==='lantern'){
   plan=scenes.scenePlan(film.chapter,film.ending);
   scenes.playScene(root,options);
  }else if(film.kind==='prelude'){
   const m=await import('/lantern/prelude.mjs');
   plan=m.preludePlan(film.chapter);m.playPrelude(root,options);
  }else if(film.kind==='epilogue'){
   const m=await import('/lantern/epilogue.mjs');
   plan=m.epiloguePlan();m.epilogue(options);
  }else{
   const m=await import('/v3/heroic/film.mjs');
   plan=m.heroicPlan(film.chapter,film.ending);m.playScene(root,options);
  }
 }
 return plan.shots.map(s=>s.start+s.duration*.62);
}

(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const first=await browser.newPage({viewport:size});
 await dress(first);
 const list=(await catalogue(first)).filter(f=>new RegExp(filter).test(f.id));
 await first.close();
 console.log(list.length+' films');
 const report=[];
 for(const film of list){
  const page=await browser.newPage({viewport:size,reducedMotion});
  const problems=[];
  await dress(page);
  page.on('pageerror',e=>problems.push(e.message));
  page.on('console',m=>{
   const text=m.text();
   if(!/ReadPixels|AudioContext/.test(text)&&/warn|error/.test(m.type()))problems.push(text.slice(0,200));
  });
  try{
   await page.goto(base+(film.kind==='reel'||film.kind==='varda'?scene:lantern(film.chapter)));
   if(film.kind!=='reel'&&film.kind!=='varda')await page.waitForFunction(()=>document.body.dataset.ready==='true',null,{timeout:90000,polling:250});
   const times=await page.evaluate(start,film);
   await page.waitForFunction(()=>{
    const d=[...document.querySelectorAll('dialog.cinema')].pop();
    if(!d)return false;
    if(d.classList.contains('lantern-film'))return d.dataset.renderer!=='loading';
    return d.classList.contains('is-ready');
   },null,{timeout:120000,polling:250});
   const still=await page.evaluate(()=>{
    const d=[...document.querySelectorAll('dialog.cinema')].pop();
    d.querySelector('[data-film=pause]').click();
    return d.classList.contains('is-still');
   });
   if(still)problems.push('played from a painting, not the 3D stage');
   for(const [i,t] of times.entries()){
    await page.evaluate(v=>{
     const input=[...document.querySelectorAll('dialog.cinema')].pop().querySelector('input[type=range]');
     input.value=v;input.dispatchEvent(new Event('input'));
    },t);
    await page.waitForTimeout(250);
    await page.screenshot({path:out+'/'+film.id+'~'+String(i).padStart(2,'0')+'.png',timeout:90000});
   }
   console.log((problems.length?'CHECK ':'ok    ')+film.id+' · '+times.length+' shots');
  }catch(error){
   problems.push(error.message.split('\n')[0]);
   console.log('FAIL  '+film.id);
  }
  if(problems.length){
   report.push({film:film.id,problems:[...new Set(problems)]});
   console.log('      '+[...new Set(problems)].join('\n      '));
  }
  await page.close();
 }
 await browser.close();
 console.log(list.length-report.length+' of '+list.length+' clean');
 if(report.length)process.exitCode=1;
})();
