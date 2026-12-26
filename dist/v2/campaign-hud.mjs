import {isV5} from '../v5/film/edition.mjs';
// Presentation only. The journal owns changes to stock, JP and equipment.
// A resumed encounter can have a different job and party from the village.
import {icon} from '../shrine/icons.mjs';
import {job,item,rank,battleArt} from '../shrine/jobs.mjs';
import {supplies} from '../shrine/provisions.mjs';
import {winterTown} from '../shrine/winter-index.mjs';
import {travel} from './acts/profile.mjs';
import {arch} from '../shrine/battle-ornaments.mjs';
import {supplyText} from './acts/kit.mjs';
import {route,isV4} from '../v3/routes.mjs';
import {artCopy} from '../v3/command/weather.mjs';

const url=s=>s.replaceAll('&','&amp;');
const link=(to,pic,label)=>'<a href="'+url(to)+'">'+icon(pic)+label+'</a>';
const number=n=>n.toLocaleString('en-US');
const onDuty=vm=>vm.state.units.find(u=>u.id==='mara')?.loadout?.job||vm.profile?.job;
const village=route=>route.north?winterTown.name:'Reedmarket';
const balance=(vm,id)=>vm.profile?number(vm.profile.jp[id])+' JP':'';
const pending=vm=>vm.earned&&!vm.state.result?'+'+number(vm.earned)+' JP':'';
export const destinations=mapId=>travel(mapId,'battle');

// Keep the current pin when leaving a battle. Only a story victory
// reveals the road to the following chapter. Contracts are side trips.
export const mapHref=id=>route('/v2/map/?battle='+encodeURIComponent(id)+'&back=battle');
export const mapURL=id=>url(mapHref(id));
export function nextChapter(chapters,id){
 const road=chapters.filter(c=>!c.contract);
 const index=road.findIndex(c=>c.id===id);
 if(index<0)return null;
 const next=road[index+1];
 if(!next)return id==='thresh'?{href:route('/varda/?v=2'),title:'Act III · A Queen for an Hour'}:null;
 return {href:route('/v2/map/?battle='+encodeURIComponent(next.id)+'&amp;from='+encodeURIComponent(id)),title:next.title};
}

// Two enameled sprigs flank a raised cross. The outer gold follows the
// same gradient as the arched frames, including under a modal backdrop.
const sprig='<path d="M0 12H38Q49 12 59 4Q57 12 42 12Q52 12 58 19Q46 12 38 13H0Z"/>'+
 '<path d="M35 11Q26 11 22 4Q33 4 35 11M31 14Q26 20 18 18Q21 14 31 14M45 9Q35 8 34 2Q43 3 45 9M45 15Q38 23 31 21Q35 16 45 15"/>'+
 '<path d="M51 12 57 9 61 12 57 15Z" fill="#60c6b7" stroke="#fbcb73"/><circle cx="14" cy="12" r="2"/>';
export const filigree='<svg class="finial" viewBox="0 0 140 24" aria-hidden="true" focusable="false">'+
 '<g fill="url(#bh-leaf)">'+sprig+'<g transform="translate(140 0) scale(-1 1)">'+sprig+'</g>'+
 '<path d="M70 0 74 6 82 12 74 18 70 24 66 18 58 12 66 6Z"/>'+
 '<path fill="#7e2021" d="M70 3 74 9 79 12 74 15 70 21 66 15 61 12 66 9Z"/>'+
 '<path d="M68 6H72L71 11 76 10V14L71 13 72 18H68L69 13 64 14V10L69 11Z"/>'+
 '<path fill="#fff4c1" d="M70 9 72 12 70 15 68 12Z"/></g></svg>';

// Read the resolver's actual queue. A broken part, interrupted attack or
// fallen hero can change the length and order of this list during a round.
export function timeline(s,picture){
 const lineup=s.timeline.map(id=>s.units.find(u=>u.id===id)).filter(u=>u?.hp);
 if(!lineup.length)return '';
 return '<div class="initiative">'+filigree+'<ol aria-label="Turn order this round">'+lineup.map((u,i)=>{
  const hero=u.side==='hero',turn=i===0?'Now':i===1?'Next':'Turn '+(i+1);
  const label=turn+' · '+u.name+' · '+u.hp+' HP'+(hero?' · '+u.ap+' AP':'');
  return '<li><button class="party '+(hero?'friend':'foe')+(i?'':' picked')+'" data-do="details" data-key="'+u.id+
    '" title="'+label+'" aria-label="Inspect '+label+'"'+(i?'':' aria-current="step"')+'>'+
    picture(u)+arch+'<b style="--hp:'+100*u.hp/u.max+'%"></b><small>'+(i<2?turn:i+1)+'</small></button></li>';
 }).join('')+'</ol></div>';
}

function homeward(vm,route){
 return vm.state?.result==='win'&&!vm.saveWarning?travel(route.id,'closing'):route;
}
export function fieldLinks(vm,route){
 route=homeward(vm,route);
 const id=onDuty(vm);
 const text=pending(vm)||balance(vm,id);
 return '<nav class="field-links" aria-label="Campaign">'+link(route.town,'home','Village')+
  link(route.jobs,'job-'+(id||'warden'),'Jobs'+(text?'<span>'+text+'</span>':''))+'</nav>';
}
export function battleCredit(vm){
 return pending(vm)||balance(vm,onDuty(vm));
}

export function companyLinks(vm,route){
 route=homeward(vm,route);
 const id=onDuty(vm),trade=job(id);
 const title=trade?trade.name+(vm.profile?' · Rank '+rank(vm.profile,id):''):'Company';
 const bank=balance(vm,id),inPlay=pending(vm);
 return '<section class="field-ledger"><header>'+icon('job-'+(id||'warden'))+'<strong>'+title+'</strong><span>'+bank+'</span></header>'+
  (inPlay?'<div class="in-play">'+inPlay+' earned this battle · Banked at the end</div>':'')+
  '<nav aria-label="Campaign">'+link(route.town,'home','<span>'+village(route)+'<small>Village'+(vm.profile?' · '+number(vm.profile.silver)+' silver':'')+'</small></span>')+
  link(route.jobs,'jobs','<span>'+(isV5()?'Company':'Jobs &amp; gear')+'<small>Train and equip</small></span>')+'</nav></section>';
}

// Foreground one exceptional unlock. The complete list stays in the report.
export function firstGift(r){
 if(r?.summons?.length)return {highlight:'Summon · '+battleArt(r.summons[0]).name,awardIcon:r.summons[0]};
 if(r?.jobs?.length)return {highlight:'New job · '+job(r.jobs[0]).name,awardIcon:'job-'+r.jobs[0]};
 if(r?.items?.length)return {highlight:'New gear · '+item(r.items[0]).name,awardIcon:r.items[0]};
 return {};
}
export function earnings(rewards){
 if(!rewards)return '';
 const {jp,silver,items=[],jobs=[],summons=[],job:id}=rewards;
 const unlock=(pic,title,name)=>'<li>'+icon(pic)+'<span>'+title+'</span><strong>'+name+'</strong></li>';
 const loot=summons.map(key=>unlock(key,'Summon · Arts',battleArt(key).name)).join('')+
  jobs.map(key=>unlock('job-'+key,'New job',job(key).name)).join('')+
  items.map(key=>unlock(key,'New gear',item(key).name)).join('');
 return '<section class="spoils" aria-label="Battle rewards"><div>'+icon('job-'+id)+
  '<span>'+job(id).name+'</span><strong>+'+number(jp)+' JP</strong></div>'+
  (silver?'<div>'+icon('coin')+'<span>Silver</span><strong>+'+number(silver)+'</strong></div>':'')+
  (loot?'<ul>'+loot+'</ul>':'')+'</section>';
}

export function orderPrice(o,s){
 if(o.group==='bag')return '×'+number(s.bag[o.id]);
 if(o.id==='guard'&&isV4()&&s.timeline)return 'All remaining AP';
 const ap=o.ap!=null?o.ap+' AP':o.id==='jump'?'Move':'';
 return [ap,o.cost&&o.cost+' ◆',o.uses!=null&&o.uses+' left'].filter(Boolean).join(' · ')||'Free';
}

function entry(o,s,pic,board){
 const bag=o.group==='bag',detail=bag?[supplyText(o.id),o.reason].filter(Boolean).join(' '):artCopy(s,board,o);
 const label=o.label;
 const cost=orderPrice(o,s);
 const info=label+' · '+cost.replace('◆','Focus')+'. '+detail;
 return '<button data-do="'+o.id+'" title="'+info+'" aria-label="'+info+'" aria-disabled="'+!o.enabled+'">'+pic(o.id)+
  '<span><strong>'+label+'</strong><small>'+cost+'</small><span class="explain">'+detail+'</span></span></button>';
}

export function orders(vm,items,pic,board){
 const {state:s,mode}=vm,bag=mode==='bag';
 const actor=s.units.find(u=>u.id===s.active),mara=s.units.find(u=>u.id==='mara');
 let list=items.filter(o=>o.group===(bag?'bag':'art'));
 let subtitle=(actor.maxAP?'<b class="ap-stock">'+actor.ap+' AP</b> · ':'')+'◆ '+actor.focus+' / '+actor.maxFocus+' Focus';
 if(bag){
  subtitle=s.bagUsed?'Used this round':'One per round · '+(s.timeline?'0 AP':'No action');
  if(actor!==mara){
   subtitle=s.bagUsed?'Used this round':mara.hp?'Use on Mara’s turn':'Mara has fallen';
   list=[];
  }
 }
 const stock=bag&&!list.length?supplies.map(({id,name})=>'<span>'+icon(id)+name+' <strong>×'+number(s.bag[id])+'</strong></span>').join(''):'';
 const label=bag?'Bag':'Arts';
 return '<section class="field-orders '+(bag?'satchel':'artbook')+'" aria-label="'+label+'">'+
  '<header><strong>'+label+'</strong><span>'+subtitle+'</span>'+filigree+
  '<button data-do="cancel" title="Close '+label+' (Esc)" aria-label="Close '+label+'">'+icon('close')+'</button></header>'+
  (list.length?'<div class="field-choices" data-count="'+list.length+'">'+list.map(o=>entry(o,s,pic,board)).join('')+'</div>':
   bag?'<div class="field-stock">'+stock+'</div>':'')+'</section>';
}

export const turns='<h3>Turn order</h3><p>Follow the portraits marked Now and Next. Each hero starts with 3 action points (AP). Tap a portrait to inspect that combatant. When AP runs out or you choose End turn, any enemies before the next hero act automatically.</p>'+
 '<p>Move once for 1 AP. Attacks and most Arts cost 2 AP. Lantern, repairs and objective orders cost 1 AP. Arts also use Focus (◆). Strike restores 1 Focus. Guard uses the remaining AP, restores 1 Focus and halves incoming damage.</p>'+
 (isV4()?'<p>When a move leaves AP to spend, its forecast assumes every hero passes until the round ends. Guard and End turn show what happens before your next order.</p>':'');

export const guide='<h3>Bag and supplies</h3><p>Mara can use one item each round without spending AP. Confirming the order spends the item immediately. Visit the village market to buy more.</p>'+
 '<h3>Jobs and companions</h3><p>Mara earns 4 job points (JP) for a move, 8 for an action and 4 for each parry or finishing blow. Victory adds 16 JP and silver. Defeat adds 4 JP. The battle must end to keep the points.</p>'+
 '<p>Spend JP '+(isV5()?'in Company':'on the Jobs screen')+'. Visit a tavern to hire companions and choose up to two to deploy. Restart a battle in progress to take a new party, supplies or equipment into the field.</p>';

// The action bar has a fixed set of slots. Keep the title short even for
// long signature names, which appear in the order sheet and the forecast.
export function actionPoints(id,obj,arts,choice){
 if(id==='bag')return '0 AP';
 if(id==='guard'&&isV4())return 'Ends turn';
 if(id==='arts'){
  if(choice?.group==='art')return choice.ap+' AP';
  const costs=arts.map(o=>o.ap);
  const min=Math.min(...costs),max=Math.max(...costs);
  return costs.length?(min===max?min:min+'–'+max)+' AP':'';
 }
 return obj.ap!=null?obj.ap+' AP':'';
}

export function handoff(s,q){
 const get=id=>s.units.find(u=>u.id===id)?.name;
 const names=[get(q.enemy),get(q.next)].filter(Boolean);
 return names.length?'Next · '+names.join(' → '):'';
}

export function currentAP(u){
 const effects=[[u.ward,'guard','Warded'],[u.light,'lantern','Lantern'],[u.poison,'leaf','Poisoned']]
  .filter(([value])=>value).map(([,id,label])=>'<i title="'+label+'" aria-label="'+label+'">'+icon(id)+'</i>').join('');
 return '<span class="reserve"><b class="ap-stock">'+u.ap+' / '+u.maxAP+' AP</b>'+effects+'</span>';
}
