// Run actual controls, HUD and battle rules at a range of viewports.
// Substitute only the 3D paint step during the layout sweep.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/choir-layout';fs.mkdirSync(out,{recursive:true});
const base=process.argv[2]||'http://127.0.0.1:3000';
const sizes=[[320,568],[360,740],[390,844],[430,932],[480,800],[535,680],[536,680],[568,320],[640,360],[667,375],[736,414],[844,390],[932,430],[768,1024],[832,767],[931,656],[1024,586],[1280,720],[1440,900],[1920,1080],[2560,1440]];
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--disable-dev-shm-usage','--disable-gpu']});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(75000);const errors=[],issues=[];let checks=0;
  p.on('pageerror',err=>errors.push(err.message));
  await p.route('**/v2/scene.mjs*',r=>r.fulfill({contentType:'application/javascript',body:`
   import {screenPoint,homeAngle} from './framing.mjs';
   export const mainView={yaw:homeAngle};
   export function makeScene(canvas){
    let w=canvas.clientWidth,h=canvas.clientHeight,view;
    return {art:{u:{sea:{value:.02}},project:p=>screenPoint(p,view,w,h)},resize(a,b){w=a;h=b},
     draw(data){view=data.view;this.art.u.sea.value=[.02,.11,.242][data.state.tide]??.02}};
   }
  `}));
  await p.goto(base+'/v2/?capture');await p.waitForFunction(()=>window.choir);await p.evaluate(()=>document.fonts.ready);
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   const data=await p.evaluate(()=>{
    const problems=[],el=k=>document.querySelector(k);
    const {vm,send,render}=window.choir;
    let n=0;
    const rect=node=>node.getBoundingClientRect();
    function check(step){
     render();
     const on=el('dialog[open]');
     const groups=[...(on?[on]:document.querySelectorAll('#top>div,#tools,#dock>.stack,#dock>.hint,#dock>.aim,#dock>.arts'))].filter(n=>n.offsetWidth);
     for(const g of groups){
      const name=g.id||g.className,r=rect(g);n++;
      if(r.left<-.6||r.top<-.6||r.right>innerWidth+.6||r.bottom>innerHeight+.6||g.scrollWidth-g.clientWidth>2)problems.push([step,name,'overflow',Math.round(r.left),Math.round(r.width),g.scrollWidth-g.clientWidth]);
      if(on)continue;
      for(const b of g.querySelectorAll('button')){
       if(!b.offsetWidth)continue;n++;
       const q=rect(b),x=q.x+q.width/2,y=q.y+q.height/2;
       const picked=document.elementFromPoint(x,y);
       if(!b.contains(picked))problems.push([step,b.dataset.do,'blocked',picked?.className||picked?.id]);
      }
      for(const other of groups.slice(groups.indexOf(g)+1)){
       const q=rect(other),dx=Math.min(r.right,q.right)-Math.max(r.left,q.left),dy=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);
       if(dx>2&&dy>2)problems.push([step,name,'overlaps',other.className||other.id,Math.round(dx),Math.round(dy)]);
      }
     }
    }
    const play=(...args)=>{send(...args);if(vm.busy)send('skip')};
    const arm=(id,tile)=>{play(id);if(tile&&!vm.pending)play('tile',tile)};
    const apply=(id,tile)=>{arm(id,tile);play('confirm')};
    play('restart');check('opening');
    for(const action of ['list','forecast','controls','guide','details','menu']){
     play(action);check(action);el('#paper button[data-do=close]').click();
    }
    play('arts');check('arts');play('cancel');
    arm('move','G7');check('danger');
    if(!el('.aim')?.textContent.includes('−11 HP'))problems.push(['missing forecast']);
    play('cancel');apply('move','F7');check('undo');apply('guard');apply('move','J7');apply('pin','J3');apply('move','D6');apply('frost','D3');arm('end');check('end');play('confirm');
    play('select','sela');apply('move','D5');check('ring+undo');arm('ring','D4');check('confirm-ring');
    play('cancel');apply('ring','D4');check('one-bell');play('restart');
    return {n,problems};
   });
   checks+=data.n;
   if(data.problems.length)issues.push([width,height,data.problems]);
   if([1440,390,568,832,320].includes(width))await p.screenshot({path:out+'/layout-'+width+'.png'});
  }
  fs.writeFileSync(out+'/report.json',JSON.stringify({checks,errors,issues},null,2));
  console.log({checks,errors,failures:issues.length},JSON.stringify(issues.map(([w,h,a])=>[w,h,a.length,a[0]])).slice(0,1410));
  assert.deepEqual(errors,[]);assert.equal(issues.length,0);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
