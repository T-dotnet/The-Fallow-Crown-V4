// node tools/qa/v2-runner.mjs [--all] [2:glassfen 2:scales ...]
// CPU-only. Each page gets its own real rules, surveyed field and cast.
// Use --all for every legal opening destination instead of the three
// routes per party member with the sharpest turn, climb or longest run.
import assert from 'node:assert/strict';
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import {battleRoutes} from './battle-routes.mjs';

const all=process.argv.includes('--all');
const angle=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const round=x=>+x.toFixed(7);
function init(){return {legal:0,routes:0,frames:0,plants:0,slip:0,kick:0,speed:0,turn30:0,turn60:0}}
function merge(t,r){
 for(const k of ['legal','routes','frames','plants'])t[k]+=r[k];
 for(const k of ['slip','kick','speed','turn30','turn60'])if(t[k]<r[k]){
  t[k]=r[k];t[k+'At']=r[k+'At'];
 }
}
if(isMainThread){
 const args=process.argv.slice(2).filter(x=>!x.startsWith('--'));
 const routes=args.length?battleRoutes(args):[...battleRoutes().filter(r=>r.edition===2),...battleRoutes(['3:glassfen'])];
 const total=init();
 for(const route of routes){
  const report=await new Promise((resolve,reject)=>{
   const worker=new Worker(new URL(import.meta.url),{workerData:route,argv:process.argv.slice(2)});
   worker.once('error',reject);
   worker.once('message',resolve);
   worker.once('exit',code=>reject(Error('Page exited with '+code)));
  });
  merge(total,report);
  console.log(JSON.stringify({key:route.key,...report}));
 }
 console.log(JSON.stringify({pages:routes.length,...total}));
 assert.ok(total.slip<1e-6,'A planted boot moved');
 assert.ok(total.turn60<17&&total.turn30<34,'Turn velocity exceeded the running limit');
}else{
 const {key,id,edition,route}=workerData;
 const encounter=route.startsWith('/varda/')?'varda':route.startsWith('/lantern/')?'lantern':
  id==='glassfen'?'glassfen':id==='choir'?'choir':'campaign';
 globalThis.document={documentElement:{dataset:{encounter,edition:'v'+edition}}};
 globalThis.location=new URL(route,'https://game.invalid');
 const {board,rules}=await import('../../dist/v2/edition.mjs');
 const {createProfile}=await import('../../dist/shrine/jobs.mjs');
 const {company}=await import('../../dist/v2/company.mjs');
 const {moveSeconds,walkPose,walkTravel}=await import('../../dist/v2/effects-steps.mjs');
 const {pose}=await import('../../dist/v2/effects-motion.mjs');
 const T=await import('../../dist/shrine/vendor/three.module.min.js');
 const art={actors:new T.Group(),paint:new T.MeshBasicMaterial(),u:{sea:{value:.032},wake:{value:new T.Vector2()}}};
 const units=company(art);
 const report=init();
 const world=node=>node.getWorldPosition(new T.Vector3());
 function measure(state,e){
  const u=state.units.find(x=>x.id===e.actor),a=units[e.actor],scale=a.root.scale.x;
  const label=[key,e.actor,e.path.join('-')].join(' ');
  const seconds=moveSeconds(e),sea=board.seaLevels?.[state.tide]??.032;
  const one={...state,units:[u]};
  art.u.sea.value=sea;
  const peak=(k,v,t)=>{
   if(!Number.isFinite(v))throw Error(label+' invalid '+k);
   if(v>report[k]){report[k]=round(v);report[k+'At']=label+' @ '+t.toFixed(3)}
  };
  for(const hz of [30,60]){
   let prev,prior;
   const intervals=Math.ceil(seconds*hz);
   for(let i=0;i<=intervals;i++){
    const t=i/intervals,sample=walkPose(one,e,t,sea,u.face,false,a);
    assert.equal(sample.travel,walkTravel(e,t));
    pose(units,one,e,t,2.15+seconds*t,false,art.u);
    const pos=world(a.root),head=world(a.neck),yaw=a.root.rotation.y;
    if(prev){
     peak('turn'+hz,angle(yaw,prev.yaw)*180/Math.PI,t);
     peak('speed',pos.distanceTo(prev.pos)*intervals/seconds,t);
     if(prior&&hz===60)peak('kick',head.clone().add(prior.head).addScaledVector(prev.head,-2).length(),t);
    }
    const now=sample.footing?.now;
    for(const m of a.walk?.marks||[]){
     if(!m.on||m.time===undefined||now<m.time||now>m.until)continue;
     const foot=a.legs[m.sign>0?1:0].foot,ankle=world(foot);
     // At push-off the toe is fixed, while landing turns about the heel.
     const pitch=Math.asin((ankle.y-foot.localToWorld(new T.Vector3(0,0,1)).y)/scale);
     const pivot=pitch>m.pitch?.149:-.068;
     const edge=foot.localToWorld(new T.Vector3(0,-.074,pivot));
     const reach=scale*(pivot*Math.cos(m.pitch)-.074*Math.sin(m.pitch));
     peak('slip',Math.hypot(edge.x-m.x-Math.sin(m.yaw)*reach,edge.z-m.z-Math.cos(m.yaw)*reach),t);
     report.plants++;
    }
    prior=prev;prev={pos,head,yaw};report.frames++;
   }
   assert.ok(prev.pos.distanceTo(new T.Vector3(...walkPose(one,e,1,sea,u.face,true,a).p))<1e-6,label);
  }
  report.routes++;
 }
 let s=rules.start({...createProfile(),party:['archer','mage']});
 for(const u of s.units.filter(x=>x.side==='hero')){
  const selected=s.active===u.id?s:rules.apply(s,'select',u.id).state;
  if(selected?.active!==u.id)continue;
  const moves=rules.targets(selected,'move').map(q=>rules.apply(selected,'move',q))
   .filter(r=>r.ok).map(r=>r.events.find(e=>e.kind==='move'&&e.actor===u.id)).filter(Boolean);
  report.legal+=moves.length;
  if(moves.length){
   const top=score=>moves.reduce((a,b)=>score(a)>=score(b)?a:b);
   const cases=all?moves:new Set([top(moveSeconds),top(e=>angle(u.face,board.aim(e.path[0],e.path[1]))),
    top(e=>e.path.slice(1).reduce((n,q,i)=>n+Math.abs(board.point(q)[1]-board.point(e.path[i])[1]),0))]);
   for(const e of cases)measure(selected,e);
  }
  const next=rules.apply(s,'end');
  if(next.ok)s=next.state;
 }
 assert.ok(report.routes>0&&report.plants>0,key+' needs a legal live run');
 parentPort.postMessage(report);
}
