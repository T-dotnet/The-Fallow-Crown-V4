// The campaign is written for a site where /v3/map/ and /v4/lantern/?battle=…
// are addresses. The packaged copy is a folder of plain files. This script
// stands between the two: the game keeps reading and asking for its own
// addresses, and every one of them opens the matching file.
//
// tools/stage-diorama.mjs points the game's `location` at `__place`.
(()=>{
 const real=window.location,root=new URL('../',real.href).pathname,asked=new URLSearchParams(real.search);
 const study=asked.get('study')==='1';
 // Each file, and the address its game modules believe they are at. Battles,
 // the village and the company are the dioramas; the rest is V3.
 const rooms={
  menu:'/v3/menu/',prologue:'/v3/prologue/',map:'/v3/map/',chapters:'/v3/acts/',jobs:'/v3/jobs/',diary:'/v3/diary/',
  show:'/v3/show/',scene:'/v3/scene/',summons:'/v3/summons/',varda:'/v3/varda/',lantern:'/v3/lantern/',
  village:'/v4/town/',company:'/v4/company/stone.html',
  first:'/v4/first/',act:'/v4/acts/battle.html',choir:'/v4/choir/',ward:'/v4/varda/',works:'/v4/lantern/',phoenix:'/v4/lantern/',
  dungeon:'/v4/dungeon/',gallery:'/v4/visit/'
 };
 const fields=['first','act','choir','ward','works','phoenix'];
 const studies=[...fields,'company','village','dungeon'];
 const plain={'':'menu',menu:'menu',map:'map',town:'village',diary:'diary',show:'show',scene:'scene',summons:'summons',prologue:'prologue',first:'first',glassfen:'first',choir:'choir',visit:'gallery',diorama:'gallery',dungeon:'dungeon'};
 const file=real.pathname.slice((root+'game/').length).replace(/\.html$/,''),room=rooms[file]||rooms.menu;
 const params=()=>{const q=new URLSearchParams(real.search);q.delete('study');const s=q.toString();return s?'?'+s:''};
 const address=()=>real.origin+room+params()+real.hash;
 const packed=u=>u.origin===real.origin&&u.pathname.startsWith(root+'game/');

 // The fitting room of any act is the company diorama. It remembers which
 // room it stands for and where it was opened from.
 function company(u,q,tab){
  const path=u.pathname.replace(/^\/(?:v\d\/)?/,'/v4/');
  if(tab){q.set('screen','jobs');q.delete('panel')}
  const there=new URLSearchParams({room:path+(q.size?'?'+q:'')});
  there.set('back',file==='company'?asked.get('back')||'/v4/map/':room.replace('/v3/','/v4/')+params()+real.hash);
  if(tab)there.set('tab',tab);
  return ['company',there];
 }
 function chart(u){
  const q=new URLSearchParams(u.search),screen=q.get('screen');
  const [,edition='',path]=u.pathname.match(/^\/(?:v([234])\/)?(.*)$/);
  const [door]=path.replace(/(?:index|stone)\.html$/,'').split('/');
  if(path.startsWith('acts/battle.html'))return ['act',q];
  if(door==='acts')return ['chapters',q];
  if(edition==='2'&&!door)return ['choir',q];
  if(door==='company')return ['company',q];
  if(door==='jobs')return q.has('classic')?['jobs',q]:company(u,q);
  if(door==='varda'||door==='lantern'){
   if(!q.has('classic')&&screen==='jobs')return company(u,q);
   if(door==='lantern'&&screen==='gems')return company(u,q,'gems');
   if(screen!=='battle')return [door,q];
   return [door==='varda'?'ward':q.get('battle')==='firebird'&&q.get('heroic')!=='1'?'phoenix':'works',q];
  }
  return [plain[door]||'menu',q];
 }
 // Doors inside a study lead to another study, or back to the gallery.
 function inside([name,q],u){
  // The late villages share their own host with their shops. Returning
  // through the generic village route would land the player in Act II.
  if(name===file&&(file==='varda'||file==='lantern')&&
    ['town','village','market','tavern','contracts','workshop'].includes(q.get('screen')))return [name,q];
  if(name==='village'||['town','village','market','tavern'].includes(q.get('screen')))return ['village',new URLSearchParams(file==='village'?q:{region:'2'})];
  if(name==='company'&&file!=='company')return ['company',new URLSearchParams()];
  if(!studies.includes(name)||name===file&&u.search&&q.get('battle')!==asked.get('battle'))return ['gallery',new URLSearchParams()];
  return [name,q];
 }
 const locate=href=>new URL(href,address());
 function open(u){
  if(u.origin!==real.origin||packed(u))return u;
  let way=chart(u);if(study)way=inside(way,u);
  const [name,q]=way;if(study&&name!=='gallery')q.set('study','1');
  const s=q.toString();
  return new URL(root+'game/'+name+'.html'+(s?'?'+s:'')+u.hash,real.href);
 }
 const go=(href,swap)=>{const u=open(locate(href));swap?real.replace(u.href):real.assign(u.href)};

 const place={
  study,room,go,
  get href(){return address()},set href(v){go(v)},
  get pathname(){return room},get search(){return params()},set search(v){go(room+(v&&v[0]!=='?'?'?':'')+v)},
  get hash(){return real.hash},set hash(v){real.hash=v},
  get origin(){return real.origin},get host(){return real.host},get hostname(){return real.hostname},get port(){return real.port},get protocol(){return real.protocol},
  assign:v=>go(v),replace:v=>go(v,true),reload:()=>real.reload(),toString:address,
  // Where the last page believed it was.
  get from(){
   try{
    const u=new URL(document.referrer);if(!packed(u))return '';
    const q=new URLSearchParams(u.search);q.delete('study');
    return u.origin+(rooms[u.pathname.slice((root+'game/').length).replace(/\.html$/,'')]||'/')+(q.size?'?'+q:'')+u.hash;
   }catch{return ''}
  }
 };
 Object.defineProperty(window,'__place',{value:place});

 // A battle study opens straight on the field.
 if(study&&fields.includes(file)){
  for(const [k,v] of [['v','3'],['screen','battle'],['arrived','1']])asked.set(k,v);
  if(file==='phoenix')asked.set('battle','firebird');
  history.replaceState(history.state,'',real.pathname+'?'+asked);
 }
 document.documentElement.dataset.battle=asked.get('battle')||file;

 function report(){
  if(!window.parent||window.parent===window)return;
  const q=new URLSearchParams(real.search);
  window.parent.postMessage({crown:file,study,battle:q.get('battle')||'',heroic:q.get('heroic')==='1',region:q.get('region')},real.origin);
 }

 for(const key of ['pushState','replaceState']){
  const original=history[key].bind(history);
  history[key]=(state,title,url)=>{
   if(url===undefined||url===null)return original(state,title);
   const u=open(locate(url));
   if(u.pathname===real.pathname){
    original(state,title,u.href);
    if(study&&file==='village')report();
    return;
   }
   key==='pushState'?real.assign(u.href):real.replace(u.href);
  };
 }
 addEventListener('click',e=>{
  const a=e.target.closest?.('a[href]');
  if(!a||e.defaultPrevented||e.button)return;
  const href=a.getAttribute('href');
  if(!href||href[0]==='#')return;
  // Keep the native link to the containing shell, including when the
  // packaged game lives in a subdirectory or opens in another tab.
  if(a.pathname===root+'index.html'&&a.hash==='#dioramas')return;
  const u=locate(href);
  if(u.origin!==real.origin||packed(u))return;
  e.preventDefault();go(u);
 });
 // The frame around the game keeps its own title and address in step.
 if(window.parent!==window)addEventListener('DOMContentLoaded',report);
 if(study&&file==='village')addEventListener('popstate',report);
})();
