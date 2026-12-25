import {route} from '../v3/routes.mjs';
import {step,painting} from '../shrine/arrival-frame.mjs';
import {unlocked,trials} from '../trials/record.mjs';
import {themeOf} from './bestiary.mjs';
import {openRun,openFloor,openPlace,heldFloor,singleFloor,active,drawer} from './run.mjs';
import {everyone} from './crew.mjs';
import {arrivalPrint} from './prints.mjs';
import {openSiege} from '../siege/run.mjs';
import {openBattle} from '../v4/dioramas/record.mjs';

const q=new URL(location.href).searchParams,capture=q.has('capture');
const root=document.getElementById('folio'),load=document.getElementById('load');
const title=route('/v2/menu/');
const dungeon=openRun();
// The title opens the castle by name, and to everyone.
const siege=q.has('siege'),field=q.has('diorama'),nave=q.has('basilica'),choosing=q.has('sieges');
// The chapter list opens one floor at any time, as it does every battle.
// Without a number this is the run, which waits for the end of the story.
const single=capture||siege||field||choosing||nave?0:singleFloor(q.get('floor'));
const battle=capture||siege||field||nave||single||q.get('screen')==='battle'&&unlocked()&&active(dungeon.run)&&dungeon.run.stage!=='boon';
const file=(url,base=import.meta.url)=>new Promise((resolve,reject)=>{
 const link=document.createElement('link');
 link.rel='stylesheet';link.href=new URL(url,base).href;link.onload=resolve;link.onerror=reject;
 document.head.append(link);
});
load.querySelector('#rescue a').href=title;
const here=(params={})=>{
 const url=new URL(location.href);url.search=new URLSearchParams(params);url.hash='';
 return url.href;
};
function opened(){
 step(load,'ready');load.hidden=true;
 root.removeAttribute('aria-busy');document.body.dataset.ready='true';
}

// A floor on its own is open to everyone, and its address names the team.
const team=single||nave?q.get('party'):null;
// The Lantern battle asks a book for its deployment and hands back every
// order. This one answers from the run, and never touches the campaign.
async function company(party){
 const [{openBook,formation},{openCampaign},{summons}]=await Promise.all([
  import('../lantern/book.mjs'),import('../varda/save.mjs'),import('../varda/gear.mjs')]);
 const training=openCampaign('?v=2').profile;
 const own=openBook(2,{inherited:summons(training),training,readonly:true}).profile,profile=single||nave?everyone(own):own;
 return {profile,kit:formation(party?{...profile,fielded:party}:profile,'dungeon',2)};
}
async function play(){
 const {board}=await import('../v2/edition.mjs'),{chapter,dungeon:hall}=board;
 load.querySelector('small').innerHTML=siege||field?chapter.subtitle:nave?hall.nave.over+' <b>✦</b> '+hall.nave.name:'Floor '+hall.floor+' <b>✦</b> '+themeOf(hall.floor).name;
 load.querySelector('h1').textContent=chapter.title;
 const print=field||nave?null:arrivalPrint(board);
 if(field)painting(load,{image:new URL('../v4/dioramas/art/'+hall.diorama+'.webp',import.meta.url).href,crop:'50% 42%'});
 else if(nave)painting(load,{image:new URL('./art/basilica.webp',import.meta.url).href,crop:'50% 42%'});
 else if(print){
  load.style.setProperty('--crop',print.crop);load.style.setProperty('--portrait-crop',print.portrait);
  painting(load,{image:print.image});
 }
 step(load,'hud');
 const [{playBattle},{battleSettings},{profile,kit}]=await Promise.all([import('../lantern/battle.mjs'),import('../v2/preferences.mjs'),company(team?.split(',')),
  ...['hud','overlay','battle'].map(name=>file('../lantern/'+name+'.css'))]);
 const alone=siege?openSiege(kit,{place:hall.place}):field?openBattle(hall.diorama,kit):nave&&!capture?openPlace(kit):single&&openFloor(single,kit);
 if(!capture&&!alone&&!dungeon.enter())throw Error('The run could not be saved.');
 document.title=(siege||field||nave?chapter.subtitle:'Floor '+hall.floor)+' · '+chapter.title+' · The Fallow Crown';
 Object.assign(document.body.dataset,{version:'2',page:'battle',chapter:'dungeon'});
 root.id='play';root.setAttribute('aria-label',chapter.title);
 const run=alone||dungeon.run;
 const book={profile,current:{battles:capture||!run.record?{}:{dungeon:run.record}},raw:{},
  formation:()=>capture&&!siege&&!field?{...kit,turnOrder:'party',dungeon:{seed:hall.seed,floor:hall.floor}}:(alone||dungeon).formation(),
  checkpoint:(id,start,log,s)=>(alone||dungeon).checkpoint(start,log,s),after:()=>alone?alone.after():({stage:dungeon.run.stage,lamps:dungeon.run.lamps})};
 const cleanup=await playBattle(root,{book,prefs:battleSettings('2'),edition:2,id:'dungeon',capture,ready:opened,
  step:name=>step(load,name),go:to=>alone?location[to==='again'?'reload':'assign'](siege||field||nave?here({sieges:''}):route('/v2/acts/')+'#floor-'+single):location.replace(here())});
 addEventListener('pagehide',()=>cleanup?.(),{once:true});
}
// Four strongholds, four field battles and the basilica, each with its own picture and its own saved battle.
async function choose(){
 const [{mountSieges}]=await Promise.all([import('../siege/choose.mjs'),file('../siege/choose.css')]);
 document.body.dataset.page='sieges';document.title='Castle Siege · The Fallow Crown';
 mountSieges(root,{title,open:place=>here({siege:place}),enter:id=>here({diorama:id}),kneel:here({basilica:''})});
 opened();
}
async function floor(){
 step(load,'hud');
 const [{mountFloor},{profile}]=await Promise.all([import('./hall.mjs'),company()]);
 document.body.dataset.page='dungeon';
 mountFloor(root,{floor:single,profile,back:route('/v2/acts/')+'#floor-'+single,
  enter:party=>location.replace(here({floor:single,party:party.join()}))});
 opened();
}
async function hall(){
 step(load,'hud');
 const open=unlocked(),{mountHall}=await import('./hall.mjs');
 // Without a readable campaign the page still opens, and Begin says why not.
 const profile=open?await company().then(c=>c.profile,err=>{console.error(err);return null}):null;
 document.body.dataset.page='dungeon';
 mountHall(root,{dungeon,open,title,profile,hard:trials().hard,
  async begin({party,...options}){
   const {kit}=await company(party);
   return dungeon.begin(kit,options);
  },
  enter:()=>location.assign(here({screen:'battle'}))});
 opened();
 addEventListener('storage',e=>{if(!e.key||e.key===drawer)location.reload()});
}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
// A floor left halfway resumes with the team it started with.
await (choosing?choose():single&&team===null&&heldFloor()?.floor!==single?floor():battle?play():hall());
