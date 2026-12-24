// Independent of the module graph, including before the first save.
// A completed shell or its own recovery controls take over immediately.
(()=>{
 const script=document.currentScript;
 if(!script||document.getElementById('passage'))return;
 const kind=script.dataset.passage;
 const q=new URLSearchParams(location.search);
 const edition=kind==='crown'||script.dataset.version==='1'||(kind==='chapter'&&q.get('v')==='1')?1:2;
 const data=document.documentElement?.dataset;
 const prefix=data?.cinema==='v5'?'/v5/':data?.illumination==='v4'?'/v4/':data?.campaign==='true'?'/v3/':'/v2/';
 const title=edition===1?'/crown.html?screen=title':prefix+'menu/';
 const chapters=edition===1?'/crown.html?screen=chapters':prefix+'acts/';
 const screen=q.get('screen')||'';
 const onTitle=kind==='title'||kind==='crown'&&(!screen||screen==='title');
 const labels={title:'The Fallow Crown',chapters:'Chapter select',map:'Campaign map',atlas:'Campaign map',
  town:'Village',village:'Village',jobs:'Jobs & gear',inn:'The inn',market:'Market',tavern:'Tavern',
  gems:'The Jeweller',relics:'The Reliquary',load:'Load game',save:'Save game',
  diary:'Adventure Diary',show:'The Company',scene:'Opening',prelude:'Introduction',
  ending:'Ending',epilogue:'Epilogue',battle:'Battlefield',crown:'The Fallow Crown'};
 const key=['crown','chapter','town'].includes(kind)?screen||kind:
  kind==='battle'&&q.get('panel')==='jobs'?'jobs':kind;
 const status=document.createElement('aside');
 status.id='passage';
 status.setAttribute('aria-label','Loading');
 status.innerHTML='<div class="passage-seal" aria-hidden="true"><i></i></div>'+
  '<div><strong></strong><p role="status" aria-live="polite">Loading…</p></div>'+
  '<nav hidden><button type="button">Retry</button><a></a></nav>';
 const message=status.querySelector('p'),exits=status.querySelector('nav'),exit=status.querySelector('a');
 status.querySelector('strong').textContent=Object.prototype.hasOwnProperty.call(labels,key)?labels[key]:labels.title;
 exit.href=onTitle?chapters:title;
 exit.textContent=onTitle?'Chapters':'Main menu';
 const retry=status.querySelector('button');
 retry.onclick=()=>location.reload();
 status.hidden=['chapter','show','scene','battle'].includes(kind);
 if(kind==='battle'||kind==='chapter')status.dataset.curtain='';
 const style=document.createElement('style');
 style.textContent=`
 #passage{
  --gap:12px;--top:max(var(--gap),env(safe-area-inset-top));--bottom:max(var(--gap),env(safe-area-inset-bottom));
  --left:max(var(--gap),env(safe-area-inset-left));--right:max(var(--gap),env(safe-area-inset-right));
  box-sizing:border-box;position:fixed;inset:auto var(--right) var(--bottom) var(--left);z-index:2147483600;
  margin:0 auto;width:max-content;max-width:min(35rem,100vw - var(--left) - var(--right));
  max-height:calc(100vh - var(--top) - var(--bottom));max-height:calc(100dvh - var(--top) - var(--bottom));overflow:auto;
  display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:12px;padding:13px 22px;
  color:#fff3d4;background:linear-gradient(112deg,#30252a,#081925 50%,#0b2531);border:1px solid #d1a353;
  box-shadow:0 12px 35px #02090daa,inset 0 0 0 3px #14222b,inset 0 0 0 4px #89653270;
  font:600 16px/1.26 Source,"Source Sans 3",system-ui,sans-serif;pointer-events:none;text-align:left;
 }
 #passage[data-curtain]{bottom:auto;top:var(--top)}
 #passage[hidden],#passage nav[hidden]{display:none!important}
 #passage strong{color:#fff1cf;font:650 1.03em/1.2 Cinzel,Georgia,serif}
 #passage p{max-width:22em;margin:.2em 0 0;color:#e5e0d1;letter-spacing:normal;text-transform:none;font:500 1em/1.3 Source,system-ui,sans-serif}
 #passage[data-help]{pointer-events:auto}
 #passage nav{all:unset;display:flex;gap:7px;flex-wrap:wrap;justify-content:center}
 #passage :is(button,a){
  all:unset;box-sizing:border-box;display:inline-flex;align-items:center;min-height:44px;padding:6px 16px;color:#ffefcf;
  background:#112e3c;border:1px solid #cb9a51;font:inherit;cursor:pointer;touch-action:manipulation;
 }
 #passage button{background:#83271d}
 #passage :is(button,a):focus-visible{outline:3px solid #9de8d5}
 #passage .passage-seal{position:relative;width:28px;height:28px;border:1px solid #ba8740;border-radius:50%;display:grid;place-items:center;box-shadow:0 0 10px #d694322b}
 #passage i{position:absolute;width:26px;height:26px;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);background:linear-gradient(45deg,#c77931,#fff2ac 51%,#e09a47)}
 @keyframes passage-in{from{opacity:0}to{opacity:1}}
 @keyframes passage-light{50%{rotate:90deg;opacity:.7}100%{rotate:180deg}}
 @media(prefers-reduced-motion:no-preference){
  #passage:not([data-help]){animation:passage-in .2s .22s both}
  #passage i{animation:passage-light 3s ease-in-out infinite}
 }
 @media(max-width:480px),(max-height:420px){
  #passage{--gap:8px;gap:7px;padding:9px 12px;font-size:15px;text-align:center}
  #passage[data-help] .passage-seal{display:none}
 }
 @media(max-height:360px){
  #passage[data-help] strong{display:none}
  #passage p{margin:0;max-width:16em}
 }`;
 document.head.append(style);
 document.body.append(status);

 function ready(){
  const body=document.body;
  if(body.dataset.ready==='true')return true;
  if(kind==='title'||kind==='jobs'){
   const main=document.querySelector('main');
   return !!main&&!main.hasAttribute('inert')&&main.getAttribute('aria-busy')!=='true';
  }
  if(kind==='chapters')return !!document.querySelector('#title')?.textContent.trim()&&!!document.querySelector('.enter[href]');
  if(['town','diary','map','crown'].includes(kind)){
   // Optional artwork can still be downloading after navigation is live.
   return !!document.getElementById('folio')?.firstElementChild&&!body.classList.contains('loading');
  }
  if(kind==='scene')return !!document.querySelector('dialog.cinema[open] [data-film="exit"]');
  if(kind==='show')return !!document.querySelector('#retry:not([hidden])')&&!body.classList.contains('clean');
  // The atlas can have a decorative #veil as well as an active #load.
  const curtain=document.getElementById('load')||document.getElementById('veil');
  if(curtain?.hidden)return true;
  const rescue=document.getElementById('rescue');
  if(!rescue||rescue.hidden)return false;
  // Glassfen already offers the classic battle or the way back from the
  // fitting room. Keep that link intact and add the missing retry beside it.
  if(rescue.tagName==='A'&&!document.getElementById('passage-retry')){
   retry.id='passage-retry';
   retry.style.cssText='min-height:44px;margin:6px 0;padding:6px 16px;color:#ffefcf;background:#83271d;border:1px solid #cb9a51;font:600 16px Source,system-ui,sans-serif;cursor:pointer';
   rescue.before(retry);
  }
  return true;
 }

 let done=false;
 function check(){
  if(done)return true;
  if(!ready())return false;
  done=true;
  observer.disconnect();clearTimeout(slow);
  removeEventListener('error',failed,true);
  removeEventListener('unhandledrejection',failed);
  status.remove();style.remove();return true;
 }
 function help(detail){
  if(check())return;
  status.hidden=false;status.dataset.help='';exits.hidden=false;
  const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
  message.textContent=!local&&navigator.onLine===false?'You’re offline. Reconnect and try again.':detail;
 }
 function failed(e){
  // Optional images, sounds and fonts have independent fallbacks.
  if(e.defaultPrevented||e.target!==window&&e.target?.tagName!=='SCRIPT')return;
  clearTimeout(slow);
  help('This page could not open. Retry or return to the game.');
 }
 const slow=setTimeout(()=>help('Still loading. You can wait here, retry, or go back.'),10000);
 const observer=new MutationObserver(check);
 if(check())return;
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,
  attributeFilter:['aria-busy','inert','data-ready','hidden','open','class','href']});
 addEventListener('error',failed,true);
 addEventListener('unhandledrejection',failed);
})();
