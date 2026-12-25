// Opens one diorama as a battle. The company comes from the campaign when
// there is one. Nothing here is written back to it.
import {route} from '../../v3/routes.mjs';
import {step,painting} from '../../shrine/arrival-frame.mjs';
import {openBattle} from './record.mjs';
import {everyone,lastTeam,chosen} from '../../dungeon/crew.mjs';

const q=new URL(location.href).searchParams,capture=q.has('capture');
const root=document.getElementById('folio'),load=document.getElementById('load');
const file=url=>new Promise((resolve,reject)=>{const link=document.createElement('link');link.rel='stylesheet';link.href=url;link.onload=resolve;link.onerror=reject;document.head.append(link)});
const {board}=await import('../../v2/edition.mjs'),{chapter,dungeon:{place}}=board;
const back='/v4/dioramas/#'+place;
load.querySelector('#rescue a').href=back;
load.querySelector('small').textContent=chapter.subtitle;load.querySelector('h1').textContent=chapter.title;
painting(load,{image:new URL('./art/'+place+'.webp',import.meta.url).href,crop:'50% 50%'});
step(load,'hud');

async function company(){
 const [{openBook,formation},{openCampaign},{summons}]=await Promise.all([import('../../lantern/book.mjs'),import('../../varda/save.mjs'),import('../../varda/gear.mjs')]);
 const training=openCampaign('?v=2').profile,profile=everyone(openBook(2,{inherited:summons(training),training,readonly:true}).profile);
 const party=q.get('party')?.split(',')??chosen(lastTeam(profile));
 return {profile,kit:formation(party.length?{...profile,fielded:party}:profile,'dungeon',2)};
}
const [{playBattle},{battleSettings},{profile,kit}]=await Promise.all([import('../../lantern/battle.mjs'),import('../../v2/preferences.mjs'),company(),
 ...['hud','overlay','battle'].map(name=>file('/lantern/'+name+'.css'))]);
const game=openBattle(place,kit);
document.title=chapter.title+' · Dioramas · The Fallow Crown';
Object.assign(document.body.dataset,{version:'2',page:'battle',chapter:'dungeon'});
root.id='play';root.setAttribute('aria-label',chapter.title);
const book={profile,current:{battles:capture||!game.record?{}:{dungeon:game.record}},raw:{},formation:game.formation,
 checkpoint:(id,start,log,s)=>capture||game.checkpoint(start,log,s),after:()=>({stage:'floor'})};
const cleanup=await playBattle(root,{book,prefs:battleSettings('2'),edition:2,id:'dungeon',capture,step:name=>step(load,name),
 ready(){step(load,'ready');load.hidden=true;root.removeAttribute('aria-busy');document.body.dataset.ready='true'},
 go:to=>to==='again'?location.reload():location.assign(back)});
addEventListener('pagehide',()=>cleanup?.(),{once:true});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
