import {route as editionURL} from '../v3/routes.mjs';
import {story} from './story.mjs';

const pages=['town','tavern','market','contracts','jobs','workshop','diary'];
const views=['tavern','jobs','workshop','diary'];
const parse=token=>{
 const [,page,view]=/^([a-z]+)(?:-([a-z0-9-]{1,40}))?$/.exec(token)||[];
 return pages.includes(page)?{page,view:views.includes(page)?view:undefined}:null;
};
const name=({page,view})=>page+(view?'-'+view:'');

// Starting a second encounter would overwrite the first one's unplayed
// ending. On a victory detour, play the earned film before the chosen pin.
export function battleAction(ctx,id){
 const pending=ctx.pending.includes(id);
 const ending=ctx.returnTo?.page==='closing'&&ctx.returnTo.id===ctx.ending;
 const href=ending?ctx.link('closing',ctx.ending,id===ctx.ending?{}:{nextBattle:id}):
  ctx.link(pending?'battle':'opening',id);
 return {pending,ending,href};
}

// Each village page can occur once. Revisiting a shop shortens the return
// path instead of bouncing between two shops. Never accept a URL as a target.
export function townRoutes(ctx,search,view=()=>''){
 const query=new URLSearchParams(search);
 const origin=ctx.back!==ctx.screen&&['chapters','atlas','diary','battle','closing'].includes(ctx.back)?ctx.back:'';
 const field=['battle','closing'].includes(origin)?ctx.returnTo?.id:undefined;
 const from=origin==='atlas'&&query.get('from')==='chapters'?'chapters':undefined;
 const seen=new Set([ctx.screen]),trail=[];
 for(const token of (query.get('via')||'').split('.',pages.length)){
  const entry=parse(token);
  if(!entry||seen.has(entry.page))break;
  seen.add(entry.page);
  trail.push(entry);
 }
 function visit(page,path,id=ctx.id,extra={},restore){
  const params={back:origin||undefined,from,via:path.map(name).join('.')||undefined,...extra};
  if(page==='tavern'&&restore)params.companion=restore;
  // Browsing another district in the diary never moves the party. Keep
  // the selected leaf in the trail and the field in each shop address.
  if(page==='diary')return ctx.link(page,restore||id,{...params,returnBattle:field});
  return ctx.link(page,field||id,params)+(page!=='tavern'&&restore?'#'+restore:'');
 }
 function link(page,id,extra){
  if(page==='atlas'&&(origin==='chapters'||from))return ctx.link(page,id,{back:'chapters',...extra});
  if(!pages.includes(page))return ctx.link(page,id,extra);
  if(page===ctx.screen)return visit(page,trail,id,extra);
  const at=trail.findIndex(entry=>entry.page===page);
  const path=at>=0?trail.slice(0,at):[...trail,{page:ctx.screen,view:view()}];
  return visit(page,path,id,extra);
 }
 const last=trail.at(-1);
 const back=last?.page||origin||(['town','diary'].includes(ctx.screen)?'atlas':ctx.screen==='contracts'?'tavern':'town');
 function previous(){
  if(last)return visit(last.page,trail.slice(0,-1),ctx.id,{},last.view);
  if(back==='chapters'){
   const current=ctx.chapter.contract?story.find(c=>!ctx.wins.includes(c.id))||story.at(-1):ctx.chapter;
   return ctx.edition==='1'?'/crown.html?screen=chapters&chapter='+current.id:editionURL('/v2/acts/#'+current.id);
  }
  return ctx.link(back,field||ctx.id,{back:from});
 }
 return {link,back,returnHref:previous()};
}
