import {route} from '../v3/routes.mjs';
import {step,painting} from '../shrine/arrival-frame.mjs';
import {unlocked,trials} from '../trials/record.mjs';
import {themeOf} from './bestiary.mjs';
import {openRun,openFloor,singleFloor,active,drawer} from './run.mjs';
import {openSiege} from '../siege/run.mjs';

const q=new URL(location.href).searchParams,capture=q.has('capture');
const root=document.getElementById('folio'),load=document.getElementById('load');
const title=route('/v2/menu/');
const arts={crypt:'rimeway',foundry:'kiln',court:'daybreak',keep:'rampart'};
const dungeon=openRun();
// The title opens the castle by name, and to everyone.
const siege=q.has('siege'),choosing=q.has('sieges');
// The chapter list opens one floor. Without a number this is the run.
const single=!capture&&!siege&&unlocked()?singleFloor(q.get('floor')):0;
const battle=capture||siege||single||q.get('screen')==='battle'&&unlocked()&&active(dungeon.run)&&dungeon.run.stage!=='boon';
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

// The Lantern battle asks a book for its deployment and hands back every
// order. This one answers from the run, and never touches the campaign.
async function company(){
 const [{openBook,formation},{openCampaign},{summons}]=await Promise.all([
  import('../lantern/book.mjs'),import('../varda/save.mjs'),import('../varda/gear.mjs')]);
 const training=openCampaign('?v=2').profile;
 const {profile}=openBook(2,{inherited:summons(training),training,readonly:true});
 return {profile,kit:formation(profile,'dungeon',2)};
}
async function play(){
 const {board}=await import('../v2/edition.mjs'),{chapter,dungeon:hall}=board;
 load.querySelector('small').innerHTML=siege?chapter.subtitle:'Floor '+hall.floor+' <b>✦</b> '+themeOf(hall.floor).name;
 load.querySelector('h1').textContent=chapter.title;
 painting(load,{image:new URL('../lantern/art/'+arts[hall.theme]+'.webp',import.meta.url).href,crop:'50% 42%'});
 step(load,'hud');
 const [{playBattle},{battleSettings},{profile,kit}]=await Promise.all([import('../lantern/battle.mjs'),import('../v2/preferences.mjs'),company(),
  ...['hud','overlay','battle'].map(name=>file('../lantern/'+name+'.css'))]);
 const alone=siege?openSiege(kit,{place:hall.place}):single&&openFloor(single,kit);
 if(!capture&&!alone&&!dungeon.enter())throw Error('The run could not be saved.');
 document.title=(siege?chapter.subtitle:'Floor '+hall.floor)+' · '+chapter.title+' · The Fallow Crown';
 Object.assign(document.body.dataset,{version:'2',page:'battle',chapter:'dungeon'});
 root.id='play';root.setAttribute('aria-label',chapter.title);
 const run=alone||dungeon.run;
 const book={profile,current:{battles:capture||!run.record?{}:{dungeon:run.record}},raw:{},
  formation:()=>capture&&!siege?{...kit,turnOrder:'party',dungeon:{seed:hall.seed,floor:hall.floor}}:(alone||dungeon).formation(),
  checkpoint:(id,start,log,s)=>(alone||dungeon).checkpoint(start,log,s),after:()=>alone?alone.after():({stage:dungeon.run.stage,lamps:dungeon.run.lamps})};
 const cleanup=await playBattle(root,{book,prefs:battleSettings('2'),edition:2,id:'dungeon',capture,ready:opened,
  step:name=>step(load,name),go:to=>alone?location[to==='again'?'reload':'assign'](siege?here({sieges:''}):route('/v2/acts/')+'#floor-'+single):location.replace(here())});
 addEventListener('pagehide',()=>cleanup?.(),{once:true});
}
// Four strongholds, each with its own picture and its own saved battle.
async function choose(){
 const [{mountSieges}]=await Promise.all([import('../siege/choose.mjs'),file('../siege/choose.css')]);
 document.body.dataset.page='sieges';document.title='Castle Siege · The Fallow Crown';
 mountSieges(root,{title,open:place=>here({siege:place})});
 opened();
}
async function hall(){
 step(load,'hud');
 const {mountHall}=await import('./hall.mjs');
 document.body.dataset.page='dungeon';
 mountHall(root,{dungeon,open:unlocked(),title,hard:trials().hard,
  async begin(options){
   const {kit}=await company();
   return dungeon.begin(kit,options);
  },
  enter:()=>location.assign(here({screen:'battle'}))});
 opened();
 addEventListener('storage',e=>{if(!e.key||e.key===drawer)location.reload()});
}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
await (choosing?choose():battle?play():hall());
