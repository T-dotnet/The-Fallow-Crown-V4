// node tools/qa/v1-phone-lens.mjs [--all | ford bell ...] [--fast | --normal] [--party=archer,mage]
// A single worker per board, sequentially. Manual and Auto see the same legal
// orders, animated joints and 60 Hz display clock. No renderer or WebGL.
// 'centered' means the middle half of the cinematic safe rectangle along
// both axes. 'before' is the same joint projected through the tactical lens.
import assert from 'node:assert/strict';
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';

const load=name=>import('../../dist/shrine/'+name+'.mjs');
const hz=60;
const sizes=[[390,844,0,0,144,196],[844,390,80,56,78,113]]; // V1 HUD, see v1-camera-motion
const sum=['frames','idle','exits','featured','rebounds','outliers','clips','covered','panFrames',
 'cuts','entryCuts','runnerCuts','otherCuts','drifts','excessCuts','sightlines','blockedTorso','blockedHead','blockedBoth'];
const peaks=['maxZoom','maxYaw','maxPitch','maxPan','maxStep','maxScaleStep','maxRelease','maxIdleOffset','maxReframes'];
const probes=['hit','move','landing','stride'];
const counts=['total','centered','before','middleThird','safe','tactical','visible','heads','headVisible','headSafe',
 'blockedTorso','blockedHead','blockedBoth'];
const key=({size,auto,fast})=>[size,auto?'Auto':'Manual',fast?'Fast':'Regular'].join(' ');
const fresh=()=>Object.fromEntries([
 ...sum.map(k=>[k,0]),...peaks.map(k=>[k,0]),
 ...probes.map(k=>[k,Object.fromEntries(counts.map(k=>[k,0]))])
]);
function record(total,r){
 for(const k of sum)total[k]+=r[k];
 for(const k of peaks)total[k]=Math.max(total[k],r[k]);
 for(const k of probes)for(const m of counts)total[k][m]+=r[k][m];
}
if(isMainThread){
 const args=process.argv.slice(2),ids=args.filter(a=>!a.startsWith('--'));
 const party=args.find(a=>a.startsWith('--party='))?.slice(8).split(',')||[];
 const speeds=args.includes('--fast')?[true]:args.includes('--normal')?[false]:[false,true];
 assert.ok(!ids.length||!args.includes('--all'),'Use --all or named boards');
 assert.ok(!args.includes('--fast')||!args.includes('--normal'));
 assert.ok(args.every(a=>ids.includes(a)||['--all','--fast','--normal'].includes(a)||a.startsWith('--party=')));
 if(!ids.length){
  ids.push('glassfen',...(await load('road-board')).roadIds,'bell',...(await load('winter-index')).winterChapters);
  assert.equal(new Set(ids).size,18);
 }
 const totals={},report={boards:ids.length,party,wins:0,orders:0,events:0,runs:0,totals};
 for(const id of ids){
  const row=await new Promise((resolve,reject)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{id,party,speeds}});
   w.once('message',resolve);w.once('error',reject);w.once('exit',code=>reject(Error(id+' exited '+code)));
  });
  console.log(JSON.stringify(row));
  report.wins+=+(row.result==='win');
  report.orders+=row.orders;report.events+=row.events;
  for(const [k,r] of Object.entries(row.lenses)){
   record(totals[k]??=fresh(),r);report.runs++;
  }
 }
 console.log(JSON.stringify(report));
 if(report.wins!==report.boards||Object.values(totals).some(r=>r.outliers||r.rebounds||r.clips||r.covered||r.blockedBoth||
    r.drifts||r.excessCuts||!r.exits||!r.entryCuts))process.exitCode=1;
}else{
 const {id,party,speeds}=workerData;
 globalThis.location={search:'?battle='+id};
 const D=await load('director'),B=await load('board'),{start,issue,targets}=await load('encounter');
 const {autoOrder}=await load('autoplay'),{createProfile,reward,equip}=await load('jobs');
 const {battleSeconds,sampleAction}=await load('timing'),{dot,sub,smooth}=await load('forge');
 const {makeActionFocus,passingRoom}=await load('action-focus');
 const {animate}=await load('motion'),{soldier}=await load('figures');
 const T=await import('../../dist/shrine/vendor/three.module.min.js');
 assert.equal(B.mapId,id);
 const U=value=>({value}),vec=()=>U(new T.Vector3());
 const art={actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
  u:{sea:U(0),beacon:U(0),hit:U(0),flame:vec(),spell:vec(),energy:vec()}};
 const alt=B.bell?await load(B.thresher?'thresher-director':'bell-director'):null;
 const giant=alt?(await load(B.thresher?'thresher-rig':'colossus')).colossus(art):null;
 const units={mara:soldier('mara',art)};
 if(!giant)Object.assign(units,{mire:soldier('mire',art),extra:soldier('extra',art),thorn:(await load('thorn')).thornback(art)});
 for(const ally of party)units[ally]=(await load('companions')).recruit(ally,art);
 const oath=(await load('oath')).makeOath(art),vesna=(await load('vesna')).makeVesna(art,units,giant);
 const world=new T.Vector3();
 const ray=new T.Raycaster();
 // Orthographic sightlines. Tile cores are solid to the surveyed floor.
 // Check an intervening fighter against its animated rig, not its tile.
 // These diagnostics omit scenery, spell effects and costume attachments.
 function blocking(point,who,view,axes,poses,e,poseRig){
  const {right,up,toward}=axes;
  const [x,y,z]=point,[dx,dy,dz]=toward;
  for(const tile of B.field){
   if(tile.y<=y||tile.kind==='=')continue;
   const ax=(tile.x-.42-x)/dx,bx=(tile.x+.42-x)/dx;
   const az=(tile.z-.42-z)/dz,bz=(tile.z+.42-z)/dz;
   const entry=Math.max(.3,Math.min(ax,bx),Math.min(az,bz));
   if(entry<Math.min(Math.max(ax,bx),Math.max(az,bz),(tile.y-y)/dy))return 'floor '+tile.id;
  }
  const visible=m=>!m||m.visible&&visible(m.parent);
  for(const [id,pose] of Object.entries(poses)){
   if(id===who||!units[id]||pose.dead)continue;
   const rel=sub(pose.pos,point);
   if(dot(rel,toward)<-.4||Math.abs(dot(rel,right))>.7||dot(rel,up)>.25||dot(rel,up)<-2)continue;
   const occluding=dot(toward,sub(pose.pos,view.look))>Math.max(view.span*.52,1.45);
   if(view.span<5.24&&occluding&&e.actor!==id&&e.attacker!==id&&!e.hits.includes(id))continue;
   const rig=poseRig(id);
   rig.root.updateMatrixWorld(true);
   ray.ray.direction.set(-dx,-dy,-dz);
   ray.ray.origin.set(x+30*dx,y+30*dy,z+30*dz);ray.far=29.85;
   if(ray.intersectObject(rig.root,true).some(hit=>visible(hit.object)))return id;
  }
 }
 let s=start({...createProfile(),party,roster:party});
 assert.deepEqual(s.allies.map(a=>a.id),party);
 const orders=[];
 while(!s.result&&orders.length<360){
  const order=autoOrder(s);
  assert.ok(order&&!order.id.startsWith('use-')&&(order.id==='end'||Object.hasOwn(targets(s,order.id),order.tile)),id+' illegal order');
  const response=issue(s,order.id,order.tile);
  assert.ok(response?.events,id+' failed '+JSON.stringify(order));
  orders.push({order,s,...response});s=response.state;
 }
 const report={id,result:s.result,orders:orders.length,events:orders.reduce((n,o)=>n+o.events.length,0),lenses:{}};
 for(const fast of speeds)replay(orders,fast,report.lenses);
 if(id==='glassfen'){
  // The solo planner never casts these. Exercise both legal commands in
  // isolation, retaining their full storyboards only for the manual lens.
  report.summons={};
  for(const action of ['vesna','art-guard']){
   const founder=equip(reward(createProfile(),{kind:'win',boss:true}),'job','founder');
   const initial=start(action==='vesna'?founder:{...createProfile(),party:['guard'],roster:['guard']});
   const answer=issue(initial,action,initial.at);
   assert.ok(answer?.events.length);
   const checks=report.summons[action]={};
   for(const fast of speeds)replay([{order:{id:action},s:initial,...answer}],fast,checks,true);
   for(const [key,r] of Object.entries(checks)){
    assert.equal(r.outliers+r.rebounds+r.clips+r.covered+r.drifts+r.excessCuts,0,key+' '+action+' '+JSON.stringify(r.first));
    if(key.includes('Manual'))assert.ok(r.featured&&r.summonZoom>1,key+' lost '+action);
    else assert.equal(r.featured,0);
   }
  }
 }
 parentPort.postMessage(report);

 function replay(commands,fast,results,fixture=false){
  let tick=0,heads=D.headings(),s=commands[0].s,index=0,command;
  const lenses=sizes.flatMap(([w,h,left,right,top,bottom])=>[false,true].map(auto=>{
   const insets={left,right,top,bottom},cam=D.resetView(w,h);
   const wide=(alt?.bellView||D.tactical)(cam,w,h,insets,s.at);
   assert.ok(!wide.tracking);
   const stats=results[key({size:w+'x'+h,auto,fast})]=fresh();
   // The tray and header disappear while busy. Reserve room for the lower
   // caption/skip, safe edges and Auto Stop. A second count uses the full
   // tactical HUD rectangle so a stricter target stays visible in reports.
   const safe={left:w<h?24:52,right:w<h?24:52,top:auto?56:24,bottom:96};
   return {w,h,insets,safe,cam,auto,wide,stats,last:wide,focus:makeActionFocus(),reframes:0};
  }));
  function paint(clip,markers=[],exit=false,stop=false){
   const e=clip?.event,t=clip?.progress??1,time=tick++/hz;
   const poses=e?D.samplePose(s,e,t,heads):null;
   const cast=D.people(s),passing=passingRoom(e,poses,cast,B.cell);
   const active=e&&t>=.458?e.frame:s;
   if(giant&&e){
    giant.update({time,parts:Object.fromEntries(active.foes.map(v=>[v.id,v])),
     event:{...e,kind:e.attack||e.kind,broken:e.defeated,target:D.place(s,e.origin?e.from:e.to)},t,reduce:false});
    giant.root.updateMatrixWorld(true);
   }
   if(e&&D.walk(e.kind))markers.push({who:e.actor,kind:'stride'});
   const sampled=new Set();
   function poseRig(who){
    const a=units[who],pose=poses[who];
    if(sampled.has(who))return a;
    a.root.position.set(...pose.pos);a.root.rotation.y=pose.yaw;
    animate(a,time,e,t,{...pose,reduce:false});
    if(active.ice!==s.ice){
     const tile=D.people(s).find(u=>u.id===who).at;
     if(active.ice[tile]||s.ice[tile])
      a.root.position.y+=(D.place(active,tile)[1]-D.place(s,tile)[1])*smooth(.42,.55,t);
    }
    sampled.add(who);return a;
   }
   for(const m of markers){
    if(!units[m.who]){m.point=giant.anchor(m.who);continue}
    const a=poseRig(m.who);
    m.point=(a.torso||a.body).localToWorld(world.set(0,a.torso?.19:0,0)).toArray();
    m.head=a.neck.localToWorld(world.set(0,.08,0)).toArray();
   }
   for(const lens of lenses){
    const {w,h,insets,safe,cam,wide,stats:r,focus,last}=lens;
    const auto=lens.auto&&!stop,featured=!auto&&(e?.kind==='vesna'||e?.kind==='sanctuary'&&e.actor==='guard');
    // Same normal-play dispatch as theatre.draw. Both cinematic summons
    // bypass the phone cuts in manual play and reset any prior shot.
    const base=e?D.arrival(wide,s,e,t):wide;
    const where=()=>({id,command,order:index,kind:e?.kind||'idle',actor:e?.actor,t,from:e?.from,to:e?.to});
    const fail=(k,info)=>{r[k]++;r.first??={};r.first[k]??={...where(),...info}};
    if(featured){
     if(focus.live)focus.reset();
     const view=(e.kind==='vesna'?vesna:oath).camera(s,e,t,w/h,poses,wide);
     assert.ok(view.span>0&&[...view.look,view.span,view.yaw,view.pitch].every(Number.isFinite));
     r.summonZoom=Math.max(r.summonZoom||1,wide.span/view.span);
     r.featured++;lens.last=view;lens.event=e;continue;
    }
    const view=focus.follow(base,{
     time,width:w,height:h,insets,point:id=>B.cell(id)?D.place(s,id):null,
     party:!!s.allies?.length,units:cast,surfaces:B.field,anchor:giant?.anchor,event:e,auto,finished:!!s.result&&!e,passing
    });
    if(![...view.look,view.span,view.yaw,view.pitch].every(Number.isFinite)||view.span<=0)assert.fail(JSON.stringify(where()));
    const {right,up}=D.axes(view.yaw,view.pitch),ppu=w/view.span;
    const pan=other=>{
     const d=sub(view.look,other.look);
     return Math.hypot(dot(d,right),dot(d,up))*ppu;
    };
    const zoom=base.span/view.span,yaw=Math.abs(D.angle(base.yaw,view.yaw,1)-base.yaw),pitch=Math.abs(view.pitch-base.pitch),offset=pan(base);
    r.frames++;r.panFrames+=+(offset>1);
    r.maxZoom=Math.max(r.maxZoom,zoom);r.maxYaw=Math.max(r.maxYaw,yaw);r.maxPitch=Math.max(r.maxPitch,pitch);
    r.maxPan=Math.max(r.maxPan,offset);
    // Do not prescribe shot angles or magnification. Reject a frustum
    // narrower than a tile or so distant that the board is unreadable.
    if(Math.min(view.span,h*view.span/w)<1||view.span>base.span*2)fail('outliers',{zoom,yaw,pitch});
    const changed=Math.abs(view.span-last.span)>1e-7||Math.abs(view.pitch-last.pitch)>1e-7||
     Math.abs(view.yaw-last.yaw)>1e-7||Math.hypot(...sub(view.look,last.look))>1e-7;
    const same=lens.event===e;
    if(!same){lens.reframes=0;lens.lastCut=null}
    if(changed){
     r.cuts++;
     if(!same){
      if(e)r.entryCuts++;
     }else{
      const runner=e&&D.walk(e.kind);
      if(runner)r.runnerCuts++;else r.otherCuts++;
      r.maxReframes=Math.max(r.maxReframes,++lens.reframes);
      if(lens.lastCut===tick-1)fail('drifts',{offset,zoom});
      if(lens.reframes>(runner?2:0))fail('excessCuts',{offset,zoom});
     }
     lens.lastCut=tick;
    }
    lens.event=e;
    if(!e){
     r.idle++;
     if(!auto){
      const distance=Math.max(offset,Math.abs(zoom-1)*w);
      r.maxIdleOffset=Math.max(r.maxIdleOffset,distance);
      if(distance>.05||yaw>1e-7||pitch>1e-7)fail('rebounds',{offset,zoom,yaw,pitch});
     }
    }
    if(exit){
     r.exits++;
     if(!auto)r.maxRelease=Math.max(r.maxRelease,pan(last));
    }
    if(!s.result){
     r.maxStep=Math.max(r.maxStep,pan(last));
     r.maxScaleStep=Math.max(r.maxScaleStep,100*Math.abs(view.span/last.span-1));
    }
    lens.last=view;
    for(const {point,head,who,kind} of markers){
     const project=(v,{left,right:edge,top,bottom},p=point)=>{
      const {right,up}=D.axes(v.yaw,v.pitch);
      const rel=sub(p,v.look);
      const x=w*.5+dot(right,rel)*w/v.span,y=h*.5-dot(up,rel)*w/v.span;
      const distance=Math.max(Math.abs((x-left)/(w-left-edge)-.5),Math.abs((y-top)/(h-top-bottom)-.5));
      return {x,y,distance};
     };
     const {x,y,distance}=project(view,safe),before=project(base,safe).distance;
     assert.ok(Number.isFinite(distance));
     const count=r[kind],visible=x>=0&&x<=w&&y>=0&&y<=h;
     count.total++;count.safe+=+(distance<=.5);count.visible+=+visible;count.tactical+=+(project(view,insets).distance<=.5);
     count.centered+=+(distance<=.25);count.before+=+(before<=.25);count.middleThird+=+(distance<=1/6);
     if(head){
      const {x,y,distance}=project(view,safe,head);
      count.heads++;count.headVisible+=+(x>=0&&x<=w&&y>=0&&y<=h);count.headSafe+=+(distance<=.5);
      if(x<0||x>w||y<0||y>h)fail('clips',{who:who+'.head',probe:kind,x,y});
     }
     if(!count.worst||count.worst.distance<distance)count.worst={...where(),who,x,y,distance,before};
     if(!visible)fail('clips',{who,probe:kind,x,y});
     else if(distance>.5&&kind!=='stride')fail('covered',{who,probe:kind,x,y});
     if(kind!=='stride'){
      const axes=D.axes(view.yaw,view.pitch);
      const torso=blocking(point,who,view,axes,poses,e,poseRig);
      const face=head&&blocking(head,who,view,axes,poses,e,poseRig);
      r.sightlines++;r.blockedTorso+=+!!torso;r.blockedHead+=+!!face;
      count.blockedTorso+=+!!torso;count.blockedHead+=+!!face;count.blockedBoth+=+!!(torso&&(!head||face));
      if(torso||face)count.firstMask??={...where(),who,torso,face};
      if(torso||face)r.firstMask??={...where(),who,probe:kind,torso,face,x,y};
      if(torso&&(!head||face))fail('blockedBoth',{who,probe:kind,torso,face,x,y});
     }
    }
   }
  }
  for(const item of commands){
   s=item.s;command=item.order.id;
   const wait=Math.ceil((index?(fast?.22:.51):.5)*hz);
   for(let k=0;k<wait;k++)paint(null,[],index>0&&k===0);
   index++;
   for(const [i,e] of item.events.entries()){
    const seconds=battleSeconds(e,D.timeFor(e),{fast});
    const clip={event:e,seconds,progress:0,start:tick*1000/hz,lastBeat:i===item.events.length-1};
    const marks=(e.damage||[]).filter(d=>d.amount>0).map(d=>({who:d.id,kind:'hit',at:e.kind==='counter'&&d.id===e.attacker?.61:.46}));
    if(D.walk(e.kind)){
     const land=e.kind==='jump'?.759:D.footfalls(e,seconds).at(-1)?.time/seconds;
     assert.ok(land>0&&land<=1);
     marks.push({who:e.actor,kind:'move',at:.5},{who:e.actor,kind:'landing',at:land});
    }
    // Probe the first displayed frame at or after contact. Injecting a
    // fractional extra tick can change a stateful lens and hide cut errors.
    // main.loop advances BEFORE drawing t=1. The next paint is the next
    // event at t=0, or an idle frame with lastBeat no longer present.
    while(sampleAction(clip,tick*1000/hz)<1){
     const due=marks.filter(m=>!m.seen&&(m.at<=clip.progress||clip.progress+1/(seconds*hz)>=1-1e-9));
     for(const m of due)m.seen=true;
     paint(clip,due);
    }
    assert.ok(marks.every(m=>m.seen));
    heads=D.direction(e,heads);s=e.frame;
   }
   s=item.state;
  }
  for(let k=0;k<hz;k++)paint(null,[],k===0,true);
  for(const lens of lenses){
   const {stats:r,last,wide}=lens;
   assert.deepEqual(last,wide,id+' camera did not settle');
   assert.equal(r.exits,commands.length);
   if(!fixture)assert.ok(r.frames&&r.panFrames,id+' lacked focus');
  }
 }
}
