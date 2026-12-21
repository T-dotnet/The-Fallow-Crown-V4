// Reedmarket and Loafbridge share prices and two deployment slots. Combat
// stats, item effects and the destination of a trade belong to the edition.
import {candidates,trade} from './provisions.mjs';
import {winterFormation} from './winter-index.mjs';
import {icon} from './icons.mjs';
import {emblem} from './treasure.mjs';
import {paintedPortrait} from './portraits.mjs';

const person=id=>candidates.find(c=>c.id===id);
const first=id=>person(id).name.split(' ')[0];
const northern=id=>winterFormation.includes(id);
export function company(profile,north){
 const available=candidates.filter(c=>north||!northern(c.id)||profile.roster.includes(c.id));
 if(north)available.sort((a,b)=>Number(northern(b.id))-Number(northern(a.id)));
 return available;
}

export function hiring(p,c){
 const hired=p.roster.includes(c.id),active=p.party.includes(c.id),full=p.party.length===2;
 const short=!hired&&p.silver<c.cost;
 const action=!hired?'hire':active?'bench':full?'swap':'deploy';
 const label=!hired?'Hire · '+c.cost+' silver':active?'Move to reserve':(full?'Swap in ':'Deploy ')+first(c.id);
 const hint=short?'Need '+(c.cost-p.silver)+' more silver.':!hired?
  (full?'Waits in reserve':'Joins the party')+' · '+(p.silver-c.cost)+' silver left after hiring.':
  active?'Slot '+(p.party.indexOf(c.id)+1)+' · '+(full?'⇄ switches starting positions.':'Reserve companions stay hired.'):
  full?'Choose who moves to reserve.':'Joins the party in slot '+(p.party.length+1)+'.';
 return {hired,active,short,action,label,hint};
}

// Check both operations against the normal tavern rules before the host
// saves. Replacing slot one must not move slot two to another starting tile.
export function exchangeCompanion(profile,incoming,outgoing){
 const off=trade(profile,'bench',outgoing);
 if(off===profile)return profile;
 const on=trade(off,'deploy',incoming);
 if(on===off||incoming===outgoing)return profile;
 return {...on,party:profile.party.map(id=>id===outgoing?incoming:id)};
}

export function positionControl(p){
 if(p.party.length!==2)return '<span>'+p.party.length+' / 2</span>';
 const label='Switch places · '+first(p.party[0])+' and '+first(p.party[1]);
 return '<button type="button" class="village-order" data-act="reorder" aria-label="'+label+
  '" title="'+label+'"><span aria-hidden="true">⇄</span><span>Switch places</span></button>';
}

export function swapPlaces(p){
 if(p.party.length!==2)return p;
 const [one,two]=p.party;
 if(one===two||!p.party.every(id=>person(id)&&p.roster.includes(id)))return p;
 return {...p,party:[two,one]};
}

// Navigation follows the grid actually on screen. The winter portraits
// occupy six columns on a wide screen and three on a narrow phone.
export function nextPortrait(e,selector){
 if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
 const card=e.target?.closest?.(selector);
 if(!card)return;
 const list=Array.from(card.parentElement.children),i=list.indexOf(card);
 const across=list.filter(node=>node.offsetTop===list[0].offsetTop).length;
 const target={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-across,ArrowDown:i+across,Home:0,End:list.length-1}[e.key];
 if(!Number.isInteger(target))return;
 e.preventDefault();
 if(target!==i)return list[target];
}
export function navigateCompany(e,root,choose){
 const card=nextPortrait(e,'[data-act="candidate"]');
 if(!card)return;
 choose(card.dataset.val);
 root.querySelector('.recruit.picked')?.focus();
}

// A native modal keeps keyboard focus and Escape in the current village.
// Only an explicit choice is returned. Opening or closing a sheet is free.
function show(dialog,body,commit){
 const label=dialog.getAttribute('aria-labelledby');
 dialog.setAttribute('aria-labelledby','prompt');
 dialog.innerHTML='<form class="village-sheet" method="dialog">'+body+
  '<button id="cancel" value="">Cancel</button></form>';
 dialog.returnValue='';
 dialog.onclose=()=>{
  dialog.onclose=null;
  if(label)dialog.setAttribute('aria-labelledby',label);
  else dialog.removeAttribute('aria-labelledby');
  if(dialog.returnValue)commit(dialog.returnValue);
 };
 dialog.showModal();
}

export function chooseSwap(dialog,p,id,hp,commit){
 const incoming=person(id);
 if(!incoming||hiring(p,incoming).action!=='swap')return;
 const rows=p.party.map((out,i)=>{
  const c=person(out);
  return '<button data-out="'+out+'" value="'+out+'"><img src="'+(paintedPortrait(out)||'/shrine/art/ally-'+out+'.jpg')+'" alt="">'+
   '<span>'+c.name+'<small>Slot '+(i+1)+' · '+c.title+' · '+hp(c)+' HP</small></span>'+icon('right')+'</button>';
 }).join('');
 show(dialog,'<h2 id="prompt" tabindex="-1" autofocus>Deploy '+incoming.name+'</h2><p>Who should move to reserve?</p>'+rows,out=>{
  const next=exchangeCompanion(p,id,out);
  if(next!==p)commit(next,incoming.name+' replaced '+person(out).name+'.');
 });
}

const balance=silver=>'<span class="currency">'+icon('coin')+silver+' <small>silver</small></span>';
export function purse(p){
 return '<button type="button" class="village-purse" data-act="bag" aria-haspopup="dialog" aria-label="Open bag · '+
  p.silver+' silver" title="View supplies and prices"><span>Bag</span>'+balance(p.silver)+'</button>';
}

export function openBag(dialog,snapshot,market,review){
 const rows=snapshot.items.map(item=>{
  const choice=(mode,price,disabled=false)=>{
   const label=(mode==='buy'?'Buy':'Sell');
   return '<button value="'+mode+'-'+item.id+'" aria-label="Review '+mode+' price for '+item.name+
    ' · '+price+' silver each"'+(disabled?' disabled':'')+'>'+label+' '+price+'</button>';
  };
  return '<li><span class="bag-art">'+emblem(item.mark)+'</span><div><strong>'+item.name+
   ' <b>× '+item.owned+'</b></strong><small>'+item.description+'</small></div><div class="bag-trade">'+
   choice('buy',item.cost)+choice('sell',item.sell,!item.owned)+'</div></li>';
 }).join('');
 show(dialog,'<header><h2 id="prompt" tabindex="-1" autofocus>Supply bag</h2>'+balance(snapshot.silver)+'</header>'+
  '<p>Choose a price to review the quantity at '+market+'.</p><ul>'+rows+'</ul>',value=>{
   const [mode,id]=value.split('-'),item=snapshot.items.find(row=>row.id===id);
   if(item&&(mode==='buy'||mode==='sell'&&item.owned))review(mode,id);
  });
}
