// Run from the repository root with node tools/qa/v1-camera-motion.mjs.
// Every battle has its own module graph because the boards are selected at load time.
// Project moving subjects through the game's actual camera, including live boss joints.
import assert from 'node:assert/strict';
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import {writeFileSync} from 'node:fs';

if(isMainThread){
 const {routes}=await import('./v1-camera-routes.mjs');
 const checks=[];
 for(const [id,routesForId]of Object.entries(routes)){
  if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;
  const result=await new Promise((resolve,reject)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{id,routesForId}});
   w.on('error',reject);w.on('message',resolve);w.on('exit',code=>{if(code)reject(Error(id+' failed with '+code))});
  });
  checks.push(result);
  console.log(id,result.events,'events',result.frames,'frames',result.contacts,'contacts',result.cuts.length,'jump cuts',result.clips.length,'cropped impacts',result.jumps.length,'arrival jumps');
 }
 if(process.env.QA_REPORT)writeFileSync(process.env.QA_REPORT,JSON.stringify(checks,null,2));
 for(const k of ['events','frames','contacts','arrivals','cuts','clips','jumps'])console.log(k,checks.reduce((n,r)=>n+(r[k].length??r[k]),0));
 assert.ok(checks.length);
 const failure=checks.find(r=>r.cuts.length||r.clips.length||r.jumps.length);
 if(failure)assert.fail(JSON.stringify({jump:failure.cuts[0],crop:failure.clips[0],arrival:failure.jumps[0]}));
}else{
 const {id,routesForId}=workerData;
 globalThis.location={search:'?battle='+id};
 const mod=name=>import('../../dist/shrine/'+name+'.mjs');
 const D=await mod('director'),B=await mod('board'),rules=await mod('encounter');
 const {createProfile}=await mod('jobs'),{dot,sub,shift}=await mod('forge');
 const alt=B.bell?await mod(B.thresher?'thresher-director':'bell-director'):null;
 const measures=[[320,568,0,0,184,217],[390,844,0,0,144,196],[844,390,80,56,78,113],[1280,800,104,68,99,144]];
 // Reverse and side angles expose crossings of the tactical heading's
 // antipode that may go unnoticed from the default camera.
 for(const turn of [-1,1,2,3,4,-2,-3])measures.push([844,390,80,56,78,113,turn]);
 const result={id,events:0,frames:0,contacts:0,arrivals:0,cuts:[],clips:[],jumps:[]};
 let giant;
 if(alt){
  const T=await import('../../dist/shrine/vendor/three.module.min.js');
  const {colossus}=await mod(B.thresher?'thresher-rig':'colossus');
  const U=value=>({value}),vec=()=>U(new T.Vector3());
  giant=colossus({actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
   u:{sea:U(0),beacon:U(0),hit:U(0),flame:vec(),spell:vec(),energy:vec()}});
 }
 for(const key of ['solo','party','company']){
  const route=routesForId[key];
  if(!route)continue;
  const party=key==='company'?['smith','scout']:key==='party'?['archer','mage']:[];
  let s=rules.start({...createProfile(),party,roster:party}),heads=D.headings();
  for(const cmd of route.split(' ')){
   const [action,tile]=cmd.split('.');
   const response=rules.issue(s,action,tile);
   assert.ok(response,id+' '+key+' '+cmd);
   const widths=measures.map(([w,h,left,right,top,bottom,turn=0])=>{
    const f=alt?.bellView||D.tactical;
    const cam=D.resetView(w,h);
    cam.yaw+=turn*Math.PI/4;
    const tactical=(zoom,at)=>f({...cam,zoom},w,h,{left,right,top,bottom},at);
    return {w,h,turn,tactical,wide:tactical(1,s.at)};
   });
   for(const e of response.events){
    result.events++;
    const descriptor={id,key,cmd,round:s.turn,kind:e.kind,actor:e.actor,from:e.from,to:e.to};
    // A companion command stays with that fighter until control actually
    // changes hands. Compare both ends of every clip with the same actor.
    const tracked=s.allies.find(a=>a.hp&&action.endsWith('-'+a.id));
    const origin=tracked?.at||s.at;
    const destination=e.frame.allies.find(a=>a.hp&&a.id===tracked?.id)?.at||e.frame.at;
    const duration=D.timeFor(e),steps=Math.ceil(duration*30);
    const previous=[];
    const time=[...new Set([...Array.from({length:steps+1},(_,i)=>i/steps),.46,.61])].sort((a,b)=>a-b);
    for(const t of time){
     const poses=D.samplePose(s,e,t,heads);
     if(giant){
      const team=t>=.458?e.frame:s;
      giant.update({time:2.4+t*duration,parts:Object.fromEntries(team.foes.map(v=>[v.id,v])),
       event:{...e,kind:e.attack||e.kind,broken:e.defeated,target:D.place(s,e.origin?e.from:e.to)},t,reduce:false});
      giant.root.updateMatrixWorld(true);
     }
     for(const [j,{w,h,turn,wide,tactical}]of widths.entries()){
      const ratio=w/h,args=[wide,s,e,poses,t,ratio,1,false];
      const shot=alt?alt.bellScene(giant,...args):D.cinematic(...args);
      result.frames++;
      assert.ok([...shot.look,shot.yaw,shot.pitch,shot.span].every(Number.isFinite)&&shot.span>0,JSON.stringify(descriptor));
      const last=previous[j];
      if(last){
       const yaw=Math.abs(D.angle(last.yaw,shot.yaw,1)-last.yaw);
       if(yaw>.65)result.cuts.push({...descriptor,w,turn,t,yaw});
      }
      previous[j]=shot;
      const {right,up}=D.axes(shot.yaw,shot.pitch);
      if(t===1)for(const zoom of [1.32,1.32**2,3.55]){
       const next=tactical(zoom,destination);
       const args=[tactical(zoom,origin),s,e,poses,t,ratio,1,false];
       const ending=alt?alt.bellScene(giant,...args):D.cinematic(...args);
       const delta=sub(ending.look,next.look);
       const pixels=w*Math.hypot(dot(delta,right),dot(delta,up))/next.span;
       result.arrivals++;
       if(pixels>1)result.jumps.push({...descriptor,w,turn,zoom,pixels});
      }
      if(t===.46||t===.61){
       for(const hit of e.damage||[]){
        if(!(hit.amount>0)||t!==(e.kind==='counter'&&hit.id===e.attacker?.61:.46))continue;
        const part=giant&&s.foes.some(a=>a.id===hit.id);
        const point=part?giant.anchor(hit.id):shift(poses[hit.id].pos,0,hit.id==='thorn'?.55:.76);
        const rel=sub(point,shot.look);
        const x=.5+dot(right,rel)/shot.span,y=.5-dot(up,rel)*ratio/shot.span;
        result.contacts++;
        if(Math.min(x,1-x,y,1-y)<0)result.clips.push({...descriptor,w,turn,t,victim:hit.id,x,y});
       }
      }
     }
    }
    heads=D.direction(e,heads);s=e.frame;
   }
   s=response.state;
  }
  assert.equal(s.result,'win',id+' '+key);
 }
 parentPort.postMessage(result);
}
