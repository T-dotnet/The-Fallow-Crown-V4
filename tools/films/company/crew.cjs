// Alternate teams of two, using only legal movement, damage and orders.
const {session,capture,work}=require('./game.cjs');
const path=require('node:path');
const fs=require('node:fs');
const team=['archer','healer'];
const flank='move-archer.C6 art-archer.D3';
const rescue=flank+' end art-healer.C6';
const winter='move-mage.D6 art-mage.D3';
const takes=[
 {name:'advance',route:flank,party:team,actor:'archer',kind:'move',frames:24},
 {name:'arrow',route:flank,party:team,actor:'archer',kind:'arrow',frames:42,hold:true},
 {name:'advance-sela',route:winter,party:['guard','mage'],actor:'mage',kind:'move',frames:30},
 {name:'frost',route:winter,party:['guard','mage'],actor:'mage',kind:'frost',frames:54,hold:true},
 {name:'ambush',route:rescue,party:['archer','healer'],actor:'extra',kind:'arrow',frames:30,begin:.07,end:.88,hold:true},
 {name:'mend',route:rescue,party:['archer','healer'],actor:'healer',kind:'rally',frames:42,hold:true}
];
const previews=[
 {...takes[0],name:'march-forecast',index:0,command:'move-archer.C6'},
 {...takes[1],name:'arrow-forecast',index:1,command:'art-archer.D3'},
 {...takes[3],name:'frost-forecast',index:1,command:'art-mage.D3'},
 {...takes[5],name:'mend-forecast',index:4,command:'art-healer.C6'},
 {name:'ward-forecast',route:'art-guard.B6',party:['guard','healer'],index:0,command:'art-guard.B6'},
];
(async()=>{
 const task=process.argv[2]||'all';
 const ui=path.join(work,'hud');fs.mkdirSync(ui,{recursive:true});
 await session(false,async p=>{
  for(const shot of previews){
   if(!['ui','all'].includes(task))break;
   const file=path.join(ui,shot.name+'.jpg');
   if(fs.existsSync(file))continue;
   await p.evaluate(data=>window.orderTrack(data),shot);
   await p.evaluate(data=>window.previewShot(data),shot);
   const tap=await p.evaluate(()=>{
    const node=[...document.querySelectorAll('[data-do="confirm"]')].find(x=>x.offsetWidth);
    if(!node)return null;
    const box=node.getBoundingClientRect();
    return [box.x+box.width*.5,box.y+box.height*.5];
   });
   if(tap)fs.writeFileSync(path.join(ui,shot.name+'.json'),JSON.stringify(tap));
   await p.screenshot({path:file,quality:98,timeout:90000});
   console.log(shot.name);
  }
  for(const shot of takes){
   if(!['all','combat',shot.name].includes(task))continue;
   await capture(p,shot);
  }
 });
})().catch(e=>{console.error(e);process.exitCode=1});
