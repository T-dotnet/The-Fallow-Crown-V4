// Letters every card in the game's own type, on transparent 1920 x 1080 plates.
// Also photographs the page between floors, from a run played to floor 9.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const work=process.env.DESCENT||'/tmp/films/descent',base=process.env.BASE||'http://127.0.0.1:3310';
const words=require('./words.json'),out=path.join(work,'cards');
const css=`@font-face{font-family:C;src:url(${base}/shrine/vendor/cinzel.woff2);font-weight:400 900}
@font-face{font-family:S;src:url(${base}/shrine/vendor/source.woff2);font-weight:200 900}
*{box-sizing:border-box;margin:0}html,body{background:transparent}
body{width:1920px;height:1080px;position:relative;font-family:C;color:#ffeccb;text-shadow:0 0 34px #02060ce6,0 3px 12px #02060cf2,0 1px 2px #02060c}
div{position:absolute;left:0;right:0}
small,em{display:block;font:600 30px/1 S;font-style:normal;letter-spacing:.06em;color:var(--tone)}
b{display:block;font-weight:600;line-height:1.05}
.line{top:478px;text-align:center}.line b{font-size:84px}
.low{bottom:104px;text-align:center}.low b{font-size:72px}
.foot{bottom:70px;text-align:center}.foot b{font-size:54px}
.region{left:112px;bottom:96px}.region b{font-size:104px;margin-top:16px}
.boss{left:112px;bottom:92px}.boss b{font-size:148px;margin:14px 0 10px -6px;line-height:.98}.boss em{font-size:44px;font-weight:400;color:#ffeccb;letter-spacing:.01em}
.title{top:262px;text-align:center;color:#ffe3a6}.title img{height:104px;display:block;margin:0 auto 26px}.title .name{font-size:54px;font-weight:500;color:#ffeccb}
.title b{font-size:206px;font-weight:700;letter-spacing:-.01em;margin:16px 0 40px}.title p{font:400 40px/1.3 S;color:#d9cdb8}`;
const body=w=>w.kind==='title'?`<img src="${base}/v4/ui/wheat-crown.png"><span class="name">The Fallow Crown</span><b>Dungeon Mode</b><p>Finish the story to open the stairs.</p>`:
 (w.small?`<small>${w.small}</small>`:'')+`<b>${w.text}</b>`+(w.sub?`<em>${w.sub}</em>`:'');
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1920,height:1080}});
 await page.route('**/plate',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
 await page.goto(base+'/plate');
 for(const w of words){
  await page.setContent(`<style>${css}</style><div class="${w.kind}" style="--tone:${w.tone||'#ffeccb'}">${body(w)}</div>`);
  await page.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]));
  await page.screenshot({path:path.join(out,w.id+'.png'),omitBackground:true});
 }
 const run=JSON.parse(fs.readFileSync(path.join(work,'run.json')));
 const context=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:2});
 await context.addInitScript(r=>{for(const k in r)localStorage.setItem(k,r[k])},run);
 const hall=await context.newPage();
 await hall.goto(base+'/v4/dungeon/');await hall.waitForSelector('[data-gift]');
 await hall.evaluate(()=>document.fonts.ready);await hall.waitForTimeout(900);
 await hall.addStyleTag({content:'.dg-back{visibility:hidden}'});
 for(const [i,g] of [[0,null],[1,0],[2,1],[3,2]]){
  if(g!==null)await hall.locator('[data-gift]').nth(g).hover();
  await hall.waitForTimeout(400);await hall.screenshot({path:path.join(out,'gift-'+i+'.png')});
 }
 await browser.close();console.log('cards ready');
})().catch(e=>{console.error(e);process.exitCode=1});
