// One ledger for the two editions. The host owns the profile, save and receipts.
import {supplies,trade as single} from './provisions.mjs';
import {emblem} from './treasure.mjs';

const accents=globalThis.document?.documentElement?.dataset?.edition==='v3'?
 import('../v3/settlements/accent.mjs').catch(()=>null):null;

const ceiling=Number.MAX_SAFE_INTEGER;
const count=n=>Number.isSafeInteger(n)&&n>=0;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const verb=mode=>mode==='sell'?'Sell':'Buy';
const coin='<span class="xc-coin" aria-hidden="true"></span>';

export function provisions(profile,catalog=supplies,describe){
 return {silver:profile.silver,items:catalog.map(item=>({...item,mark:item.id,
  description:describe?.(item.id)??item.description,owned:profile.bag[item.id],limit:ceiling}))};
}

// A price belongs to one unit. Stock is the merchant's finite inventory,
// when supplied. Owned and limit always refer to the player's bag.
export function quote(item,silver,mode='buy',quantity=1){
 const buy=mode==='buy',owned=item.owned??0,limit=item.limit??1,stock=item.stock??ceiling;
 const price=buy?item.price??item.cost:item.sale??item.sell;
 let reason=buy?item.buyReason:item.sellReason,max=0;
 if(!reason){
  if(!buy&&mode!=='sell')reason='Choose Buy or Sell.';
  else if(!count(silver)||!count(owned)||!count(limit)||!count(stock))reason='Reopen the shop to refresh your purse.';
  else if(buy&&item.local===false)reason='This shop only buys this item.';
  else if(!count(price))reason=buy?'Unavailable here.':'This item cannot be sold.';
  else if(buy){
   max=Math.min(stock,Math.max(0,limit-owned),price?Math.floor(silver/price):ceiling);
   if(!stock)reason='Sold out.';
   else if(owned>=limit)reason=limit===1?'You already own this item.':'Your bag is full.';
   else if(!max)reason='Need '+(price-silver)+' more silver.';
  }else{
   max=Math.min(owned,price?Math.floor((ceiling-silver)/price):ceiling);
   if(!owned)reason='None to sell.';
   else if(!max)reason='Your purse is full.';
  }
 }
 const ok=count(quantity)&&quantity>=1&&quantity<=max;
 if(!reason&&!ok)reason=max===1?'Choose one item.':'Choose a quantity from 1 to '+max+'.';
 const total=ok?price*quantity:null;
 return {price:count(price)&&(!buy||item.local!==false)?price:null,max,quantity,
  total,after:ok?silver+(buy?-total:total):null,owned,limit,
  carried:ok?owned+(buy?quantity:-quantity):owned,reason:reason||'',ok};
}

function receipt(mode,item,q){
 return (mode==='buy'?'Bought ':'Sold ')+q.quantity+' × '+item.name+' for '+q.total+' silver.';
}

// I–III have fixed, linear prices and no stack cap. Ask the correct city's
// rules for one trade, then apply the remaining identical units in O(1).
// A refused or partial trade always returns the original profile unchanged.
export function bulk(profile,mode,id,quantity,step=single){
 const fail=reason=>({ok:false,next:profile,reason});
 const item=supplies.find(i=>i.id===id);
 if(!item||!['buy','sell'].includes(mode)||!count(quantity)||!quantity)return fail('Choose a valid trade.');
 const q=quote({...item,owned:profile.bag?.[id],limit:ceiling},profile.silver,mode,quantity);
 if(!q.ok)return fail(q.reason);
 const first=step(profile,mode,id),one=first?.next??first;
 const sign=mode==='buy'?1:-1;
 if(!one||one===profile||one.silver!==profile.silver-sign*q.price||one.bag?.[id]!==q.owned+sign)
  return fail(first?.note||'Reopen the shop to refresh your purse.');
 const next=quantity===1?one:{...one,silver:q.after,bag:{...one.bag,[id]:q.carried}};
 return {ok:true,next,message:receipt(mode,item,q)};
}

export function catalogue(snapshot,{mode='buy',filter='all',search=''}={}){
 const needle=search.trim().toLowerCase();
 const items=snapshot.items??snapshot.goods;
 const rows=[];
 for(const item of items){
  if(needle&&![item.name,item.description,item.status].some(s=>s?.toLowerCase().includes(needle)))continue;
  const q=quote(item,snapshot.silver,mode);
  if(filter==='owned'&&!q.owned||filter==='ready'&&!q.ok)continue;
  // The later villages use their own illustrated kit, even where an item
  // shares the battlefield glyph of an earlier supply.
  rows.push({item:{...item},q,mark:snapshot.items?item.mark||item.id:item.id});
 }
 return rows;
}

const money=n=>n==null?'—':coin+n;
function row({item,q,mark}){
 const count='Owned '+q.owned+(q.limit===ceiling?'':' / '+q.limit);
 const stock=item.stock!=null?'Stock '+item.stock:'';
 const status=item.status||(item.local===false?'Sell only':stock);
 const label=[item.name,count,status,q.price==null?'':q.price+' silver',q.reason].filter(Boolean).join(' · ');
 return '<button type="button" class="xc-row" aria-label="'+esc(label)+'" aria-pressed="false" tabindex="-1" data-x-item="'+esc(item.id)+'">'+
  '<span class="xc-art">'+emblem(mark)+'</span><span class="xc-info"><span class="xc-name">'+esc(item.name)+
  '</span><span class="xc-small">'+esc(count+(status?' · '+status:''))+'</span></span>'+
  '<span class="xc-worth'+(q.ok?'':' xc-dim')+'">'+money(q.price)+'</span></button>';
}

function order({item,q,mark},mode){
 const op=verb(mode);
 const label=(item.status?[item.status]:[]).concat(item.stock!=null?['Stock '+item.stock]:[]).join(' · ');
 return '<div class="xc-heading"><span class="xc-art">'+emblem(mark)+'</span>'+
  '<div><div class="xc-title" role="heading" aria-level="3">'+esc(item.name)+'</div>'+
  '<div class="xc-description">'+esc(item.description)+'</div>'+
  (label?'<div class="xc-small">'+esc(label)+'</div>':'')+'</div></div>'+
  (q.limit>1?'<div class="xc-step" role="group" aria-label="Quantity">'+
   '<span class="xc-caption">Quantity</span><button type="button" data-x="less" aria-label="Decrease quantity">−</button>'+
   '<input type="number" inputmode="numeric" enterkeyhint="next" step="1" min="1" max="'+q.max+'" aria-label="Quantity to '+mode+'">'+
   '<button type="button" data-x="more" aria-label="Increase quantity">+</button>'+
   '<button type="button" data-x="max" aria-label="Maximum quantity">Max</button></div>':'')+
  '<div class="xc-totals"><span><span class="xc-caption">Owned</span><span data-x-owned></span></span>'+
  '<span><span class="xc-caption">Total</span><span data-x-total></span></span>'+
  '<span><span class="xc-caption"><span>Silver </span>after</span><span data-x-after></span></span></div>'+
  '<div class="xc-warning" role="status" data-x-reason></div>'+
  '<button class="xc-confirm" type="button" data-x="confirm">'+op+'</button>';
}

function style(doc){
 const href=new URL('./exchange.css',import.meta.url).href;
 if([...doc.querySelectorAll('link[rel="stylesheet"]')].some(link=>link.href===href))return;
 const link=doc.createElement('link');link.href=href;link.rel='stylesheet';doc.head.append(link);
}
const choice=(value,label)=>'<button type="button" data-x="'+value+'">'+label+'</button>';

// read() returns {silver,items} or the result of Lantern's offers().
// trade(mode,id,count) commits once and returns {ok,message?,reason?} or
// a Promise of that result. Re-read on every commit and external refresh.
export function mount(container,{read,trade,mode='buy',selected,quantity=1,note='',onMode,view}){
 const doc=container.ownerDocument;style(doc);
 const root=doc.createElement('section');
 root.className='fc-exchange';root.setAttribute('aria-label','Trade');
 root.innerHTML='<div class="xc-top"><div class="xc-tabs" role="group" aria-label="Trade direction">'+
  choice('buy','Buy')+choice('sell','Sell')+'</div><span class="xc-purse"></span></div>'+
  '<div class="xc-body"><div class="xc-index">'+
  '<div class="xc-filters" role="group" aria-label="Filter stock">'+
  choice('all','All')+choice('ready','Can afford')+choice('owned','Owned')+'</div>'+
  '<input class="xc-search" type="search" placeholder="Find an item" aria-label="Find an item">'+
  '<div class="xc-list" role="group" aria-label="Stock and unit prices"></div></div>'+
  '<div class="xc-order"></div></div><div class="xc-note" role="status"></div>';
 container.replaceChildren(root);
 const $=s=>root.querySelector(s);
 const button=key=>$('[data-x="'+key+'"]');
 const status=$('.xc-note'),search=$('.xc-search'),list=$('.xc-list'),detail=$('.xc-order');
 // Some village counters temporarily give the panel to a receipt. Restore
 // search and position only. Quantities, prices and stock are checked anew.
 let filter=['ready','owned'].includes(view?.filter)?view.filter:'all',rows,current,silver,busy=false,disposed=false;
 if(typeof view?.search==='string')search.value=view.search;
 function terms(keepInput=false){
  const {item}=current,q=quote(item,silver,mode,quantity),input=$('.xc-step input');
  if(input){
   if(!keepInput)input.value=String(quantity);
   input.disabled=busy||!q.max;
   input.setAttribute('aria-invalid',String(q.max>0&&!q.ok));
   button('less').disabled=busy||!q.max||quantity<=1;
   button('more').disabled=busy||!q.max||quantity>=q.max;
   button('max').disabled=busy||!q.max||quantity===q.max;
  }
  $('[data-x-owned]').textContent=q.owned+(q.ok?' → '+q.carried:'');
  $('[data-x-total]').innerHTML=money(q.total);
  $('[data-x-after]').textContent=q.after??'—';
  $('[data-x-reason]').textContent=q.reason;
  const confirm=button('confirm');
  confirm.disabled=busy||!q.ok;confirm.title=q.reason;
  confirm.textContent=busy?'Trading…':verb(mode)+(q.ok?' for '+q.total+' silver':'');
  confirm.setAttribute('aria-label',verb(mode)+' '+(q.ok?quantity+' × ':'')+item.name+(q.ok?' for '+q.total+' silver':''));
 }
 // Keep the illustrated rows and their scroll offset through each arrow key.
 function choose(next,focus){
  const old=list.querySelector('[aria-pressed="true"]');
  if(old){old.setAttribute('aria-pressed','false');old.tabIndex=-1}
  current=next;
  if(current?.item.id!==selected)quantity=1;
  selected=current?.item.id;
  detail.hidden=!current;
  detail.innerHTML=current?order(current,mode):'';
  if(!current){if(focus)button('all').focus({preventScroll:true});return}
  terms();
  const active=list.children[rows.indexOf(current)];
  active.setAttribute('aria-pressed','true');active.tabIndex=0;
  if(focus)active.focus({preventScroll:true});
  const a=active.getBoundingClientRect(),b=list.getBoundingClientRect();
  if(a.top<b.top)list.scrollTop+=a.top-b.top;
  else if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom;
 }
 function render(snapshot,focus=false){
  silver=snapshot.silver;
  search.hidden=(snapshot.items??snapshot.goods).length<9&&!search.value;
  rows=catalogue(snapshot,{mode,filter,search:search.value});
  const balance=$('.xc-purse');
  balance.innerHTML=money(silver)+' <span>silver</span>';
  balance.setAttribute('aria-label',silver+' silver');
  for(const key of ['buy','sell','all','ready','owned']){
   const choice=button(key);
   choice.setAttribute('aria-pressed',String(key===mode||key===filter));choice.disabled=busy;
  }
  button('ready').textContent=mode==='buy'?'Can afford':'Can sell';
  const scroll=list.scrollTop;
  const empty=search.value.trim()?'No matching items. Try another name.':
   filter==='owned'?'You own none of these items. Choose All to see the stock.':
   filter==='ready'?(mode==='buy'?'Nothing affordable right now.':'Nothing to sell right now.')+' Choose All to see prices.':
   'No items available.';
  list.innerHTML=rows.map(row).join('')||'<div class="xc-none" role="status">'+empty+'</div>';
  list.scrollTop=scroll;
  choose(rows.find(r=>r.item.id===selected)??rows[0],focus);
 }
 function refresh(){
  if(disposed||busy)return;
  const focused=list.contains(doc.activeElement),control=detail.contains(doc.activeElement)?doc.activeElement:null;
  render(read(),focused);
  if(control&&current){
   const fresh=control.dataset.x?button(control.dataset.x):$('.xc-step input');
   (fresh&&!fresh.disabled?fresh:list.querySelector('[aria-pressed="true"]')).focus({preventScroll:true});
  }
 }
 function reset(){quantity=1;status.textContent=note}
 async function submit(keyboard){
  const {item}=current;
  const before=quote(item,silver,mode,quantity);
  if(!before.ok)return;
  const fresh=read(),latest=(fresh.items??fresh.goods).find(i=>i.id===selected);
  const check=latest&&quote(latest,fresh.silver,mode,quantity);
  if(!check?.ok||fresh.silver!==silver||check.owned!==before.owned||check.price!==before.price){
   reset();refresh();status.textContent='Stock changed. Review the new total.';return;
  }
  busy=true;root.setAttribute('aria-busy','true');search.disabled=true;terms();
  let result;
  try{result=await trade(mode,selected,quantity)}
  catch{result={ok:false,reason:'Trade interrupted. Check your purse.'}}
  if(disposed)return;
  busy=false;root.removeAttribute('aria-busy');search.disabled=false;
  reset();render(read(),keyboard&&doc.activeElement===doc.body);
  status.textContent=result?.ok?(result.message||receipt(mode,item,before)):(result?.reason||'Trade unavailable.');
  if(result?.ok)accents?.then(m=>m?.play(root,mode));
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled||busy)return;
  e.stopPropagation();
  const key=b.dataset.x;
  if(key==='confirm'){if(current)submit(e.detail===0);return}
  if(['more','less','max'].includes(key)){
   const max=current.q.max;
   // A pasted fraction should not leave both step buttons stepping through
   // invalid prices. Each points to the nearest whole unit in that direction.
   const next=key==='max'?max:key==='more'?Math.floor(quantity)+1:Math.ceil(quantity)-1;
   quantity=Math.min(max,Math.max(1,next||1));
   status.textContent=note;terms();
   if(b.disabled&&e.detail===0)$('.xc-step input').focus({preventScroll:true});
   return;
  }
  if(b.dataset.xItem){
   if(current?.item.id!==b.dataset.xItem){reset();choose(rows.find(r=>r.item.id===b.dataset.xItem),true)}
   return;
  }
  if(key===mode||key===filter)return;
  if(key==='buy'||key==='sell'){mode=key;filter='all';onMode?.(mode)}
  else filter=key;
  reset();render(read());
 });
 root.addEventListener('input',e=>{
  if(busy)return;
  if(e.target===search){reset();render(read());return}
  quantity=Number(e.target.value);status.textContent=note;terms(true);
 });
 root.addEventListener('keydown',e=>{
  if(busy||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Enter'&&e.repeat&&e.target===button('confirm')){e.preventDefault();return}
  if(e.key==='Enter'&&e.target===$('.xc-step input')){
   e.preventDefault();e.stopPropagation();
   if(!button('confirm').disabled)button('confirm').focus();
   return;
  }
  const group=e.target.closest('.xc-tabs,.xc-filters');
  if(group){
   const buttons=[...group.querySelectorAll('button:enabled')],i=buttons.indexOf(e.target);
   const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:buttons.length-1}[e.key];
   if(!Number.isInteger(next))return;
   e.preventDefault();e.stopPropagation();
   const option=buttons[(next+buttons.length)%buttons.length];
   option.focus();option.click();return;
  }
  if(!list.contains(e.target))return;
  const index=rows.indexOf(current);
  const next={ArrowUp:index-1,ArrowDown:index+1,Home:0,End:rows.length-1}[e.key];
  if(!Number.isInteger(next))return;
  e.preventDefault();e.stopPropagation();
  const target=rows[Math.max(0,Math.min(rows.length-1,next))];
  if(target!==current){reset();choose(target,true)}
 });
 status.textContent=note;refresh();
 if(Number.isFinite(view?.scroll))list.scrollTop=view.scroll;
 return {refresh,view:()=>({filter,search:search.value,scroll:list.scrollTop}),destroy(){disposed=true;root.remove()}};
}
