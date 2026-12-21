// Read-only Heroic choices shared by Chapter Select, the painted map and
// the result screen. Each battle mode has its own journal and launch link.
import {campaign3,illustratedRoot} from '../routes.mjs';
import {lord} from './legend.mjs';
import {rewards,rewardNote} from './rewards.mjs';
import {rewardPlate} from './rewards-plates.mjs';
import {mark,emblem} from './choice-art.mjs';

const includes=(ids,id)=>Array.isArray(ids)&&ids.includes(id);
const esc=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export function choice(id,profile,heroic=profile?.heroic){
 const boss=campaign3()&&lord(id);
 if(!boss)return null;
 const ready=includes(profile?.cleared,id);
 const won=ready&&includes(heroic?.cleared??profile?.heroic?.cleared,id);
 const ending=won&&heroic?.ending===id;
 const held=ready&&includes(heroic?.pending,id);
 // Replaying a hunt doesn't erase the earned crown on the map.
 const key=!ready?'locked':won?'won':held?'held':'available';
 const status=!ready?'Locked':ending?'Ending':held?'Resume':won?'Won':'Unlocked';
 return {id,boss,ready,won,ending,held,key,status,alternate:id==='daybreak'};
}

export const seal=c=>c?'<b class="hc-seal" data-hc="'+c.key+'" aria-hidden="true">'+mark(c.key)+'</b>':'';
export const stateLabel=c=>c?', Heroic '+(c.won?'won':c.held?'in progress':c.status.toLowerCase())+
 (c.ending?', ending ready':c.won&&c.held?', replay in progress':'')+(c.alternate?', alternate ending':''):'';

export function trigger(c){
 if(!c)return '';
 const tip=!c.ready?'Win this battle on Standard to unlock Heroic':c.alternate?
  'View the alternate ending challenge and four prizes':'View the challenge and four prizes';
 return '<button type="button" class="hc-trigger" data-hc="'+c.key+'" aria-haspopup="dialog" '+
  'aria-label="Heroic '+c.status.toLowerCase()+' · '+esc(c.boss.name)+' · '+
  (c.alternate?'Alternate ending':'Challenge details')+'" title="'+tip+'">'+mark(c.key)+
  '<span>Heroic<small>'+c.status+'</small></span></button>';
}

export function prizes(id){
 const set=rewards(id);
 if(!set)return '';
 return '<ul class="hc-prizes">'+Object.entries(set).map(([slot,name])=>
  '<li><i class="hc-gift">'+(slot==='summon'?emblem(lord(id).order):rewardPlate(id,slot))+'</i>'+
  '<small>'+slot[0].toUpperCase()+slot.slice(1)+'</small><b>'+esc(name)+'</b>'+
  '<span>'+esc(rewardNote(id,slot))+'</span></li>').join('')+'</ul>';
}

export function links(c,back){
 if(!c?.ready)return {};
 const base=illustratedRoot()+'lantern/?v=3&screen=';
 const exit='&back='+(back==='chapters'?'chapters':'map');
 const href=(page,replay=false)=>base+page+'&battle='+c.id+'&heroic=1'+(replay?'&replay=1':'')+exit;
 return {
  launch:href(c.ending?'ending':c.held?'battle':'scene'),
  opening:href('scene',true),
  ending:c.won?href('ending',true):'',
  relics:c.won?base+'relics&battle='+c.id+'&panel=heroic&reward='+c.id+exit:''
 };
}

export function charter(c,title,back){
 const {id,boss,ready,held,won,ending,alternate}=c;
 const route=links(c,back);
 const label=ending?(alternate?'Play alternate ending':'Play Heroic ending'):held?'Resume Heroic':
  won?'Replay Heroic':alternate?'Challenge the wolf':'Challenge '+boss.name.split(',')[0];
 const action=ready?'<a class="hc-accept" href="'+esc(route.launch)+'">'+esc(label)+'</a>':
  '<button class="hc-accept" disabled>Heroic locked</button>';
 const line=!ready?'Win '+esc(title)+' on Standard to unlock this challenge.':
  ending?'Victory recorded. The ending awaits.':held?'Your Heroic battle is in progress.':
  won?'Heroic victory recorded. All four prizes are yours.':'Optional challenge · Your Standard battle is saved separately.';
 const story=alternate?'<p class="hc-branch" id="hc-story"><b>Alternate ending</b> Your Standard story and epilogue stay intact.</p>':'';
 const tip=alternate?'<p>Bring two companions for the 13-round fight. Each wheel drenches one claw and interrupts its swing. Cast Storm along the running mill race.</p>':'';
 const film=(url,caption)=>url?'<a href="'+esc(url)+'">'+caption+'</a>':'';
 return '<button type="button" class="hc-close" data-hc-close aria-label="Close challenge" autofocus>×</button>'+
  '<div class="hc-banner">'+emblem(boss.order)+'<div><small>Heroic · '+esc(title)+'</small>'+
  '<h2 id="hc-name">'+esc(boss.name)+'</h2><p id="hc-status">'+line+'</p></div></div>'+
  '<div class="hc-copy">'+story+'<p>'+esc(boss.challenge)+'</p><p class="hc-goal">'+esc(boss.objective)+'</p>'+tip+
  '<h3 class="hc-heading">'+(won?'Prizes earned':'First Heroic victory · Four prizes')+'</h3>'+prizes(id)+
  (ready?'<div class="hc-films">'+film(route.opening,alternate?'Watch Heroic opening':'Watch opening')+
   film(route.ending,alternate?'Watch alternate ending':'Watch ending')+
   film(route.relics,'Fit prizes')+'</div>':'')+'</div>'+
  '<div class="hc-bottom"><button type="button" data-hc-close>Back to Standard</button>'+action+'</div>';
}

export function showChoice(source,c,title,back){
 if(!source||!c||document.getElementById?.('hc-choice')?.open)return;
 const dialog=document.createElement('dialog');
 dialog.id='hc-choice';
 dialog.setAttribute('aria-labelledby','hc-name');
 dialog.setAttribute('aria-describedby',c.alternate?'hc-status hc-story':'hc-status');
 dialog.innerHTML=charter(c,title,back);
 dialog.onclick=e=>{
  if(e.target.closest('[data-hc-close]'))dialog.close();
  else if(e.target===dialog){
   const b=dialog.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  }
 };
 dialog.onclose=()=>{
  dialog.remove();
  if(source.isConnected)source.focus({preventScroll:true});
 };
 document.body.append(dialog);
 dialog.showModal();
}
export {emblem};
