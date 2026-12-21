// node tools/qa/company-auto-lens.mjs  (Node 22.15+)
// Use --v3 or --v4 for the corresponding lens, --touch for both phone
// orientations and --manual for player input. Both default to desktop and portrait.
// Replay the real controller at 60 Hz. A worker is a fresh page, with its
// own immutable survey and an in-memory copy of the preceding journal.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';

const fourth=process.argv.includes('--v4');
const third=fourth||process.argv.includes('--v3'),manual=process.argv.includes('--manual');
const touch=process.argv.includes('--touch')||manual&&!third;
const sizes=touch?[[390,844],[844,390]]:third?[[1440,900],[390,844]]:[[1440,900],[1055,979],[390,844]];
const hz=60;
const round=n=>Math.round(n*1e6)/1e6;

function page(data){
 return new Promise((resolve,reject)=>{
  const child=new Worker(new URL(import.meta.url),{workerData:data,argv:process.argv.slice(2)});
  child.once('message',resolve);
  child.once('error',reject);
  child.once('exit',code=>reject(Error('No replay report, exit '+code)));
 });
}

async function campaign(){
 if(fourth)globalThis.document={documentElement:{dataset:{illumination:'v4'}}};
 const {battleIds,travel}=await import('../../dist/v2/acts/profile.mjs');
 const {ids}=await import('../../dist/varda/maps.mjs');
 const {route:destination}=await import('../../dist/v3/routes.mjs');
 const edition=third?'3':'2';
 const routes=[
  ...battleIds.map(id=>({edition,id,path:destination(travel(id).battle,third)})),
  {edition,id:'choir',path:destination('/v2/',third)},
  ...(third?['3']:['1','2']).flatMap(edition=>ids.map(id=>({edition,id,
   path:destination('/varda/?v='+edition+'&screen=battle&battle='+id,third)})))
 ];
 assert.equal(routes.length,third?29:39);
 const totals={routes:0,runs:0,frames:0,events:0,pushes:0,peakZoom:1,peakRotation:0,peakStepPct:0,errors:[]};
 let journal=[];
 for(const route of routes){
  const samples=[];
  let next;
  for(const size of sizes){
   try{
    const {report,entries}=await page({route,size,journal});
    next??=entries;
    if(samples.length)assert.deepEqual(report.orders,samples[0].orders,'Viewport changed Auto choices');
    samples.push(report);
    totals.runs++;
    for(const k of ['frames','events','pushes'])totals[k]+=report[k];
    for(const k of ['peakZoom','peakRotation','peakStepPct'])totals[k]=Math.max(totals[k],report[k]);
   }catch(e){
    const error='V'+(fourth?'4':route.edition)+' '+route.id+' '+size.join('x')+' '+e.message;
    totals.errors.push(error);
    console.error(error);
   }
  }
  if(!samples.length)continue;
  journal=next;
  const {orders,events,types,result,rounds}=samples[0];
  const views=samples.map(({orders,events,types,result,rounds,...metrics})=>metrics);
  console.log(JSON.stringify({...route,orders,events,types,result,rounds,views}));
  totals.routes++;
 }
 console.log(JSON.stringify(totals));
 if(totals.errors.length)process.exitCode=1;
}

async function replay({route,size,journal}){
 const {edition,path,id}=route,[w,h]=size;
 const store=new Map(journal);
 const location=new URL(path,'https://game.invalid');
 const encounter=path.includes('/varda/')?'varda':id==='glassfen'?'glassfen':id==='choir'?undefined:'campaign';
 const phone=touch||third&&w===390;
 const report={size:size.join('x'),frames:0,events:0,pushes:0,peakZoom:1,peakRotation:0,peakStepPct:0,orders:[],types:{}};
 let vm,send,tick,base,last,event,pushed,sampled,frame=0;
 const framing={cuts:0,actions:0,hits:0,out:0,maxOffset:0,worst:null};
 const now=()=>1000+frame*1000/hz;
 const node={hidden:true,clientWidth:w,clientHeight:h,dataset:{},append(){},setAttribute(){},addEventListener(){},closest(){return node}};
 const document=node.ownerDocument={
  defaultView:globalThis,querySelector:()=>node,fonts:{ready:Promise.resolve()},
  createElement:()=>node,documentElement:{dataset:{encounter,terrain:'2',edition:'v'+edition,campaign:String(third)}},body:{dataset:{}},addEventListener(){}
 };
 if(fourth)document.documentElement.dataset.illumination='v4';
 Object.assign(globalThis,{
  matchMedia:q=>({matches:phone&&q==='(pointer:coarse)',addEventListener(){},removeEventListener(){}}),
  document,location,window:globalThis,addEventListener(){},requestAnimationFrame:fn=>{tick=fn},
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  createHud(command){
   send=command;
   // There is no DOM layout. frameCourt supplies its built-in HUD insets.
   return {render:value=>{vm=value},bounds(){},busy(){},auto(){},phoneCommand(){return false},place(){},paper:{open:false},overlay(){}};
  },
  world:{resize(){},draw,art:{u:{sea:{value:0}}},summonView(s,e,t,r,v){assert.ok(third||manual,'Auto used a summon close-up');return v}},
  recordOrder(order){report.orders.push(order?.id+(order?.tile?'@'+order.tile:''))}
 });
 Object.defineProperty(performance,'now',{value:now});
 // Preserve scene.mainView, the actionView dispatch, timing, motion and
 // journal writes. The planner wrapper observes orders without editing them.
 registerHooks({load(url,context,next){
  const source=url.endsWith('/varda/main.mjs')?
   "import {openCampaign} from './save.mjs';export const ctx=openCampaign(location.search);ctx.loader={step(){},fail:console.error}":
   url.endsWith('/hud.mjs')?'export const createHud=globalThis.createHud':
   url.endsWith('/scene.mjs')?"export {mainView} from './scene.mjs?camera';export const makeScene=()=>globalThis.world":
   url.endsWith(encounter==='varda'?'/varda/auto.mjs':'/v2/autoplay.mjs')?
    `import {autoOrder as choose} from '${url}?planner';export function autoOrder(...args){const q=choose(...args);globalThis.recordOrder(q);return q}`:null;
  return source?{format:'module',source,shortCircuit:true}:next(url,context);
 }});
 const pose=({look,span,pitch,yaw})=>({look,span,pitch,yaw});
 const samePose=(a,b)=>a.span===b.span&&a.yaw===b.yaw&&a.pitch===b.pitch&&a.look.every((v,i)=>v===b.look[i]);
 if(third)report.focus={close:0,holds:0,transfers:0};
 function draw({clip,view}){
  if(!base){
   if(third)assert.ok(view.focusBand?.wide,'The battle should open with Gentle');
   if(fourth)assert.ok(view.focusBand.tilt>0,'V4 should open on the tilted board');
   base=last=view;return;
  }
  report.frames++;
  const zoom=base.span/view.span;
  const rotation=Math.max(Math.abs(view.yaw-base.yaw),Math.abs(view.pitch-base.pitch))*180/Math.PI;
  report.peakZoom=Math.max(report.peakZoom,zoom);
  report.peakRotation=Math.max(report.peakRotation,rotation);
  report.peakStepPct=Math.max(report.peakStepPct,Math.abs(view.span/last.span-1)*100);
  if(third&&zoom>1.65){
   const band=view.focusBand;
   const name=(event?.kind||'pause')+' to '+(clip?.event.kind||'pause');
   assert.ok(band&&!band.wide&&band.radius>0,'Lost the close-up lens at '+name);
   report.focus.close++;
   if(!clip)report.focus.holds++;
   // The optical plane may differ during a cut. A stationary camera
   // must start its next order at the preceding depth and aperture.
   if(event!==clip?.event&&samePose(view,last)){
    assert.deepEqual(band.prior||band.plane,last.focusBand.plane,'Focus snapped at '+name);
    assert.equal(band.radius,last.focusBand.radius,'Aperture changed at '+name);
    report.focus.transfers++;
   }
  }
  last=view;
  assert.ok(view.look.every(Number.isFinite)&&Number.isFinite(zoom+rotation)&&view.span>0);
  if(!phone&&edition==='1')assert.ok(zoom>=1-1e-9&&zoom<=1.140001&&rotation===0,'Invalid camera '+JSON.stringify(view));
  if(event!==clip?.event){
   event=clip?.event;pushed=false;sampled=false;
   if(event){
    framing.actions++;
    const key=event.order||event.kind;
    report.events++;
    report.types[key]=(report.types[key]||0)+1;
   }
  }
  if(phone){
   if(!event){
    if(!vm.auto)assert.deepEqual(pose(view),pose(base),'A manual cut persisted into a choice');
    return;
   }
   if(!pushed){
    if(zoom>1){report.pushes++}
    if((!framing.prior||!samePose(framing.prior,view))&&!samePose(view,base))framing.cuts++;
    framing.prior=view;
    pushed=true;
   }else if(!['vesna','oath','harvest','deluge','charge','decree'].includes(event.order))
    assert.deepEqual(pose(view),pose(framing.prior),'Camera moved during a shot for '+event.kind);
   if(sampled||clip.progress<.45||['win','loss','tide','interrupt'].includes(event.kind))return;
   sampled=true;
   for(const hit of event.hits||[]){
    const id=hit.at||vm.state.units.find(u=>u.id===hit.id)?.at;
    if(!id||!cell(id)||['heart','halo','hammer','censer'].includes(hit.id))continue;
    const feet=[...point(id)];feet[1]+=.78;
    const [x,y]=screenPoint(feet,view,w,h);
    const offset=Math.max(Math.abs(x/w-.5),Math.abs(y/h-.5));
    if(offset>framing.maxOffset){framing.maxOffset=offset;framing.worst=[event.kind,hit.id,id,Math.round(x),Math.round(y)]}
    if(x<7||x>w-7||y<25||y>h-64)framing.out++;
    framing.hits++;
   }
   return;
  }
  if(edition!=='1'){
   if(event&&!pushed&&zoom>1){report.pushes++;pushed=true}
  }else if(view!==base&&zoom===1){
   assert.ok(view.look.every((x,i)=>x===base.look[i]),'Pan without a beat');
  }else if(zoom!==1){
   assert.ok(event&&(event.order==='beacon'||event.hits.some(hit=>hit.dead)),'Unexpected push on '+event?.kind);
   if(!pushed){report.pushes++;pushed=true}
  }
 }
 const {mapId,cell,point,board,rules}=await import('../../dist/v2/edition.mjs');
 const {screenPoint}=await import('../../dist/v2/framing.mjs');
 assert.equal(mapId,id);
 await import('../../dist/v2/main.mjs');
 await new Promise(resolve=>setImmediate(resolve));
 assert.ok(tick&&base&&vm?.cinema&&!vm.fast&&!vm.reduce,'Controller did not start at normal speed');
 const bag=structuredClone(vm.state.bag);
 if(manual){
  const {autoOrder}=await (encounter==='varda'?import('../../dist/varda/auto.mjs'):import('../../dist/v2/autoplay.mjs'));
  while(!vm.state.result&&report.orders.length<360){
   const old=vm.state;
   const q=autoOrder(old,rules,board);
   assert.ok(q,'Planner produced no manual order');
   send(q.id,q.id==='select'?q.tile:undefined);
   if(q.tile&&!vm.pending&&!vm.busy&&q.id!=='select')send('tile',q.tile);
   if(vm.pending)send('confirm');
   assert.ok(vm.busy||vm.state!==old,'Failed manual '+JSON.stringify(q)+' '+vm.message);
   do{frame++;tick(now())}while(vm.busy&&frame<1800*hz);
   assert.ok(frame<1800*hz);
  }
 }else{
  await send('auto');
  while(vm.auto&&frame<1800*hz){
   frame++;
   tick(now());
  }
 }
 if(phone){
  delete framing.prior;
  assert.equal(framing.out,0,'Hit missed the phone shot '+JSON.stringify(framing.worst));
  assert.ok(framing.cuts>0);
  report.framing=framing;
 }
 assert.equal(vm.state.result,'win','Auto stopped after '+report.orders.length+' orders, '+vm.message);
 assert.ok(!vm.auto&&!vm.busy&&!vm.saveWarning&&report.orders.length&&report.events);
 assert.deepEqual(vm.state.bag,bag);
 assert.deepEqual(pose(last),pose(base),'Camera failed to settle');
 if(third){
  assert.ok(last.focusBand?.wide,'Gentle did not return to the board');
  if(!manual&&id==='glassfen')assert.ok(report.focus.holds&&report.focus.transfers,'No held close-up exercised');
 }
 if(id==='choir')assert.equal(vm.state.bells.length,2);
 if(id==='lastkey')assert.equal(vm.state.units.filter(u=>u.safe).length,2);
 report.result=vm.state.result;
 report.rounds=vm.state.round;
 report.seconds=round(frame/hz);
 report.span=round(base.span);
 for(const k of ['peakZoom','peakRotation','peakStepPct'])report[k]=round(report[k]);
 return {report,entries:[...store]};
}

if(isMainThread)await campaign();
else parentPort.postMessage(await replay(workerData));
