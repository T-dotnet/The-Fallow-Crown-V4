// Measure projections against the live HUD's actual CSS dimensions. Chromium
// renders the user interface. The camera and combat modules run directly,
// without creating an expensive WebGL surface for every device and action.
// Usage: node tools/qa/v1-camera.cjs [base URL] [comma-separated maps]
// Set QA_WIDTHS=320,390 or QA_REPORT=/tmp/report.json to narrow/export a run.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
const sizes=[[320,568],[390,844],[844,390],[1280,800],[667,375],[568,320],[412,732],[768,1024],[1024,600]];
const widths=(process.env.QA_WIDTHS||'320,390,844,1280').split(',').map(Number);
const selected=sizes.filter(([w])=>widths.includes(w));
assert.equal(selected.length,widths.length);
const maps=process.argv[3]?.split(',');
(async()=>{
 const {routes}=await import('./v1-camera-routes.mjs');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,
  args:['--disable-dev-shm-usage','--disable-gpu']});
 const results=[];
 try{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,deviceScaleFactor:1});
  page.setDefaultTimeout(90000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // Load only the actual screen's HTML and styles. No campaign or storage writes.
  await page.route(/\/glassfen-3d\.html\?/,async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:(await response.text()).replace(/<script type="module">[\s\S]*?<\/script>/,'')});
  });
  for(const [id,route] of Object.entries(routes)){
   if(maps&&!maps.includes(id))continue;
   await page.goto(base+'/glassfen-3d.html?battle='+id);
   const party=route.party?['archer','mage']:route.company?['smith','scout']:[];
   const commands=route.party||route.company||route.solo;
   await page.evaluate(async({id,commands,party})=>{
    const mod=name=>import('./shrine/'+name+'.mjs');
    const D=await mod('director'),B=await mod('board'),rules=await mod('encounter');
    const {chapter}=await mod('vault'),{createProfile,jobs}=await mod('jobs'),{createHUD}=await mod('hud');
    const {supplies,candidates}=await mod('provisions'),{dot,sub,shift}=await mod('forge');
    const {createGrid}=await mod('grid'),T=await import('./shrine/vendor/three.module.min.js');
    let giant;
    if(B.bell){
     const {colossus}=await mod(B.thresher?'thresher-rig':'colossus');
     const U=value=>({value}),vec=()=>U(new T.Vector3());
     giant=colossus({actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
      u:{sea:U(0),beacon:U(0),hit:U(0),flame:vec(),spell:vec(),energy:vec()}});
    }
    const tactical=B.bell?(await mod(B.thresher?'thresher-director':'bell-director')).bellView:D.tactical;
    const profile={...createProfile(),party,roster:party};
    const keys=[...candidates.flatMap(({id})=>['move-'+id,'art-'+id]),...supplies.map(v=>'use-'+v.id),...jobs.flatMap(j=>j.skills.filter(s=>s.type==='active').map(s=>s.id)),'move','jump','strike','bash','lightning','ember','frost','lantern','parry','counter','dodge','beacon'];
    const frames=[];
    let s=rules.start(profile),undo=false;
    for(const input of commands.split(' ')){
     const [action,tile]=input.split('.');
     const mode=action==='end'?'':action;
     const choices=mode?rules.targets(s,mode):{},end=rules.preview(s,'end');
     const actions=Object.fromEntries(keys.map(k=>[k,Object.keys(rules.targets(s,k)).length>0]));
     const review=tile?rules.preview(s,mode,tile):null;
     const vm={s,profile,chapter:chapter(id),objective:rules.objective(s)||chapter(id).brief,actions,actionLabel:rules.actionLabel(s),
      canUndo:undo,warning:rules.threat(s),weather:rules.weather(s),risk:end?.risk??0,allyRisk:end?.allyRisk||[],
      choices,mode,targetCount:Object.keys(choices).length,status:'',selected:'',review:null};
     frames.push({vm,tile,review,input});
     const result=rules.issue(s,action,tile);
     if(!result)throw new Error('Rejected '+id+' '+input+' turn '+s.turn);
     s=result.state;undo=action==='move'||action==='jump'||action.startsWith('move-');
    }
    if(s.result!=='win')throw new Error(id+' was not cleared');
    const HUD=createHUD(document.querySelector('#hud'),()=>{});
    document.querySelector('#veil').hidden=true;
    document.body.classList.toggle('winter',B.winter);
    HUD.update(frames[0].vm);await document.fonts.ready;
    window.audit=()=>{
     const w=innerWidth,h=innerHeight;
     let samples=0,targetCount=0,commands=0,unitCount=0,minClearance=Infinity,worst=null,project;
     const grid=createGrid({hidden:new T.Group(),gl:{domElement:{clientWidth:w}},project:p=>project(p)});
     const issues={},insets=new Set();
     const report=(reason,what,cmd,px,py,angle,zoom)=>{
      const key=reason+' at '+(zoom>1?'zoom':angle?'orbit':'rest');
      const row=issues[key]??={count:0,samples:[]};row.count++;
      if(row.samples.length<3)row.samples.push([what,cmd,Math.round(px),Math.round(py),angle,zoom]);
     };
     const controls=cmd=>{
      for(const button of document.querySelectorAll('#hud button:enabled')){
       const box=button.getBoundingClientRect();
       if(!box.width||!box.height)continue;
       commands++;
       const x=box.x+box.width*.5,y=box.y+box.height*.5;
       if(!button.contains(document.elementFromPoint(x,y)))report('control',button.dataset.do+' '+button.dataset.value,cmd,x,y,0,1);
      }
     };
     for(const {vm,tile,review,input} of frames){
      HUD.update(vm);
      const safe=HUD.insets();
      insets.add([safe.top,safe.bottom,safe.left,safe.right].join('/'));
      const ally=vm.s.allies.find(a=>a.hp&&vm.mode.endsWith('-'+a.id));
      const actor=ally?.at||vm.s.at;
      const center=key=>[B.cell(key).x,Math.max(D.floorAt(vm.s,key),D.tide(vm.s))+.046,B.cell(key).z];
      const cam=D.resetView(w,h);
      if(giant){
       giant.update({time:2.4,parts:Object.fromEntries(vm.s.foes.map(u=>[u.id,u]))});
       giant.root.updateMatrixWorld(true);
      }
      controls(input);
      for(const [a,zoom] of [[0,1],[1,1],[2,1],[4,1],[-1,1],[-2,1],[0,1.32],[2,1.32],[4,1.32]]){
       const v=tactical({...cam,yaw:cam.yaw+a*Math.PI*.25,zoom},w,h,safe,actor);
       const {right,up,toward}=D.axes(v.yaw,v.pitch);
       // Orthographic CSS pixels and near-to-far depth as in lacquer.mjs.
       project=p=>{
        const delta=sub(p,v.look);
        return [w*.5+dot(right,delta)*w/v.span,h*.5-dot(up,delta)*w/v.span,-dot(toward,delta)];
       };
       function check(p,what,kind){
        samples++;
        const [x,y]=project(p);
        if(kind==='target'){
         for(const [px,py] of [[x,y],[Math.round(x),Math.round(y)]]){
          const hit=grid.pick(vm,px,py,v,false,giant);
          if(hit?.id!==what)report('tap',what+' → '+hit?.id,input,px,py,a,zoom);
         }
        }
        const clearance=Math.min(x-safe.left,w-safe.right-x,y-safe.top,h-safe.bottom-y);
        if(zoom===1&&kind!=='head'&&clearance<minClearance){
         minClearance=clearance;worst=[what,input,x,y,a,zoom];
        }
        if(!document.elementFromPoint(x,y)?.matches('#shrine'))report(kind,what,input,x,y,a,zoom);
       }
       if(zoom===1){
        for(const target of Object.keys(vm.choices)){check(center(target),target,'target');targetCount++}
        for(const unit of D.people(vm.s)){
         if(!unit.hp||!vm.choices[unit.at])continue;
         const part=giant&&vm.s.foes.some(u=>u.id===unit.id);
         const anchors=part?[giant.anchor(unit.id)]:[shift(D.place(vm.s,unit.at),0,unit.id==='thorn'?.55:.75)];
         if(part&&unit.id==='halo')anchors.push(giant.anchor('face'));
         for(const p of anchors){
          const [x,y]=project(p);
          const hit=grid.pick(vm,x,y,v,false,giant);
          unitCount++;
          if(hit?.id!==unit.at||part&&hit?.part!==unit.id)
           report('unit',unit.id+' → '+hit?.id,input,x,y,a,zoom);
         }
        }
       }
       const actorPosition=center(actor);
       check(actorPosition,actor,'actor');
       check([actorPosition[0],actorPosition[1]+1.25,actorPosition[2]],actor,'head');
       if(!a&&zoom===1&&review){
        HUD.update({...vm,review,selected:tile});
        check(center(tile),tile,'review');
        controls('review '+input);HUD.update(vm);
       }
      }
     }
     return {w,h,id,actions:frames.length,samples,commands,targetCount,unitCount,minClearance,worst,issues,insets:[...insets]};
    };
   },{id,commands,party});
   for(const [width,height]of selected){
    await page.setViewportSize({width,height});
    await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height]);
    const r=await page.evaluate(()=>window.audit());
    console.log(id,width,r.targetCount,'targets',Math.round(r.minClearance),'px',Object.entries(r.issues).map(([k,v])=>k+' '+v.count).join(', '));
    results.push(r);
   }
   assert.deepEqual(errors,[]);
  }
  assert.ok(results.length);
  if(process.env.QA_REPORT)fs.writeFileSync(process.env.QA_REPORT,JSON.stringify(results,null,2));
  for(const key of ['actions','samples','commands','targetCount','unitCount'])console.log(key,results.reduce((a,r)=>a+r[key],0));
  const failures=results.filter(r=>Object.keys(r.issues).length);
  assert.equal(failures.length,0,'Camera/UI or input failures on '+failures.map(r=>r.id+'-'+r.w).join(', '));
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
