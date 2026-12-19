// Run from the repository root with dist served locally on port 3000.
//   node tools/qa/v1-ui.cjs http://127.0.0.1:3000 ledger,combat
//   QA_SIZES=390x844,844x390 QA_MAPS=scales,thresh QA_NOTCH=1 node tools/qa/v1-ui.cjs
// QA_SHOTS=north-map,diary,thresh-hud also records the matching views in QA_DIR.
// Chromium renders real game panels. In the ledger, this covers 2D and fallback
// layouts. Combat checks use the HUD/chapel modules without allocating a GPU.
const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const out=process.env.QA_DIR||'/tmp/fg-v1-ui';
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
const modes=(process.argv[3]||'ledger,combat').split(',');
const sizePairs=[[320,480],[320,568],[360,640],[390,844],[412,732],[430,932],
 [480,320],[568,267],[568,320],[667,375],[740,360],[844,390],[915,412],
 [768,1024],[931,656],[1024,768],[1024,600],[1280,720],[1366,800],[1600,900]];
const sizes=process.env.QA_SIZES?process.env.QA_SIZES.split(',').map(p=>p.split('x').map(Number)):sizePairs;
const filters=process.env.QA_FILTER?.split(',');
const take=process.env.QA_SHOTS?.split(',')||[];
const errors=[],checks=[];
let device;
fs.mkdirSync(out,{recursive:true});
function utilities(){
 window.examine=(tag,container=document)=>{
  const issues=[],key=e=>e.dataset.act||e.dataset.do||e.dataset.d||e.dataset.cp||e.dataset.order||e.className||e.tagName;
  const label=e=>String(key(e))+':'+(e.dataset.val||e.dataset.value||e.dataset.key||e.title||e.textContent).trim().replace(/\s+/g,' ').slice(0,40);
  const clipped=(e,el)=>{
    const r=e.getBoundingClientRect();
    let a=el;
    while(a&&a!==document){
     const s=getComputedStyle(a);
     if(a.clientWidth&&s.overflowX==='hidden'&&a.scrollWidth>a.clientWidth+2&&r.width>1&&r.height>1){
      const t=a.getBoundingClientRect();
      if(r.right>t.right+2||r.left<t.left-2)return 'hidden by '+key(a);
     }
     if(a===container)break;
     a=a.parentElement;
    }
  };
  // The gold pennant, painted busts and filigree can extend beyond
  // a button without stealing input. Test the caption itself so these
  // noninteractive ornaments cannot disguise a real text overflow.
  const textOverflow=(e,r,axis)=>{
   const nodes=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),range=document.createRange();
   for(let n=nodes.nextNode();n;n=nodes.nextNode()){
    if(!n.nodeValue.trim())continue;
    range.selectNodeContents(n);
    for(const t of range.getClientRects()){
     if(!t.width||!t.height)continue;
     if(axis==='x'?t.left<r.left-3||t.right>r.right+3:t.top<r.top-3||t.bottom>r.bottom+3)return true;
    }
   }
   return false;
  };
  const art=e=>e.matches('.bh-mara,.bh-title:has(.bh-pennant),.bh-painted,.bh-objective,.bh-objective strong,.bh-glyph')&&getComputedStyle(e).overflowX==='visible';
  const onscreen=e=>e.offsetWidth&&e.offsetHeight&&getComputedStyle(e).visibility!=='hidden';
  if(container.id==='hud'){
   const selectors='.bh-title,.bh-roster,.bh-tools,.bh-intent,.bh-seals,.bh-bell-time,.bh-lens,.bh-health,.bh-watchline,.bh-weather,.bh-impact,.bh-opponent,.bh-decision,#growth';
   const panels=[...document.querySelectorAll(selectors)].filter(onscreen);
   for(const [i,panel] of panels.entries()){
    const r=panel.getBoundingClientRect();
    if(r.left< -2||r.top< -2||r.right>innerWidth+2||r.bottom>innerHeight+2)
     issues.push(['offscreen',panel.id||panel.className]);
    for(const next of panels.slice(i+1)){
     const t=next.getBoundingClientRect();
     if(Math.min(r.right,t.right)>Math.max(r.left,t.left)+3&&Math.min(r.bottom,t.bottom)>Math.max(r.top,t.top)+3)
      issues.push(['overlap',panel.id||panel.className,next.id||next.className]);
    }
   }
  }
  const arrows=container.querySelector('.turn-page')?.getBoundingClientRect();
  if(arrows)for(const e of container.querySelectorAll('.quest :is(.sup,h3,p)')){
   const range=document.createRange();range.selectNodeContents(e);
   for(const r of range.getClientRects())if(r.right>arrows.left+1&&r.left<arrows.right&&r.bottom>arrows.top&&r.top<arrows.bottom){
    issues.push(['occluded',e.textContent,'by location arrows']);
   }
  }
  // The job overview should fit before any test scrolls a control into
  // view. Opening the JP instructions may legitimately require scrolling.
  if(container.matches('.fc-chapel[data-tab="job"]')&&innerWidth>=860&&innerHeight>=656&&innerWidth>innerHeight){
   const area=container.querySelector('.cp-scroll'),guide=area.querySelector('.cp-help');
   if(guide&&!guide.open){
    const r=guide.querySelector('summary').getBoundingClientRect();
    if(r.height<44||r.bottom>area.getBoundingClientRect().bottom+1||area.scrollHeight>area.clientHeight+1)
     issues.push(['clipped JP guide',area.scrollHeight-area.clientHeight,r.height]);
   }
  }
  const accessible=[];
  for(const e of container.querySelectorAll('button:not([disabled]),a,summary,select,input')){
   if(!onscreen(e)||e.closest('[inert]')||e.type==='hidden'||e.type==='radio')continue;
   if(e.closest('dialog')&&!e.closest('dialog').open)continue;
   const r=e.getBoundingClientRect();
   const x=r.x+r.width*.5,y=r.y+r.height*.5;
   let el=document.elementFromPoint(x,y),finger=e.contains(el);
   if(!finger){
    const scrollers=[];
    for(let n=e.parentElement;n&&n.parentElement;n=n.parentElement){
     const s=getComputedStyle(n);
     if([s.overflowX,s.overflowY].some(v=>['scroll','auto'].includes(v)))scrollers.push([n,n.scrollLeft,n.scrollTop]);
    }
    if(scrollers.length){
     e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
     const rr=e.getBoundingClientRect();
     el=document.elementFromPoint(rr.x+rr.width*.5,rr.y+rr.height*.5);
     finger=e.contains(el);
     for(const [n,left,top]of scrollers){n.scrollTop=top;n.scrollLeft=left}
    }
   }
   if(!finger)issues.push(['covered',label(e),Math.round(x),Math.round(y),el?label(el.closest('button')||el):'offscreen']);
   if((r.width<27||r.height<27)&&!e.matches('summary'))issues.push(['tiny',label(e),Math.round(r.width),Math.round(r.height)]);
   if(e.scrollWidth>e.clientWidth+3&&e.clientWidth&&(!art(e)||textOverflow(e,r,'x')))issues.push(['overwide',label(e),e.scrollWidth-e.clientWidth]);
   if(e.scrollHeight>e.clientHeight+3&&e.clientHeight&&(!art(e)||textOverflow(e,r,'y')))issues.push(['overtall',label(e),e.scrollHeight-e.clientHeight]);
   if(!finger)continue;
   if(e.matches('.indices .atlas .site')){
    for(const other of accessible){
     if(!other.matches('.atlas .site'))continue;
     const t=other.getBoundingClientRect();
     if(Math.hypot(x-(t.x+t.width*.5),y-(t.y+t.height*.5))<(r.width+t.width)*.5-1)
      issues.push(['pin overlap',label(e),label(other)]);
    }
   }
   if(e.matches('.bh-jobs')){
    const rail=e.parentElement.getBoundingClientRect();
    if(r.height<rail.height-2)issues.push(['short jobs target',r.height,rail.height]);
   }
   accessible.push(e);
  }
  for(const e of container.querySelectorAll('button span,button b,button small,h1,h2,h3,p,strong,blockquote')){
   if(!onscreen(e)||e.clientWidth===1&&e.clientHeight===1)continue;
   const s=getComputedStyle(e);
   if(e.clientWidth&&e.scrollWidth>e.clientWidth+3&&(s.overflowX==='hidden'||e.closest('button'))&&(!art(e)||textOverflow(e,e.getBoundingClientRect(),'x'))){
    issues.push(['clipped',e.className||label(e.parentNode),e.textContent.slice(0,36),e.scrollWidth-e.clientWidth]);
   }
   const edge=clipped(e,e.parentElement);
   if(edge)issues.push(['truncated',e.className||label(e.parentNode),e.textContent.slice(0,36),edge]);
  }
  for(const e of container.querySelectorAll('.tavern,.exchange,.notices,.recruits,.leaves,.world-foot,.world-head,.di-layout,.cover-panel,.cp-scroll,.ch-scroll')){
   if(!onscreen(e))continue;
   if(e.scrollWidth>e.clientWidth+3)issues.push(['x-axis',e.className,e.scrollWidth-e.clientWidth]);
  }
  return {tag,w:innerWidth,h:innerHeight,total:accessible.length,issues};
 };
}
async function resize(page,width,height){
 if(device){
  const insets=width>height?{left:44,right:44,top:0,bottom:21}:{top:47,bottom:34,left:0,right:0};
  await device.send('Emulation.setSafeAreaInsetsOverride',{insets});
 }
 await page.setViewportSize({width,height});
 await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height]);
}
async function read(page,tag,selector='body'){
 if(filters&&!filters.some(q=>tag.includes(q)))return;
 const result=await page.evaluate(([tag,selector])=>examine(tag,document.querySelector(selector)),[tag,selector]);
 if(take.some(q=>tag.includes(q))){
  await page.screenshot({path:out+'/'+tag+'-'+result.w+'x'+result.h+'.jpg',type:'jpeg',quality:90,animations:'disabled'});
 }
 checks.push(result);
}
async function ledger(page){
 const open=async query=>{
  await page.goto(base+'/crown.html?capture&'+query);
  await page.waitForFunction(()=>window.ledger&&document.body.dataset.ready==='true');
 };
 const visit=async(tag,to=tag,commands=[])=>{
  if(filters&&!filters.some(q=>tag.includes(q)))return;
  await page.evaluate(async({to,commands})=>{
   window.ledger.go(to,false);
   const ready=async()=>{while(document.body.dataset.ready!=='true')await new Promise(r=>requestAnimationFrame(r))};
   await ready();
   for(const cmd of commands){await window.ledger.command(...cmd);await ready()}
  },{to,commands});
  await read(page,tag);
 };
 await open('screen=title');
 await page.evaluate(async()=>{
  const {createVault,slots}=await import('./shrine/vault.mjs');
  const vault=createVault(),book=window.ledger.book;
  const cleared=['glassfen','ford','ferry','archive','kiln','gate','bell','scales','furrow','orchard','weir','mill','letter','rope','thresh','honey','saltroad','gorge'];
  Object.assign(book.profile,{cleared,roster:['archer','mage','guard','healer','smith','scout'],party:['smith','scout'],silver:1248});
  for(const [i,slot]of slots.entries()){
   book.map=['thresh','gorge','letter','bell','ford'][i];book.where='map';vault.put(book,slot);
  }
 });
 await open('screen=title&chapter=thresh');
 for(const [w,h]of sizes){
  await resize(page,w,h);
  for(const panel of ['title','save','load','settings']){
   await visit(panel);
   if(['save','load'].includes(panel)&&(!filters||filters.some(f=>(panel+'-confirm').includes(f)))){
    await page.evaluate(key=>window.ledger.command(key,'1'),panel);
    await read(page,panel+'-confirm','#question[open]');
    await page.evaluate(()=>document.querySelector('#question').close('no'));
   }
  }
  await visit('story','story',[['set','0']]);
  await visit('story-2','story',[['set','1']]);
  for(const act of ['north','south']){
   const go=async view=>{window.ledger.command('volume',view);while(document.body.dataset.ready!=='true')await new Promise(r=>requestAnimationFrame(r))};
   await page.evaluate(go,act==='north'?'2':'1');
   await read(page,act+'-map');
   await page.evaluate(()=>window.ledger.command('north'));
   await read(page,act+'-map-all');
   await visit(act+'-town','town');
   await visit(act+'-market','market',[['set','buy']]);
   await visit(act+'-sell','market',[['set','sell']]);
   await visit(act+'-tavern','tavern');
   await visit(act+'-tavern-mage','tavern',[['candidate','mage']]);
   if(act==='north'){
    await visit('north-tavern-slot','tavern',[['candidate','mage'],['companion','0']]);
    if(!filters||filters.some(f=>'north-tavern-slot'.includes(f))){
     const picked=await page.locator('.recruit.picked').getAttribute('data-val');
     assert.equal(picked,'smith','Selecting a deployed portrait should open its companion');
    }
    await visit('north-contracts','contracts');
   }
  }
  console.log(w,h,'ledger',checks.length);
 }
 if(filters&&!filters.some(f=>f.includes('diary')))return;
 const click=async(cmd,val)=>page.evaluate(([cmd,val])=>{
  const button=document.querySelector('[data-d="'+cmd+'"]'+(val?'[data-key="'+val+'"]':''));
  if(!button)throw Error('Missing diary control '+cmd+' '+val);
  button.click();
 },[cmd,val]);
 for(const [w,h]of sizes){
  await resize(page,w,h);
  await open('screen=diary&edition=complete');
  await read(page,'diary');
  for(const [tab,id]of [['cutscenes','bell-out'],['enemies','orchard-extra'],['bosses','thresh-boss']]){
   await click('section',tab);
   await page.locator('[data-d="open"][data-key="'+id+'"]').first().waitFor({state:'attached'});
   await read(page,'diary-'+tab);
   await click('open',id);
   if(tab==='bosses')await click('more');
   await read(page,'diary-'+tab+'-entry');
  }
  console.log(w,h,'diary',checks.length);
 }
}
async function combat(page){
 await page.route(/\/glassfen-3d\.html\?/,async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:(await response.text()).replace(/<script type="module">[\s\S]*?<\/script>/,'')});
 });
 const maps=process.env.QA_MAPS?.split(',')||['glassfen','gate','bell','scales','letter','gorge','thresh'];
 for(const id of maps){
  await page.goto(base+'/glassfen-3d.html?battle='+id);
  await page.evaluate(async id=>{
   const mod=name=>import('./shrine/'+name+'.mjs');
   const B=await mod('board'),rules=await mod('encounter'),{chapter}=await mod('vault');
   const {createProfile,jobs,equip,train}=await mod('jobs'),{createHUD}=await mod('hud');
   const {supplies,candidates}=await mod('provisions'),{createChambers}=await mod('chambers'),{createChapel}=await mod('chapel');
   const party=B.winter?['smith','scout']:['archer','mage'];
   const cleared=['glassfen','ford','ferry','archive','kiln','gate','bell','scales','furrow','orchard','weir','mill','letter','rope','thresh','honey','saltroad','gorge'];
   const points=Object.fromEntries(jobs.map(j=>[j.id,128]));
   const profile={...createProfile(),party,roster:party,cleared,xp:points,jp:points,job:B.winter?'founder':'warden'};
   const keys=[...candidates.flatMap(({id})=>['move-'+id,'art-'+id]),...supplies.map(v=>'use-'+v.id),...jobs.flatMap(j=>j.skills.filter(s=>s.type==='active').map(s=>s.id)),'move','jump','strike','bash','lightning','ember','frost','lantern','parry','counter','dodge','beacon'];
   const s=rules.start(profile),end=rules.preview(s,'end'),actions=Object.fromEntries(keys.map(k=>[k,Object.keys(rules.targets(s,k)).length>0]));
   const model=mode=>{
    const choices=rules.targets(s,mode);
    return {s,profile,chapter:chapter(id),objective:rules.objective(s)||chapter(id).brief,objectiveTiles:rules.objectiveTiles(s),actions,actionLabel:rules.actionLabel(s),
     canUndo:false,warning:rules.threat(s),weather:rules.weather(s),risk:end?.risk??0,allyRisk:end?.allyRisk||[],
     choices,mode,targetCount:Object.keys(choices).length,status:'',selected:'',review:null};
   };
   const vm=model('move'),tile=Object.keys(vm.choices)[0];
   const soloProfile={...profile,party:[],roster:[]};
   const solo={...vm,profile:soloProfile,s:rules.start(soloProfile),allyRisk:[]};
   const forecast={...vm,selected:tile,review:rules.preview(s,'move',tile)};
   const order=model('move-'+party[0]);
   // The two single-target casts show 7 damage and expose Mara to a
   // 4 HP response. Lightning through water should report both weak
   // points and keep the incoming boss strike separate from either hit.
   const example={
    glassfen:['E6','I6',7,'14→7 HP',4],scales:['H7','H2',7,'12→5 HP',4],
    bell:['','E5',5,'16→11 HP',9,'Censer'],thresh:['','H6',5,'25→20 HP',12,'Furnace'],
   }[id];
   let lightning;
   if(example){
    const [from,selected]=example,mode='lightning';
    const moved=from?rules.issue(s,'move',from).state:s;
    const choices=rules.targets(moved,mode);
    lightning={...vm,s:moved,mode,choices,targetCount:Object.keys(choices).length,selected,review:rules.preview(moved,mode,selected)};
   }
   const hud=createHUD(document.querySelector('#hud'),()=>{}),chambers=createChambers(()=>{});
   const growth=document.createElement('div');
   growth.id='growth';growth.textContent='Bellfounder · +8 JP';growth.hidden=true;
   document.querySelector('#battle').append(growth);
   let wearer;
   const chapel=createChapel((cmd,val)=>{
    if(cmd==='equip')wearer=equip(wearer,val.slot,val.id);
    else if(cmd==='train')wearer=train(wearer,val);
    else return;
    chapel.open(wearer);
   });
   document.querySelector('#veil').hidden=true;
   document.body.classList.toggle('winter',B.winter);
   hud.update(vm);await document.fonts.ready;
   const draw=data=>{hud.close();hud.update(data);hud.insets()};
   window.runUI=(filters=[])=>{
    const reports=[];
    function check(tag,selector='#hud'){
     const key=id+'-'+tag;
     if(!filters.length||filters.some(f=>key.includes(f)))reports.push(examine(key,document.querySelector(selector)));
    }
    const click=(cmd,value='')=>{
     const selector='[data-cp="'+cmd+'"]'+(value?'[data-value="'+value+'"]':'');
     const button=document.querySelector(selector+':enabled');
     if(!button)throw new Error('Missing '+selector+' for '+id);
     button.click();
    };
    draw(solo);check('solo');
    const hiring=document.querySelector('#hud [data-value="town"]');
    const expected=B.winter?'Loafbridge':'Reedmarket';
    if(!hiring?.title.includes(expected)||hiring.getAttribute('aria-label')!==hiring.title)
     throw Error('Wrong recruitment destination in '+id+': '+hiring?.title);
    draw(vm);
    growth.hidden=false;check('hud');growth.hidden=true;
    const lens=document.querySelector('#hud [data-do=lenses]');
    lens.click();check('hud-camera');
    const rack=document.getElementById('bh-rack');
    if(rack.hidden||lens.getAttribute('aria-expanded')!=='true'||rack.querySelectorAll('button[data-do=camera]').length!==4)
     throw Error('Missing manual camera controls in '+id);
    lens.click();
    if(!rack.hidden||lens.getAttribute('aria-expanded')!=='false')throw Error('Camera controls stuck in '+id);
    for(const menu of ['magic','bag','guard']){
     const button=document.querySelector('#hud [data-do="submenu"][data-value="'+menu+'"]');
     if(button){button.click();hud.insets();check('hud-'+menu);hud.close()}
    }
    draw(forecast);check('review');
    if(lightning){
     draw(lightning);check('attack');
     const text=sel=>document.querySelector('#hud '+sel)?.textContent;
     const [,,damage,hp,risk,second]=example;
     if(text('.bh-impact strong')!==String(damage)||text('.bh-after')+' HP'!==hp||text('.bh-warning')!==lightning.review.warning||lightning.review.risk!==risk)
      throw Error(id+' incoming or outgoing damage no longer matches rules');
     if(second&&!text('.bh-note')?.includes(second+' −'+damage+' HP'))throw Error(id+' second target missing');
    }
    draw(order);check('companion');
    draw(vm);
    const needed=tag=>!filters.length||filters.some(f=>(id+'-'+tag).includes(f));
    for(const view of ['options','restart','targets','win','loss'].filter(needed)){
     if(['win','loss'].includes(view))chambers.open('result',{...vm,s:{...s,result:view},earnings:125});
     else chambers.open(view,vm);
     check(view,'.fc-chamber');
     chambers.close();
    }
    if((id==='glassfen'||id==='thresh')&&['jobs','preview','skills','learned','weapon','weapon-preview','shield-preview','shield'].some(needed)){
     hud.update({...vm,inspect:true});
     wearer={...profile,job:'warden'};
     chapel.open(wearer);check('jobs','.fc-chapel');
     click('job','founder');check('preview','.fc-chapel');
     click('equip','founder');
     if(wearer.job!=='founder')throw Error('Failed to equip job');
     click('tab','skills');check('skills','.fc-chapel');
     click('train','vesna');click('apply','vesna');check('learned','.fc-chapel');
     if(wearer.active!=='vesna')throw Error('Failed to equip skill');
     click('tab','gear');check('weapon','.fc-chapel');
     click('item','sickle');check('weapon-preview','.fc-chapel');
     click('equip','sickle');click('gear','shield');click('item','sheaf');check('shield-preview','.fc-chapel');
     click('equip','sheaf');check('shield','.fc-chapel');
     if(wearer.weapon!=='sickle'||wearer.shield!=='sheaf')throw Error('Failed to equip items');
     chapel.close();draw(vm);
    }
    return reports;
   };
  },id);
  for(const [w,h]of sizes){
   await resize(page,w,h);
   const rows=await page.evaluate(filters=>runUI(filters),filters);
   checks.push(...rows);
   if(take.some(q=>(id+'-hud').includes(q)))await page.screenshot({path:out+'/'+id+'-hud-'+w+'x'+h+'.jpg',type:'jpeg',quality:90,animations:'disabled'});
  }
  console.log(id,'combat',checks.length);
 }
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--disable-dev-shm-usage','--disable-gpu','--disable-webgl','--renderer-process-limit=1']});
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce',ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'});
  if(process.env.QA_NOTCH==='1')device=await page.context().newCDPSession(page);
  page.setDefaultTimeout(75000);
  await page.addInitScript(utilities);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('response',resp=>{if(resp.status()>=400)errors.push([resp.url(),resp.status()])});
  if(modes.includes('ledger'))await ledger(page);
  if(modes.includes('combat'))await combat(page);
  assert.deepEqual(errors,[]);
  assert.ok(checks.length,'No panel matched the requested scopes and filters');
  const problems=checks.filter(check=>check.issues.length);
  assert.equal(problems.length,0,'UI issues. See '+out+'/report.json. First failure '+JSON.stringify(problems[0]));
 }finally{
  await browser.close();
  fs.writeFileSync(out+'/report.json',JSON.stringify(checks,null,2));
  console.log(checks.length,'panels',checks.reduce((n,x)=>n+x.total,0),'controls',checks.reduce((n,x)=>n+x.issues.length,0),'findings');
 }
})().catch(err=>{console.error(err);process.exitCode=1});
