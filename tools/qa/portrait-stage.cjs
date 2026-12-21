// Close-up comparisons for the cast. This uses the same rigs, materials,
// camera and render target as the field test. No browser profile is read.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {mkdirSync,renameSync,existsSync}=require('node:fs');
const sharp=require('sharp');
const {environment,options,load}=require('./native-stage.cjs');

async function run(){
 const flags={},args=[];
 for(const opt of process.argv.slice(2)){
  const m=/^--(cast|views|out)=(.+)$/.exec(opt);
  if(m)flags[m[1]]=m[2];
  else if(/^--(size|quality|from|webp)=/.test(opt))args.push(opt);
  else throw Error('Unexpected option '+opt);
 }
 const ids=(flags.cast||'marshal,torch,veyra').split(',');
 const views=(flags.views||'face').split(',');
 const all=['marshal','torch','veyra','archer','mage','healer','guard','smith','scout',
  'petar','scribe','baker','council','surveyor','dask','mire','extra','cantor','knight',
  'mason','duelist','kite','sentinel','coil'];
 assert.ok(ids.every(k=>all.includes(k)),'Supported cast IDs are '+all.join(', '));
 assert.ok(views.every(v=>['face','front','side','counter'].includes(v)),'Choose face, front, side or counter');
 assert.ok(flags.out,'Choose an output directory with --out=folder');
 const dir=path.resolve(flags.out);
 mkdirSync(dir,{recursive:true});
 const o=options(['--battle=quarry','--size=1440x1080','--quality=high',...args]);
 const {canvas,gl,size}=await environment(o);
 const {makePaint}=await load('shrine/lacquer.mjs');
 const {recruit}=await load('varda/cast.mjs');
 const T=await load('shrine/vendor/three.module.min.js');
 const finalPortrait=existsSync(path.resolve(o.from||path.resolve(__dirname,'../..'),'dist/shrine/portrait-refresh.mjs'))
   ?(await load('shrine/portrait-refresh.mjs')).finalPortrait:p=>p;
 const art=await makePaint(canvas);
 art.u.beacon.value=0;
 const roles=['archer','mage','healer','scout','guard','smith','torch','marshal'];
 const companies={};
 const set=[];
 for(const key of ids){
  let root,part,focus=.116,ahead=.027,span=.442,turn=.45,pitch=.099;
  if(roles.includes(key)){
   const a=recruit(key,art);
   root=a.root;
   part=a.neck.children.find(n=>n.isMesh);
   if(key==='torch'||key==='marshal'){
    span=key==='marshal'?.532:.491;
    focus=key==='marshal'?.131:.126;
    turn=key==='marshal'?.443:-.589;
   }else{
    const s=part.getWorldScale(new T.Vector3()).y;
    span=s*.483;
    focus=.111;
    turn=['healer','mage','scout'].includes(key)?-.51:.502;
   }
  }else if(key==='petar'){
   const {answer}=await load('shrine/foreshore-quarry-answer.mjs');
   const a=answer(art,art.actors,[0,0,0],art.paint);
   a.tovin.root.visible=false;
   root=a.petar;
   part=root.getObjectByName('Petar · stonecutter');
   a.tick(.82,false,false,.33);
   a.mallet.visible=false;
   part.rotation.set(0,0,0);
   part.parent.rotation.set(0,0,0);
   root.rotation.y=0;root.position.set(0,0,0);
   span=.496;turn=-.582;focus=.109;
  }else if(['scribe','baker','council','surveyor'].includes(key)){
   const a=(await load('varda/film-residents.mjs')).resident(key,art);
   root=a.root;part=a.neck.children.find(n=>n.isMesh);
   span=.46;turn=key==='baker'?-.544:.474;
  }else if(key==='veyra'){
   const a=await (await load('varda/film-cast.mjs')).player(art,'veyra',null,{id:key});
   a.tick(1.27,false,{});
   root=a.root;
   part=root.getObjectByName('Veyra’s gaze');
   focus=.146;ahead=.073;span=.548;turn=.592;
  }else if(key==='dask'){
   root=new T.Group();art.actors.add(root);
   const k=(await load('lantern/crown-keeper.mjs')).commander(root,art,1);
   k.pose(.68,{attack:0,side:0,wind:0,fire:0,hit:0,loss:0,health:1,breach:0});
   part=root.getObjectByName('Oran Dask · the man behind the seal');
   focus=.128;ahead=.05;span=.611;turn=.551
  }else if(['extra','mire'].includes(key)){
   if(!companies.patrol){
    const units=companies.patrol={};
    const {enemy}=await load('v2/glassfen/foes.mjs');
    for(const id of ['mire','extra','thorn']){units[id]=enemy(art,id);units[id].root.visible=false}
    (await load('v3/glassfen/vigil.mjs')).vigil(art,units);
   }
   ({root,neck:part}=companies.patrol[key]);focus=.108;ahead=.064;span=key==='mire'?.657:.47;turn=-.455;
  }else if(['cantor','knight'].includes(key)){
   const a=(await load('v2/foes.mjs')).enemy(art,key);art.actors.add(a.root);root=a.root;part=a.head;span=.611;focus=.134;
  }else{
   const {makeFoes,poseFoe}=await load('lantern/foes.mjs');
   for(const [id,crew] of [['quarry',['bull','mason','sentinel']],['rimeway',['wolf','duelist','crane']],['stormlift',['eel','coil','kite']]]){
    if(!crew.includes(key))continue;
    const role=['thorn','mire','extra'][crew.indexOf(key)];
    const a=(await makeFoes(art,{id},{units:[{side:'enemy',id:role}]}))[role];
    root=a.root;poseFoe(a,.68,{attack:0,fall:0,guard:0});
    const machine=['sentinel','coil'].includes(key);
    part=root.getObjectByName(machine?'Eye of the prison':'Visor');
    focus=machine?0:.177;ahead=machine?.10:.039;span=machine?1.04:.723;turn=.484;
   }
  }
  assert.ok(part,'Missing head at '+key);
  root.updateMatrixWorld(true);
  const look=part.localToWorld(new T.Vector3(0,focus,ahead)).toArray();
  const yaw=new T.Euler().setFromQuaternion(part.getWorldQuaternion(new T.Quaternion()),'YXZ').y;
  set.push({root,key,look,yaw,turn,span,pitch});
  root.visible=false;
 }
 art.resize(o.width,o.height,1,o.quality);
 for(const {root,key,look,yaw,turn,span,pitch} of set){
  root.visible=true;
  const ready=new Set(),panels=new Set();
  root.traverse(n=>{
   const m=n.material;
   if(m?.userData?.ready)ready.add(finalPortrait(m.userData.ready));
   if(m?.uniforms?.tempera||m?.uniforms?.visageBox)panels.add(m);
  });
  const loaded=await Promise.all([...ready]);
  for (const {uniforms:u} of panels){
   if(u.tempera){assert.equal(u.tempera.value,1);assert.equal(u.temperaMap.value.image.width,887)}
   if(u.visageBox)assert.equal(u.visageBox.value.w,1);
  }
  let triangles=0;
  root.traverseVisible(n=>{
   if(n.isMesh)triangles+=(n.geometry.index?.count??n.geometry.attributes.position.count)/3;
  });
  assert.ok(triangles>0,'Missing model for '+key);
  console.log(key,'painted panels',panels.size,'ready',loaded,'model triangles',triangles);
  for(const name of views){
   const angle=name==='face'?turn:name==='front'?0:name==='side'?Math.sign(turn)*1.176:-turn;
   art.draw({look,span,yaw:yaw+angle,pitch,time:.68,moving:true,focusBand:null});
   gl.finish();
   assert.equal(gl.getError(),gl.NO_ERROR);
   assert.ok(art.gl.info.programs.every(p=>p.diagnostics?.runnable!==false));
   const pixels=new Uint8Array(size.x*size.y*4);
   gl.readPixels(0,0,size.x,size.y,gl.RGBA,gl.UNSIGNED_BYTE,pixels);assert.equal(gl.getError(),gl.NO_ERROR);
   const file=path.join(dir,key+'-'+name+'.webp');
   const out=await sharp(pixels,{raw:{width:size.x,height:size.y,channels:4}}).flip().webp({quality:Number(o.webp||92),smartSubsample:true}).toFile(file+'.next');
   renameSync(file+'.next',file);
   console.log(key,name,size.x,size.y,art.gl.info.render.calls,out.size);
  }
  root.visible=false;
 }
 art.gl.dispose();gl.destroy?.();
}
run().catch(error=>{console.error(error);process.exitCode=1;});
