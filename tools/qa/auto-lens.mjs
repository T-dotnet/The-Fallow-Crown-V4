// Replay V1 Auto without a browser or GPU. Defaults to Ford and Glassfen.
// node tools/qa/auto-lens.mjs --all [--fast] [--party=archer,mage]
// Each worker imports the same immutable board, rules and directors used in play.
import assert from 'node:assert/strict';
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';

const load=file=>import('../../dist/shrine/'+file+'.mjs');
const sizes=[[1440,810,104,68,99,144],[1055,979,56,88,88,145],[390,844,0,0,144,196]];
const peaks=['peakZoom','peakRotation','peakPitch','peakSpeed','peakPanStep','peakPan'];
if(isMainThread){
 const args=process.argv.slice(2),all=args.includes('--all'),fast=args.includes('--fast');
 const party=args.find(a=>a.startsWith('--party='))?.slice(8).split(',')||[];
 const selected=args.filter(a=>!a.startsWith('--'));
 assert.ok(args.every(a=>selected.includes(a)||['--all','--fast'].includes(a)||a.startsWith('--party=')),'Unknown option');
 assert.ok(!all||!selected.length,'Use --all or specific encounters');
 const ids=all?['glassfen',...(await load('road-board')).roadIds,'bell',...(await load('winter-index')).winterChapters]:
  selected.length?selected:['ford','glassfen'];
 if(all)assert.equal(new Set(ids).size,18);
 const results=[];
 for(const id of ids){
  const summary=await new Promise((resolve,reject)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{id,fast,party}});
   w.once('message',resolve);w.once('error',reject);w.once('exit',code=>{if(code)reject(Error(id+' exited with '+code))});
  });
  results.push(summary);
  console.log(JSON.stringify(summary));
 }
 if(all){
  const total={id:'all',fast,party,wins:results.filter(r=>r.result==='win').length,battles:results.length};
  for(const k of ['orders','events','frames','zooms','contacts','idle','clips','jumps','outliers'])
   total[k]=results.reduce((sum,r)=>sum+r[k],0);
  for(const k of peaks)total[k]=Math.max(...results.map(r=>r[k]));
  total.minMargin=Math.min(...results.map(r=>r.minMargin));
  total.actors=[...new Set(results.flatMap(r=>r.actors))];
  console.log(JSON.stringify(total));
 }
 if(results.some(r=>r.result!=='win'||r.clips||r.jumps||r.outliers))process.exitCode=1;
}else{
 const {id,fast,party}=workerData;
 globalThis.location={search:'?battle='+id};
 const D=await load('director'),B=await load('board'),{start,issue,targets}=await load('encounter');
 assert.equal(B.mapId,id,'Unknown encounter '+id);
 const {autoOrder}=await load('autoplay'),{createProfile}=await load('jobs');
 const {battleSeconds,sampleAction}=await load('timing'),{dot,sub}=await load('forge');
 const {animate}=await load('motion'),{soldier}=await load('figures');
 const T=await import('../../dist/shrine/vendor/three.module.min.js');
 const U=value=>({value}),vec=()=>U(new T.Vector3());
 const art={actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
  u:{sea:U(0),beacon:U(0),hit:U(0),flame:vec(),spell:vec(),energy:vec()}};
 const alt=B.bell?await load(B.thresher?'thresher-director':'bell-director'):null;
 const giant=alt?(await load(B.thresher?'thresher-rig':'colossus')).colossus(art):null;
 let s=start({...createProfile(),party,roster:party}),heads=D.headings(),clock=0;
 assert.deepEqual(s.allies.map(a=>a.id),party);
 const units={mara:soldier('mara',art)};
 if(!giant)Object.assign(units,{mire:soldier('mire',art),extra:soldier('extra',art),thorn:(await load('thorn')).thornback(art)});
 for(const ally of party)units[ally]=(await load('companions')).recruit(ally,art);
 const lenses=sizes.map(([w,h,left,right,top,bottom])=>{
  const wide=(alt?.bellView||D.tactical)(D.resetView(w,h),w,h,{left,right,top,bottom},s.at);
  // At reset zoom there is no selection tracking or handoff between actors.
  assert.ok(!wide.tracking);
  return {w,h,wide,last:wide};
 });
 const actors=new Set(),options={auto:true,fast};
 const report={id,fast,party,sizes:sizes.map(([w,h])=>[w,h]),orders:0,events:0,frames:0,zooms:0,contacts:0,idle:0,
  peakZoom:1,peakRotation:0,peakPitch:0,peakSpeed:0,peakPanStep:0,peakPan:0,minMargin:1,clips:0,jumps:0,outliers:0};
 const fail=(key,where)=>{report[key]++;report.first??=where()};
 const world=new T.Vector3();
 function frame(e,t,time,subjects,decisive,probe=false){
  const poses=D.samplePose(s,e,t,heads);
  if(giant){
   const active=e&&t>=.458?e.frame:s;
   const action=e?{...e,kind:e.attack||e.kind,broken:e.defeated,target:D.place(s,e.origin?e.from:e.to)}:null;
   giant.update({time,parts:Object.fromEntries(active.foes.map(v=>[v.id,v])),event:action,t,reduce:false});
   giant.root.updateMatrixWorld(true);
  }
  // Project animated joints, including recoil, falls and the two bosses' moving parts.
  const points=[];
  for(const who of subjects){
   const a=units[who],pose=poses[who];
   const contact=e?.damage?.some(d=>d.id===who&&d.amount>0&&t===(e.kind==='counter'&&who===e.attacker?.61:.46));
   if(!a){
    assert.ok(giant&&s.foes.some(v=>v.id===who),id+' missing actor '+who);
    points.push([who,giant.anchor(who),contact]);
    continue;
   }
   a.root.position.set(...pose.pos);a.root.rotation.y=pose.yaw;
   animate(a,time,e,t,{...pose,reduce:false});
   const center=a.torso||a.body;
   points.push([who,center.localToWorld(world.set(0,a.torso?.19:0,0)).toArray(),contact]);
   points.push([who+'.head',a.neck.localToWorld(world.set(0,.08,0)).toArray(),false]);
  }
  let gain=1;
  for(const lens of lenses){
   const {w,h,last,wide}=lens,ratio=w/h;
   const args=[wide,s,e,poses,t,ratio,1,false,options];
   const view=alt?alt.bellScene(giant,...args):D.cinematic(...args);
   const where=()=>({order:report.orders,event:report.events,kind:e?.kind||'idle',actor:e?.actor,from:e?.from,to:e?.to,w,h,t});
   if(![...view.look,view.span,view.yaw,view.pitch].every(Number.isFinite)||view.span<=0)
    assert.fail('Non-finite camera '+JSON.stringify(where()));
   const {up,right}=D.axes(view.yaw,view.pitch);
   const pan=base=>{
    const delta=sub(view.look,base.look);
    return Math.hypot(dot(delta,right),dot(delta,up))*w/view.span;
   };
   const zoom=wide.span/view.span,yaw=Math.abs(D.angle(wide.yaw,view.yaw,1)-wide.yaw)*180/Math.PI;
   const pitch=Math.abs(view.pitch-wide.pitch)*180/Math.PI,offset=pan(wide);
   gain=Math.max(gain,zoom);
   report.peakZoom=Math.max(report.peakZoom,zoom);
   report.peakRotation=Math.max(report.peakRotation,yaw);
   report.peakPitch=Math.max(report.peakPitch,pitch);
   report.peakPan=Math.max(report.peakPan,offset);
   if(!probe){
    const speed=Math.abs(view.span/last.span-1)*100,step=pan(last);
    if(speed>report.peakSpeed){report.peakSpeed=speed;report.fastestZoom=where()}
    if(step>report.peakPanStep){report.peakPanStep=step;report.fastestPan=where()}
    // Percent change in span and screen-space displacement per 60 Hz tick.
    if(speed>2||step>.02*Math.min(w,h))fail('jumps',()=>({...where(),speed,step}));
    lens.last=view;
   }
   const fixed=!decisive||t===0||t===1;
   if(yaw>1e-7||pitch>1e-7||zoom<1-1e-7||zoom>(fast?1.0812:1.14)+1e-7||
      fixed&&(Math.abs(zoom-1)>1e-7||offset>1e-6))
    fail('outliers',()=>({...where(),zoom,yaw,pitch,offset}));
   for(const [who,point,contact] of points){
    const rel=sub(point,view.look),x=.5+dot(right,rel)/view.span,y=.5-dot(up,rel)*ratio/view.span;
    const margin=Math.min(x,1-x,y,1-y);
    if(!Number.isFinite(margin))assert.fail('Non-finite subject '+who+' '+JSON.stringify(where()));
    if(contact)report.contacts++;
    if(margin<report.minMargin){report.minMargin=margin;report.closest={...where(),who,x,y}}
    if(margin<0)fail('clips',()=>({...where(),who,x,y,contact}));
   }
   if(!e)report.idle++;
   else if(!probe)report.frames++;
  }
  return gain;
 }
 function play(e){
  report.events++;
  const active=[e.actor,e.attacker,e.part].filter(who=>who&&Object.hasOwn(heads,who));
  for(const who of active)actors.add(who);
  const subjects=new Set([...active,...e.hits,...e.defeated,...(e.damage||[]).map(d=>d.id)]);
  const decisive=e.frame.result==='win'||e.defeated.length>0||e.kind==='beacon';
  const seconds=battleSeconds(e,D.timeFor(e),{fast}),clip={seconds,progress:0,start:0};
  const contacts=new Set((e.damage||[]).filter(d=>d.amount>0).map(d=>e.kind==='counter'&&d.id===e.attacker?.61:.46));
  let peak=1,n=0;
  // Take exact impact probes between display ticks, without altering speed measurements.
  do{
   const t=sampleAction(clip,n++*1000/60);
   for(const hit of contacts)if(hit<=t){
    if(hit<t)frame(e,hit,clock+seconds*hit,subjects,decisive,true);
    contacts.delete(hit);
   }
   peak=Math.max(peak,frame(e,t,clock+seconds*t,subjects,decisive));
  }while(clip.progress<1);
  if(peak>1.01)report.zooms++;
  clock+=(n-1)/60;
  heads=D.direction(e,heads);s=e.frame;
 }
 // Mirror main.mjs's visible Auto guard and order cap. Check the stationary
 // tactical camera between commands as well as both ends of each clip.
 const idle=()=>frame(null,1,clock,['mara',...party],false);
 while(!s.result&&report.orders<360){
  idle();clock+=report.orders?(fast?.22:.51):.5;idle();
  const order=autoOrder(s);
  if(!order||order.id.startsWith('use-')||order.id!=='end'&&!Object.hasOwn(targets(s,order.id),order.tile)){
   report.stalled={turn:s.turn,at:s.at,order};break;
  }
  report.orders++;
  const response=issue(s,order.id,order.tile);
  assert.ok(response,id+' rejected '+JSON.stringify(order));
  for(const e of response.events)play(e);
  s=response.state;
 }
 idle();
 report.result=s.result||'stalled';report.turns=s.turn;report.actors=[...actors];
 parentPort.postMessage(report);
}
