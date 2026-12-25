// The campaign is written for a site where /v4/map/ and /v4/lantern/?battle=…
// are addresses. The packaged copy is a folder of plain files. This script
// stands between the two: the game keeps reading and asking for its own
// addresses, and every one of them opens the matching file.
//
// The copy packed with Version 4b answers to /v4b/ instead of /v4/.
//
// tools/stage-artifact.mjs points the game's `location` at `__place`, its
// root-relative assets at `__root` and its `import.meta.url` at `__at()`.
(()=>{
 const real=window.location,root=new URL('../',real.href).pathname,asked=new URLSearchParams(real.search);
 window.__root=root;
 window.__at=path=>new URL(root+path,real.href).href;

 // Each file, and the address its modules believe they are at.
 const rooms={
  menu:'/v4/menu/',prologue:'/v4/prologue/',map:'/v4/map/',acts:'/v4/acts/',jobs:'/v4/jobs/',diary:'/v4/diary/',
  show:'/v4/show/',scene:'/v4/scene/',summons:'/v4/summons/',town:'/v4/town/',first:'/v4/first/',
  battle:'/v4/acts/battle.html',company:'/v4/company/',stone:'/v4/company/stone.html',choir:'/v4/choir/',varda:'/v4/varda/',lantern:'/v4/lantern/',glassfen:'/v4/glassfen/',dungeon:'/v4/dungeon/'
 };
 const file=real.pathname.slice((root+'game/').length).replace(/\.html$/,''),room=rooms[file]||rooms.menu;
 const address=()=>real.origin+room+real.search+real.hash;
 // The folder may stand at the top of its own address, where a room and a
 // file both begin with /v4/. A file never ends in a slash.
 const halls=new Set(Object.values(rooms));
 const packed=u=>u.origin===real.origin&&u.pathname.startsWith(root)&&!u.pathname.endsWith('/')&&!halls.has(u.pathname);

 function chart(u){
  const [,edition='',path]=u.pathname.match(/^\/(?:v(4b|[234])\/)?(.*)$/);
  const [door]=path.replace(/index\.html$/,'').split('/');
  if(path.startsWith('acts/battle.html'))return 'battle';
  if(path.startsWith('company/stone.html'))return 'stone';
  if(edition==='2'&&!door)return 'choir';
  return Object.prototype.hasOwnProperty.call(rooms,door)?door:'menu';
 }
 const locate=href=>new URL(href,address());
 function open(u){
  if(u.origin!==real.origin||packed(u))return u;
  return new URL(root+'game/'+chart(u)+'.html'+u.search+u.hash,real.href);
 }
 const go=(href,swap)=>{const u=open(locate(href));swap?real.replace(u.href):real.assign(u.href)};

 const place={
  go,
  get href(){return address()},set href(v){go(v)},
  get pathname(){return room},get search(){return real.search},set search(v){go(room+(v&&v[0]!=='?'?'?':'')+v)},
  get hash(){return real.hash},set hash(v){real.hash=v},
  get origin(){return real.origin},get host(){return real.host},get hostname(){return real.hostname},get port(){return real.port},get protocol(){return real.protocol},
  assign:v=>go(v),replace:v=>go(v,true),reload:()=>real.reload(),toString:address,
  // Where the last page believed it was.
  get from(){
   try{
    const u=new URL(document.referrer);if(!packed(u))return '';
    return u.origin+(rooms[u.pathname.slice((root+'game/').length).replace(/\.html$/,'')]||'/')+u.search+u.hash;
   }catch{return ''}
  }
 };
 Object.defineProperty(window,'__place',{value:place});

 for(const key of ['pushState','replaceState']){
  const original=history[key].bind(history);
  history[key]=(state,title,url)=>{
   if(url===undefined||url===null)return original(state,title);
   const u=open(locate(url));
   if(u.pathname===real.pathname)return original(state,title,u.href);
   key==='pushState'?real.assign(u.href):real.replace(u.href);
  };
 }
 // Run after the game's own handlers, so a link it has handled stays handled.
 window.addEventListener('click',e=>{
  const a=e.target.closest?.('a[href]');
  if(!a||e.defaultPrevented||e.button)return;
  const href=a.getAttribute('href');
  if(!href)return;
  // Every page has a <base>, so a bare fragment would otherwise leave it.
  if(href[0]==='#'){e.preventDefault();if(href.length>1)real.hash=href;return}
  const u=locate(href);
  if(u.origin!==real.origin||packed(u))return;
  e.preventDefault();go(u.href);
 });
})();
