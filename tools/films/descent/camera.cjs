// Films the playable halls of Dungeon Mode. Auto plays each battle through the
// game's own rules, so an event is found by its order and its place in it.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const base=process.env.BASE||'http://127.0.0.1:3310';

async function open(browser,{hall,width,height}){
 const [seed,floor]=hall.split(':');
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 page.on('pageerror',e=>console.error(hall,e.message));
 await page.goto(base+'/v4/dungeon/?capture&clean&seed='+seed+'&floor='+floor,{timeout:120000});
 await page.waitForFunction(()=>window.choir&&document.body.dataset.ready==='true',null,{timeout:120000});
 await page.evaluate(async()=>{
  const {world,vm,board,rules,lens}=choir;
  const {nextOrder}=await import('/lantern/auto.mjs');
  const {fit,between}=await import('/v4/ui/cinematic-camera.mjs');
  const {filmFocus}=await import('/v4/scene/focus.mjs');
  const {actionSubjects}=await import('/shrine/action-focus.mjs');
  const {seconds}=await import('/lantern/battle.mjs');
  const {soundCues}=await import('/lantern/sound.mjs');
  // A run's company brings its gifts, as it does in the chapter list.
  const gifts=['marrow','whetstone','psalm','marrow','boots','cistern','whetstone','marrow','boots','whetstone','marrow'];
  const {seed,floor}=board.dungeon;
  const first=rules.start({turnOrder:'party',weatherVersion:1,spiritVersion:1,
   dungeon:{seed,floor,hp:{},boons:gifts.slice(0,floor-1),spent:[],supplies:3}});
  vm.quality='high';choir.resize();
  const el=world.art.gl.domElement,aspect=el.width/el.height;
  const played=[];
  function reach(index){
   while(played.length<=index){
    const s=played.at(-1)?.state||first,o=nextOrder(s,rules),a=rules.apply(s,o.order,o.to);
    if(!a.ok)throw Error(o.order+' '+a.reason);
    played.push({before:s,events:a.events,state:a.state});
   }
   return played[index];
  }
  function moment(take){
   if(!take.event){return {s:take.after!==undefined?reach(take.after).state:first,e:null}}
   const [o,i]=take.event.split('.').map(Number),order=reach(o),e=order.events[i];
   return {s:i?order.events[i-1].frame:order.before,e};
  }
  const feet=u=>({feet:world.anchor?.(u.id)||board.point(u.at)});
  function subjects(on,s,e){
   if(Array.isArray(on))return on.map(q=>({feet:board.point(q)}));
   if(on==='heroes')return s.units.filter(u=>u.side==='hero').map(feet);
   if(on==='actor')return [{feet:board.point(e.from)}];
   if(on&&on!=='action')return [feet(s.units.find(u=>u.id===on))];
   return actionSubjects(e,{point:id=>board.cell(id)?board.point(id):null,anchor:world.anchor,units:s.units});
  }
  const ease=(k,mode)=>mode==='linear'?k:mode==='out'?1-(1-k)**2:.35*k+.65*k*k*(3-2*k);
  function pose(cam,s,e,t){
   let v;
   const court=lens.film(s,null).base;
   if(cam.court)v={...court,span:court.span*cam.court};
   else if(cam.giant)v={...lens.film(s,{event:e,progress:t}).authored};
   else if(cam.look)v={look:cam.look,span:cam.span,yaw:cam.yaw,pitch:cam.pitch};
   else v=fit(subjects(cam.on,s,e),cam.yaw??court.yaw,cam.pitch??.36,aspect,{height:cam.height??3.4,width:cam.width??4,pad:cam.pad??.35,clear:cam.clear??.82});
   if(!cam.look){
    if(cam.yaw!==undefined)v.yaw=cam.yaw;
    if(cam.pitch!==undefined)v.pitch=cam.pitch;
    if(cam.zoom)v.span*=cam.zoom;
    if(cam.shift)v.look=v.look.map((x,i)=>x+cam.shift[i]);
   }
   return v;
  }
  window.film={
   info(take){
    const {s,e}=moment(take),length=e?seconds(e,{}):0;
    return {title:board.chapter.title,task:board.dungeon.task,length,kind:e?.kind,name:e?.name,text:e?.text,
     cues:e?soundCues(e,s,board,length).filter(c=>c.key):[]};
   },
   shoot(take,i,quality=.95){
    const {s,e}=moment(take),t=take.n>1?i/(take.n-1):0;
    const progress=e?(take.lo??0)+t*((take.hi??1)-(take.lo??0)):0;
    const [a,b=a]=take.cam,k=ease(t,take.ease);
    const view=between(pose(a,s,e,progress),pose({...a,...b},s,e,progress),k);
    if(take.entrance)view.entrance=take.entrance[0]+(take.entrance[1]-take.entrance[0])*t;
    if(take.blur!==false)view.focusBand=filmFocus()(view,{state:s,board,world,width:el.width,height:el.height,film:{time:0}});
    world.draw({state:s,view,clip:e?{event:e,progress}:null,time:(take.clock??2.3)+i/24,
     clean:!take.signs,bare:true,lines:false,threats:!!take.signs,redraw:true});
    return el.toDataURL('image/jpeg',quality).split(',')[1];
   }};
 });
 return page;
}
const launch=()=>chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']});
module.exports={open,launch};
