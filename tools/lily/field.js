// Keep legacy /play/ links on the lily. Every siege and field in this
// edition uses the same entry point and the campaign's standard save keys.
(()=>{
 const url=new URL(document.baseURI),query=url.searchParams;
 const key=['sieges','siege','diorama'].find(name=>query.has(name));
 const view=query.get('tabletop'),params=new URLSearchParams();
 if(key)params.set(key,query.get(key));
 else params.set('diorama','bloom');
 if(view==='0'||view==='1')params.set('tabletop',view);
 url.search=params;
 window.__place=Object.assign(url,{
  room:'/v4/dungeon/',study:false,from:'',reload:()=>location.reload(),
  assign:to=>location.assign(to),replace:to=>location.replace(to)
 });
 const data=document.documentElement.dataset;
 data.battle='dungeon';
 // Only the two quick-play links have already shown the lily introduction.
 if(!key)data.fieldOnly='bloom';
})();
